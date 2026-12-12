'use strict';

/**
 * `aiox github` CLI (GHCLI-001a slice: inventory).
 *
 * Contract: run(argv) receives arguments AFTER the subcommand name
 * (bin/aiox-github.js passes process.argv.slice(2); bin/aiox.js passes
 * args.slice(1) after 'github'). Returns a process exit code:
 *   0 ok · 1 findings >= fail-on (audit, GHCLI-001b) · 2 usage/auth/gh missing
 *   3 partial collection failure
 * `audit` (GHCLI-001b) layers probes/alerts/deep collection and classified
 * findings on top of the inventory collector.
 */

const path = require('path');
const { createCollector, defaultRunner, GhUnavailableError, GhUnauthenticatedError, CollectorError } = require('./collector');
const { writeInventory, writeAudit, severityCounts } = require('./report');
const { buildFindings } = require('./rules');

const HELP = `Usage: aiox github <command> [options]

Commands:
  inventory            List accessible GitHub repositories (read-only)
  audit                Full estate audit: probes, alerts, classified findings (read-only)

Options:
  --org <login>        Limit to one organization
  --user [me]          Use the authenticated user's repositories (default)
  --format <md|json|both>  Output format (default: both)
  --out <dir>          Output directory (default: ./docs/github)
  --limit <n>          Maximum repositories to collect
  --deep               Audit: PR check-runs, branch dates, static workflow analysis, runs sample
  --fail-on <sev>      Audit: exit 1 when a finding >= sev exists (info|low|medium|high, default high)
  --max-age-days <n>   Audit: override draft/branch staleness low thresholds
  --help, -h           Show this help

Exit codes: 0 ok · 1 findings >= --fail-on (audit) · 2 usage/auth/gh missing · 3 collection failure`;

class UsageError extends Error {
  constructor(message) {
    super(message);
    this.name = 'UsageError';
    this.code = 'USAGE_ERROR';
  }
}

function parseArgs(argv) {
  const args = {
    command: null,
    org: null,
    userMe: false,
    format: 'both',
    out: path.join('.', 'docs', 'github'),
    limit: null,
    deep: false,
    failOn: 'high',
    maxAgeDays: null,
    help: false,
  };

  if (!argv || argv.length === 0 || argv[0] === '--help' || argv[0] === '-h') {
    args.help = true;
    return args;
  }
  args.command = argv[0];
  if (args.command !== 'inventory' && args.command !== 'audit') {
    throw new UsageError(`Unknown github subcommand: ${args.command}`);
  }

  for (let i = 1; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      args.help = true;
    } else if (arg === '--org') {
      const value = argv[i + 1];
      if (!value || value.startsWith('--')) throw new UsageError('--org requires a login value');
      args.org = value;
      i += 1;
    } else if (arg === '--user') {
      args.userMe = true;
      if (argv[i + 1] === 'me') i += 1;
    } else if (arg === '--format') {
      const value = argv[i + 1];
      if (!['md', 'json', 'both'].includes(value)) throw new UsageError('--format must be one of: md, json, both');
      args.format = value;
      i += 1;
    } else if (arg === '--out') {
      const value = argv[i + 1];
      if (!value || value.startsWith('--')) throw new UsageError('--out requires a directory value');
      args.out = value;
      i += 1;
    } else if (arg === '--limit') {
      const value = Number(argv[i + 1]);
      if (!Number.isInteger(value) || value <= 0) throw new UsageError('--limit must be a positive integer');
      args.limit = value;
      i += 1;
    } else if (arg === '--deep') {
      args.deep = true;
    } else if (arg === '--fail-on') {
      const value = argv[i + 1];
      if (!['info', 'low', 'medium', 'high'].includes(value)) throw new UsageError('--fail-on must be one of: info, low, medium, high');
      args.failOn = value;
      i += 1;
    } else if (arg === '--max-age-days') {
      const value = Number(argv[i + 1]);
      if (!Number.isInteger(value) || value <= 0) throw new UsageError('--max-age-days must be a positive integer');
      args.maxAgeDays = value;
      i += 1;
    } else {
      throw new UsageError(`Unknown option: ${arg}`);
    }
  }

  if (args.org && args.userMe) {
    throw new UsageError('--org and --user are mutually exclusive');
  }
  return args;
}

