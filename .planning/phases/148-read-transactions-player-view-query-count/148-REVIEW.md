---
phase: 148-read-transactions-player-view-query-count
reviewed: 2026-12-14T00:00:00Z
depth: standard
files_reviewed: 7
files_reviewed_list:
  - backend/src/main/java/com/futbold/csvimport/ImportLogController.java
  - backend/src/main/java/com/futbold/csvimport/ImportLogService.java
  - backend/src/main/java/com/futbold/match/MatchEventRepository.java
  - backend/src/main/java/com/futbold/playerview/PlayerViewService.java
  - backend/src/main/java/com/futbold/stats/StatsService.java
  - backend/src/test/java/com/futbold/csvimport/ImportLogServiceTest.java
  - backend/src/test/java/com/futbold/match/MatchControllerIT.java
findings:
  critical: 0
  warning: 2
  info: 2
  total: 4
  necessity: 1
status: issues_found
---

# Phase 148: Code Review Report

**Reviewed:** 2026-12-14
**Depth:** standard
**Files Reviewed:** 7
**Status:** issues_found

## Summary

Reviewed the phase diff `727890a7..HEAD` (commits 4d0a5a5d, 82714afb, e75a0bd8, fb345bb7) across the
seven listed files, plus the code each change calls into.

What holds up:

- **BE-01 (`StatsService.getStats`, read-only).** Deleting the lazy-init branch is safe on current write
  paths. Every route that writes `match_squads` also writes matching `player_match_stats` rows:
  `MatchService.updateSquad` saves at `:186` and syncs at `:188`, and `CsvImportService` writes stats
  (`:385-415`) and squad (`:428-438`) for the same `req.players()` set. The prod count `0|0` recorded in
  148-02-SUMMARY covers existing data. The internal callers `saveStats:107` and
  `resetStatToEventDerived:206` call `getStats` on `this`, which bypasses the proxy, so they stay in their
  writable transactions (D-05). `toStatRowResponse` touches only lazy state inside the transaction.
- **BE-02 (`ImportLogService`).** The mapping moved over unchanged. The lazy `ImportLog.match`
  (`ImportLog.java:27`) is now read inside the service's read-only transaction, so `open-in-view: false`
  holds. No controller under `backend/src/main` carries `@Transactional` (grep confirmed, D-08). The
  literal em dash replaces `—`, which is safe because `spring-boot-starter-parent` pins UTF-8 source
  encoding.
- **PERF-01 (`PlayerViewService.getMatchHistory`).** The IN-list query keeps the three fetch joins and
  the `minute ASC NULLS LAST, id ASC` ordering. `Collectors.groupingBy` keeps the order in which rows
  arrive, so each match's event list is ordered as before. `e.getMatch().getId()` causes no extra load:
  the match is already managed in the persistence context, loaded by `findByPlayerIdWithMatch`'s fetch
  join. When a player has no stat rows, no query runs, so no empty `IN ()` is sent.

There are no blockers. There are two warnings. The first is a locale dependency that the new unit test
depends on. The second: the phase's only behavioural rewrite, the per-match event grouping, has no
committed test that would catch a regression.

## Narrative Findings (AI reviewer)

## Warnings

### WR-01: Import-log label depends on the JVM default locale, and the new unit test assumes it is English

**File:** `backend/src/main/java/com/futbold/csvimport/ImportLogService.java:29-31`, `backend/src/test/java/com/futbold/csvimport/ImportLogServiceTest.java:55`
**Issue:** `DateTimeFormatter.ofPattern("MMM d")` takes the month abbreviation from the JVM's default
locale. `ImportLogServiceTest` asserts the exact string `"vs Rivals FC — Mar 10"`. That passes only when
the default locale's March abbreviation is `Mar`. The test's own Javadoc (lines 21-22) and
148-03-SUMMARY:47 record this as an assumption. They do not remove it. On a JVM whose default locale is
not English, the test goes red on the fast `./mvnw -B test` path. For example, `es` gives `mar` and `de`
gives `März`. Nothing in the repo pins the locale: the backend Dockerfile (`eclipse-temurin:21-jre-alpine`)
sets no `LANG`/`LC_*` or `-Duser.language`, and neither does the pom's surefire config nor the
`test-backend` CI job. The same dependency reaches production, because the label shown in the UI changes
with the runtime image's locale. The formatter is also rebuilt on every row.

