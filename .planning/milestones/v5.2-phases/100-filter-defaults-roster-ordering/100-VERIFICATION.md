---
phase: 100-filter-defaults-roster-ordering
verified: 2026-09-22T18:24:33Z
status: passed
score: 5/5 must-haves verified
covered_files: [".planning/REQUIREMENTS.md", ".planning/ROADMAP.md", ".planning/phases/100-filter-defaults-roster-ordering/100-01-PLAN.md", ".planning/phases/100-filter-defaults-roster-ordering/100-01-SUMMARY.md", ".planning/phases/100-filter-defaults-roster-ordering/100-02-PLAN.md", ".planning/phases/100-filter-defaults-roster-ordering/100-02-SUMMARY.md", ".planning/phases/100-filter-defaults-roster-ordering/100-03-PLAN.md", ".planning/phases/100-filter-defaults-roster-ordering/100-03-SUMMARY.md", ".planning/phases/100-filter-defaults-roster-ordering/100-UAT.md", "frontend/src/features/cards/CardsPage.test.tsx", "frontend/src/features/cards/CardsPage.tsx", "frontend/src/features/player-detail/PlayerTradingCard.test.tsx", "frontend/src/features/player-detail/PlayerTradingCard.tsx", "frontend/src/features/roster/PlayerTable.test.tsx", "frontend/src/features/roster/PlayerTable.tsx", "frontend/src/features/roster/columns.tsx", "frontend/src/lib/statsFilterOptions.ts"]
covered_digest: "v1:sha256:6d3d78a0fe372852bd3b54e620a99e328945303edc205ee2f54d23ecab324513"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 5/5
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 100: Filter Defaults & Roster Ordering Verification Report

**Phase Goal:** The cards filter controls and roster sort order behave correctly by default and in
every reachable state, for both auth modes and both breakpoints.
**Verified:** 2026-09-22T18:24:33Z
**Status:** passed
**Re-verification:** Yes — triggered by `verification.status` reporting `stale` against the
2026-09-20 report, for two distinct reasons: (1) benign churn to `.planning/REQUIREMENTS.md` and
`.planning/ROADMAP.md` from Phase 101 commits (no Phase 100 behavior changed), and (2) substantive —
commit `0b404a4b` ("fix(cards): keep an explicit tab choice over the empty-tournament fallback",
2026-09-21) landed after the prior verification and changed three covered source files
(`CardsPage.tsx`, `PlayerTradingCard.tsx`, `PlayerTradingCard.test.tsx`). This report independently
re-verifies all five ROADMAP success criteria against the current, post-`0b404a4b` code — it does
not carry forward the prior report's evidence for the changed files without re-checking it.

## What changed since the prior verification (commit `0b404a4b`)

CR-01 / WR-01 close a gap the prior verification's "Additional Must-Haves" row ("fall back to All
Time on an empty resolved list") did not consider: the D-100-05 empty-tournament-list fallback
previously fired `setTab('all-time')` unconditionally whenever the tournaments query resolved
empty — with no check of which tab the user was already on. Because the filter Select/tab bar is
interactive from first paint (well before the tournaments query resolves), a user who picked "By
Season" during that loading window in `PlayerTradingCard` was silently reverted back to "By
Tournament" → "All Time", and the underlying stats query switched slices under them. The fix guards
the fallback on `tab === 'by-tournament'` (the one-shot ref is still consumed either way, so a later
deliberate switch back to By Tournament is not bounced). `CardsPage.tsx` carried the identical
missing guard and was fixed for consistency (currently unreachable there only because the combined
`isLoading` gate keeps the tab bar out of the DOM until the tournaments query settles — verified by
direct read of `CardsPage.tsx:41` and the render gate at the `isLoading` early return).

This verification independently re-derived that this fix is real and non-vacuous rather than
trusting the commit message: see "Independent red-check" below.

## Goal Achievement

