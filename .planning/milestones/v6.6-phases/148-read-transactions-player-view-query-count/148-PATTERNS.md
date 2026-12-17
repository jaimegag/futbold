# Phase 148: Read Transactions & Player-View Query Count - Pattern Map

**Mapped:** 2026-12-14
**Files analyzed:** 7 (CLAUDE.md IT list only if a new IT class is added)
**Analogs found:** 7 / 7
All paths below are git-tracked source (AggregateStatsControllerIT verified with `git ls-files`).

## File Classification

| File | Role | Data Flow | Closest Analog | Match |
|------|------|-----------|----------------|-------|
| `backend/src/main/java/com/futbold/stats/StatsService.java` (modify `getStats`, line 37-51) | service | CRUD read | same file, `@Transactional(readOnly = true)` methods at 220/267/280/303/308 | exact |
| NEW `backend/src/main/java/com/futbold/csvimport/ImportLogService.java` | service | read + DTO map | `playerview/PlayerViewService.java` (lines 56-94) + body moved from `ImportLogController` | role-match |
| `backend/src/main/java/com/futbold/csvimport/ImportLogController.java` | controller | request-response | any thin controller (e.g. `StatsController`) | role-match |
| NEW `backend/src/test/java/com/futbold/csvimport/ImportLogServiceTest.java` | test | unit, Mockito | `csvimport/CsvImportServiceTest.java` | exact |
| `backend/src/main/java/com/futbold/match/MatchEventRepository.java` | repository | read | `findByMatchIdOrderByMinute` in same file | exact |
| `backend/src/main/java/com/futbold/playerview/PlayerViewService.java` (`getMatchHistory`, ~94-150) | service | read, N+1 fix | itself | exact |
| IT case for `GET /api/matches/{id}/stats` | test | request-response IT | `stats/AggregateStatsControllerIT.java` (host here) | role-match |

## Pattern Assignments

### StatsService.getStats (delete lazy-init branch, add readOnly)
Current (StatsService.java:37-51):
```java
@Transactional
public List<StatsDto.StatRowResponse> getStats(Long matchId) {
    Match match = findMatchOrThrow(matchId);
    if (match.getStatus() != MatchStatus.COMPLETED) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
            "Stats are only available for COMPLETED matches");
    }
    List<PlayerMatchStat> stats = statRepository.findByMatchId(matchId);
    // Lazily initialize stat rows for matches that pre-date the stats feature
    if (stats.isEmpty()) {            // <- delete this whole if block (3 body lines)
        syncStatRowsToSquad(matchId);
        recomputeGoalsAssistsFromEvents(matchId);
        stats = statRepository.findByMatchId(matchId);
    }
    return stats.stream().map(this::toStatRowResponse).collect(Collectors.toList());
}
```
Change `@Transactional` to `@Transactional(readOnly = true)` (same annotation as line 220 etc.; import already present, line 11). Callers `saveStats` (line 112 `return getStats(matchId);`) and `resetStatToEventDerived` (line 211) self-invoke, so they stay in their writable txs (D-05). Gate: delete only after the D-02 prod count is zero.

### ImportLogService (new) and ImportLogController
Move this body verbatim out of the controller (ImportLogController.java:19-42); imports `Match`, `DateTimeFormatter`, `List`, `lombok.RequiredArgsConstructor`, `org.springframework.transaction.annotation.Transactional`:
```java
@Service
@RequiredArgsConstructor
public class ImportLogService {
    private final ImportLogRepository importLogRepository;

    @Transactional(readOnly = true)
    public List<ImportLogDto.ImportLogEntry> list() {
        return importLogRepository.findAllByOrderByImportedAtDesc().stream().map(log -> {
            String matchLabel = null;
            if (log.getMatch() != null) {
                Match m = log.getMatch();
                String dateStr = m.getMatchDate().format(DateTimeFormatter.ofPattern("MMM d"));
                matchLabel = "vs " + m.getOpponent() + " — " + dateStr;
            }
            return new ImportLogDto.ImportLogEntry(log.getId(), log.getImportedAt(),
                log.getFilename(), log.getRowCount(), matchLabel);
        }).toList();
    }
}
```
Controller after: keep `@RestController @RequestMapping("/api/import-log") @RequiredArgsConstructor`, field `private final ImportLogService importLogService;`, `@GetMapping public List<ImportLogDto.ImportLogEntry> list() { return importLogService.list(); }`. Drop the `@Transactional`, `Match`, `DateTimeFormatter` imports. DTO is `ImportLogDto.ImportLogEntry(Long id, Instant importedAt, String filename, int rowCount, String matchLabel)`. Verify with `grep -rn "@Transactional" backend/src/main/java --include=*Controller.java` (D-08).

