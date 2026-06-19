---
phase: 49-default-date-descending-table-sort
verified: 2026-06-18T22:41:30Z
status: passed
score: 6/6 must-haves verified
human_verification_resolved: user-approved 2026-06-19 (see 49-HUMAN-UAT.md)
overrides_applied: 0
human_verification:
  - test: "Open /matches in the browser — no click interaction"
    expected: "The top data row is the most recently dated match (descending by matchDate). The Date column header shows a ↓ indicator."
    why_human: "Default sort is enforced in client-side state; browser rendering cannot be grepped. Only a live session confirms the initial rendered order and indicator glyph."
  - test: "Open /tournaments in the browser — no click interaction"
    expected: "The top data row is the most recently dated tournament (descending by startDate). The Start Date column header shows a ↓ indicator."
    why_human: "Same as above — client-side TanStack Table sort order on initial mount must be confirmed visually."
  - test: "Click a sortable column header (e.g. Opponent on /matches) once, then again"
    expected: "First click re-sorts ascending (↑ indicator appears); second click re-sorts descending (↓ indicator appears). Clicking Score or Actions (display columns) does nothing and shows no indicator."
    why_human: "Interactive sort toggle and non-clickable display-column behavior cannot be verified by grep."
---

# Phase 49: Default Date-Descending Table Sort — Verification Report

**Phase Goal:** Users see the most recent matches and tournaments at the top of their respective tables on first load, without having to click to sort
**Verified:** 2026-06-18T22:41:30Z
**Status:** human_needed
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | UX-05: On first load of /matches, the most recent match by matchDate is the top row in MatchTable with no user interaction | VERIFIED | `MatchTable.tsx` line 43: `useState<SortingState>([{ id: 'matchDate', desc: true }])`; `getSortedRowModel()` wired; test proves ascending-input → descending-output ordering |
| 2 | UX-06: On first load of /tournaments, the most recent tournament by startDate is the top row in TournamentTable with no user interaction | VERIFIED | `TournamentTable.tsx` line 28: `useState<SortingState>([{ id: 'startDate', desc: true }])`; `getSortedRowModel()` wired; test proves ascending-input → descending-output ordering |
| 3 | On both tables, clicking a sortable column header re-sorts the table, mirroring AggregateStatsTable (D-01, D-02) | VERIFIED | Both files: `getCanSort()` conditional class, `onClick={header.column.getToggleSortingHandler()}`, `getIsSorted()` ↑/↓ indicator — all present on `<TableHead>` |
| 4 | Display columns (score, actions) render non-clickable with no sort indicator (D-02) | VERIFIED | No `enableSorting` overrides exist in either file; `score` and `actions` are `columnHelper.display(...)` columns which return `getCanSort() === false` automatically, so the conditional class and handler correctly produce no effect |
| 5 | MatchTable.test.tsx and TournamentTable.test.tsx assert most-recent-date row renders first on initial mount, wrapped in a router provider (D-06) | VERIFIED | Both test files import and wrap in `<MemoryRouter>`; fixtures supplied oldest-first; assertion checks first body row contains the newer fixture's text; `npx vitest run` exits 0 (2/2 pass) |
| 6 | `cd frontend && npm run lint && npm run test && npm run build` all exit 0 (D-07) | VERIFIED (recorded) | Recorded in SUMMARY.md: lint PASS, test 33/33 PASS, build PASS. Targeted `npx vitest run` on both new test files confirmed live: 2/2 pass. Full gate recorded as green by executor on merged tree. |

**Score:** 6/6 truths verified (automated and recorded evidence)

