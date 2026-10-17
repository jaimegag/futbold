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
import java.util.Set;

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
    void cleanUp(@Autowired PlayerRepository repo) {
        repo.deleteAll();
    }

    @Test
    void createPlayer_returnsCreatedWithId() {
        var req = new PlayerDto.CreatePlayerRequest("Alice Smith", 10, Set.of("ST", "LM"));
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
        restTemplate.postForEntity(baseUrl(), new PlayerDto.CreatePlayerRequest("Bob", 9, Set.of("CM")), PlayerDto.PlayerResponse.class);
        restTemplate.postForEntity(baseUrl(), new PlayerDto.CreatePlayerRequest("Alice", 3, Set.of("GK")), PlayerDto.PlayerResponse.class);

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
        restTemplate.postForEntity(baseUrl(), new PlayerDto.CreatePlayerRequest("Player1", 7, Set.of("CB")), PlayerDto.PlayerResponse.class);
        var second = restTemplate.postForEntity(baseUrl(), new PlayerDto.CreatePlayerRequest("Player2", 7, Set.of("LB")), Map.class);

        assertThat(second.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
    }

    @Test
    void updatePlayer_changesNameAndJersey() {
        var created = restTemplate.postForEntity(baseUrl(),
            new PlayerDto.CreatePlayerRequest("Old Name", 5, Set.of("CM")), PlayerDto.PlayerResponse.class).getBody();

        var updateReq = new PlayerDto.UpdatePlayerRequest("New Name", 6, Set.of("CAM"));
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
            new PlayerDto.CreatePlayerRequest("Player", 11, Set.of("GK")), PlayerDto.PlayerResponse.class).getBody();

        var deactivated = restTemplate.exchange(
            baseUrl() + "/" + created.id() + "/deactivate",
            HttpMethod.PATCH, null, PlayerDto.PlayerResponse.class).getBody();

        assertThat(deactivated.active()).isFalse();
    }

    @Test
    void deactivatedPlayer_stillAppearsInGetAll() {
        var created = restTemplate.postForEntity(baseUrl(),
            new PlayerDto.CreatePlayerRequest("Player", 12, Set.of("ST")), PlayerDto.PlayerResponse.class).getBody();
        restTemplate.exchange(baseUrl() + "/" + created.id() + "/deactivate",
            HttpMethod.PATCH, null, PlayerDto.PlayerResponse.class);

        var all = restTemplate.exchange(baseUrl(), HttpMethod.GET, null,
            new ParameterizedTypeReference<List<PlayerDto.PlayerResponse>>() {}).getBody();

        assertThat(all).hasSize(1);
        assertThat(all.get(0).active()).isFalse();
    }

    @Test
    void createPlayer_returnsPositionsInCanonicalOrder() {
        // D-99-04: positions come back sorted by enum ordinal (pitch order), not the order
        // supplied on input and not alphabetical. GK, LB, CDM, ST is the canonical (enum-ordinal)
        // order for this fixture; alphabetical order would be CDM, GK, LB, ST — the two differ,
        // so this assertion fails if toResponse() ever sorts after mapping to name instead of
        // before (which would produce the alphabetical order silently).
        var req = new PlayerDto.CreatePlayerRequest("Position Order Player", 21, Set.of("ST", "GK", "CDM", "LB"));
        var response = restTemplate.postForEntity(baseUrl(), req, PlayerDto.PlayerResponse.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().positions()).containsExactly("GK", "LB", "CDM", "ST");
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
