---
phase: 75-table-design-rollout
verified: 2026-07-29T03:15:00Z
status: verified
score: 5/5 must-haves verified
overrides_applied: 0
human_verification_resolved: 2026-07-31
human_verification_resolved_via: "75-UAT.md (8/8 passed, 0 issues) — see Human Verification Required section below"
human_verification: []
---

# Phase 75: Table Design Rollout Verification Report

**Phase Goal:** The v4.0 roster table treatment (maroon header, radius-clipped shell, roomier neutral rows, maroon-underlined page title) is applied consistently to `/matches`, `/tournaments`, and the tournament detail tables, resolving the open row-tinting question along the way.
**Verified:** 2026-07-29
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A human-approved throwaway HTML mockup exists resolving the row-tint question (TBL-01) | ✓ VERIFIED | `sketch/tables-desktop.html` (530 lines) renders all 4 required D-12 variant sets (Tinted §203, Neutral §271, Retuned Pass A/B §339, Standings (a)/(b)/(c)/(d) §391, Combined page §477). `sketch/tables-mobile.html` (456 lines) renders both D-15 card candidates + match card-stack + standings horizontal-scroll. `APPROVED-SKETCH.md` (dated "Approved 2026-07-28") records concrete, exact CSS values for both picks plus an explicit rejection of variant (c) (left-marker/badge). `75-DISCUSSION-LOG.md` shows a genuine multi-question human decision record for the phase's other 4 areas, corroborating a real review process, not a rubber stamp. |
| 2 | Manager viewing `/matches` sees the approved treatment on shell + table, with row-click nav, date-desc default sort, nulls-last, W/L/D badge preserved | ✓ VERIFIED | `MatchesPage.tsx` renders through `PageShell` at `max-w-6xl` on all 3 branches. `MatchTable.tsx`: `BrandTable` maroon header; `resultClass()` returns the exact `rgba(34,197,94,0.05)`/`rgba(239,68,68,0.05)`/`rgba(245,158,11,0.05)` values (verbatim match to APPROVED-SKETCH.md); `resultBadgeClass()` unchanged solid colors; `onRowClick={(row) => navigate(...)}` wired with `stopPropagation()` guard on the Delete button; `sortDescFirst: true` + `sortUndefined: 'last'` on the `matchDate` column, default `sorting` state `{ id: 'matchDate', desc: true }`. `MatchTable.test.tsx` (17 tests, all passing) covers default sort, nulls-last in both directions, Delete visibility, and the new card-stack/prop-gating behavior. |
| 3 | Manager viewing `/tournaments` sees the same treatment, with name-link nav, start-date-desc default sort, LEAGUE/CUP badge preserved | ✓ VERIFIED | `TournamentPage.tsx` on `PageShell` at `max-w-5xl` on all 3 branches. `TournamentTable.tsx`: `BrandTable` maroon header, no row tint (correct per D-12 scope — tournaments carry no semantic tint); Name column is a `<button onClick={() => navigate(...)}>` (name-link nav, `onRowClick` intentionally omitted); `sortDescFirst: true` + `sortUndefined: 'last'` on `startDate`, default desc; Format column `Badge` variant mapping (`default`/LEAGUE, `secondary`/CUP) unchanged. `TournamentTable.test.tsx` (7 tests, all passing) covers default sort, nulls-last, card rendering, and accessible-name icon actions. |
| 4 | Tournament detail's `LeagueStandingsTable` + in-tournament matches carry the treatment, with LEAGUE standings-first / CUP matches-then-bracket order unchanged | ✓ VERIFIED | `TournamentDetailPage.tsx`: hand-rolled `<table>` and its `resultClass`/`resultBadgeClass` duplicate are gone; `<MatchTable matches={tournamentMatches} canWrite={canWrite} onDelete={() => {}} hideTournamentColumn hideActions />` mounted in the same JSX position; page on `PageShell` at `max-w-5xl`. `LeagueStandingsTable.tsx` restyled in place: `BRAND_TABLE_HEADER_CLASS` on the `<thead><tr>`, `rounded-md border overflow-hidden bg-white` shell wrapper, `isOurTeam` row is `'bg-muted/50 font-bold'` (exact APPROVED-SKETCH.md value) with no left-marker/badge; still a raw `<table>`, does not import/render `BrandTable`. Section order: JSX literally renders the LEAGUE-only standings block (`tournament.format === 'LEAGUE'`) before the always-present Matches block, and the CUP-only bracket block after it — unchanged structure. `TournamentDetailPage.test.tsx`'s two pre-existing `compareDocumentPosition` UX-08 assertions (lines 79-81, 92-96) are present verbatim; git diff confirms zero deleted lines in this file across the whole phase. |
| 5 | Below `md`, `/matches` and `/tournaments` render card-stacks with every desktop action reachable | ✓ VERIFIED | `BrandTable`'s desktop wrapper is `hidden md:block` (table fully absent below md, not scrolled). `MatchTable.tsx` renders a `md:hidden` `data-testid="match-cards"` block: opponent + score + W/L/D badge lead, date/H-A/conditional-Tournament as muted metadata, no Status, Delete via `MatchRowActions size="xs"` with `aria-label`. `TournamentTable.tsx` renders `md:hidden` `data-testid="tournament-cards"`: name + Edit/Delete icons top row (D-15 Candidate A, not B), format badge/season/date underneath. Both verified against `APPROVED-SKETCH.md`'s exact field order. Test coverage: 5 new `MatchTable.test.tsx` card tests + 4 new `TournamentTable.test.tsx` card tests, all passing, including explicit `hideActions`-suppresses-Delete-even-with-canWrite=true cases. |

