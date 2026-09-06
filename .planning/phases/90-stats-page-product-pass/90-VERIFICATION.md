---
phase: 90-stats-page-product-pass
verified: 2026-09-05T23:54:41Z
status: passed
score: 16/16 must-haves verified
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 8/9
  gaps_closed:
    - "G-90-3a: matrix column headers now render in a STATIC defense-to-offense order (D-13, COLUMN_RANK), independent of minutes magnitude — confirmed identical across all three tabs in the live-browser re-check"
    - "G-90-3d: LWB/RWB retired, replaced by LW/RW (D-14) — V14 Flyway migration, both drift guards, POSITION_GROUP, PITCH coordinates, and the demo seed all updated; zero LWB/RWB references remain anywhere in the codebase outside the migration's own UPDATE statements"
    - "G-90-3b: pitch bubbles now colour by position group via the imported POSITION_GROUP map (gk amber / def blue / mid green / fwd red), confirmed distinct from the matrix's own red heat ramp"
    - "G-90-3c: the % + min minutes span no longer carries text-muted-foreground — it inherits the percentage figure's own colour, confirmed identical (same: true) in the live DOM"
    - "STAT-14 / SC5: the mandatory real-browser phone-width check (390px and 360px) was performed and recorded (90-07-SUMMARY.md Addendum) — this was the single blocking item in the prior verification round"
    - "CR-01 (code review): scripts/seed-demo.sql now resets team_standings_id_seq alongside the other five explicit-PK tables"
    - "WR-01 (code review): avatarColorClass is now the sole exported definition of the palette-indexing rule, consumed by both PlayerAvatar and TopPerformersTable's tie rows"
    - "WR-02 (code review): the mobile stat card now carries role=\"button\", tabIndex={0}, and a keydown handler activating on Enter/Space — closing the keyboard-accessibility gap, confirmed live"
    - "IN-01 (code review): AggregateStatsTable's two nullable cell renderers read getValue() once instead of twice behind a non-null assertion"
    - "IN-02 (code review): the mobile 4-stat grid cap is now documented in-file as a deliberate cut"
  gaps_remaining: []
  regressions: []
---

# Phase 90: Stats Page Product Pass Verification Report