async function runInventory(args, deps) {
  const collector = createCollector(deps.runner || defaultRunner);
  const data = await collector.collectInventory({ org: args.org, limit: args.limit });
  const document = { generated_at_utc: deps.now().toISOString(), ...data };
  const paths = writeInventory({ document, format: args.format, outDir: args.out });
  const out = deps.stdout || ((line) => console.log(line));
  out(`✅ Inventory: ${data.repos.length} repositories (${data.user ? data.user.login : 'unknown user'})`);
  for (const p of paths) out(`   ${p}`);
  if (data.rate_limit_core && typeof data.rate_limit_core.remaining === 'number') {
    out(`   rate limit remaining: ${data.rate_limit_core.remaining}/${data.rate_limit_core.limit}`);
  }
  if (data.errors && data.errors.length > 0) {
    out(`⚠️  ${data.errors.length} non-fatal collection error(s) — see JSON output`);
  }
  return 0;
}

const SEVERITY_RANK = { info: 0, low: 1, medium: 2, high: 3 };

async function runAudit(args, deps) {
  const collector = createCollector(deps.runner || defaultRunner);
  const data = await collector.collectAudit({ org: args.org, limit: args.limit, deep: args.deep });
  const thresholds = {};
  if (args.maxAgeDays !== null && args.maxAgeDays !== undefined) {
    thresholds.draftLowDays = args.maxAgeDays;
    thresholds.branchStaleDays = args.maxAgeDays;
  }
  const findings = buildFindings({ generated_at_utc: deps.now().toISOString(), ...data }, thresholds);
  const document = { generated_at_utc: deps.now().toISOString(), ...data, findings };
  const paths = writeAudit({ document, format: args.format, outDir: args.out });
  const counts = severityCounts(findings);
  const out = deps.stdout || ((line) => console.log(line));
  out(`✅ Audit: ${data.repos.length} repositories · findings HIGH ${counts.HIGH} · MEDIUM ${counts.MEDIUM} · LOW ${counts.LOW} · INFO ${counts.INFO}`);
  for (const p of paths) out(`   ${p}`);
  if (data.rate_limit_core && typeof data.rate_limit_core.remaining === 'number') {
    out(`   rate limit remaining: ${data.rate_limit_core.remaining}/${data.rate_limit_core.limit}`);
  }
  const threshold = SEVERITY_RANK[args.failOn] ?? SEVERITY_RANK.high;
  const hit = findings.some((f) => (SEVERITY_RANK[f.severity.toLowerCase()] ?? -1) >= threshold);
  return hit ? 1 : 0;
}

async function run(argv, deps = {}) {
  const stdout = deps.stdout || ((line) => console.log(line));
  const stderr = deps.stderr || ((line) => console.error(line));
  const runDeps = {
    runner: deps.runner || defaultRunner,
    now: deps.now || (() => new Date()),
    stdout,
    stderr,
  };

  let args;
  try {
    args = parseArgs(argv);
  } catch (err) {
    if (err instanceof UsageError) {
      stderr(`❌ ${err.message}`);
      stderr(HELP);
      return 2;
    }
    throw err;
  }

  if (args.help) {
    stdout(HELP);
    return 0;
  }

  try {
    if (args.command === 'audit') {
      return await runAudit(args, runDeps);
    }
    return await runInventory(args, runDeps);
  } catch (err) {
    if (err instanceof GhUnavailableError || err instanceof GhUnauthenticatedError) {
      stderr(`❌ ${err.message}`);
      return 2;
    }
    if (err instanceof CollectorError) {
      stderr(`❌ Collection failed: ${err.message}`);
      return 3;
    }
    throw err;
  }
}

module.exports = { run, parseArgs, HELP, UsageError };
