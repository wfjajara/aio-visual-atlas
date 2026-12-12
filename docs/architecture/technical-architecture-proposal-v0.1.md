# Visual Atlas — Technical Architecture Proposal v0.1 (Decision Pending)

**Project:** AIO Digital Office / Hub — Arquitetura e Entrega  
**Repository:** wfjajara/aio-visual-atlas  
**Date:** 2026-11-25  
**Status:** PROPOSAL — awaiting CEO ratification; not an implementation baseline.

## 1. Purpose and first increment
Build a local, non-production prototype to validate the N2 navigation experience and visual structure. The first increment must use synthetic/demo content only, contain no credentials or live-source connections, and be deploy-free.

## 2. Proposed technology candidates (not selected)
- **Frontend:** React + TypeScript.
- **Build/dev environment:** Vite.
- **Styling:** CSS modules or plain CSS with design tokens; avoid committing to a UI framework before a lightweight evaluation.
- **Content model for prototype:** local typed fixtures (JSON/TS), not a database.
- **Navigation:** client-side routes or a simple state-based navigator; choose after comparing the 10-material flow and return-context requirements.
- **Testing:** Vitest for unit/static behavior and Playwright for browser interaction tests, subject to availability and local setup.
- **Persistence:** none for prototype by default. Browser-local state only if a specific N2 test requires it and its scope is documented.
- **Hosting/deployment:** none in this phase.

## 3. Scope of N2 prototype
- Single integrated shell and persistent navigation.
- Canonical ten-material menu and ordering.
- Active material state, breadcrumbs/context indicators, previous/next (circular 01–10), menu return.
- Search over the ten prototype materials only; explicit empty/partial/error states as applicable.
- Recent/context return demonstrator, clearly labeled as prototype behavior.
- Executive/detail presentation selector only if it can be implemented without expanding scope.
- Synthetic content and obvious prototype labeling.

## 4. Explicit exclusions
No live Notion, Box, Dropbox, GitHub or other source connections; no ingestion/indexing; no graph persistence; no authentication/authorization implementation; no real user data; no backend/API/database; no write operations; no deployment; no costs or paid services.

## 5. Architecture boundary
AIO Hub remains institutional authority and governance. Visual Atlas is the navigation/reference experience and does not approve, execute, dispatch, or change source systems. No operational orchestration role is assigned to Visual Atlas.

## 6. Security and privacy baseline for the demo
- Synthetic data only.
- No secrets, tokens, credentials, or personal data.
- No external network calls by the demo.
- Fail closed for any future source access; prototype does not simulate authorization as if it were real.
- Demo labels must distinguish sample, inferred, confirmed and unverified content.

## 7. Proposed repository structure
```
README.md
docs/
  architecture/
    technical-architecture-proposal-v0.1.md
  product/
    n2-prototype-scope.md (future, after ratification)
src/ (future, after ratification)
tests/ (future, after ratification)
```
This document alone does not create the folders or scaffold.

## 8. Decision gates
1. CEO ratifies or adjusts technology candidates and N2 scope.
2. Architecture record/ADR documents the decision and rationale.
3. Scaffold is created in repository.
4. Static checks and browser tests are run and reported separately.
5. N3/N4/N5 are not included in the N2 implementation increment.

## 9. Recommendation
Proceed with a small React + TypeScript + Vite local prototype using typed synthetic fixtures and no backend, connection, persistence or deployment. This is a recommendation only, not a decision.

**Status:** PROPOSED; APPROVAL PENDING. IMPLEMENTED: no. TESTED: no. VERIFIED: file commit/readback pending. SYNCED: no.

*Addendum 2026-12-12 (raio-x): commit `1cc10c8` is an ancestor of `main` — file VERIFIED/SYNCED at that commit; the remaining status (`PROPOSED; APPROVAL PENDING. IMPLEMENTED: no. TESTED: no.`) is unchanged and still accurate for `main`. See `adr-0001-spike-freeze-and-canonical-demo.md` and `../reports/REVIEW-2026-12-12-INVENTORY-AUDIT.md`.*
