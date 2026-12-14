---
phase: 148-read-transactions-player-view-query-count
fixed_at: 2026-12-14T20:29:06Z
review_path: .planning/phases/148-read-transactions-player-view-query-count/148-REVIEW.md
iteration: 1
findings_in_scope: 4
fixed: 4
skipped: 0
status: all_fixed
---

# Phase 148: Code Review Fix Report

**Fixed at:** 2026-12-14T20:29:06Z
**Source review:** .planning/phases/148-read-transactions-player-view-query-count/148-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 4 (fix scope: all; WR-01, WR-02, IN-01, IN-02)
- Fixed: 4
- Skipped: 0

`workflow.use_worktrees` is `false` in `.planning/config.json`, so every fix was edited, tested and
committed in the main checkout on `main`. No worktree was created. All verification below ran in the
main checkout and can be reproduced from it.

## Fixed Issues

### WR-01: Import-log label depends on the JVM default locale, and the new unit test assumes it is English

**Files modified:** `backend/src/main/java/com/futbold/csvimport/ImportLogService.java`, `backend/src/test/java/com/futbold/csvimport/ImportLogServiceTest.java`
**Commit:** a28b9019
**Applied fix:** The service now formats the date with a `private static final DateTimeFormatter
MATCH_LABEL_DATE = DateTimeFormatter.ofPattern("MMM d", Locale.ENGLISH)`. The label no longer follows
the JVM default locale, and the formatter is no longer rebuilt per row. The test Javadoc's caveat about
an English default locale was replaced with a sentence saying the service pins the locale. The
existing `"vs Rivals FC — Mar 10"` assertion is the regression test, so no new test was added.

**Red-check:** `cd backend && ./mvnw -B test -Dtest=ImportLogServiceTest -DargLine="-Duser.language=es -Duser.country=ES"`.
- Before the fix: FAILED, 2 tests and 1 failure: `expected: "vs Rivals FC — Mar 10" but was: "vs Rivals FC — mar 10"`.
  So the `-DargLine` form does reach the forked surefire JVM in this pom.
- After the fix: PASSED, 2 tests and 0 failures. The same class also passes with no `argLine`.

### WR-02: The per-match event grouping that PERF-01 introduced has no committed test that would catch a regression

**Files modified:** `backend/src/test/java/com/futbold/playerview/PlayerViewServiceTest.java` (new file)
**Commit:** e58e90a1
**Applied fix:** Added one plain Mockito unit test,
`getMatchHistory_keepsEachMatchsOwnEventsInvolvingThePlayer`. It runs with no Spring and no Docker, so
it is on the fast `./mvnw -B test` path. The player has stat rows on two matches (B, then A). The
batched `findByMatchIdInOrderByMinute` returns five events interleaved by minute across both matches:
- the player's goal in A;
- the player's yellow card in B;
- a teammate's goal in B, which does not involve the player;
- a teammate's goal in A assisted by the player;
- a teammate's substitution in B, which does not involve the player.

The test asserts that the entries keep the stat order, that B holds only `[YELLOW_CARD@20]`, and that A
holds only `[GOAL@10, GOAL@40]`.

The reviewer also suggested asserting that the batched method runs exactly once and that
`findByMatchIdOrderByMinute` is never called. Those assertions were **deliberately left out**. A
call-count check on the query methods is a query-count assertion, and 148-CONTEXT D-12 keeps those out
of the suite. The fix is limited to the functional assertion on which events land on which match: that
is the single regression test that CLAUDE.md rule 2(b) asks for.

**Red-check:** Both temporary breakages were reverted with `git checkout --`, and the test was green
again before the commit.
- Swapping the grouping key between the two matches (`e.getMatch().getId() == 1L ? 2L : 1L`) made the
  test FAIL (1 failure).
- Removing the `isPlayerInvolved` filter made the test FAIL (1 failure).
- On the restored code, the test PASSED.

### IN-01: Impossible-state guard — `.distinct()` on the player's match ids

**Files modified:** `backend/src/main/java/com/futbold/playerview/PlayerViewService.java`
**Commit:** b49b2f52
**Applied fix:** Removed `.distinct()` from the match-id stream in `getMatchHistory`. The reviewer's
reasoning holds:
- `V1__create_schema.sql` declares `UNIQUE (match_id, player_id)` on `player_match_stats`.
- No later migration drops that constraint. V3 drops only the `source` check constraint, and V16
  rewrites position codes.

So one player's stat rows can never repeat a match id. There is no behaviour change. `PlayerViewServiceTest`
was green after the edit.

**Status:** fixed: requires human verification. This is a necessity finding: the fix removes code.

### IN-02: The empty case in the regression IT does not check that its status PATCH succeeded

**Files modified:** `backend/src/test/java/com/futbold/match/MatchControllerIT.java`
**Commit:** 5cb53e1c
**Applied fix:** The empty match's `COMPLETED` PATCH response is now captured as `emptyStatus`, with
`assertThat(emptyStatus.getStatusCode()).isEqualTo(HttpStatus.OK)`, the same check the first match
already has. `test-compile` passed. `MatchControllerIT` then ran green in the full verify (24 tests, 0
failures).

## Verification

All of this ran in the **main checkout** (`/Users/jaime/workspace/futbold`, branch `main`), with Docker
running.

- The targeted per-fix runs are listed under each finding above.
- Full gate: `cd backend && ./mvnw -B verify` ended with **BUILD SUCCESS** in 02:34 min.
  - Surefire (`*Test.java`): 217 run, 0 failures, 0 errors, 0 skipped. This includes the new
    `PlayerViewServiceTest` (1 test) and `ImportLogServiceTest` (2 tests).
  - Failsafe (`*IT.java`): 130 run, 0 failures, 0 errors, 0 skipped. This includes `MatchControllerIT`
    (24 tests).
- No frontend file changed, so the frontend gate does not apply.

---

_Fixed: 2026-12-14T20:29:06Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
