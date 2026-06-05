#!/usr/bin/env node

import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const args = process.argv.slice(2);

function getArg(name, fallback = undefined) {
  const index = args.indexOf(`--${name}`);
  if (index === -1) {
    return fallback;
  }

  return args[index + 1];
}

function hasFlag(name) {
  return args.includes(`--${name}`);
}

function parseTimestamp() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

function buildArtifactPath(artifactDir, artifactFile, releaseLabel, shortCommit) {
  if (artifactFile) {
    return resolve(artifactFile);
  }

  return resolve(artifactDir, `${releaseLabel}-${shortCommit}-${parseTimestamp()}.json`);
}

function writeManifest(manifestPath, manifest, status, error) {
  const payload = {
    ...manifest,
    endedAt: new Date().toISOString(),
    status,
    ...(error ? { error } : {}),
  };

  mkdirSync(dirname(manifestPath), { recursive: true });
  writeFileSync(manifestPath, `${JSON.stringify(payload, null, 2)}\n`);
  console.log(`[deploy:staging] artifact=${manifestPath}`);
}

function run(command, commandArgs, options = {}) {
  console.log(`[deploy:staging] $ ${command} ${commandArgs.join(' ')}`);

  const commandDryRun = options.dryRun;
  const execOptions = { ...options };
  delete execOptions.dryRun;
  delete execOptions.required;

  if (commandDryRun) {
    console.log('[deploy:staging] dry-run enabled, command not executed');
    return;
  }

  execFileSync(command, commandArgs, {
    stdio: 'inherit',
    ...execOptions,
  });
}

function runStep(manifest, label, command, commandArgs, options = {}) {
  const step = {
    label,
    command: [command, ...commandArgs].join(' '),
    status: options.dryRun ? 'skipped' : 'pending',
    required: options.required ?? true,
  };
  manifest.steps.push(step);

  if (options.dryRun) {
    run(command, commandArgs, options);
    return true;
  }

  try {
    run(command, commandArgs, options);
    step.status = 'pass';
    return true;
  } catch (error) {
    step.status = step.required ? 'fail' : 'skipped';
    step.error = error instanceof Error ? error.message : String(error);

    if (step.required) {
      throw error;
    }

    console.log(`[deploy:staging] optional check skipped: ${label}`);
    return false;
  }
}

function runGit(argList) {
  return execFileSync('git', argList, { encoding: 'utf8' }).trim();
}

const host = getArg('host', process.env['DEVATLAS_STAGING_HOST'] ?? '185.3.124.93');
const user = getArg('user', process.env['DEVATLAS_STAGING_USER'] ?? 'deploy');
const keyPath = getArg('key', process.env['DEVATLAS_STAGING_KEY'] ?? '/home/dev/.ssh/id_ed25519');
const remoteScript = getArg(
  'remote-script',
  process.env['DEVATLAS_STAGING_REMOTE_SCRIPT'] ?? '/var/www/devatlas/shared/scripts/deploy-staging.sh',
);
const targetRef = getArg('ref', process.env['DEVATLAS_TARGET_REF'] ?? '');
const smokeUrl = getArg(
  'smoke-url',
  process.env['DEVATLAS_SMOKE_BASE_URL'] ?? 'https://staging.alirezasafeidev.ir',
);
const syncRemote = hasFlag('sync-remote') ? '1' : process.env['DEVATLAS_SYNC_REMOTE'] ?? '0';
const skipDeploy = hasFlag('skip-deploy');
const dryRun = hasFlag('dry-run');
const insecure = hasFlag('insecure');
const smokeQuery = getArg('smoke-query', process.env['DEVATLAS_SMOKE_QUERY'] ?? 'React');
const releaseLabel = getArg('release-label', process.env['DEVATLAS_RELEASE_LABEL'] ?? 'staging-deploy');
const commitRef = targetRef || runGit(['rev-parse', 'HEAD']);
const shortCommit = runGit(['rev-parse', '--short', commitRef]);
const commitMessage = runGit(['log', '-1', '--pretty=format:%s', commitRef]);
const artifactDir = getArg('artifact-dir', process.env['DEVATLAS_STAGING_ARTIFACT_DIR'] ?? './tmp/staging-deploy');
const artifactFile = getArg('artifact-file');
const manifestPath = buildArtifactPath(artifactDir, artifactFile, releaseLabel, shortCommit);
const manifest = {
  startedAt: new Date().toISOString(),
  dryRun,
  skipDeploy,
  release: {
    label: releaseLabel,
    commit: commitRef,
    shortCommit,
    message: commitMessage,
    targetRef: targetRef || null,
  },
  staging: {
    host,
    user,
    remoteScript,
    smokeUrl,
    smokeQuery,
    syncRemote,
    insecure,
  },
  steps: [],
};

const sshArgs = [
  '-i',
  keyPath,
  '-o',
  'IdentitiesOnly=yes',
  '-o',
  'StrictHostKeyChecking=no',
  `${user}@${host}`,
];

try {
  if (!skipDeploy) {
    const remoteCommand = [
      `export DEVATLAS_SYNC_REMOTE=${JSON.stringify(syncRemote)}`,
      `export DEVATLAS_SMOKE_BASE_URL=${JSON.stringify(smokeUrl)}`,
      `export DEVATLAS_RELEASE_LABEL=${JSON.stringify(releaseLabel)}`,
      `export DEVATLAS_RELEASE_COMMIT=${JSON.stringify(shortCommit)}`,
      `export DEVATLAS_RELEASE_SHA=${JSON.stringify(commitRef)}`,
      `export DEVATLAS_RELEASE_MESSAGE=${JSON.stringify(commitMessage)}`,
      targetRef ? `export DEVATLAS_TARGET_REF=${JSON.stringify(targetRef)}` : '',
      remoteScript,
    ]
      .filter(Boolean)
      .join('; ');

    runStep(manifest, 'remote-deploy', 'ssh', [...sshArgs, remoteCommand], { dryRun });
  }

  console.log('[deploy:staging] release context:');
  console.log(`[deploy:staging] label=${releaseLabel}`);
  console.log(`[deploy:staging] commit=${shortCommit}`);
  console.log(`[deploy:staging] message=${commitMessage}`);

  const curlArgs = ['-fsS'];
  if (insecure) {
    curlArgs.push('-k');
  }

  runStep(manifest, 'health-live', 'curl', [...curlArgs, `${smokeUrl}/api/v1/health/live`], { dryRun });
  runStep(manifest, 'health-ready', 'curl', [...curlArgs, `${smokeUrl}/api/v1/health/ready`], { dryRun });
  runStep(manifest, 'web-landing', 'curl', [...curlArgs, smokeUrl], { dryRun });
  runStep(manifest, 'health-summary', 'curl', [...curlArgs, `${smokeUrl}/api/v1/health`], { dryRun });
  runStep(manifest, 'health-metrics', 'curl', [...curlArgs, `${smokeUrl}/api/v1/health/metrics`], {
    dryRun,
    required: false,
  });

  const smokeArgs = ['search:smoke', '--', '--api', smokeUrl, '--query', smokeQuery];
  if (insecure) {
    smokeArgs.push('--insecure');
  }
  runStep(manifest, 'search-smoke', 'pnpm', smokeArgs, { dryRun });

  writeManifest(manifestPath, manifest, dryRun ? 'dry-run' : 'pass');
  console.log('[deploy:staging] pass');
} catch (error) {
  writeManifest(manifestPath, manifest, 'fail', error instanceof Error ? error.message : String(error));
  console.error('[deploy:staging] failed:', error);
  process.exit(1);
}
