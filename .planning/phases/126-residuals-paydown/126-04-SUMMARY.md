---
phase: 126-residuals-paydown
plan: 04
subsystem: ui
tags: [react, react-hook-form, radix-select, tournament, squad-size, vitest]

requires:
  - phase: 126-residuals-paydown
    provides: "Plan 01: TournamentResponse.hasMatches JSON key and the 409 on a changed squad size once matches exist"
provides:
  - "Tournament.hasMatches: boolean in the frontend type"
  - "Edit tournament form with a disabled Squad Size Select and a fixed-size note once the tournament has matches"
  - "Four TournamentForm tests (locked, unlocked, Add, stale-form 409) and hasMatches in all eleven typed Tournament fixtures"
affects: [126-UAT, Edit tournament form]

plan_head_before: 824d60398c3ecf6713a45f6a5545566ffa3404d7
plan_head_after: acecca4419c4c35bca0dfea8c4feb69668e6f75a

actuals:
  tokens: 1300    # chars/4 over the added/removed diff lines (5126 chars)
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Derived lock flag read from the row the page already holds (editingTournament.hasMatches === true), no extra query or effect"
    - "A disabled Radix Select keeps its form value, so a locked form still submits the stored size"

key-files:
  created: []
  modified:
    - frontend/src/types/tournament.ts
    - frontend/src/features/tournament/TournamentForm.tsx
    - frontend/src/features/tournament/TournamentForm.test.tsx
    - frontend/src/features/cards/CardsPage.test.tsx
    - frontend/src/features/import/ImportDialog.test.tsx
    - frontend/src/features/match/MatchesPage.test.tsx
    - frontend/src/features/player-detail/PlayerDetailPage.test.tsx
    - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
    - frontend/src/features/stats/StatsPage.test.tsx
    - frontend/src/features/tournament/TournamentDetailPage.test.tsx
    - frontend/src/features/tournament/TournamentPage.test.tsx
    - frontend/src/features/tournament/TournamentTable.test.tsx
    - frontend/src/lib/statsFilterOptions.test.ts

key-decisions:
  - "Lock flag is strict `editingTournament?.hasMatches === true`, so a missing value reads unlocked and the Add form is never locked"
  - "FormDescription is the note element: FormControl already wires its id into the trigger's aria-describedby, so the note is announced with the Select"
  - "No new error UI for a stale-form 409: the existing root-error line carries Plan 01's reason"

patterns-established:
  - "Red-check a regression test by deriving the lock from isEdit and by dropping setError, each applied alone and reverted"

requirements-completed: [MATCH-16]

coverage:
  - id: D1
    description: "Edit form for a tournament with matches shows Squad Size disabled in place with the exact note, cannot open, and still saves the stored size"
    requirement: MATCH-16
    verification:
      - kind: unit
        ref: "frontend/src/features/tournament/TournamentForm.test.tsx#disables the squad size select in place and shows the fixed-size note when the tournament has matches (D-126-05)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Edit form without matches and the Add form are unchanged (select enabled, 7/9/11 offered, no note)"
    requirement: MATCH-16
    verification:
      - kind: unit
        ref: "frontend/src/features/tournament/TournamentForm.test.tsx#leaves the squad size select enabled and the note hidden when the tournament has no matches (D-126-05)"
        status: pass
      - kind: unit
        ref: "frontend/src/features/tournament/TournamentForm.test.tsx#leaves the Add form unlocked with no note (D-126-05)"
        status: pass
    human_judgment: false
  - id: D3
    description: "A stale form's changed size gets Plan 01's 409 and its reason shows in the root error with the dialog still open"
    requirement: MATCH-16
    verification:
      - kind: unit
        ref: "frontend/src/features/tournament/TournamentForm.test.tsx#shows the 409 reason in the root error and keeps the dialog open when a stale form changes the size (MATCH-16)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Real-browser look at the disabled select and the note at 1280px and 390px for a tournament with and without matches (D-126-07)"
    requirement: MATCH-16
    verification: []
    human_judgment: true
    rationale: "jsdom has no layout engine, so disabled styling, note placement and wrap at 390px cannot be asserted by a vitest test; harvested into 126-UAT.md at end of phase"

