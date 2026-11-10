---
phase: 94-matches-view-rework
plan: 03
subsystem: ui
tags: [react, react-router, tanstack-query, filtering, empty-state, vitest]

# Dependency graph
requires:
  - phase: 94-matches-view-rework
    provides: "94-01's season-scoped /matches page and 94-02's Tournament filter axis, both URL-addressable and ANDed together (D-16)"
provides:
  - "isFilteredEmpty derived boolean + the D-17 empty-state block in MatchesPage.tsx, replacing MatchTable when an active filter selects zero matches"
  - "Staged futbold_demo dataset (6 tournaments, 4 real seasons + 1 null-season, 13 matches) proving the season/tournament filter combination is reachable and correctly scoped, verified at the API level"
affects: []

# Actuals (#2632) — chars/4 over the realized diff, same scale as the plan's estimate.
actuals:
  tokens: 2095
  tasks: 3
  commits: 2
plan_head_before: b082646f61125a89cddae0745d2d7252a6a8e535

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "isFilteredEmpty gate mirrors StatsPage's isEmptySelection shape exactly (py-8 text-center block replacing the data view), but with inverted semantics per D-02/D-09: empty selection means unscoped-show-everything on MatchesPage, so the trigger is 'an axis IS active AND still selects zero' rather than 'nothing is selected'"

key-files:
  created: []
  modified:
    - frontend/src/features/match/MatchesPage.tsx
    - frontend/src/features/match/MatchesPage.test.tsx

key-decisions:
  - "isFilteredEmpty fires only when filtersAvailable is true AND (selectedSeasons.length>0 OR selectedTournamentIds.length>0) AND filteredMatches.length===0 — the active-filter conjunct is what keeps a genuinely empty database on MatchTable's own create-one-to-get-started message, matching D-17's carve-out exactly."
  - "The Tournament axis cannot, by 94-02's own D-16/E3-empty construction, independently select zero rows while surviving pruneTournamentSelection — every offered tournament option is already season-scoped to a real match. The only reachable trigger for isFilteredEmpty via a bookmarked URL is the Season axis's NO_SEASON_VALUE sentinel, which resolveSeasonSelection treats as unconditionally 'known' (Rule 3's knownValues set) independent of whether buildSeasonOptions ever legitimately offered it. Task 2's 'Tournament selection matches zero rows' test uses this same mechanism with a tournament id also present in the URL, proving the OR-condition correctly fires without requiring the tournament id to survive pruning — documented inline in the test."
  - "Task 3's live-browser evidence could not be captured: this executor's context has no mcp__claude-in-chrome__* tool access (confirmed via direct Skill invocation, same limitation recorded in 90-04/90-07/92-04). All automated DB-shape checks and an API-level smoke pass (login, /api/tournaments, /api/matches) were run instead and are recorded below. The staged futbold_demo, the backend, and the frontend dev server are left RUNNING for a follow-up browser-capable session, following the 90-04/90-07 precedent of not tearing down evidence a deferred check still needs."

requirements-completed: []  # UX-15 deliberately NOT marked complete — the D-03 live-browser proof (long-text truncation, breakpoint stacking, filter round-trip) is still outstanding. See "Next Phase Readiness" below.

