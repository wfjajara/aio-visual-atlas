# Visual Atlas N2 — validation snapshot

Date: 2026-11-25  
Branch: `spike/n2-static-prototype-2026-11-25`  
Scope: isolated local prototype; synthetic fixtures only.

## Implemented in this increment
- Browser URL hash context for material index and view mode.
- History entry on navigation/view changes and restore on browser back/forward.
- Search now includes fixture detail text as well as title and summary.
- Existing circular 01–10 navigation and demo-only boundaries retained.

## Static checks (observed)
- JavaScript syntax check: PASS (`node --check`, Node v22.16.0).
- Fixture count: PASS (10).
- Fixture IDs unique and canonical DEMO-001…DEMO-010: PASS.
- Circular navigation expression present: PASS.
- URL context (material and view) present: PASS.
- Browser back/forward handler (`popstate`) present: PASS.
- Local search handler present: PASS.
- No fetch/XHR/WebSocket network primitives found in the app JS: PASS.

These are static/local checks, not browser integration tests.

## Not yet tested
- Browser rendering and responsive layouts on actual devices.
- Manual end-to-end navigation, search, browser history, view selector, keyboard and screen-reader behavior.
- Automated accessibility checks.

## Manual browser test plan
1. Open the HTML locally and confirm the synthetic-demo banner.
2. Select items 01 and 10, and verify circular previous/next behavior.
3. Search by title, summary and detail text; test zero results and clearing.
4. Toggle Executivo/Detalhado and verify URL hash changes.
5. Use browser back/forward to restore material and view state.
6. Keyboard-only navigation and focus visibility; check mobile viewport.
7. Confirm no live source, network integration, persistence, real data or deployment is involved.

## Status
- IMPLEMENTED: URL/history and search improvements committed on the isolated spike branch.
- TESTED: static checks listed above only.
- VERIFIED: readback of the GitHub file and local syntax/static checks; not browser-verified.
- SYNCED: not claimed.
- N2 maturity: not promoted; browser-level validation remains outstanding.
