---
phase: 137-top-5-performers
verified: 2026-11-15T23:45:00Z
status: passed
score: 22/23 must-haves verified
covered_files:
  - .planning/milestones/v6.3-phases/137-top-5-performers/137-01-PLAN.md
  - .planning/milestones/v6.3-phases/137-top-5-performers/137-01-SUMMARY.md
  - .planning/milestones/v6.3-phases/137-top-5-performers/137-02-PLAN.md
  - .planning/milestones/v6.3-phases/137-top-5-performers/137-02-SUMMARY.md
  - .planning/milestones/v6.3-phases/137-top-5-performers/137-BROWSER-CHECK.md
  - .planning/milestones/v6.3-phases/137-top-5-performers/137-REVIEW.md
  - frontend/src/features/stats/StatsPage.tsx
  - frontend/src/features/stats/TopPerformersTable.test.tsx
  - frontend/src/features/stats/TopPerformersTable.tsx
covered_digest: "v4:sha256:9ce7d5baeee4f08c17d6379e68beab44ce0b2ae50b0fc447977005b171eca2fd"
covered_files_note: "Paths repointed after the v6.3 archive move (2026-11-21): every covered file is byte-identical to its blob at the commit that wrote the previous digest, so the digest was recomputed with verification.fingerprint, not re-verified."
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Judgment-tier prohibition (137-02): read 137-BROWSER-CHECK.md end to end and confirm it carries no player name, screenshot or DOM dump, and that nothing in it suggests /stats was opened against the real local futbold database"
    expected: "Only widths, states, pixel measurements, counts, generic toggle labels and the futbold_demo datasource line. No name of any player, real or synthetic"
    why_human: "Judgment-tier prohibition (verification: judgment). The record verify command checks for the datasource line and image references, but whether free-text Setup prose leaks a name is a judgment call; the verifier's own read found none (non-authoritative LLM verdict: clean)"
  - test: "Backstop truth (137-02, STAT-24 empty edge): confirm you accept that a card with fewer than five places, a single place, or no toggle needs no separate browser measurement"
    expected: "Accepted on the argument that such a card is the same row shape with fewer rows (horizontal extent is per-row, and the measured cards already include single-name, toggle-less rows), with hidden-card and fewer-place logic covered by passing unit tests. If not accepted, measure one such state at 360px"
    why_human: "verification: backstop truth. The browser check measured five-place cards only; no fewer-place card or single-card grid (one card hidden, spanning the full auto-fit row) was observed in a browser, so presence plus inference does not qualify as evidence (insufficient_spec)"
---

# Phase 137: Top 5 Performers Verification Report

**Phase Goal:** A manager looking at `/stats` sees the five best scorers and the five best assisters, each in its own card, with tied players sharing a place exactly as they do for the top three today. Both cards read cleanly on a desktop and on a 390px or 360px phone.
**Verified:** 2026-11-15T23:45:00Z
**Status:** human_needed
**Re-verification:** No (initial verification)

## Goal Achievement

The production change is real and minimal: `RANK_ORDINALS` in
`frontend/src/features/stats/TopPerformersTable.tsx:30` is now `['1st', '2nd', '3rd', '4th', '5th']`, and
`rankPlayers` slices distinct values to `RANK_ORDINALS.length` (`:38`), so both cards cap at five. `StatsPage.tsx:147`
renders `<TopPerformersTable data={aggregateStats} />` with `aggregateStats` from a `useQuery` (`:48`), under the
`/stats` route (`App.tsx:58`). The diff against the phase base (`f8d5dfec`) touches only the constant and one comment
line in the component. Everything else (tie grouping, the three-name visible cap, "+N more", `${stat}:${value}` toggle
keys, STAT-20 labels, row/card classes, inner-span truncation) is untouched pre-existing code that now also applies to
4th and 5th.

### Observable Truths