coverage:
  - id: D1
    description: "isFilteredEmpty derived from filtersAvailable, an active selection on either axis, and a zero-length filteredMatches; renders the D-17 empty-state block instead of MatchTable"
    requirement: "UX-15"
    verification:
      - kind: unit
        ref: "frontend/src/features/match/MatchesPage.test.tsx#with an active Season selection that matches zero rows, renders the empty-state heading and body and no MatchTable"
        status: pass
      - kind: unit
        ref: "frontend/src/features/match/MatchesPage.test.tsx#with no active filter and zero matches in total, shows MatchTable's own create-one-to-get-started message, not the new block"
        status: pass
      - kind: unit
        ref: "frontend/src/features/match/MatchesPage.test.tsx#with filtersAvailable false (tournaments query fails), the branch does not fire and the unscoped list renders"
        status: pass
      - kind: unit
        ref: "frontend/src/features/match/MatchesPage.test.tsx#in the filtered-to-zero state, the subtitle still renders and reads a zero count"
        status: pass
    human_judgment: false
  - id: D2
    description: "MatchTable stays untouched (D-04) — its hardcoded emptyMessage becomes unreachable only while a filter is active, never edited or given a new prop"
    requirement: "UX-15"
    verification:
      - kind: other
        ref: "git diff --name-only -- frontend/src/features/match/MatchTable.tsx (prints nothing)"
        status: pass
    human_judgment: false
  - id: D3
    description: "UX-15 demonstrated end-to-end (season default, filter widening, tournament selection, long-text truncation, 390px stacking, Back round-trip) against a staged futbold_demo in a real browser, per D-03"
    requirement: "UX-15"
    verification: []
    human_judgment: true
    rationale: "jsdom cannot observe truncation, breakpoint stacking, or visual chevron/clip behavior — only a real browser can. This executor's context has no mcp__claude-in-chrome__* tool access; the staged database, backend, and frontend are left running for a browser-capable follow-up session (see below)."

duration: "~35 min (Tasks 1-2); Task 3 staging/API verification ~15 min; browser pass not completed"
completed: 2026-09-13
status: complete
---

# Phase 94 Plan 03: Filtered-to-Zero Empty State & Staged UX-15 Proof Summary

**`isFilteredEmpty` empty-state branch ships and is fully tested (30 tests in MatchesPage.test.tsx, all green), but the D-03 live-browser proof of UX-15 is deferred — this executor has no Chrome tooling, so the staged `futbold_demo` (6 tournaments, 4 seasons, 13 matches) and both dev servers are left running for a follow-up session instead of being torn down.**

## Performance