duration: 3min
completed: 2026-10-21
status: complete
---

# Phase 126 Plan 04: Squad size locked once matches exist, frontend Summary

**Edit tournament form disables the Squad Size Select in place and shows "Squad size is fixed once matches exist — delete the matches to change it" when `Tournament.hasMatches` is true, while a locked save still sends the stored size and a stale form's 409 shows through the existing root error.**

## Performance

- **Duration:** about 3 min
- **Started:** 2026-10-21T16:48:54Z
- **Completed:** 2026-10-21T16:51Z
- **Tasks:** 3
- **Files modified:** 13

## Accomplishments
- `hasMatches: boolean` added to `Tournament` after `isActive`, mirroring Plan 01's JSON key. The Edit form reads it from the `editingTournament` row `TournamentPage` already passes; no query, endpoint or prop was added.
- `TournamentForm` derives `squadSizeLocked`, passes `disabled={squadSizeLocked}` to the Squad Size `SelectTrigger`, and renders a `FormDescription` with the exact D-126-05 note directly under it. The reset effect (`[open, editingTournament, form]`) and the single `useEffect` are unchanged.
- Four `TournamentForm` tests plus the eleven typed fixtures; the full frontend gate is green.

## TDD Evidence

**Task 1 RED (tracer).** `npm --prefix frontend run test -- src/features/tournament/TournamentForm.test.tsx` against the unchanged form: `Tests 1 failed | 3 passed (4)`. The target test `TournamentForm squad size lock (MATCH-16) > disables the squad size select in place and shows the fixed-size note when the tournament has matches (D-126-05)` failed at `TournamentForm.test.tsx:128`: `AssertionError: expected false to be true` (the trigger was enabled).

semanticAssessment: the target test executed and failed on the planned assertion (select not disabled), not on a setup, import or fixture fault; the three pre-existing tests passed.

**Task 1 GREEN.** Same file: `Tests 4 passed (4)`. App type-check (`tsc -p tsconfig.app.json --noEmit`) and `npm run lint` clean.

**Task 2.** Added the unlocked Edit, Add and stale-form 409 cases (`7 passed`), then two red checks, each applied alone to `TournamentForm.tsx`, run, and reverted:
- **(a) `const squadSizeLocked = isEdit;`** (instead of `hasMatches === true`): `Tests 2 failed | 5 passed (7)`. The unlocked Edit case failed (`AssertionError: expected true to be false`) and the stale-form case also failed, because a lock derived from `isEdit` disables the select so the size cannot be changed to 11.
- **(b) `form.setError('root', { message })` replaced by `void message;`:** `Tests 1 failed | 6 passed (7)`. The stale-form case failed with `Unable to find an element with the text: Squad size is fixed once matches exist — delete the matches to change it..`.
- After both, `git diff --quiet HEAD -- frontend/src/features/tournament/TournamentForm.tsx` exits 0 (byte-identical to the Task 1 commit).

**Task 3 tsc -b site list before the fix** (`npm run build`, exactly the eleven sites the plan named, no difference): CardsPage.test.tsx(8), ImportDialog.test.tsx(30), MatchesPage.test.tsx(53), PlayerDetailPage.test.tsx(93) and (104), PlayerTradingCard.test.tsx(794), StatsPage.test.tsx(32), TournamentDetailPage.test.tsx(106), TournamentPage.test.tsx(65), TournamentTable.test.tsx(9), lib/statsFilterOptions.test.ts(7).

**Final gate:** `npm --prefix frontend run lint && npm --prefix frontend run build && npm --prefix frontend run test -- --no-file-parallelism && echo FRONTEND_GATE_OK` printed `Test Files 50 passed (50)`, `Tests 659 passed (659)`, `FRONTEND_GATE_OK`, exit 0. No parallelism flake appeared, so no default-parallelism run was needed.