**Score:** 5/5 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `sketch/tables-desktop.html`, `sketch/tables-mobile.html`, `sketch/APPROVED-SKETCH.md` | TBL-01 sketch gate | ✓ VERIFIED | All three exist; sketch renders every mandated variant set; contract has exact build-ready CSS values |
| `frontend/src/components/ui/brand-table.tsx` | Shared `BrandTable` (D-01) | ✓ VERIFIED | Exists, exports `BRAND_TABLE_HEADER_CLASS`/`BRAND_TABLE_ROW_CLASS`/`BrandTable`; uses plain `.filter(Boolean).join(' ')`, never `cn()`, as documented |
| `frontend/src/components/layout/PageShell.tsx` | Shared `PageShell` (D-03) | ✓ VERIFIED | Exists, exports `PAGE_TITLE_CLASS`/`PageShell`; `maxWidth` is a literal prop, not run through `cn()` |
| `frontend/src/features/roster/PlayerTable.tsx`, `RosterPage.tsx` | Roster refactored onto shared components (D-02) | ✓ VERIFIED | Both consume `BrandTable`/`PageShell`; `PlayerTable.test.tsx` unmodified (last touched Phase 71, commit `8609c09`) and passes unmodified — byte-identical-output claim holds |
| `frontend/src/features/stats/StatsPage.tsx`, `frontend/src/features/cards/CardsPage.tsx`, `frontend/src/features/import/ImportPage.tsx` | Shell-only (D-04) | ✓ VERIFIED | All three consume `PageShell`; `AggregateStatsTable`, `TopPerformersTable`, `PositionBreakdownTable`, `ImportHistoryTable`, `ImportPreviewTable` untouched — last-touch commits all predate `899b5a5` (phase 75 start) |
| `frontend/src/features/match/MatchTable.tsx`, `MatchRowActions.tsx`, `MatchesPage.tsx` | `/matches` restyle (TBL-02, TBL-05) | ✓ VERIFIED | See Truth #2/#5 evidence |
| `frontend/src/features/tournament/TournamentTable.tsx`, `TournamentRowActions.tsx`, `TournamentPage.tsx` | `/tournaments` restyle (TBL-03, TBL-05) | ✓ VERIFIED | See Truth #3/#5 evidence |
| `frontend/src/features/tournament/TournamentDetailPage.tsx`, `LeagueStandingsTable.tsx` | Tournament detail restyle (TBL-04) | ✓ VERIFIED | See Truth #4 evidence |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| `PlayerTable.tsx` | `brand-table.tsx` | `import { BrandTable }` | WIRED | Used in desktop render branch |
| `MatchTable.tsx` | `brand-table.tsx` | `import { BrandTable }` | WIRED | Used, `rowClassName` passes `resultClass` fallback |
| `TournamentTable.tsx` | `brand-table.tsx` | `import { BrandTable }` | WIRED | Used, no `rowClassName` override (correct — no tint) |
| `LeagueStandingsTable.tsx` | `brand-table.tsx` | `import { BRAND_TABLE_HEADER_CLASS }` | WIRED (intentionally partial — D-11) | Imports the class constant only, does NOT import/render the `BrandTable` component itself, matching the documented asymmetry |
| `TournamentDetailPage.tsx` | `features/match/MatchTable.tsx` | `import { MatchTable }` (cross-feature) | WIRED | First cross-feature table reuse in the app, as the SUMMARY claims; mounted with `hideTournamentColumn hideActions` |
| `RosterPage.tsx`/`MatchesPage.tsx`/`TournamentPage.tsx`/`TournamentDetailPage.tsx`/`StatsPage.tsx`/`CardsPage.tsx`/`ImportPage.tsx` | `PageShell.tsx` | `import { PageShell }` | WIRED | All 7 manager pages consume it; confirmed by direct read of each file |
| `TournamentDetailPage.tsx` heading | `PageShell.tsx` | `import { PAGE_TITLE_CLASS }` | WIRED | Own `<h1>` reuses the exported class rather than retyping it (title sits beside a format badge, so it can't use `PageShell`'s `title` slot) |

