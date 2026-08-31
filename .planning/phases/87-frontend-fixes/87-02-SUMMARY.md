---
phase: 87-frontend-fixes
plan: 02
subsystem: ui
tags: [react, tailwind, tanstack-table, brand-table, import]

requires:
  - phase: 87-frontend-fixes
    provides: "87-01's shipped UX-11/UX-12 fixes on the same frontend working tree (wave dependency only — no shared source files)"
  - phase: 75 (v4.0)
    provides: "brand-table.tsx's BRAND_TABLE_HEADER_CLASS / BRAND_TABLE_ROW_CLASS export split and the D-11 LeagueStandingsTable restyle-in-place precedent this plan extends"
provides:
  - "ImportHistoryTable restyled in place onto the roster treatment (maroon header, neutral rows, rounded-md/border/overflow-hidden shell), with the empty state and truncated filename cell byte-identical"
  - "ImportPreviewTable restyled in place onto the roster treatment, with its max-h-72 cap and resolvedOverrides/onOverrideChange behavior byte-identical"
  - "ROADMAP.md Phase 87 criterion 3 and REQUIREMENTS.md's UX-13 description restated to the property actually delivered (D-05)"
affects: [frontend UI, any future manager-page table work]

actuals:
  tokens: 3936
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Restyle-in-place on a raw <table> / on an existing TanStack Table instance by importing only BRAND_TABLE_HEADER_CLASS/BRAND_TABLE_ROW_CLASS, never the BrandTable component — the D-11 asymmetry now extended to three callers (LeagueStandingsTable, ImportHistoryTable, ImportPreviewTable)."
    - "In-phase requirement restatement (D-05, following the Phase 85/86 pattern): when a criterion names a mechanism a phase deliberately did not build, rewrite it in place to the property actually delivered, with the original wording quoted, the concrete reason it was declined, and a pointer to the shipped evidence — rather than letting the roadmap assert unbuilt work."

key-files:
  created:
    - frontend/src/features/import/ImportHistoryTable.test.tsx
    - frontend/src/features/import/ImportPreviewTable.test.tsx
  modified:
    - frontend/src/features/import/ImportHistoryTable.tsx
    - frontend/src/features/import/ImportPreviewTable.tsx
    - .planning/ROADMAP.md
    - .planning/REQUIREMENTS.md

key-decisions:
  - "Both import tables restyled IN PLACE (D-03/D-04) rather than swapped to BrandTable — BrandTable is hidden md:block and would delete each table on phones, and for the preview specifically would drop the max-h-72 cap that keeps the dialog's Confirm/Cancel buttons on screen."
  - "Radix pointer-API stubs (assumption 3) proved unnecessary — ImportPreviewTable.test.tsx renders and passes with no hasPointerCapture/releasePointerCapture/scrollIntoView stub, since no Select is opened in the test."
  - "The UX-13 edge case left unclassified by the spec-less probe (assumption 1) is NOT auto-closed here — carried forward as still unresolved (see below)."

requirements-completed: [UX-13]

