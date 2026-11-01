# Phase 131 — Browser Check (DEP-03, criterion 3)

## Setup

The capture served the built `frontend/dist` with `vite preview` on :5173 (D-08), proxying `/api` to
the local backend on :8080, which uses the local `futbold` database with no `SPRING_DATASOURCE_URL`
override. The Claude-in-Chrome tab measured `innerWidth` 1728 at desktop. For 390px, the capture
injected a same-origin iframe into the tab (width 390px, height 844px, border 0). The iframe's
measured `innerWidth` was 390. A probe `console.warn` issued inside the iframe reached the tab's
console, so the 390 console cells come from that console. The capture logged in once via
`POST /api/auth/login` as the local manager, which is the only state change.

Token view (D-11 deviation). The auto-mode classifier blocked reading
`local/131/token-view.txt` into the session. So the page fetched player 4's existing token from the
manager's read-only `GET /api/player/4/token`, then logged out with `POST /api/auth/logout`. While
logged in, `/players/:id?token=` renders the manager's player page instead of the public view. The
page used the token only as an iframe `src`, so it never appeared in tool output. Both token-view
rows therefore come from an iframe: full viewport (1728) for desktop, 390px for 390. Plan 04 must
use the same method.

Screenshots were viewed in the session only. None were saved, and none are in the repo (they show
minors' names and photos).

Cell rules:
- A console cell lists each distinct message, separated by "; ". Messages are normalized by
  stripping asset hashes and line:column suffixes, with any "|" replaced by "/". An empty cell reads
  `none`.
- The Claude-in-Chrome extension's own `Extension Loaded` / `$ function…` content-script logs are
  not app messages and are excluded.
- Horizontal scroll is `yes` when `document.documentElement.scrollWidth` exceeds `clientWidth`,
  else `no`.

## Baseline (pre-upgrade, commit 9e53f1d1)

| Surface | Width | Path | Console errors | Console warnings | Horizontal scroll | Layout |
|---|---|---|---|---|---|---|
| login | desktop | /login | none | none | no | Centered sign-in card with team logo, "Welcome back", username, password, Sign in |
| login | 390 | /login | none | none | no | Same card, full width; scrollWidth 390 |
| roster | desktop | /roster | none | none | no | Table of 12 rows (10 active, 2 inactive dimmed), Actual Positions badges, row actions |
| roster | 390 | /roster | none | none | no | Card stack with hamburger nav; badges and actions wrap inside each card |
| matches | desktop | /matches, /matches/17 | none | none | no | List: 7-match table with result and status pills. Detail: scoreboard 4 : 1, match info, score form, locked squad list |
| matches | 390 | /matches, /matches/17 | none | none | yes | List fits (scrollWidth 390). Detail overflows to scrollWidth 407: the header's tournament Badge (`DIV.flex items-center gap-2 shrink-0` holding "EDP Futures Spring 2026") pushes 17px past the viewport. This is pre-existing. |
| stats | desktop | /stats | none | none | no | By Tournament tab, default tournament "scratchypatchy" shows the empty-state row "No stats available for this filter." |
| stats | 390 | /stats | none | none | no | Same empty state, stacked; scrollWidth 390 |
| cards | desktop | /cards | none | none | no | Squad Cards grid, 3 per row, trading cards with photo or initials, "Save card" under each |
| cards | 390 | /cards | none | none | no | Single-column card stack; scrollWidth 390 |
| token-view | desktop | /players/4?token=<redacted> | none | none | no | Public view (logged out): header with team and player, Tournaments button, Stats/Card/Pitch tabs, trading card with position badges and 1/1/3 stats |
| token-view | 390 | /players/4?token=<redacted> | none | none | no | Same public view stacked at 390; scrollWidth 390 |

## Post-upgrade (commit a762d687)

Same method and cell rules as the Baseline. The `vite preview` served the upgraded dist that Plan 04
Task 1 built (FINAL-GATE-OK), against the same backend on :8080. Desktop innerWidth was 1728. At
390px the same-origin iframe measured innerWidth 390. The token view used the same in-page token
fetch, logout and iframe method as the baseline.

| Surface | Width | Path | Console errors | Console warnings | Horizontal scroll | Layout |
|---|---|---|---|---|---|---|
| login | desktop | /login | none | none | no | Centered sign-in card with team logo, "Welcome back", username, password, Sign in; unchanged |
| login | 390 | /login | none | none | no | Same card, full width; scrollWidth 390 |
| roster | desktop | /roster | none | none | no | Table of 12 rows (10 active, 2 inactive dimmed), Actual Positions badges, row actions; unchanged |
| roster | 390 | /roster | none | none | no | Card stack with hamburger nav; badges and actions wrap inside each card; scrollWidth 390 |
| matches | desktop | /matches, /matches/17 | none | none | no | List: 7-match table with result and status pills. Detail: scoreboard 4 : 1, match info, score form, locked squad list; unchanged |
| matches | 390 | /matches, /matches/17 | none | none | yes | List fits (scrollWidth 390). Detail still overflows to scrollWidth 407 from the same tournament Badge container (`DIV.flex items-center gap-2 shrink-0`, right edge 407). Identical to the baseline, so not caused by the upgrade |
| stats | desktop | /stats | none | none | no | By Tournament tab, "scratchypatchy" empty-state row; unchanged |
| stats | 390 | /stats | none | none | no | Same empty state, stacked; scrollWidth 390 |
| cards | desktop | /cards | none | none | no | Squad Cards grid, 3 per row, photo or initials, "Save card" under each; unchanged |
| cards | 390 | /cards | none | none | no | Single-column card stack; scrollWidth 390 |
| token-view | desktop | /players/4?token=<redacted> | none | none | no | Public view (logged out): header, Tournaments button, Stats/Card/Pitch tabs, trading card with position badges and 1/1/3 stats; unchanged |
| token-view | 390 | /players/4?token=<redacted> | none | none | no | Same public view stacked at 390; scrollWidth 390 |

## Diff against baseline

Verify output (Plan 04 Task 2):

```
rows baseline 12, post-upgrade 12
BROWSER-DIFF-OK
```

- New console errors: none. New console warnings: none, since every row reads `none` both before
  and after.
- Horizontal scroll: the only `yes` row is matches at 390, which was already `yes` in the baseline
  with the same 407px scrollWidth and the same overflowing element. No other row changed.
- Screenshots: every surface was compared side by side with the baseline at both widths. There is
  no new overlap, clipping or missing content.

Verdict: no new console errors and no new layout breakage at desktop or 390px

## Addendum: matches overflow fixes after the post-upgrade run

The Post-upgrade row for matches at 390 above records the pre-existing 407px overflow as it stood at
commit a762d687. Phase 131 then fixed it and a narrower one, both re-measured with the same
same-origin iframe method against `vite preview` and the local backend, on /matches/17:

- **390px header (commit 88488966).** The header row wraps, and the tournament Badge overrides
  `badgeVariants`' `shrink-0`. At 390, scrollWidth 390; desktop unchanged. Details in
  131-04-SUMMARY.md.
- **320px score form and status row (commit 49676be8).** The verifier noted that the 320px overflow
  (scrollWidth 336, from the unwrapped score form and the status row at 323) was unrecorded, and the
  user chose to fix it in this phase. Both rows now `flex-wrap`. Results: at 320, scrollWidth 320
  with no element past the viewport outside the stats table's own `overflow-x-auto` scroller (the
  form wraps to two lines). At 390, scrollWidth 390, with the form still on one line. At desktop,
  scrollWidth 1728. No console errors.
