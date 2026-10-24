---
phase: 128-address-tech-debt-v6-0-review-residuals
verified: 2026-10-24T01:25:17Z
status: gaps_found
score: 27/29 must-haves verified
covered_files:
  - ".planning/phases/124-roster-rework/124-REVIEW-DISPOSITION.md"
  - ".planning/phases/126-residuals-paydown/126-REVIEW-DISPOSITION.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-01-PLAN.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-01-SUMMARY.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-02-PLAN.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-02-SUMMARY.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-03-PLAN.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-03-SUMMARY.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-04-PLAN.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-04-SUMMARY.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-CONTEXT.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-REVIEW-DISPOSITION.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-REVIEW-FIX.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-REVIEW.md"
  - "backend/src/main/java/com/futbold/player/PlayerService.java"
  - "backend/src/main/java/com/futbold/tournament/TournamentService.java"
  - "backend/src/test/java/com/futbold/player/PlayerControllerIT.java"
  - "frontend/src/features/import/useImportMutations.test.ts"
  - "frontend/src/features/import/useImportMutations.ts"
  - "frontend/src/features/match/useMatchMutations.test.ts"
  - "frontend/src/features/match/useMatchMutations.ts"
  - "frontend/src/features/match/useStatsMutations.test.ts"
  - "frontend/src/features/match/useStatsMutations.ts"
  - "frontend/src/features/player-detail/PlayerTradingCard.tsx"
  - "frontend/src/features/roster/PlayerRowActions.tsx"
  - "frontend/src/features/roster/PlayerTable.test.tsx"
  - "frontend/src/features/roster/PlayerTable.tsx"
  - "frontend/src/features/roster/RosterPage.test.tsx"
  - "frontend/src/features/roster/columns.tsx"
  - "frontend/src/features/tournament/TournamentForm.test.tsx"
  - "frontend/src/features/tournament/TournamentForm.tsx"
  - "frontend/src/features/tournament/TournamentTable.test.tsx"
  - "frontend/src/features/tournament/TournamentTable.tsx"
  - "frontend/src/features/tournament/useTournamentMutations.test.ts"
  - "frontend/src/features/tournament/useTournamentMutations.ts"
covered_digest: "v3:sha256:e60557b2a9db48925a7c88817105f45be221aec6e42fa0668529be58590463ae"
behavior_unverified: 0
overrides_applied: 0
gaps:
  - truth: "D-128-11 / phase goal: at the end, verification.status reads passed for all five of Phases 123-127, so /gsd-complete-milestone's readiness check needs no override closeout"
    status: failed
    reason: "The four reports were refreshed at 64b1b120..53af9029 (all read passed then), but Phase 128's own gap-closure round (128 WR-01, IN-01..05) then landed code in files those reports cover. D-128-11 requires the refresh to run after every code change in the phase; it ran before the last six code commits. verification.status at HEAD dc3b9795 reads stale for 123, 124, 126 and 127 (125 passed)."
    artifacts:
      - path: ".planning/phases/123-preferred-positions-removal/123-VERIFICATION.md"
        issue: "stale; moved_files: frontend/src/features/roster/PlayerTable.tsx, frontend/src/features/roster/columns.tsx (changed by ad967817, b3ea027a, d5c9e122)"
      - path: ".planning/phases/124-roster-rework/124-VERIFICATION.md"
        issue: "stale; moved_files: frontend/src/features/roster/PlayerTable.tsx, frontend/src/features/roster/columns.tsx"
      - path: ".planning/phases/126-residuals-paydown/126-VERIFICATION.md"
        issue: "stale; moved_files: frontend/src/features/tournament/TournamentTable.test.tsx (changed by 6903e25c)"
      - path: ".planning/phases/127-roster-actual-positions-by-last-season/127-VERIFICATION.md"
        issue: "stale; moved_files: frontend/src/features/roster/PlayerTable.tsx, frontend/src/features/roster/columns.tsx"
    missing:
      - "Re-run the stale-report refresh for 123, 124, 126 and 127 now that Phase 128's code is final (same operator-approved verifier-core procedure as 128-04: regression gate, threats_open read, gsd-verifier, verification.fingerprint, commit), with no further frontend/backend change after it"
      - "Confirm verification.status reads passed for all five of 123-127 and that ROADMAP.md, STATE.md and REQUIREMENTS.md are unchanged by the refresh"
      - "Cheap prose fixes in this phase's own docs, which now state facts that stopped being true: 128-VALIDATION.md ('no frontend/ or backend/ file changed after f97bf314') and 128-SECURITY.md T-128-07 ('verification.status reads passed for all five')"
