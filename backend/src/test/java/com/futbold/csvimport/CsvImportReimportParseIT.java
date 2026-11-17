package com.futbold.csvimport;

import com.futbold.match.Match;
import com.futbold.match.MatchRepository;
import com.futbold.player.Player;
import com.futbold.player.PlayerRepository;
import com.futbold.stats.PlayerMatchStat;
import com.futbold.stats.PlayerMatchStatRepository;
import com.futbold.tournament.Tournament;
import com.futbold.tournament.TournamentFormat;
import com.futbold.tournament.TournamentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.ClassPathResource;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Phase 138-02 rule 2(b) regression. Attach-mode parse of a match that is a re-import with
 * MANUAL stats read {@code s.getPlayer().getName()} on rows whose LAZY player was never loaded,
 * with open-in-view off and no transaction around parse: a LazyInitializationException, served
 * as a 500. The names are now resolved in the query, sorted (138 review IN-02).
 * A Mockito test cannot see a lazy proxy, so this runs against real Postgres and calls
 * the service outside any transaction, exactly as the controller does.
 */
@SpringBootTest
@Testcontainers
class CsvImportReimportParseIT {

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

    @Autowired CsvImportService csvImportService;
    @Autowired PlayerMatchStatRepository statRepository;
    @Autowired MatchRepository matchRepository;
    @Autowired TournamentRepository tournamentRepository;
    @Autowired PlayerRepository playerRepository;

    @BeforeEach
    void cleanUp() {
        statRepository.deleteAll();
        matchRepository.deleteAll();
        tournamentRepository.deleteAll();
        playerRepository.deleteAll();
    }

    @Test
    void attachParseOfAReimportListsTheManuallyEditedPlayers() throws Exception {
        Tournament tournament = tournamentRepository.save(Tournament.builder()
            .name("Synthetic League").format(TournamentFormat.LEAGUE).squadSize(9).build());
        Match match = matchRepository.save(Match.builder()
            .tournament(tournament).opponent("Synthetic FC").matchDate(LocalDate.of(2026, 3, 21))
            .goalsFor(1).goalsAgainst(3).build());
        Player imported = playerRepository.save(Player.builder().name("Imported Player").jerseyNumber(1).build());
        Player edited = playerRepository.save(Player.builder().name("Edited Player").jerseyNumber(2).build());
        statRepository.save(PlayerMatchStat.builder()
            .match(match).player(imported).minutesPlayed(30).source("CSV_IMPORT").build());
        Player earlier = playerRepository.save(Player.builder().name("Alpha Edited").jerseyNumber(3).build());
        statRepository.save(PlayerMatchStat.builder()
            .match(match).player(edited).minutesPlayed(40).source("MANUAL").build());
        statRepository.save(PlayerMatchStat.builder()
            .match(match).player(earlier).minutesPlayed(20).source("MANUAL").build());

        byte[] csv = new ClassPathResource("csvimport/test-game-9v9.csv").getContentAsByteArray();
        MockMultipartFile file = new MockMultipartFile("file", "test-game-9v9.csv", "text/csv", csv);

        CsvImportDto.ParseResponse response = csvImportService.parse(file, "attach", match.getId());

        assertThat(response.isReimport()).isTrue();
        // Only MANUAL rows, sorted by name so the warning list reads the same on every parse (138 IN-02).
        assertThat(response.manuallyEditedPlayerNames()).containsExactly("Alpha Edited", "Edited Player");
    }
}
