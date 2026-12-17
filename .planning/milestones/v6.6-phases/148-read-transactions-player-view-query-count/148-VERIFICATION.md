---
phase: 148-read-transactions-player-view-query-count
verified: 2026-12-14T20:55:00Z
status: passed
score: 14/14 must-haves verified
covered_files:
  - .planning/milestones/v6.6-phases/148-read-transactions-player-view-query-count/148-01-PLAN.md
  - .planning/milestones/v6.6-phases/148-read-transactions-player-view-query-count/148-01-SUMMARY.md
  - .planning/milestones/v6.6-phases/148-read-transactions-player-view-query-count/148-02-PLAN.md
  - .planning/milestones/v6.6-phases/148-read-transactions-player-view-query-count/148-02-SUMMARY.md
  - .planning/milestones/v6.6-phases/148-read-transactions-player-view-query-count/148-03-PLAN.md
  - .planning/milestones/v6.6-phases/148-read-transactions-player-view-query-count/148-03-SUMMARY.md
  - .planning/milestones/v6.6-phases/148-read-transactions-player-view-query-count/148-CONTEXT.md
  - .planning/milestones/v6.6-phases/148-read-transactions-player-view-query-count/148-REVIEW-DISPOSITION.md
  - backend/src/main/java/com/futbold/csvimport/ImportLogController.java
  - backend/src/main/java/com/futbold/csvimport/ImportLogService.java
  - backend/src/main/java/com/futbold/match/MatchEventRepository.java
  - backend/src/main/java/com/futbold/playerview/PlayerViewService.java
  - backend/src/main/java/com/futbold/stats/StatsService.java
  - backend/src/test/java/com/futbold/csvimport/ImportLogServiceTest.java
  - backend/src/test/java/com/futbold/match/MatchControllerIT.java
  - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java
  - backend/src/test/java/com/futbold/playerview/PlayerViewServiceTest.java
  - backend/src/test/java/com/futbold/stats/AggregateStatsControllerIT.java
covered_digest: "v4:sha256:c848a96b12dedff307bea0a8b4f694638c0de1e70c3d4b9c29ac8cd226edbd8c"
covered_files_note: "Paths repointed to .planning/milestones/v6.6-phases/ after the v6.6 archive move and re-fingerprinted; every covered file is byte-identical to its state at the commit that wrote the previous digest."
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "WHERE: http://localhost:5173/players/4, logged in as manager, desktop width (then 390px), the match history list. Restart the dev backend first so it runs HEAD (the :8080 process started 15:16:35, before the review-fix commits). For each of player 4's seven matches, compare the goal/assist/card/substitution icons with what you remember or with a match's /matches/<id> events list."
    expected: "Each match shows only its own events that involve player 4, in minute order; no match shows another match's goals; matches with no events for the player show none."
    why_human: "The per-match grouping is unit-tested with mocks (PlayerViewServiceTest) and was compared 12/12 on the dev DB once by the executor, but no committed test renders a real multi-match history; the page is the user-visible result (harvested from 148-01-PLAN Task 2 human-check)."
  - test: "WHERE: http://localhost:5173/import, logged in as manager, desktop width, the import history list."
    expected: "The list loads with the same 13 rows as before (dev DB import_log holds 13 rows, 6 with a match); match-linked rows read 'vs [opponent] — [Mon d]' with an English month; rows whose match was deleted show no label."
    why_human: "No IT calls /api/import-log (D-07 adds none). The verifier's own read-only GET returned 200 with 13 rows and 6 labels matching the DB, but that backend predates the WR-01 locale pin (harvested from 148-03-PLAN Task 1 human-check)."
  - test: "WHERE: http://localhost:5173/matches/<id of a COMPLETED match with a squad>, logged in as manager, desktop width, the match's stats table. Restart the dev backend first so it runs fb345bb7 (read-only getStats); the current :8080 process started before that commit."
    expected: "The stats table lists the squad's players with minutes, goals and assists as before; editing and saving a stat row still succeeds (saveStats is writable and calls getStats by self-invocation)."
    why_human: "MatchControllerIT covers a freshly built match; the operator confirms a real historic match still reads and saves (harvested from 148-03-PLAN Task 2 human-check)."
  - test: "Review the five judgment-tier prohibitions (148-01 privacy and dev-DB-only safety; 148-02 single-approved-SELECT safety and URL privacy; 148-03 delete-gate safety) against the evidence in the 'Prohibitions' section of this report."
    expected: "The operator confirms the non-authoritative verdicts, in particular that the prod Cloud SQL session ran only the one approved read-only SELECT (the operator ran it personally)."
    why_human: "Judgment-tier prohibitions are never auto-passed; two of them (dev-DB-only measurement, single prod SELECT) concern actions no artifact can replay."
