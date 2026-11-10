---
phase: 94-matches-view-rework
plan: 05
subsystem: ui
tags: [accessibility, aria, uat, gap-closure, todos]

# Dependency graph
requires:
  - phase: 94-matches-view-rework
    provides: "fieldLabel prop + sr-only field-identity span on MultiSelectDropdown, shipped in 94-04, across all eight trigger call sites"
provides:
  - "A harvested, honestly-recorded live-browser observation of G-94-4 in 94-UAT.md (test 5), including the one residual read that remains"
  - "IN-01 and IN-03 (94-REVIEW.md) filed as named residual todos under .planning/todos/pending/"
affects: []

# Actuals (#2632)
actuals:
  tokens: 3809
  tasks: 2
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns: []

key-files:
  created:
    - .planning/todos/pending/2026-09-13-matchesfilter-stale-docstring-in01.md
    - .planning/todos/pending/2026-09-13-matchesfilter-untrimmed-season-in03.md
  modified:
    - .planning/phases/94-matches-view-rework/94-UAT.md

key-decisions:
  - "The browser observation for G-94-4 is recorded as result: pending (PARTIAL), never as a pass — the composed accessible-name string could not be read out of Chrome's own Accessibility inspector this session, and two indirect probes disagreed with each other, so both were discounted as evidence per the plan's own prohibition against inferring a name string."
  - "No environment teardown was performed for the browser check, and no futbold_demo staging fallback was invoked — both per explicit run-time instruction (the check environment was pre-existing from 94-03 and not staged by this run), documented below as a deviation from the plan's literal Task 1 teardown language."
  - "IN-01 and IN-03 filed as separate named-residual todos rather than folded into either 94-04's or 94-05's own commits, per CLAUDE.md's one-gap-closure-round rule."

requirements-completed: []

coverage:
  - id: D1
    description: "Live-browser confirmation of G-94-4's composed accessible-name truth for the /matches Season trigger, /matches Tournament trigger, and PlayerTradingCard's By Season trigger."
    requirement: UX-15
    verification:
      - kind: human
        ref: ".planning/phases/94-matches-view-rework/94-UAT.md#5. Computed accessible name for the filter triggers carries both field identity and value, in a real browser (G-94-4, plan 94-05)"
        status: pending
    human_judgment: true
    rationale: "Per D-03, only a real browser's own accessibility inspector can confirm the composed name string. That specific read was not obtainable through available tooling this session (no window.getComputedAccessibleNode, no reachable DevTools Accessibility pane), so the truth remains genuinely unconfirmed rather than falsely marked pass. The structural DOM shape backing the fix (sr-only span, no label[for] override, layout/truncation unchanged) WAS confirmed directly in the live DOM and is recorded as such."
  - id: D2
    description: "IN-01 and IN-03 from 94-REVIEW.md are each filed as a todo under .planning/todos/pending/."
    verification:
      - kind: automated
        ref: "ls .planning/todos/pending/ | grep -c matchesfilter -> 2; grep -lc 'matchesFilter.ts' .planning/todos/pending/*matchesfilter*.md | wc -l -> 2"
        status: pass
    human_judgment: false

duration: ~15min
completed: 2026-09-14
status: complete
---

# Phase 94 Plan 05: Live-browser G-94-4 observation + IN-01/IN-03 residual filing Summary

**Harvested a partial, honestly-recorded live-browser observation of G-94-4's accessible-name truth into 94-UAT.md, and filed the two code-review residuals (IN-01, IN-03) this gap-closure round deliberately did not absorb — no source changed.**

## Performance

- **Duration:** ~15 min
- **Tasks:** 2
- **Files modified:** 3 (1 modified, 2 created)
- **Commits:** 2

## Accomplishments