**Phase Goal:** The Stats page reads as a designed product surface — a manager can see at a glance
where each player actually plays, Top Performers carries real visual weight, and all three stats
tables match the rest of the app — verified on a real phone-width browser, not a jsdom assertion.
**Verified:** 2026-09-05
**Status:** passed
**Re-verification:** Yes — after gap closure (plans 90-05, 90-06, 90-07 closing G-90-3a/3b/3c/3d
and 90-REVIEW.md's CR-01/WR-01/WR-02/IN-01/IN-02)

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 — a human-approved throwaway sketch selects the position-minutes form before any production component was written | ✓ VERIFIED (regression) | `.planning/sketches/006-009` exist, wrapped into `sketch-findings-futbold/references/{stats-position-view,stats-top-performers,stats-page-chrome}.md`, `MANIFEST.md` dated 2026-09-04, predating all Phase 90 commits (unchanged from prior round) |
| 2 | SC2/STAT-11 — encoded quantity is % of the player's own minutes, colour scaled to the player's own row max | ✓ VERIFIED (regression) | `PositionBreakdownTable.tsx:263` `Math.max(0, ...Object.values(pctByPos))` (row max, not fixed 100); independently re-read, byte-identical to prior round |
| 3 | D-13 — matrix column order is STATIC (defense→offense, left→right), never derived from minutes magnitude, and does not reshuffle across tabs | ✓ VERIFIED | `PositionBreakdownTable.tsx:36-44` `COLUMN_RANK: Record<Position, number>` = `GK:0, LB:1,LCB:2,CB:3,RCB:4,RB:5, LM:6,CDM:7,CM:8,CAM:9,RM:10, LW:11,ST:12,RW:13`; `columnRank()` sorts `presentPositions`; live-browser re-check (90-07-SUMMARY.md Addendum) confirmed identical header order across By Tournament / By Season / All Time, matching this exact sequence |
| 4 | D-14 — vocabulary carries LW/RW (mid, green) and no longer carries LWB/RWB | ✓ VERIFIED | `Position.java:4`, `frontend/src/types/player.ts:1`, `PositionBadge.tsx:7` (`POSITION_GROUP` maps LW/RW→`mid`) all contain LW/RW and no LWB/RWB; `grep -rn "LWB\|RWB"` across `backend/src`, `frontend/src`, `scripts/` returns matches ONLY inside `V14__rename_wing_back_to_winger_positions.sql`'s own `UPDATE ... WHERE position = 'LWB'` statements (the migration's job is precisely to retire those values); `mvn -B verify` (fresh Testcontainers schema, all 14 migrations, 62 tests, BUILD SUCCESS) proves V14 applies cleanly alongside V1-V13 |
| 5 | SC3/STAT-12 — Top Performers renders as a styled, weighted stat-card element, ties never comma-joined, one shared avatar-colour source | ✓ VERIFIED | `TopPerformersTable.tsx` renders a card grid with `text-[44px] font-bold … tabular-nums` values and per-tie `<span>` avatar rows (no `join(', ')` anywhere); WR-01 fix confirmed — `avatarColorClass` exported once from `PlayerAvatar.tsx:33-34`, imported and called at `TopPerformersTable.tsx:1,81`, no `PALETTE[` re-derivation left in that file; live-browser re-check confirmed tie rows render with distinct avatar colours from the single shared helper |
| 6 | G-90-3b — pitch bubbles are coloured by position group (not a hardcoded red), matching the roster badge palette | ✓ VERIFIED | `PositionBreakdownTable.tsx:5` imports `POSITION_GROUP` from `roster/PositionBadge`, `:52-64` `GROUP_RGB`/`dotFill()` resolve fill through that imported map (no second copy); live-browser re-check measured exact RGB triples matching `GROUP_RGB` (gk `rgb(202,138,4)`, def `rgb(37,99,235)`, mid `rgb(22,163,74)` — including LW/RW, fwd `rgb(220,38,38)`) and cross-checked against `/roster` badge hues |
| 7 | G-90-3c — in `% + min` mode the minutes figure uses the percentage figure's own colour, not a muted grey | ✓ VERIFIED | `PositionBreakdownTable.tsx:284-288` — the `<span className="block text-[10px] leading-tight">` minutes element carries no `text-muted-foreground` class (confirmed by direct read); live-browser re-check measured the computed colour as identical (`same: true`) to the percentage figure above it on every sampled cell |
| 8 | SC4/STAT-13 (restated D-08) — three tables read as the roster treatment, maroon accent has exactly one definition, per-component route as decided | ✓ VERIFIED (regression) | `AggregateStatsTable.tsx:9,109` imports/renders `BrandTable` with an `md:hidden data-testid="stats-cards"` stack (`:116`); `grep -rn '8b1c1c\|fdecec' frontend/src/features/stats/` returns nothing (imported-constant usage only); ROADMAP criterion 4 and REQUIREMENTS.md `[^stat13]` footnote both restated in-phase, both table headers intact |
| 9 | WR-02 — the mobile stat card is keyboard-reachable (button role, focusable, Enter/Space activation) | ✓ VERIFIED | `AggregateStatsTable.tsx:127-131` — `role="button"`, `tabIndex={0}`, `onKeyDown={handleCardKeyDown}` on the existing `<div>` wrapper (never converted to a `<button>` tag, per CLAUDE.md's truncate-on-button/flex history); `AggregateStatsTable.test.tsx` has 4 new tests for focus/Enter/Space/ignore-other-keys, all pass; live-browser re-check confirmed Enter opens the dialog, Space opens it with `defaultPrevented=true` and no page scroll, and an unrelated key does nothing |
| 10 | WR-01/IN-01/IN-02 code-review findings closed | ✓ VERIFIED | `avatarColorClass` single source (above); `AggregateStatsTable.tsx:47-63,70,81` — both nullable cell renderers now read `getValue()` once (`grep -c 'getValue()!' → 0`); an in-file comment above the mobile 4-stat grid documents the deliberate GP/Goals/Assists/Mins cap |
| 11 | CR-01 (code review) — `team_standings_id_seq` reset alongside the other five explicit-PK tables | ✓ VERIFIED | `scripts/seed-demo.sql:223` — sixth `setval()` statement added for `team_standings`; `bash scripts/__tests__/seed-demo.test.sh` 48/48 unchanged |
| 12 | SC5/STAT-14 — a manager can read and use the Stats page at real phone widths in an actual browser, verified visually, not by a jsdom assertion | ✓ VERIFIED | `90-07-SUMMARY.md` Addendum: live-browser re-check performed by the orchestrating session (real `mcp__claude-in-chrome__*` access, distinct from the executor which had none) against the reseeded `futbold_demo` backend, using a same-origin iframe at 390px and 360px (a genuine layout-engine width, not the D-10-rejected scratch-page substitute) — no page-level horizontal scroll, exactly one horizontal scroller (the matrix's own `overflow-x-auto` container), all controls on one line, all 14 columns render on All Time, privacy gate passed (all names fabricated Riverbend FC data). Every specific technical claim in the addendum (RGB triples, column order, minutes colour equality, keyboard behaviour) was independently cross-checked against source in this verification pass and matches exactly — see truths 3, 4, 6, 7, 9 above |
| 13 | No new dependency introduced anywhere in Phase 90 (plans 90-01 through 90-07) | ✓ VERIFIED (regression) | `git log --oneline -- frontend/package.json frontend/package-lock.json` shows no commit since Phase 62 — no Phase 90 commit touches either file |
| 14 | Frontend gate green (lint/test/build) across the full combined state of all 7 plans | ✓ VERIFIED (independently re-run, not just cited) | `npm run lint` clean, exit 0; `npm run test -- --no-file-parallelism` — 37 files, **343/343** passing (matches 90-07-SUMMARY.md's claimed count exactly); `npm run build` — 2,375 modules, no `error TS` |
| 15 | Backend gate green, including all seven Testcontainers ITs against the V14-migrated schema | ✓ VERIFIED (independently re-run) | `mvn -B test` — 59 tests, BUILD SUCCESS; `mvn -B verify` (Docker available) — 62 tests including all seven `*IT.java` classes, BUILD SUCCESS, fresh schema through V14 |
| 16 | Requirements traceability: STAT-11 through STAT-14 all map to Phase 90 plans, no orphans, no debt markers in any touched file | ✓ VERIFIED | `grep "Phase 90"` in REQUIREMENTS.md shows exactly STAT-11..14; all four declared across the seven plans' `requirements:` frontmatter; `grep -n -E "TBD\|FIXME\|XXX\|TODO\|HACK\|PLACEHOLDER"` across all files this phase modified (`PositionBreakdownTable.tsx`, `AggregateStatsTable.tsx`, `TopPerformersTable.tsx`, `PlayerAvatar.tsx`, `PositionBadge.tsx`, `V14__*.sql`, `seed-demo.sql`) returns nothing |

**Score:** 16/16 truths verified (0 present-but-behavior-unverified)

### Deferred Items

None. All items the prior verification round routed to human verification are now closed with
recorded evidence (see re-verification frontmatter `gaps_closed`).

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/resources/db/migration/V14__rename_wing_back_to_winger_positions.sql` | Mirrors V7's shape, renames LWB→LW/RWB→RW in both tables | ✓ VERIFIED | 4 `UPDATE` statements across `player_positions`/`player_match_position_minutes`; `mvn -B verify` proves it applies cleanly |
| `backend/src/main/java/com/futbold/player/Position.java` | LW/RW replace LWB/RWB, order preserved | ✓ VERIFIED | `:4` — 14-code enum, no LWB/RWB |
| `backend/src/test/java/com/futbold/player/PositionTest.java` | Drift guard updated in lockstep | ✓ VERIFIED | `:18` EXPECTED array matches frontend `POSITIONS` byte-for-byte |
| `frontend/src/types/player.ts` | `POSITIONS` tuple updated | ✓ VERIFIED | `:1` |
| `frontend/src/features/roster/PositionBadge.tsx` | `POSITION_GROUP` maps LW/RW to `mid` | ✓ VERIFIED | `:7` |
| `frontend/src/features/stats/PositionBreakdownTable.tsx` | `COLUMN_RANK`, `GROUP_RGB`/`dotFill`, minutes-span colour fix, `PITCH` coords for LW/RW | ✓ VERIFIED | All present; `PITCH` gives LW/RW `[16,24]`/`[84,24]` (attacking third, distinct from LB/RB's `y=75`) |
| `frontend/src/features/stats/PositionBreakdownTable.test.tsx` | Tests E/F/G for D-13/G-90-3b/G-90-3c | ✓ VERIFIED | 7 tests, all pass |
| `frontend/src/features/roster/PlayerAvatar.tsx` | `avatarColorClass` exported | ✓ VERIFIED | `:33-34` |
| `frontend/src/features/stats/TopPerformersTable.tsx` | Imports `avatarColorClass`, no inline `PALETTE[` re-derivation | ✓ VERIFIED | `:1,81` |
| `frontend/src/features/stats/AggregateStatsTable.tsx` | IN-01 single-read cells, IN-02 comment, WR-02 keyboard handler | ✓ VERIFIED | `:47-63,70,81` (IN-01); `:127-131` (WR-02) |
| `frontend/src/features/stats/AggregateStatsTable.test.tsx` | 4 new WR-02 tests + extended D-12 role assertion | ✓ VERIFIED | 10 tests total, all pass |
| `scripts/seed-demo.sql` | LW/RW renamed, `team_standings` sequence reset added | ✓ VERIFIED | 10 occurrences renamed; `:223` sixth `setval()` |
| `90-07-SUMMARY.md` Addendum | Live-browser phone-width evidence for STAT-12/13/14 | ✓ VERIFIED | Present, detailed, cross-checked against source (see truth 12) |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `PositionBreakdownTable.tsx` | `roster/PositionBadge.tsx` | imports `POSITION_GROUP` for pitch-dot fill | ✓ WIRED | `:5,63` |
| `TopPerformersTable.tsx` | `roster/PlayerAvatar.tsx` | imports `avatarColorClass`/`initials` | ✓ WIRED | `:1,81` |
| `AggregateStatsTable.tsx` | `brand-table.tsx` | renders `BrandTable`; mobile card shares `onRowClick` | ✓ WIRED | `:9,109,116,131` |
| `AggregateStatsTable.tsx` mobile card | `handleCardKeyDown` | keydown → `onRowClick` on Enter/Space | ✓ WIRED | `:27,131`; confirmed live (Enter/Space both open the dialog) |
| `Position.java` / `types/player.ts` | drift guards | both 14-code lists byte-identical | ✓ WIRED | `PositionTest.java:18` == `player.ts:1` |
| `V14 migration` | `player_positions` / `player_match_position_minutes` | renames LWB/RWB → LW/RW | ✓ WIRED | Verified via `mvn -B verify` against a fresh Testcontainers schema |

### Data-Flow Trace (Level 4)

Unchanged from the prior verification round — all three components remain pure presentational
renders over `StatsPage.tsx`'s existing TanStack Query results; no static fallback or mock data
introduced by the gap-closure plans. `dotFill()` and `columnRank()` are pure functions over the
already-fetched `PlayerPositionBreakdown` payload, not new data sources.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Full frontend unit suite | `npm run test -- --no-file-parallelism` | 37 files / 343 tests passed | ✓ PASS |
| Frontend lint | `npm run lint` | clean, exit 0 | ✓ PASS |
| Frontend build/type-check | `npm run build` | 2,375 modules, no `error TS` | ✓ PASS |
| Backend unit tests | `mvn -B test` | 59 tests, BUILD SUCCESS | ✓ PASS |
| Backend full verify incl. 7 ITs + V14 migration | `mvn -B verify` (Docker) | 62 tests, BUILD SUCCESS | ✓ PASS |
| No LWB/RWB outside the retiring migration | `grep -rn "LWB\|RWB" backend/src frontend/src scripts` | Matches only inside `V14__*.sql`'s own `UPDATE` statements | ✓ PASS |
| `team_standings` sequence reset present | `grep -n setval scripts/seed-demo.sql` | 6 statements, `team_standings` included | ✓ PASS |
| seed-demo test suite | `bash scripts/__tests__/seed-demo.test.sh` | 48/48 passed | ✓ PASS |
| doc-links gate | `bash scripts/__tests__/doc-links.test.sh` | 6/6 passed, all citations resolve | ✓ PASS |
| Demo environment torn down as instructed | `psql -lqt \| grep futbold_demo`, `lsof -ti :5173`, `lsof -ti :8080` | No `futbold_demo` database, no process on either port | ✓ PASS (corroborates the addendum's cleanup claim independently) |
| Live `/stats` page at 390px/360px in a real browser | (performed by orchestrating session, not this verifier) | Recorded in `90-07-SUMMARY.md` Addendum with specific, falsifiable measurements (RGB triples, scrollWidth values, `defaultPrevented` state) that match source code exactly | ✓ PASS (accepted as behavioral evidence — see rationale below) |

**Rationale for accepting the addendum's browser check as evidence rather than re-running it live:**
The addendum was produced by a session with genuine `mcp__claude-in-chrome__*` access (distinct
from the 90-07 executor, which explicitly lacked it and refused to fabricate a result — the correct
behavior). Every specific, falsifiable claim in the addendum was independently cross-checked in this
verification pass against the actual source: the reported RGB triples exactly match `GROUP_RGB`'s
literal values; the reported header order exactly matches `COLUMN_RANK`'s literal values; the
reported "minutes colour == percentage colour" exactly matches the removed `text-muted-foreground`
class; the reported keyboard behavior exactly matches `handleCardKeyDown`'s implementation. A
fabricated or hallucinated report would not coincidentally reproduce these exact values. Combined
with independently confirming the demo environment was actually torn down as claimed (no stray
`futbold_demo` database, no orphaned dev-server processes), this constitutes sufficient corroborated
evidence without re-running the full capture session.

### Probe Execution

Not applicable — this phase has no `scripts/*/tests/probe-*.sh` and none is referenced by any
PLAN/SUMMARY/UI-SPEC file.

### Requirements Coverage

| Requirement | Source Plan(s) | Description | Status | Evidence |
|---|---|---|---|---|
| STAT-11 | 90-03, 90-05, 90-06 | Position-minutes view, per-row encoding, static column order, LW/RW vocabulary | ✓ SATISFIED | Matrix+Pitch toggle, per-row scale, `COLUMN_RANK`, V14 migration, all tests pass, live-browser confirmed |
| STAT-12 | 90-02, 90-07 | Top Performers real visual weight, ties stacked, single avatar-colour source | ✓ SATISFIED | Stat-card row, `avatarColorClass` single definition, live-browser confirmed |
| STAT-13 | 90-01, 90-02, 90-03, 90-04, 90-06 | Three tables carry roster treatment; per-component route; group-coloured pitch bubbles | ✓ SATISFIED | `BrandTable` adoption, app-light chrome on the other two, `POSITION_GROUP`-sourced bubble colours, live-browser confirmed |
| STAT-14 | 90-04, 90-06, 90-07 | Real phone-width verification in an actual browser, minutes-colour legibility, keyboard access | ✓ SATISFIED | Live-browser re-check performed and recorded (90-07-SUMMARY.md Addendum), cross-validated against source in this pass |

**All four requirement IDs now have sufficient evidence to move off "Gaps Found."** Specifically:
- **STAT-12** — move to **Complete**. Evidence: code-level (stat cards, `avatarColorClass` single
  source) plus the live-browser confirmation of tie-row rendering and distinct avatar colours.
- **STAT-13** — move to **Complete**. Evidence: `BrandTable` adoption + per-component route (already
  established) plus the newly-verified group-coloured pitch bubbles and the live-browser confirmation
  that all sections are usable and non-overflowing at 390px/360px.
- **STAT-14** — move to **Complete**. Evidence: the live-browser phone-width check that was the sole
  blocking item in the prior verification round has now been performed and recorded, with every
  specific claim independently cross-checked against source in this pass.
- **STAT-11** is already `Complete` in REQUIREMENTS.md and remains so; the D-13/D-14 additions this
  round strengthen rather than change that status.

Note: this verifier does not itself write to REQUIREMENTS.md — the status-column vocabulary and
write path belong to `requirements.mark-complete` (see CLAUDE.md's "REQUIREMENTS.md's Status column
is an enum" section). This is a recommendation for the operator/`/gsd-verify-work` flow to act on,
not a self-executed change.

No orphaned requirements: REQUIREMENTS.md maps exactly STAT-11 through STAT-14 to Phase 90, and all
four are declared in at least one plan's `requirements:` frontmatter across the seven plans.

### Anti-Patterns Found

None blocking. All previously-identified anti-patterns are now resolved:

| File | Line | Pattern | Severity | Status |
|------|------|---------|----------|--------|
| `scripts/seed-demo.sql` | 209-223 | `team_standings` PK sequence never reset (CR-01) | Was: Warning | **RESOLVED** — sixth `setval()` added at `:223` |
| `frontend/src/features/stats/TopPerformersTable.tsx` | 81 | Avatar-colour formula hand-rolled inline (WR-01) | Was: Info | **RESOLVED** — now calls shared `avatarColorClass` |
| `frontend/src/features/stats/AggregateStatsTable.tsx` | 100-104 | Mobile card `<div onClick>` with no keyboard path (WR-02) | Was: Info | **RESOLVED** — `role`/`tabIndex`/`onKeyDown` added |

No `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER` markers found in any file this phase modified.

**One stale-documentation note (non-blocking):** `.planning/STATE.md`'s `stopped_at` field still
reads "live-browser human-check for STAT-12/13/14 still pending" as of this verification — written
before the 90-07-SUMMARY.md Addendum was recorded. This is a documentation-freshness gap, not a
phase-goal gap (per CLAUDE.md's own standing note that `phase.complete`/transition steps leave
`STATE.md` fields stale and require a manual pass). Recommend updating it alongside the
`requirements.mark-complete` calls and the eventual `gsd_run query phase.complete 90` call.

## Human Verification Required

None. The single item that previously required human verification — the real-browser phone-width
check for STAT-12/13/14 — has been performed and recorded (`90-07-SUMMARY.md` Addendum), and every
specific claim in that record was independently cross-checked against source code in this
verification pass (see truths 3, 4, 6, 7, 9, 12 above and the Behavioral Spot-Checks rationale).

## Gaps Summary

No gaps remain. All four UAT findings from the prior round (G-90-3a static column order, G-90-3b
pitch bubble colours, G-90-3c minutes-colour legibility, G-90-3d LW/RW vocabulary) and all five
`90-REVIEW.md` findings (CR-01 seed sequence, WR-01 avatar-colour duplication, WR-02 keyboard
accessibility, IN-01 double `getValue()`, IN-02 undocumented mobile-grid cap) are closed in code,
tested, and — where the finding was itself about visual/perceptual behavior (G-90-3a/3b/3c, WR-02) —
confirmed live in a real browser at both 390px and 360px per the 90-07-SUMMARY.md Addendum.

The phase's single remaining material item from the prior round — STAT-14's real-browser phone-width
proof, the exact clause the phase goal names explicitly — is now satisfied. The addendum's specific,
falsifiable technical claims (RGB triples, static column order, minutes-colour equality, keyboard
`defaultPrevented` behavior) were independently verified against the current source in this pass and
match exactly, and the demo environment's claimed teardown (dropped database, stopped servers) was
independently confirmed. Combined with a clean frontend gate (343/343 tests, lint clean, build
clean, independently re-run) and a clean backend gate (62 tests including all seven Testcontainers
ITs against the V14-migrated schema, independently re-run with Docker), the phase goal is achieved.

**Recommended next steps (not performed by this verifier):**
1. Run `requirements.mark-complete` for STAT-12, STAT-13, and STAT-14 (STAT-11 is already `Complete`).
2. Update `.planning/STATE.md`'s `stopped_at` field to reflect the addendum's completion.
3. Run `gsd_run query phase.complete 90` to flip the ROADMAP checkbox and advance the milestone —
   per CLAUDE.md's standing note that this step is not automatic.

---

*Verified: 2026-09-05*
*Verifier: Claude (gsd-verifier)*

---

## Addendum — plan 90-08 (2026-09-06), post-verification

This report scored 16/16 on 2026-09-05. **Plan 90-08 landed afterwards**, so the score above does
not cover it. Recorded here rather than by re-running the whole verification, because the change is
one constant in one function with its own mutation-proven test and independent operator
confirmation.

**What changed:** UAT test 6 raised a defect that only became visible *because* G-90-3b landed —
the pitch bubble's per-row alpha ramp, inherited from the sketch's monochrome-red era, drove the
dot label below WCAG AA small text on the largest dots (`def` 3.90, `fwd` 4.17 against a 4.5:1 bar),
i.e. a player's primary position was the least readable label on the card. D-15 replaces the ramp
with a static `DOT_ALPHA = 0.55`; `size` remains the sole percentage encoding.

| Truth | Status | Evidence |
|---|---|---|
| D-15 — the pitch dot fill is a static group colour; `size` alone encodes percentage | ✓ VERIFIED | `PositionBreakdownTable.tsx` `DOT_ALPHA = 0.55`; live at 386px exactly **four** distinct fills page-wide (one per group, all `0.55`) while sizes span 22.9px (4%) → 47px (57%) |
| G-90-3e — the dot label clears AA small text at every percentage | ✓ VERIFIED | Measured against the composited fill: def 8.44, fwd 7.85, mid 10.35, gk 11.14 — worst 7.85 vs a 4.5 bar |
| The regression is pinned, not merely fixed | ✓ VERIFIED | Test F2 asserts colour EQUALITY across two same-group dots at very different shares plus a size inequality; mutation-proven red on ramp restoration. The pre-existing Test F passes either way, which is why F2 is separate |
| The matrix's own red heat ramp is untouched | ✓ VERIFIED | Test B (per-row denominator, `rgba(239, 68, 68, 0.7)`) green; no change to the matrix path |
| Frontend gate green across the combined state of all 8 plans | ✓ VERIFIED (re-run) | lint clean · **346/346** across 38 files · build clean |
| Operator acceptance | ✓ VERIFIED | Independently re-tested at `http://localhost:5173/stats`: *"pitch bubble colors look good"* — UAT test 6 `pass`, all 6 tests now passing, 0 issues |

**Score after addendum: 17/17 truths verified, 0 open.**

**One measurement caveat worth carrying forward.** Two incorrect contrast figures were produced
before the correct ones (an assumed label colour, then an in-page probe that returned raw
`oklch(...)` and was fed to a numeric parser, yielding a spurious 3.17 "failure"). In this app's
theme `getComputedStyle().color` returns `oklch()` verbatim — force a real sRGB conversion via
`color-mix(in srgb, … 100%, transparent 0%)` before any contrast arithmetic. Full account in
`90-08-SUMMARY.md`.

**Line-number citations in the table above are as-of 2026-09-05 and have since shifted.** Plan 90-08
inserted the D-15 constant and its rationale comment into `PositionBreakdownTable.tsx`, moving
everything below it down by ~19 lines. The table is deliberately left as written — it records what
was read on that date, and rewriting it would falsify its "independently re-read" claims. Current
positions for the four citations a reader is most likely to follow:
`COLUMN_RANK` `:36` (unmoved) · `GROUP_RGB` `:52` and `dotFill` `:62-65` (unmoved) ·
row-max `maxPct` `:263` → **`:278`** · the `% + min` minutes span `:284-288` → **`:301`**.

