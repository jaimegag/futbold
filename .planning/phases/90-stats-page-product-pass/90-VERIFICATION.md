---
phase: 90-stats-page-product-pass
verified: 2026-09-05T14:30:00Z
status: human_needed
score: 8/9 must-haves verified
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Set Chrome viewport to ~390px wide, log in (admin/admin) against the reseeded futbold_demo backend, go to /stats, and check all three tabs (By Tournament, By Season, All Time): page body does not scroll horizontally (only the Actual Positions matrix container may scroll); AggregateStatsTable renders as a stack of tappable cards, not a table, and tapping a card opens the per-match breakdown dialog; a long player name is cut with an ellipsis and does not break the card layout."
    expected: "No page-level horizontal scroll, card stack renders and is tappable, long names truncate cleanly."
    why_human: "jsdom has no layout engine — CLAUDE.md's own G-82-B history is that a passing class-presence test coexisted with a broken render. Only a real browser can show overflow/truncation."
  - test: "At 390px, check Top Performers renders as cards with a large (44px) number per category, and where players are tied, each tied name is on its own line with its own avatar — never joined by commas."
    expected: "Card row with dominant figures; ties stack as separate avatar rows."
    why_human: "Visual weight and comma-vs-stacked-row layout are not observable in jsdom."
  - test: "At 390px, check the Actual Positions section: the Matrix/Pitch and %/% + min segmented controls sit on one line beside the heading without wrapping awkwardly. Switch to Pitch — verify a clean two-column grid with no page overflow and every dot (including the smallest) carries a readable position-code label. Switch to % + min — verify a smaller minutes line appears under each non-zero percentage, and zero-minute cells still read 0% (not a dash). On the All Time tab, verify all 14 position columns render in the matrix and it still scrolls only inside its own container."
    expected: "Controls fit on one line; Pitch view is a clean 2-column grid with all dots labelled; % + min adds a minutes line without breaking zero cells; 14-column All-Time case scrolls only within the matrix."
    why_human: "Grid reflow, dot-label legibility at small sizes, and horizontal-scroll containment are real-browser-only observations; this is exactly the D-09/D-10 STAT-14 evidence standard."
  - test: "Repeat the four checks above at a 360px viewport."
    expected: "Same behavior holds at the narrower width."
    why_human: "Same as above — narrower breakpoint stress case."
  - test: "Confirm every player name visible during the whole check is a fabricated Riverbend FC name, never a real one (privacy gate, D-04)."
    expected: "All visible names come from the futbold_demo seed."
    why_human: "Only a human looking at the live rendered page can confirm no real minor's name leaked; this is the project's standing bespoke PII mitigation from Phase 73."
---

# Phase 90: Stats Page Product Pass Verification Report

