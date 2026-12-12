/**
 * Doctor Check: Git Hooks
 *
 * Validates .husky/pre-commit and .husky/pre-push exist (existence), plus
 * the F2 activation heuristic: git must actually resolve core.hooksPath to
 * the husky shim dir, otherwise the hook files exist but never run (the
 * class of failure behind silent pre-push/pre-commit skips).
 *
 * @module aiox-core/doctor/checks/git-hooks
 * @story INS-4.1, CORE-SU.F2 (doctor heuristic)
 */

const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

const name = 'git-hooks';

const EXPECTED_HOOKS = ['pre-commit', 'pre-push'];

function readHooksPath(projectRoot) {
  try {
    const out = execSync('git config --get core.hooksPath', {
      cwd: projectRoot,
      encoding: 'utf8',
      timeout: 5000,
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return out || null;
  } catch {
    return null;
  }
}

async function run(context) {
  const huskyDir = path.join(context.projectRoot, '.husky');

  if (!fs.existsSync(huskyDir)) {
    return {
      check: name,
      status: 'WARN',
      message: '.husky directory not found',
      fixCommand: 'npx husky init',
    };
  }

  const missing = EXPECTED_HOOKS.filter(
    (hook) => !fs.existsSync(path.join(huskyDir, hook)),
  );

  if (missing.length > 0) {
    return {
      check: name,
      status: 'WARN',
      message: `Missing hooks: ${missing.join(', ')}`,
      fixCommand: 'npx husky init',
    };
  }

  // F2 heuristic (advisory): hooks exist — do they actually run?
  // git resolves hooks from core.hooksPath (husky sets it to .husky/_).
  // If unset or pointing elsewhere, pre-commit/pre-push silently never fire.
  const hooksPath = readHooksPath(context.projectRoot);
  const huskyShimDir = path.join(huskyDir, '_');

  if (!hooksPath) {
    return {
      check: name,
      status: 'WARN',
      message:
        'Hooks present but core.hooksPath is unset — git will not run them. ' +
        'Run `npx husky` (or `npm run prepare`) to wire husky.',
      fixCommand: 'npx husky',
    };
  }

  const resolvedHooksPath = path.isAbsolute(hooksPath)
    ? hooksPath
    : path.resolve(context.projectRoot, hooksPath);
  const normalized = (p) => path.resolve(p).replace(/\\/g, '/').toLowerCase();
  const shimPresent = fs.existsSync(path.join(huskyShimDir, 'husky.sh'));
  const pathMatches = normalized(resolvedHooksPath) === normalized(huskyShimDir);

  if (!pathMatches || !shimPresent) {
    return {
      check: name,
      status: 'WARN',
      message:
        `core.hooksPath '${hooksPath}' does not resolve to the husky shim dir ` +
        '(.husky/_) or shim is missing — hooks may not run.',
      fixCommand: 'npx husky',
    };
  }

  return {
    check: name,
    status: 'PASS',
    message: `${EXPECTED_HOOKS.join(' + ')} installed and active (core.hooksPath -> .husky/_)`,
    fixCommand: null,
  };
}

module.exports = { name, run };
