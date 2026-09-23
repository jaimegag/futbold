---
phase: 103-trading-card-filter-consolidation
verified: 2026-09-23T04:10:16Z
status: human_needed
score: 3/4 must-haves verified
covered_files:
  - .planning/REQUIREMENTS.md
  - .planning/phases/103-trading-card-filter-consolidation/103-01-PLAN.md
  - .planning/phases/103-trading-card-filter-consolidation/103-01-SUMMARY.md
  - .planning/phases/103-trading-card-filter-consolidation/103-CONTEXT.md
  - .planning/phases/103-trading-card-filter-consolidation/103-DISCUSSION-LOG.md
  - .planning/phases/103-trading-card-filter-consolidation/103-PATTERNS.md
  - .planning/phases/103-trading-card-filter-consolidation/103-REVIEW.md
  - frontend/src/features/cards/CardsPage.tsx
  - frontend/src/features/match/matchesFilter.ts
  - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
  - frontend/src/features/player-detail/PlayerTradingCard.tsx
  - frontend/src/features/stats/StatsPage.test.tsx
  - frontend/src/features/stats/StatsPage.tsx
  - frontend/src/lib/queryKeys.ts
  - frontend/src/lib/statsFilterOptions.test.ts
  - frontend/src/lib/statsFilterOptions.ts
covered_digest: "v1:sha256:f952657cc4fe8f14ed4d375e870be8e7dc7d806ac2794ff72e60948516769b4b"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "SC-2 real-browser re-check: filter order, default selection and styling unchanged from shipped v5.2, on /cards, /stats and the trading card."
    where:
      - "http://localhost:5173/cards at desktop width (1280px) — sticky filter bar. Log in as manager first."
      - "http://localhost:5173/stats at desktop width (1280px) — tab row above the tables."
      - "http://localhost:5173/players/ID (open ID from http://localhost:5173/roster) — the Card view (default), filter Select above the card. Repeat once for a player with no tournament appearances if the roster has one."
    expected: "On /cards and /stats: tabs read By Tournament, By Season, All Time in that order; By Tournament is active with the active tournament preselected (else the first); on /stats the active tab keeps its existing underline + medium-weight styling and the tables populate; switching to By Season shows the newest season preselected. On /players/ID: the Select reads By Tournament with that player's active/first tournament; a player with no tournaments shows All Time."
    why_human: "jsdom cannot observe rendered layout/styling equivalence — SC-2 asks for a no-user-visible-regression re-check. The WR-02 cached-switch defect itself cannot be reached from the live UI (no in-app link moves between two players without a full navigation/remount), so the red-checked vitest tests are the only proof of truth 3/4 — do not attempt to reproduce that path here."
---

# Phase 103: Trading Card Filter Consolidation Verification Report