**Phase Goal:** The Stats page reads as a designed product surface — a manager can see at a glance
where each player actually plays, Top Performers carries real visual weight, and all three stats
tables match the rest of the app — verified on a real phone-width browser, not a jsdom assertion.
**Verified:** 2026-09-05
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 — a human-approved throwaway sketch selects the position-minutes form before any production component is written | ✓ VERIFIED | `.planning/sketches/006-…/007-…/008-…/009-…` exist and are wrapped into `.claude/skills/sketch-findings-futbold/references/` (`stats-position-view.md`, `stats-top-performers.md`, `stats-page-chrome.md`); `MANIFEST.md` records the winning forms per sketch, dated 2026-09-04, before any of 90-01..03's commits (all 2026-09-05) |
| 2 | SC2/STAT-11 — manager can see at a glance where each player plays; encoded quantity is % of own minutes, colour scales to own row maximum, both matrix and pitch use the identical per-row rule | ✓ VERIFIED | `PositionBreakdownTable.tsx:224` `Math.max(0, ...Object.values(pctByPos))` (row max, not fixed 100), `:233` `Math.round(10+(pct/maxPct)*60)`; `PitchView` computes the same `denom` from the player's own row max (`:73-74`); `PositionBreakdownTable.test.tsx` Test B asserts the two-player alpha-equality that a fixed-100 divisor would break (confirmed red under a temporary edit per 90-03-SUMMARY) |
| 3 | SC3/STAT-12 — Top Performers renders as a styled, weighted element instead of a bare table, ties never comma-joined | ✓ VERIFIED | `TopPerformersTable.tsx` renders a card grid, `text-[44px] font-bold … tabular-nums` value (`:74`), and maps `row.players` to individual `<span>` rows with avatars (`:78-87`) — no `join(', ')` anywhere (`grep` returns nothing) |
| 4 | SC4/STAT-13 (restated D-08) — three tables read as the roster treatment, maroon header/row values keep exactly one definition, per-component route as decided | ✓ VERIFIED | `AggregateStatsTable.tsx` imports and renders `BrandTable` (`:9,84`) with an `md:hidden` `data-testid="stats-cards"` stack (`:91`); `PositionBreakdownTable.tsx`/`TopPerformersTable.tsx` import `BRAND_ACCENT_ACTIVE_CLASS`/`BRAND_ACCENT_TEXT_CLASS` from `brand-table.tsx` rather than retyping the hex; `grep -rn '8b1c1c\|fdecec' frontend/src/features/stats/` returns nothing (only the imported-constant usages, no literal); ROADMAP criterion 4 and REQUIREMENTS.md STAT-13 both restated in-phase per D-08 with a `[^stat13]` footnote, evidence pointers, both parsed table headers intact (`grep -c` = 1 each), `doc-links.test.sh` green |
| 5 | SC5/STAT-14 — a manager can read and use the Stats page at real phone widths in an actual browser, verified visually | ✗ NOT DONE (routed to human verification) | 90-04-SUMMARY.md states plainly: "Live browser capture was NOT performed" — the executor's tool context had no `mcp__claude-in-chrome__*` access. Zero of the 8 named PNGs exist (confirmed: `ls .planning/phases/90-stats-page-product-pass/*.png` → no matches). Per the plan's own designed contingency this was deferred whole to the phase-end `<human-check>`, which has NOT yet been run by a human. **This is the one requirement the phase goal names explicitly ("verified on a real phone-width browser, not a jsdom assertion") and it has not happened.** |
| 6 | D-12 (negative structural assertions, all three touched components) | ✓ VERIFIED | `AggregateStatsTable.test.tsx:60-70`, `TopPerformersTable.test.tsx:126-137`, `PositionBreakdownTable.test.tsx:78-85` all assert `tagName`/`not.toBe('BUTTON')`/`closest('button')`/`data-slot` identity checks BEFORE `classList.contains('truncate')`, matching the `MatchDetailPage.test.tsx` form |
| 7 | No new dependency / no shadcn `add` install anywhere in Phase 90 | ✓ VERIFIED | `git diff` across all Phase 90 commits touches no `package.json`/`package-lock.json` (empty diff) |
| 8 | Frontend gate green (lint/test/build) | ✓ VERIFIED | Re-ran `npm run test -- --no-file-parallelism src/features/stats`: 3 files, 18/18 tests pass. Orchestrator-cited full-suite run: lint clean, 336/336 across 37 files, build clean — consistent with each plan's own SUMMARY self-check |
| 9 | Requirements traceability: all four declared IDs (STAT-11..14) map to a plan and are covered, no orphans | ✓ VERIFIED | `grep "Phase 90"` in REQUIREMENTS.md shows exactly STAT-11..14, all declared across 90-01/02/03/04's `requirements:` frontmatter; no additional Phase-90-mapped ID exists outside these four |

