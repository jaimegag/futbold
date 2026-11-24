---
phase: 142-tournament-top-performers
plan: 03
subsystem: testing
tags: [browser-check, claude-in-chrome, synthetic-data, tournament, top-performers, token-view]

requires:
  - phase: 142-tournament-top-performers
    provides: "Plan 01's token endpoint and Plan 02's Top Performers page section"
provides:
  - "142-BROWSER-CHECK.md: thirteen layout-only M rows at 390, 360 and 1024 on synthetic futbold_demo data, ending in Verdict: PASS"
  - "VIEW-20 proven end to end through the running backend by curl (ENDPOINT_OK)"
affects: [142 phase verification, 142 UAT]

actuals:
  tokens: 2100
  tasks: 2
  commits: 1
plan_head_before: c8807d5e0be429d18bcc1f160f63400593254a56
plan_head_after: 72783f649f29c73bd6b92f46e65431b0926497e6
commits: 1

tech-stack:
  added: []
  patterns:
    - "Same-origin iframe per width in a Claude-in-Chrome tab, one M harness evaluated in the iframe realm, layout facts only in the committed record"
    - "Backend bound to the throwaway futbold_demo by a one-shot SPRING_DATASOURCE_URL prefix, proven through ps eww before any page opens"

key-files:
  created:
    - .planning/phases/142-tournament-top-performers/142-BROWSER-CHECK.md
  modified: []

key-decisions:
  - "Verdict PASS on all thirteen rows, so no rule 2(b) fix was needed and no source file changed"
  - "gapAbove (24 in every row) is recorded for information only, because the page's space-y-6 sets it and this phase does not change it"

patterns-established:
  - "Minors' data stays off screen and out of the repo: M returns no names, the datasource line is proven first, and the record holds counts, fixed labels and pixel measurements only"

requirements-completed: [TOUR-07, TOUR-08, TOUR-09, VIEW-19, VIEW-20]

coverage:
  - id: D1
    description: "The token endpoint answers as VIEW-20 requires through the running stack: tournament 2 returns 7 rows with only assists, goals, playerId and playerName (ids 9, 10, 12, 13, 14, 15, 16, inactive 13 to 16 included), tournament 1 returns ids 9, 10, 11, 12, a fixture-less tournament returns [], an unknown id 404, an unknown token 401"
    requirement: VIEW-20
    verification:
      - kind: integration
        ref: "Task 1 ENDPOINT_OK, curl against the :8080 backend bound to futbold_demo (recorded in 142-BROWSER-CHECK.md Setup)"
        status: pass
    human_judgment: false
  - id: D2
    description: "At 390px and 360px, in manager and token mode, Top Performers is the body's last section with margin-top 0px, no horizontal overflow, stacked cards, zero links, and the correct headings, labels and name counts on league and cup tournaments"
    requirement: TOUR-07
    verification:
      - kind: manual
        ref: "142-BROWSER-CHECK.md rows m-league, m-cup, t-league, t-cup at 390 and 360"
        status: pass
    human_judgment: true
    rationale: "Layout cannot be observed in jsdom; measured in a real browser on synthetic data"
  - id: D3
    description: "The 40-character name truncates with an ellipsis on an inner span.truncate, not inside a button or a badge, in both modes at 390 and 360 (UC-8)"
    requirement: TOUR-07
    verification:
      - kind: manual
        ref: "142-BROWSER-CHECK.md rows m-league, m-league-expanded, t-league at 390 and 360 (namesTruncated 1, ellipsis true, nameTags SPAN, nameInButton false, nameInBadge false)"
        status: pass
    human_judgment: true
    rationale: "Truncation needs a layout engine; the backstop truth for UC-8"
  - id: D4
    description: "The 4-way tie of inactive players shows '+1 more' (aria-expanded false, 6 names), expands to 7 names with 'Show less' (aria-expanded true), and the expanded page has no horizontal scroll (TOUR-09, D-07, SC-4)"
    requirement: TOUR-09
    verification:
      - kind: manual
        ref: "142-BROWSER-CHECK.md rows m-league and m-league-expanded at 390 and 360"
        status: pass
    human_judgment: true
    rationale: "Overflow after expansion cannot be observed in jsdom"
  - id: D5
    description: "A fixture-less tournament shows the empty copy and no card label as the page's last section (TOUR-08)"
    requirement: TOUR-08
    verification:
      - kind: manual
        ref: "142-BROWSER-CHECK.md rows m-empty at 390 and 360 (empty true, labels [], names 0)"
        status: pass
    human_judgment: true
    rationale: "Real-browser confirmation of the jsdom-proven empty state"
  - id: D6
    description: "A logged-out token holder sees the same section in the same place as the manager at 390 and 360 (VIEW-19), and the two cards sit side by side at 1024"
    requirement: VIEW-19
    verification:
      - kind: manual
        ref: "142-BROWSER-CHECK.md rows t-league and t-cup at 390 and 360, m-league-wide at 1024 (stacked false)"
        status: pass
    human_judgment: true
    rationale: "Same-place and side-by-side layout need a layout engine"