coverage:
  - id: D1
    description: "ImportHistoryTable restyled in place onto the roster treatment (BRAND_TABLE_HEADER_CLASS/BRAND_TABLE_ROW_CLASS, rounded-md/border/overflow-hidden shell), with the 'No imports yet' empty state and the truncated title-bearing filename cell byte-identical; no TanStack instance, no column defs, no card stack added."
    requirement: "UX-13"
    verification:
      - kind: unit
        ref: "frontend/src/features/import/ImportHistoryTable.test.tsx#ImportHistoryTable (UX-13, D-03/D-03a) > the header row carries every class in BRAND_TABLE_HEADER_CLASS"
        status: pass
      - kind: unit
        ref: "frontend/src/features/import/ImportHistoryTable.test.tsx#...> every data row carries every class in BRAND_TABLE_ROW_CLASS"
        status: pass
      - kind: unit
        ref: "frontend/src/features/import/ImportHistoryTable.test.tsx#...> the table sits in a rounded-md/border/overflow-hidden shell inside an overflow-x-auto parent"
        status: pass
      - kind: unit
        ref: "frontend/src/features/import/ImportHistoryTable.test.tsx#...> preserves the empty state and the truncated, title-bearing filename cell (D-03a)"
        status: pass
    human_judgment: false
  - id: D2
    description: "ImportPreviewTable restyled in place onto the roster treatment, keeping its own Table markup, its max-h-72 overflow-y-auto border rounded height cap, and its resolvedOverrides/onOverrideChange Select behavior byte-identical; no BrandTable prop added, brand-table.tsx/table.tsx/ImportDialog.tsx/useImportMutations.ts untouched."
    requirement: "UX-13"
    verification:
      - kind: unit
        ref: "frontend/src/features/import/ImportPreviewTable.test.tsx#ImportPreviewTable (UX-13, D-04) > the header row carries every class in BRAND_TABLE_HEADER_CLASS"
        status: pass
      - kind: unit
        ref: "frontend/src/features/import/ImportPreviewTable.test.tsx#...> every body row carries every class in BRAND_TABLE_ROW_CLASS"
        status: pass
      - kind: unit
        ref: "frontend/src/features/import/ImportPreviewTable.test.tsx#...> keeps the max-h-72 height cap and stays visible below md (D-04)"
        status: pass
    human_judgment: false
  - id: D3
    description: "ROADMAP.md Phase 87 criterion 3 and REQUIREMENTS.md's UX-13 description restated in-phase (D-05) to the property actually delivered, with the D-03/D-04 rationale inline, the PageShell-already-applied note, and the preserved 'no behavior regression' clause; no checkbox, Status cell, traceability row, or table column touched."
    requirement: "UX-13"
    verification:
      - kind: other
        ref: "grep -c 'Restated in-phase' .planning/ROADMAP.md (5 -> 6, exactly +1); grep -n '^| Phase | Plans Complete | Status | Completed |$' .planning/ROADMAP.md (header byte-identical); grep -n '^- \\[ \\] \\*\\*UX-13\\*\\*' .planning/REQUIREMENTS.md (checkbox unchanged)"
        status: pass
      - kind: other
        ref: "bash scripts/__tests__/doc-links.test.sh"
        status: pass
    human_judgment: false

duration: ~20min
completed: 2026-08-31
status: complete
---

# Phase 87 Plan 02: Frontend Fixes — Import Table Roster Treatment & Requirement Restatement Summary

**Both import tables now read as the roster treatment via BRAND_TABLE_HEADER_CLASS/BRAND_TABLE_ROW_CLASS applied in place (never a BrandTable swap), pinned by two thin styling tests, with ROADMAP criterion 3 and UX-13 restated to the property actually delivered.**

## Performance

- **Duration:** ~20 min
- **Started:** ~2026-08-31T04:08:00Z (approximate — first commit 2026-08-31T04:21:25Z)
- **Completed:** 2026-08-31T04:28:04Z
- **Tasks:** 3
- **Files modified:** 6 (2 created, 4 modified)

## Accomplishments

- **`ImportHistoryTable.tsx`** imports `BRAND_TABLE_HEADER_CLASS`/`BRAND_TABLE_ROW_CLASS` from `@/components/ui/brand-table` and applies them to its existing header/data `<tr>` elements, wrapped in the `rounded-md border overflow-hidden` shell inside an `overflow-x-auto` parent — matching `LeagueStandingsTable`'s D-11 precedent exactly. No `useReactTable`, no column defs, no card stack. The "No imports yet" empty state and the `max-w-[200px] truncate` + `title`-bearing filename cell are byte-identical. `brand-table.tsx` is untouched.
- **`ImportPreviewTable.tsx`** gets the identical treatment applied to its existing `TableRow` elements — one import line, two `className` attributes, a two-line D-04 comment. The `max-h-72 overflow-y-auto border rounded` container, the `useReactTable` call, all five column defs, and the entire `resolvedOverrides`/`onOverrideChange` `Select` behavior are byte-identical. `brand-table.tsx`, `table.tsx`, `ImportDialog.tsx`, and `useImportMutations.ts` are all untouched.
- **Two new thin styling test files** — `ImportHistoryTable.test.tsx` (4 tests, 70 lines vs. the component's 54) and `ImportPreviewTable.test.tsx` (3 tests, 76 lines vs. the component's 166) — pin the treatment classes and the two preserved behaviors (empty state/filename cell; height cap/visibility below `md`). Neither asserts anything about the import mapping flow (no `Select` opened, no event fired, no `onOverrideChange` assertion).
- **ROADMAP.md's Phase 87 success criterion 3 and REQUIREMENTS.md's UX-13 description** are restated in-phase (D-05), following the Phase 85/86 pattern: both now state the property actually delivered (the import tables read as the roster treatment, with the maroon header/row values still having exactly one definition), quote the original wording and the concrete reason it wasn't satisfiable, note `PageShell` was already applied to `/import` (`ImportPage.tsx:18`) before the phase began, and point at the shipped evidence. The "no behavior regression" clause is preserved unchanged in both.
- **Assumption 3 confirmed:** the Radix pointer-API stubs (`hasPointerCapture`/`releasePointerCapture`/`scrollIntoView`) that `MatchDetailPage.test.tsx` needs were NOT required for `ImportPreviewTable.test.tsx` — the component renders and all three assertions pass with no stub, since no `Select` is opened in the test.
- Full frontend gate green: `lint` clean, 36 test files / 330 tests passed, `build` succeeded.

