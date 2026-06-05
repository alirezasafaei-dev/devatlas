#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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

function parseTimestampedBackupFile() {
  return `./tmp/devatlas-staging-data-${parseTimestamp()}.sql`;
}

function buildArtifactPath(artifactDir, artifactFile) {
  if (artifactFile) {
    return resolve(artifactFile);
  }

  return resolve(artifactDir, `staging-data-${parseTimestamp()}.json`);
}

function maskSecret(value) {
  if (!value) {
    return '<unset>';
  }

  try {
    const parsed = new URL(value);
    if (parsed.password) {
      parsed.password = '***';
    }
    if (parsed.username) {
      parsed.username = '***';
    }
    return parsed.toString();
  } catch {
    return '<redacted>';
  }
}

function ensureTools(required) {
  if (!required) {
    return;
  }

  const commands = ['pg_dump', 'psql'];
  for (const command of commands) {
    const result = spawnSync('sh', ['-c', `command -v ${command}`], { stdio: 'pipe' });
    if (result.status !== 0) {
      throw new Error(`Required command not found: ${command}`);
    }
  }
}

function runCommand(label, command, commandArgs, options = {}) {
  const displayArgs = options.displayArgs ?? commandArgs;
  console.log(`[staging-data] ${label}: ${command} ${displayArgs.join(' ')}`);

  if (options.dryRun) {
    console.log('[staging-data] dry-run enabled, command not executed');
    return;
  }

  const result = spawnSync(command, commandArgs, {
    stdio: options.stdin ? ['pipe', 'inherit', 'inherit'] : 'inherit',
    input: options.stdin,
    env: {
      ...process.env,
      ...options.env,
    },
  });

  if (result.status !== 0) {
    throw new Error(`${label} failed with exit code ${result.status ?? 'unknown'}`);
  }
}