duration: interactive checkpoint
completed: 2026-11-24
status: complete
---

# Phase 142 Plan 03: Tournament Top Performers Browser Check Summary

**Top Performers proven in a real browser on synthetic data: last section, no overflow, stacked cards, an ellipsised 40-character name and a working 4-way tie toggle at 390px and 360px in manager and token mode, side by side at 1024px, plus the token endpoint proven through the running backend**

## Performance

- **Duration:** one headless task plus one interactive checkpoint
- **Completed:** 2026-11-24
- **Tasks:** 2
- **Files modified:** 1 (the record only; no source file changed)

## Accomplishments

- VIEW-20 end to end: with a token minted for synthetic player 1, tournament 2 returned 7 rows with keys exactly assists, goals, playerId and playerName, ids 9, 10, 12, 13, 14, 15 and 16, so the inactive players 13 to 16 are included. Tournament 1 returned ids 9, 10, 11 and 12, the fixture-less tournament returned `[]`, an unknown tournament id answered 404 and an unknown token 401 (Task 1, ENDPOINT_OK). DATA_OK printed `64,4,1,true` and DATASOURCE_OK proved the :8080 backend bound to futbold_demo before any page opened.
- All thirteen M rows passed (390 and 360 for m-league, m-league-expanded, m-cup, m-empty, t-league and t-cup; 1024 m-league-wide). In every row the section is the body's last child with margin-top 0px and heading class `text-lg font-semibold`, `pageOverX` is 0, `cardRightOut` is negative and `links` is 0. League rows read headings League Standings, Matches, Top Performers with 6 names and a `+1 more` toggle (7 names and `Show less` expanded); cup rows read Matches, Cup Bracket, Top Performers with 4 names and no toggle; the fixture-less cup shows the empty copy with no card label. The long name truncates with an ellipsis on a SPAN outside any button or badge. The cards stack at 390 and 360 and sit side by side at 1024.
- `gapAbove` read 24 in every row. It is informational only and comes from the page's `space-y-6`.
- Token rows were taken after one `POST /api/auth/logout` (200, then `/api/auth/me` 401), so the session did not win.

## Task Commits

1. **Task 1: synthetic futbold_demo path, curl proof, harness** - no commit by design. Everything it wrote lived in the gitignored `local/142/`, and the seed scripts stayed unchanged.
2. **Task 2: browser measurement, record and teardown** - `72783f64` (docs)

**Plan metadata:** committed with this SUMMARY (docs: complete plan)

## Files Created/Modified

- `.planning/phases/142-tournament-top-performers/142-BROWSER-CHECK.md` - Setup, the thirteen M rows, `Verdict: PASS`, Teardown. Layout facts only: no player name, token, screenshot or DOM dump.

## Decisions Made

- Judged every row against the plan's step 6 rules while measuring and wrote PASS only because all thirteen passed.
- Kept `gapAbove` unjudged, as planned, since the page's `space-y-6` sets it.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] futbold_demo created with `createdb`, not by seed-demo.sh**
- **Found during:** Task 1
- **Issue:** the `futbold` role lacks CREATEDB, so `scripts/seed-demo.sh` could not create the database itself.
- **Fix:** `createdb -O futbold futbold_demo` as the shell superuser, then `scripts/seed-demo.sh` ran unmodified and printed "Seed applied to futbold_demo".
- **Files modified:** none (database only)
- **Commit:** none

No rule 2(b) fix was needed: every row passed, so no frontend or backend file changed.

## Issues Encountered

None beyond the CREATEDB note above.

## Teardown

The demo-bound backend was stopped and :8080 restarted as a plain `mvn spring-boot:run` with no futbold_demo datasource (java pid 78604). Vite on :5173 (pid 44806) was untouched throughout. `futbold_demo` was dropped, `local/142` was removed, and `scripts/seed-demo.sql` and `scripts/seed-demo.sh` are byte-identical to the base. The plan's verify printed RECORD-OK and TEARDOWN-OK.

## User Setup Required

None - no external service configuration required.

## Threat Flags

None. The plan adds no endpoint, input or dependency. T-142-08 held (the futbold_demo datasource line was proven through `ps eww` before any tournament page opened, and M returns no names), T-142-09 held (the top-up ran only against futbold_demo behind a `current_database()` guard), and T-142-10 held (database dropped and scratch removed, TEARDOWN-OK).

## Known Stubs

None.

## Next Phase Readiness

All three plans of Phase 142 are complete. The phase is ready for verification by the orchestrator. Phase completion is not marked here.

## Self-Check: PASSED

- `.planning/phases/142-tournament-top-performers/142-BROWSER-CHECK.md` exists on disk and is tracked.
- `72783f64` is an ancestor of HEAD; `commits: 1` measured from `git rev-list --count c8807d5e..HEAD`.

---
*Phase: 142-tournament-top-performers*
*Completed: 2026-11-24*