## Task Commits

Each task was committed atomically:

1. **Task 1: ImportHistoryTable restyled in place, with a thin treatment test** - `c4dcf8b` (feat)
2. **Task 2: ImportPreviewTable restyled in place — container and override behavior untouched** - `af9014b` (feat)
3. **Task 3: D-05 — restate ROADMAP criterion 3 and the UX-13 requirement** - `555dda8` (docs)

## Files Created/Modified

- `frontend/src/features/import/ImportHistoryTable.tsx` — restyled in place: two imported class constants, the two-div treatment shell, no TanStack.
- `frontend/src/features/import/ImportHistoryTable.test.tsx` — new. 4 tests: header class, row class, shell/scroll-parent walk, empty-state + filename preservation.
- `frontend/src/features/import/ImportPreviewTable.tsx` — restyled in place: one import line, two `className` attributes on the existing `TableRow` elements, one two-line comment.
- `frontend/src/features/import/ImportPreviewTable.test.tsx` — new. 3 tests: header class, row class, height-cap container preserved and visible below `md`.
- `.planning/ROADMAP.md` — Phase 87 success criterion 3 restated in place (D-05); no other line touched.
- `.planning/REQUIREMENTS.md` — the UX-13 prose bullet restated in place (D-05); checkbox, Status cell, and traceability table untouched.

## Line-Count Evidence (D-06 proportionality)

| File | Lines | Guarded component | Ratio |
|------|-------|--------------------|-------|
| `ImportHistoryTable.test.tsx` | 70 | `ImportHistoryTable.tsx` (54, was 46 pre-restyle) | +16 (well under the 40-line margin) |
| `ImportPreviewTable.test.tsx` | 76 | `ImportPreviewTable.tsx` (166, was 163 pre-restyle) | strictly less, as required |

## `git diff --numstat` for `ImportPreviewTable.tsx`

```
5	2	frontend/src/features/import/ImportPreviewTable.tsx
```

Exactly matches the plan's predicted shape: one import line, two `className` attributes on the existing `TableRow` elements, and a two-line D-04 comment — 5 added, 2 removed. No line touching `resolvedOverrides`, `onOverrideChange`, `columnHelper`, `useReactTable`, `STATUS_BADGE`, `ROLE_BADGE`, `Select`, `SelectTrigger`, `SelectContent`, or `SelectItem` was changed (confirmed by filtering the diff to `+`/`-` lines only — the strings only appear in unchanged context lines and hunk-header function signatures).

## Byte-Identical File Confirmation

`git diff --exit-code -- frontend/src/components/ui/brand-table.tsx frontend/src/components/ui/table.tsx frontend/src/components/ui/badge.tsx frontend/src/features/import/ImportDialog.tsx frontend/src/features/import/useImportMutations.ts` produced no output — all five files are byte-identical to their pre-phase content.

## Before/After: ROADMAP.md Criterion 3