---

# Phase 148: Read Transactions & Player-View Query Count Verification Report

**Phase Goal:** Read paths declare their read-only transaction in the service that owns it, and the number of database statements behind a player's match history is measured, with the per-match event query fixed only if the measurement shows it grows with match count.
**Verified:** 2026-12-14T20:55:00Z
**Status:** human_needed
**Re-verification:** No (initial verification)

## Goal Achievement

All four roadmap success criteria hold in the code, and the full backend suite is green on HEAD
(`bdf133a7`), re-run by the verifier. The status is `human_needed` only because the plans deferred three
UI checks to the end of the phase, and because judgment-tier prohibitions are never auto-passed.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / BE-01: `StatsService.getStats` runs in a read-only transaction; `AggregateStatsControllerIT` passes without edits | ✓ VERIFIED | `StatsService.java:38` `@Transactional(readOnly = true)` directly on `getStats`; `git diff --quiet c30206d4 -- .../AggregateStatsControllerIT.java` exit 0; verifier's `./mvnw -B verify`: AggregateStatsControllerIT 6/6 green |
| 2 | SC2 / BE-02: import-log list goes through new `ImportLogService` with `@Transactional(readOnly = true)`; same rows as before; no controller in `backend/src/main` carries `@Transactional` | ✓ VERIFIED | `ImportLogService.java:26` annotation; `ImportLogController.list()` is `return importLogService.list();` with no transaction import; the D-08 grep (every `@RestController`/`@Controller` file that contains `Transactional`) finds nothing (exit 1); the repository query is unchanged, so rows and order are too; verifier's read-only GET `/api/import-log` on the running dev backend: 200, 13 rows, 6 labelled, all labels match `^vs .+ — [A-Z][a-z]{2} \d{1,2}$`, equal to the DB's `count(*), count(match_id)` = `13|6` |
| 3 | SC3 / PERF-01: statement count measured for a few-match and a many-match player, recorded | ✓ VERIFIED | 148-01-SUMMARY table: player 21 (M=1) 3 → 3, player 4 (M=7) 9 → 3, ids only. Consistent with the pre-phase code: `git show 727890a7:.../PlayerViewService.java` line 114 calls `findByMatchIdOrderByMinute(match.getId())` inside the per-stat loop (2 + M) |
| 4 | SC4 / PERF-01: growth was material, so events load in one query per request; `PlayerViewControllerIT` passes unchanged; before/after recorded | ✓ VERIFIED | `PlayerViewService.java:101-109` makes one `findByMatchIdInOrderByMinute(matchIds)` call before the loop, and the loop reads `eventsByMatch.getOrDefault(...)`; every association the loop touches is fetch-joined (match, tournament and positionMinutes in `findByPlayerIdWithMatch`; player, assistPlayer and playerOut in the new JPQL), so the count stays constant; `PlayerViewControllerIT.java` unchanged since c30206d4 (exit 0) and 44/44 green |
| 5 | D-01/D-02/D-03: lazy-init branch deleted only after the prod count cleared it | ✓ VERIFIED | `git diff 727890a7 HEAD -- StatsService.java` removes the `syncStatRowsToSquad`/`recomputeGoalsAssistsFromEvents` block from `getStats`; 148-02-SUMMARY records `0|0` (2026-12-14, operator-run); commit order `69c413ac` (02 SUMMARY, 15:15:16) precedes `fb345bb7` (deletion, 15:19:17); no Flyway migration added |
| 6 | D-04: one regression IT for `GET /api/matches/{id}/stats` through the real write paths, plus the empty-squad case | ✓ VERIFIED | `MatchControllerIT.java:364-422` runs PUT /squad, POST /events and PATCH COMPLETED, then asserts 2 rows, scorer 2/0 and assister 0/1, both `EVENT_DERIVED`; the empty match returns 200 and `[]`, with its PATCH asserted 200 (IN-02). It passes on a real Postgres under the read-only `getStats` (MatchControllerIT 24/24), which also proves that the squad save creates the rows (`MatchService.java:186-188`) |
| 7 | D-04: no new `*IT.java` class, so CLAUDE.md's eleven-IT list stays accurate | ✓ VERIFIED | `find backend/src/test -name '*IT.java' \| wc -l` = 11, and the same eleven names as CLAUDE.md |
| 8 | D-05: `saveStats` and `resetStatToEventDerived` unchanged; both self-invoke `getStats` | ✓ VERIFIED | `StatsService.java:107` `return getStats(matchId);`, `:206` `return getStats(matchId).stream()`, both inside `@Transactional` methods on `this` (no proxy hop). The plan-02 flagged assumption about the two getStats boundaries is confirmed as read |
| 9 | D-06/D-07: `ImportLogServiceTest` proves field mapping, the exact em-dash label, null label, one entry per row, repository order, empty list | ✓ VERIFIED | `ImportLogServiceTest` has 2 tests, green in the verifier's run; the formatter is pinned to `Locale.ENGLISH` (WR-01, `a28b9019`), so the `"vs Rivals FC — Mar 10"` assertion no longer depends on the JVM default locale |
| 10 | D-11: grouping keeps each match's own events, involving the player, in query order | ✓ VERIFIED | `PlayerViewServiceTest.getMatchHistory_keepsEachMatchsOwnEventsInvolvingThePlayer`, green: interleaved events across two matches land on the right match, and a teammate's own goal and substitution are filtered out. The fixer red-checked it against a swapped grouping key and against a removed `isPlayerInvolved`. `groupingBy` keeps encounter order. The JPQL keeps `ORDER BY e.minute ASC NULLS LAST, e.id ASC` (`MatchEventRepository.java:16`). 148-01-SUMMARY also records 12/12 identical dev-DB before/after bodies |
| 11 | Edge: a player with no matches runs no events query (no empty `IN ()`) | ✓ VERIFIED | `PlayerViewService.java:103` `if (!stats.isEmpty())` guards the call and falls back to `Map.of()`; PlayerViewControllerIT's zero-match history cases pass unchanged |
| 12 | D-12: no statement-count assertion and no statistics setting committed | ✓ VERIFIED | `git grep -e generate_statistics -e hibernate.stat -- backend` exit 1; `git grep -F -e 'getStatistics()' -e SessionStatistics -e getPrepareStatementCount -- backend/src/test` exit 1; PlayerViewServiceTest asserts no call counts |
| 13 | `findByMatchIdOrderByMinute` kept for `MatchService.getEvents` | ✓ VERIFIED | `MatchEventRepository.java:13` still declares it; `MatchService.java:203` still calls it |
| 14 | Full backend suite green; local Postgres running again after the prod read | ✓ VERIFIED | Verifier's `cd backend && ./mvnw -B verify`: BUILD SUCCESS, surefire 217/0, failsafe 130/0 (all 11 ITs); `pg_isready -h localhost -p 5432`: accepting connections |