**Phase Goal:** `CardsPage`'s tab bar and `PlayerTradingCard`'s filter `Select` read their options,
order, and season-seeding from one shared definition, and switching between cached players' cards
re-seeds the filter to the new player's defaults.
**Verified:** 2026-09-23T04:10:16Z
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth (ROADMAP SC) | Status | Evidence |
|---|---|---|---|
| 1 | `CardsPage`'s tab bar and `PlayerTradingCard`'s `Select` both source their three-way filter options and season-seeding logic from one shared module; the three previously copy-pasted season-seeding blocks collapse to one | ✓ VERIFIED | `frontend/src/lib/statsFilterOptions.ts` exports `STATS_FILTER_OPTIONS`, `defaultTournamentSelection` (sole definition — `grep -rn "export function defaultTournamentSelection" frontend/src` returns exactly one line) and `useStatsFilterDefaults`. `CardsPage.tsx`, `StatsPage.tsx` and `PlayerTradingCard.tsx` each call the hook exactly once (verified by reading all three files) and carry no local `useState`/seed `useEffect`/guard ref of their own. `StatsPage.tsx` renders its tab bar via `STATS_FILTER_OPTIONS.map` (no more inline `tabs` array). |
| 2 | Filter order and default selection unchanged from shipped v5.2 (By Tournament first, active tournament preselected) — no user-visible regression (except the documented D-04 `/stats` change) | ? UNCERTAIN → routed to human verification | Automated evidence is strong but incomplete for this truth: `git diff e8171511..HEAD` (per 103-REVIEW.md) confirms the three consumers are behavior-preserving apart from documented D-04; `StatsPage.test.tsx`'s SC-2 tests (order, active-tournament preselection) pass; `CardsPage.test.tsx` is byte-unchanged (`git diff --numstat` prints nothing) and still green. But jsdom cannot observe real layout/styling equivalence, which is what "no user-visible regression" ultimately asserts — the plan's own Task 3 explicitly defers this to a real-browser human-check. See Human Verification below. |
| 3 | Switching from one player's card to a different player whose data is already cached re-seeds the filter dropdowns to the new player's defaults, not the prior player's | ✓ VERIFIED | `PlayerTradingCard.test.tsx` describe `'PlayerTradingCard cached player switch (WR-02, CARD-24)'`, Test A (`re-seeds the tournament selection...`) — both pass against current code (26/26 tests green in that file). Independently re-run by the verifier (see below). |
| 4 | Re-seeding on a cached player switch no longer depends on effect declaration order (seeding is keyed to the player/token context, D-103-05), proven by a test that fails on the pre-fix code and passes after (red-checked) | ✓ VERIFIED | Independently red-checked by the verifier (not just trusting the SUMMARY's claim): reconstructed the pre-fix `PlayerTradingCard.tsx` from commit `e8171511` (patching only the now-relocated `defaultTournamentSelection` import path, since `StatsPage.tsx`'s transitional re-export was deleted by Task 2 after the SUMMARY's original red-check), swapped it into the working tree, and re-ran the test file. Exactly Test A and Test B failed, with the exact assertion lines the SUMMARY quotes (`expected 'Tournament Select one or more…' to contain 'Winter Cup'` and `expected 'All Time' to be 'By Tournament'`), and all 24 other tests in the file stayed green. Restored the post-fix file (`git status --porcelain` clean before and after; `git stash list` empty throughout — no stash was used, a scratch copy in the session scratchpad was used instead). |

**Score:** 3/4 truths verified (1 routed to human verification — not a failure, jsdom cannot observe it)

### Prohibitions (must_haves.prohibitions, PLAN frontmatter)

| # | Prohibition | Status | Evidence |
|---|---|---|---|
| 1 | MUST NOT show a child's card seeded with another child's tournament or season selection | ✓ resolved (test-tier) | `PlayerTradingCard.test.tsx` Test A/B, both passing; independently red-checked above. |
| 2 | MUST NOT silently replace a tab the viewer explicitly chose within the same player context with a system default | ✓ resolved (test-tier) | `statsFilterOptions.test.ts` case (4) "CR-01: an explicit tab choice made while pending survives the fallback...", passing. |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `frontend/src/lib/statsFilterOptions.ts` | Single shared filter module: options, tab type, default-tournament rule, seeding hook | ✓ VERIFIED | Exports `STATS_FILTER_OPTIONS` (byte-identical array), `StatsFilterTab`, `defaultTournamentSelection`, `useStatsFilterDefaults`. Contains `UNSEEDED` sentinel and three keyed one-shot refs, no boolean guard refs. |
| `frontend/src/lib/statsFilterOptions.test.ts` | `renderHook` contract tests (8 cases) | ✓ VERIFIED | All 8 cases present exactly as named in the plan; all pass (`npx vitest run` confirms 8/8). |
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` | Uncontrolled card seeded by shared hook, `resetKey` from token+playerId | ✓ VERIFIED | `filterResetKey = \`${token ?? 'manager'}:${playerId}\``, passed to `useStatsFilterDefaults({ ..., enabled: !isControlled, resetKey: filterResetKey })`. No local seed effects, no `useEffect` import remaining. |
| `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` | Red-checked WR-02 cached player switch tests | ✓ VERIFIED | Present, passing, and independently red-checked by the verifier (truth 4 above). Diff against pre-phase commit is additions-only (145 insertions, 0 deletions). |
| `frontend/src/features/cards/CardsPage.tsx` | Filter state from shared hook, no local seeding | ✓ VERIFIED | Calls `useStatsFilterDefaults({ tournaments, seasons, tournamentsSuccess })`, no `resetKey`, no local seed effects. |
| `frontend/src/features/stats/StatsPage.tsx` | Filter state from shared hook, tab bar from `STATS_FILTER_OPTIONS` | ✓ VERIFIED | `STATS_FILTER_OPTIONS.map` renders the tab bar; hook call present; no `resetKey`; no local `defaultTournamentSelection`. |
| `frontend/src/features/stats/StatsPage.test.tsx` | STAT-15 tests (repointed import) + D-04/SC-2 rendered tests | ✓ VERIFIED | Imports `defaultTournamentSelection` from `@/lib/statsFilterOptions`; describe `'StatsPage filter defaults (D-04, SC-2)'` present with the 3 tests named in the plan, all passing. |

### Key Link Verification

| From | To | Via | Status |
|---|---|---|---|
| `PlayerTradingCard.tsx` | `lib/statsFilterOptions.ts` | `useStatsFilterDefaults({ ..., enabled: !isControlled, resetKey: filterResetKey })` | ✓ WIRED |
| `CardsPage.tsx` | `lib/statsFilterOptions.ts` | `useStatsFilterDefaults({ tournaments, seasons, tournamentsSuccess })`, no resetKey | ✓ WIRED |
| `StatsPage.tsx` | `lib/statsFilterOptions.ts` | `useStatsFilterDefaults(...)` + `STATS_FILTER_OPTIONS.map` tab bar | ✓ WIRED |
| `useStatsFilterDefaults` | `defaultTournamentSelection` (same module) | direct call in the tournament seed effect | ✓ WIRED |
| `PlayerDetailPage.tsx` | `PlayerTradingCard.tsx` | uncontrolled render, no `key` prop (confirmed at lines 211/252) — the only path a `:id` change updates the card in place, reaching the WR-02 fix | ✓ WIRED |

### Data-Flow Trace

| Artifact | Data Variable | Source | Produces Real Data | Status |
|---|---|---|---|---|
| `useStatsFilterDefaults` | `tab`/`selectedSeasons`/`selectedTournamentIds` | Real `useState`, seeded from caller-supplied `tournaments`/`seasons` (themselves from live `useQuery` in each consumer) | Yes | ✓ FLOWING |
| `StatsPage` tab bar | rendered buttons | `STATS_FILTER_OPTIONS.map` | Yes (static ordered array, single source) | ✓ FLOWING |
| `CardsPage`/`StatsPage` filter dropdowns | `sortedSeasons`/`tournaments` | Hook's `useMemo` over live query data | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Full targeted test file passes (post-fix) | `npm --prefix frontend run test -- src/features/player-detail/PlayerTradingCard.test.tsx` | 26/26 passed | ✓ PASS |
| Hook contract suite passes | `npx vitest run src/lib/statsFilterOptions.test.ts` (via full run) | 8/8 passed | ✓ PASS |
| StatsPage D-04/SC-2 tests pass | via full run of `StatsPage.test.tsx` | all pass | ✓ PASS |
| Red-check: pre-fix code fails exactly Test A and Test B | verifier reconstructed `e8171511` `PlayerTradingCard.tsx` (import path patched to survive the later re-export removal), swapped into working tree, ran test file | 2 failed (Test A, Test B) with the exact quoted assertions; 24 others green | ✓ PASS |
| Full frontend gate | `npm run lint`, `npx vitest run --no-file-parallelism`, `npm run build` | lint clean; 44 files/509 tests passed; build clean (2378 modules, no `error TS`) | ✓ PASS |
| No backend touched | `git log --oneline ad33526fc..HEAD -- backend/` | empty output | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| CARD-23 | 103-01-PLAN.md | `/cards` tab bar and card `Select` source options/order/season-seeding from one shared definition, no user-visible change | ? NEEDS HUMAN | Code-level consolidation fully verified (truth 1); the "no user-visible behaviour change" clause needs the SC-2 real-browser re-check (truth 2) before this can be called fully SATISFIED. |
| CARD-24 | 103-01-PLAN.md | Switching to a cached player re-seeds the filter to that player's defaults | ✓ SATISFIED | Truth 3/4, independently red-checked by the verifier. |

No orphaned requirements — REQUIREMENTS.md maps only CARD-23/CARD-24 to Phase 103, matching the plan's `requirements:` frontmatter exactly.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| `frontend/src/lib/queryKeys.ts` | 15 | Hand-written `type Tab = 'all-time' \| 'by-season' \| 'by-tournament'` duplicates the now-canonical `StatsFilterTab` from `lib/statsFilterOptions.ts`; this phase's diff updated the comment above it ("Real `StatsFilterTab` union from lib/statsFilterOptions.ts") without completing the import | ⚠️ Warning (carried from 103-REVIEW.md WR-01) | Not a runtime-drift risk today (TS structural typing means a future addition to `STATS_FILTER_OPTIONS` surfaces as a compile error at call sites, fail-loud not fail-silent, per 103-REVIEW.md's own analysis) — but it is exactly the class of duplication this phase's charter (D-01/D-100-06) exists to close out, left one import away from finished. Does not block ROADMAP SC-1, which is specifically about the season-seeding blocks (now genuinely collapsed to one), not this query-key-local type alias. Recorded here as a named residual, not a phase-blocking gap — per CLAUDE.md's one-gap-closure-round calibration, this is a candidate for a follow-up fix, not required before phase close. |
| `frontend/src/lib/statsFilterOptions.ts` | 80-86 | Render-phase reset branch doesn't gate on `enabled`, unlike the three `useEffect` blocks immediately below it | ℹ️ Info (carried from 103-REVIEW.md IN-01) | Traced but confirmed unreachable by any live caller today (`CardsPage`'s controlled card always remounts via `key={player.id}`; every uncontrolled instance always has `enabled: true`). No test exercises the unreachable combination — informational only. |

No debt markers (`TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER`) found in any of the 9 code files this plan modified.

## Human Verification Required

### 1. SC-2 real-browser re-check — filter order, default selection and styling unchanged from v5.2

**Test:** Log in as the manager. Restart the existing dev servers in place (they are usually this
session's own background shells on :8080/:5173 — do not start a second stack).

- **WHERE 1:** `http://localhost:5173/cards` at desktop width (1280px). Check the sticky filter bar.
- **WHERE 2:** `http://localhost:5173/stats` at desktop width (1280px). Check the tab row above the tables.
- **WHERE 3:** `http://localhost:5173/players/ID`, where ID is any player opened from
  `http://localhost:5173/roster`. The Card view is the default. Check the filter Select above the
  card. Repeat for one player with no tournament appearances if the roster has one.

**Expected:** On `/cards` and `/stats`, the tabs read By Tournament, By Season, All Time in that
order. By Tournament is active, and the tournament dropdown shows the active tournament (or the
first when none is flagged). On `/stats` the active tab looks exactly as before, with an underline
and medium weight, and the tables populate. Switching to By Season shows the newest season
preselected. On `/players/ID` the Select reads By Tournament with that player's active or first
played-in tournament. A player with no tournaments shows All Time.

**Why human:** SC-2 asks for a re-check with no user-visible regression, and jsdom cannot show that
the rendered pages look unchanged. The WR-02 cached-switch defect itself cannot be reached from the
live UI, because no link moves from one player to another without a full route change — the
red-checked vitest tests (truth 3/4 above, independently reproduced by this verifier) are its only
proof. Do not try to reproduce the cached-switch path here.

## Gaps Summary

No blocking gaps. All four ROADMAP success criteria have codebase evidence; three are fully
automated-verified (including an independent red-check the verifier performed itself, not just a
re-read of the SUMMARY's claim). The fourth (SC-2, "no user-visible regression") is architecturally
unverifiable by jsdom and was correctly deferred by the plan itself to an end-of-phase human
browser check — this is the sole reason the phase is not `passed`.

One pre-existing warning (WR-01, `queryKeys.ts`'s duplicate `Tab` type) and one info-level finding
(IN-01, an unreachable `enabled`-gating inconsistency) are carried forward from code review as
named residuals — neither blocks the phase goal or the requirements as declared.

---

_Verified: 2026-09-23T04:10:16Z_
_Verifier: Claude (gsd-verifier)_