### Design-Fidelity Spot-Checks (verbatim-vs-approved)

| Check | Approved value | Found in code | Match |
|-------|-----------------|----------------|-------|
| Matches W row tint | `rgba(34,197,94,0.05)` | `MatchTable.tsx:35` `bg-[rgba(34,197,94,0.05)]` | ✓ |
| Matches L row tint | `rgba(239,68,68,0.05)` | `MatchTable.tsx:36` `bg-[rgba(239,68,68,0.05)]` | ✓ |
| Matches D row tint | `rgba(245,158,11,0.05)` | `MatchTable.tsx:37` `bg-[rgba(245,158,11,0.05)]` | ✓ |
| W/L/D badge column | unchanged solid colors | `resultBadgeClass()` unchanged from pre-phase values | ✓ |
| Standings our-team row | `bg-muted/50 font-bold`, no marker, no badge | `LeagueStandingsTable.tsx:106` `row.isOurTeam ? 'bg-muted/50 font-bold' : ''`; no marker/badge JSX anywhere in the file | ✓ |
| Tournament mobile card | Candidate A (name+icons top, metadata under) | `TournamentTable.tsx:120-156` matches Candidate A exactly; Candidate B not present anywhere | ✓ |
| Maroon header value | `#8b1c1c` bg / `#fdecec` text, single definition | `BRAND_TABLE_HEADER_CLASS` in `brand-table.tsx`, imported (not retyped) by `LeagueStandingsTable.tsx` | ✓ |
| No Delete on tournament detail | D-08 | `<MatchTable ... hideActions />`; `TournamentDetailPage.test.tsx` proves this holds even with `canWrite=true` via `vi.spyOn` | ✓ |

### Scope-Fence Verification

| Fence | Status | Evidence |
|-------|--------|----------|
| `AggregateStatsTable`/`TopPerformersTable`/`PositionBreakdownTable`/`ImportHistoryTable`/`ImportPreviewTable` unchanged | ✓ HELD | `git diff --stat 899b5a5^ HEAD -- frontend/` (18 files changed) does not include any of these 5 files; `git log` last-touch commits for all 5 predate phase 75's first commit |
| `LeagueStandingsTable` stays raw `<table>`, does not adopt `BrandTable` | ✓ HELD | No `BrandTable` import/usage in the file; only `BRAND_TABLE_HEADER_CLASS` imported |
| No Delete on tournament detail | ✓ HELD | `hideActions` passed to `<MatchTable>`; test proves it can't be bypassed via `canWrite=true` |
| No backend/schema/API changes | ✓ HELD | `git diff --stat` for the phase touches only `frontend/` files |
| No stray/uncommitted files | ✓ HELD | `git status --short` clean |

### Anti-Duplication Verification

| Concern | Status | Evidence |
|---------|--------|----------|
| Hand-rolled matches `<table>` in `TournamentDetailPage.tsx` gone | ✓ HELD | Replaced by `<MatchTable>`; diff shows 230 lines removed/restructured in that file |
| `resultClass`/`resultBadgeClass` single definition for match-row-tint | ✓ HELD | `grep -rn "function resultClass"` returns exactly 2 hits in the repo: `MatchTable.tsx` (the row-tint helper, exported, single source) and `player-view/MatchHistoryTab.tsx` (a pre-existing, unrelated, differently-signed text-color helper from Phase 57, commit `3211d0c`, untouched by this phase) |
| Maroon header single definition | ✓ HELD | `BRAND_TABLE_HEADER_CLASS` defined once in `brand-table.tsx`; `LeagueStandingsTable.tsx` imports it rather than retyping the hex values |

### Regression Protection Verification