human_verification:
  - test: "WHERE: http://localhost:5173/roster, logged in as the manager, Chrome DevTools device toolbar at 360x740, then responsive mode at exactly 768px wide. (1) At 360px look at each card's pill row (Edit, Deactivate or Reactivate, Get Link, divider, Delete) for an active and a deactivated player. (2) At 768px look at each desktop row's Actions cell where the pills wrap. (3) At 360px scroll sideways."
    expected: "Wherever a pill row wraps, the thin divider and the Delete pill sit on the same line, divider first; no line ends on a lone divider; the divider-to-Delete spacing looks as before; no horizontal scroll at 360px (ROST-20 holds)."
    why_human: "D-128-07 / 124 IN-04 is a wrapping behavior. jsdom has no layout engine (CLAUDE.md § UI Components); P3 proves the DOM grouping only."
---

# Phase 128: Address tech debt: v6.0 review residuals Verification Report

**Phase Goal:** v6.0 closes with a clean slate. The review findings and the stale verification reports that the v6.0 milestone audit carried as tech debt are fixed, or deferred with a written reason.
**Verified:** 2026-10-24T01:25:17Z (HEAD `dc3b9795`)
**Status:** gaps_found
**Re-verification:** No. This is the first verification.

## Goal Achievement

The goal has two halves. The **review findings** half is achieved. All eight audit findings (126 WR-01, 124 IN-01..05, 126 IN-02/03) are fixed in code, with commits recorded in both disposition files. Phase 128's own six findings are fixed too. The **stale verification reports** half is not achieved at HEAD. The four reports were regenerated and read `passed` at `53af9029`. Phase 128's gap-closure round then changed files they cover, so 123, 124, 126 and 127 read `stale` again. That is exactly the state the phase existed to remove, and `/gsd-complete-milestone` would need an override closeout.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| G1 | Goal: the audit's review findings (126 WR-01, 124 IN-01..05, 126 IN-02/03) are fixed or deferred with a reason | ✓ VERIFIED | All eight fixed in code (rows 1-21). `124-REVIEW-DISPOSITION.md` and `126-REVIEW-DISPOSITION.md` read `open: 0`. Every cited SHA resolves (`git cat-file -e`), and `git log --grep` finds each finding id in a fixing commit subject. |
| G2 | Goal: the stale v6.0 verification reports are fixed (all five of 123-127 read passed) | ✗ FAILED | At HEAD, `verification.status` reads 123 stale, 124 stale, 125 passed, 126 stale, 127 stale. moved_files: `PlayerTable.tsx`, `columns.tsx` (123/124/127) and `TournamentTable.test.tsx` (126). All were changed after the refresh by `b3ea027a`, `ad967817`, `d5c9e122` and `6903e25c`. |
| G3 | Phase 128's own review findings (128 WR-01, IN-01..05) are fixed, and `128-REVIEW-DISPOSITION.md` reads open: 0 | ✓ VERIFIED | Commits `68f0520b`, `9b10cec0`, `b3ea027a`, `ad967817`, `d5c9e122` and `6903e25c` are all ancestors of HEAD. 128 WR-01: `useUpdateSquad` and `useBulkReplaceEvents` invalidate `stats.match(matchId)`, and two spy cases pass. 128 IN-03: `buildColumns`'s `sorting` is required, and the only caller passes it. 128 IN-05: `startDateSortingFn` uses a `?? null` accessor, and a new test passes. 128 IN-01/02/04 are comments, read in the diff. The disposition reads `open: 0`. |
| 1 | 126 WR-01 / D-128-01: useDeleteMatch, useCreateMatch (unconditional) and useConfirmImport invalidate `tournaments.all` | ✓ VERIFIED | Read in the diff. Spy cases call `toHaveBeenCalledWith({queryKey: queryKeys.tournaments.all})` after `waitFor(isSuccess)` and pass. `TournamentPage` caches the list under `tournaments.all`, and `TournamentForm.tsx:56` reads `hasMatches` from the row picked out of it. |
| 2 | D-128-02: `players.all` is invalidated by useDeleteMatch, useUpdateMatch, useUpdateSquad, useConfirmImport, useSaveMatchStats, useResetStatToEvents and useUpdateTournament | ✓ VERIFIED | Read in the diff. Spy cases in four test files pass. Readers of `players.all`: RosterPage:22, SquadPicker:31, MatchDetailPage:142, CardsPage:13. |
| 3 | D-128-02 exclusions: useCreateMatch, useUpdateScore, useUpdateStatus and useBulkReplaceEvents get no `players.all` | ✓ VERIFIED | Grep of the hook bodies. useBulkReplaceEvents now gets `stats.match` (128 WR-01), not `players.all`, which stays consistent. |
| 4 | D-128-03: one spy-test block per hook file, red-checked | ✓ VERIFIED | The blocks exist in match, import, stats and tournament. Each assertion is a direct `toHaveBeenCalledWith` on the key after `waitFor(isSuccess)`, with no bare `act()`, so a test cannot pass without its call. The red-check runs are SUMMARY evidence; they were not reproduced, because reproducing them would mean editing the working tree. |
| 5 | Calibration rule 5: no guard over all mutations; one call per key through `queryKeys` | ✓ VERIFIED | No helper was added. `frontend/src/lib` and `frontend/src/api` are byte-identical to `9b0677e9`. |
| 6 | Frontend gate green | ✓ VERIFIED | My own run at HEAD: lint, then build (no `error TS`), then `vitest --no-file-parallelism`. Result: 53 files and 673 tests passed, FRONTEND_GATE_OK. |
| 7 | 124 IN-01 / D-128-04: Last appeared and Joined use the exported `nullsLastSortingFn`, which returns 0 for a missing pair, and no `sortUndefined` remains | ✓ VERIFIED | `columns.tsx`. S6 unit-tests the 0 return and both directions. |
| 8 | D-128-04 / 124 D-05: a missing value sorts last within its group in both directions (sign pre-flipped by `desc`) | ✓ VERIFIED | S3, S4 and S5 pass. The accessors map a missing value to `null`, a recorded deviation that keeps TanStack's default `sortUndefined` from running first. |
| 9 | D-128-04: missing rows order by jersey ascending in both directions through a hidden `jerseyTiebreak` that is pinned only while an activity column is sorted | ✓ VERIFIED | `withPinnedKeys` and `JERSEY_TIEBREAK_SORT` in `PlayerTable.tsx`. S3/S4 assert `['Dana Kim','Ivy Chen']`. S5 covers both directions. |
| 10 | D-128-04: the header click cycle is unchanged (the third click clears the sort) | ✓ VERIFIED | `handleSortingChange` strips the tiebreak before calling TanStack's updater. S5's third click passes, and the ROST-11 tests are unedited and green. |
| 11 | 124 IN-04 / D-128-07: divider and Delete sit in one `inline-flex items-center` group, and P3 finds both the divider and the group | ✓ VERIFIED (structure) | `PlayerRowActions.tsx` diff. P3 asserts `previousElementSibling` and the parent's classes. |
| 12 | D-128-07: no wrapped pill row ends on a lone divider in a real browser at 360px/768px | ? UNCERTAIN (human) | jsdom cannot show wrapping. See Human Verification. |
| 13 | 124 IN-05 / D-128-08: the destructive tests click every Deactivate/Delete button (two each) and assert one confirm per button plus one request per button | ✓ VERIFIED | `RosterPage.test.tsx:141-180`. `toHaveLength(2)`, loops, `toHaveBeenCalledTimes(buttons.length)` and an exact-message check per call. |
| 14 | D-128-13: no UI-SPEC; the only visual change is the grouping | ✓ VERIFIED | No UI-SPEC file. The only markup change is the wrapper span. |
| 15 | 124 IN-02 / D-128-05: create uses `NO_ACTIVITY`; the other single-player paths keep `loadActivity()` | ✓ VERIFIED | `PlayerService.java:55,140`. `loadActivity()` is called at :33, :40, :67, :77, :84 and :120. |
| 16 | D-128-05: POST returns null/null/[], and the duplicate jersey still returns 409 | ✓ VERIFIED | My own run: `mvn -B verify -Dit.test=PlayerControllerIT,TournamentControllerIT` gave PlayerControllerIT 17/0/0 and TournamentControllerIT 32/0/0, BUILD SUCCESS. The assertion `lastSeasonPositionMinutes()).isNotNull().isEmpty()` is at :212. |
| 17 | 124 IN-03 / D-128-06: seeds use `insertTournament`/`insertMatch` with `RETURNING id`, and no literal id is left | ✓ VERIFIED | Grep for `INSERT INTO (tournaments\|matches) (id` returns 0. Both seed blocks use the captured `t*`/`m*` ids. |
| 18 | D-128-06: full `mvn -B verify` green | ✓ VERIFIED | 201 unit tests plus the two affected ITs re-run green at HEAD. The full nine-IT verify at `f97bf314` is SUMMARY evidence, and `git diff f97bf314 HEAD -- backend` is empty. |
| 19 | 126 IN-02 / D-128-09: comment only; the comparator line is byte-identical | ✓ VERIFIED | The diff against `9b0677e9` has 0 non-comment lines. `PlayerTradingCard.tsx:235` is unchanged. |
| 20 | 126 IN-03 / D-128-10: the lock note and `SQUAD_SIZE_FIXED_MESSAGE` are byte-identical with a period, keep-in-sync comments are on both ends, and LOCK_NOTE is updated | ✓ VERIFIED | The exact sentence appears once each in TournamentForm.tsx, TournamentService.java, TournamentForm.test.tsx (LOCK_NOTE) and TournamentControllerIT.java. |
| 21 | Frontend gate and `mvn -B test` green after the string changes | ✓ VERIFIED | Rows 6 and 16. |
| 22 | D-128-11: Plan 04 ran after Plans 01-03 landed, with both gates green | ✓ VERIFIED | REFRESH_BASE `f97bf314` follows `e3a258b0`. The gap round that came later is what broke G2 (see Gaps). |
| 23 | Dispositions read fixed with commits for all eight; the YAML agrees; open: 0 | ✓ VERIFIED | The table above G1's evidence. 124 shows 6× `\| fixed \|`, 126 shows 5×. No `disposition: open` in either. |
| 24 | Stale phases refreshed "through the route the tool names" (`/gsd-execute-phase NNN`) | ✓ VERIFIED (outcome; literal route deviated, operator-recorded) | The regression gate, threats_open read, gsd-verifier and `verification.fingerprint` ran for 123/124/126/127 (`64b1b120`, `d5e065c4`, `2f7c222d`, `53af9029`). state.begin-phase, the hook re-dispatches and phase.complete were skipped. This is recorded as an operator decision in 128-04-SUMMARY § Deviations. The digests are tool-computed: at HEAD the status query names only the post-refresh files as moved. See the suggested override below. |
| 25 | All five of 123-127 read passed at the end | ✗ FAILED | Same evidence as G2. |
| 26 | No regenerated report lists REQUIREMENTS/ROADMAP/STATE in `covered_files`; no hand-written digest | ✓ VERIFIED | The covered_files grep gives 0 hits for all five. All digests are `v3:sha256:`. |
| 27 | The refresh leaves ROADMAP/STATE/REQUIREMENTS unchanged; 123-127 `[x]`, 128 `[ ]` | ✓ VERIFIED | `git diff --quiet f97bf314 53af9029 -- ROADMAP STATE REQUIREMENTS` exits 0, and that range touches only the four reports. ROADMAP shows 5× `[x]` and 1× `[ ]`. Later ROADMAP/STATE edits are plan-completion bookkeeping. |
| 28 | D-128-12: a regression found by a refresh is recorded; otherwise a named residual | ✓ VERIFIED | 128-04-SUMMARY records "no regression found". No refreshed report read gaps_found or human_needed. |

