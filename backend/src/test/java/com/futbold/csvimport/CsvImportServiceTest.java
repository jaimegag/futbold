package com.futbold.csvimport;

import com.futbold.match.MatchEventRepository;
import com.futbold.match.MatchRepository;
import com.futbold.match.MatchSquadRepository;
import com.futbold.player.PlayerRepository;
import com.futbold.stats.PlayerMatchPositionMinuteRepository;
import com.futbold.stats.PlayerMatchStatRepository;
import com.futbold.tournament.TournamentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

/**
 * Unit test for CsvImportService's D-96-03 position-code translation, added at the
 * preview-DTO build inside {@code matchNames}. Plain MockitoExtension constructor-injection
 * unit test — no Spring context, no Testcontainers — so it runs on the fast {@code mvn -B test}
 * path (mirrors R2StorageServiceTest's shape).
 */
@ExtendWith(MockitoExtension.class)
class CsvImportServiceTest {

    @Mock
    PlayerRepository playerRepository;
    @Mock
    PlayerMatchStatRepository statRepository;
    @Mock
    MatchRepository matchRepository;
    @Mock
    TournamentRepository tournamentRepository;
    @Mock
    MatchSquadRepository matchSquadRepository;
    @Mock
    PlayerMatchPositionMinuteRepository posMinRepository;
    @Mock
    MatchEventRepository matchEventRepository;
    @Mock
    ImportLogRepository importLogRepository;

    // Inline synthetic 9v9-shaped canonical CSV, following CsvParserTest's error-path style.
    // Canonical header carries no Number column per the plan's pattern-map correction — Name,
    // Play Time (mins), then the nine 9v9 codes GK,LB,RB,LM,CM,RM,LF,RF,ST, then Bench.
    // The single player row is given distinct non-zero minutes in LM, RM, LF and RF so the
    // pass-through codes and the translated codes are told apart by value, not just presence.
    private static final List<String> CSV_LINES = List.of(
            "Team, TestSquad",
            "Testopolis Rovers,Time: 2026-09-16 10:00 ,Duration:  40 min,Score: 3:2",
            "Name,  Play Time (mins), GK,LB,RB,LM,CM,RM,LF,RF,ST, Bench",
            "TestPlayer,90,0,0,0,10,0,20,15,25,0,0"
    );

    private CsvImportDto.ParseResponse parseSynthetic9v9Csv() {
        CsvImportService service = new CsvImportService(
                playerRepository, statRepository, matchRepository, tournamentRepository,
                matchSquadRepository, posMinRepository, matchEventRepository, importLogRepository);

        when(playerRepository.findByActiveTrueOrderByJerseyNumberAsc()).thenReturn(List.of());

        String body = String.join("\n", CSV_LINES);
        MockMultipartFile file = new MockMultipartFile(
                "file", "test-9v9.csv", "text/csv", body.getBytes(StandardCharsets.UTF_8));

        return service.parse(file, "create", null);
    }

    @Test
    void parse_translatesLfPositionCodeToLcm() {
        CsvImportDto.ParseResponse response = parseSynthetic9v9Csv();

        assertThat(response.playerMappings()).hasSize(1);
        Map<String, Integer> positionMinutes = response.playerMappings().get(0).positionMinutes().stream()
                .collect(Collectors.toMap(CsvImportDto.PositionMinute::position, CsvImportDto.PositionMinute::minutes));

        assertThat(positionMinutes).containsEntry("LCM", 15);
    }

    @Test
    void parse_translatesRfPositionCodeToRcm() {
        CsvImportDto.ParseResponse response = parseSynthetic9v9Csv();

        Map<String, Integer> positionMinutes = response.playerMappings().get(0).positionMinutes().stream()
                .collect(Collectors.toMap(CsvImportDto.PositionMinute::position, CsvImportDto.PositionMinute::minutes));

        assertThat(positionMinutes).containsEntry("RCM", 25);
    }

    @Test
    void parse_leavesLmAndRmUnchanged() {
        CsvImportDto.ParseResponse response = parseSynthetic9v9Csv();

        Map<String, Integer> positionMinutes = response.playerMappings().get(0).positionMinutes().stream()
                .collect(Collectors.toMap(CsvImportDto.PositionMinute::position, CsvImportDto.PositionMinute::minutes));

        assertThat(positionMinutes).containsEntry("LM", 10);
        assertThat(positionMinutes).containsEntry("RM", 20);
    }

    @Test
    void parse_translatedRowNeverCarriesTheSourceCodesLfOrRf() {
        CsvImportDto.ParseResponse response = parseSynthetic9v9Csv();

        List<String> positionCodes = response.playerMappings().get(0).positionMinutes().stream()
                .map(CsvImportDto.PositionMinute::position)
                .collect(Collectors.toList());

        assertThat(positionCodes).doesNotContain("LF", "RF");
    }

    @Test
    void parse_unmappedPositionCodePassesThroughUnchanged() {
        CsvImportDto.ParseResponse response = parseSynthetic9v9Csv();

        Map<String, Integer> positionMinutes = response.playerMappings().get(0).positionMinutes().stream()
                .collect(Collectors.toMap(CsvImportDto.PositionMinute::position, CsvImportDto.PositionMinute::minutes));

        // GK, LB, RB, CM and ST all carry 0 minutes in the fixture but are still present in the
        // row's position-minute list, verbatim, since they have no entry in the translation table.
        assertThat(positionMinutes).containsEntry("GK", 0);
        assertThat(positionMinutes).containsEntry("ST", 0);
    }
}