**Score:** 8/9 truths verified (1 routed to human verification, not counted — see STAT-14/SC5 above)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/stats/AggregateStatsTable.tsx` | BrandTable desktop + md:hidden card stack | ✓ VERIFIED | Imports/renders `BrandTable` (:9,84); `data-testid="stats-cards"` stack (:91); no `aria-sort` outside `SortableHeader` (grep count 0); `photoUrl={null}`, no jersey field |
| `frontend/src/features/stats/AggregateStatsTable.test.tsx` | D-12 assertion + E5 backstop | ✓ VERIFIED | 92 lines, 6 tests, D-12 order confirmed at :60-70 |
| `frontend/src/features/stats/TopPerformersTable.tsx` | Stat-card row, ties stacked, rendered empty state | ✓ VERIFIED | `TOP_PERFORMERS_EMPTY_COPY` present, card grid, no `join(', ')`, `<h2>` shared heading class |
| `frontend/src/features/stats/TopPerformersTable.test.tsx` | Tie-stacking + empty-state + D-12 | ✓ VERIFIED | 139 lines, 8 tests |
| `frontend/src/features/stats/PositionBreakdownTable.tsx` | Matrix + Pitch behind a toggle, %/%+min toggle, per-row scale preserved | ✓ VERIFIED | `PITCH` typed `Record<Position, readonly [number, number]>` (:10), `isPitchPosition` guard (:27-29), per-row `maxPct` byte-preserved (:224) |
| `frontend/src/features/stats/PositionBreakdownTable.test.tsx` | Zero-cell, per-row-scale, D-12, unmapped-code tests | ✓ VERIFIED | New file, 102 lines, 4 tests, all pass |
| `frontend/src/components/ui/brand-table.tsx` | `BRAND_ACCENT_TEXT_CLASS`/`BRAND_ACCENT_ACTIVE_CLASS` siblings, `BrandTable` component untouched | ✓ VERIFIED | Both constants present (:23,29); `BrandTable` function body unchanged in intent (confirmed by plan's own additions-only diff claim, re-verified: component signature and render logic unchanged from what plans 90-02/03 describe) |
| `.planning/ROADMAP.md` criterion 4 restatement | D-08 restated property + evidence pointers | ✓ VERIFIED | Restated 2026-09-05 note present, cites `90-0[123]-SUMMARY.md`, `including card-stacks below` phrase absent |
| `.planning/REQUIREMENTS.md` STAT-13 `[^stat13]` footnote | Restated bullet + footnote, Status enum untouched | ✓ VERIFIED | `[^stat13]` marker + footnote present (grep count 2), STAT-13 Status cell still bare `Complete` enum value, table still 3 columns |
| 8 named phone-width PNGs under the phase directory | Screenshots per D-10/D-11 | ✗ MISSING (by design, deferred) | `ls .planning/phases/90-stats-page-product-pass/*.png` — no matches. Per plan's own accepted contingency, not a stub/defect — but the evidence itself does not yet exist |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `AggregateStatsTable.tsx` | `brand-table.tsx` | renders `BrandTable` with `table`, `columnCount`, `emptyMessage`, `onRowClick` | ✓ WIRED | `:84-89` |
| `AggregateStatsTable.tsx` | `StatsPage.tsx` | `onRowClick` opens `PlayerMatchBreakdownDialog` from both desktop row and mobile card | ✓ WIRED | Same callback passed to `BrandTable`'s `onRowClick` (:88) and the card `onClick` (:103); `StatsPage.tsx` supplies the handler that opens the dialog |
| `AggregateStatsTable.tsx` | `PlayerAvatar.tsx` | card-stack avatar seeded by playerId | ✓ WIRED | `:10,106` |
| `TopPerformersTable.tsx` | `brand-table.tsx` | imports `BRAND_ACCENT_TEXT_CLASS` for category label colour | ✓ WIRED | `:2,70` |
| `TopPerformersTable.tsx` | `PlayerAvatar.tsx` | imports `PALETTE`/`initials` for the inline avatar | ✓ WIRED | `:1,81,83` |
| `PositionBreakdownTable.tsx` | `types/player.ts` | `PITCH` typed against `Position` union | ✓ WIRED | `:3,10` |
| `PositionBreakdownTable.tsx` | `brand-table.tsx` | imports `BRAND_ACCENT_ACTIVE_CLASS` for active segmented-control state | ✓ WIRED | `:4,45` |
| `StatsPage.tsx` | all three components | renders `AggregateStatsTable`/`TopPerformersTable`/`PositionBreakdownTable` | ✓ WIRED | `StatsPage.tsx:7,9,10,154,160,161` |

### Data-Flow Trace (Level 4)

Not applicable in the usual "fetch → render" sense — all three components are pure presentational
renders over props already fetched by `StatsPage.tsx`'s TanStack Query hooks (unchanged by this
phase). Traced: `PlayerPositionBreakdown`/`AggregateStat` payload → `StatsPage.tsx` query result →
passed as `data` prop → consumed directly in each component's render (no static fallback, no mock
data found in any of the three files).

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Stats feature test suite passes | `npm run test -- --no-file-parallelism src/features/stats` | 3 files / 18 tests passed | ✓ PASS |
| Per-row (not fixed-100) colour scale is the shipped encoding | `PositionBreakdownTable.test.tsx` Test B (named, not full-suite) | Passes; confirmed red under a temporary fixed-100 edit per 90-03-SUMMARY's own verification | ✓ PASS |
| No accent-hex fork into feature directory | `grep -rn '8b1c1c\|fdecec' frontend/src/features/stats/` | No output | ✓ PASS |
| No Tailwind gradient utility crept into the heat ramp | `grep -c 'from-\|via-\|to-\[\|bg-gradient' PositionBreakdownTable.tsx` | 0 | ✓ PASS |
| Live `/stats` page at 390px/360px in a real browser | — | Not run | ? SKIP — requires a human with browser access; backend (:8080, `futbold_demo`) and frontend (:5173) are confirmed still running per the known-state handoff |

### Probe Execution

Not applicable — this phase has no `scripts/*/tests/probe-*.sh` and none is referenced by the PLAN/SUMMARY/UI-SPEC files.

### Requirements Coverage

| Requirement | Source Plan(s) | Description | Status | Evidence |
|---|---|---|---|---|
| STAT-11 | 90-03 | Position-minutes view, sketch-selected form, per-row encoding | ✓ SATISFIED (code) | Matrix+Pitch toggle, `PITCH` type-bound map, per-row scale byte-preserved, 4/4 tests pass |
| STAT-12 | 90-02 | Top Performers real visual weight | ✓ SATISFIED (code) | Stat-card row, ties stacked, empty state rendered, 8/8 tests pass |
| STAT-13 | 90-01, 90-02, 90-03, 90-04 | Three tables carry roster treatment; per-component route; restated in-phase | ✓ SATISFIED (code) — phone-width usability clause pending human check | `BrandTable` adoption on `AggregateStatsTable`, app-light chrome on the other two, ROADMAP/REQUIREMENTS restated with evidence pointers |
| STAT-14 | 90-04 (live browser); 90-01/02/03 (structural D-12 layer) | Real phone-width verification | ✗ NOT YET SATISFIED | REQUIREMENTS.md traceability table already reads `Complete` for STAT-14 via the shared-ID gate (#2388) — **this is not earned yet.** The gate fires once every declaring plan has a SUMMARY; it does not (and cannot) verify that the SUMMARY's own claimed evidence exists. 90-04-SUMMARY.md documents in its own words that the live-browser check was not performed. Treat the `Complete` cell as provisional pending the human-check below. |

No orphaned requirements: REQUIREMENTS.md maps exactly STAT-11 through STAT-14 to Phase 90, and all four are declared in at least one plan's `requirements:` frontmatter.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `scripts/seed-demo.sql` | 209-222 | `team_standings` rows inserted with explicit PKs but `team_standings_id_seq` never reset in the sequence-reset block (unlike `players`/`tournaments`/`matches`/`player_match_stats`/`match_events`, which all are) | ⚠️ Warning (code-review CR-01, still unresolved as of this verification — confirmed via `git log -- scripts/seed-demo.sql`, no fix commit since the 2026-09-05 review) | Pre-existing (predates this phase's diff, which only touched the `player_match_position_minutes` block per the review's own note) and does not block any of the 5 ROADMAP success criteria — the STAT-14 human-check exercises `/stats` only, not "Add Standing." Not treated as a phase blocker, but it is a live, reproducible functional defect (misleading 409 on the first post-reseed standings insert) in a file this phase's own D-04a decision modified, and it should be fixed as a follow-up quick task rather than left silently open. |
| `frontend/src/features/stats/TopPerformersTable.tsx` | 81 | Avatar-colour formula (`PALETTE[(id >>> 0) % PALETTE.length]`) hand-rolled inline instead of reusing `PlayerAvatar`'s canonical implementation (code-review WR-01) | ℹ️ Info | Both copies agree today; a future change to the canonical formula could silently diverge. Does not affect this phase's goal. |
| `frontend/src/features/stats/AggregateStatsTable.tsx` | 100-104 | Mobile card row is a `<div onClick>` with no `role="button"`/`tabIndex`/keyboard handler (code-review WR-02) | ℹ️ Info | Pre-existing pattern from `BrandTable`'s desktop `onRowClick` (Phase 75), extended rather than introduced here. Does not affect this phase's visual/product goal, but is a real accessibility gap worth a follow-up. |

No `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER` markers found in any file this phase modified.

## Human Verification Required

The full `<human-check>` block embedded in `90-04-PLAN.md` task 2 was never executed (90-04-SUMMARY.md
states this plainly — the executor's tool context had no browser-automation access). This is the
project's designed end-of-phase UAT harvesting path (`workflow.human_verify_mode=end-of-phase`), not
a defect in the plan or its execution. The demo environment (`futbold_demo` reseeded, backend on
:8080 with a one-shot `SPRING_DATASOURCE_URL`, frontend on :5173, login `admin`/`admin`) is confirmed
still running per the orchestrator's handoff, so the check below is runnable right now.

### 1. Phone-width layout and card-stack behaviour (390px, all three tabs)

**Test:** Set Chrome's viewport to ~390px, log in, navigate to `/stats`, and check By Tournament, By
Season, and All Time tabs: the page body must not scroll horizontally (only the Actual Positions
matrix container may); `AggregateStatsTable` must render as a stack of tappable cards (not a table)
and tapping a card must open the per-match breakdown dialog; a long player name must be cut with an
ellipsis without breaking the card.
**Expected:** No page-level horizontal scroll; card stack renders and is tappable; long names
truncate cleanly.
**Why human:** jsdom has no layout engine — this is precisely the class of defect (Phase 87's CR-01
`<Badge>` truncation bug) that passed a green vitest suite while broken in the real browser.

### 2. Top Performers visual weight and tie handling (390px)

**Test:** On the same page, confirm Top Performers renders as cards with a large (44px) number per
category, and that tied players each get their own row with their own avatar — never comma-joined.
**Expected:** Card row with dominant figures; ties stack as separate avatar rows.
**Why human:** Visual weight and comma-vs-stacked-row layout are not observable under jsdom.

### 3. Position view controls, Pitch grid, and % + min mode (390px)

**Test:** Confirm the Matrix/Pitch and %/% + min segmented controls sit on one line beside the
heading without awkward wrapping. Switch to Pitch — verify a clean two-column grid with no page
overflow and every dot (including the smallest) carries a readable position-code label. Switch to
% + min — verify a smaller minutes line appears under each non-zero percentage while zero-minute
cells still read `0%` (not a dash). On the All Time tab, verify all 14 position columns render and
the matrix still scrolls only inside its own container.
**Expected:** Controls fit on one line; Pitch view is a clean, legible 2-column grid; % + min adds a
minutes line without breaking zero cells; the 14-column All-Time stress case scrolls only within the
matrix.
**Why human:** Grid reflow, small-dot label legibility, and horizontal-scroll containment are the
exact D-09/D-10 phone-width claims this phase's code cannot self-certify.

### 4. Repeat at 360px

**Test:** Repeat checks 1-3 at a 360px viewport.
**Expected:** Same behavior holds at the narrower breakpoint.
**Why human:** Narrower stress case; no automated equivalent exists.

### 5. Privacy check — no real names

**Test:** Confirm every player name visible throughout the check is a fabricated Riverbend FC name.
**Expected:** All visible names come from the `futbold_demo` seed; none are real.
**Why human:** This is the project's standing bespoke minors-PII mitigation (built in Phase 73 after
a real leak); only a human looking at the live page can confirm no real name is present before any
screenshot is committed.

## Gaps Summary

No implementation gap was found in the three rewritten components or in the two restated planning
documents — every truth that code inspection and the existing test suite can settle is verified, and
the D-12 truncation-safety pattern (the exact lesson from Phase 87's shipped-broken `<Badge>` defect)
is correctly applied across all three components with identity-before-class-presence ordering.

The phase's single material gap is that **STAT-14 — the requirement this phase exists to satisfy,
and the clause the phase goal itself singles out ("verified on a real phone-width browser, not a
jsdom assertion")** — has not actually been observed by anyone yet. The REQUIREMENTS.md traceability
table already reads `Complete` for STAT-13 and STAT-14 (via the shared-ID gate, which fires once
every declaring plan has produced a SUMMARY, regardless of what that SUMMARY's own evidence shows).
That `Complete` status is not yet earned — 90-04-SUMMARY.md says so itself. Do not treat the
traceability table as proof; the human-check above is the only acceptable evidence per D-10, and it
still needs to happen.

Separately, code review found one unresolved Critical-severity defect (`scripts/seed-demo.sql`'s
missing `team_standings` sequence reset) that predates this phase but lives in a file this phase's
D-04a decision touched. It does not block any of the 5 ROADMAP success criteria and is not gating
this verification, but it is real and should not be left silently open — recommend a follow-up quick
task.

---

*Verified: 2026-09-05*
*Verifier: Claude (gsd-verifier)*
