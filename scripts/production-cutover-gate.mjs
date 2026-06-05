#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const args = process.argv.slice(2);

const getArg = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? fallback : args[index + 1];
};

const hasFlag = (name) => args.includes(`--${name}`);

function parseTimestamp() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

function buildArtifactPath(artifactDir, artifactFile, shortCommit) {
  if (artifactFile) {
    return resolve(artifactFile);
  }

  return resolve(artifactDir, `production-cutover-${shortCommit}-${parseTimestamp()}.json`);
}

function runGit(argList, fallback = '') {
  const result = spawnSync('git', argList, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  if (result.status !== 0) {
    return fallback;
  }

  return String(result.stdout).trim();
}

function runCommand(label, command, commandArgs, options = {}) {
  const commandLine = `${command} ${commandArgs.join(' ')}`;
  console.log(`[production-cutover] ${label}: ${commandLine}`);

  if (options.dryRun) {
    console.log('[production-cutover] dry-run enabled, command not executed');
    return { durationMs: 0 };
  }

  const startedAt = Date.now();
  const result = spawnSync(command, commandArgs, {
    stdio: 'inherit',
    env: {
      ...process.env,
      ...options.env,
    },
  });
  const durationMs = Date.now() - startedAt;

  if (result.status !== 0) {
    throw new Error(`${label} failed with exit code ${result.status ?? 'unknown'}`);
  }

  return { durationMs };
}

function runStep(manifest, label, command, commandArgs, options = {}) {
  const step = {
    label,
    command: [command, ...commandArgs].join(' '),
    status: options.dryRun ? 'skipped' : 'pending',
    required: options.required ?? true,
  };
  manifest.steps.push(step);

  if (options.skip) {
    step.status = 'skipped';
    step.reason = options.skip;
    console.log(`[production-cutover] ${label}: skipped (${options.skip})`);
    return true;
  }

  try {
    const result = runCommand(label, command, commandArgs, options);
    step.durationMs = result.durationMs;
    step.status = options.dryRun ? 'skipped' : 'pass';
    return true;
  } catch (error) {
    step.status = step.required ? 'fail' : 'skipped';
    step.error = error instanceof Error ? error.message : String(error);

    if (step.required) {
      throw error;
    }

    console.log(`[production-cutover] optional step skipped after failure: ${label}`);
    return false;
  }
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
  console.log(`[production-cutover] artifact=${manifestPath}`);
}

const SECRET_PATTERNS = [
  {
    key: 'private-key',
    pattern: /-----BEGIN (?:RSA |OPENSSH |EC |DSA )?PRIVATE KEY-----/,
  },
  {
    key: 'github-token',
    pattern: /gh[pousr]_[A-Za-z0-9_]{36,}/,
  },
  {
    key: 'openai-token',
    pattern: /sk-(?:proj-)?[A-Za-z0-9_-]{24,}/,
  },
  {
    key: 'aws-access-key',
    pattern: /AKIA[0-9A-Z]{16}/,
  },
  {
    key: 'postgres-url-with-password',
    pattern: /postgres(?:ql)?:\/\/(?!\*\*\*|<)[^\s:/@]+:[^\s@]+@/i,
  },
];

const TEXT_FILE_EXTENSIONS = new Set([
  '',
  '.cjs',
  '.conf',
  '.css',
  '.env',
  '.example',
  '.html',
  '.js',
  '.json',
  '.jsx',
  '.md',
  '.mjs',
  '.sql',
  '.ts',
  '.tsx',
  '.txt',
  '.yaml',
  '.yml',
]);

function isLikelyTextFile(filePath) {
  const basename = filePath.split('/').at(-1) ?? filePath;
  if (basename.startsWith('.env')) {
    return true;
  }

  const dotIndex = basename.lastIndexOf('.');
  const extension = dotIndex === -1 ? '' : basename.slice(dotIndex);
  return TEXT_FILE_EXTENSIONS.has(extension);
}


function isAllowedDevelopmentPostgresUrl(line) {
  const matches = line.match(/postgres(?:ql)?:\/\/[^\s"'`]+/gi) ?? [];

  return matches.some((value) => {
    try {
      const parsed = new URL(value);
      const developmentHosts = new Set(['localhost', '127.0.0.1', 'postgres']);
      const developmentUsers = new Set(['devatlas', 'postgres', 'user', 'password']);
      return (
        developmentHosts.has(parsed.hostname) &&
        developmentUsers.has(parsed.username) &&
        developmentUsers.has(parsed.password)
      );
    } catch {
      return false;
    }
  });
}

function isAllowedFinding(secretKey, line) {
  if (secretKey === 'postgres-url-with-password') {
    return isAllowedDevelopmentPostgresUrl(line);
  }

  return false;
}

function listTrackedFiles() {
  const result = spawnSync('git', ['ls-files', '-z'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  if (result.status !== 0) {
    throw new Error('git ls-files failed while running secret scan.');
  }

  return String(result.stdout)
    .split('\0')
    .filter(Boolean)
    .filter((filePath) => isLikelyTextFile(filePath));
}

function scanSecrets() {
  const findings = [];

  for (const filePath of listTrackedFiles()) {
    let content;
    try {
      content = readFileSync(filePath, 'utf8');
    } catch {
      continue;
    }

    const lines = content.split(/\r?\n/);
    for (const [lineIndex, line] of lines.entries()) {
      for (const secretPattern of SECRET_PATTERNS) {
        if (secretPattern.pattern.test(line) && !isAllowedFinding(secretPattern.key, line)) {
          findings.push({
            key: secretPattern.key,
            file: filePath,
            line: lineIndex + 1,
          });
        }
      }
    }
  }

  return findings;
}

function runSecretScan(manifest, options = {}) {
  const step = {
    label: 'secret-scan',
    command: 'internal secret scan over tracked text files',
    status: 'pending',
    required: true,
  };
  manifest.steps.push(step);

  if (options.skip) {
    step.status = 'skipped';
    step.reason = options.skip;
    console.log(`[production-cutover] secret-scan: skipped (${options.skip})`);
    return;
  }

  const startedAt = Date.now();
  const findings = scanSecrets();
  step.durationMs = Date.now() - startedAt;
  step.findings = findings;

  if (findings.length > 0) {
    step.status = 'fail';
    throw new Error(`Secret scan found ${findings.length} high-confidence finding(s).`);
  }

  step.status = 'pass';
  console.log('[production-cutover] secret-scan: pass');
}

function buildSmokeArgs(apiBaseUrl, smokeQuery, insecure) {
  const smokeArgs = ['search:smoke', '--', '--api', apiBaseUrl, '--query', smokeQuery, '--require-positive'];
  if (insecure) {
    smokeArgs.push('--insecure');
  }
  return smokeArgs;
}

function runLoadBaseline(manifest, context) {
  const curlArgs = ['-fsS'];
  if (context.insecure) {
    curlArgs.push('-k');
  }

  for (let index = 1; index <= context.loadIterations; index += 1) {
    runStep(
      manifest,
      `load-health-ready-${index}`,
      'curl',
      [...curlArgs, `${context.apiBaseUrl}/api/v1/health/ready`],
      { dryRun: context.dryRun, skip: context.skipSmoke ? '--skip-smoke requested' : undefined },
    );
    runStep(
      manifest,
      `load-health-metrics-${index}`,
      'curl',
      [...curlArgs, `${context.apiBaseUrl}/api/v1/health/metrics`],
      { dryRun: context.dryRun, required: false, skip: context.skipSmoke ? '--skip-smoke requested' : undefined },
    );
    runStep(
      manifest,
      `load-search-smoke-${index}`,
      'pnpm',
      buildSmokeArgs(context.apiBaseUrl, context.smokeQuery, context.insecure),
      { dryRun: context.dryRun, skip: context.skipSmoke ? '--skip-smoke requested' : undefined },
    );
  }

  if (context.webBaseUrl) {
    runStep(manifest, 'load-web-landing', 'curl', [...curlArgs, context.webBaseUrl], {
      dryRun: context.dryRun,
      skip: context.skipSmoke ? '--skip-smoke requested' : undefined,
    });
  }
}

function buildChecklist(context) {
  return {
    releaseOwner: context.releaseOwner || null,
    incidentOwner: context.incidentOwner || null,
    releaseWindow: context.releaseWindow || null,
    health: 'validated by /api/v1/health/ready load baseline',
    logging: 'traceId/errorCode logging baseline is enabled by API interceptors/filters',
    alerting: 'validated by /api/v1/health/metrics and ops:alerts runbook path',
    backup: 'covered by staging:data backup/restore rehearsal',
    rollback: 'covered by db:rollback:plan and staging deploy --ref rollback path',
    dnsSsl: context.webBaseUrl ? 'validated by web curl smoke' : 'provide --web for public DNS/SSL validation',
    envParity: 'covered by doctor/env matrix/preflight checks',
  };
}

function validateChecklist(checklist, allowUnassignedOwners, dryRun) {
  const missing = [];
  if (!checklist.releaseOwner) {
    missing.push('releaseOwner');
  }
  if (!checklist.incidentOwner) {
    missing.push('incidentOwner');
  }
  if (!checklist.releaseWindow) {
    missing.push('releaseWindow');
  }

  if (missing.length > 0 && !allowUnassignedOwners && !dryRun) {
    throw new Error(`Production cutover checklist is missing: ${missing.join(', ')}.`);
  }

  return missing;
}

function main() {
  const shortCommit = runGit(['rev-parse', '--short', 'HEAD'], 'unknown');
  const longCommit = runGit(['rev-parse', 'HEAD'], 'unknown');
  const branch = runGit(['branch', '--show-current'], 'unknown');
  const artifactPath = buildArtifactPath(
    getArg('artifact-dir', './tmp/production-cutover'),
    getArg('artifact-file'),
    shortCommit,
  );
  const context = {
    dryRun: hasFlag('dry-run'),
    insecure: hasFlag('insecure'),
    skipLocalReleaseGate: hasFlag('skip-local-release-gate'),
    skipDependencyAudit: hasFlag('skip-dependency-audit'),
    skipSecretScan: hasFlag('skip-secret-scan'),
    skipSmoke: hasFlag('skip-smoke'),
    allowUnassignedOwners: hasFlag('allow-unassigned-owners'),
    apiBaseUrl: getArg('api', process.env.PRODUCTION_API_BASE_URL ?? process.env.DEVATLAS_SMOKE_BASE_URL ?? 'https://staging.alirezasafeidev.ir'),
    webBaseUrl: getArg('web', process.env.PRODUCTION_WEB_BASE_URL ?? ''),
    smokeQuery: getArg('smoke-query', process.env.DEVATLAS_SMOKE_QUERY ?? 'React'),
    loadIterations: Number.parseInt(getArg('load-iterations', process.env.PRODUCTION_LOAD_ITERATIONS ?? '3'), 10),
    releaseOwner: getArg('release-owner', process.env.RELEASE_OWNER ?? ''),
    incidentOwner: getArg('incident-owner', process.env.INCIDENT_OWNER ?? ''),
    releaseWindow: getArg('release-window', process.env.RELEASE_WINDOW ?? ''),
  };

  if (!Number.isInteger(context.loadIterations) || context.loadIterations < 1 || context.loadIterations > 25) {
    throw new Error('--load-iterations must be an integer between 1 and 25.');
  }

  const manifest = {
    startedAt: new Date().toISOString(),
    dryRun: context.dryRun,
    release: {
      commit: longCommit,
      shortCommit,
      branch,
    },
    target: {
      apiBaseUrl: context.apiBaseUrl,
      webBaseUrl: context.webBaseUrl || null,
      smokeQuery: context.smokeQuery,
      loadIterations: context.loadIterations,
      insecure: context.insecure,
    },
    checklist: buildChecklist(context),
    steps: [],
  };

  try {
    manifest.checklist.missing = validateChecklist(
      manifest.checklist,
      context.allowUnassignedOwners,
      context.dryRun,
    );

    runStep(manifest, 'doctor', 'pnpm', ['doctor'], { dryRun: context.dryRun });
    runStep(manifest, 'local-release-gate-lint', 'pnpm', ['lint'], {
      dryRun: context.dryRun,
      skip: context.skipLocalReleaseGate ? '--skip-local-release-gate requested' : undefined,
    });
    runStep(manifest, 'local-release-gate-typecheck', 'pnpm', ['typecheck'], {
      dryRun: context.dryRun,
      skip: context.skipLocalReleaseGate ? '--skip-local-release-gate requested' : undefined,
    });
    runStep(manifest, 'local-release-gate-test', 'pnpm', ['test'], {
      dryRun: context.dryRun,
      skip: context.skipLocalReleaseGate ? '--skip-local-release-gate requested' : undefined,
    });
    runStep(manifest, 'local-release-gate-build', 'pnpm', ['build'], {
      dryRun: context.dryRun,
      skip: context.skipLocalReleaseGate ? '--skip-local-release-gate requested' : undefined,
    });
    runStep(manifest, 'dependency-audit', 'pnpm', ['audit', '--audit-level', 'high', '--prod'], {
      dryRun: context.dryRun,
      skip: context.skipDependencyAudit ? '--skip-dependency-audit requested' : undefined,
    });
    runSecretScan(manifest, { skip: context.skipSecretScan ? '--skip-secret-scan requested' : undefined });
    runLoadBaseline(manifest, context);

    writeManifest(artifactPath, manifest, context.dryRun ? 'dry-run' : 'pass');
  } catch (error) {
    writeManifest(artifactPath, manifest, 'fail', error instanceof Error ? error.message : String(error));
    throw error;
  }
}

try {
  main();
} catch (error) {
  console.error('[production-cutover] failed:', error);
  process.exit(1);
}
