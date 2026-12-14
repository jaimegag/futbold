package com.futbold.match;

import com.futbold.player.PlayerDto;
import com.futbold.player.PlayerRepository;
import com.futbold.stats.StatsDto;
import com.futbold.tournament.TournamentDto;
import com.futbold.tournament.TournamentRepository;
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
import java.util.Arrays;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
class MatchControllerIT {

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
    MatchRepository matchRepository;

    @LocalServerPort
    int port;

    private String matchUrl() {
        return "http://localhost:" + port + "/api/matches";
    }

    private String tournamentUrl() {
        return "http://localhost:" + port + "/api/tournaments";
    }

    private String playerUrl() {
        return "http://localhost:" + port + "/api/players";
    }

    @BeforeEach
    void cleanUp(
            @Autowired MatchEventRepository eventRepo,
            @Autowired MatchSquadRepository squadRepo,
            @Autowired MatchRepository matchRepo,
            @Autowired TournamentRepository tournamentRepo,
            @Autowired PlayerRepository playerRepo) {
        eventRepo.deleteAll();
        squadRepo.deleteAll();
        matchRepo.deleteAll();
        tournamentRepo.deleteAll();
        playerRepo.deleteAll();
    }

    private Long createTournament() {
        var req = new TournamentDto.CreateTournamentRequest(
            "Liga Test", "LEAGUE", "2025-26", null, null, 90, 9);
        return restTemplate.postForEntity(tournamentUrl(), req, TournamentDto.TournamentResponse.class)
            .getBody().id();
    }

    private Long createCupTournament() {
        var req = new TournamentDto.CreateTournamentRequest(
            "Cup Test", "CUP", "2025-26", null, null, 90, 9);
        return restTemplate.postForEntity(tournamentUrl(), req, TournamentDto.TournamentResponse.class)
            .getBody().id();
    }

    private Long createPlayer(String name, int jersey) {
        var req = new PlayerDto.CreatePlayerRequest(name, jersey);
        return restTemplate.postForEntity(playerUrl(), req, PlayerDto.PlayerResponse.class)
            .getBody().id();
    }

    @Test
    void createMatch_returnsCreated() {
        Long tournamentId = createTournament();

        var req = new MatchDto.CreateMatchRequest(
            tournamentId, LocalDate.of(2025, 10, 15), "FC Rival", null, null, null);
        var response = restTemplate.postForEntity(matchUrl(), req, MatchDto.MatchResponse.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().id()).isNotNull();
        assertThat(response.getBody().opponent()).isEqualTo("FC Rival");
        assertThat(response.getBody().status()).isEqualTo("SCHEDULED");
        assertThat(response.getBody().result()).isNull();
        assertThat(response.getBody().goalsFor()).isNull();
        assertThat(response.getBody().goalsAgainst()).isNull();
    }