### ImportLogServiceTest (new, Mockito)
Analog `CsvImportServiceTest.java:54-55` header and imports (lines 1-50):
```java
@ExtendWith(MockitoExtension.class)
class CsvImportServiceTest {
    @Mock ... ; // org.mockito.Mock
```
Use `org.junit.jupiter.api.Test`, `MockitoExtension`, `org.mockito.Mock`, AssertJ `assertThat`, `when(...)`. Construct the service with `new ImportLogService(repo)` (or `@InjectMocks`). Note `NoDeprecatedMockAnnotationsTest` in `hygiene/` bans deprecated mock annotations; use `org.mockito.Mock`, not `@MockBean`. Assert the exact label `"vs Rivals FC — Mar 10"` and null label when `getMatch()` is null; verify all five fields map.

### MatchEventRepository (new IN-list query)
Mirror (MatchEventRepository.java:10-11):
```java
@Query("SELECT e FROM MatchEvent e LEFT JOIN FETCH e.player LEFT JOIN FETCH e.assistPlayer LEFT JOIN FETCH e.playerOut WHERE e.match.id = :matchId ORDER BY e.minute ASC NULLS LAST, e.id ASC")
List<MatchEvent> findByMatchIdOrderByMinute(@Param("matchId") Long matchId);
```
New method, same JOIN FETCHes and ordering: `... WHERE e.match.id IN :matchIds ORDER BY e.minute ASC NULLS LAST, e.id ASC` with `@Param("matchIds") Collection<Long> matchIds` (or `List<Long>`), e.g. name `findByMatchIdInOrderByMinute`. Imports already present (`Query`, `Param`, `List`; add `Collection` if used).

### PlayerViewService.getMatchHistory (loop fix)
Current per-match call (line ~114): `List<MatchEvent> allEvents = matchEventRepository.findByMatchIdOrderByMinute(match.getId());` inside `for (PlayerMatchStat stat : stats)`. Fix: before the loop, if `stats` is empty skip (no `IN ()`), else collect `matchIds` (`stats.stream().map(s -> s.getMatch().getId()).toList()`), call the new query once, `Collectors.groupingBy(e -> e.getMatch().getId())` (match is a lazy ref but `.getId()` on a proxy does not init; the id is on the entity already in the session), and inside the loop use `eventsByMatch.getOrDefault(match.getId(), List.of())`. Keep the `.filter(e -> isPlayerInvolved(e, playerId)).map(e -> new PlayerViewDto.MatchEventEntry(e.getEventType().name(), e.getMinute()))` chain unchanged. Method stays `@Transactional(readOnly = true)`. Event order within a match is preserved because groupingBy keeps encounter order of the sorted result.