**Before:**
> `ImportHistoryTable` and `ImportPreviewTable` carry the same `BrandTable`/`PageShell` roster-table treatment as the tables converted in v4.0/v4.1, with no behavior regression to the existing preview/history flows.

**After:**
> Both import tables read as the roster treatment — the maroon header and row values still have exactly one definition — with no behavior regression to the existing preview/history flows. **Restated in-phase (2026-08-30), following the Phase 85/86 pattern:** the original wording read "`ImportHistoryTable` and `ImportPreviewTable` carry the same `BrandTable`/`PageShell` roster-table treatment as the tables converted in v4.0/v4.1, with no behavior regression to the existing preview/history flows" — naming a `BrandTable` mechanism Phase 87 D-03 and D-04 deliberately did not build. `BrandTable` opens `hidden md:block` (`brand-table.tsx:44`), so adopting it without a new `md:hidden` card stack would remove each table on phones; for the preview specifically it would also drop the `max-h-72` cap, letting a long CSV push the dialog's Confirm and Cancel buttons off-screen — both real behavior regressions, which this very criterion forbids. This is the same carve-out Phase 75 made as D-11/D-16 for `LeagueStandingsTable`, recorded in `brand-table.tsx`'s own header comment at lines 7-15: import the two exported class constants and restyle in place, never consume the `BrandTable` component. `PageShell` is **already applied** to `/import` (`ImportPage.tsx:18`), so that half of the criterion was already true before the phase began and required no work. Evidence: `87-02-SUMMARY.md`, `ImportHistoryTable.test.tsx`, `ImportPreviewTable.test.tsx`. The "no behavior regression to the existing preview/history flows" clause is preserved unchanged from the original.

`grep -c 'Restated in-phase' .planning/ROADMAP.md` moved from 5 (pre-existing, Phase 86) to 6 — exactly +1.

## Before/After: REQUIREMENTS.md UX-13

**Before:**
> - [ ] **UX-13**: The import tables (`ImportHistoryTable`, `ImportPreviewTable`) carry the roster
>       table treatment, consistent with the tables converted in v4.0/v4.1.

**After:**
> - [ ] **UX-13**: The import tables (`ImportHistoryTable`, `ImportPreviewTable`) read as the roster
>       treatment — the maroon header and row values still have exactly one definition — restyled in
>       place per the `LeagueStandingsTable` precedent (D-03/D-04) rather than by adopting `BrandTable`,
>       since `BrandTable` is `hidden md:block` and would remove each table on phones and drop the
>       preview's `max-h-72` cap. `PageShell` was already applied to `/import`. See `87-02-SUMMARY.md`.

The checkbox glyph (`- [ ]`) is unchanged — this task edits only the description text, per the plan's explicit instruction that phase-completion tooling owns the glyph.

## By-Hand Path Spot-Check (Task 3 Part 4)

`doc-links.test.sh` does not scan `.planning/REQUIREMENTS.md`, so every repo-relative path written into either restatement was checked by hand with `test -e` before finishing:

- `frontend/src/components/ui/brand-table.tsx` — exists
- `frontend/src/features/import/ImportPage.tsx` — exists
- `frontend/src/features/import/ImportHistoryTable.test.tsx` — exists
- `frontend/src/features/import/ImportPreviewTable.test.tsx` — exists
- `87-02-SUMMARY.md` — this file, created by this same task sequence

`bash scripts/__tests__/doc-links.test.sh` (covers the ROADMAP.md side): **PASSED** — 6/6 checks, all 69 checkable cited paths resolve.

## Bookkeeping Confirmation (Task 3 Part 3 — verified, not authored)

