package com.futbold.tournament;

import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers(disabledWithoutDocker = true)
class TournamentControllerIT {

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

    @LocalServerPort
    int port;

    private String baseUrl() {
        return "http://localhost:" + port + "/api/tournaments";
    }

    @BeforeEach
    void cleanUp(@Autowired TournamentRepository repo) {
        repo.deleteAll();
    }

    @Test
    void createTournament_returnsCreated() {
        var req = new TournamentDto.CreateTournamentRequest(
            "Liga Local", "LEAGUE", "2025-26", null, null, 90);
        var response = restTemplate.postForEntity(baseUrl(), req, TournamentDto.TournamentResponse.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().id()).isNotNull();
        assertThat(response.getBody().name()).isEqualTo("Liga Local");
        assertThat(response.getBody().format()).isEqualTo("LEAGUE");
        assertThat(response.getBody().season()).isEqualTo("2025-26");
    }

    @Test
    void getTournament_notFound_returns404() {
        var response = restTemplate.exchange(
            baseUrl() + "/99999", HttpMethod.GET, null, Map.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    void updateTournament_updatesFields() {
        var created = restTemplate.postForEntity(baseUrl(),
            new TournamentDto.CreateTournamentRequest("Copa Regional", "CUP", "2025", null, null, 90),
            TournamentDto.TournamentResponse.class).getBody();

        var updateReq = new TournamentDto.UpdateTournamentRequest(
            "Copa Nacional", "CUP", "2025-26",
            LocalDate.of(2025, 1, 10), LocalDate.of(2025, 6, 30), 90);
        var updated = restTemplate.exchange(baseUrl() + "/" + created.id(),
            HttpMethod.PUT,
            new HttpEntity<>(updateReq),
            TournamentDto.TournamentResponse.class).getBody();

        assertThat(updated.name()).isEqualTo("Copa Nacional");
        assertThat(updated.season()).isEqualTo("2025-26");
        assertThat(updated.startDate()).isEqualTo(LocalDate.of(2025, 1, 10));
        assertThat(updated.endDate()).isEqualTo(LocalDate.of(2025, 6, 30));
    }

    @Test
    void deleteTournament_returns204() {
        var created = restTemplate.postForEntity(baseUrl(),
            new TournamentDto.CreateTournamentRequest("Torneo Amistoso", "CUP", null, null, null, 90),
            TournamentDto.TournamentResponse.class).getBody();

        var deleteResponse = restTemplate.exchange(
            baseUrl() + "/" + created.id(), HttpMethod.DELETE, null, Void.class);
        assertThat(deleteResponse.getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);

        // Confirm deletion
        var getResponse = restTemplate.exchange(
            baseUrl() + "/" + created.id(), HttpMethod.GET, null, Map.class);
        assertThat(getResponse.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    void createTournament_missingName_returns400() {
        var req = new TournamentDto.CreateTournamentRequest(
            "", "LEAGUE", "2025-26", null, null, 90);
        var response = restTemplate.postForEntity(baseUrl(), req, Map.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    void createTournament_invalidFormat_returns400() {
        var req = new TournamentDto.CreateTournamentRequest(
            "Liga Local", "INVALID", "2025-26", null, null, 90);
        var response = restTemplate.postForEntity(baseUrl(), req, Map.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    void getAllTournaments_returnsEmptyList() {
        var response = restTemplate.exchange(baseUrl(), HttpMethod.GET, null,
            new ParameterizedTypeReference<List<TournamentDto.TournamentResponse>>() {});
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isEmpty();
    }
}
