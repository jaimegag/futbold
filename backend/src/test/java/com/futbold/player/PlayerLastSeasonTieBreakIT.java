package com.futbold.player;

import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import static org.assertj.core.api.Assertions.*;

/**
 * Pins the Phase 127 tie-break in {@code PlayerRepository.findSeasonPositionMinutes}: inside a
 * player's last season, equal minutes order by position code ascending. {@code deriveActualRoles}
 * sorts stably and keeps the first three, so this order decides which tied position gets a badge.
 * A class of its own (quick task 261023-tb3) so PlayerControllerIT, covered by four phases'
 * verification digests, stays unchanged.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
class PlayerLastSeasonTieBreakIT {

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

    @Test
    void getById_breaksAMinutesTieAtTheTopThreeCutByPositionCode() {
        String baseUrl = "http://localhost:" + port + "/api/players";
        long playerId = restTemplate.postForEntity(baseUrl,
            new PlayerDto.CreatePlayerRequest("Tied", 7), PlayerDto.PlayerResponse.class).getBody().id();
        long tournamentId = jdbcTemplate.queryForObject("""
            INSERT INTO tournaments (name, format, season) VALUES ('Winter League', 'LEAGUE', '2025-26')
            RETURNING id
            """, Long.class);
        long matchId = jdbcTemplate.queryForObject("""
            INSERT INTO matches (tournament_id, match_date, opponent, status)
            VALUES (?, DATE '2025-11-08', 'Opp A', 'COMPLETED') RETURNING id
            """, Long.class, tournamentId);
        long statId = jdbcTemplate.queryForObject("""
            INSERT INTO player_match_stats (match_id, player_id, minutes_played, source)
            VALUES (?, ?, 90, 'MANUAL') RETURNING id
            """, Long.class, matchId, playerId);
        // CB 30, then ST, LB and GK at 20 each: a three-way tie straddling the top-3 cut, inserted
        // against code order so the query decides the order, not insertion.
        for (Object[] row : new Object[][] {{"CB", 30}, {"ST", 20}, {"LB", 20}, {"GK", 20}}) {
            jdbcTemplate.update(
                "INSERT INTO player_match_position_minutes (stat_id, position, minutes) VALUES (?, ?, ?)",
                statId, row[0], row[1]);
        }

        var player = restTemplate.getForObject(baseUrl + "/" + playerId, PlayerDto.PlayerResponse.class);

        assertThat(player.lastSeasonPositionMinutes())
            .extracting(m -> m.position(), m -> m.minutes())
            .containsExactly(tuple("CB", 30), tuple("GK", 20), tuple("LB", 20), tuple("ST", 20));
    }
}