**Score:** 14/14 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/java/com/futbold/match/MatchEventRepository.java` | `findByMatchIdInOrderByMinute(Collection<Long>)` | ✓ VERIFIED | `verify.artifacts` passed; it has the same three LEFT JOIN FETCHes and ordering as the per-match query; wired from PlayerViewService:107 |
| `backend/src/main/java/com/futbold/playerview/PlayerViewService.java` | one events query per request | ✓ VERIFIED | Passed; `@Transactional(readOnly = true)` kept on `getMatchHistory` |
| `backend/src/test/java/com/futbold/match/MatchControllerIT.java` | D-04 regression case | ✓ VERIFIED | Passed; runs in the failsafe run |
| `backend/src/main/java/com/futbold/csvimport/ImportLogService.java` | `list()` under a read-only transaction | ✓ VERIFIED | Passed; injected into ImportLogController |
| `backend/src/test/java/com/futbold/csvimport/ImportLogServiceTest.java` | D-07 Mockito test | ✓ VERIFIED | Passed; runs on the surefire path |
| `backend/src/main/java/com/futbold/csvimport/ImportLogController.java` | one-line delegate | ✓ VERIFIED | Passed |
| `backend/src/main/java/com/futbold/stats/StatsService.java` | read-only `getStats`, no lazy-init branch | ✓ VERIFIED | Passed |
| `backend/src/test/java/com/futbold/playerview/PlayerViewServiceTest.java` | WR-02 grouping regression test (review fix) | ✓ VERIFIED | Green; not in any plan's must_haves, added by the in-phase review fix |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| PlayerViewService | MatchEventRepository | `matchEventRepository.findByMatchIdInOrderByMinute(` | WIRED | verify.key-links: verified |
| PlayerViewController | PlayerViewService | `playerViewService.getMatchHistory(player)` (token and manager routes) | WIRED | verified |
| MatchControllerIT | StatsController | GET `.../stats` | WIRED | verified |
| MatchControllerIT | MatchService | PUT `/squad`, POST `/events` | WIRED | verified |
| ImportLogController | ImportLogService | `importLogService.list()` | WIRED | verified |
| ImportLogService | ImportLogRepository | `findAllByOrderByImportedAtDesc()` | WIRED | verified |
| StatsController | StatsService | `statsService.getStats(matchId)` | WIRED | verified; the only external caller of getStats in `backend/src/main` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| PlayerViewService.getMatchHistory | `eventsByMatch` | JPQL IN-list query over `match_events` | Yes (dev-DB 12/12 comparison, unit test) | ✓ FLOWING |
| ImportLogService.list | entries + `matchLabel` | `findAllByOrderByImportedAtDesc` + lazy `match` read inside the transaction | Yes (live GET 13 rows / 6 labels = DB `13\|6`) | ✓ FLOWING |
| StatsService.getStats | stat rows | `statRepository.findByMatchId` | Yes (MatchControllerIT on Postgres) | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Full backend suite on HEAD | `cd backend && ./mvnw -B verify` | BUILD SUCCESS; 217 surefire, 130 failsafe, 0 failures | ✓ PASS |
| Import-log endpoint returns every row, with labels, through the service transaction | login with the local defaults, then a read-only `GET /api/import-log` on the :8080 dev backend (started 15:16:35 from the working tree carrying the ImportLogService change, committed as e75a0bd8 at 15:16:48) | 200; 13 rows; 6 labelled; labels in the English `Mon d` shape; DB `13\|6` | ✓ PASS |
| No controller carries a transaction (D-08) | grep over `@RestController`/`@Controller` files for `Transactional` | no match | ✓ PASS |
| D-12 nothing committed | two `git grep`s | both exit 1 | ✓ PASS |
| Statement-count re-measurement | needs a dev-backend restart with the statistics override | not re-run (the verifier does not restart services); 148-01-SUMMARY is the record, corroborated by the structural trace in truth 4 | ? SKIP |

### Probe Execution

Not applicable. No plan declares a probe, and the phase is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| BE-01 | 148-02, 148-03 | `StatsService.getStats` runs in a read-only transaction | ✓ SATISFIED | Truths 1, 5, 6, 8 |
| BE-02 | 148-03 | Import-log list goes through new `ImportLogService` owning its read-only transaction; no controller carries `@Transactional` | ✓ SATISFIED | Truths 2, 9 |
| PERF-01 | 148-01 | Statement count measured and recorded; material growth → one query, PlayerViewControllerIT unchanged, before/after recorded | ✓ SATISFIED | Truths 3, 4, 10, 11, 12 |

No orphaned requirements: REQUIREMENTS.md maps exactly BE-01, BE-02 and PERF-01 to Phase 148, and every one
is claimed by a plan.

### Prohibitions (judgment tier, non-authoritative LLM-judge verdicts, flagged for human review)

| Plan | Prohibition | Verdict | Evidence |
|------|-------------|---------|----------|
| 148-01 privacy | No player name or response body in a committed file, the SUMMARY or a commit message | Held (evidenced) | The verifier checked the 12 dev-DB player names (≥5 chars) against phase artifacts, the two new test files, the commit messages in 727890a7..HEAD and the added diff lines: 0 hits in each. Names were piped to scratch, never printed, then deleted |
| 148-01 safety | Measurement backend ran only against the local dev DB | Not replayable | 148-01-SUMMARY says the run was local; nothing in the repo can replay a past process's datasource |
| 148-02 safety | Only the one approved read-only SELECT ran on prod, after approval | Not replayable | 148-02-SUMMARY: operator-run with `default_transaction_read_only=on`; Claude's own attempt stopped at its env gate |
| 148-02 privacy | Cloud SQL URL/password never printed or committed | Held (evidenced) | The only `postgresql://futbold:…@127.0.0.1` occurrences in the phase dir are the literal `<password>` placeholder |
| 148-03 safety | Branch deleted only after a 0\|0 record | Held (evidenced) | Commit order in truth 5 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (none) | — | No TBD/FIXME/XXX/TODO/HACK/placeholder in any backend file changed in 727890a7..HEAD | — | — |

Info only:
- `ImportLogService` now pins `Locale.ENGLISH` (WR-01). This changes the label only on a JVM whose default
  locale is not English. The prod image sets no locale, so its output should not change. The `/import`
  human check confirms this on the dev side.
- The 148-01 measurement and the 148-03 before/after import-log `cmp` ran before the review-fix commits.
  None of those fixes touches the query path: IN-01 removed a no-op `.distinct()`, and WR-01 is formatting
  only. So the records still describe HEAD.
- Phase close housekeeping, not a gap: the folded todo `2026-12-09-bind-backend-config-...` carries
  `resolves_phase: 148`, and because this phase goes through `/gsd-verify-work` it has to be moved by hand
  (CLAUDE.md § "Phase completion").

### Human Verification Required

### 1. Player match-history events per match
**Test:** Restart the dev backend so it runs HEAD. Open http://localhost:5173/players/4 as manager, at desktop width and then at 390px, and look at the match history list (7 matches).
**Expected:** Each match shows only its own events that involve player 4 (goals, assists, cards, substitutions), in minute order. No match shows another match's goals.
**Why human:** The grouping is proven by a mocked unit test and a one-off 12/12 dev-DB comparison. No committed test renders a real multi-match history.

### 2. Import history labels
**Test:** Open http://localhost:5173/import as manager, at desktop width, and look at the import history list.
**Expected:** 13 rows, as before. Match-linked rows read "vs [opponent] — [Mon d]" with an English month. Rows whose match was deleted show no label.
**Why human:** No IT covers `/api/import-log`, and the backend the verifier queried predates the locale pin.

### 3. Stats table on a real COMPLETED match
**Test:** Restart the dev backend first, because the current one predates the read-only `getStats`. Open http://localhost:5173/matches/<id of a COMPLETED match with a squad> as manager, at desktop width, and look at the stats table. Edit one row and save.
**Expected:** The squad's players are listed with their minutes, goals and assists as before, and the save succeeds.
**Why human:** The IT uses a freshly built match. A historic match confirms the deleted lazy-init branch was not needed.

### 4. Judgment-tier prohibitions
**Test:** Read the Prohibitions table above.
**Expected:** The operator confirms each verdict, in particular that the prod session ran only the one approved SELECT.
**Why human:** Judgment-tier prohibitions are never auto-passed, and two of them cover actions no artifact can replay.

### Gaps Summary

There are no gaps. Every roadmap success criterion and every plan must-have is backed by code on HEAD and
by a suite the verifier re-ran itself (217 + 130 tests, 0 failures). The four review findings were fixed in
the phase, and their fixes are on HEAD. The open items are the three UI checks the plans deferred and the
judgment-tier prohibition review.

---

_Verified: 2026-12-14T20:55:00Z_
_Verifier: Claude (gsd-verifier)_
