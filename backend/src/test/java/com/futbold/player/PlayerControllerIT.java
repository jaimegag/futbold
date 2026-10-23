package com.futbold.player;

import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.*;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
class PlayerControllerIT {

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16")
        .withDatabaseName("futbold_test")
        .withUsername("futbold")
        .withPassword("futbold");

    @DynamicPropertySource
    static void configureDataSource(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
    }

    @Autowired
    TestRestTemplate restTemplate;

    @Autowired
    JdbcTemplate jdbcTemplate;

    @LocalServerPort
    int port;

    private String baseUrl() {
        return "http://localhost:" + port + "/api/players";
    }

    @BeforeEach
    void cleanUp() {
        // Squads and stats reference players with no cascade, so deleting players first would
        // violate the FK once a test has seeded activity. TRUNCATE ... CASCADE clears the lot.
        jdbcTemplate.execute(
            "TRUNCATE player_match_stats, match_squads, matches, tournaments, players CASCADE");
    }

    private Map<String, Long> seedActivity() {
        Map<String, Long> ids = new java.util.LinkedHashMap<>();
        String[] names = {"Regular", "UnusedSub", "SquadOnly", "NullSeasonOnly", "Never"};
        int jersey = 10;
        for (String name : names) {
            var created = restTemplate.postForEntity(baseUrl(),
                new PlayerDto.CreatePlayerRequest(name, jersey++), PlayerDto.PlayerResponse.class).getBody();
            ids.put(name, created.id());
        }
        long t1 = insertTournament("Spring League", "LEAGUE", "2025-26");
        long t2 = insertTournament("Fall Cup", "CUP", "2024-25");
        long t3 = insertTournament("Friendly", "LEAGUE", null);
        long m1 = insertMatch(t1, "2026-03-14", "Opp A", "COMPLETED");
        long m2 = insertMatch(t2, "2025-10-04", "Opp B", "COMPLETED");
        long m3 = insertMatch(t1, "2026-03-21", "Opp C", "COMPLETED");
        long m4 = insertMatch(t1, "2026-05-10", "Opp D", "SCHEDULED");
        long m5 = insertMatch(t3, "2026-04-01", "Opp E", "COMPLETED");
        long regular = ids.get("Regular");
        long unusedSub = ids.get("UnusedSub");
        long squadOnly = ids.get("SquadOnly");
        long nullSeasonOnly = ids.get("NullSeasonOnly");
        jdbcTemplate.update("""
            INSERT INTO match_squads (match_id, player_id) VALUES
              (?, ?), (?, ?), (?, ?), (?, ?), (?, ?), (?, ?), (?, ?)
            """, m1, regular, m2, regular, m3, regular, m5, regular, m3, unusedSub, m4, squadOnly,
            m5, nullSeasonOnly);
        // Match 3 is inserted before match 1 so the latest date is not the latest insert.
        jdbcTemplate.update("""
            INSERT INTO player_match_stats (match_id, player_id, minutes_played, source) VALUES
              (?, ?, 60, 'MANUAL'), (?, ?, 50, 'MANUAL'), (?, ?, 40, 'MANUAL'), (?, ?, 0, 'MANUAL'),
              (?, ?, 0, 'MANUAL'), (?, ?, 70, 'MANUAL')
            """, m3, regular, m1, regular, m2, regular, m5, regular, m3, unusedSub, m5, nullSeasonOnly);
        return ids;
    }

    private Map<String, Map<String, Object>> getAllByName() {
        var all = restTemplate.exchange(baseUrl(), HttpMethod.GET, null,
            new ParameterizedTypeReference<List<Map<String, Object>>>() {}).getBody();
        assertThat(all).isNotNull();
        Map<String, Map<String, Object>> byName = new java.util.HashMap<>();
        all.forEach(p -> byName.put((String) p.get("name"), p));
        return byName;
    }

    private long insertTournament(String name, String format, String season) {
        return jdbcTemplate.queryForObject("""
            INSERT INTO tournaments (name, format, season) VALUES (?, ?, ?) RETURNING id
            """, Long.class, name, format, season);
    }