**Score:** 27/29 truths verified (G1-G3 and rows 1-28 make 31 rows; G2 and row 25 are the same failure, and G1 restates rows 1-21, so they are counted once each: 29 distinct truths). 1 failed, 1 uncertain (human), 0 present-but-behavior-unverified.

**Suggested override for row 24 (not applied; only the operator can accept it).** The deviation looks intentional and is recorded. To make it formal, add this to the frontmatter:

```yaml
overrides:
  - must_have: "D-128-11: every phase that read stale was refreshed through the route the tool names, /gsd-execute-phase NNN"
    reason: "Verifier-core refresh (regression gate, threats_open read, gsd-verifier, verification.fingerprint) avoids state.begin-phase rewinding STATE.md and fresh code reviews over closed phases (calibration rules 2 and 5); recorded in 128-04-SUMMARY § Deviations"
    accepted_by: "{operator}"
    accepted_at: "{ISO timestamp}"
```

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `useMatchMutations.ts` | tournaments.all on create/delete; players.all on delete/update/squad | ✓ VERIFIED | `verify.artifacts` 7/7 for Plan 01 |
| `useImportMutations.ts`, `useStatsMutations.ts`, `useTournamentMutations.ts` | new invalidations | ✓ VERIFIED | |
| 3 new spy-test files + extended match test | spy blocks | ✓ VERIFIED | all pass in the gate |
| `columns.tsx`, `PlayerTable.tsx`, `PlayerRowActions.tsx`, `PlayerTable.test.tsx`, `RosterPage.test.tsx` | comparator, tiebreak, grouping, tests | ✓ VERIFIED | `verify.artifacts` 5/5 for Plan 02 |
| `PlayerService.java`, `PlayerControllerIT.java`, `TournamentService.java`, `TournamentForm.tsx`, `PlayerTradingCard.tsx` | NO_ACTIVITY, RETURNING-id seeds, comments, lock note | ✓ VERIFIED | `verify.artifacts` 5/5 for Plan 03 |
| `124-REVIEW-DISPOSITION.md`, `126-REVIEW-DISPOSITION.md`, `124-VERIFICATION.md` | open: 0; regenerated report | ✓ VERIFIED (exists) / ✗ the report reads stale now | `verify.artifacts` 3/3 for Plan 04. The artifact check is existence plus pattern only. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| useMatchMutations.ts | TournamentForm.tsx | `tournaments.all` → TournamentPage list → `hasMatches` → `squadSizeLocked` | WIRED | `TournamentPage.tsx:42` query key; `:63` sets editingTournament from that list |
| useStatsMutations.ts | RosterPage.tsx | `players.all` → GET /api/players activity fields | WIRED | `RosterPage.tsx:22` |
| PlayerTable.tsx | columns.tsx | `buildColumns(..., sorting)` | WIRED | the only caller, `PlayerTable.tsx:74` |
| PlayerRowActions.tsx | PlayerTable.tsx | the same component in the desktop cell and the card | WIRED | |
| TournamentForm.tsx | TournamentService.java | byte-identical sentence | WIRED | |
| PlayerService.java | PlayerControllerIT.java | NO_ACTIVITY pinned on the POST response | WIRED | |
| 124-REVIEW-DISPOSITION.md | fixing commits | SHAs in the Source cells | WIRED | every SHA resolves |
| `/gsd-execute-phase NNN` (pseudo-path) | NNN-VERIFICATION.md | the stale route | N/A | the tool rejects a non-file "from". The route was replaced by the verifier-core procedure (row 24). |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| TournamentForm `squadSizeLocked` | `editingTournament.hasMatches` | `tournamentsApi.getAll()` under `tournaments.all`, now refetched after match create/delete/import | Yes | ✓ FLOWING |
| Roster Last appeared / Joined / Actual Positions | `players.all` rows | `PlayerService.loadActivity()` (three repository aggregates) | Yes | ✓ FLOWING |
| POST /api/players activity fields | `NO_ACTIVITY` | constant empty maps, correct by construction for a new player | Yes (empty by definition) | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Frontend gate | `npm run lint && npm run build && npm run test -- --no-file-parallelism` | 53 files, 673 tests passed, FRONTEND_GATE_OK | ✓ PASS |
| Backend unit + affected ITs | `mvn -B -f backend/pom.xml verify -Dit.test=PlayerControllerIT,TournamentControllerIT` | Surefire 201/0/0; Failsafe 49/0/0; BUILD SUCCESS | ✓ PASS |
| Stale reports refreshed | `verification.status` for 123-127 | stale, stale, passed, stale, stale | ✗ FAIL |
| covered_files hygiene | front-matter grep for REQUIREMENTS/ROADMAP/STATE | 0 hits | ✓ PASS |