---

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/match/MatchTable.tsx` | matchDate-desc default sort + clickable sort headers | VERIFIED | Line 43: `[{ id: 'matchDate', desc: true }]`; lines 141–151: `getCanSort`, `getToggleSortingHandler`, `getIsSorted` on `<TableHead>` |
| `frontend/src/features/tournament/TournamentTable.tsx` | startDate-desc default sort + clickable sort headers | VERIFIED | Line 28: `[{ id: 'startDate', desc: true }]`; lines 105–115: same three TanStack Table sort APIs on `<TableHead>` |
| `frontend/src/features/match/MatchTable.test.tsx` | Default-sort unit test for MatchTable | VERIFIED | 42-line file; `MemoryRouter` wrapper; two fixtures in ascending order; asserts `Recent FC` in first body row; passes live |
| `frontend/src/features/tournament/TournamentTable.test.tsx` | Default-sort unit test for TournamentTable | VERIFIED | 41-line file; `MemoryRouter` wrapper; two fixtures in ascending order; asserts `Winter Cup` in first body row; passes live |

---

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `MatchTable.tsx <TableHead>` | `header.column.getToggleSortingHandler()` | `onClick` | WIRED | Line 142: `onClick={header.column.getToggleSortingHandler()}` |
| `TournamentTable.tsx useState<SortingState>` | `startDate desc default` | initial state | WIRED | Line 28: `useState<SortingState>([{ id: 'startDate', desc: true }])` |
| `MatchTable.tsx getSortedRowModel` | sort applied to rows | `useReactTable` config | WIRED | Line 129: `getSortedRowModel()` in table config; `state: { sorting }` at line 126 |
| `TournamentTable.tsx getSortedRowModel` | sort applied to rows | `useReactTable` config | WIRED | Line 93: `getSortedRowModel()` in table config; `state: { sorting }` at line 90 |

---

### Data-Flow Trace (Level 4)

Both table components are presentational sorts over already-fetched in-memory data. There is no new API route, no new fetch, and no new DB query introduced. The data flow is: parent component passes `matches`/`tournaments` props → TanStack Table applies `getSortedRowModel()` with the `sorting` state → rows rendered in sorted order. No hollow props or disconnected state — the `sorting` state drives the `getSortedRowModel()` directly via `state: { sorting }`.

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `MatchTable.tsx` | `sorting` (SortingState) | `useState` initial value `[{ id: 'matchDate', desc: true }]` | Yes — drives `getSortedRowModel()` | FLOWING |
| `TournamentTable.tsx` | `sorting` (SortingState) | `useState` initial value `[{ id: 'startDate', desc: true }]` | Yes — drives `getSortedRowModel()` | FLOWING |

---

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| MatchTable default sort test | `npx vitest run src/features/match/MatchTable.test.tsx` | 1/1 pass, exit 0 | PASS |
| TournamentTable default sort test | `npx vitest run src/features/tournament/TournamentTable.test.tsx` | 1/1 pass, exit 0 | PASS |

---

### Probe Execution

No probe scripts declared in PLAN or SUMMARY. No `scripts/*/tests/probe-*.sh` files related to this phase. Step 7c: SKIPPED (no probes declared or applicable).

---

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|---------|
| UX-05 | 49-01-PLAN.md | `/matches` table defaults to matchDate descending on initial load | SATISFIED | `MatchTable.tsx` line 43; MatchTable.test.tsx proves ordering |
| UX-06 | 49-01-PLAN.md | `/tournaments` table defaults to startDate descending on initial load | SATISFIED | `TournamentTable.tsx` line 28; TournamentTable.test.tsx proves ordering |

**Orphaned requirements check:** REQUIREMENTS.md maps only UX-05 and UX-06 to Phase 49. Both are claimed in the PLAN frontmatter (`requirements: [UX-05, UX-06]`). No orphaned requirements.

Note: UX-05 and UX-06 are shown as `[ ]` (unchecked) in REQUIREMENTS.md — they were written as "Pending" in the traceability table at the time the requirements document was created. The implementation is complete; the checkbox state in REQUIREMENTS.md is a documentation artifact that was not updated post-execution (no impact on verification verdict).

---

### Anti-Patterns Found

Scanned all four files modified/created by this phase.

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| None | — | — | — | — |

No `TBD`, `FIXME`, `XXX`, `TODO`, `HACK`, `PLACEHOLDER`, `return null` (outside guarded cell renderers), empty array/object assignments that flow to rendering, or console.log-only implementations found. The `return null` on MatchTable.tsx line 76 is a guarded cell renderer for a nullable `result` field — not a stub.

---

### Human Verification Required

#### 1. /matches initial load — most recent row at top

**Test:** Open `/matches` in the browser without clicking anything.
**Expected:** The top data row is the most recently dated match. The Date column header shows a ↓ indicator.
**Why human:** Client-side TanStack Table initial sort order on browser mount cannot be grepped. Only a live session confirms the rendered DOM order and the ↓ glyph are visible to the user.

#### 2. /tournaments initial load — most recent row at top

**Test:** Open `/tournaments` in the browser without clicking anything.
**Expected:** The top data row is the most recently dated tournament. The Start Date column header shows a ↓ indicator.
**Why human:** Same as above.

#### 3. Interactive sort toggle and non-clickable display columns

**Test:** On `/matches`, click the Opponent column header once, then again. Then click the Score column header.
**Expected:** First click sorts ascending (↑ appears on Opponent). Second click sorts descending (↓ appears). Clicking Score produces no sort change and no indicator — cursor remains default (no pointer).
**Why human:** Interactive DOM events and visual cursor/indicator behavior cannot be verified by static analysis.

---

### Gaps Summary

No gaps. All 6 must-have truths are verified by direct codebase evidence and live test execution. Three items require human browser verification to confirm the rendered UX behavior — this is expected for a visual/interactive frontend phase.

---

_Verified: 2026-06-18T22:41:30Z_
_Verifier: Claude (gsd-verifier)_