| Guard | Status | Evidence |
|-------|--------|----------|
| `TournamentDetailPage.test.tsx` UX-08 `compareDocumentPosition` assertions intact, unmodified | ✓ VERIFIED | Both assertions present verbatim (lines 79-81, 92-96); `git diff -U0` claim of zero deleted lines is consistent with the file only growing from 6 new test cases |
| `PlayerTable.test.tsx` unmodified | ✓ VERIFIED | Last-touch commit `8609c09` predates phase 75 (`899b5a5`); 11 tests pass unmodified |
| `hideActions` can only remove capability, never grant it | ✓ VERIFIED | Implemented as `canWrite && !hideActions` at every gate (table columns, table actions cell, card action cluster); `MatchTable.test.tsx` and `TournamentDetailPage.test.tsx` both include an explicit `canWrite=true`-with-`hideActions`-still-suppresses-Delete test |
| Icon-only buttons carry `aria-label` | ✓ VERIFIED | `MatchRowActions.tsx` (`Delete match vs {opponent}`), `TournamentRowActions.tsx` (`Edit {name}`, `Delete {name}`) |

### Behavioral Spot-Checks / Frontend Gate

| Check | Command | Result | Status |
|-------|---------|--------|--------|
| Lint | `npm run lint` | 0 errors | ✓ PASS (re-run independently by this verifier) |
| Type-check + build | `npm run build` | `tsc -b && vite build` clean, `✓ built in 2.04s` | ✓ PASS (re-run independently) |
| Unit tests | `npx vitest run --no-file-parallelism` | 26 files / 206 tests passed | ✓ PASS (re-run independently, matches SUMMARY claim exactly) |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| TBL-01 | 75-01 | Human-approved throwaway sketch resolving row-tint question | ✓ SATISFIED | See Truth #1 |
| TBL-02 | 75-03 | `/matches` restyle | ✓ SATISFIED | See Truth #2 |
| TBL-03 | 75-04 | `/tournaments` restyle | ✓ SATISFIED | See Truth #3 |
| TBL-04 | 75-05 | Tournament detail restyle | ✓ SATISFIED | See Truth #4 |
| TBL-05 | 75-03, 75-04 | Mobile card-stacks | ✓ SATISFIED | See Truth #5 |

No orphaned requirements — REQUIREMENTS.md's traceability table (lines 121-125) maps exactly TBL-01..TBL-05 to Phase 75, and all five appear in at least one plan's `requirements` frontmatter.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| — | — | No `TBD`/`FIXME`/`XXX`/`TODO`/`HACK` markers found in any of the 18 files touched by this phase | — | None |
| `LeagueStandingsTable.tsx` | (pre-existing, all phases) | Inline `edit`/`delete`/`add team` mutations have no `useCanWrite()` gate — a viewer role could theoretically trigger standings writes | ℹ️ Info (out of scope) | Pre-existing since Phase 3 (`2301998`), untouched by Phase 75's restyle-in-place (D-10 explicitly scoped this file to classes-only). Not a regression introduced by this phase. Flagged for awareness only — a future phase should decide whether to close it. |

### Human Verification Required — RESOLVED 2026-07-31

All three items were confirmed on the live app during UAT (`75-UAT.md`, 8/8 passed, 0 issues):

| # | Item | Confirmed by | Result |
|---|------|--------------|--------|
| 1 | Retuned row tints on `/matches` against real data | UAT test 2 | ✓ pass |
| 2 | Below-`md` card-stacks, no horizontal scroll, tappable actions on `/matches` and `/tournaments` | UAT tests 3 and 5 | ✓ pass |
| 3 | Standings our-team row tint+bold with no stray marker/badge remnant | UAT test 6 | ✓ pass |

**Caveat worth recording.** Item 2 covered `/matches` and `/tournaments` only — it did **not** cover the standings table's own mobile behavior, which D-16 keeps as a horizontally-scrolling table rather than a card-stack. That gap was real: `/gsd-ui-review` later found the table had no `min-width`, so it shrink-wrapped instead of scrolling and pushed the Delete control off-screen. Fixed in `e239f5a`, now guarded by a mutation-tested regression test in `LeagueStandingsTable.test.tsx`. See `75-UI-REVIEW.md`.

These are standard "visual appearance can't be judged from source" items for any UI-restyle phase; every underlying code value was independently verified to match the approved design contract exactly, and the automated gate (lint/build/206 tests) passed on an independent re-run by this verifier. Nothing in the code inspection suggests these checks will fail — they are included per the mandatory human-verification-for-visual-appearance rule, not because a specific defect was found.

### Gaps Summary

No gaps found. All 5 roadmap success criteria, all 5 TBL-01..TBL-05 requirements, and every scope fence / anti-duplication / no-regression convention named in `75-CONTEXT.md` and `APPROVED-SKETCH.md` were independently verified against the actual source files (not SUMMARY.md claims) and the live frontend gate (lint/build/test) was re-run by this verifier and matches the executors' claims exactly. Status is `human_needed` solely because visual/responsive UI confirmation is outside what static code inspection can prove — not because any defect was found.

---

*Verified: 2026-07-29*
*Verifier: Claude (gsd-verifier)*