Roadmap success criteria first (the contract), then plan truths not already restated by an SC.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| SC-1 | Top Scorers lists up to five places 1st-5th; ties share a place, up to 3 names then "+N more"; fewer than five distinct totals shows only the places that exist (STAT-22) | ✓ VERIFIED | Component `:30`, `:38`. Tests pass: cap test (`[9,7,5,3,2,1]` -> values `[9,7,5,3,2]`, ordinals 1st-5th), STAT-18/STAT-22 render test (1st-5th present, no 6th, cut value and player absent), the `toHaveLength(2)` fewer-values test, and the STAT-23 test's two-place scorer card |
| SC-2 | Top Assisters does the same for assists, independently of Top Scorers (STAT-23) | ✓ VERIFIED | Same `rankPlayers(data, 'assists')` call; new STAT-23 test renders a five-place assister card beside a two-place scorer card with no scorer toggle |
| SC-3 | Real browser, `/stats` at desktop, 390, 360: no horizontal overflow, no clipped/overlapping names, no broken "+N more", including expanded; 4th/5th as legible as 1st-3rd (STAT-24) | ✓ VERIFIED | `137-BROWSER-CHECK.md`, six M rows (1280/390/360 x collapsed/expanded). Re-ran the plan's record verify: all six `ok`, `RECORD-OK`. Every row: places exactly 1st-5th in both cards, `pageOverX 0`, `cardOverX 0`, `cardRightOut <= -16`, `nameOut <= 0`, `toggleOut < 0`, `clipped 0`, `overlap 0`, `ordinalOver 0`, all StyleSame flags true. Name counts are internally consistent with the dataset and the 3-name cap (scorers 8 collapsed / 10 expanded; assisters 9 / 10) |
| SC-4 | `lint && test && build` green; existing tie-sharing and "+N more" tests still assert the same behavior over five places, none deleted, skipped or weakened | ✓ VERIFIED | Ran here: lint exit 0, full vitest 53 files / 676 tests passed, build exit 0. Test file: 27 tests, no `.skip`/`.only`/`.todo`. Diff review: removed assertions (`no 4th`, 3-value lists) are restated as `no 6th` and five-value lists; no other test changed |
| 5 | Tie rules hold at every place incl. 4th/5th: one ordinal/value per place, localeCompare-then-playerId order, "+N more" with the STAT-20 accessible name, expands in place | ✓ VERIFIED | STAT-23 test: four-way tie at 4th shows `Eli, Fay, Gil`, toggle `+1 more` named "Show 1 more top assister tied at 2 assists", expands to four names, 5th still rendered. Browser record's toggles named "Show 2 more top scorers tied at 2 goals" / "Show 1 more top assister tied at 2 assists" |
| 6 | 4th/5th look exactly like 1st-3rd; marker muted, never brand accent; no divider, muted/smaller style or podium (D-02) | ✓ VERIFIED | Single row template for all places; no `border-t`/`divide`/conditional class in component. D-01 shared-class test now over five markers and five values. Browser: ordinal/value/name StyleSame true at all widths |
| 7 | Card layout unchanged: `grid-cols-[repeat(auto-fit,minmax(240px,1fr))]`, cards grow to fit, no equal-height stretch (D-03) | ✓ VERIFIED | Class present once, unchanged by diff; no `h-full`/`items-stretch` |
| 8 | Long name truncates on inner span `truncate block min-w-0 text-sm`, never on button or flex row (D-05) | ✓ VERIFIED | Span class present once, unchanged; browser rows at 390/360 show `truncated 1`, `clipped 0` per card |
| 9 | STAT-22 adjacency: equal totals merge, differing totals separate densely (9,7,7,5,3,2,1 -> 1st..5th, 1 cut) | ✓ VERIFIED | Restated render test uses exactly this input and asserts it |
| 10 | STAT-22 empty: all-zero/empty hides the scorer card; fewer distinct totals show only existing places | ✓ VERIFIED | `data.length === 0` guard; `.filter(card => card.ranks.length > 0)`; tests at test lines 145 and 158 plus the fewer-values tests pass |
| 11 | STAT-22 encoding: fixed ASCII ordinals, integer values, names never cut in code | ✓ VERIFIED | Literal ordinal array; no `.slice`/`substring` on `playerName`; truncation is CSS only |
| 12 | STAT-22 ordering: descending places, localeCompare then playerId; DOM order Alice..Finn for input listing Carol before Bob | ✓ VERIFIED | Sort at component `:41-45`; render test asserts `['Alice','Bob','Carol','Dan','Eve','Finn']` |
| 13 | STAT-23 adjacency: assister places and expand state independent of scorer card; toggles keyed by stat and value | ✓ VERIFIED | `rankKey = ${card.stat}:${rank.value}`; pre-existing "expands only the clicked rank ... other card collapsed" test passes; STAT-23 test asserts scorer card unchanged after the assister click |
| 14 | STAT-23 empty: all-zero assists hides the assister card; `rankPlayers` is the single function behind both cards | ✓ VERIFIED | Test at line 145/158; both cards call `rankPlayers` |
| 15 | STAT-23 ordering: tied 4th shows first three in localeCompare order, all four once expanded, 5th still below | ✓ VERIFIED | STAT-23 test asserts all three facts |
| 16 | 137-02: at each width, each card's ordinals/values/names share computed font-size, weight, colour; no ordinal overflows its 2rem column | ✓ VERIFIED | Browser rows: all StyleSame true, `ordinalOver 0` |
| 17 | 137-02: data behind the check is synthetic (futbold_demo datasource proven before opening /stats; dataset shape as specified) | ✓ VERIFIED | Record Setup carries the `ps eww` datasource line; SUMMARY records DATA_OK with the exact totals; the record's verify enforces the datasource line. Not re-runnable (DB dropped by design) |
| 18 | 137-02: committed record holds layout facts only | ✓ VERIFIED | Verifier read: no names, no image refs (record verify also checks images). Human confirmation requested for the judgment-tier prohibition below |
| 19 | 137-02: widths 1280/390/360, never 320 | ✓ VERIFIED | Six rows, widths 1280/390/360 only; `320` absent from the record |
| 20 | 137-02: futbold_demo dropped, `local/137` removed, seed scripts byte-identical, :8080/:5173 back to pre-check | ✓ VERIFIED | Re-ran TEARDOWN-OK (exit 0); RECORD-OK includes the seed-script diff check; no listener on :8080 or :5173 now; working tree clean |
| 21 | 137-02: any failing state fixed in this plan under rule 2(b) | ✓ VERIFIED (not triggered) | All six rows pass; component unchanged by Plan 02 (only commits after `1f25604a` are docs) |
| 22 | 137-02: STAT-24 encoding edge, 36-char synthetic name truncated with ellipsis at 360, inside its card | ✓ VERIFIED | 360 rows: `truncated 1`, `clipped 0`, `nameOut 0` in both cards |
| 23 | 137-02 backstop: fewer-place / single-place / no-toggle card uses the same row shape, bounded by the five-place measurements | ? insufficient_spec | `verification: backstop`. Logic half is test-proven (hidden-card and fewer-place unit tests pass), but no fewer-place card, and no single-card full-width grid row, was observed in a browser. Inference only, so the verifier abstains. Routed to human verification |

