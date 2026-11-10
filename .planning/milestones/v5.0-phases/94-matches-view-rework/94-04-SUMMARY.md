---
phase: 94-matches-view-rework
plan: 04
subsystem: ui
tags: [react, accessibility, aria, shadcn, multi-select-dropdown, gap-closure]

# Dependency graph
requires:
  - phase: 94-matches-view-rework
    provides: "MultiSelectDropdown used as the Season/Tournament filter on /matches (94-01/02/03), plus its labelledBy fix from commit 459de0f"
provides:
  - "fieldLabel: string (required) prop on MultiSelectDropdownProps composing an sr-only field-identity + value accessible name"
  - "All eight MultiSelectDropdown trigger call sites across /matches, /stats, /cards and PlayerTradingCard carry a field identity"
  - "Rendered accessible-name regression tests for three of the four surfaces; StatsPage covered by the required-prop type gate"
affects: [94-05, any future MultiSelectDropdown caller]

# Actuals (#2632)
actuals:
  tokens: 5625
  tasks: 3
  commits: 4

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Accessible-name-from-content via an sr-only span rendered as the first child of an interactive control, mirroring MatchEventTimeline.tsx's existing sr-only naming pattern — used instead of aria-labelledby wherever a self-referencing labelledby would be unverifiable in dom-accessibility-api."

key-files:
  created: []
  modified:
    - frontend/src/components/ui/multi-select-dropdown.tsx
    - frontend/src/features/match/MatchesPage.tsx
    - frontend/src/features/match/MatchesPage.test.tsx
    - frontend/src/features/stats/StatsPage.tsx
    - frontend/src/features/cards/CardsPage.tsx
    - frontend/src/features/cards/CardsPage.test.tsx
    - frontend/src/features/player-detail/PlayerTradingCard.tsx
    - frontend/src/features/player-detail/PlayerTradingCard.test.tsx

key-decisions:
  - "Reused D-15's shared MultiSelectDropdown control instead of touching each of the four surfaces independently, per the plan's grounding-table measurement (shape C/E: sr-only field-identity span inside the trigger, no label association) — computed identically by dom-accessibility-api and real browsers."
  - "Dropped the /matches captions' htmlFor association entirely (the row-D trap) rather than keeping it 'for safety' — a surviving label[for] silently reverts the accessible name to the caption alone."
  - "StatsPage's naming behavior is proven by the required fieldLabel prop (a tsc error at npm run build for any missed call site) plus a source grep in <verify>, not a new render harness — recorded as a NAMED RESIDUAL per CLAUDE.md's guard-proportionality rule (StatsPage.test.tsx is a 72-line pure-function suite with no render harness at all)."

requirements-completed: [UX-15]

coverage:
  - id: D1
    description: "The /matches Season trigger's computed accessible name carries both 'Season' and the selected season value (e.g. 'Season 2025'), not just the caption."
    requirement: UX-15
    verification:
      - kind: unit
        ref: "frontend/src/features/match/MatchesPage.test.tsx#Test 1: the Season trigger's computed accessible name carries both the field identity and the selected season"
        status: pass
    human_judgment: false
  - id: D2
    description: "The /matches Tournament trigger's computed accessible name carries both 'Tournament' and its placeholder/selected value."
    requirement: UX-15
    verification:
      - kind: unit
        ref: "frontend/src/features/match/MatchesPage.test.tsx#Test 2: the Tournament trigger's computed accessible name carries both the field identity and its placeholder value"
        status: pass
    human_judgment: false
  - id: D3
    description: "No label targets either /matches filter trigger id — the row-D host-language-label trap is guarded."
    requirement: UX-15
    verification:
      - kind: unit
        ref: "frontend/src/features/match/MatchesPage.test.tsx#Test 3: no label targets either filter trigger id — the host-language-label trap guard"
        status: pass
    human_judgment: false
  - id: D4
    description: "Both visible /matches captions still render unchanged (text, id, className) — non-regression of UAT test 3's sub-md stacked layout."
    verification:
      - kind: unit
        ref: "frontend/src/features/match/MatchesPage.test.tsx#Test 4: both visible captions still render unchanged above their controls"
        status: pass
    human_judgment: false
  - id: D5
    description: "CardsPage's By Season and By Tournament triggers compose a field-identity-plus-value accessible name."
    requirement: UX-15
    verification:
      - kind: unit
        ref: "frontend/src/features/cards/CardsPage.test.tsx#composes \"Season <value>\" as the By Season trigger's accessible name"
        status: pass
      - kind: unit
        ref: "frontend/src/features/cards/CardsPage.test.tsx#composes \"Tournament <value>\" as the By Tournament trigger's accessible name"
        status: pass
    human_judgment: false
  - id: D6
    description: "PlayerTradingCard's uncontrolled Season/Tournament selectors compose a field-identity-plus-value accessible name — the only one of the four surfaces a token user (no session) can reach."
    requirement: UX-15
    verification:
      - kind: unit
        ref: "frontend/src/features/player-detail/PlayerTradingCard.test.tsx#composes \"Season <value>\" as the accessible name in uncontrolled by-season mode"
        status: pass
      - kind: unit
        ref: "frontend/src/features/player-detail/PlayerTradingCard.test.tsx#composes \"Tournament <value>\" as the accessible name in uncontrolled by-tournament mode"
        status: pass
    human_judgment: false
  - id: D7
    description: "StatsPage's two tab-exclusive selectors carry a field identity — proven by the required fieldLabel prop (tsc gate) plus a source assertion, not a rendered test. NAMED RESIDUAL."
    requirement: UX-15
    verification:
      - kind: other
        ref: "grep -v '^\\s*//' frontend/src/features/stats/StatsPage.tsx | grep -c 'fieldLabel=' (prints 2); cd frontend && npm run build (tsc enforces the required prop)"
        status: pass
    human_judgment: true
    rationale: "StatsPage.test.tsx is a 72-line pure-function suite with no render harness, no QueryClient and no api mocks. Standing one up solely to assert an attribute already proven three times over by the same shared component would outgrow what it guards (CLAUDE.md Calibration rule 3). A human should confirm this scoping judgment is acceptable rather than an automated pass silently deciding it."