### Observable Truths (ROADMAP Success Criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `/cards` filter tabs read By Tournament, By Season, All Time left-to-right; page opens on By Tournament with a tournament preselected | ✓ VERIFIED | `CardsPage.tsx:16` (`useState<Tab>('by-tournament')`), tab bar at `:109` maps `STATS_FILTER_OPTIONS` (`frontend/src/lib/statsFilterOptions.ts`, order: by-tournament, by-season, all-time), unchanged by `0b404a4b`. `CardsPage.test.tsx` DOM-order and default-tab tests pass (10/10 file). Human check 1 (100-UAT.md) confirmed live. |
| 2 | Trading card's own Select offers the same order/default, confirmed under both a token URL and a manager session | ✓ VERIFIED | `PlayerTradingCard.tsx:54` (`useState<Tab>('by-tournament')`), `STATS_FILTER_OPTIONS` mapped into `SelectItem`s, unchanged by `0b404a4b`. `PlayerTradingCard.test.tsx` order/default tests (manager and token) pass (24/24 file, includes the 2 new CR-01 tests). Human checks 2 and 3 (`100-UAT.md`, `100-03-SUMMARY.md` "Orchestrator + Operator Verification" §Check status rows 2–3) confirmed in a real browser and a private (no-session) window — this evidence predates `0b404a4b` but is unaffected by it (order/default logic, not the empty-fallback guard). |
| 3 | `/roster` ≥768px: clicking any sortable header keeps every deactivated player below every active player, clicked column's ordering applied within each group | ✓ VERIFIED | `PlayerTable.tsx:60` composed sorting held in `useState<SortingState>` (stable identity — the `5c6ae5b8` freeze fix, untouched by `0b404a4b`; confirmed by `git log` showing no commits to `PlayerTable.tsx`/`columns.tsx` after `5c6ae5b8`). 25 `PlayerTable.test.tsx` tests (including the 3 re-render regression tests) pass. Human check 6/desktop (`100-03-SUMMARY.md`) confirmed 7 sort states. |
| 4 | `/roster` below 768px: same grouping holds, verified in a real browser (jsdom cannot observe it) | ✓ VERIFIED (human confirmation) | `100-UAT.md` test 10 ("Deactivated roster grouping below 768px (card stack)") — result: pass, `reason_human: human_judgment`, confirmed by the operator post-freeze-fix. `100-03-SUMMARY.md` §"The below-768px half needed the operator" documents the orchestrator's own tooling limitation (`resize_window` reported success while `window.innerWidth` stayed 1221) and the operator's real-browser confirmation of #6/#50 staying grouped under ascending/descending jersey sort. Not independently re-observed by this pass — jsdom cannot; this is cited, falsifiable evidence, not a bare claim. |
| 5 | `cd frontend && npm run lint && npm run test && npm run build` all pass | ✓ VERIFIED | Independently re-run by this verification against current HEAD: `npm run lint` exit 0, no output; `npx vitest run --no-file-parallelism` → 43 files / 480 tests passed; `npm run build` → `tsc -b && vite build` exit 0, no `error TS` (one pre-existing, unrelated chunk-size advisory only). Matches the orchestrator's own pre-spawn run cited in the task brief. |

**Score:** 5/5 truths verified (0 present-but-behavior-unverified)

### Independent red-check of the `0b404a4b` fix (not taken on the commit message's word)

To confirm the CR-01 guard is load-bearing and the new test is not vacuous, this verification
temporarily reverted the `tab === 'by-tournament'` guard in `PlayerTradingCard.tsx` (restoring the
unconditional `setTab('all-time')`) and re-ran the CR-01 describe block:

- `control: still falls back to All Time when the user has not touched the tab` → **still passes**
  (fallback behavior for the untouched-tab case is unaffected by the guard).
- `keeps an explicit By Season choice made while the tournaments query was still pending` →
  **fails**: `AssertionError: expected 'All Time' to be 'By Season'` — exactly the pre-fix defect
  described in the commit message.

The file was then restored from the pre-edit copy and `git diff` confirmed a clean tree (byte-
identical to HEAD). This proves the guard is real, the new test exercises it, and the test is not a
vacuous pass — the same discipline the commit's own message documents having applied.

### Additional Must-Haves (from PLAN frontmatter, beyond the 5 roadmap criteria)