- Progress table header: `grep -n '^| Phase | Plans Complete | Status | Completed |$' .planning/ROADMAP.md` returns exactly one line — byte-identical.
- Phase 87 Progress row: `1/2 | In Progress` (already advanced by 87-01's own `update_roadmap` step at that plan's close; this task did not touch it — it will advance to `2/2 | Complete` via this plan's own end-of-execution `roadmap.update-plan-progress` step, run after this SUMMARY commits).
- `grep -c '87-01-PLAN.md\|87-02-PLAN.md' .planning/ROADMAP.md` returns `2` — both plan-list entries intact.

## Decisions Made

- Both tables restyled IN PLACE per D-03/D-04 rather than swapped to `BrandTable` — the concrete, evidence-backed reason (`hidden md:block`, `max-h-72` cap) is recorded inline in both restated requirement texts, not just in this SUMMARY.
- Radix pointer-API stubs were NOT added to `ImportPreviewTable.test.tsx` — assumption 3's primary path (no stub needed, since no `Select` is opened) was confirmed on the first test run; the `MatchDetailPage.test.tsx`-style fallback was never invoked.
- `pl-3`/`pr-3` padding added to `ImportHistoryTable`'s first/last `<th>`/`<td>` pair only (Date, Rows) — the plan's optional allowance to keep content off the new shell border; the filename (`File`) and match-label (`Match`) cells were left untouched, satisfying D-03a's "only two `<td>` elements whose className may change" constraint.

## Deviations from Plan

None - plan executed exactly as written. Both `<verify>` blocks and every listed acceptance criterion passed on the first implementation attempt for each task; no auto-fixes, blockers, or architectural questions arose.

## UX-13 Edge (Assumption 1) — Still Unresolved, Not Auto-Closed

The plan's assumption 1 records that the spec-less edge probe returned `unclassified` for UX-13 and that planning proceeded on the working assumption that UX-13 is presentation-only with no meaningful empty/boundary/encoding/ordering/adjacency edge — because D-03/D-04 permit no behavior change at all (only class strings and one wrapper `div`) and D-06 correspondingly declined flow coverage. **This plan does not close that edge with a backstop marker or additional coverage.** It is carried forward exactly as the plan specified: if a verifier disagrees during `/gsd-verify-work 87`, the correct response is to name the specific edge, not to retroactively add import-flow characterization coverage (which CLAUDE.md calibration rule 3 forbids).

## Full Frontend Gate (CLAUDE.md-mandated, ROADMAP criterion 4)

`cd frontend && npm run lint && npm run test -- --no-file-parallelism && npm run build`:

- **lint:** clean, no output.
- **test:** 36 test files, 330 tests, all passed (includes both new files: `ImportHistoryTable.test.tsx` 4/4, `ImportPreviewTable.test.tsx` 3/3).
- **build:** `tsc -b && vite build` succeeded — `784.87 kB` main chunk (pre-existing >500kB warning, unrelated to this plan and out of scope, consistent with `87-01-SUMMARY.md`'s note).

`cat scripts/__tests__/*.sh | wc -l` = `6027` (unchanged from pre-phase). `git status --porcelain` shows no path under `scripts/`, `backend/`, `.github/`, or `docker-compose.yml`. `git diff --stat frontend/package.json frontend/package-lock.json` — no output.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- UX-11, UX-12 (87-01) and UX-13 (this plan) are all closed — Phase 87 has no further plans.
- Phase 87's ROADMAP checkbox stays `[ ]` until `/gsd-verify-work 87` passes UAT and `/gsd-secure-phase 87` (if applicable) reports `threats_open: 0`, per this project's standing convention (see CLAUDE.md § "Phase completion is NOT automatic").
- `/gsd-verify-work 87` should also re-check 87-01's D3 coverage entry (the UX-12/ordering backstop against `PlayerDetailPage.tsx:42`'s `scrollIntoView`), which is still routed to human verification.
- The UX-13 edge left `unclassified` by the spec-less probe (see above) should be explicitly considered during that same UAT pass rather than assumed closed.

---
*Phase: 87-frontend-fixes*
*Completed: 2026-08-31*

## Self-Check: PASSED

- FOUND: `frontend/src/features/import/ImportHistoryTable.test.tsx`
- FOUND: `frontend/src/features/import/ImportPreviewTable.test.tsx`
- FOUND: commit `c4dcf8b` (Task 1)
- FOUND: commit `af9014b` (Task 2)
- FOUND: commit `555dda8` (Task 3)
- Re-ran all four `ImportHistoryTable.test.tsx` acceptance criteria and all three `ImportPreviewTable.test.tsx` acceptance criteria: PASS
- Re-ran the plan-level `<verification>` block items 1-9 (11 requires no fresh command, is addressed in prose above): PASS