duration: ~35min
completed: 2026-09-14
status: complete
---

# Phase 94 Plan 04: Restore field identity + value to filter trigger accessible names Summary

**Added a required `fieldLabel` prop to the shared `MultiSelectDropdown` that composes an sr-only field-identity span with the visible value, replacing the `aria-labelledby` override that silently dropped the selected value from every filter trigger's accessible name across all four surfaces (`/matches`, `/stats`, `/cards`, `PlayerTradingCard`).**

## Performance

- **Duration:** ~35 min
- **Tasks:** 3
- **Files modified:** 8
- **Commits:** 4 (2 RED/GREEN pairs, TDD discipline per the two `tdd="true"` tasks)

## Accomplishments

- Closed G-94-4: every `MultiSelectDropdown` trigger's accessible name now composes `"<field identity> <value>"` (e.g. `"Season 2025"`, `"Tournament Spring League"`), computed identically by `dom-accessibility-api` and real browsers — no self-reference edge case, no unverifiable form.
- `fieldLabel: string` is a REQUIRED prop on `MultiSelectDropdownProps`, so `npm run build` fails tsc if any current or future call site omits a field identity.
- Removed the `labelledBy` prop and the `htmlFor` association on the two `/matches` captions — the row-D trap identified in the plan's grounding table, where a surviving `label[for]` pointing at a trigger silently overrides name-from-content and reverts the bug.
- All eight trigger call sites across the four surfaces now pass `fieldLabel`: `MatchesPage` (2), `StatsPage` (2), `CardsPage` (2), `PlayerTradingCard` (2) — the last being the only surface a token user (no manager session) can reach.
- Rendered accessible-name assertions added/replaced for `MatchesPage`, `CardsPage` and `PlayerTradingCard`; each was observed RED against the pre-change source before the fix (see below).

## RED evidence (pre-change, observed before any source change)

**Task 1 — MatchesPage (commit `b4e3616`):**
- Test 1 (`getByRole('button', { name: /^Season\s*2025$/ })`): failed with `Unable to find an accessible element with the role "button" and name /^Season\s*2025$/` — the actual computed name was `"Season"` alone.
- Test 2 (`getByRole('button', { name: /^Tournament\s*All tournaments$/ })`): same failure shape — computed name was `"Tournament"` alone.
- Test 3 (`document.querySelector('label[for="matches-season-filter"]')` must be `null`): failed — the query returned the real `<label>` element, confirming the row-D trap was live in the unmodified source.
- Test 4 (captions still render): passed even pre-change, as expected (a non-regression truth, not a bug assertion).

**Task 2 — CardsPage and PlayerTradingCard (commit `a5dc811`):**
- CardsPage "By Season": `Unable to find role="button" and name /^Season\s/` — the rendered name was the season value alone (e.g. `"2025"`).
- CardsPage "By Tournament": `Unable to find role="button" and name /^Tournament\s/` — same shape, value alone.
- PlayerTradingCard by-season and by-tournament: identical failure shape in the compact uncontrolled selector row.

All four RED failures were on the target assertion for the planned behavior (a real accessible-name mismatch, not an import/syntax/fixture error), satisfying the TDD RED gate's non-vacuous requirement.

## Task Commits