**Score:** 22/23 truths verified (0 present-but-behavior-unverified; 1 backstop abstained as insufficient_spec)

### Prohibitions

| Plan | Prohibition | Tier | Disposition | Evidence |
|------|-------------|------|-------------|----------|
| 137-01 | MUST NOT trim a tied place or drop tied players | test | ✓ enforced | STAT-23 test expands the four-way tie and finds the hidden fourth name; the expansion suite asserts all tied names reachable. Wired, passing |
| 137-01 | MUST NOT visually rank 4th/5th below the first three | test | ✓ enforced | D-01 shared-class test over five places (passing); browser StyleSame flags true at all widths |
| 137-02 | MUST NOT commit a player name, screenshot or DOM dump, or open /stats against the real DB | judgment | ⚠️ flagged: unverified-prohibition, human review recommended | Non-authoritative verifier verdict: clean (no names, no images, futbold_demo datasource line present). See Human Verification item 1 |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/stats/TopPerformersTable.tsx` | `RANK_ORDINALS` of five entries | ✓ VERIFIED | `verify.artifacts` passed; exact `contains` string at `:30`; imported by StatsPage and the test |
| `frontend/src/features/stats/TopPerformersTable.test.tsx` | Restated cap tests, five-place enumerations, STAT-23 regression | ✓ VERIFIED | `verify.artifacts` passed; 27 tests pass |
| `.planning/phases/137-top-5-performers/137-BROWSER-CHECK.md` | Setup, six M rows, `Verdict: PASS`, Teardown | ✓ VERIFIED | `verify.artifacts` passed; record verify RECORD-OK |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| TopPerformersTable.tsx | itself | `distinctValues.slice(0, RANK_ORDINALS.length)` | ✓ WIRED | Pattern found |
| StatsPage.tsx | TopPerformersTable.tsx | `<TopPerformersTable data={aggregateStats} />` | ✓ WIRED | Pattern found, `:147` |
| TopPerformersTable.test.tsx | TopPerformersTable.tsx | `import { TopPerformersTable, rankPlayers }` | ✓ WIRED | Pattern found |
| 137-BROWSER-CHECK.md | TopPerformersTable.tsx | `grid-cols-[2rem_2rem_1fr]` DOM shape | ✓ WIRED | Pattern found in target |
| scripts/seed-demo.sh | 137-BROWSER-CHECK.md | `futbold_demo` | ✓ WIRED | Pattern found |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| TopPerformersTable (via StatsPage) | `aggregateStats` | `useQuery` in `StatsPage.tsx:48` (aggregate stats API, unchanged) | Yes; the browser check rendered real backend data from futbold_demo | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Phase test file | `npx vitest run src/features/stats/TopPerformersTable.test.tsx` | 27 passed (27) | ✓ PASS |
| Frontend gate: lint | `npm run lint` | exit 0 | ✓ PASS |
| Frontend gate: full suite (run once) | `npm run test` | 53 files, 676 tests passed | ✓ PASS |
| Frontend gate: build | `npm run build` | exit 0 (pre-existing chunk-size warning only) | ✓ PASS |
| STAT-24 record parse | Plan 02 record `<automated>` command | six `ok`, RECORD-OK | ✓ PASS |
| Teardown | Plan 02 teardown `<automated>` command | TEARDOWN-OK | ✓ PASS |
| Commits exist | `verify.commits 9a411253 fa7ea289 b53a5d1c` | all_valid true | ✓ PASS |

### Probe Execution

Not applicable: the phase declares no `scripts/*/tests/probe-*.sh` probes and is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| STAT-22 | 137-01 | Top Scorers lists 5 places under today's tie rules | ✓ SATISFIED | SC-1, truths 5, 9-12 |
| STAT-23 | 137-01 | Top Assisters lists 5 places under the same tie rules | ✓ SATISFIED | SC-2, truths 13-15 |
| STAT-24 | 137-02 | Both cards read cleanly at desktop, 390, 360 in a real browser | ✓ SATISFIED | SC-3, truths 16-22 (backstop item 23 routed to human) |

All three IDs declared across the plans match the three IDs REQUIREMENTS.md maps to Phase 137. No orphaned requirement.

### Anti-Patterns Found

None. No `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER` in the two source files or the record. No stub patterns: the one production edit is a constant, and every `return null` in the component is the pre-existing empty-data guard.

### Human Verification Required

#### 1. Privacy prohibition on the browser-check record (judgment tier)

**Test:** Read `.planning/phases/137-top-5-performers/137-BROWSER-CHECK.md` end to end.
**Expected:** Only widths, states, pixel measurements, counts, generic toggle labels and the futbold_demo datasource line. No player name, screenshot or DOM dump, and nothing suggesting /stats was opened against the real local database.
**Why human:** This is a judgment-tier prohibition. The verifier found nothing (a non-authoritative verdict), and it needs an explicit human sign-off.

#### 2. Backstop: fewer-place cards need no separate browser measurement

**Test:** Decide whether to accept that a card with fewer than five places, a single place or no toggle is bounded by the five-place measurements. If you don't accept it, open `/stats` at 360px on data where one card has two places or is hidden, and check that nothing overflows.
**Expected:** Accepted, or the one extra state measured clean.
**Why human:** This truth is tagged `verification: backstop`. The browser check observed only five-place cards, and a hidden card (which makes the other card span the full auto-fit row) was never rendered in a browser. The unit tests cover the logic, not the layout.

### Gaps Summary

There are no gaps. The phase goal is met in the codebase: both cards cap at five places, the tie, "+N more" and expansion behaviour carries through to 4th and 5th, the frontend gate is green (re-run here), and the committed STAT-24 record passes its own parser at all six width and state pairs. The status is `human_needed` rather than `passed` only because two items need a human decision, both cheap: a sign-off on the judgment-tier privacy prohibition, and acceptance of the planner's backstop truth about fewer-place layouts.

---

_Verified: 2026-11-15T23:45:00Z_
_Verifier: Claude (gsd-verifier)_
