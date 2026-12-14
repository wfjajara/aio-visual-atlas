# Changelog

All notable changes to this project will be documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
This repository has no tags or releases yet; entries below are seeded from
git history headlines only (no invented backfill).

## [Unreleased]

### Changed (maintenance continuation 2026-12-13, AIOX team review)
- `scripts/verify.mjs` hardened to the playbook P2 must-fail list
  (security/reports presence, U+FFFD, required index links + 7-section
  order, duplicate ADR ids, `.nvmrc` pin content) + VA-7 full-SHA guard
  (ADR-0001 is the single source) + VA-8 hardcoded-path guard with a named
  exception for the known dead `.cmd`.
- `docs/README.md` rewritten to the P0 7-section template (working spike
  table as subsection; ADR exception declared until Fase 1); new
  `docs/reports/README.md` declares the dated-evidence exception (the
  2026-12-12 report was removed from the public tree on 2026-12-13).
- Backlog restructured to Estado atual / Registro datado / Pendente
  (externo); stale `## Baseline` removed. VA-5a/VA-6a/VA-7/VA-8a closed;
  VA-5b/VA-6b/VA-8b stay as CEO/external pendings with criteria.
- `SECURITY.md` corrected to the real public visibility + GitHub Private
  Vulnerability Reporting enabled; `docs/security/README.md` statement
  corrected ("no product code" → gate + documented dead `.cmd`).
- CI: actions pinned by SHA (checkout/setup-node v7), path filters on
  triggers removed (verify runs on every push/PR to `main`).
- Dependabot recount via API (2026-12-13): 30 open (22 high, 8 medium);
  stale 64 / 26+38 counts corrected in aiox-runtime/verification docs.
- Hygiene: `git fetch --prune` (11 stale local refs); deleted the 2 remote
  branches of already-merged PRs (#19, #29). Spike branches untouched.

### Added
- Structure wave (P0/P1 adapted to a docs/bootstrap repo): docs index,
  operations docs (backlog, verification, env-baseline, aiox-runtime),
  architecture doc, ADR-0001 (spike freeze + provisional canonical demo with
  frozen SHAs), formal 2026-12-12 inventory/audit/review report, CHANGELOG,
  LICENSE, .editorconfig/.nvmrc/.gitattributes, `scripts/verify.mjs`
  structural gate, `.github/workflows/ci.yml`, `.github/dependabot.yml`.

### Fixed
- `.env.example` annotated as AIOX vendor template (own `main` code uses
  zero env vars; real spike vars documented in env-baseline).
- `.gitignore`: `.env.*` (except example), credential files, Python caches
  (`__pycache__/`, `*.pyc`, `.venv/`), `coverage/`.
- Proposal footer dated addendum (commit/readback/synced now true).
- `core-config.yaml` Windows settings (docker_mcp/coderabbit off).
- Stale local refs reconciled via `git fetch --prune`.

### Known limitations (tracked in docs/operations/backlog.md)
- No runnable product or own test suite on `main` yet (prototypes on spike branches).
- The `spike/n3/EXECUTAR-SUITE-N3-23-CASOS-V5.cmd` on `main` is dead (hardcoded paths).
- 64 open Dependabot alerts in vendored manifests; triage pending (PR #4 cross-spawn first).
