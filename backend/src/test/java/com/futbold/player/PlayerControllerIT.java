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
        jdbcTemplate.execute("""
            INSERT INTO tournaments (id, name, format, season) VALUES
              (1, 'Spring League', 'LEAGUE', '2025-26'),
              (2, 'Fall Cup',      'CUP',    '2024-25'),
              (3, 'Friendly',      'LEAGUE', NULL)
            """);
        jdbcTemplate.execute("""
            INSERT INTO matches (id, tournament_id, match_date, opponent, status) VALUES
              (1, 1, DATE '2026-03-14', 'Opp A', 'COMPLETED'),
              (2, 2, DATE '2025-10-04', 'Opp B', 'COMPLETED'),
              (3, 1, DATE '2026-03-21', 'Opp C', 'COMPLETED'),
              (4, 1, DATE '2026-05-10', 'Opp D', 'SCHEDULED'),
              (5, 3, DATE '2026-04-01', 'Opp E', 'COMPLETED')
            """);
        long regular = ids.get("Regular");
        long unusedSub = ids.get("UnusedSub");
        long squadOnly = ids.get("SquadOnly");
        long nullSeasonOnly = ids.get("NullSeasonOnly");
        jdbcTemplate.update("""
            INSERT INTO match_squads (match_id, player_id) VALUES
              (1, ?), (2, ?), (3, ?), (5, ?), (3, ?), (4, ?), (5, ?)
            """, regular, regular, regular, regular, unusedSub, squadOnly, nullSeasonOnly);
        // Match 3 is inserted before match 1 so the latest date is not the latest insert.
        jdbcTemplate.update("""
            INSERT INTO player_match_stats (match_id, player_id, minutes_played, source) VALUES
              (3, ?, 60, 'MANUAL'), (1, ?, 50, 'MANUAL'), (2, ?, 40, 'MANUAL'), (5, ?, 0, 'MANUAL'),
              (3, ?, 0, 'MANUAL'), (5, ?, 70, 'MANUAL')
            """, regular, regular, regular, regular, unusedSub, nullSeasonOnly);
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
