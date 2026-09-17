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

import java.io.IOException;
import java.io.InputStream;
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

    // ── Fixture-backed case against the anonymized real-shaped 9v9 export (96-02) ──────────
    //
    // Plan 01's inline-synthetic case above proves the translation code path in isolation.
    // This case re-proves it against `test-game-9v9.csv`, a committed fixture derived line-for-line
    // from the operator's real 9v9 SubTime export (D-96-09), so the translation is shown to survive
    // real-shaped data rather than only a hand-written string.

    private CsvImportDto.ParseResponse parseFixture9v9Csv() throws IOException {
        CsvImportService service = new CsvImportService(
                playerRepository, statRepository, matchRepository, tournamentRepository,
                matchSquadRepository, posMinRepository, matchEventRepository, importLogRepository);

        when(playerRepository.findByActiveTrueOrderByJerseyNumberAsc()).thenReturn(List.of());

        byte[] bytes;
        try (InputStream in = getClass().getClassLoader().getResourceAsStream("csvimport/test-game-9v9.csv")) {
            bytes = in.readAllBytes();
        }
        MockMultipartFile file = new MockMultipartFile(
                "file", "test-game-9v9.csv", "text/csv", bytes);

        return service.parse(file, "create", null);
    }

    private Map<String, Map<String, Integer>> positionMinutesByCsvName(CsvImportDto.ParseResponse response) {
        return response.playerMappings().stream()
                .collect(Collectors.toMap(
                        CsvImportDto.PlayerMapping::csvName,
                        m -> m.positionMinutes().stream().collect(Collectors.toMap(
                                CsvImportDto.PositionMinute::position, CsvImportDto.PositionMinute::minutes))));
    }

    @Test
    void parse_9v9Fixture_translatesLfAndRfToLcmAndRcmWithExactMinutes() throws IOException {
        Map<String, Map<String, Integer>> byPlayer = positionMinutesByCsvName(parseFixture9v9Csv());

        // Canonical rows with non-zero LF minutes: Kasper=19, Lennart=24, Nico=19 -> LCM, unchanged value.
        assertThat(byPlayer.get("Kasper")).containsEntry("LCM", 19);
        assertThat(byPlayer.get("Lennart")).containsEntry("LCM", 24);
        assertThat(byPlayer.get("Nico")).containsEntry("LCM", 19);

        // Canonical rows with non-zero RF minutes: Alvaro=20, Dario=20, Gustav=16 -> RCM, unchanged value.
        assertThat(byPlayer.get("Alvaro")).containsEntry("RCM", 20);
        assertThat(byPlayer.get("Dario")).containsEntry("RCM", 20);
        assertThat(byPlayer.get("Gustav")).containsEntry("RCM", 16);
    }

    @Test
    void parse_9v9Fixture_leavesLmAndRmUnchanged() throws IOException {
        Map<String, Map<String, Integer>> byPlayer = positionMinutesByCsvName(parseFixture9v9Csv());

        // Canonical rows with non-zero LM minutes stay LM, value intact.
        assertThat(byPlayer.get("Bruno")).containsEntry("LM", 7);
        assertThat(byPlayer.get("Fabian. S")).containsEntry("LM", 21);
        assertThat(byPlayer.get("Kasper")).containsEntry("LM", 12);
        assertThat(byPlayer.get("Nico")).containsEntry("LM", 13);

        // Canonical rows with non-zero RM minutes stay RM, value intact.
        assertThat(byPlayer.get("Emil")).containsEntry("RM", 38);
        assertThat(byPlayer.get("Gustav")).containsEntry("RM", 9);
    }

    @Test
    void parse_9v9Fixture_noMappingCarriesTheSourceCodesLfOrRf() throws IOException {
        CsvImportDto.ParseResponse response = parseFixture9v9Csv();

        for (CsvImportDto.PlayerMapping mapping : response.playerMappings()) {
            List<String> codes = mapping.positionMinutes().stream()
                    .map(CsvImportDto.PositionMinute::position)
                    .collect(Collectors.toList());
            assertThat(codes)
                    .as("player %s must not carry an untranslated LF/RF code", mapping.csvName())
                    .doesNotContain("LF", "RF");
        }
    }

    @Test
    void parse_9v9Fixture_pinsPd01NoSpaceSpellingPreservedAsRawSubstitutionName() throws IOException {
        // PD-01: the real 9v9 export spells one player without a space after the initial's
        // period on exactly one `Subs` line ("Fabian.S" in the anonymized fixture), while every
        // other occurrence of that player carries the space ("Fabian. S"). The fixture preserves
        // this deliberately rather than normalizing it (see 96-02-PLAN.md PD-01), and the parser
        // records substitution names as raw strings without resolving them against the roster, so
        // the inconsistency survives unresolved into the parse response exactly as authored.
        CsvImportDto.ParseResponse response = parseFixture9v9Csv();

        assertThat(response.subEvents())
                .extracting(CsvImportDto.ParsedSubEvent::playerOutCsvName)
                .contains("Fabian.S");
    }

    @Test
    void parse_9v9Fixture_outOnlySubstitutionCarriesNullIncomingPlayer() throws IOException {
        // IMPT-14: the real export's mid-reshuffle "Sub: Bruno OUT" line (no incoming player)
        // must reach the service response with a null playerInCsvName, faithfully recording that
        // nobody came on. Locate the specific entry rather than asserting on the whole
        // collection, so the assertion cannot pass vacuously against some other sub event.
        CsvImportDto.ParseResponse response = parseFixture9v9Csv();

        CsvImportDto.ParsedSubEvent outOnly = response.subEvents().stream()
                .filter(s -> s.minute() == 53 && "Bruno".equals(s.playerOutCsvName()))
                .findFirst()
                .orElseThrow(() -> new AssertionError(
                        "expected a minute-53 sub event with playerOutCsvName 'Bruno'"));

        assertThat(outOnly.playerInCsvName()).isNull();
    }
}