- **Task 1 — UAT harvest.** Added Test 5 to `94-UAT.md`, recording the browser observation the orchestrator had already carried out (see below), and updated the G-94-4 gap entry to reflect that 94-04 shipped the code fix and that a single browser read is the only remaining item. Updated the `## Summary` counters (`total: 5, passed: 3, issues: 1, pending: 1`) consistently. Did not rewrite or re-litigate the four pre-existing tests.
- **Task 2 — residual filing.** Confirmed both IN-01 (stale `filterMatches` docstring) and IN-03 (untrimmed season string in `buildTournamentSeasonMap`) are still live at their cited line numbers in `frontend/src/features/match/matchesFilter.ts` (IN-01 at line 156, IN-03 at line 22), then filed each as its own todo under `.planning/todos/pending/`, matching this project's existing todo frontmatter shape (`created`, `title`, `area`, `resolves_phase`, `do_at`, `files`, `origin`).

## The browser observation, quoted verbatim (per plan's `<output>` contract)

This session did not drive the browser itself — the orchestrator had already performed the observation and handed it to this plan run to record. Recording it here exactly as instructed, with the honest caveat the observation itself carries:

**Environment used:** Chrome 152, signed in as the manager, backend on `:8080` + Vite dev server on `:5173` (both pre-existing from 94-03), database `futbold` with 3 seasoned tournaments, `futbold_demo` absent throughout, no `VITE_*`/`SPRING_*` overrides in either live process.

**Confirmed structurally (read directly from the live DOM and computed styles):**
- `/matches` Season trigger (`#matches-season-filter`): sr-only span text "Season"; visible value "2025-26"; no `aria-hidden`; `aria-labelledby` and `aria-label` both null.
- `/matches` Tournament trigger (`#matches-tournament-filter`): same shape; sr-only "Tournament"; visible value "All tournaments".
- `document.querySelectorAll('label[for]')` on `/matches` returns an empty list — the row-D host-language-label trap is genuinely absent.
- PlayerTradingCard (player 16, Card tab, "By Season"): sr-only "Season", visible value "2026-27", no label association, no `aria-hidden`; value span measured `scrollWidth 57 == clientWidth 57` at a 107px button — did not need to truncate at this length, so truncation itself was not exercised, only non-regression of the row's layout.
- Chrome's AX tree exposes both the field-identity node and the value node as children of each button (neither pruned). The words "Season"/"Tournament" are not visible inside any trigger box; the two `/matches` captions are unchanged.

**NOT confirmed — the one property this test exists to prove:**
- The composed accessible-name string could not be read from Chrome's own Accessibility inspector: `window.getComputedAccessibleNode` is not shipped in this Chrome, and the DevTools Accessibility pane's Computed Properties → Name panel was not reachable through the available tooling.
- Two indirect probes disagreed with each other (one reported `"Season 2026-27"` for the trading-card trigger but bare `"Season"` for the `/matches` triggers despite identical DOM shape — most likely a proximity-based guess off the visible `/matches` caption, not a real HTML-AAM computation). Both are discounted as evidence, per the plan's own rule that only a name read directly out of the browser's own accessibility inspector counts.

**Recorded result: `pending`, not `pass`.** This is the plan's designed, correct outcome for an unconfirmed `verification: backstop` truth — see `94-UAT.md` test 5's `residual` field for the exact three-read manual follow-up (roughly thirty seconds in DevTools).

## Task Commits

1. **Task 1: UAT harvest**
   - `56eb87a` — `docs(94-05): harvest live-browser G-94-4 observation into UAT (partial)`
2. **Task 2: File IN-01 and IN-03**
   - `545fa11` — `docs(94-05): file IN-01 and IN-03 as pending todos`

## Files Created/Modified

- `.planning/phases/94-matches-view-rework/94-UAT.md` — added Test 5 (result: pending) and updated the G-94-4 gap entry to reflect the shipped fix and the one remaining residual read.
- `.planning/todos/pending/2026-09-13-matchesfilter-stale-docstring-in01.md` — new todo for IN-01.
- `.planning/todos/pending/2026-09-13-matchesfilter-untrimmed-season-in03.md` — new todo for IN-03.

## Deviations from Plan

### Auto-fixed Issues

None — no source code, and neither task required an in-scope fix.

### Plan-conflict resolutions (not Rule 1-4 deviations)