### Regression IT for GET /api/matches/{matchId}/stats
Best host: `AggregateStatsControllerIT` (add one `@Test`; no new class, so no CLAUDE.md IT-list edit). Caveat from D-04: it must pass without edits to existing tests; adding a case is fine, but setUp wipes only stat/match/player/tournament, so a new case needing events and squad must use the IDs it creates. Alternative with richer fixtures and the actual events/squad plumbing: `match/MatchControllerIT` (autowires `MatchEventRepository`, `MatchSquadRepository`, `MatchRepository`, `TournamentRepository`, `PlayerRepository` at lines 66-70). If a new `*IT.java` is chosen, update the "eleven ITs" list and count in CLAUDE.md in the same plan.
Fixture helpers available in AggregateStatsControllerIT (lines 59-180): `@Container PostgreSQLContainer<>("postgres:16")` + `@DynamicPropertySource`, `@Autowired TestRestTemplate restTemplate`, repos for Player/Tournament/Match/PlayerMatchStat, `@LocalServerPort int port`, builders `Tournament.builder()`, `Player.builder()`, `Match.builder().tournament(..).matchDate(..).opponent(..).status(MatchStatus.COMPLETED)`, `PlayerMatchStat.builder().match().player().minutesPlayed().goals().assists().source("MANUAL")`. Request style: `restTemplate.getForEntity(url, StatsDto.AggregateStatResponse[].class)`; no auth header used in this IT (plain restTemplate), mirror it. Response type for the new case is `StatsDto.StatRowResponse[]`. Fixtures not present there: `MatchSquad` (`MatchSquad.builder()` with `MatchSquadId id`, `match`, `player`, `role` default STARTER) and `MatchEvent.builder()`; autowire `MatchSquadRepository` and `MatchEventRepository` and add them to the cleanup order (events, squad before match). Seed stat rows via `statRepository.save` (as setUp does) so the branch-free path is what is asserted.

## Shared Patterns
- Read services use `@Transactional(readOnly = true)` on the method (PlayerViewService 56/61/94, StatsService 220+, TournamentService 162/280). `spring.jpa.open-in-view: false` (application.yml:11), so lazy associations must be touched inside the service.
- Constructor injection via Lombok `@RequiredArgsConstructor` with `private final` fields.
- Errors: `ResponseStatusException` from service.

## Ops notes
- **One-shot Hibernate statistics (D-09):** backend runs locally with `cd backend && ./mvnw spring-boot:run` (README.md:111; DB from `application-local.yml`: localhost:5432/futbold, user/pass futbold). `application.yml` has no statistics setting. Use a one-shot prefix, never committed, e.g.
  `SPRING_JPA_PROPERTIES_HIBERNATE_GENERATE_STATISTICS=true LOGGING_LEVEL_ORG_HIBERNATE_STAT=DEBUG ./mvnw spring-boot:run`
  or `./mvnw spring-boot:run -Dspring-boot.run.arguments="--spring.jpa.properties.hibernate.generate_statistics=true --logging.level.org.hibernate.stat=DEBUG"`. Check whether the `local` profile is activated via `SPRING_PROFILES_ACTIVE` as README line ~111 says, and use one-shot prefix per CLAUDE.md (shell env beats config; do not export). Hibernate logs "Session Metrics ... N JDBC statements" per session; also consider `logging.level.org.hibernate.SQL=DEBUG` as an alternative count.
- **Cloud SQL read route (D-02):** `docs/DB-MIGRATION.md` § "Prerequisites" → "Cloud SQL path only" (`#### Cloud SQL Proxy`, `#### Application Default Credentials`, `#### Stop local Postgres before touching Cloud SQL`, lines 70-104) and § "Cloud SQL → Railway / Local" → "Step 1 — Export from Cloud SQL" (line 534) for the `CLOUDSQL_DATABASE_URL=postgresql://futbold:<password>@127.0.0.1:5432/futbold` connection string and proxy on 127.0.0.1:5432. The docs describe only the export script's proxy lifecycle (`scripts/db-export-cloudsql.sh`), not an ad hoc psql session: the planner should either start the proxy by hand as that section does, then run `psql "$CLOUDSQL_DATABASE_URL" -c "<SELECT>"`, with local Postgres stopped first. Suggested query for approval: `SELECT count(*) FROM matches m WHERE m.status = 'COMPLETED' AND NOT EXISTS (SELECT 1 FROM player_match_stats s WHERE s.match_id = m.id);` (verify the enum/column names against the V1 migration before showing it). Per D-02, show the query and get approval first.

## No Analog Found
None.

## Metadata
**Analog search scope:** backend/src/main/java/com/futbold/{stats,csvimport,match,playerview}, backend/src/test, docs/DB-MIGRATION.md, README.md
**Pattern extraction date:** 2026-12-14
