package com.futbold.tournament;

import com.futbold.match.Match;
import com.futbold.match.MatchRepository;
import org.junit.jupiter.api.*;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.dao.DataIntegrityViolationException;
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
@Testcontainers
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

    @Autowired
    MatchRepository matchRepository;

    @Autowired
    TournamentRepository tournamentRepository;

    @BeforeEach
    void cleanUp(@Autowired MatchRepository matchRepo, @Autowired TournamentRepository repo) {
        matchRepo.deleteAll();
        repo.deleteAll();
    }

    @Test
    void createTournament_returnsCreated() {
        var req = new TournamentDto.CreateTournamentRequest(
            "Liga Local", "LEAGUE", "2025-26", null, null, 90, 9);
        var response = restTemplate.postForEntity(baseUrl(), req, TournamentDto.TournamentResponse.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().id()).isNotNull();
        assertThat(response.getBody().name()).isEqualTo("Liga Local");
        assertThat(response.getBody().format()).isEqualTo("LEAGUE");
        assertThat(response.getBody().season()).isEqualTo("2025-26");
        assertThat(response.getBody().squadSize()).isEqualTo(9);
    }

    @Test
    void createTournament_missingSquadSize_returns400() {
        var req = new TournamentDto.CreateTournamentRequest(
            "Liga Local", "LEAGUE", "2025-26", null, null, 90, null);
        var response = restTemplate.postForEntity(baseUrl(), req, Map.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    void createTournament_invalidSquadSize_returns400() {
        var req = new TournamentDto.CreateTournamentRequest(
            "Liga Local", "LEAGUE", "2025-26", null, null, 90, 8);
        var response = restTemplate.postForEntity(baseUrl(), req, Map.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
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
            new TournamentDto.CreateTournamentRequest("Copa Regional", "CUP", "2025", null, null, 90, 9),
            TournamentDto.TournamentResponse.class).getBody();

        var updateReq = new TournamentDto.UpdateTournamentRequest(
            "Copa Nacional", "CUP", "2025-26",
            LocalDate.of(2025, 1, 10), LocalDate.of(2025, 6, 30), 90, 11);
        var updated = restTemplate.exchange(baseUrl() + "/" + created.id(),
            HttpMethod.PUT,
            new HttpEntity<>(updateReq),
            TournamentDto.TournamentResponse.class).getBody();

        assertThat(updated.name()).isEqualTo("Copa Nacional");
        assertThat(updated.season()).isEqualTo("2025-26");
        assertThat(updated.startDate()).isEqualTo(LocalDate.of(2025, 1, 10));
        assertThat(updated.endDate()).isEqualTo(LocalDate.of(2025, 6, 30));
        assertThat(updated.squadSize()).isEqualTo(11);
    }

    // D-117-14 / review IN-01: a non-9v9 match holds a NULL formation (D-117-02), so editing a
    // tournament's squad size away from 9 clears the formation on that tournament's matches only.
    // 7 -> 9 leaves NULL, which D-117-13's fallback reads as 1-2-1-2-2-1 at the next import.
    @ParameterizedTest(name = "{0} -> {1}")
    @CsvSource(value = {"9, 7, NULL", "9, 11, NULL", "9, 9, 1-3-2-3", "7, 9, NULL"}, nullValues = "NULL")
    void updateTournament_squadSizeEdit_clearsFormationOnlyWhenLeavingNine(
            int from, int to, String expectedFormationOfA) {
        var a = restTemplate.postForEntity(baseUrl(),
            new TournamentDto.CreateTournamentRequest("Torneo A", "LEAGUE", "2025", null, null, 90, from),
            TournamentDto.TournamentResponse.class).getBody();
        var b = restTemplate.postForEntity(baseUrl(),
            new TournamentDto.CreateTournamentRequest("Torneo B", "LEAGUE", "2025", null, null, 90, 9),
            TournamentDto.TournamentResponse.class).getBody();
        Match matchOfA = matchRepository.save(Match.builder()
            .tournament(tournamentRepository.getReferenceById(a.id()))
            .matchDate(LocalDate.of(2025, 3, 1)).opponent("Rival A")
            .formation(from == 9 ? "1-3-2-3" : null).build());
        Match matchOfB = matchRepository.save(Match.builder()
            .tournament(tournamentRepository.getReferenceById(b.id()))
            .matchDate(LocalDate.of(2025, 3, 2)).opponent("Rival B")
            .formation("1-3-2-3").build());

        var updateReq = new TournamentDto.UpdateTournamentRequest(
            "Torneo A", "LEAGUE", "2025", null, null, 90, to);
        var response = restTemplate.exchange(baseUrl() + "/" + a.id(),
            HttpMethod.PUT, new HttpEntity<>(updateReq), TournamentDto.TournamentResponse.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody().squadSize()).isEqualTo(to);
        assertThat(matchRepository.findById(matchOfA.getId()).orElseThrow().getFormation())
            .isEqualTo(expectedFormationOfA);
        assertThat(matchRepository.findById(matchOfB.getId()).orElseThrow().getFormation())
            .isEqualTo("1-3-2-3");
    }

    @Test
    void updateTournament_missingSquadSize_returns400() {
        var created = restTemplate.postForEntity(baseUrl(),
            new TournamentDto.CreateTournamentRequest("Copa Regional", "CUP", "2025", null, null, 90, 9),
            TournamentDto.TournamentResponse.class).getBody();

        var updateReq = new TournamentDto.UpdateTournamentRequest(
            "Copa Nacional", "CUP", "2025-26",
            LocalDate.of(2025, 1, 10), LocalDate.of(2025, 6, 30), 90, null);
        var updated = restTemplate.exchange(baseUrl() + "/" + created.id(),
            HttpMethod.PUT,
            new HttpEntity<>(updateReq),
            Map.class);

        assertThat(updated.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    void deleteTournament_returns204() {
        var created = restTemplate.postForEntity(baseUrl(),
            new TournamentDto.CreateTournamentRequest("Torneo Amistoso", "CUP", null, null, null, 90, 7),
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
            "", "LEAGUE", "2025-26", null, null, 90, 9);
        var response = restTemplate.postForEntity(baseUrl(), req, Map.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    void createTournament_invalidFormat_returns400() {
        var req = new TournamentDto.CreateTournamentRequest(
            "Liga Local", "INVALID", "2025-26", null, null, 90, 9);
        var response = restTemplate.postForEntity(baseUrl(), req, Map.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    @SuppressWarnings("unchecked")
    void activateTournament_setsIsActiveTrue_returns200() {
        var created = restTemplate.postForEntity(baseUrl(),
            new TournamentDto.CreateTournamentRequest("Liga Local", "LEAGUE", "2025-26", null, null, 90, 9),
            TournamentDto.TournamentResponse.class).getBody();

        var response = restTemplate.exchange(baseUrl() + "/" + created.id() + "/activate",
            HttpMethod.PATCH, null, TournamentDto.TournamentResponse.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().isActive()).isTrue();

        // Pins the wire name against the Jackson boolean-naming trap — must be a raw
        // key-presence assertion on the Map, not a typed-record read. Re-activating (a
        // no-op state transition) is used so this second call reads real, current data
        // rather than a fixture, without needing a separate GET endpoint.
        var rawResponse = restTemplate.exchange(baseUrl() + "/" + created.id() + "/activate",
            HttpMethod.PATCH, null, Map.class);
        assertThat(rawResponse.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(rawResponse.getBody()).containsKey("isActive");
    }

    @Test
    void activateTournament_clearsPreviouslyActive() {
        var tournamentA = restTemplate.postForEntity(baseUrl(),
            new TournamentDto.CreateTournamentRequest("Tournament A", "LEAGUE", "2025-26", null, null, 90, 9),
            TournamentDto.TournamentResponse.class).getBody();
        var tournamentB = restTemplate.postForEntity(baseUrl(),
            new TournamentDto.CreateTournamentRequest("Tournament B", "LEAGUE", "2025-26", null, null, 90, 9),
            TournamentDto.TournamentResponse.class).getBody();

        restTemplate.exchange(baseUrl() + "/" + tournamentA.id() + "/activate",
            HttpMethod.PATCH, null, TournamentDto.TournamentResponse.class);
        restTemplate.exchange(baseUrl() + "/" + tournamentB.id() + "/activate",
            HttpMethod.PATCH, null, TournamentDto.TournamentResponse.class);

        var listResponse = restTemplate.exchange(baseUrl(), HttpMethod.GET, null,
            new ParameterizedTypeReference<List<TournamentDto.TournamentResponse>>() {});
        List<TournamentDto.TournamentResponse> all = listResponse.getBody();

        long activeCount = all.stream().filter(TournamentDto.TournamentResponse::isActive).count();
        assertThat(activeCount).isEqualTo(1);
        assertThat(all.stream().filter(TournamentDto.TournamentResponse::isActive).findFirst().get().id())
            .isEqualTo(tournamentB.id());
    }

    @Test
    void deactivateTournament_clearsFlag_returns200() {
        var created = restTemplate.postForEntity(baseUrl(),
            new TournamentDto.CreateTournamentRequest("Liga Local", "LEAGUE", "2025-26", null, null, 90, 9),
            TournamentDto.TournamentResponse.class).getBody();

        restTemplate.exchange(baseUrl() + "/" + created.id() + "/activate",
            HttpMethod.PATCH, null, TournamentDto.TournamentResponse.class);

        var response = restTemplate.exchange(baseUrl() + "/" + created.id() + "/deactivate",
            HttpMethod.PATCH, null, TournamentDto.TournamentResponse.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody().isActive()).isFalse();

        // D-02: "no tournament is active" must stay reachable after the first activation.
        var listResponse = restTemplate.exchange(baseUrl(), HttpMethod.GET, null,
            new ParameterizedTypeReference<List<TournamentDto.TournamentResponse>>() {});
        assertThat(listResponse.getBody()).noneMatch(TournamentDto.TournamentResponse::isActive);
    }

    @Test
    void secondActiveRowIsRejectedByTheDatabase(@Autowired TournamentRepository repo) {
        var tournamentA = restTemplate.postForEntity(baseUrl(),
            new TournamentDto.CreateTournamentRequest("Tournament A", "LEAGUE", "2025-26", null, null, 90, 9),
            TournamentDto.TournamentResponse.class).getBody();
        var tournamentB = restTemplate.postForEntity(baseUrl(),
            new TournamentDto.CreateTournamentRequest("Tournament B", "LEAGUE", "2025-26", null, null, 90, 9),
            TournamentDto.TournamentResponse.class).getBody();

        restTemplate.exchange(baseUrl() + "/" + tournamentA.id() + "/activate",
            HttpMethod.PATCH, null, TournamentDto.TournamentResponse.class);

        // Bypass TournamentService.activate entirely — write straight through the
        // repository to prove the V15 partial unique index itself rejects a second
        // active row, not just the service's clear-then-set logic.
        Tournament tournamentBEntity = repo.findById(tournamentB.id()).orElseThrow();
        tournamentBEntity.setActive(true);
        assertThatThrownBy(() -> repo.saveAndFlush(tournamentBEntity))
            .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void getAllTournaments_returnsEmptyList() {
        var response = restTemplate.exchange(baseUrl(), HttpMethod.GET, null,
            new ParameterizedTypeReference<List<TournamentDto.TournamentResponse>>() {});
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isEmpty();
    }

    // --- External match penalty validation tests ---

    private Long createCupTournament() {
        var req = new TournamentDto.CreateTournamentRequest(
            "Copa Test", "CUP", "2025-26", null, null, 90, 9);
        return restTemplate.postForEntity(baseUrl(), req, TournamentDto.TournamentResponse.class)
            .getBody().id();
    }

    @Test
    @SuppressWarnings("unchecked")
    void createExternalMatch_penaltiesOnNonTiedRegulation_returns400() {
        Long tournamentId = createCupTournament();

        // home 3 - away 1 with penalty scores — must be rejected
        var req = new TournamentDto.CreateExternalMatchRequest(
            "SEMI_FINAL", "TeamA", "TeamB", 3, 1, 5, 4);
        var response = restTemplate.postForEntity(
            baseUrl() + "/" + tournamentId + "/bracket/external", req, Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    @SuppressWarnings("unchecked")
    void createExternalMatch_equalPenalties_returns400() {
        Long tournamentId = createCupTournament();

        // tied 2-2 regulation with equal penalties 3-3 — must be rejected
        var req = new TournamentDto.CreateExternalMatchRequest(
            "FINAL", "TeamA", "TeamB", 2, 2, 3, 3);
        var response = restTemplate.postForEntity(
            baseUrl() + "/" + tournamentId + "/bracket/external", req, Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    @SuppressWarnings("unchecked")
    void createExternalMatch_validPenalties_returns201() {
        Long tournamentId = createCupTournament();

        // tied 2-2 regulation with valid penalties 5-4 — must be accepted
        var req = new TournamentDto.CreateExternalMatchRequest(
            "FINAL", "TeamA", "TeamB", 2, 2, 5, 4);
        var response = restTemplate.postForEntity(
            baseUrl() + "/" + tournamentId + "/bracket/external", req, Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody().get("homePenalty")).isEqualTo(5);
        assertThat(response.getBody().get("awayPenalty")).isEqualTo(4);
    }

    @Test
    @SuppressWarnings("unchecked")
    void updateExternalMatch_penaltiesOnNonTiedRegulation_returns400() {
        Long tournamentId = createCupTournament();

        // Create a valid external match first
        var createReq = new TournamentDto.CreateExternalMatchRequest(
            "SEMI_FINAL", "TeamA", "TeamB", 1, 0, null, null);
        var createResp = restTemplate.postForEntity(
            baseUrl() + "/" + tournamentId + "/bracket/external", createReq, Map.class);
        assertThat(createResp.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        Long matchId = ((Number) createResp.getBody().get("id")).longValue();

        // Now try to update with penalties on a non-tied score — must be rejected
        var updateReq = new TournamentDto.UpdateExternalMatchRequest(
            "SEMI_FINAL", "TeamA", "TeamB", 3, 1, 5, 4);
        var updateResp = restTemplate.exchange(
            baseUrl() + "/" + tournamentId + "/bracket/external/" + matchId,
            HttpMethod.PUT, new HttpEntity<>(updateReq), Map.class);

        assertThat(updateResp.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    @SuppressWarnings("unchecked")
    void updateExternalMatch_stalePenaltiesCleared_whenRegulationBecomesNonTied() {
        Long tournamentId = createCupTournament();

        // Create a tied match with valid penalties
        var createReq = new TournamentDto.CreateExternalMatchRequest(
            "FINAL", "TeamA", "TeamB", 2, 2, 5, 4);
        var createResp = restTemplate.postForEntity(
            baseUrl() + "/" + tournamentId + "/bracket/external", createReq, Map.class);
        assertThat(createResp.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        Long matchId = ((Number) createResp.getBody().get("id")).longValue();

        // Update to a non-tied score (no penalty in request) — stale penalties must be cleared
        var updateReq = new TournamentDto.UpdateExternalMatchRequest(
            "FINAL", "TeamA", "TeamB", 3, 1, null, null);
        var updateResp = restTemplate.exchange(
            baseUrl() + "/" + tournamentId + "/bracket/external/" + matchId,
            HttpMethod.PUT, new HttpEntity<>(updateReq), Map.class);

        assertThat(updateResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(updateResp.getBody().get("homePenalty")).isNull();
        assertThat(updateResp.getBody().get("awayPenalty")).isNull();
    }
}
