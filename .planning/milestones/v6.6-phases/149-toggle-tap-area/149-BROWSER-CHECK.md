# Phase 149 — Browser Check (A11Y-02)

## Setup

- HEAD: `1217cd42` (feat commit `3978fc3b`, `py-1 -my-1` on the toggle).
- Step 1 pre-check: `RESTORE-FUTBOLD`; :8080 listener pid 66581, :5173 listener pid 48470 (Vite dev server, current tree).
- Demo stack: `futbold_demo` created with `createdb -O futbold futbold_demo`, migrated by the demo backend (pid 58453, started with a one-shot `SPRING_DATASOURCE_URL` prefix, nothing exported), then seeded by `scripts/seed-demo.sh`. Binding proof printed `DEMO-STACK-OK` before any page opened.
- Dataset: stock `scripts/seed-demo.sql` (2 tournaments, 5 matches, 60 player_match_stats rows) plus one UPDATE on match 5 for player ids 1, 2, 4, 5 and 6 (goals = 1, assists = 1): `UPDATE 5`. Both cards showed `+2 more` on both pages, so the tweak took. No committed file changed.
- Method: one Claude-in-Chrome tab; a fresh same-origin iframe (border 0) per page and width at 390x844 and 360x800, measured `contentWindow.innerWidth` 390 and 360; harness (`window.M`) evaluated in the iframe realm via `contentWindow.eval`; both toggles expanded with `element.click()` from the iframe realm; D-01/D-02 compared by swapping each toggle's class list in place to the HEAD list and re-measuring, then restoring it.
- /stats used its default By Tournament selection (tournament 2); no manual selection was needed.
- Sign-in: the tab already held a manager session (`/api/auth/me` 200); no credentials were typed or read.

## Measurements

| Page | Width | State | h | HEAD h | Hit | Names | dW | dCardH | dTextY |
|------|-------|-------|---|--------|-----|-------|----|--------|--------|
| /stats | 390 | collapsed | 24 / 24 | 16 / 16 | yes | 3 / 3 | 0 | 0 | 0 |
| /stats | 390 | expanded | 24 / 24 | 16 / 16 | yes | 5 / 5 | 0 | 0 | 0 |
| /stats | 360 | collapsed | 24 / 24 | 16 / 16 | yes | 3 / 3 | 0 | 0 | 0 |
| /stats | 360 | expanded | 24 / 24 | 16 / 16 | yes | 5 / 5 | 0 | 0 | 0 |
| /tournaments/2 | 390 | collapsed | 24 / 24 | 16 / 16 | yes | 3 / 3 | 0 | 0 | 0 |
| /tournaments/2 | 390 | expanded | 24 / 24 | 16 / 16 | yes | 5 / 5 | 0 | 0 | 0 |
| /tournaments/2 | 360 | collapsed | 24 / 24 | 16 / 16 | yes | 3 / 3 | 0 | 0 | 0 |
| /tournaments/2 | 360 | expanded | 24 / 24 | 16 / 16 | yes | 5 / 5 | 0 | 0 | 0 |

h, HEAD h and Names read `Scorers / Assisters`. Collapsed text was `+2 more` and expanded text `Show less` on every toggle. Hit is `document.elementFromPoint` at the box's horizontal centre, 1px below its top edge and 1px above its bottom edge, both resolving (via `closest('button')`) to the toggle. Lengths are CSS px rounded to one decimal; dW, dCardH and dTextY are the larger absolute value of the two toggles.

Verdict: PASS — every toggle is at least 24px tall and hit-testable at 390 and 360 on /stats and /tournaments/2, card height, text position and width are unchanged against the HEAD class list, and each toggle expands its rank from 3 to 5 names.

## Teardown

- Claude-in-Chrome tab: closed.
- Demo backend (pid 58453): stopped by SIGTERM; :8080 freed.
- :8080: restarted with `SPRING_PROFILES_ACTIVE=local` only (pid 59247); `RESTORE-FUTBOLD`.
- :5173: pre-existing Vite server (pid 48470) left running.
- futbold_demo: 0 sessions, dropped with `dropdb futbold_demo`.
- local/149: removed.
- futbold: present.