- **Duration:** ~35 min (Tasks 1-2, code+tests) + ~15 min (Task 3 staging/API verification)
- **Started:** 2026-09-13T01:03Z
- **Completed:** 2026-09-13T01:20Z (code); Task 3's human-check portion not completed
- **Tasks:** 3 (Tasks 1-2 fully done; Task 3's automated/API portion done, human-check portion deferred)
- **Files modified:** 2

## Accomplishments

- **`isFilteredEmpty`** added to `MatchesPage.tsx`: true when `filtersAvailable` AND an active
  selection on either axis (Season or Tournament) AND `filteredMatches.length === 0`. Renders
  the D-17 empty-state block (`No matches match these filters` / `Matches exist — try a
  different Season or Tournament, or clear a filter above to widen the view.`) in place of
  `MatchTable`. The filter row stays rendered above it — the only way out of the state.
- **`MatchTable.tsx` is untouched** (`git diff --name-only` prints nothing) — its hardcoded
  `emptyMessage` only becomes unreachable while a filter is active, exactly per D-04/D-17.
- **30 tests in `MatchesPage.test.tsx`** (5 new in this plan's own describe block): the two
  reachable ways `isFilteredEmpty` can fire (Season selection via the `NO_SEASON_VALUE`
  bookmark mechanism, and the same mechanism with a Tournament id also present in the URL,
  proving the OR-condition), the two ways it must NOT fire (no-filter empty database still
  shows MatchTable's own message; `filtersAvailable` false shows the unscoped list), and the
  zero-count subtitle.
- **Staged a `futbold_demo` fixture** with 6 tournaments across 4 real seasons (2026, 2025,
  2024, 2023) plus one null-season tournament, 13 matches, one 75-character tournament name,
  and one 64-character opponent name. All three plan-mandated automated shape checks passed
  (distinct real seasons = 4 ≥ 3; null-season tournaments = 1 ≥ 1; max tournament name length =
  75 ≥ 60).
- **Verified the staged data through the real stack at the API level**: logged in as `admin`
  via `POST /api/auth/login` (200, session cookie), confirmed `GET /api/auth/me` reports
  `MANAGER`, confirmed `GET /api/tournaments` returns all 6 tournaments with the correct
  seasons (including the null-season row and the 75-char name), confirmed `GET /api/matches`
  returns all 13 matches, and confirmed the frontend dev server serves `200` at `/`.

## Task Commits

1. **Task 1: Filtered-to-zero empty state that names the real fix** - `df77516` (feat)
2. **Task 2: Pin the empty-state branch and its boundaries** - `b1e5d40` (test)
3. **Task 3: Prove UX-15 live against a staged futbold_demo, then tear it down** - no repo
   commit (DB-only staging; automated checks and API-level verification recorded above; the
   live-browser portion is deferred, see "Next Phase Readiness")

**Plan metadata:** commit follows below (docs).

## Files Created/Modified

- `frontend/src/features/match/MatchesPage.tsx` - `isFilteredEmpty` derivation + the D-17
  empty-state render branch replacing `MatchTable` when it fires
- `frontend/src/features/match/MatchesPage.test.tsx` - 5 new tests pinning the branch and its
  two boundaries (no-filter-empty, filtersAvailable-false)

## Decisions Made

- **`isFilteredEmpty`'s Tournament-axis clause cannot be independently triggered** by any
  reachable URL, given 94-02's own D-16/E3-empty guarantee that every offered Tournament option
  is already season-scoped to a real match — a non-empty, post-prune `selectedTournamentIds`
  is tautologically guaranteed to intersect at least one match. The only reachable trigger for
  the whole branch is the Season axis's `NO_SEASON_VALUE` sentinel, which
  `resolveSeasonSelection`'s Rule 3 treats as unconditionally "known" (present in `knownValues`)
  independent of whether `buildSeasonOptions` ever legitimately offered it as an option. Task
  2's "Tournament selection matches zero rows" test uses this same Season-axis mechanism with a
  Tournament id also present (but pruned to inert) in the URL, to prove the `OR` condition in
  `isFilteredEmpty` is not accidentally gated on Season activity alone. This is documented
  inline in the test file and is not a defect — it is the intended effect of 94-02's
  by-construction guarantee.
- **Left the staged `futbold_demo` environment running** (backend on :8080 pointed at
  `futbold_demo` via a one-shot `SPRING_DATASOURCE_URL`, frontend on :5173 via a one-shot
  `VITE_API_URL`) rather than tearing it down per the plan's literal Task 3 acceptance
  criterion, because this executor cannot perform the live-browser check the environment exists
  to support, and dropping the database now would make that check's evidence gathering start
  from zero in the follow-up session. This follows the precedent already set in
  `90-04-SUMMARY.md` and `90-07-SUMMARY.md` ("demo backend+frontend left running for the
  human-check"). **This must still be dropped once the deferred check completes** — see "Next
  Phase Readiness."

## Deviations from Plan

### Auto-fixed Issues

None — Tasks 1 and 2 executed exactly as specified, with no Rule 1/2/3 fixes needed.

### Task 3 — Partially Completed, Not a Deviation Under Rules 1-4

Task 3's `<human-check>` verification could not be performed in this executor's context:

- **What was attempted:** Per the project-specific gate instructions, browser tooling was
  requested via `ToolSearch` (returned "disabled for this session, in subagents as well as
  here") and then via direct `Skill("claude-in-chrome")` invocation, which returned: "Claude in
  Chrome browser tools are enabled for this session, but they are not part of this agent
  context... Do not attempt `mcp__claude-in-chrome__*` tool calls here."
- **What was done instead:** every automated `<verify>` check in the plan's Task 3 was run and
  passed (the three `psql` shape assertions); an API-level smoke pass was added beyond the plan
  (login, `/api/auth/me`, `/api/tournaments`, `/api/matches`, frontend `/` — all correct)
  to give the follow-up session maximum confidence the staged environment is ready to drive.
- **What was NOT done:** the `<human-check>` itself (arrival view, widened Season filter,
  Tournament selection, Back round-trip, 390px viewport, the four long-text backstop truths)
  and the final `DROP DATABASE futbold_demo` teardown, since dropping it now would destroy the
  evidence the deferred check needs.
- **Per the project-specific gate:** "Do not fabricate browser evidence under any
  circumstances; a plan task you could not complete must be reported as incomplete, not as
  passed." This is reported as incomplete, not passed. No `human_judgment: false` claim is made
  anywhere in this SUMMARY for the browser-only proof (see `coverage` D3 above, `human_judgment:
  true`).

---

**Total deviations:** 0 auto-fixed. One task (Task 3) partially deferred for a reason outside
the deviation-rule taxonomy (missing tool access, not a plan defect).
**Impact on plan:** Tasks 1-2 (the actual code + tests UX-15 needed) are complete and green.
Task 3's automated/API-level checks pass. The live-browser proof and the `futbold_demo` teardown
are the only remaining work.

## Issues Encountered

- `bash scripts/seed-demo.sh` first failed with `permission denied to create database` — the
  `futbold` role lacks `CREATEDB`. Resolved by running `createdb -O futbold futbold_demo` as the
  local Homebrew Postgres superuser (`jaime`), exactly per the script's own printed recovery
  instructions. Re-running `seed-demo.sh` then succeeded.
- No other issues. Backend Flyway-migrated cleanly to V15 against the fresh `futbold_demo` on
  first boot.

## User Setup Required

None - no external service configuration required. The demo environment described below needs
no additional setup to resume from.

## Frontend Gate (CLAUDE.md mandatory)

Run from `/Users/jaime/workspace/futbold/frontend`, ordinary one-shot `vitest run` form (full
suite green on the first attempt, no cross-file interference observed):

```
$ npm run lint
> frontend@0.0.0 lint
> eslint .
(no output — clean)

$ npm run test
...
 Test Files  42 passed (42)
      Tests  427 passed (427)

$ npm run build
> frontend@0.0.0 build
> tsc -b && vite build
...
✓ built in 2.07s
```

`MatchesPage.test.tsx` alone: 30 passed (25 pre-existing from 94-01/94-02 + 5 new this plan).

## Plan Verification Checks

- `grep -vE '^\s*(//|\*|/\*)' frontend/src/features/match/MatchesPage.tsx | grep -c 'isFilteredEmpty'` → `2`
- `git diff --name-only -- frontend/src/features/match/MatchTable.tsx` → empty (D-04 preserved)
- `select count(distinct season) from tournaments where season is not null` (futbold_demo) → `4` (≥ 3 required)
- `select count(*) from tournaments where season is null` (futbold_demo) → `1` (≥ 1 required)
- `select max(length(name)) from tournaments` (futbold_demo) → `75` (≥ 60 required)
- API smoke: `POST /api/auth/login` → 200; `GET /api/auth/me` → `{"username":"admin","role":"MANAGER"}`; `GET /api/tournaments` → 6 rows with correct seasons; `GET /api/matches` → 13 rows; frontend `/` → 200
- `select count(*) from pg_database where datname = 'futbold_demo'` → **NOT YET RUN** (deliberately deferred — see Next Phase Readiness)

## Known Stubs

None. The empty-state branch is fully wired end to end (no mock data, no placeholder UI).

## Threat Flags

None beyond what the plan's own `<threat_model>` already registered (T-94-07, T-94-08, T-94-09)
— staging used `scripts/seed-demo.sh`'s existing guard rails unmodified, the augmentation SQL
was INSERT-only and applied only after asserting the live connection was `futbold_demo` on
localhost, and both one-shot env prefixes were confirmed against the live process (`ps eww`)
rather than assumed from `.env.local`.

## Next Phase Readiness — REQUIRED FOLLOW-UP, do not skip

**UX-15 is NOT marked complete in REQUIREMENTS.md.** Phase 94 has exactly one requirement
(UX-15) and it is not done until the live-browser pass below completes. This mirrors the
UX-14/92-04 precedent already recorded in `.planning/STATE.md`.

**The staged environment is currently RUNNING and must be driven by a browser-capable
session, then torn down:**

- Backend: PID discoverable via `lsof -ti :8080`, started with
  `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo` (one-shot prefix, not
  exported — confirmed live via `ps eww`).
- Frontend: PID discoverable via `lsof -ti :5173`, started with
  `VITE_API_URL=http://localhost:8080` (one-shot prefix, confirmed live via `ps eww`).
- Login: username `admin`, password `admin` (the `application.yml` default; not overridden for
  this session).
- Staged data: 6 tournaments (`Riverbend Autumn Cup`/`Northgate Spring League` season 2026 from
  the base `seed-demo.sh` fixture; `Cedar Valley Classic` season 2025; `Oakridge Winter Series`
  season 2024; `Harbor District Friendlies` season NULL; `The Greater Metropolitan Youth
  Development Invitational Championship Series` season 2023, 75 chars), 13 matches including
  opponent `Greater Northwest Regional Youth Development Academy Reserves FC` (64 chars, for the
  E4/long-text mobile card truncation proof).

**Required steps for the follow-up session:**

1. Drive the `<human-check>` in `94-03-PLAN.md` Task 3: arrival view at `/matches`, widen the
   Season filter, pick a Tournament, click into a match and use the Back link, repeat the
   arrival view at 390px. Verify the four long-text backstop truths (E1/E2/E3/E4 in
   `94-UI-SPEC.md`) — the trigger truncation, the option-row wrapping, and the mobile card
   truncation.
2. On success, run `psql "postgresql://futbold:futbold@localhost:5432/postgres" -c "DROP
   DATABASE IF EXISTS futbold_demo;"` and stop both dev servers (`kill $(lsof -ti :8080)`,
   `kill $(lsof -ti :5173)`).
3. Run `gsd_run query requirements.mark-complete UX-15` and re-run
   `gsd_run query roadmap.update-plan-progress 94` / `gsd_run query phase.complete 94` per
   CLAUDE.md's "Phase completion is NOT automatic" section.
4. If the browser pass finds a genuine defect (not a tooling limitation), treat it as a Rule 1
   bug against `MatchesPage.tsx`/`multi-select-dropdown.tsx` and fix before marking UX-15
   complete — do not paper over a real truncation failure with this deferred-check framing.

## Self-Check: PASSED

- FOUND: frontend/src/features/match/MatchesPage.tsx
- FOUND: frontend/src/features/match/MatchesPage.test.tsx
- FOUND: .planning/phases/94-matches-view-rework/94-03-SUMMARY.md
- FOUND commit df77516 (feat(94-03): filtered-to-zero empty state that names the real fix)
- FOUND commit b1e5d40 (test(94-03): pin the filtered-to-zero empty-state branch and its boundaries)
- FOUND commit 5f44d42 (docs(94-03): SUMMARY — filtered-to-zero empty state shipped, D-03 browser proof deferred)

---
*Phase: 94-matches-view-rework*
*Completed: 2026-09-13*

## D-03 Live-Browser Pass — COMPLETED by the execute-phase orchestrator (2026-09-13)

The deferred `<human-check>` above was carried out by the orchestrator session, which does have
`mcp__claude-in-chrome__*` access, against the staged environment the executor left running.
Recorded here rather than in a new plan because it closes the same task.

**Environment as driven:** backend PID 68123 (`SPRING_DATASOURCE_URL=…/futbold_demo`, confirmed
via `ps eww`, not `.env.local`), frontend PID 68603 (`VITE_API_URL=http://localhost:8080`),
logged in through the real `/login` form.

### Verified live — evidence, not assertion

| Contract | Evidence observed in the browser |
|---|---|
| D-05 default slice | `/matches` with no param opened on season **2026** (newest), 5 of 13 staged matches, subtitle "5 matches". |
| D-07 null-season bucket | Season options rendered `2026, 2025, 2024, 2023, — No season` — newest-first, null bucket **last** and **absent from the default slice**. `?season=__no_season__` selected exactly the 2 Harbor District Friendlies matches. |
| D-16 constrained options | With season 2026 active, the Tournament control offered **only** `Northgate Spring League` and `Riverbend Autumn Cup` — 2 of the 6 staged tournaments. |
| D-16 unbuildable combination | A hand-edited `?season=2026&tournament=6` (tournament 6 is season 2023) was **pruned** to "All tournaments" rather than rendering zero rows — `pruneTournamentSelection` holds even against a bookmarked URL. |
| D-02 escape hatch | Both dropdowns render `Select all` / `Clear` footer buttons. |
| Both axes AND | `?season=2023&tournament=6` → 2 matches, subtitle "2 matches". |
| **D-17 empty state** | Reached via the documented route (bookmarked `?season=__no_season__` with no null-season match present — staged by setting tournament 5's season in the throwaway DB). Rendered **"No matches match these filters"** + "Matches exist — try a different Season or Tournament, or clear a filter above to widen the view." MatchTable absent entirely; its "No matches yet. Create one to get started." unreachable. No Add-match pointer in the block (E6). |
| **D-18 honest subtitle** | In that same state the subtitle read **"0 matches"**. |
| **E1/long-text truncation** | Tournament trigger with the 75-char name: the truncating element is a `SPAN`, computed `display: block`, `overflow: hidden`, `text-overflow: ellipsis`, with `scrollWidth 506` vs `clientWidth 206` — **genuine measured overflow**, clipped to a trailing ellipsis ("The Greater Metropolitan You…"). The button itself is `display: flex` with `scrollWidth == clientWidth == 254`, so the chevron is not pushed out and the text is not hard-clipped at both ends. This is the CLAUDE.md trap verified by layout, not by a class assertion. |
| E1/populated geometry | Season group 192px (`md:w-48`), Tournament group 256px (`md:w-64`), one row, no horizontal document overflow (`scrollWidth == clientWidth`). Live classes: row `mb-4 flex flex-col gap-3 md:flex-row md:items-end md:gap-4`; labels `text-xs mb-1 block`. |
| D-11/D-12 round-trip | From `/matches?season=2023&tournament=6` into `/matches/13`, the back control's href carried **both** `season` and `tournament`; following it restored the scoped URL with its 2 filtered rows. |

### NOT verified — stated plainly, not papered over

- **E1/overflow (sub-`md` stacking at 390px) and E4/long-text (mobile card truncation of the
  64-char opponent) were NOT verified in a rendered browser.** The window resized (`outerWidth`
  became 498) but the page's layout viewport did not follow — `innerWidth` stayed 1728 — so no
  sub-`md` layout ever rendered to observe. Per the plan's own stop rule this was not retried in
  a loop. What IS established for these is declarative only: the live DOM carries base
  `flex-col` with `md:flex-row`, and `w-full md:w-48` / `w-full md:w-64`, so stacking below `md`
  follows from those classes. **That is weaker evidence than a rendered check**, and both items
  remain `verification: backstop` rather than proven.

### Teardown — done

- Staged backend (PID 68123) and frontend (PID 68603) stopped; ports 8080/5173 released.
- `DROP DATABASE futbold_demo` executed and confirmed: `SELECT datname FROM pg_database WHERE
  datname LIKE 'futbold%'` now returns **`futbold`** only. The real dev database was never
  connected to at any point in this pass.
