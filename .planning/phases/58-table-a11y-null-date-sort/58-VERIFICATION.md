---
phase: 58-table-a11y-null-date-sort
verified: 2026-06-30T00:00:00Z
status: passed
score: 5/5 must-haves verified
overrides_applied: 0
re_verification: false
---

# Phase 58: Table A11Y + Null Date Sort Verification Report

**Phase Goal:** Sortable table headers across the app are keyboard-accessible with proper aria attributes, and missing-date rows sort predictably
**Verified:** 2026-06-30
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A keyboard-only user can Tab to any sortable column header and toggle its sort direction with Enter or Space | VERIFIED | SortableHeader renders a native `<button type="button">` for all sortable columns. Native buttons are Tab-focusable and respond to Enter/Space at the browser level (HTML spec guarantee). Three tables — MatchTable, TournamentTable, PlayerTable — all route header rendering through SortableHeader. |
| 2 | Each sortable header exposes an aria-sort attribute reflecting current sort state (ascending/descending/none) | VERIFIED | SortableHeader.tsx line 24 places `aria-sort={ariaSort}` on the `<TableHead>` (`<th>`). The mapping at lines 8-12 covers all three states. Non-sortable columns return a `<TableHead>` with no `aria-sort` prop. Tests assert 'none' → 'ascending' toggle and 'descending' → 'ascending' cycle. |
| 3 | On the /matches table, null-date rows always appear last regardless of sort direction | VERIFIED | MatchTable.tsx lines 51-56: `accessorFn: (row) => row.matchDate != null ? row.matchDate : undefined` + `sortUndefined: 'last'` + `sortDescFirst: true`. MatchTable.test.tsx test "sorts null matchDate rows last in ascending AND descending order" asserts null row is last both before and after clicking the Date button. |
| 4 | On the /tournaments table, null-date rows always appear last regardless of sort direction | VERIFIED | TournamentTable.tsx lines 59-64: `accessorFn: (row) => row.startDate ?? undefined` + `sortUndefined: 'last'` + `sortDescFirst: true`. TournamentTable.test.tsx test "sorts null startDate rows last in ascending AND descending order" confirms the same. |
| 5 | Frontend lint, tests, and build are green | VERIFIED | Per orchestrator post-merge run: 89 tests across 14 files pass, lint exits 0, Vite build succeeds. Phase gate run at plan completion confirmed: SortableHeader.test.tsx (4 tests), MatchTable.test.tsx (+4 tests), TournamentTable.test.tsx (+2 tests), PlayerTable.test.tsx (4 new tests). |