### Probe Execution

Not applicable. No probe is declared in the phase, and this is not a migration or tooling phase.

### Requirements Coverage

All four plans declare `requirements: []`. REQUIREMENTS.md maps no ID to Phase 128 (grep: none), so no requirement is orphaned. REQUIREMENTS.md is byte-identical across the refresh. The phase is tracked by finding ids and D-128-01..13, as follows:

| Decision | Status | Evidence |
|----------|--------|----------|
| D-128-01..03 | ✓ SATISFIED | rows 1-6 |
| D-128-04, 07 (structure), 08, 13 | ✓ SATISFIED | rows 7-11, 13-14 |
| D-128-07 (browser) | ? NEEDS HUMAN | row 12 |
| D-128-05, 06, 09, 10 | ✓ SATISFIED | rows 15-21 |
| D-128-11 | ✗ BLOCKED | rows G2 / 25 |
| D-128-12 | ✓ SATISFIED | row 28 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| 21 changed source/test files | - | TBD/FIXME/XXX/TODO/HACK | none found | - |
| `128-VALIDATION.md` | Notes | "no `frontend/` or `backend/` file changed after [f97bf314]" is no longer true (six code commits came after it) | ⚠️ Warning | prose is wrong now; cheap prose fix |
| `128-SECURITY.md` | T-128-07 | "`verification.status` reads passed for all five" is no longer true at HEAD | ⚠️ Warning | the closed threat's evidence is stale; cheap prose fix |
| `columns.tsx` | `buildColumns` signature | required `sorting` after a defaulted `actualRoleByPlayerId` makes the default reachable only by passing `undefined` | ℹ️ Info | harmless; the single caller passes all four |