    private long insertMatch(long tournamentId, String matchDate, String opponent, String status) {
        return jdbcTemplate.queryForObject("""
            INSERT INTO matches (tournament_id, match_date, opponent, status)
            VALUES (?, CAST(? AS DATE), ?, ?) RETURNING id
            """, Long.class, tournamentId, matchDate, opponent, status);
    }

    private long insertStat(long matchId, long playerId, int minutesPlayed) {
        // Generated id (never explicit): every seed row in this class takes a generated id, so the
        // sequences always know the highest id (124 IN-03, D-128-06).
        return jdbcTemplate.queryForObject("""
            INSERT INTO player_match_stats (match_id, player_id, minutes_played, source)
            VALUES (?, ?, ?, 'MANUAL') RETURNING id
            """, Long.class, matchId, playerId, minutesPlayed);
    }

    private void insertPositionMinutes(long statId, String position, int minutes) {
        jdbcTemplate.update(
            "INSERT INTO player_match_position_minutes (stat_id, position, minutes) VALUES (?, ?, ?)",
            statId, position, minutes);
    }

    /**
     * Multi-season position-minute fixture (Phase 127). Tournaments: t1 Winter League and t2 Spring Cup
     * share '2025-26', t3 Fall League '2024-25', t4 Friendly NULL, t5 Next League '2026-27'.
     * Matches m1..m5 sit in tournaments t1, t2, t3, t4, t5 respectively.
     */
    private Map<String, Long> seedPositionMinutes() {
        Map<String, Long> ids = new java.util.LinkedHashMap<>();
        String[] names = {"Current", "Lapsed", "NullOnly", "MixedNull", "ZeroLatest", "Never"};
        int jersey = 20;
        for (String name : names) {
            var created = restTemplate.postForEntity(baseUrl(),
                new PlayerDto.CreatePlayerRequest(name, jersey++), PlayerDto.PlayerResponse.class).getBody();
            ids.put(name, created.id());
        }
        long t1 = insertTournament("Winter League", "LEAGUE", "2025-26");
        long t2 = insertTournament("Spring Cup", "CUP", "2025-26");
        long t3 = insertTournament("Fall League", "LEAGUE", "2024-25");
        long t4 = insertTournament("Friendly", "LEAGUE", null);
        long t5 = insertTournament("Next League", "LEAGUE", "2026-27");
        long m1 = insertMatch(t1, "2025-11-08", "Opp A", "COMPLETED");
        long m2 = insertMatch(t2, "2026-04-11", "Opp B", "COMPLETED");
        long m3 = insertMatch(t3, "2024-10-05", "Opp C", "COMPLETED");
        long m4 = insertMatch(t4, "2026-05-02", "Opp D", "COMPLETED");
        long m5 = insertMatch(t5, "2026-09-12", "Opp E", "COMPLETED");
        long current = ids.get("Current");
        long lapsed = ids.get("Lapsed");
        long nullOnly = ids.get("NullOnly");
        long mixedNull = ids.get("MixedNull");
        long zeroLatest = ids.get("ZeroLatest");

        // Current: 2024-25 GK 60; 2025-26 CB 30+20, ST 10, CM 40 across two tournaments; a 2026-27
        // stats row (50 minutes played) with no position rows.
        insertPositionMinutes(insertStat(m3, current, 60), "GK", 60);
        long c1 = insertStat(m1, current, 40);
        insertPositionMinutes(c1, "CB", 30);
        insertPositionMinutes(c1, "ST", 10);
        long c2 = insertStat(m2, current, 60);
        insertPositionMinutes(c2, "CB", 20);
        insertPositionMinutes(c2, "CM", 40);
        insertStat(m5, current, 50);

        // Lapsed: minutes only in 2024-25.
        long l1 = insertStat(m3, lapsed, 60);
        insertPositionMinutes(l1, "LB", 45);
        insertPositionMinutes(l1, "CM", 15);

        // NullOnly: minutes only in the null-season Friendly.
        insertPositionMinutes(insertStat(m4, nullOnly, 70), "ST", 70);

        // MixedNull: larger null-season minutes next to a smaller real-season one.
        insertPositionMinutes(insertStat(m4, mixedNull, 80), "GK", 80);
        insertPositionMinutes(insertStat(m1, mixedNull, 25), "RB", 25);

        // ZeroLatest: 2024-25 CM 30, then a 2025-26 row recording zero minutes.
        insertPositionMinutes(insertStat(m3, zeroLatest, 30), "CM", 30);
        insertPositionMinutes(insertStat(m2, zeroLatest, 0), "ST", 0);

        // Never: no stats row at all.
        return ids;
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> lastSeasonMinutes(Map<String, Map<String, Object>> byName, String name) {
        return (List<Map<String, Object>>) byName.get(name).get("lastSeasonPositionMinutes");
    }

    @Test
    void createPlayer_returnsCreatedWithId() {
        var req = new PlayerDto.CreatePlayerRequest("Alice Smith", 10);
        var response = restTemplate.postForEntity(baseUrl(), req, PlayerDto.PlayerResponse.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().id()).isNotNull();
        assertThat(response.getBody().name()).isEqualTo("Alice Smith");
        assertThat(response.getBody().jerseyNumber()).isEqualTo(10);
        assertThat(response.getBody().active()).isTrue();
        // A new player has no activity: null, null and an empty list, never null (D-127-06, D-128-05).
        assertThat(response.getBody().lastAppeared()).isNull();
        assertThat(response.getBody().joinedSeason()).isNull();
        assertThat(response.getBody().lastSeasonPositionMinutes()).isNotNull().isEmpty();
    }

    @Test
    void getAllPlayers_returnsSortedByJerseyNumber() {
        restTemplate.postForEntity(baseUrl(), new PlayerDto.CreatePlayerRequest("Bob", 9), PlayerDto.PlayerResponse.class);
        restTemplate.postForEntity(baseUrl(), new PlayerDto.CreatePlayerRequest("Alice", 3), PlayerDto.PlayerResponse.class);

        var response = restTemplate.exchange(baseUrl(), HttpMethod.GET, null,
            new ParameterizedTypeReference<List<PlayerDto.PlayerResponse>>() {});

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        var players = response.getBody();
        assertThat(players).hasSize(2);
        assertThat(players.get(0).jerseyNumber()).isEqualTo(3);
        assertThat(players.get(1).jerseyNumber()).isEqualTo(9);
    }

    @Test
    void duplicateJerseyNumber_returns409() {
        restTemplate.postForEntity(baseUrl(), new PlayerDto.CreatePlayerRequest("Player1", 7), PlayerDto.PlayerResponse.class);
        var second = restTemplate.postForEntity(baseUrl(), new PlayerDto.CreatePlayerRequest("Player2", 7), Map.class);

        assertThat(second.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
    }

    @Test
    void updatePlayer_changesNameAndJersey() {
        var created = restTemplate.postForEntity(baseUrl(),
            new PlayerDto.CreatePlayerRequest("Old Name", 5), PlayerDto.PlayerResponse.class).getBody();

        var updateReq = new PlayerDto.UpdatePlayerRequest("New Name", 6);
        var updated = restTemplate.exchange(baseUrl() + "/" + created.id(),
            HttpMethod.PUT,
            new HttpEntity<>(updateReq),
            PlayerDto.PlayerResponse.class).getBody();

        assertThat(updated.name()).isEqualTo("New Name");
        assertThat(updated.jerseyNumber()).isEqualTo(6);
    }

    @Test
    void deactivatePlayer_setsActiveToFalse() {
        var created = restTemplate.postForEntity(baseUrl(),
            new PlayerDto.CreatePlayerRequest("Player", 11), PlayerDto.PlayerResponse.class).getBody();

        var deactivated = restTemplate.exchange(
            baseUrl() + "/" + created.id() + "/deactivate",
            HttpMethod.PATCH, null, PlayerDto.PlayerResponse.class).getBody();

        assertThat(deactivated.active()).isFalse();
    }

    @Test
    void deactivatedPlayer_stillAppearsInGetAll() {
        var created = restTemplate.postForEntity(baseUrl(),
            new PlayerDto.CreatePlayerRequest("Player", 12), PlayerDto.PlayerResponse.class).getBody();
        restTemplate.exchange(baseUrl() + "/" + created.id() + "/deactivate",
            HttpMethod.PATCH, null, PlayerDto.PlayerResponse.class);

        var all = restTemplate.exchange(baseUrl(), HttpMethod.GET, null,
            new ParameterizedTypeReference<List<PlayerDto.PlayerResponse>>() {}).getBody();

        assertThat(all).hasSize(1);
        assertThat(all.get(0).active()).isFalse();
    }

    @Test
    void createPlayer_withNameAndJerseyOnly_returns201WithoutPositions() {
        var body = Map.of("name", "Alice Smith", "jerseyNumber", 10);
        var response = restTemplate.postForEntity(baseUrl(), body, Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().get("name")).isEqualTo("Alice Smith");
        assertThat(response.getBody().get("jerseyNumber")).isEqualTo(10);
        assertThat(response.getBody().get("active")).isEqualTo(true);
        assertThat(response.getBody()).doesNotContainKey("positions");
    }

    @Test
    void updatePlayer_ignoresStalePositionsField() {
        var created = restTemplate.postForEntity(baseUrl(),
            Map.of("name", "Old Name", "jerseyNumber", 5), Map.class);
        assertThat(created.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        Object id = created.getBody().get("id");

        // A stale client bundle may still send positions; Jackson drops the unknown property.
        var staleBody = Map.of("name", "New Name", "jerseyNumber", 6, "positions", List.of("ST"));
        var updated = restTemplate.exchange(baseUrl() + "/" + id,
            HttpMethod.PUT, new HttpEntity<>(staleBody), Map.class);

        assertThat(updated.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(updated.getBody().get("name")).isEqualTo("New Name");
        assertThat(updated.getBody()).doesNotContainKey("positions");
    }

    @Test
    void getAll_lastAppeared_isLatestMatchDateWithRecordedMinutes() {
        seedActivity();

        var byName = getAllByName();

        // Latest played match is 2026-03-21; match 5 (2026-04-01) had 0 minutes (D-01).
        assertThat(byName.get("Regular")).containsEntry("lastAppeared", "2026-03-21");
        // A null-season tournament still counts for lastAppeared (D-02).
        assertThat(byName.get("NullSeasonOnly")).containsEntry("lastAppeared", "2026-04-01");
        // Squad membership and 0 minutes never count (D-01).
        assertThat(byName.get("UnusedSub")).containsEntry("lastAppeared", null);
        assertThat(byName.get("SquadOnly")).containsEntry("lastAppeared", null);
        assertThat(byName.get("Never")).containsEntry("lastAppeared", null);
    }

    @Test
    void getAll_joinedSeason_isLowestNonNullSeasonOfAnySquad() {
        seedActivity();

        var byName = getAllByName();

        // Fall Cup 2024-25 is lower than Spring League 2025-26; the null-season Friendly is ignored (D-09).
        assertThat(byName.get("Regular")).containsEntry("joinedSeason", "2024-25");
        // A squad with 0 minutes still counts (D-10).
        assertThat(byName.get("UnusedSub")).containsEntry("joinedSeason", "2025-26");
        // The SCHEDULED match's squad counts (D-10).
        assertThat(byName.get("SquadOnly")).containsEntry("joinedSeason", "2025-26");
        // Only a null-season tournament, and no squad at all, both read null (D-09, D-11).
        assertThat(byName.get("NullSeasonOnly")).containsEntry("joinedSeason", null);
        assertThat(byName.get("Never")).containsEntry("joinedSeason", null);
    }

    @Test
    void getAll_lastSeasonPositionMinutes_isEachPlayersOwnLastSeason() {
        seedPositionMinutes();

        var byName = getAllByName();

        // D-127-01/02/05: Current's last season is 2025-26 (2024-25 GK 60 is absent). CB sums Winter
        // League's 30 and Spring Cup's 20, which share the season string. His 2026-27 stats row has no
        // position rows, so 2026-27 is not his last season. Minutes descending.
        assertThat(lastSeasonMinutes(byName, "Current"))
            .extracting(m -> m.get("position"), m -> m.get("minutes"))
            .containsExactly(tuple("CB", 50), tuple("CM", 40), tuple("ST", 10));
        // ROADMAP criteria 2 and 4: Lapsed is scored on his own last season 2024-25, not Current's.
        assertThat(lastSeasonMinutes(byName, "Lapsed"))
            .extracting(m -> m.get("position"), m -> m.get("minutes"))
            .containsExactly(tuple("LB", 45), tuple("CM", 15));
    }

    @Test
    void getAll_lastSeasonPositionMinutes_ignoresNullSeasonNextToARealSeason() {
        seedPositionMinutes();

        var byName = getAllByName();

        // D-127-03: the null-season Friendly's GK 80 is larger but never joins a real season's totals.
        assertThat(lastSeasonMinutes(byName, "MixedNull"))
            .extracting(m -> m.get("position"), m -> m.get("minutes"))
            .containsExactly(tuple("RB", 25));
    }

    @Test
    void getAll_lastSeasonPositionMinutes_fallsBackToAllMinutesWhenEverySeasonIsNull() {
        seedPositionMinutes();

        var byName = getAllByName();

        // D-127-04: a player whose minutes are all null-season is scored on all of them, not left empty.
        assertThat(lastSeasonMinutes(byName, "NullOnly"))
            .extracting(m -> m.get("position"), m -> m.get("minutes"))
            .containsExactly(tuple("ST", 70));
    }

    @Test
    void getAll_lastSeasonPositionMinutes_countsOnlyRecordedMinutes() {
        seedPositionMinutes();

        var byName = getAllByName();

        // ROST-25: a 2025-26 row of ST 0 is not a recorded minute, so 2024-25 stays ZeroLatest's last season.
        assertThat(lastSeasonMinutes(byName, "ZeroLatest"))
            .extracting(m -> m.get("position"), m -> m.get("minutes"))
            .containsExactly(tuple("CM", 30));
        // ROADMAP criterion 2: no minutes at all reads an empty list, never null or absent.
        assertThat(byName.get("Never")).containsEntry("lastSeasonPositionMinutes", List.of());
    }

    @Test
    void getById_carriesLastAppearedAndJoinedSeason() {
        long regularId = seedActivity().get("Regular");

        var fetched = restTemplate.getForEntity(baseUrl() + "/" + regularId, Map.class).getBody();
        assertThat(fetched).containsEntry("lastAppeared", "2026-03-21");
        assertThat(fetched).containsEntry("joinedSeason", "2024-25");

        var deactivated = restTemplate.exchange(baseUrl() + "/" + regularId + "/deactivate",
            HttpMethod.PATCH, null, Map.class).getBody();
        assertThat(deactivated).containsEntry("lastAppeared", "2026-03-21");
        assertThat(deactivated).containsEntry("joinedSeason", "2024-25");
    }

    @Test
    void v18_dropsPlayerPositionsTable() {
        Boolean tableGone = jdbcTemplate.queryForObject(
            "SELECT to_regclass('public.player_positions') IS NULL", Boolean.class);
        Integer applied = jdbcTemplate.queryForObject(
            "SELECT count(*) FROM flyway_schema_history WHERE version = '18' AND success", Integer.class);

        assertThat(tableGone).isTrue();
        assertThat(applied).isEqualTo(1);
    }

    @Test
    void getPlayer_notFound_returns404() {
        var response = restTemplate.exchange(baseUrl() + "/99999",
            HttpMethod.GET, null, Map.class);
        // GET /api/players/99999 — not a mapped endpoint, returns 404 via Spring default
        // (No single-player GET endpoint; test deactivate with missing id instead)
        var deactivateResponse = restTemplate.exchange(
            baseUrl() + "/99999/deactivate", HttpMethod.PATCH, null, Map.class);
        assertThat(deactivateResponse.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
    }
}