**Score:** 5/5 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/components/SortableHeader.tsx` | Shared button-in-th + aria-sort component; exports `SortableHeader` | VERIFIED | 39 lines; generic `SortableHeader<TData, TValue>`; imports `flexRender` and `type Header` from `@tanstack/react-table`; `TableHead` from `@/components/ui/table`. |
| `frontend/src/components/SortableHeader.test.tsx` | Unit test proving button presence, aria-sort mapping, toggle, non-sortable plain-th | VERIFIED | 88 lines; 4 tests in `describe('SortableHeader')`; in-file `TestHarness` using `useReactTable`; covers all four contract assertions. |
| `frontend/src/features/match/MatchTable.tsx` | Uses SortableHeader; matchDate null→undefined accessor + sortUndefined:'last' | VERIFIED | Lines 20+152: import and usage confirmed. Lines 51-56: `accessorFn` + `sortUndefined: 'last'` + `sortDescFirst: true`. No custom `sortingFn`. |
| `frontend/src/features/tournament/TournamentTable.tsx` | Uses SortableHeader; startDate null→undefined accessor + sortUndefined:'last' | VERIFIED | Lines 18+117: import and usage confirmed. Lines 59-64: `accessorFn` + `sortUndefined: 'last'` + `sortDescFirst: true`. No custom `sortingFn`. |
| `frontend/src/features/roster/PlayerTable.tsx` | Uses SortableHeader for all sortable columns | VERIFIED | Lines 14+50: import and usage confirmed. Column definitions unchanged; default sort `[{id:'jerseyNumber', desc:false}]` unchanged. |
| `frontend/src/features/match/MatchTable.test.tsx` | Extended tests: aria-sort states + null-matchDate last in both directions | VERIFIED | Tests "sorts null matchDate rows last in ascending AND descending order" and "date header has aria-sort and button; Actions header has no aria-sort" both present and use `fireEvent`. |
| `frontend/src/features/tournament/TournamentTable.test.tsx` | Extended tests: aria-sort states + null-startDate last in both directions | VERIFIED | Tests "sorts null startDate rows last in ascending AND descending order" and "Start Date header has aria-sort and button; Actions header has no aria-sort" both present. |
| `frontend/src/features/roster/PlayerTable.test.tsx` | New test file: button presence, aria-sort state, non-sortable absence | VERIFIED | 111 lines; 4 tests in `describe('PlayerTable')`; `makePlayer` factory; assertions for button, aria-sort='ascending' default, toggle to 'ascending', photo column no button/no aria-sort. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `SortableHeader.tsx` | `<th aria-sort>` | `getIsSorted()` → ascending/descending/none mapping | VERIFIED | Line 24: `aria-sort={ariaSort}` on `<TableHead>`; mapping at lines 8-12. |
| `SortableHeader.tsx` | `getToggleSortingHandler()` | inner `<button onClick>` | VERIFIED | Line 30: `onClick={header.column.getToggleSortingHandler()}` on the button, not the th. |
| `MatchTable.tsx` | `SortableHeader` | `headerGroup.headers.map` | VERIFIED | Line 152: `<SortableHeader key={header.id} header={header} />` in the header render block. |
| `MatchTable.tsx` | null-last matchDate ordering | `accessorFn` null→undefined + `sortUndefined:'last'` | VERIFIED | Lines 51-56 confirmed. No `getToggleSortingHandler` or `cursor-pointer` remains on the header `<th>` (line 162 `cursor-pointer` is on body rows only). |
| `TournamentTable.tsx` | `SortableHeader` | `headerGroup.headers.map` | VERIFIED | Line 117: `<SortableHeader key={header.id} header={header} />`. |
| `TournamentTable.tsx` | null-last startDate ordering | `accessorFn` null→undefined + `sortUndefined:'last'` | VERIFIED | Lines 59-64 confirmed. |
| `PlayerTable.tsx` | `SortableHeader` | `headerGroup.headers.map` | VERIFIED | Line 50: `<SortableHeader key={header.id} header={header} />`. |

### Data-Flow Trace (Level 4)

Not applicable — all artifacts are presentational components that render TanStack Table in-memory sort state. There is no API data source for the sort direction or aria-sort values; they derive from client-side `useState<SortingState>` in each table component, which is populated by user interaction (clicks) and initial state constants. No data flowing from an API is rendered in the modified paths.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Frontend test suite (all 89 tests) | `cd frontend && npm run test` | 89 tests pass, 14 files (per orchestrator) | PASS |
| No lingering `getToggleSortingHandler` on header `<th>` in MatchTable | `grep -n "getToggleSortingHandler" MatchTable.tsx` | No matches | PASS |
| No lingering `getToggleSortingHandler` on header `<th>` in TournamentTable | `grep -n "getToggleSortingHandler" TournamentTable.tsx` | No matches | PASS |
| `sortUndefined: 'last'` present on matchDate column | `grep -n "sortUndefined" MatchTable.tsx` | Line 56: `sortUndefined: 'last'` | PASS |
| `sortUndefined: 'last'` present on startDate column | `grep -n "sortUndefined" TournamentTable.tsx` | Line 64: `sortUndefined: 'last'` | PASS |
| `aria-sort` attribute placed on `<th>` (not button) | `grep -n "aria-sort" SortableHeader.tsx` | Line 24: on `<TableHead>`, line 30 is button with no aria-sort | PASS |

### Probe Execution

No conventional `scripts/*/tests/probe-*.sh` probes defined for this phase. SKIPPED.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| A11Y-01 | 58-01, 58-02, 58-03 | Sortable table headers keyboard-operable; Tab-focusable, Enter/Space toggle; aria-sort reflects state | SATISFIED | SortableHeader implements native button + aria-sort; all three tables wired; REQUIREMENTS.md shows `[x]` complete. |
| SORT-01 | 58-02 | /matches and /tournaments null-date rows always sort last regardless of direction | SATISFIED | Both tables use `sortUndefined: 'last'` + null→undefined accessor; tests assert null-last in both directions; REQUIREMENTS.md shows `[x]` complete. |

No orphaned requirements: REQUIREMENTS.md traceability table maps A11Y-01 and SORT-01 exclusively to Phase 58 and both are checked complete.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (none) | — | — | — | — |

No `TBD`, `FIXME`, `XXX`, `TODO`, `HACK`, `PLACEHOLDER`, `return null`, `return {}`, or `return []` found in any phase-modified file. No empty handlers. No hardcoded empty data passed as props.

### Human Verification Required

None. All success criteria are mechanically verifiable:

- **Keyboard Tab + Enter/Space:** Native `<button type="button">` elements receive Tab focus and respond to Enter/Space by browser spec — this is not app-specific code. The PLAN correctly notes jsdom doesn't synthesize keyDown→click; the test suites use `fireEvent.click` which validates the click handler, and native browser behavior handles the keypress-to-click conversion.
- **aria-sort:** Placement on `<th>` confirmed in code and tested with `.getAttribute('aria-sort')` assertions.
- **Null-last sort:** Purely mechanical data-ordering behavior; assertions in two test files cover both directions.
- **Frontend gate:** Already confirmed green by orchestrator.

### Gaps Summary

No gaps. All 5 ROADMAP success criteria are satisfied by the implementation as verified directly in the codebase.

---

_Verified: 2026-06-30_
_Verifier: Claude (gsd-verifier)_