This is a defect in the shipped test under rule 2(b): its assertion depends on an environment it does
not control. It is not a request for a new guard.

**Fix:** Pin the locale in the service so the label and the test are both deterministic. With the locale
fixed, the caveat in the test Javadoc can be removed.
```java
private static final DateTimeFormatter MATCH_LABEL_DATE =
        DateTimeFormatter.ofPattern("MMM d", Locale.ENGLISH);
...
String dateStr = m.getMatchDate().format(MATCH_LABEL_DATE);
```

### WR-02: The per-match event grouping that PERF-01 introduced has no committed test that would catch a regression

**File:** `backend/src/main/java/com/futbold/playerview/PlayerViewService.java:101-129`
**Issue:** The fix changes how events reach each `MatchEntry`. Before, each match ran its own query.
Now one IN-list query loads all the events, `groupingBy(e -> e.getMatch().getId())` splits them by
match, and `getOrDefault(match.getId(), List.of())` looks each match up. That is new logic that can
break by accident. A wrong grouping key, a lookup by the wrong id, or a later edit that drops the
`isPlayerInvolved` filter would attach one match's events to another, and every committed test would
still pass. `PlayerViewControllerIT` exercises match history only for a zero-match player
(`PlayerViewControllerIT.java:296-324`; both cases assert an empty or non-null list). 148-01-SUMMARY:65
records this, and the 12-player before/after comparison it cites was a one-off local check, not a
committed one.

D-12 forbids a *statement-count* assertion only. It does not forbid a functional assertion on which
events land on which match. Rules 1 and 5, which the summary cites, are about guarding against owner
sabotage and about checkers for checkers. An accidental mis-grouping in a later refactor is exactly the
accident-class regression rule 1 says to guard against.

**Fix:** Add one plain Mockito unit test on the fast path (no Spring, no Docker). It needs two stat rows
for one player, on matches A and B. Stub `findByMatchIdInOrderByMinute` to return events for both
matches, including one event in match B that does not involve the player. Then assert three things:
each `MatchEntry.events()` holds only its own match's events involving the player; the batched method
runs exactly once; and `findByMatchIdOrderByMinute` is never called. If the orchestrator decides this
counts as a new check under rule 2(a) rather than a regression test, record it as a named residual with
that reason in the disposition.

## Info

### IN-01: Impossible-state guard — `.distinct()` on the player's match ids

**File:** `backend/src/main/java/com/futbold/playerview/PlayerViewService.java:106`
**Category:** necessity
**Issue:** `stats` comes from `findByPlayerIdWithMatch(playerId)`, which returns stat rows for one
player. `player_match_stats` carries `UNIQUE (match_id, player_id)` (`V1__create_schema.sql:60`), so one
player cannot have two stat rows for the same match. The collection fetch join on position minutes does
not duplicate root rows either, because Hibernate 6 (Spring Boot 3) deduplicates fetch-joined roots
automatically. That second point rests on framework behaviour, not on a file in the repo, so this finding
stays Info. If a duplicate id did slip through, the result would only be a duplicated value in the IN
list, which is harmless.
**Fix:** Drop `.distinct()`, or leave it and accept it as a no-op. No behaviour change either way.

### IN-02: The empty case in the regression IT does not check that its status PATCH succeeded

**File:** `backend/src/test/java/com/futbold/match/MatchControllerIT.java:414-416`
**Issue:** The first match's status PATCH is asserted 200 (`:388-391`). The second match's is not. If
that PATCH ever failed, `GET /stats` would return 400 ("only available for COMPLETED matches"), and the
test would fail at `:419` with a status mismatch that points at the stats endpoint rather than at the
setup step that actually broke. This can only mislead a diagnosis. It cannot produce a false green.
**Fix:** Capture the response and assert `HttpStatus.OK`, as the first match does:
```java
var emptyStatus = restTemplate.exchange(matchUrl() + "/" + emptyMatchId + "/status",
    HttpMethod.PATCH, new HttpEntity<>(new MatchDto.UpdateStatusRequest("COMPLETED")),
    MatchDto.MatchResponse.class);
assertThat(emptyStatus.getStatusCode()).isEqualTo(HttpStatus.OK);
```

---

_Reviewed: 2026-12-14_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
