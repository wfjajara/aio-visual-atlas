# Visual Atlas N2 — validation snapshot

Date: 2026-11-25  
Branch: `spike/n2-static-prototype-2026-11-25`  
Scope: isolated local prototype; synthetic fixtures only.

## Implemented in this increment
- Browser URL hash context for material index and view mode.
- History entry on navigation/view changes and restore on browser back/forward.
- Search includes fixture detail text as well as title and summary.
- Existing circular 01–10 navigation and demo-only boundaries retained.

## Checks (observed)
- JavaScript syntax check: PASS (`node --check`, Node v22.16.0).
- Fixture count: PASS (10).
- Fixture IDs unique and canonical DEMO-001…DEMO-010: PASS.
- Circular navigation expression present: PASS.
- URL context (material and view) present: PASS.
- Browser back/forward handler (`popstate`) present: PASS.
- Local search handler present: PASS.
- No fetch/XHR/WebSocket network primitives found in app JS: PASS.
- Simulated DOM harness: PASS for initial render, nav selection, circular wraparound, search match, no-result state, clearing search, view toggle and simulated popstate restore.

## Limits
The DOM harness is a Node-based simulation, not a browser test. Browser rendering, actual responsive behavior, browser-native history behavior, mobile devices and automated accessibility remain NOT TESTED.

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
- TESTED: static checks plus simulated DOM harness only.
- VERIFIED: readback of the GitHub file and local checks; not browser-verified.
- SYNCED: not claimed.
- N2 maturity: not promoted; browser-level validation remains outstanding.