    // D-117-02 / D-117-03 / D-117-11: a match created through the match form stores no formation
    // (null); only import sets it (stood in for here by the repository); the API reads it back; and a
    // match-form PUT edit never changes it.
    @Test
    void matchResponse_carriesStoredFormation_andTheMatchFormNeverChangesIt() {
        Long tournamentId = createTournament();

        var created = restTemplate.postForEntity(matchUrl(),
            new MatchDto.CreateMatchRequest(tournamentId, LocalDate.of(2025, 11, 1), "Formation FC", null, null, null),
            MatchDto.MatchResponse.class);
        assertThat(created.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        Long matchId = created.getBody().id();
        assertThat(created.getBody().formation()).isNull();

        // Stand-in for the import write that plan 02 adds.
        Match stored = matchRepository.findById(matchId).orElseThrow();
        stored.setFormation("1-3-2-3");
        matchRepository.save(stored);

        var one = restTemplate.getForEntity(matchUrl() + "/" + matchId, MatchDto.MatchResponse.class);
        assertThat(one.getBody().formation()).isEqualTo("1-3-2-3");

        var all = restTemplate.exchange(matchUrl(), HttpMethod.GET, null,
            new ParameterizedTypeReference<List<MatchDto.MatchResponse>>() {});
        assertThat(all.getBody()).filteredOn(m -> m.id().equals(matchId))
            .singleElement().extracting(MatchDto.MatchResponse::formation).isEqualTo("1-3-2-3");

        var put = restTemplate.exchange(matchUrl() + "/" + matchId, HttpMethod.PUT,
            new HttpEntity<>(new MatchDto.UpdateMatchRequest(
                LocalDate.of(2025, 11, 2), "Formation FC Renamed", null, null, null)),
            MatchDto.MatchResponse.class);
        assertThat(put.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(put.getBody().opponent()).isEqualTo("Formation FC Renamed");
        assertThat(put.getBody().formation()).isEqualTo("1-3-2-3");

        var again = restTemplate.getForEntity(matchUrl() + "/" + matchId, MatchDto.MatchResponse.class);
        assertThat(again.getBody().formation()).isEqualTo("1-3-2-3");
    }

    @Test
    void getMatch_withTournamentName() {
        Long tournamentId = createTournament();
        var req = new MatchDto.CreateMatchRequest(
            tournamentId, LocalDate.of(2025, 10, 20), "Deportivo FC", "Home Stadium", "HOME", null);
        Long matchId = restTemplate.postForEntity(matchUrl(), req, MatchDto.MatchResponse.class)
            .getBody().id();

        var response = restTemplate.getForEntity(matchUrl() + "/" + matchId, MatchDto.MatchResponse.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody().tournamentName()).isEqualTo("Liga Test");
        assertThat(response.getBody().homeAway()).isEqualTo("HOME");
        assertThat(response.getBody().venue()).isEqualTo("Home Stadium");
    }

    @Test
    void getAllMatches_returnsList() {
        Long tournamentId = createTournament();
        restTemplate.postForEntity(matchUrl(),
            new MatchDto.CreateMatchRequest(tournamentId, LocalDate.of(2025, 10, 1), "Club A", null, null, null),
            MatchDto.MatchResponse.class);
        restTemplate.postForEntity(matchUrl(),
            new MatchDto.CreateMatchRequest(tournamentId, LocalDate.of(2025, 10, 8), "Club B", null, null, null),
            MatchDto.MatchResponse.class);

        var response = restTemplate.exchange(matchUrl(), HttpMethod.GET, null,
            new ParameterizedTypeReference<List<MatchDto.MatchResponse>>() {});

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).hasSize(2);
        // All entries have tournamentName embedded
        response.getBody().forEach(m -> assertThat(m.tournamentName()).isEqualTo("Liga Test"));
    }

    @Test
    void updateScore_derivesResult() {
        Long tournamentId = createTournament();
        Long matchId = restTemplate.postForEntity(matchUrl(),
            new MatchDto.CreateMatchRequest(tournamentId, LocalDate.of(2025, 10, 15), "FC Rival", null, null, null),
            MatchDto.MatchResponse.class).getBody().id();

        // Update score — status stays SCHEDULED, result should be null
        var scoreReq = new MatchDto.UpdateScoreRequest(2, 1, null, null);
        var scoreResp = restTemplate.exchange(matchUrl() + "/" + matchId + "/score",
            HttpMethod.PATCH, new HttpEntity<>(scoreReq), MatchDto.MatchResponse.class);

        assertThat(scoreResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(scoreResp.getBody().goalsFor()).isEqualTo(2);
        assertThat(scoreResp.getBody().goalsAgainst()).isEqualTo(1);
        assertThat(scoreResp.getBody().status()).isEqualTo("SCHEDULED");
        assertThat(scoreResp.getBody().result()).isNull(); // Not COMPLETED yet

        // Now set status to COMPLETED
        var statusReq = new MatchDto.UpdateStatusRequest("COMPLETED");
        var statusResp = restTemplate.exchange(matchUrl() + "/" + matchId + "/status",
            HttpMethod.PATCH, new HttpEntity<>(statusReq), MatchDto.MatchResponse.class);

        assertThat(statusResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(statusResp.getBody().status()).isEqualTo("COMPLETED");
        assertThat(statusResp.getBody().result()).isEqualTo("W"); // 2-1 = Win
    }

    @Test
    void updateStatus_manually() {
        Long tournamentId = createTournament();
        Long matchId = restTemplate.postForEntity(matchUrl(),
            new MatchDto.CreateMatchRequest(tournamentId, LocalDate.of(2025, 11, 5), "Rival", null, null, null),
            MatchDto.MatchResponse.class).getBody().id();

        var req = new MatchDto.UpdateStatusRequest("CANCELLED");
        var response = restTemplate.exchange(matchUrl() + "/" + matchId + "/status",
            HttpMethod.PATCH, new HttpEntity<>(req), MatchDto.MatchResponse.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody().status()).isEqualTo("CANCELLED");
        assertThat(response.getBody().result()).isNull();
    }

    @Test
    void updateSquad_lockedWhenCompleted() {
        Long tournamentId = createTournament();
        Long playerId = createPlayer("Carlos", 7);
        Long matchId = restTemplate.postForEntity(matchUrl(),
            new MatchDto.CreateMatchRequest(tournamentId, LocalDate.of(2025, 10, 15), "FC Rival", null, null, null),
            MatchDto.MatchResponse.class).getBody().id();

        // Complete the match
        restTemplate.exchange(matchUrl() + "/" + matchId + "/status",
            HttpMethod.PATCH, new HttpEntity<>(new MatchDto.UpdateStatusRequest("COMPLETED")),
            MatchDto.MatchResponse.class);

        // Try to update squad without unlock — should get 409
        var squadReq = new MatchDto.UpdateSquadRequest(
            List.of(new MatchDto.SquadEntryRequest(playerId, "STARTER")));
        var response = restTemplate.exchange(matchUrl() + "/" + matchId + "/squad",
            HttpMethod.PUT, new HttpEntity<>(squadReq), Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
    }

    @Test
    void updateSquad_unlocksWithParam() {
        Long tournamentId = createTournament();
        Long playerId = createPlayer("Diego", 9);
        Long matchId = restTemplate.postForEntity(matchUrl(),
            new MatchDto.CreateMatchRequest(tournamentId, LocalDate.of(2025, 10, 15), "FC Rival", null, null, null),
            MatchDto.MatchResponse.class).getBody().id();

        // Complete the match
        restTemplate.exchange(matchUrl() + "/" + matchId + "/status",
            HttpMethod.PATCH, new HttpEntity<>(new MatchDto.UpdateStatusRequest("COMPLETED")),
            MatchDto.MatchResponse.class);

        // Update squad with unlock=true — should succeed
        var squadReq = new MatchDto.UpdateSquadRequest(
            List.of(new MatchDto.SquadEntryRequest(playerId, "STARTER")));
        var response = restTemplate.exchange(
            matchUrl() + "/" + matchId + "/squad?unlock=true",
            HttpMethod.PUT, new HttpEntity<>(squadReq),
            new ParameterizedTypeReference<List<MatchDto.SquadEntryResponse>>() {});

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).hasSize(1);
        assertThat(response.getBody().get(0).playerId()).isEqualTo(playerId);
        assertThat(response.getBody().get(0).role()).isEqualTo("STARTER");
    }

    @Test
    void bulkReplaceEvents_ownGoal() {
        Long tournamentId = createTournament();
        Long matchId = restTemplate.postForEntity(matchUrl(),
            new MatchDto.CreateMatchRequest(tournamentId, LocalDate.of(2025, 10, 15), "FC Rival", null, null, null),
            MatchDto.MatchResponse.class).getBody().id();

        // Own goal: player_id null, is_own_goal = true
        var events = new MatchDto.BulkEventsRequest(List.of(
            new MatchDto.MatchEventRequest("GOAL", null, 23, null, null, true, null, null, null)
        ));
        var response = restTemplate.exchange(matchUrl() + "/" + matchId + "/events",
            HttpMethod.POST, new HttpEntity<>(events),
            new ParameterizedTypeReference<List<MatchDto.MatchEventResponse>>() {});

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).hasSize(1);
        assertThat(response.getBody().get(0).isOwnGoal()).isTrue();
        assertThat(response.getBody().get(0).playerId()).isNull();
        assertThat(response.getBody().get(0).minute()).isEqualTo(23);
    }

    @Test
    void bulkReplaceEvents_substitution() {
        Long tournamentId = createTournament();
        Long playerOnId = createPlayer("Player On", 10);
        Long playerOffId = createPlayer("Player Off", 11);
        Long matchId = restTemplate.postForEntity(matchUrl(),
            new MatchDto.CreateMatchRequest(tournamentId, LocalDate.of(2025, 10, 15), "FC Rival", null, null, null),
            MatchDto.MatchResponse.class).getBody().id();

        var events = new MatchDto.BulkEventsRequest(List.of(
            new MatchDto.MatchEventRequest("SUBSTITUTION", playerOnId, 65, null, playerOffId, false, null, null, null)
        ));
        var response = restTemplate.exchange(matchUrl() + "/" + matchId + "/events",
            HttpMethod.POST, new HttpEntity<>(events),
            new ParameterizedTypeReference<List<MatchDto.MatchEventResponse>>() {});

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).hasSize(1);
        var event = response.getBody().get(0);
        assertThat(event.eventType()).isEqualTo("SUBSTITUTION");
        assertThat(event.playerId()).isEqualTo(playerOnId);
        assertThat(event.playerOutId()).isEqualTo(playerOffId);
        assertThat(event.minute()).isEqualTo(65);
    }

    @Test
    void getEvents_sortedByMinute() {
        Long tournamentId = createTournament();
        Long playerId = createPlayer("Scorer", 8);
        Long matchId = restTemplate.postForEntity(matchUrl(),
            new MatchDto.CreateMatchRequest(tournamentId, LocalDate.of(2025, 10, 15), "FC Rival", null, null, null),
            MatchDto.MatchResponse.class).getBody().id();

        var events = new MatchDto.BulkEventsRequest(List.of(
            new MatchDto.MatchEventRequest("GOAL", playerId, 75, null, null, false, null, null, null),
            new MatchDto.MatchEventRequest("YELLOW_CARD", playerId, 30, null, null, false, null, null, null),
            new MatchDto.MatchEventRequest("GOAL", playerId, 10, null, null, false, null, null, null)
        ));
        restTemplate.exchange(matchUrl() + "/" + matchId + "/events",
            HttpMethod.POST, new HttpEntity<>(events),
            new ParameterizedTypeReference<List<MatchDto.MatchEventResponse>>() {});

        var getResp = restTemplate.exchange(matchUrl() + "/" + matchId + "/events",
            HttpMethod.GET, null,
            new ParameterizedTypeReference<List<MatchDto.MatchEventResponse>>() {});

        assertThat(getResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        var returnedEvents = getResp.getBody();
        assertThat(returnedEvents).hasSize(3);
        assertThat(returnedEvents.get(0).minute()).isEqualTo(10);
        assertThat(returnedEvents.get(1).minute()).isEqualTo(30);
        assertThat(returnedEvents.get(2).minute()).isEqualTo(75);
    }

    // D-04 (phase 148): the stat rows GET /stats reads are created by the squad and event write
    // paths, not by the read itself. Regression net for making StatsService.getStats read-only.
    @Test
    void getStats_completedMatchWithSquadAndEvents_returnsEventDerivedRows() {
        Long tournamentId = createTournament();
        Long scorerId = createPlayer("Stats Scorer", 21);
        Long assisterId = createPlayer("Stats Assister", 22);
        Long matchId = restTemplate.postForEntity(matchUrl(),
            new MatchDto.CreateMatchRequest(tournamentId, LocalDate.of(2025, 11, 8), "FC Stats", null, null, null),
            MatchDto.MatchResponse.class).getBody().id();

        var squadReq = new MatchDto.UpdateSquadRequest(List.of(
            new MatchDto.SquadEntryRequest(scorerId, "STARTER"),
            new MatchDto.SquadEntryRequest(assisterId, "STARTER")));
        var squadResp = restTemplate.exchange(matchUrl() + "/" + matchId + "/squad",
            HttpMethod.PUT, new HttpEntity<>(squadReq),
            new ParameterizedTypeReference<List<MatchDto.SquadEntryResponse>>() {});
        assertThat(squadResp.getStatusCode()).isEqualTo(HttpStatus.OK);

        var events = new MatchDto.BulkEventsRequest(List.of(
            new MatchDto.MatchEventRequest("GOAL", scorerId, 12, assisterId, null, false, null, null, null),
            new MatchDto.MatchEventRequest("GOAL", scorerId, 40, null, null, false, null, null, null)));
        var eventsResp = restTemplate.exchange(matchUrl() + "/" + matchId + "/events",
            HttpMethod.POST, new HttpEntity<>(events),
            new ParameterizedTypeReference<List<MatchDto.MatchEventResponse>>() {});
        assertThat(eventsResp.getStatusCode()).isEqualTo(HttpStatus.OK);

        var statusResp = restTemplate.exchange(matchUrl() + "/" + matchId + "/status",
            HttpMethod.PATCH, new HttpEntity<>(new MatchDto.UpdateStatusRequest("COMPLETED")),
            MatchDto.MatchResponse.class);
        assertThat(statusResp.getStatusCode()).isEqualTo(HttpStatus.OK);

        var statsResp = restTemplate.getForEntity(
            matchUrl() + "/" + matchId + "/stats", StatsDto.StatRowResponse[].class);

        assertThat(statsResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        var rows = statsResp.getBody();
        assertThat(rows).hasSize(2);
        var scorerRow = Arrays.stream(rows)
            .filter(r -> r.playerId().equals(scorerId)).findFirst().orElseThrow();
        var assisterRow = Arrays.stream(rows)
            .filter(r -> r.playerId().equals(assisterId)).findFirst().orElseThrow();
        assertThat(scorerRow.goals()).isEqualTo(2);
        assertThat(scorerRow.assists()).isEqualTo(0);
        assertThat(scorerRow.source()).isEqualTo("EVENT_DERIVED");
        assertThat(assisterRow.goals()).isEqualTo(0);
        assertThat(assisterRow.assists()).isEqualTo(1);
        assertThat(assisterRow.source()).isEqualTo("EVENT_DERIVED");

        // Empty case (D-01): a COMPLETED match with no squad and no events returns 200 and no rows.
        Long emptyMatchId = restTemplate.postForEntity(matchUrl(),
            new MatchDto.CreateMatchRequest(tournamentId, LocalDate.of(2025, 11, 8), "FC Empty", null, null, null),
            MatchDto.MatchResponse.class).getBody().id();
        var emptyStatus = restTemplate.exchange(matchUrl() + "/" + emptyMatchId + "/status",
            HttpMethod.PATCH, new HttpEntity<>(new MatchDto.UpdateStatusRequest("COMPLETED")),
            MatchDto.MatchResponse.class);
        assertThat(emptyStatus.getStatusCode()).isEqualTo(HttpStatus.OK);
        var emptyResp = restTemplate.getForEntity(
            matchUrl() + "/" + emptyMatchId + "/stats", StatsDto.StatRowResponse[].class);
        assertThat(emptyResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(emptyResp.getBody()).isEmpty();
    }

    @Test
    void deleteMatch_returns204() {
        Long tournamentId = createTournament();
        Long matchId = restTemplate.postForEntity(matchUrl(),
            new MatchDto.CreateMatchRequest(tournamentId, LocalDate.of(2025, 10, 15), "FC Rival", null, null, null),
            MatchDto.MatchResponse.class).getBody().id();

        var deleteResponse = restTemplate.exchange(
            matchUrl() + "/" + matchId, HttpMethod.DELETE, null, Void.class);
        assertThat(deleteResponse.getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);

        var getResponse = restTemplate.exchange(
            matchUrl() + "/" + matchId, HttpMethod.GET, null, Map.class);
        assertThat(getResponse.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    @SuppressWarnings("unchecked")
    void createMatch_cupRoundStored() {
        Long cupId = createCupTournament();

        var req = Map.of(
            "tournamentId", cupId,
            "matchDate", "2025-05-10",
            "opponent", "FC Test",
            "round", "QUARTER_FINAL"
        );
        var response = restTemplate.postForEntity(matchUrl(), req, Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().get("round")).isEqualTo("QUARTER_FINAL");
    }

    @Test
    @SuppressWarnings("unchecked")
    void createMatch_invalidRound_returns400() {
        Long cupId = createCupTournament();

        var req = Map.of(
            "tournamentId", cupId,
            "matchDate", "2025-05-10",
            "opponent", "FC Test",
            "round", "FINALS"
        );
        var response = restTemplate.postForEntity(matchUrl(), req, Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    @SuppressWarnings("unchecked")
    void updateMatch_cupRoundUpdated() {
        Long cupId = createCupTournament();

        var createReq = Map.of(
            "tournamentId", cupId,
            "matchDate", "2025-05-10",
            "opponent", "FC Test",
            "round", "SEMI_FINAL"
        );
        var createResp = restTemplate.postForEntity(matchUrl(), createReq, Map.class);
        assertThat(createResp.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        Long matchId = ((Number) createResp.getBody().get("id")).longValue();

        var updateReq = Map.of(
            "matchDate", "2025-05-10",
            "opponent", "FC Test",
            "round", "FINAL"
        );
        var updateResp = restTemplate.exchange(
            matchUrl() + "/" + matchId, HttpMethod.PUT,
            new HttpEntity<>(updateReq), Map.class);

        assertThat(updateResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(updateResp.getBody().get("round")).isEqualTo("FINAL");
    }

    @Test
    @SuppressWarnings("unchecked")
    void createMatch_cupRoundNull_accepted() {
        Long cupId = createCupTournament();

        var req = new java.util.HashMap<String, Object>();
        req.put("tournamentId", cupId);
        req.put("matchDate", "2025-05-10");
        req.put("opponent", "FC Test");
        req.put("round", null);

        var response = restTemplate.postForEntity(matchUrl(), req, Map.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody().get("round")).isNull();
    }

    @Test
    @SuppressWarnings("unchecked")
    void updateScore_penaltyShootout_tiedRegulation_derivesWin() {
        Long cupId = createCupTournament();
        // Create a CUP knockout match with a round set
        var createReq = Map.of(
            "tournamentId", cupId,
            "matchDate", "2025-05-10",
            "opponent", "FC Penalties",
            "round", "SEMI_FINAL"
        );
        var createResp = restTemplate.postForEntity(matchUrl(), createReq, Map.class);
        assertThat(createResp.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        Long matchId = ((Number) createResp.getBody().get("id")).longValue();

        // Set status to COMPLETED
        restTemplate.exchange(matchUrl() + "/" + matchId + "/status",
            HttpMethod.PATCH, new HttpEntity<>(new MatchDto.UpdateStatusRequest("COMPLETED")),
            MatchDto.MatchResponse.class);

        // PATCH score: tied 2-2 regulation, penalties 4-3 → result "W", penaltyFor == 4
        var scoreReq = new MatchDto.UpdateScoreRequest(2, 2, 4, 3);
        var scoreResp = restTemplate.exchange(matchUrl() + "/" + matchId + "/score",
            HttpMethod.PATCH, new HttpEntity<>(scoreReq), MatchDto.MatchResponse.class);

        assertThat(scoreResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(scoreResp.getBody().result()).isEqualTo("W");
        assertThat(scoreResp.getBody().penaltyFor()).isEqualTo(4);
        assertThat(scoreResp.getBody().penaltyAgainst()).isEqualTo(3);
    }

    @Test
    @SuppressWarnings("unchecked")
    void updateScore_equalPenalties_returns400() {
        Long cupId = createCupTournament();
        var createReq = Map.of(
            "tournamentId", cupId,
            "matchDate", "2025-05-10",
            "opponent", "FC Draw",
            "round", "FINAL"
        );
        var createResp = restTemplate.postForEntity(matchUrl(), createReq, Map.class);
        assertThat(createResp.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        Long matchId = ((Number) createResp.getBody().get("id")).longValue();

        // PATCH score: tied 2-2 regulation, equal penalties 3-3 → 400 Bad Request
        var scoreReq = new MatchDto.UpdateScoreRequest(2, 2, 3, 3);
        var scoreResp = restTemplate.exchange(matchUrl() + "/" + matchId + "/score",
            HttpMethod.PATCH, new HttpEntity<>(scoreReq), Map.class);

        assertThat(scoreResp.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    void updateScore_nonTiedRegulation_nopenalties_derivesWin() {
        Long tournamentId = createTournament();
        Long matchId = restTemplate.postForEntity(matchUrl(),
            new MatchDto.CreateMatchRequest(tournamentId, LocalDate.of(2025, 10, 15), "FC Rival", null, null, null),
            MatchDto.MatchResponse.class).getBody().id();

        // Set to COMPLETED
        restTemplate.exchange(matchUrl() + "/" + matchId + "/status",
            HttpMethod.PATCH, new HttpEntity<>(new MatchDto.UpdateStatusRequest("COMPLETED")),
            MatchDto.MatchResponse.class);

        // PATCH score: non-tied 2-1, no penalties → result "W", penaltyFor null
        var scoreReq = new MatchDto.UpdateScoreRequest(2, 1, null, null);
        var scoreResp = restTemplate.exchange(matchUrl() + "/" + matchId + "/score",
            HttpMethod.PATCH, new HttpEntity<>(scoreReq), MatchDto.MatchResponse.class);

        assertThat(scoreResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(scoreResp.getBody().result()).isEqualTo("W");
        assertThat(scoreResp.getBody().penaltyFor()).isNull();
        assertThat(scoreResp.getBody().penaltyAgainst()).isNull();
    }

    @Test
    @SuppressWarnings("unchecked")
    void updateScore_penaltiesOnNonTiedRegulation_returns400() {
        Long cupId = createCupTournament();
        var createReq = Map.of(
            "tournamentId", cupId,
            "matchDate", "2025-05-10",
            "opponent", "FC Test",
            "round", "SEMI_FINAL"
        );
        Long matchId = ((Number) restTemplate.postForEntity(matchUrl(), createReq, Map.class)
            .getBody().get("id")).longValue();

        // PATCH score: non-tied 3-1 regulation with penalty scores — must be rejected
        var scoreReq = new MatchDto.UpdateScoreRequest(3, 1, 5, 4);
        var scoreResp = restTemplate.exchange(matchUrl() + "/" + matchId + "/score",
            HttpMethod.PATCH, new HttpEntity<>(scoreReq), Map.class);

        assertThat(scoreResp.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    @SuppressWarnings("unchecked")
    void updateScore_halfFilledPenalties_returns400() {
        Long cupId = createCupTournament();
        var createReq = Map.of(
            "tournamentId", cupId,
            "matchDate", "2025-05-10",
            "opponent", "FC Test",
            "round", "FINAL"
        );
        Long matchId = ((Number) restTemplate.postForEntity(matchUrl(), createReq, Map.class)
            .getBody().get("id")).longValue();

        // PATCH score: tied 2-2 regulation with only penaltyFor set — must be rejected
        var scoreReq = new MatchDto.UpdateScoreRequest(2, 2, 5, null);
        var scoreResp = restTemplate.exchange(matchUrl() + "/" + matchId + "/score",
            HttpMethod.PATCH, new HttpEntity<>(scoreReq), Map.class);

        assertThat(scoreResp.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    @SuppressWarnings("unchecked")
    void updateScore_stalePenaltiesCleared_whenRegulationBecomesNonTied() {
        Long cupId = createCupTournament();
        var createReq = Map.of(
            "tournamentId", cupId,
            "matchDate", "2025-05-10",
            "opponent", "FC Test",
            "round", "FINAL"
        );
        Long matchId = ((Number) restTemplate.postForEntity(matchUrl(), createReq, Map.class)
            .getBody().get("id")).longValue();

        // Set status to COMPLETED
        restTemplate.exchange(matchUrl() + "/" + matchId + "/status",
            HttpMethod.PATCH, new HttpEntity<>(new MatchDto.UpdateStatusRequest("COMPLETED")),
            MatchDto.MatchResponse.class);

        // First: save tied score with valid penalties
        var tiedReq = new MatchDto.UpdateScoreRequest(2, 2, 5, 4);
        var tiedResp = restTemplate.exchange(matchUrl() + "/" + matchId + "/score",
            HttpMethod.PATCH, new HttpEntity<>(tiedReq), MatchDto.MatchResponse.class);
        assertThat(tiedResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(tiedResp.getBody().penaltyFor()).isEqualTo(5);

        // Now correct to a non-tied score (no penalty in request) — stale penalties must be cleared
        var nonTiedReq = new MatchDto.UpdateScoreRequest(3, 2, null, null);
        var nonTiedResp = restTemplate.exchange(matchUrl() + "/" + matchId + "/score",
            HttpMethod.PATCH, new HttpEntity<>(nonTiedReq), MatchDto.MatchResponse.class);
        assertThat(nonTiedResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(nonTiedResp.getBody().penaltyFor()).isNull();
        assertThat(nonTiedResp.getBody().penaltyAgainst()).isNull();
        assertThat(nonTiedResp.getBody().result()).isEqualTo("W");
    }

    @Test
    void updateSquad_squadReplacedCompletely() {
        Long tournamentId = createTournament();
        Long player1Id = createPlayer("Player One", 1);
        Long player2Id = createPlayer("Player Two", 2);
        Long matchId = restTemplate.postForEntity(matchUrl(),
            new MatchDto.CreateMatchRequest(tournamentId, LocalDate.of(2025, 10, 15), "FC Rival", null, null, null),
            MatchDto.MatchResponse.class).getBody().id();

        // Set initial squad
        var initialSquad = new MatchDto.UpdateSquadRequest(
            List.of(new MatchDto.SquadEntryRequest(player1Id, "STARTER")));
        restTemplate.exchange(matchUrl() + "/" + matchId + "/squad",
            HttpMethod.PUT, new HttpEntity<>(initialSquad),
            new ParameterizedTypeReference<List<MatchDto.SquadEntryResponse>>() {});

        // Replace with new squad
        var newSquad = new MatchDto.UpdateSquadRequest(
            List.of(
                new MatchDto.SquadEntryRequest(player2Id, "STARTER"),
                new MatchDto.SquadEntryRequest(player1Id, "SUB")
            ));
        var response = restTemplate.exchange(matchUrl() + "/" + matchId + "/squad",
            HttpMethod.PUT, new HttpEntity<>(newSquad),
            new ParameterizedTypeReference<List<MatchDto.SquadEntryResponse>>() {});

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).hasSize(2);

        // GET squad and verify
        var getResp = restTemplate.exchange(matchUrl() + "/" + matchId + "/squad",
            HttpMethod.GET, null,
            new ParameterizedTypeReference<List<MatchDto.SquadEntryResponse>>() {});
        assertThat(getResp.getBody()).hasSize(2);
    }
}