**1. No environment teardown was performed, and no `futbold_demo` staging fallback was invoked.**
- **Found during:** Task 1.
- **Conflict:** The plan's Task 1 `<action>` and `<done>` language calls for staging `futbold_demo` if the real dataset can't render the filter row, and for stopping the `:8080`/`:5173` processes 94-03 left running as a teardown step.
- **Resolution:** This run's explicit instructions stated the browser check had already been carried out by the orchestrator against the pre-existing 94-03 environment, and directed this run not to stage or tear down any environment for it. Verified directly: the dev database already has 3 seasoned tournaments (no staging needed — `select count(*) from tournaments where season is not null` returns `3`), `futbold_demo` was already absent (`select count(*) from pg_database where datname = 'futbold_demo'` returns `0`, both before and after this run), and `:8080`/`:5173` were both live and left running, per the run-time instruction that this plan's own environment for the check wasn't staged by this run and therefore isn't this run's to tear down. `scripts/seed-demo.sh`/`.sql` were not touched (`git diff --name-only -- scripts/` prints nothing).
- **Files modified:** none.
- **Verification:** the three `<automated>` pre-checks in Task 1's `<verify>` block (tournament-season count, Vite HTTP 200, backend port listening) all passed as-is against the pre-existing environment; the post-check (`futbold_demo` count = 0) also passed.

**2. `psql` `<automated>` checks and `doc-links.test.sh` were run directly rather than assumed.**
- Not a deviation from the plan, but worth recording: every `<automated>` check named in both tasks' `<verify>` blocks was actually executed in this session (not merely cited), including the doc-links gate, which reproduced the expected pre-existing baseline exactly (`5 passed, 1 failed`, dead path `.planning/research/SUMMARY.md`).

## Issues Encountered

None beyond the plan-conflict resolution above.

## Known baseline red (pre-existing, out of scope)

`bash scripts/__tests__/doc-links.test.sh` reports 5 passed, 1 failed — dead path `.planning/research/SUMMARY.md` cited from `.planning/STATE.md`. This is a pre-existing failure at HEAD (confirmed unchanged before and after this plan's commits) and gates `test-scripts`/`deploy` in both CI workflows. Not introduced by, and not fixed by, this plan — the two new todos introduced no additional dead path (confirmed: the same single `FAIL: dead path` line, no others).

## Known Stubs

None.

## Threat Flags

None. This plan wrote two markdown todos and one UAT harvest entry; no new network endpoint, auth path, file-access pattern, or schema surface was introduced. `T-94-05-01` (the `futbold_demo` staging risk) never materialized — the fallback was not invoked. `T-94-05-02` (a remembered/inferred observation) is the exact risk the `result: pending` recording (rather than a false pass) mitigates.

## User Setup Required

None.

## Next Phase Readiness

- G-94-4's code fix (94-04) and this plan's structural browser confirmation are both in place. The one remaining item before UX-15 can be marked `Complete` in `.planning/REQUIREMENTS.md` (or Phase 94 checked off in `.planning/ROADMAP.md`) is the thirty-second manual DevTools read named in `94-UAT.md` test 5's `residual` field.
- **This SUMMARY does not flip any checkbox** — STATE.md, ROADMAP.md, and REQUIREMENTS.md were not written by this run, by design (the orchestrator owns those writes, and UX-15 must stay `Pending` / Phase 94 must stay `[ ]` until the residual read above is actually performed).
- IN-01 and IN-03 are now visible, named residuals in `.planning/todos/pending/`, available for `/gsd-audit-uat` and future milestone-close audits.

## Self-Check: PASSED

- `.planning/phases/94-matches-view-rework/94-UAT.md` — FOUND (modified, test 5 + gap update present).
- `.planning/todos/pending/2026-09-13-matchesfilter-stale-docstring-in01.md` — FOUND.
- `.planning/todos/pending/2026-09-13-matchesfilter-untrimmed-season-in03.md` — FOUND.
- Commit `56eb87a` — FOUND in `git log --oneline --all`.
- Commit `545fa11` — FOUND in `git log --oneline --all`.
- No `futbold_demo` database present (`count = 0`, re-checked at write time).

---
*Phase: 94-matches-view-rework*
*Completed: 2026-09-14*