function runStep(manifest, label, command, commandArgs, options = {}) {
  const step = {
    label,
    command: [command, ...(options.displayArgs ?? commandArgs)].join(' '),
    status: options.dryRun ? 'skipped' : 'pending',
    required: options.required ?? true,
  };
  manifest.steps.push(step);

  if (options.skip) {
    step.status = 'skipped';
    step.reason = options.skip;
    console.log(`[staging-data] ${label}: skipped (${options.skip})`);
    return true;
  }

  try {
    runCommand(label, command, commandArgs, options);
    step.status = options.dryRun ? 'skipped' : 'pass';
    return true;
  } catch (error) {
    step.status = step.required ? 'fail' : 'skipped';
    step.error = error instanceof Error ? error.message : String(error);

    if (step.required) {
      throw error;
    }

    console.log(`[staging-data] optional check skipped: ${label}`);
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
  console.log(`[staging-data] artifact=${manifestPath}`);
}

function main() {
  const explicitDatabaseUrl = getArg('database-url', process.env.DATABASE_URL);
  const databaseUrl = explicitDatabaseUrl ?? 'postgres://staging-db-required';
  const maskedDatabaseUrl = maskSecret(explicitDatabaseUrl);
  const apiBaseUrl = getArg('api', process.env.API_BASE_URL ?? 'https://staging.alirezasafeidev.ir');
  const smokeQuery = getArg('smoke-query', 'React');
  const contentDir = getArg(
    'content-dir',
    process.env.CONTENT_DIR ?? './packages/content/src/__tests__/fixtures',
  );
  const backupFile = getArg('backup-file', parseTimestampedBackupFile());
  const artifactPath = buildArtifactPath(
    getArg('artifact-dir', './tmp/staging-data'),
    getArg('artifact-file'),
  );
  const executeBackupRestore = hasFlag('execute-backup-restore');
  const insecure = hasFlag('insecure');
  const keepBackup = hasFlag('keep-backup');
  const skipSeed = hasFlag('skip-seed');
  const seedDryRun = hasFlag('seed-dry-run');
  const smokeDryRun = hasFlag('smoke-dry-run');
  const dryRun = hasFlag('dry-run');

  const backupDryRun = dryRun || !executeBackupRestore;
  const restoreDryRun = dryRun || !executeBackupRestore;
  const rollbackPlanDryRun = dryRun || !explicitDatabaseUrl;
  const rehearsalDryRun =
    backupDryRun &&
    restoreDryRun &&
    (skipSeed || seedDryRun || dryRun) &&
    (smokeDryRun || dryRun) &&
    rollbackPlanDryRun;
  const seedNeedsDatabase = !skipSeed && !seedDryRun && !dryRun;
  const backupRestoreNeedsDatabase = executeBackupRestore && !dryRun;

  if ((seedNeedsDatabase || backupRestoreNeedsDatabase) && !explicitDatabaseUrl) {
    throw new Error('DATABASE_URL or --database-url is required when staging data rehearsal mutates or backs up the database.');
  }

  ensureTools(backupRestoreNeedsDatabase);

  const manifest = {
    startedAt: new Date().toISOString(),
    dryRun,
    rehearsalDryRun,
    apiBaseUrl,
    smokeQuery,
    contentDir,
    backupFile,
    database: maskedDatabaseUrl,
    executeBackupRestore,
    backupDryRun,
    restoreDryRun,
    rollbackPlanDryRun,
    seedDryRun,
    smokeDryRun,
    skipSeed,
    keepBackup,
    steps: [],
  };

  console.log('[staging-data] Context:');
  console.log(`[staging-data] api=${apiBaseUrl}`);
  console.log(`[staging-data] database=${maskedDatabaseUrl}`);
  console.log(`[staging-data] contentDir=${contentDir}`);
  console.log(`[staging-data] backupFile=${backupFile}`);
  console.log(`[staging-data] artifact=${artifactPath}`);
  console.log(`[staging-data] backupDryRun=${backupDryRun}`);
  console.log(`[staging-data] restoreDryRun=${restoreDryRun}`);
  console.log(`[staging-data] rollbackPlanDryRun=${rollbackPlanDryRun}`);

  try {
    if (!existsSync(dirname(backupFile))) {
      mkdirSync(dirname(backupFile), { recursive: true });
    }

    runStep(
      manifest,
      'backup-current-data',
      'pg_dump',
      ['--no-owner', '--no-privileges', '--clean', `--file=${backupFile}`, databaseUrl],
      {
        dryRun: backupDryRun,
        displayArgs: ['--no-owner', '--no-privileges', '--clean', `--file=${backupFile}`, maskedDatabaseUrl],
      },
    );

    runStep(manifest, 'seed-content', 'pnpm', ['--filter', '@devatlas/api', 'db:seed'], {
      env: { CONTENT_DIR: contentDir, ...(explicitDatabaseUrl ? { DATABASE_URL: explicitDatabaseUrl } : {}) },
      dryRun: dryRun || seedDryRun,
      skip: skipSeed ? '--skip-seed requested' : undefined,
    });

    const smokeArgs = ['search:smoke', '--', '--api', apiBaseUrl, '--query', smokeQuery];
    if (insecure) {
      smokeArgs.push('--insecure');
    }
    if (hasFlag('require-positive')) {
      smokeArgs.push('--require-positive');
    }

    runStep(manifest, 'smoke-after-seed', 'pnpm', smokeArgs, { dryRun: dryRun || smokeDryRun });
    runStep(manifest, 'rollback-plan', 'pnpm', ['--filter', '@devatlas/api', 'db:rollback:plan'], {
      dryRun: rollbackPlanDryRun,
      env: explicitDatabaseUrl ? { DATABASE_URL: explicitDatabaseUrl } : undefined,
    });
    runStep(manifest, 'restore-from-backup', 'psql', [databaseUrl], {
      dryRun: restoreDryRun,
      displayArgs: [maskedDatabaseUrl],
      stdin: restoreDryRun ? undefined : readFileSync(backupFile),
    });
    runStep(manifest, 'smoke-after-restore', 'pnpm', smokeArgs, { dryRun: dryRun || smokeDryRun });

    if (!restoreDryRun && !keepBackup) {
      rmSync(backupFile, { force: true });
      manifest.backupRemoved = true;
      console.log(`[staging-data] removed temporary backup ${backupFile}`);
    }

    writeManifest(artifactPath, manifest, rehearsalDryRun ? 'dry-run' : 'pass');
  } catch (error) {
    writeManifest(artifactPath, manifest, 'fail', error instanceof Error ? error.message : String(error));
    throw error;
  }
}

try {
  main();
} catch (error) {
  console.error('[staging-data] failed:', error);
  process.exit(1);
}