| Must-have | Status | Evidence |
|---|---|---|
| Both card surfaces preselect active-flagged tournament (else newest), and fall back to All Time on an empty resolved list **without discarding an explicit user choice** | ✓ VERIFIED | `defaultTournamentSelection` reused at both call sites, unchanged. The empty-list fallback (`CardsPage.tsx:69-79`, `PlayerTradingCard.tsx:191-212`) now guards on `tab === 'by-tournament'` in both files (`0b404a4b`), verified present by direct read and by the red-check above. Tests: original D-100-03/D-100-05 pair plus the new CR-01 control/override pair (`PlayerTradingCard.test.tsx`). Human checks 4, 5 (`100-03-SUMMARY.md`) confirmed the dev-DB branches pre-`0b404a4b`; the explicit-choice-preservation half is covered by the new automated tests only (real-browser re-confirmation not required — this is pure state-machine logic already exercised end-to-end by RTL against the real component). |
| One shared module is the single source of filter-option order; `StatsPage.tsx` (the oracle) is provably unmodified | ✓ VERIFIED | `frontend/src/lib/statsFilterOptions.ts` exports `STATS_FILTER_OPTIONS`; both `CardsPage.tsx` and `PlayerTradingCard.tsx` import it — untouched by `0b404a4b` (diff only touches the fallback effect body and its dependency array in both files). |
| Grouping mechanism adds no visible column/header/sort-indicator; deactivated-row styling unchanged | ✓ VERIFIED | `columnVisibility: { active: false }` in `PlayerTable.tsx`, untouched since `5c6ae5b8`. Not in scope of `0b404a4b`. |
| REQUIREMENTS.md / ROADMAP.md amended in-phase (D-100-10) to the shipped order/default, without corrupting parsed table structure | ✓ VERIFIED | `.planning/REQUIREMENTS.md` traceability header is exactly `| Requirement | Phase | Status |`; CARD-21, CARD-22, ROST-11 rows all `Complete`. `.planning/ROADMAP.md` line 55 shows Phase 100 `[x]` complete, progress table row `3/3 · Complete · 2026-09-20`. Both files' churn since the prior verification (Phase 101 commits) is unrelated table content, not a structural break — table schemas still parse (confirmed by `gsd_run query verification.fingerprint` succeeding and by direct grep of both headers). |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/lib/statsFilterOptions.ts` | `STATS_FILTER_OPTIONS`, single ordered 3-entry list | ✓ VERIFIED | Unchanged since prior verification. |
| `frontend/src/features/cards/CardsPage.tsx` | Tab bar driven by `STATS_FILTER_OPTIONS`, by-tournament default, explicit-choice-preserving fallback | ✓ VERIFIED | Confirmed by direct read of post-`0b404a4b` source; wired end-to-end. |
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` | Select driven by `STATS_FILTER_OPTIONS`, by-tournament default, explicit-choice-preserving fallback | ✓ VERIFIED | Confirmed by direct read of post-`0b404a4b` source; wired end-to-end; red-checked (see above). |
| `frontend/src/features/roster/columns.tsx` | Hidden `active` column carrying grouping comparator | ✓ VERIFIED | Unchanged since `5c6ae5b8`. |
| `frontend/src/features/roster/PlayerTable.tsx` | Composed sorting state, `columnVisibility` | ✓ VERIFIED | Unchanged since `5c6ae5b8` — composed sorting still in `useState` (stable identity). |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `CardsPage.tsx` | `frontend/src/lib/statsFilterOptions.ts` | import + map into tab bar | ✓ WIRED | Unchanged. |
| `PlayerTradingCard.tsx` | `frontend/src/lib/statsFilterOptions.ts` | import + map into `SelectItem`s | ✓ WIRED | Unchanged. |
| `CardsPage.tsx` / `PlayerTradingCard.tsx` | `StatsPage.tsx`'s `defaultTournamentSelection` | cross-feature import, read-only | ✓ WIRED | Unchanged; both files still import and call it. |
| `PlayerTable.tsx` | `columns.tsx`'s hidden `active` column | leading sorting-state entry resolves to its `sortingFn` | ✓ WIRED | Unchanged since `5c6ae5b8`. |
| `PlayerTable.tsx` | `brand-table.tsx` | `BrandTable` renders `table.getRowModel().rows`, same array the `md:hidden` stack maps | ✓ WIRED | Unchanged. |

### Behavioral Spot-Checks (independently re-run by this verification, current HEAD)

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Targeted test files pass | `npx vitest run CardsPage.test.tsx PlayerTradingCard.test.tsx PlayerTable.test.tsx --no-file-parallelism` | 3 files / 59 tests passed | ✓ PASS |
| CR-01 guard is real (red-check) | temporarily remove `tab === 'by-tournament'` guard, re-run CR-01 describe block | control passes, override test fails as documented | ✓ PASS |
| Guard restored, tree clean | `git diff --stat` after restore | no output | ✓ PASS |
| Frontend lint | `npm run lint` | exit 0, no errors | ✓ PASS |
| Full frontend unit suite | `npx vitest run --no-file-parallelism` | 43 files / 480 tests passed | ✓ PASS |
| Frontend build/type-check | `npm run build` | `tsc -b && vite build` exit 0, no `error TS` | ✓ PASS |
| Working tree clean | `git status --porcelain` | no output | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| CARD-21 | 100-01, 100-03 | `/cards` tab order + By Tournament default + preselection | ✓ SATISFIED | Truth 1, unaffected by `0b404a4b`. `.planning/REQUIREMENTS.md` row: `Complete`. |
| CARD-22 | 100-01, 100-03 | Trading card Select order + default under both auth modes | ✓ SATISFIED | Truth 2, unaffected by `0b404a4b`. Row: `Complete`. |
| ROST-11 | 100-02, 100-03 | Deactivated players sort below active under every sort state, both renderers | ✓ SATISFIED | Truths 3–4, unaffected by `0b404a4b`. Row: `Complete`. |

No orphaned requirements — `.planning/REQUIREMENTS.md`'s Phase 100 mapping (CARD-21, CARD-22,
ROST-11) matches all three PLAN frontmatter `requirements:` fields exactly (100-01: CARD-21,
CARD-22; 100-02: ROST-11; 100-03: all three). TEST-22 and DOC-17 are correctly scoped to Phase 101,
outside this phase's boundary.

### Anti-Patterns Found

None blocking. Re-scanned all three files touched by `0b404a4b`
(`CardsPage.tsx`, `PlayerTradingCard.tsx`, `PlayerTradingCard.test.tsx`) for TBD/FIXME/XXX/TODO/
HACK/PLACEHOLDER — none found. No stub patterns in the changed surface.

Two incidental, pre-existing, out-of-scope findings, already tracked and not gaps against CARD-21/
CARD-22/ROST-11:
- `WR-02` (`PlayerTradingCard.tsx`, guard-reset effect declared after the seed effects it resets) —
  deliberately dormant/unfixed, filed as its own todo
  (`.planning/todos/pending/2026-09-21-tradingcard-guard-reset-effect-order-wr-02.md`). Confirmed
  dormant today: no live navigation reaches the trigger condition (player→player without an
  intervening unmount). Not a Phase 100 must-have.
- `CARD-F1` (duplicated filter-option/seeding scaffolding across `CardsPage`/`PlayerTradingCard`/
  `StatsPage`) — deferred, tracked in `.planning/REQUIREMENTS.md` line 33, out of v5.2 scope.

Per this project's solo-developer calibration rules (CLAUDE.md), neither is proposed as new
hardening work here — both are already named, filed residuals.

### Human Verification Required

None outstanding. ROADMAP criterion 2's token/manager-mode split and criterion 4's below-768px
grouping require real-browser observation that jsdom cannot provide; both were already confirmed by
the human operator (100-UAT.md tests 2/10/13, `100-03-SUMMARY.md`'s "Orchestrator + Operator
Verification" section) prior to this pass, and that evidence is unaffected by the `0b404a4b` fix
(which touches only the empty-tournament-fallback-vs-explicit-choice interaction, not tab order,
default, or breakpoint rendering). No new human verification is triggered by this re-run.

### Gaps Summary

None. All 5 ROADMAP success criteria and all PLAN-frontmatter must-haves hold against the current
HEAD, independently re-checked rather than carried forward from the prior report:

- The benign staleness cause (Phase 101 churn to `.planning/REQUIREMENTS.md`/`.planning/ROADMAP.md`)
  is confirmed cosmetic — Phase 100's own rows/lines are unaffected and still parse correctly.
- The substantive staleness cause (`0b404a4b`) is a genuine bug fix that closes a real gap in "every
  reachable state" for the cards filter (a user picking By Season during the tournaments-loading
  window was previously silently reverted). This verification confirmed the fix is present, wired,
  covered by a non-vacuous test (independently red-checked), and does not regress any of the other
  four success criteria or the mandatory frontend gate.
- ROST-11's underlying fix (`5c6ae5b8`) is untouched by the commits since the prior verification.
- The mandatory frontend gate was independently re-run against current HEAD and passed in full
  (480/480 tests, 0 lint errors, 0 TS errors), matching the orchestrator's own pre-spawn run.

**Re-verification note for the orchestrator:** no phase-completion or STATE.md action is needed —
`.planning/ROADMAP.md` already shows Phase 100 `[x]` complete and `.planning/REQUIREMENTS.md` rows
already read `Complete`. This re-run confirms that state is still accurate after the post-verification
commit, not that it needs re-applying.

---

_Verified: 2026-09-22T18:24:33Z_
_Verifier: Claude (gsd-verifier)_
