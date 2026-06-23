package com.futbold.playerview;

import com.futbold.player.Player;
import com.futbold.player.PlayerDto;
import com.futbold.player.PlayerRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.time.LocalDateTime;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Regression integration test for CARD-04 and CARD-05.
 *
 * CARD-04: The manager by-id view-stats endpoint resolves a deactivated player — no 404, no active filter.
 * CARD-05: A valid token for a deactivated player still resolves the public stats endpoint — previously
 *          shared links keep working after deactivation (D-05: active-status is not a token-path gate).
 *
 * These tests lock the current (correct) behavior against future accidental active-filter regressions
 * in PlayerService.findOrThrow, PlayerViewInterceptor.preHandle, or PlayerViewService.getPlayerById.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
class PlayerViewDeactivatedResolutionIT {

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
    PlayerRepository playerRepository;

    @Autowired
    PlayerAccessTokenRepository tokenRepository;

    @LocalServerPort
    int port;

    private Long deactivatedPlayerId;
    private UUID validToken;

    private String managerViewStatsUrl(Long playerId) {
        return "http://localhost:" + port + "/api/players/" + playerId + "/view/stats";
    }

    private String publicTokenStatsUrl(UUID token) {
        return "http://localhost:" + port + "/api/player/" + token + "/stats";
    }

    @BeforeEach
    void setUp() {
        tokenRepository.deleteAll();
        playerRepository.deleteAll();

        // Create a player via API (starts active=true)
        var createReq = new PlayerDto.CreatePlayerRequest("Deactivated Player", 77, Set.of("ST"));
        var createResponse = restTemplate.postForEntity(
                "http://localhost:" + port + "/api/players",
                createReq,
                PlayerDto.PlayerResponse.class);
        assertThat(createResponse.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        deactivatedPlayerId = createResponse.getBody().id();

        // Deactivate the player via PATCH /api/players/{id}/deactivate
        restTemplate.patchForObject(
                "http://localhost:" + port + "/api/players/" + deactivatedPlayerId + "/deactivate",
                null,
                PlayerDto.PlayerResponse.class);

        // Confirm the player is now deactivated
        Player stored = playerRepository.findById(deactivatedPlayerId).orElseThrow();
        assertThat(stored.isActive()).isFalse();

        // Create a valid (non-expired) access token for the deactivated player
        validToken = UUID.randomUUID();
        PlayerAccessToken accessToken = PlayerAccessToken.builder()
                .player(stored)
                .token(validToken)
                .expiresAt(LocalDateTime.now().plusYears(1))
                .build();
        tokenRepository.save(accessToken);
    }

    /**
     * CARD-04: The manager by-id view-stats endpoint must return 200 for a deactivated player.
     * PlayerViewService.getPlayerById uses plain findById — no active filter.
     */
    @Test
    void managerResolvesDeactivatedPlayerById() {
        var response = restTemplate.getForEntity(
                managerViewStatsUrl(deactivatedPlayerId),
                PlayerViewDto.StatsResponse.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().player()).isNotNull();
        assertThat(response.getBody().player().id()).isEqualTo(deactivatedPlayerId);
        assertThat(response.getBody().player().name()).isEqualTo("Deactivated Player");
    }

    /**
     * CARD-05: A valid token for a deactivated player must still resolve the public stats endpoint.
     * PlayerViewInterceptor checks token existence + expiry only — no active check (D-05).
     * Previously shared links continue to work even after a player is deactivated.
     */
    @Test
    void validTokenResolvesDeactivatedPlayer() {
        var response = restTemplate.getForEntity(
                publicTokenStatsUrl(validToken),
                PlayerViewDto.StatsResponse.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().player()).isNotNull();
        assertThat(response.getBody().player().id()).isEqualTo(deactivatedPlayerId);
        assertThat(response.getBody().player().name()).isEqualTo("Deactivated Player");
    }
}