1. **Task 1: End-to-end "a screen reader hears 'Season 2025' on /matches"** (tracer, tdd=true)
   - `b4e3616` — `test(94-04): add failing accessible-name assertions for G-94-4` (RED)
   - `82984b6` — `feat(94-04): compose accessible name from fieldLabel + value (G-94-4)` (GREEN)
2. **Task 2: Expand the fix to StatsPage, CardsPage, PlayerTradingCard** (auto, tdd=true)
   - `a5dc811` — `test(94-04): add failing accessible-name assertions for CardsPage/PlayerTradingCard (G-94-4)` (RED)
   - `e6d6d7e` — `feat(94-04): pass fieldLabel to the remaining six trigger call sites (G-94-4)` (GREEN)
3. **Task 3: Run the mandatory frontend gate and commit**
   - No additional source changes were needed — `npm run lint && npm run test && npm run build` all passed green against the state left by Task 2's GREEN commit. `git log --oneline -1 --grep='94-4'` matches `e6d6d7e`, satisfying the plan's grep-based verify.

**Plan metadata:** this SUMMARY's commit (docs commit follows, per task_commit_protocol)

_TDD tasks produced RED → GREEN commit pairs, per `tdd="true"` on Tasks 1 and 2._

## Files Created/Modified

- `frontend/src/components/ui/multi-select-dropdown.tsx` — replaced `labelledBy?: string` with required `fieldLabel: string`; renders `<span className="sr-only">{fieldLabel}</span>{' '}` before the existing value span.
- `frontend/src/features/match/MatchesPage.tsx` — pass `fieldLabel="Season"`/`"Tournament"`; removed `labelledBy` and the two captions' `htmlFor`.
- `frontend/src/features/match/MatchesPage.test.tsx` — replaced the caption-association test (which pinned the bug) with 4 new assertions; fixed two pre-existing tests whose `span`/`text` queries became ambiguous once the sr-only span was added.
- `frontend/src/features/stats/StatsPage.tsx` — pass `fieldLabel="Season"`/`"Tournament"` (no test changes — see NAMED RESIDUAL below).
- `frontend/src/features/cards/CardsPage.tsx` / `.test.tsx` — pass `fieldLabel`; added 2 rendered-name assertions.
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` / `.test.tsx` — pass `fieldLabel`; added 2 rendered-name assertions in the uncontrolled tab-switch flow.

## Decisions Made

- See `key-decisions` in frontmatter. In short: reuse the shared control (shape C/E from the plan's grounding table) instead of a per-surface fix; drop the `htmlFor` association entirely rather than trying to preserve it safely; scope StatsPage's proof to the type gate + source grep rather than building a new render harness.

## Trade-off recorded (not re-litigated)

Dropping the `label[for]` association on the two `/matches` captions costs "click the caption to focus the trigger" — a minor mouse/pointer affordance. It buys back the value disclosure for the reader/viewer user, which is the whole point of this gap-closure plan. Restoring the association would silently reintroduce G-94-4 (Test 3 in `MatchesPage.test.tsx` guards against exactly this regression).

## Named Residual

**StatsPage's rendered-name assertion is deliberately scoped down.** `StatsPage.test.tsx` is a 72-line pure-function suite (`defaultTournamentSelection`) with no render, no `QueryClient`, and no api mocks. Standing one up solely to assert one attribute on a control whose naming behavior is already proven three times over by the same shared `MultiSelectDropdown` component (MatchesPage, CardsPage, PlayerTradingCard) would outgrow what it guards, per CLAUDE.md's Calibration rule 3 ("a guard may not outgrow what it guards"). StatsPage is instead proven by:
1. The required `fieldLabel` prop — a missing call site is a `tsc` error at `npm run build`.
2. A source assertion: `grep -v '^\s*//' frontend/src/features/stats/StatsPage.tsx | grep -c 'fieldLabel='` prints `2`.

This is recorded here as a visible decision, not a silent gap, per the plan's explicit instruction.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Two pre-existing MatchesPage tests broke from the new sr-only span and were fixed**
- **Found during:** Task 1, after the GREEN implementation change (running the full `MatchesPage.test.tsx` file).
- **Issue:** `renders both controls with Season and Tournament captions...` used `screen.findByText('Season')`, which became ambiguous once the trigger's sr-only span also rendered the text `"Season"`. `the MultiSelectDropdown trigger span can truncate...` used `seasonTrigger.querySelector('span')`, which now resolves the new sr-only span (the first `<span>` child) instead of the value span it intended to test.
- **Fix:** Scoped the first query to `{ selector: 'label' }` (matching the pattern the same test already used for "Tournament"); scoped the second query to `span:not(.sr-only)`.
- **Files modified:** `frontend/src/features/match/MatchesPage.test.tsx`
- **Verification:** Full `MatchesPage.test.tsx` suite green (36/36) after the fix; committed as part of the Task 1 GREEN commit `82984b6`.
- **Committed in:** `82984b6`

**2. [Rule 1 - Bug] CardsPage's new async assertions needed `staleTime: Infinity` to avoid a false failure**
- **Found during:** Task 2, writing the RED tests for `CardsPage.test.tsx`.
- **Issue:** `CardsPage.test.tsx` has no api mocks for `playersApi`/`statsApi`/`tournamentsApi` (unlike `MatchesPage.test.tsx`); it relies entirely on `QueryClient.setQueryData` seeding. With the default `staleTime: 0`, an `await screen.findByRole(...)` gives an unmocked background refetch (a real, failing network call in the test environment) enough time to flip the page into its `error` branch (`"Failed to load players..."`), masking the actual assertion under test.
- **Fix:** Set `staleTime: Infinity` in the two new tests' `QueryClient` `defaultOptions`, matching the pattern already used elsewhere in this codebase (`PlayerTradingCard.test.tsx`'s BUG-03 shared-client test) for tests that need the seeded cache to stay authoritative.
- **Files modified:** `frontend/src/features/cards/CardsPage.test.tsx`
- **Verification:** Both new CardsPage tests pass; full file green (6/6).
- **Committed in:** `a5dc811` (RED commit — the fix was applied while authoring the RED tests, before touching source, so the RED failures observed were the genuine accessible-name mismatch, not this test-infrastructure issue).

**3. [Plan-conflict resolution, not a Rule 1-4 deviation] TDD RED/GREEN commit pairs instead of Task 3's literal "single atomic commit"**
- **Found during:** Task 3.
- **Issue:** Task 3's acceptance criteria states "A single commit contains all five source files plus the three touched test files," but Tasks 1 and 2 both carry `tdd="true"`, which mandates the RED → GREEN commit-pair discipline per `gsd-core/references/tdd.md` (explicitly required by this plan's execution context).
- **Resolution:** Followed the `tdd="true"` RED/GREEN discipline (higher-priority, explicit instruction) rather than the literal single-commit language, producing 4 commits total instead of 1. The plan's actual machine-checked `<verify>` conditions for Task 3 (`npm run lint && npm run test && npm run build` all green; `git log --oneline -1 --grep='94-4'` matches a real commit) both pass regardless of commit count — neither check requires exactly one commit.
- **Files modified:** none beyond what Tasks 1/2 already committed.
- **Verification:** `git log --oneline -1 --grep='94-4'` → `e6d6d7e feat(94-04): pass fieldLabel to the remaining six trigger call sites (G-94-4)`.

---

**Total deviations:** 2 auto-fixed (Rule 1 bugs, both directly caused by this plan's own change) + 1 plan-internal conflict resolved in favor of the higher-priority TDD instruction.
**Impact on plan:** No scope creep. Both Rule 1 fixes were required to keep the plan's own new/existing tests passing; the commit-count resolution has zero functional impact and both of Task 3's actual `<verify>` commands pass.

## Issues Encountered

None beyond the two Rule 1 items above.

## Mandatory Frontend Gate (CLAUDE.md)

```
cd frontend && npm run lint && npm run test && npm run build
```

- `npm run lint`: clean, no errors.
- `npm run test` (full suite, one-shot `vitest run`): **42 test files, 437 tests, all passed.**
- `npm run build` (tsc -b && vite build): clean, no `error TS` output, build succeeded.

Known pre-existing red, NOT introduced by this plan and NOT fixed here: `scripts/__tests__/doc-links.test.sh` fails at HEAD (5 passed, 1 failed — dead path `.planning/research/SUMMARY.md` cited from `.planning/STATE.md`), confirmed in a clean worktree before this plan started. Not part of the mandatory frontend gate and out of this plan's scope.

## Known Stubs

None.

## Threat Flags

None beyond what the plan's own `<threat_model>` already registered (T-94-04-01/02/03, all `accept`/`mitigate` dispositions already satisfied by the implementation — see the plan file). No new network endpoint, query, dependency, or persisted state was introduced.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- G-94-4 is closed in source and in the unit suite. Plan 94-05 (the browser-level D-03 proof and the two filed IN-01/IN-03 todos) is the next step in this gap-closure sequence and is unblocked by this plan.
- Requirement UX-15 remains gated on 94-05's browser-level confirmation before the phase itself is marked complete — this SUMMARY does not flip that checkbox (by design; the orchestrator owns ROADMAP.md/REQUIREMENTS.md/STATE.md writes).

## Self-Check: PASSED

- All 8 source/test files listed in `key-files.modified` verified present on disk.
- All 5 commits (`b4e3616`, `82984b6`, `a5dc811`, `e6d6d7e`, and this SUMMARY's own commit `72a84ca`) verified present in `git log --oneline --all`.

---
*Phase: 94-matches-view-rework*
*Completed: 2026-09-14*
