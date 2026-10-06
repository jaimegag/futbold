package com.futbold.csvimport;

import com.futbold.match.MatchEventRepository;
import com.futbold.match.MatchRepository;
import com.futbold.match.MatchSquadRepository;
import com.futbold.player.PlayerRepository;
import com.futbold.stats.PlayerMatchPositionMinuteRepository;
import com.futbold.stats.PlayerMatchStatRepository;
import com.futbold.tournament.TournamentRepository;
import com.futbold.match.Match;
import com.futbold.player.Player;
import com.futbold.stats.PlayerMatchPositionMinute;
import com.futbold.stats.PlayerMatchStat;
import com.futbold.tournament.Tournament;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.atLeastOnce;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Unit test for CsvImportService's position-label handling. Per D-116-01 (superseding D-96-03),
 * {@code parse} returns SubTime's labels verbatim and the one translation site runs inside
 * {@code confirm}, keyed on the resolved match's tournament squad size. Plain MockitoExtension
 * constructor-injection unit test — no Spring context, no Testcontainers — so it runs on the fast
 * {@code mvn -B test} path (mirrors R2StorageServiceTest's shape).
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
    void parse_returnsLfVerbatim() {
        CsvImportDto.ParseResponse response = parseSynthetic9v9Csv();

        assertThat(response.playerMappings()).hasSize(1);
        Map<String, Integer> positionMinutes = response.playerMappings().get(0).positionMinutes().stream()
                .collect(Collectors.toMap(CsvImportDto.PositionMinute::position, CsvImportDto.PositionMinute::minutes));

        assertThat(positionMinutes).containsEntry("LF", 15);
    }

    @Test
    void parse_returnsRfVerbatim() {
        CsvImportDto.ParseResponse response = parseSynthetic9v9Csv();

        Map<String, Integer> positionMinutes = response.playerMappings().get(0).positionMinutes().stream()
                .collect(Collectors.toMap(CsvImportDto.PositionMinute::position, CsvImportDto.PositionMinute::minutes));

        assertThat(positionMinutes).containsEntry("RF", 25);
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
    void parse_rowCarriesNoTranslatedCode() {
        CsvImportDto.ParseResponse response = parseSynthetic9v9Csv();

        List<String> positionCodes = response.playerMappings().get(0).positionMinutes().stream()
                .map(CsvImportDto.PositionMinute::position)
                .collect(Collectors.toList());

        assertThat(positionCodes).doesNotContain("LCM", "RCM", "LCB", "RCB", "CDM");
    }

    @Test
    void parse_unmappedPositionCodePassesThroughUnchanged() {
        CsvImportDto.ParseResponse response = parseSynthetic9v9Csv();

        Map<String, Integer> positionMinutes = response.playerMappings().get(0).positionMinutes().stream()
                .collect(Collectors.toMap(CsvImportDto.PositionMinute::position, CsvImportDto.PositionMinute::minutes));

        // GK and ST carry 0 minutes in the fixture but are still present in the row's
        // position-minute list, verbatim.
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
    void parse_9v9Fixture_returnsLfAndRfVerbatimWithExactMinutes() throws IOException {
        Map<String, Map<String, Integer>> byPlayer = positionMinutesByCsvName(parseFixture9v9Csv());

        // Canonical rows with non-zero LF minutes: Kasper=19, Lennart=24, Nico=19, verbatim under LF.
        assertThat(byPlayer.get("Kasper")).containsEntry("LF", 19);
        assertThat(byPlayer.get("Lennart")).containsEntry("LF", 24);
        assertThat(byPlayer.get("Nico")).containsEntry("LF", 19);

        // Canonical rows with non-zero RF minutes: Alvaro=20, Dario=20, Gustav=16, verbatim under RF.
        assertThat(byPlayer.get("Alvaro")).containsEntry("RF", 20);
        assertThat(byPlayer.get("Dario")).containsEntry("RF", 20);
        assertThat(byPlayer.get("Gustav")).containsEntry("RF", 16);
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
    void parse_9v9Fixture_noMappingCarriesATranslatedCode() throws IOException {
        CsvImportDto.ParseResponse response = parseFixture9v9Csv();

        for (CsvImportDto.PlayerMapping mapping : response.playerMappings()) {
            List<String> codes = mapping.positionMinutes().stream()
                    .map(CsvImportDto.PositionMinute::position)
                    .collect(Collectors.toList());
            assertThat(codes)
                    .as("player %s must carry no translated code at parse time (D-116-01)", mapping.csvName())
                    .doesNotContain("LCM", "RCM", "LCB", "RCB", "CDM");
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

    // ── Confirm-time translation (D-116-01, D-116-02) ───────────────────────────────────────

    private CsvImportService newService() {
        return new CsvImportService(
                playerRepository, statRepository, matchRepository, tournamentRepository,
                matchSquadRepository, posMinRepository, matchEventRepository, importLogRepository);
    }

    private static Tournament tournamentOfSize(long id, Integer squadSize) {
        return Tournament.builder().id(id).name("T" + id).squadSize(squadSize).build();
    }

    /** Captures every saved stat, keyed by player id, as a position-to-minutes map. */
    private Map<Long, Map<String, Integer>> savedPositionMinutesByPlayerId() {
        ArgumentCaptor<PlayerMatchStat> captor = ArgumentCaptor.forClass(PlayerMatchStat.class);
        verify(statRepository, atLeastOnce()).save(captor.capture());
        Map<Long, Map<String, Integer>> saved = new HashMap<>();
        for (PlayerMatchStat stat : captor.getAllValues()) {
            Map<String, Integer> byPosition = new HashMap<>();
            for (PlayerMatchPositionMinute pm : stat.getPositionMinutes()) {
                byPosition.put(pm.getPosition(), pm.getMinutes());
            }
            saved.put(stat.getPlayer().getId(), byPosition);
        }
        return saved;
    }

    @Test
    void confirm_9v9FixtureRoundTrip_savesTheFormatTranslatedRoles() throws IOException {
        // Parse the real-shaped 9v9 fixture, then hand the parse output back to confirm unchanged,
        // as the browser does. The manager resolves the UNRECOGNIZED rows to synthetic player ids.
        CsvImportDto.ParseResponse parsed = parseFixture9v9Csv();
        Map<String, Long> idByCsvName = Map.of("Caleb", 3L, "Hugo", 8L, "Kasper", 11L, "Milo", 13L);
        Map<String, String> nameByCsvName = Map.of("Caleb", "Caleb", "Hugo", "Hugo", "Kasper", "Kasper", "Milo", "Milo");

        List<CsvImportDto.MappedPlayerDto> players = parsed.playerMappings().stream()
                .filter(m -> idByCsvName.containsKey(m.csvName()))
                .map(m -> new CsvImportDto.MappedPlayerDto(
                        idByCsvName.get(m.csvName()), m.minutesPlayed(), m.positionMinutes(), m.isStarter()))
                .collect(Collectors.toList());
        assertThat(players).hasSize(4);

        when(tournamentRepository.findById(90L)).thenReturn(Optional.of(tournamentOfSize(90L, 9)));
        when(matchRepository.save(any(Match.class))).thenAnswer(inv -> {
            Match saved = inv.getArgument(0);
            saved.setId(100L);
            return saved;
        });
        for (Map.Entry<String, Long> e : idByCsvName.entrySet()) {
            when(playerRepository.findById(e.getValue())).thenReturn(Optional.of(
                    Player.builder().id(e.getValue()).name(nameByCsvName.get(e.getKey())).build()));
        }

        CsvImportDto.ConfirmRequest req = new CsvImportDto.ConfirmRequest(
                "create", null, 90L, parsed.csvMatchDate(), "Testopolis Rovers", false,
                parsed.csvGoalsFor(), parsed.csvGoalsAgainst(), false, players, List.of(), List.of(),
                "test-game-9v9.csv");

        newService().confirm(req, "test-game-9v9.csv");

        Map<Long, Map<String, Integer>> saved = savedPositionMinutesByPlayerId();
        assertThat(saved.get(3L)).isEqualTo(Map.of("LCB", 1, "RCB", 32, "CDM", 5));
        assertThat(saved.get(8L)).isEqualTo(Map.of("CDM", 38));
        assertThat(saved.get(11L)).isEqualTo(Map.of("LM", 12, "LCM", 19));
        assertThat(saved.get(13L)).isEqualTo(Map.of("GK", 29, "LCB", 19));
    }
}
