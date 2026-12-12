package com.futbold.csvimport;

import com.futbold.match.Match;
import com.futbold.match.MatchEventRepository;
import com.futbold.match.MatchRepository;
import com.futbold.match.MatchSquadRepository;
import com.futbold.player.Player;
import com.futbold.player.PlayerRepository;
import com.futbold.stats.PlayerMatchPositionMinute;
import com.futbold.stats.PlayerMatchPositionMinuteRepository;
import com.futbold.stats.PlayerMatchStat;
import com.futbold.stats.PlayerMatchStatRepository;
import com.futbold.tournament.Tournament;
import com.futbold.tournament.TournamentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.atLeastOnce;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Unit test for CsvImportService's position-label handling. Per D-116-01 (superseding D-96-03),
 * {@code parse} returns SubTime's labels verbatim and the one translation site runs inside
 * {@code confirm}, keyed on the resolved match's tournament squad size. Plain MockitoExtension
 * constructor-injection unit test — no Spring context, no Testcontainers — so it runs on the fast
 * {@code ./mvnw -B test} path (mirrors R2StorageServiceTest's shape).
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
                "test-game-9v9.csv", null);

        newService().confirm(req, "test-game-9v9.csv");

        Map<Long, Map<String, Integer>> saved = savedPositionMinutesByPlayerId();
        assertThat(saved.get(3L)).isEqualTo(Map.of("LCB", 1, "RCB", 32, "CDM", 5));
        assertThat(saved.get(8L)).isEqualTo(Map.of("CDM", 38));
        assertThat(saved.get(11L)).isEqualTo(Map.of("LM", 12, "LCM", 19));
        assertThat(saved.get(13L)).isEqualTo(Map.of("GK", 29, "LCB", 19));
    }

    // ── Format matrix, tournament-follows and attach parity (IMPT-15, IMPT-16, criterion 4) ──

    private static final List<CsvImportDto.PositionMinute> ONE_ROW_OF_EVERY_LABEL = List.of(
            new CsvImportDto.PositionMinute("GK", 1),
            new CsvImportDto.PositionMinute("LB", 2),
            new CsvImportDto.PositionMinute("RB", 3),
            new CsvImportDto.PositionMinute("LM", 4),
            new CsvImportDto.PositionMinute("CM", 5),
            new CsvImportDto.PositionMinute("RM", 6),
            new CsvImportDto.PositionMinute("LF", 7),
            new CsvImportDto.PositionMinute("RF", 8),
            new CsvImportDto.PositionMinute("ST", 9));

    private static final Long PLAYER_ID = 5L;

    private void stubPlayer(Long id, String name) {
        when(playerRepository.findById(id)).thenReturn(Optional.of(Player.builder().id(id).name(name).build()));
    }

    private void stubCreateMode(long tournamentId, Integer squadSize) {
        when(tournamentRepository.findById(tournamentId))
                .thenReturn(Optional.of(tournamentOfSize(tournamentId, squadSize)));
        when(matchRepository.save(any(Match.class))).thenAnswer(inv -> {
            Match saved = inv.getArgument(0);
            saved.setId(100L);
            return saved;
        });
    }

    private void stubAttachMode(long matchId, Integer squadSize) {
        stubAttachMode(matchId, squadSize, null);
    }

    /** Returns the existing Match so a test can read its formation after confirm (D-117-03). */
    private Match stubAttachMode(long matchId, Integer squadSize, String storedFormation) {
        Match existing = Match.builder().id(matchId).tournament(tournamentOfSize(900L + matchId, squadSize))
                .formation(storedFormation).build();
        when(matchRepository.findById(matchId)).thenReturn(Optional.of(existing));
        when(matchRepository.save(any(Match.class))).thenAnswer(inv -> inv.getArgument(0));
        return existing;
    }

    /** Every saved stat's position map, in save order (the keyed helper above keeps only the last per player). */
    private List<Map<String, Integer>> allSavedPositionMaps() {
        ArgumentCaptor<PlayerMatchStat> captor = ArgumentCaptor.forClass(PlayerMatchStat.class);
        verify(statRepository, atLeastOnce()).save(captor.capture());
        return captor.getAllValues().stream().map(stat -> {
            Map<String, Integer> byPosition = new HashMap<>();
            stat.getPositionMinutes().forEach(pm -> byPosition.put(pm.getPosition(), pm.getMinutes()));
            return byPosition;
        }).collect(Collectors.toList());
    }

    private void assertBadRequest(Throwable e, String... reasonParts) {
        assertThat(e).isInstanceOf(ResponseStatusException.class);
        ResponseStatusException ex = (ResponseStatusException) e;
        assertThat(ex.getStatusCode().value()).isEqualTo(HttpStatus.BAD_REQUEST.value());
        assertThat(ex.getReason()).contains(reasonParts);
    }

    private void assertExactBadRequest(Throwable e, String exactReason) {
        assertThat(e).isInstanceOf(ResponseStatusException.class);
        ResponseStatusException ex = (ResponseStatusException) e;
        assertThat(ex.getStatusCode().value()).isEqualTo(HttpStatus.BAD_REQUEST.value());
        assertThat(ex.getReason()).isEqualTo(exactReason);
    }

    /** D-117-14's refusal reason, built from its template (the round-trip tests pin the literal text instead). */
    private static String formationCheckReason(String column, String formation, String other) {
        return "This CSV has minutes in its " + column + " column, which only a " + other
                + " SubTime export has, but the formation is " + formation
                + " \u2014 set the Formation picker to " + other + " and import again.";
    }

    /**
     * The 7v7 refusal reason, only the column varying; each mode has its own reason (D-126-01). Create
     * keeps D-120-06's, attach names the match's tournament. The "7v7" is literal on purpose: it pins how
     * the production string renders the format (squadSize + "v" + squadSize).
     */
    private static String reasonFor9v9ColumnIn7v7(String column, String mode) {
        String head = "This CSV has minutes in its " + column + " column, which only a 9v9 SubTime export has, ";
        return "attach".equals(mode)
                ? head + "but the match's tournament is 7v7 \u2014 import it into a 9v9 tournament's match instead."
                : head + "but the tournament is 7v7 \u2014 pick a 9v9 tournament and import again.";
    }

    private void verifyNothingWritten() {
        verify(matchRepository, never()).save(any(Match.class));
        verify(statRepository, never()).save(any(PlayerMatchStat.class));
        verify(statRepository, never()).deleteByMatchIdAndSource(any(Long.class), any(String.class));
        verify(matchEventRepository, never()).deleteByMatchId(any(Long.class));
    }

    private CsvImportDto.ConfirmRequest createRequest(long tournamentId, CsvImportDto.MappedPlayerDto player) {
        return createRequest(tournamentId, player, null);
    }

    private CsvImportDto.ConfirmRequest createRequest(
            long tournamentId, CsvImportDto.MappedPlayerDto player, String formation) {
        return new CsvImportDto.ConfirmRequest(
                "create", null, tournamentId, java.time.LocalDate.of(2026, 9, 16), "Testopolis Rovers",
                false, 3, 2, false, List.of(player), List.of(), List.of(), "test.csv", formation);
    }

    private CsvImportDto.ConfirmRequest attachRequest(long matchId, CsvImportDto.MappedPlayerDto player) {
        return attachRequest(matchId, player, null);
    }

    private CsvImportDto.ConfirmRequest attachRequest(
            long matchId, CsvImportDto.MappedPlayerDto player, String formation) {
        return new CsvImportDto.ConfirmRequest(
                "attach", matchId, null, null, null,
                false, 3, 2, false, List.of(player), List.of(), List.of(), "test.csv", formation);
    }

    private CsvImportDto.MappedPlayerDto player(List<CsvImportDto.PositionMinute> positionMinutes) {
        return new CsvImportDto.MappedPlayerDto(PLAYER_ID, 90, positionMinutes, true);
    }

    static Stream<Arguments> formatMatrix() {
        // D-120-01/D-120-03: this label set is the 1-2-1-2-2-1 header, and its LF/RF minutes into an
        // effective-7 tournament (7 or NULL) are now a 400, so only 9 and 11 remain. The 7v7
        // translation of a real 7v7 export's columns is pinned by
        // confirm_real7v7ExportColumns_importsWithThe7v7Translation.
        return Stream.of(
                Arguments.of(9, Map.of(
                        "GK", 1, "LCB", 2, "RCB", 3, "LM", 4, "CDM", 5, "RM", 6, "LCM", 7, "RCM", 8, "ST", 9)),
                Arguments.of(11, Map.of(
                        "GK", 1, "LB", 2, "RB", 3, "LM", 4, "CM", 5, "RM", 6, "LCM", 7, "RCM", 8, "ST", 9)));
    }

    @ParameterizedTest(name = "squadSize {0}")
    @MethodSource("formatMatrix")
    void confirm_createMode_savesTheFormatTranslatedRole(Integer squadSize, Map<String, Integer> expected) {
        stubCreateMode(90L, squadSize);
        stubPlayer(PLAYER_ID, "Test Player");

        newService().confirm(createRequest(90L, player(ONE_ROW_OF_EVERY_LABEL)), "test.csv");

        assertThat(savedPositionMinutesByPlayerId().get(PLAYER_ID)).isEqualTo(expected);
    }

    @Test
    void confirm_createMode_sameParsedPayloadFollowsTheChosenTournament() {
        // One identical payload, confirmed twice: the tournament chosen at confirm decides CM vs CDM.
        List<CsvImportDto.PositionMinute> payload = List.of(new CsvImportDto.PositionMinute("CM", 5));
        when(tournamentRepository.findById(71L)).thenReturn(Optional.of(tournamentOfSize(71L, 7)));
        when(tournamentRepository.findById(91L)).thenReturn(Optional.of(tournamentOfSize(91L, 9)));
        when(matchRepository.save(any(Match.class))).thenAnswer(inv -> {
            Match saved = inv.getArgument(0);
            saved.setId(100L);
            return saved;
        });
        stubPlayer(PLAYER_ID, "Test Player");

        CsvImportService service = newService();
        service.confirm(createRequest(71L, player(payload)), "test.csv");
        service.confirm(createRequest(91L, player(payload)), "test.csv");

        ArgumentCaptor<PlayerMatchStat> captor = ArgumentCaptor.forClass(PlayerMatchStat.class);
        verify(statRepository, times(2)).save(captor.capture());
        Map<String, Integer> first = new HashMap<>();
        captor.getAllValues().get(0).getPositionMinutes().forEach(pm -> first.put(pm.getPosition(), pm.getMinutes()));
        Map<String, Integer> second = new HashMap<>();
        captor.getAllValues().get(1).getPositionMinutes().forEach(pm -> second.put(pm.getPosition(), pm.getMinutes()));

        assertThat(first).isEqualTo(Map.of("CM", 5));
        assertThat(second).isEqualTo(Map.of("CDM", 5));
    }

    @ParameterizedTest(name = "attached match squadSize {0}")
    @org.junit.jupiter.params.provider.NullSource
    @ValueSource(ints = {7, 9})
    void confirm_attachMode_translatesByTheAttachedMatchTournament(Integer squadSize) {
        stubAttachMode(55L, squadSize);
        stubPlayer(PLAYER_ID, "Test Player");
        List<CsvImportDto.PositionMinute> payload = List.of(
                new CsvImportDto.PositionMinute("LB", 2),
                new CsvImportDto.PositionMinute("RB", 3),
                new CsvImportDto.PositionMinute("CM", 5));

        newService().confirm(attachRequest(55L, player(payload)), "test.csv");

        Map<String, Integer> expected = Integer.valueOf(9).equals(squadSize)
                ? Map.of("LCB", 2, "RCB", 3, "CDM", 5)
                : Map.of("LCB", 2, "RCB", 3, "CM", 5);
        assertThat(savedPositionMinutesByPlayerId().get(PLAYER_ID)).isEqualTo(expected);
    }

    // ── Formation-aware translation (D-117-03, D-117-04) ────────────────────────────────────

    @Test
    void confirm_createMode_1323_savesTheFormationRolesAndStoresIt() {
        // D-117-04: 9v9 under 1-3-2-3 saves LB/RB as themselves, LM as CM, LF/RF as LW/RW, CF as ST.
        // D-117-03: the match is created carrying the formation.
        stubCreateMode(90L, 9);
        stubPlayer(PLAYER_ID, "Test Player");
        CsvImportDto.MappedPlayerDto p = player(List.of(
                new CsvImportDto.PositionMinute("GK", 1),
                new CsvImportDto.PositionMinute("LB", 2),
                new CsvImportDto.PositionMinute("CB", 3),
                new CsvImportDto.PositionMinute("RB", 4),
                new CsvImportDto.PositionMinute("LM", 5),
                new CsvImportDto.PositionMinute("LF", 7),
                new CsvImportDto.PositionMinute("CF", 8),
                new CsvImportDto.PositionMinute("RF", 9)));

        newService().confirm(createRequest(90L, p, "1-3-2-3"), "test.csv");

        assertThat(savedPositionMinutesByPlayerId().get(PLAYER_ID)).isEqualTo(Map.of(
                "GK", 1, "LB", 2, "CB", 3, "RB", 4, "CM", 5, "LW", 7, "ST", 8, "RW", 9));
        ArgumentCaptor<Match> matchCaptor = ArgumentCaptor.forClass(Match.class);
        verify(matchRepository).save(matchCaptor.capture());
        assertThat(matchCaptor.getValue().getFormation()).isEqualTo("1-3-2-3");
    }

    // ── Edge rules: D-117-06 merge, D-117-12 rejections, D-117-13 keep-stored ────────────────

    @ParameterizedTest(name = "LM/RM column order {0}")
    @ValueSource(strings = {"LM then RM", "RM then LM"})
    void confirm_1323_sumsOnePlayersLmAndRmIntoOneCm(String order) {
        stubCreateMode(90L, 9);
        stubPlayer(PLAYER_ID, "Test Player");
        CsvImportDto.PositionMinute lm = new CsvImportDto.PositionMinute("LM", 22);
        CsvImportDto.PositionMinute rm = new CsvImportDto.PositionMinute("RM", 18);
        CsvImportDto.MappedPlayerDto p = player(order.startsWith("LM") ? List.of(lm, rm) : List.of(rm, lm));

        newService().confirm(createRequest(90L, p, "1-3-2-3"), "test.csv");

        assertThat(savedPositionMinutesByPlayerId().get(PLAYER_ID)).isEqualTo(Map.of("CM", 40));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("cmAlongsideLmOrRm")
    void confirm_1323_cmAlongsideLmOrRm_isRefusedByTheFormationCheck(
            String name, List<CsvImportDto.PositionMinute> payload) {
        // D-117-14 (fixes review IN-02): a non-zero CM is a 1-2-1-2-2-1 column, so under 1-3-2-3 it is
        // refused before the D-117-06 merge can see it. Only the tournament lookup is reached.
        when(tournamentRepository.findById(90L)).thenReturn(Optional.of(tournamentOfSize(90L, 9)));

        assertThatThrownBy(() -> newService().confirm(createRequest(90L, player(payload), "1-3-2-3"), "test.csv"))
                .satisfies(e -> assertExactBadRequest(e, formationCheckReason("CM", "1-3-2-3", "1-2-1-2-2-1")));
        verifyNothingWritten();
    }

    static Stream<Arguments> cmAlongsideLmOrRm() {
        return Stream.of(
                Arguments.of("LM, RM, CM", List.of(
                        new CsvImportDto.PositionMinute("LM", 10),
                        new CsvImportDto.PositionMinute("RM", 5),
                        new CsvImportDto.PositionMinute("CM", 3))),
                Arguments.of("CM, LM", List.of(
                        new CsvImportDto.PositionMinute("CM", 3),
                        new CsvImportDto.PositionMinute("LM", 10))));
    }

    @Test
    void confirm_defaultFormation_lmAndRmStaySeparate() {
        stubCreateMode(90L, 9);
        stubPlayer(PLAYER_ID, "Test Player");
        CsvImportDto.MappedPlayerDto p = player(List.of(
                new CsvImportDto.PositionMinute("LM", 22),
                new CsvImportDto.PositionMinute("RM", 18)));

        newService().confirm(createRequest(90L, p, "1-2-1-2-2-1"), "test.csv");

        assertThat(savedPositionMinutesByPlayerId().get(PLAYER_ID)).isEqualTo(Map.of("LM", 22, "RM", 18));
    }

    @ParameterizedTest(name = "squadSize {0}")
    @org.junit.jupiter.params.provider.NullSource
    @ValueSource(ints = {7, 11})
    void confirm_rejectsAFormationForANonNineVNineMatch(Integer squadSize) {
        when(tournamentRepository.findById(90L)).thenReturn(Optional.of(tournamentOfSize(90L, squadSize)));
        int fmt = squadSize == null ? 7 : squadSize;

        assertThatThrownBy(() -> newService().confirm(
                createRequest(90L, player(List.of(new CsvImportDto.PositionMinute("GK", 1))), "1-3-2-3"), "test.csv"))
                .satisfies(e -> assertBadRequest(e,
                        "Formation '1-3-2-3' is not valid for a " + fmt + "v" + fmt + " match"
                                + " \u2014 choose a 9v9 match or leave the formation out."));
        verifyNothingWritten();
    }

    @ParameterizedTest(name = "[{0}]")
    @ValueSource(strings = {"1-3-2-4", "1-3-2-3 ", " 1-3-2-3", "", "1\u20133\u20132\u20133", "4-4-2"})
    void confirm_rejectsAnUnknownFormation(String formation) {
        when(tournamentRepository.findById(90L)).thenReturn(Optional.of(tournamentOfSize(90L, 9)));

        assertThatThrownBy(() -> newService().confirm(
                createRequest(90L, player(List.of(new CsvImportDto.PositionMinute("GK", 1))), formation), "test.csv"))
                .satisfies(e -> assertBadRequest(e, "Unknown formation '" + formation + "'"
                        + " \u2014 use 1-2-1-2-2-1 or 1-3-2-3, or leave the formation out."));
        verifyNothingWritten();
    }

    @Test
    void confirm_attach_noFormation_keepsTheStored1323() {
        Match existing = stubAttachMode(55L, 9, "1-3-2-3");
        stubPlayer(PLAYER_ID, "Test Player");

        newService().confirm(attachRequest(55L,
                player(List.of(new CsvImportDto.PositionMinute("LF", 7)))), "test.csv");

        assertThat(savedPositionMinutesByPlayerId().get(PLAYER_ID)).isEqualTo(Map.of("LW", 7));
        assertThat(existing.getFormation()).isEqualTo("1-3-2-3");
    }

    @Test
    void confirm_attach_noFormation_nothingStored_storesTheDefault() {
        Match existing = stubAttachMode(55L, 9, null);
        stubPlayer(PLAYER_ID, "Test Player");

        newService().confirm(attachRequest(55L, player(List.of(
                new CsvImportDto.PositionMinute("LF", 7),
                new CsvImportDto.PositionMinute("CM", 5)))), "test.csv");

        assertThat(savedPositionMinutesByPlayerId().get(PLAYER_ID)).isEqualTo(Map.of("LCM", 7, "CDM", 5));
        assertThat(existing.getFormation()).isEqualTo("1-2-1-2-2-1");
    }

    @Test
    void confirm_create_9v9_noFormation_storesTheDefault() {
        stubCreateMode(90L, 9);
        stubPlayer(PLAYER_ID, "Test Player");

        newService().confirm(createRequest(90L,
                player(List.of(new CsvImportDto.PositionMinute("GK", 1)))), "test.csv");

        ArgumentCaptor<Match> matchCaptor = ArgumentCaptor.forClass(Match.class);
        verify(matchRepository).save(matchCaptor.capture());
        assertThat(matchCaptor.getValue().getFormation()).isEqualTo("1-2-1-2-2-1");
    }

    @Test
    void confirm_attach_requestedFormationReplacesTheStoredOne() {
        Match existing = stubAttachMode(55L, 9, "1-3-2-3");
        stubPlayer(PLAYER_ID, "Test Player");

        newService().confirm(attachRequest(55L,
                player(List.of(new CsvImportDto.PositionMinute("LF", 7))), "1-2-1-2-2-1"), "test.csv");

        assertThat(savedPositionMinutesByPlayerId().get(PLAYER_ID)).isEqualTo(Map.of("LCM", 7));
        assertThat(existing.getFormation()).isEqualTo("1-2-1-2-2-1");
    }

    @Test
    void confirm_nonNineVNine_storesNoFormation() {
        // A 7v7 match carrying a stale 1-3-2-3 (squad size edited away from 9) is cleared to NULL.
        // LB 7, not LF 7: LF minutes into a 7v7 match are now a 400 (D-120-01). Under 1-3-2-3 LB would
        // stay LB, so the saved LCB proves the stale formation was ignored.
        Match existing = stubAttachMode(55L, 7, "1-3-2-3");
        stubPlayer(PLAYER_ID, "Test Player");

        newService().confirm(attachRequest(55L, player(List.of(
                new CsvImportDto.PositionMinute("CM", 5),
                new CsvImportDto.PositionMinute("LB", 7)))), "test.csv");

        assertThat(savedPositionMinutesByPlayerId().get(PLAYER_ID)).isEqualTo(Map.of("CM", 5, "LCB", 7));
        assertThat(existing.getFormation()).isNull();
    }

    @Test
    void confirm_attach_sameRequestTwice_storesTheSameRowsAndFormation() {
        Match existing = stubAttachMode(55L, 9, null);
        stubPlayer(PLAYER_ID, "Test Player");
        CsvImportDto.ConfirmRequest req = attachRequest(55L, player(List.of(
                new CsvImportDto.PositionMinute("LF", 7),
                new CsvImportDto.PositionMinute("LB", 3))), "1-3-2-3");

        CsvImportService service = newService();
        service.confirm(req, "test.csv");
        assertThat(existing.getFormation()).isEqualTo("1-3-2-3");
        service.confirm(req, "test.csv");
        assertThat(existing.getFormation()).isEqualTo("1-3-2-3");

        List<Map<String, Integer>> saved = allSavedPositionMaps();
        assertThat(saved).hasSize(2);
        assertThat(saved.get(0)).isEqualTo(Map.of("LW", 7, "LB", 3));
        assertThat(saved.get(1)).isEqualTo(saved.get(0));
    }

    // ── D-117-04 / D-117-07: the (squadSize, formation) matrix and the 1-3-2-3 fixture ───────

    private static final List<CsvImportDto.PositionMinute> ONE_ROW_OF_EVERY_1323_LABEL = List.of(
            new CsvImportDto.PositionMinute("GK", 1),
            new CsvImportDto.PositionMinute("LB", 2),
            new CsvImportDto.PositionMinute("CB", 3),
            new CsvImportDto.PositionMinute("RB", 4),
            new CsvImportDto.PositionMinute("LM", 5),
            new CsvImportDto.PositionMinute("RM", 6),
            new CsvImportDto.PositionMinute("LF", 7),
            new CsvImportDto.PositionMinute("CF", 8),
            new CsvImportDto.PositionMinute("RF", 9));

    static Stream<Arguments> formationMatrix() {
        // D-117-14: no 9v9 row uses the 1-2-1-2-2-1 map, because CB and CF under 1-2-1-2-2-1 are now a
        // 400 (the signature matrix pins that). D-120-01/D-120-03: no 7v7 or NULL-size row remains,
        // because this is the Princeton header, refused by the D-120 check; the removed (7, null) row
        // had pinned the 2026-10-10 incident's wrong roles as a success. The (11, null) row shows
        // 11v11 is unguarded.
        return Stream.of(
                Arguments.of(9, "1-3-2-3", Map.of(
                        "GK", 1, "LB", 2, "CB", 3, "RB", 4, "CM", 11, "LW", 7, "ST", 8, "RW", 9)),
                Arguments.of(11, null, Map.of(
                        "GK", 1, "LB", 2, "CB", 3, "RB", 4, "LM", 5, "RM", 6, "LCM", 7, "ST", 8, "RCM", 9)));
    }

    @ParameterizedTest(name = "squadSize {0}, formation {1}")
    @MethodSource("formationMatrix")
    void confirm_createMode_savesTheFormationTranslatedRole(
            Integer squadSize, String formation, Map<String, Integer> expected) {
        stubCreateMode(90L, squadSize);
        stubPlayer(PLAYER_ID, "Test Player");

        newService().confirm(createRequest(90L, player(ONE_ROW_OF_EVERY_1323_LABEL), formation), "test.csv");

        assertThat(savedPositionMinutesByPlayerId().get(PLAYER_ID)).isEqualTo(expected);
    }

    private CsvImportDto.ParseResponse parseFixture1323Csv() throws IOException {
        when(playerRepository.findByActiveTrueOrderByJerseyNumberAsc()).thenReturn(List.of());
        byte[] bytes;
        try (InputStream in = getClass().getClassLoader().getResourceAsStream("csvimport/test-game-9v9-1323.csv")) {
            bytes = in.readAllBytes();
        }
        return newService().parse(new MockMultipartFile(
                "file", "test-game-9v9-1323.csv", "text/csv", bytes), "create", null);
    }

    @Test
    void parse_1323Fixture_returnsEveryLabelVerbatim() throws IOException {
        CsvImportDto.ParseResponse parsed = parseFixture1323Csv();
        Map<String, Map<String, Integer>> byPlayer = positionMinutesByCsvName(parsed);

        assertThat(byPlayer.get("Milo")).containsEntry("LM", 22).containsEntry("RM", 18);
        assertThat(byPlayer.get("Silas")).containsEntry("LF", 26).containsEntry("CF", 24);
        assertThat(byPlayer.values().stream().flatMap(m -> m.keySet().stream()).collect(Collectors.toSet()))
                .doesNotContain("LW", "RW", "LCB", "RCB", "LCM", "RCM", "CDM", "CM");
    }

    @Test
    void confirm_1323FixtureRoundTrip_savesUnder1323AndIsA400UnderTheDefault() throws IOException {
        // Criterion 3 as amended by D-117-14: the committed 1-3-2-3 file, parsed and confirmed
        // unedited, is refused under the default formation (its CB column is the other export's)
        // with nothing written, and saves the exact 1-3-2-3 map when 1-3-2-3 is picked.
        CsvImportDto.ParseResponse parsed = parseFixture1323Csv();
        Map<String, Long> idByCsvName = Map.of("Owen", 1L, "Theo", 2L, "Adrian", 3L, "Milo", 4L,
                "Caspian", 5L, "Silas", 6L, "Rowan", 7L, "Jasper", 10L);
        List<CsvImportDto.MappedPlayerDto> players = parsed.playerMappings().stream()
                .map(m -> new CsvImportDto.MappedPlayerDto(
                        idByCsvName.get(m.csvName()), m.minutesPlayed(), m.positionMinutes(), m.isStarter()))
                .collect(Collectors.toList());
        assertThat(players).hasSize(8);

        when(tournamentRepository.findById(90L)).thenReturn(Optional.of(tournamentOfSize(90L, 9)));
        when(matchRepository.save(any(Match.class))).thenAnswer(inv -> {
            Match saved = inv.getArgument(0);
            saved.setId(100L);
            return saved;
        });
        idByCsvName.forEach((name, id) -> stubPlayer(id, name));

        CsvImportService service = newService();
        java.util.function.Function<String, CsvImportDto.ConfirmRequest> requestUnder = formation ->
                new CsvImportDto.ConfirmRequest(
                        "create", null, 90L, parsed.csvMatchDate(), "Harbourside FC", false,
                        parsed.csvGoalsFor(), parsed.csvGoalsAgainst(), false, players, List.of(), List.of(),
                        "test-game-9v9-1323.csv", formation);

        assertThatThrownBy(() -> service.confirm(requestUnder.apply("1-2-1-2-2-1"), "test-game-9v9-1323.csv"))
                .satisfies(e -> assertExactBadRequest(e,
                        "This CSV has minutes in its CB column, which only a 1-3-2-3 SubTime export has, "
                                + "but the formation is 1-2-1-2-2-1 \u2014 set the Formation picker to 1-3-2-3 "
                                + "and import again."));
        verifyNothingWritten();

        service.confirm(requestUnder.apply("1-3-2-3"), "test-game-9v9-1323.csv");

        Map<Long, Map<String, Integer>> saved = savedPositionMinutesByPlayerId();
        assertThat(allSavedPositionMaps()).hasSize(8);
        assertThat(saved).isEqualTo(Map.of(
                1L, Map.of("GK", 60),
                2L, Map.of("LB", 40, "CB", 20),
                3L, Map.of("CB", 35, "RB", 25),
                4L, Map.of("CM", 40),
                5L, Map.of("CM", 30, "RW", 15),
                6L, Map.of("LW", 26, "ST", 24),
                7L, Map.of("ST", 36, "RW", 14),
                10L, Map.of("RB", 15, "CM", 25)));

        ArgumentCaptor<Match> matchCaptor = ArgumentCaptor.forClass(Match.class);
        verify(matchRepository).save(matchCaptor.capture());
        assertThat(matchCaptor.getValue().getFormation()).isEqualTo("1-3-2-3");
    }

    // ── D-117-14: the formation-signature check, both directions and every resolution path ──

    @Test
    void confirm_9v9DefaultFixtureUnder1323_isA400AndWritesNothing() throws IOException {
        // The committed 1-2-1-2-2-1 fixture, confirmed under 1-3-2-3: Caleb's CM 5 is the first
        // column only a 1-2-1-2-2-1 export has.
        CsvImportDto.ParseResponse parsed = parseFixture9v9Csv();
        Map<String, Long> idByCsvName = Map.of("Caleb", 3L, "Hugo", 8L, "Kasper", 11L, "Milo", 13L);
        List<CsvImportDto.MappedPlayerDto> players = parsed.playerMappings().stream()
                .filter(m -> idByCsvName.containsKey(m.csvName()))
                .map(m -> new CsvImportDto.MappedPlayerDto(
                        idByCsvName.get(m.csvName()), m.minutesPlayed(), m.positionMinutes(), m.isStarter()))
                .collect(Collectors.toList());
        assertThat(players).hasSize(4);

        when(tournamentRepository.findById(90L)).thenReturn(Optional.of(tournamentOfSize(90L, 9)));
        CsvImportDto.ConfirmRequest req = new CsvImportDto.ConfirmRequest(
                "create", null, 90L, parsed.csvMatchDate(), "Testopolis Rovers", false,
                parsed.csvGoalsFor(), parsed.csvGoalsAgainst(), false, players, List.of(), List.of(),
                "test-game-9v9.csv", "1-3-2-3");

        assertThatThrownBy(() -> newService().confirm(req, "test-game-9v9.csv"))
                .satisfies(e -> assertExactBadRequest(e,
                        "This CSV has minutes in its CM column, which only a 1-2-1-2-2-1 SubTime export has, "
                                + "but the formation is 1-3-2-3 \u2014 set the Formation picker to 1-2-1-2-2-1 "
                                + "and import again."));
        verifyNothingWritten();
    }

    private static List<CsvImportDto.PositionMinute> minutes(Object... labelThenMinutes) {
        List<CsvImportDto.PositionMinute> list = new java.util.ArrayList<>();
        for (int i = 0; i < labelThenMinutes.length; i += 2) {
            list.add(new CsvImportDto.PositionMinute((String) labelThenMinutes[i], (Integer) labelThenMinutes[i + 1]));
        }
        return list;
    }

    static Stream<Arguments> columnOnlyTheOtherExportHas() {
        // (name, mode, stored, sent, payload, column, formation, other)
        return Stream.of(
                Arguments.of("1 create, default, a 1-3-2-3 row set",
                        "create", null, null, ONE_ROW_OF_EVERY_1323_LABEL, "CB", "1-2-1-2-2-1", "1-3-2-3"),
                Arguments.of("2 create, sent 1-2-1-2-2-1, CF",
                        "create", null, "1-2-1-2-2-1", minutes("CF", 8), "CF", "1-2-1-2-2-1", "1-3-2-3"),
                Arguments.of("3 create, sent 1-3-2-3, a 1-2-1-2-2-1 row set",
                        "create", null, "1-3-2-3", ONE_ROW_OF_EVERY_LABEL, "CM", "1-3-2-3", "1-2-1-2-2-1"),
                Arguments.of("4 create, sent 1-3-2-3, ST",
                        "create", null, "1-3-2-3", minutes("ST", 9), "ST", "1-3-2-3", "1-2-1-2-2-1"),
                Arguments.of("5 attach, keep stored 1-3-2-3, ST",
                        "attach", "1-3-2-3", null, minutes("LF", 7, "ST", 9), "ST", "1-3-2-3", "1-2-1-2-2-1"),
                Arguments.of("6 attach, nothing stored (fallback), CB",
                        "attach", null, null, minutes("GK", 1, "CB", 3), "CB", "1-2-1-2-2-1", "1-3-2-3"),
                Arguments.of("7 attach, stored 1-2-1-2-2-1, sent 1-3-2-3, CM",
                        "attach", "1-2-1-2-2-1", "1-3-2-3", minutes("CM", 5), "CM", "1-3-2-3", "1-2-1-2-2-1"));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("columnOnlyTheOtherExportHas")
    void confirm_9v9_columnOnlyTheOtherExportHas_isA400BeforeAnyWrite(
            String name, String mode, String stored, String sent, List<CsvImportDto.PositionMinute> payload,
            String column, String formation, String other) {
        Match existing = null;
        CsvImportDto.ConfirmRequest req;
        if ("create".equals(mode)) {
            // Only the tournament lookup is reached; strict stubs fail any stub the 400 never uses.
            when(tournamentRepository.findById(90L)).thenReturn(Optional.of(tournamentOfSize(90L, 9)));
            req = createRequest(90L, player(payload), sent);
        } else {
            existing = Match.builder().id(55L).tournament(tournamentOfSize(955L, 9)).formation(stored).build();
            when(matchRepository.findById(55L)).thenReturn(Optional.of(existing));
            req = attachRequest(55L, player(payload), sent);
        }

        assertThatThrownBy(() -> newService().confirm(req, "test.csv"))
                .satisfies(e -> assertExactBadRequest(e, formationCheckReason(column, formation, other)));
        verifyNothingWritten();
        if (existing != null) {
            assertThat(existing.getFormation()).isEqualTo(stored);
        }
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("zeroMinuteColumnOfTheOtherExport")
    void confirm_9v9_zeroMinuteColumnOfTheOtherExport_isIgnored(
            String name, String sent, List<CsvImportDto.PositionMinute> payload, String expectedFormation) {
        stubCreateMode(90L, 9);
        stubPlayer(PLAYER_ID, "Test Player");

        newService().confirm(createRequest(90L, player(payload), sent), "test.csv");

        assertThat(savedPositionMinutesByPlayerId().get(PLAYER_ID)).isEqualTo(Map.of("GK", 60));
        ArgumentCaptor<Match> matchCaptor = ArgumentCaptor.forClass(Match.class);
        verify(matchRepository).save(matchCaptor.capture());
        assertThat(matchCaptor.getValue().getFormation()).isEqualTo(expectedFormation);
    }

    static Stream<Arguments> zeroMinuteColumnOfTheOtherExport() {
        return Stream.of(
                Arguments.of("default, CB 0 and CF 0",
                        null, minutes("GK", 60, "CB", 0, "CF", 0), "1-2-1-2-2-1"),
                Arguments.of("1-3-2-3, CM 0 and ST 0",
                        "1-3-2-3", minutes("GK", 60, "CM", 0, "ST", 0), "1-3-2-3"));
    }

    // ── D-120-01/D-120-05/D-120-06: a 9v9 export confirmed into a 7v7 tournament is a 400 ────

    static Stream<Arguments> nineVNineExportColumnsInto7v7() {
        // (name, mode, payload, column)
        return Stream.of(
                Arguments.of("Princeton 1-3-2-3 header, create", "create", ONE_ROW_OF_EVERY_1323_LABEL, "LF"),
                Arguments.of("Princeton 1-3-2-3 header, attach", "attach", ONE_ROW_OF_EVERY_1323_LABEL, "LF"),
                Arguments.of("1-2-1-2-2-1 header, create", "create", ONE_ROW_OF_EVERY_LABEL, "LF"));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("nineVNineExportColumnsInto7v7")
    void confirm_7v7_9v9ExportColumns_isA400BeforeAnyWrite(
            String name, String mode, List<CsvImportDto.PositionMinute> payload, String column) {
        // D-120-05: nothing is written in either mode. Strict stubs allow only the lookup the 400 reaches.
        CsvImportDto.ConfirmRequest req;
        if ("create".equals(mode)) {
            when(tournamentRepository.findById(70L)).thenReturn(Optional.of(tournamentOfSize(70L, 7)));
            req = createRequest(70L, player(payload));
        } else {
            Match existing = Match.builder().id(55L).tournament(tournamentOfSize(955L, 7)).build();
            when(matchRepository.findById(55L)).thenReturn(Optional.of(existing));
            req = attachRequest(55L, player(payload));
        }

        assertThatThrownBy(() -> newService().confirm(req, "test.csv"))
                .satisfies(e -> assertExactBadRequest(e, reasonFor9v9ColumnIn7v7(column, mode)));
        verifyNothingWritten();
    }

    @Test
    void confirm_1323FixtureInto7v7_isRefusedOnItsFirstLfOrRfMinute() throws IOException {
        // D-120-06: the anonymised copy of the 2026-10-10 incident file, parsed and confirmed unedited
        // into a 7v7 tournament. Its first LF/RF minute in request order is Caspian's RF 15 (before
        // Silas's LF 26), so the reason names RF: the first offending column is the one named.
        CsvImportDto.ParseResponse parsed = parseFixture1323Csv();
        Map<String, Long> idByCsvName = Map.of("Owen", 1L, "Theo", 2L, "Adrian", 3L, "Milo", 4L,
                "Caspian", 5L, "Silas", 6L, "Rowan", 7L, "Jasper", 10L);
        List<CsvImportDto.MappedPlayerDto> players = parsed.playerMappings().stream()
                .map(m -> new CsvImportDto.MappedPlayerDto(
                        idByCsvName.get(m.csvName()), m.minutesPlayed(), m.positionMinutes(), m.isStarter()))
                .collect(Collectors.toList());
        assertThat(players).hasSize(8);

        when(tournamentRepository.findById(70L)).thenReturn(Optional.of(tournamentOfSize(70L, 7)));
        CsvImportDto.ConfirmRequest req = new CsvImportDto.ConfirmRequest(
                "create", null, 70L, parsed.csvMatchDate(), "Harbourside FC", false,
                parsed.csvGoalsFor(), parsed.csvGoalsAgainst(), false, players, List.of(), List.of(),
                "test-game-9v9-1323.csv", null);

        assertThatThrownBy(() -> newService().confirm(req, "test-game-9v9-1323.csv"))
                .satisfies(e -> assertExactBadRequest(e, reasonFor9v9ColumnIn7v7("RF", "create")));
        verifyNothingWritten();
    }

    @Test
    void confirm_real7v7ExportColumns_importsWithThe7v7Translation() {
        // IMPT-20 pin (D-120-01): the real 7v7 SubTime header (GreenAsphalt, 2026-06-13; tracked as
        // test-game.csv), the evidence the signature was chosen against, with minutes in every
        // column. It must import with the existing 7v7 translation, not be refused.
        stubCreateMode(70L, 7);
        stubPlayer(PLAYER_ID, "Test Player");

        newService().confirm(createRequest(70L,
                player(minutes("GK", 1, "LB", 2, "RB", 3, "LM", 4, "CM", 5, "RM", 6, "ST", 7))), "test.csv");

        assertThat(savedPositionMinutesByPlayerId().get(PLAYER_ID)).isEqualTo(
                Map.of("GK", 1, "LCB", 2, "RCB", 3, "LM", 4, "CM", 5, "RM", 6, "ST", 7));
    }

    @Test
    void confirm_7v7_zeroMinuteLfAndRf_isNotRefused() {
        // D-120-01: zero-minute LF/RF entries are skipped, as translatePositionMinutes skips them.
        stubCreateMode(70L, 7);
        stubPlayer(PLAYER_ID, "Test Player");

        newService().confirm(createRequest(70L, player(minutes("GK", 60, "LF", 0, "RF", 0))), "test.csv");

        assertThat(savedPositionMinutesByPlayerId().get(PLAYER_ID)).isEqualTo(Map.of("GK", 60));
    }

    @Test
    void confirm_1323_collisionOutsideTheLmRmPair_isStillA400() {
        // D-117-06's carve-out is only the LM+RM pair: LF and LW both map to LW under 1-3-2-3 and
        // neither is a foreign column, so this still reaches the collision 400.
        stubCreateMode(90L, 9);
        stubPlayer(PLAYER_ID, "Test Player");

        assertThatThrownBy(() -> newService().confirm(
                createRequest(90L, player(minutes("LF", 10, "LW", 5)), "1-3-2-3"), "test.csv"))
                .satisfies(e -> assertExactBadRequest(e,
                        "Position labels LF and LW both map to LW for Test Player in this 9v9 match "
                                + "(formation 1-3-2-3) \u2014 remove one column from the CSV and re-import."));
        verify(statRepository, never()).save(any(PlayerMatchStat.class));
    }

    // ── D-116-05: two labels collapsing to one code is a 400, never a silent sum ─────────────

    @Test
    void confirm_rejectsTwoLabelsMappingToOneCode() {
        stubCreateMode(70L, 7);
        stubPlayer(PLAYER_ID, "Long-Named Test Player");
        CsvImportDto.MappedPlayerDto p = player(List.of(
                new CsvImportDto.PositionMinute("LB", 10),
                new CsvImportDto.PositionMinute("LCB", 5)));

        assertThatThrownBy(() -> newService().confirm(createRequest(70L, p), "test.csv"))
                .isInstanceOf(ResponseStatusException.class)
                .satisfies(e -> {
                    ResponseStatusException ex = (ResponseStatusException) e;
                    assertThat(ex.getStatusCode().value()).isEqualTo(HttpStatus.BAD_REQUEST.value());
                    assertThat(ex.getReason()).contains("LB", "LCB", "both map to LCB",
                            "Long-Named Test Player", "7v7",
                            "remove one column from the CSV and re-import");
                    assertThat(ex.getReason()).isEqualTo(
                            "Position labels LB and LCB both map to LCB for Long-Named Test Player"
                                    + " in this 7v7 match \u2014 remove one column from the CSV and re-import.");
                });
        verify(statRepository, never()).save(any(PlayerMatchStat.class));
    }

    @Test
    void confirm_9v9CmAndCdmCollide() {
        stubCreateMode(90L, 9);
        stubPlayer(PLAYER_ID, "Test Player");
        CsvImportDto.MappedPlayerDto p = player(List.of(
                new CsvImportDto.PositionMinute("CM", 10),
                new CsvImportDto.PositionMinute("CDM", 4)));

        assertThatThrownBy(() -> newService().confirm(createRequest(90L, p), "test.csv"))
                .isInstanceOf(ResponseStatusException.class)
                .satisfies(e -> {
                    ResponseStatusException ex = (ResponseStatusException) e;
                    assertThat(ex.getStatusCode().value()).isEqualTo(HttpStatus.BAD_REQUEST.value());
                    assertThat(ex.getReason()).contains("CM", "CDM", "9v9");
                });
        verify(statRepository, never()).save(any(PlayerMatchStat.class));
    }

    @Test
    void confirm_zeroMinuteLabelNeverCollides() {
        stubCreateMode(70L, 7);
        stubPlayer(PLAYER_ID, "Test Player");
        CsvImportDto.MappedPlayerDto p = player(List.of(
                new CsvImportDto.PositionMinute("LB", 0),
                new CsvImportDto.PositionMinute("LCB", 10)));

        newService().confirm(createRequest(70L, p), "test.csv");

        assertThat(savedPositionMinutesByPlayerId().get(PLAYER_ID)).isEqualTo(Map.of("LCB", 10));
    }

    @Test
    void confirm_11v11LbAndLcbStaySeparate() {
        stubCreateMode(110L, 11);
        stubPlayer(PLAYER_ID, "Test Player");
        CsvImportDto.MappedPlayerDto p = player(List.of(
                new CsvImportDto.PositionMinute("LB", 10),
                new CsvImportDto.PositionMinute("LCB", 5)));

        newService().confirm(createRequest(110L, p), "test.csv");

        assertThat(savedPositionMinutesByPlayerId().get(PLAYER_ID)).isEqualTo(Map.of("LB", 10, "LCB", 5));
    }
}