## Task Commits

1. **Task 1: tracer, hasMatches type and locked Squad Size Select with note** - `60247bba` (feat)
2. **Task 2: unlocked Edit, Add and stale-form 409 tests** - `3e76f10f` (test)
3. **Task 3: hasMatches in the eleven typed Tournament fixtures** - `acecca44` (test)

**Plan metadata:** committed separately as `docs(126-04): complete ...`.

_Note: RED evidence is recorded above rather than as separate failing commits, so history stays green at every commit (same convention as 126-01). `tsc -b` over the test files was red between Task 1 and Task 3 as the plan declared; Tasks 1 and 2 used `tsconfig.app.json` for the type check._

## Files Created/Modified
- `frontend/src/types/tournament.ts` - `Tournament.hasMatches`
- `frontend/src/features/tournament/TournamentForm.tsx` - `squadSizeLocked`, disabled trigger, `FormDescription` note
- `frontend/src/features/tournament/TournamentForm.test.tsx` - MATCH-16 describe with `renderEditForm` and four cases
- Ten test files (eleven sites) - one `hasMatches: false,` line each after `isActive`

## Decisions Made
- Strict `=== true` for the lock so a missing field reads unlocked.
- `FormDescription` chosen as the note element for its existing `aria-describedby` wiring through `FormControl`.
- The stale-form 409 test passes its reason as a literal string (matching the plan's acceptance grep) while the note text is shared via a `LOCK_NOTE` constant elsewhere.

## Deviations from Plan

None - plan executed exactly as written.

Observation, not a deviation: red check (a) also broke the stale-form test, not only the unlocked case the plan named, because deriving the lock from `isEdit` disables the select that test needs to change. The unlocked case failing, as required, is recorded above.

---

**Total deviations:** 0
**Impact on plan:** None. No scope creep, no new query, endpoint, prop or dependency; the api layer, `TournamentPage`, `TournamentTable` and `useTournamentMutations` are byte-identical to `5d502f77`.

## Issues Encountered
None.

## Known Stubs
None.

## Threat Flags
None. No new network endpoint, auth path or schema change. T-126-09 mitigated and tested (stale form's 409 shows in the root error with the dialog open, red-checked); T-126-10 mitigated and asserted (locked save sends squadSize 9 for a stored 9); T-126-SC accepted (no package installed).

## Human Check Pending (D-126-07)
The real-browser check on `http://localhost:5173/tournaments` (a tournament with matches and one without, at 1280px and 390px) was not run by the executor. `workflow.human_verify_mode` defaults to `end-of-phase`, so it is harvested into `126-UAT.md` for `/gsd-verify-work`. Flagged assumption carried to UAT: `tournaments.all` has a 60-second `staleTime` and no match mutation invalidates it, so after the first match is added elsewhere the Select can stay enabled for up to a minute (a changed size then gets the 409 through the root error), and after the last match is deleted it can stay locked until the query refetches. Accepted in the plan; the backend is authoritative.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- MATCH-16 is complete across Plans 01 and 04 once the end-of-phase UAT confirms the browser check.
- Plan 04 is the last frontend change in Phase 126 that this plan's dependencies cover.

## Self-Check: PASSED

- All thirteen modified files exist; commits `60247bba`, `3e76f10f` and `acecca44` are ancestors of HEAD.
- Task 1 acceptance greps passed (type field, exact note with no trailing period, `disabled={squadSizeLocked}`, unchanged reset-effect dependency line, one `useEffect(`, untouched api/page/table/mutations files).
- Task 2 and 3 acceptance checks passed (`hasMatches: false` count 2 in the form test file, literal `mockRejectedValueOnce` line present, per-file counts 1 with 2 in `PlayerDetailPage.test.tsx`, numstat `10 0` over the nine files excluding `PlayerTradingCard.test.tsx`).

---
*Phase: 126-residuals-paydown*
*Completed: 2026-10-21*
