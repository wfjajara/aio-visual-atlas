# Changelog

All notable changes to this project will be documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
This repository has no tags or releases yet; entries below are seeded from
git history headlines only (no invented backfill).

## [Unreleased]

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