### Human Verification Required

### 1. Divider and Delete wrap together (D-128-07, 124 IN-04)

**Test:** WHERE: `http://localhost:5173/roster`, logged in as the manager, in the Chrome DevTools device toolbar at 360x740, then in responsive mode at exactly 768px wide. (1) At 360px, check each card's pill row for an active and a deactivated player. (2) At 768px, check each desktop row's Actions cell where the pills wrap. (3) At 360px, scroll sideways.
**Expected:** Wherever a row wraps, the divider and Delete stay on the same line, divider first. No line ends on a lone divider, the spacing looks as before, and there is no horizontal scroll at 360px.
**Why human:** jsdom has no layout engine. P3 proves the DOM grouping, not where the row breaks.

### Gaps Summary

There is one root cause. **The D-128-11 refresh ran before Phase 128's last code landed.** Plan 04 refreshed 123/124/126/127 at `64b1b120..53af9029`, and all five read `passed` then. Next came the phase's code review and its approved gap-closure round, which changed `columns.tsx`, `PlayerTable.tsx`, `TournamentTable.tsx` and `TournamentTable.test.tsx`. Those files sit in the covered_files of four reports. Most of the changes are comments, plus one signature change and one new comparator with its test. Under CLAUDE.md § Verification fingerprints, a changed source file means the staleness is real: re-verify, never recompute.

This is not a code regression. All the fixes are correct and every gate is green. It is a paperwork step done in the wrong order. The fix is mechanical: repeat 128-04 Task 2/3's verifier-core refresh for 123, 124, 126 and 127 against the final code, confirm all five read `passed`, and make no further `frontend/` or `backend/` change afterwards. It adds no test or guard, so it is not a second findings round under calibration rule 2. Still, the operator should confirm it before it runs. While doing it, correct the two prose lines in 128-VALIDATION.md and 128-SECURITY.md. No later phase in v6.0 can absorb this; Phase 128 is the milestone's last.

---

_Verified: 2026-10-24T01:25:17Z_
_Verifier: Claude (gsd-verifier)_
