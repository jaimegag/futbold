package com.futbold.csvimport;

import com.futbold.match.*;
import com.futbold.player.Player;
import com.futbold.player.PlayerRepository;
import com.futbold.stats.*;
import com.futbold.tournament.Tournament;
import com.futbold.tournament.TournamentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CsvImportService {

    private final PlayerRepository playerRepository;
    private final PlayerMatchStatRepository statRepository;
    private final MatchRepository matchRepository;
    private final TournamentRepository tournamentRepository;
    private final MatchSquadRepository matchSquadRepository;
    private final PlayerMatchPositionMinuteRepository posMinRepository;
    private final MatchEventRepository matchEventRepository;
    private final ImportLogRepository importLogRepository;

    public CsvImportDto.ParseResponse parse(MultipartFile file, String mode, Long matchId) {
        // 1. Read CSV lines
        List<String> lines;
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            lines = reader.lines().collect(Collectors.toList());
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Failed to read CSV file");
        }

        // 2. Parse CSV structure. CsvParser is a pure class that reports malformed input
        // (too short, missing stats header, missing/invalid date) via IllegalArgumentException;
        // translate those into a 400 so bad uploads don't surface as 500s.
        CsvParser.CsvParseResult parsed;
        try {
            parsed = CsvParser.parse(lines);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage());
        }

        // 3. Name matching
        List<Player> roster = playerRepository.findByActiveTrueOrderByJerseyNumberAsc();
        List<CsvImportDto.PlayerMapping> mappings = matchNames(parsed.playerRows(), parsed.positions(), roster);

        // 4. Re-import detection (attach mode only)
        boolean isReimport = false;
        List<String> manuallyEditedNames = List.of();
        CsvImportDto.ScoreConflict scoreConflict = null;

        if ("attach".equals(mode) && matchId != null) {
            Match existingMatch = matchRepository.findById(matchId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Match not found"));

            isReimport = statRepository.existsByMatchIdAndSource(matchId, "CSV_IMPORT");
            if (isReimport) {
                manuallyEditedNames = statRepository.findByMatchIdAndSource(matchId, "MANUAL")
                        .stream()
                        .map(s -> s.getPlayer().getName())
                        .collect(Collectors.toList());
            }

            // Score conflict detection
            if (existingMatch.getGoalsFor() != null && existingMatch.getGoalsAgainst() != null) {
                if (!existingMatch.getGoalsFor().equals(parsed.csvGoalsFor()) ||
                        !existingMatch.getGoalsAgainst().equals(parsed.csvGoalsAgainst())) {
                    scoreConflict = new CsvImportDto.ScoreConflict(
                            existingMatch.getGoalsFor(),
                            existingMatch.getGoalsAgainst(),
                            parsed.csvGoalsFor(),
                            parsed.csvGoalsAgainst()
                    );
                }
            }
        }

        // 5. Map raw CSV events to DTO records
        List<CsvImportDto.ParsedGoalEvent> goalEvents = parsed.goalEvents().stream()
                .map(g -> new CsvImportDto.ParsedGoalEvent(g.minute(), g.scorer(), g.assister(), g.isOwnGoal()))
                .collect(Collectors.toList());

        List<CsvImportDto.ParsedSubEvent> subEvents = parsed.subEvents().stream()
                .map(s -> new CsvImportDto.ParsedSubEvent(s.minute(), s.playerIn(), s.playerOut()))
                .collect(Collectors.toList());

        return new CsvImportDto.ParseResponse(
                parsed.csvOpponent(),
                parsed.csvMatchDate(),
                parsed.csvGoalsFor(),
                parsed.csvGoalsAgainst(),
                mappings,
                isReimport,
                manuallyEditedNames,
                scoreConflict,
                goalEvents,
                subEvents
        );
    }

    private List<CsvImportDto.PlayerMapping> matchNames(
            List<CsvParser.PlayerRow> playerRows,
            List<String> positions,
            List<Player> roster) {

        // Build map: firstNameToken (lowercased) → list of roster players
        Map<String, List<Player>> byFirstName = roster.stream()
                .collect(Collectors.groupingBy(p -> extractFirstName(p.getName())));

        List<CsvImportDto.PlayerOption> allRosterOptions = roster.stream()
                .map(p -> new CsvImportDto.PlayerOption(p.getId(), p.getName()))
                .collect(Collectors.toList());

        return playerRows.stream()
                .filter(row -> row.minutesPlayed() > 0)
                .map(row -> {
            String csvFirstName = extractFirstName(row.csvName());
            List<Player> candidates = byFirstName.getOrDefault(csvFirstName, List.of());

            String status;
            Long matchedPlayerId = null;
            String matchedPlayerName = null;
            List<CsvImportDto.PlayerOption> options;

            if (candidates.size() == 1) {
                status = "MATCHED";
                matchedPlayerId = candidates.get(0).getId();
                matchedPlayerName = candidates.get(0).getName();
                options = List.of();
            } else if (candidates.size() > 1) {
                status = "AMBIGUOUS";
                options = candidates.stream()
                        .map(p -> new CsvImportDto.PlayerOption(p.getId(), p.getName()))
                        .collect(Collectors.toList());
            } else {
                status = "UNRECOGNIZED";
                options = allRosterOptions;  // all active players available for manual mapping
            }

            List<CsvImportDto.PositionMinute> posMins = new ArrayList<>();
            List<CsvParser.PositionMinuteRaw> rawPosMins = row.positionMinutes();
            for (CsvParser.PositionMinuteRaw pm : rawPosMins) {
                // Labels stay verbatim at parse; translation runs at confirm (D-116-01).
                posMins.add(new CsvImportDto.PositionMinute(pm.position(), pm.minutes()));
            }

            return new CsvImportDto.PlayerMapping(
                    row.csvName(),
                    row.minutesPlayed(),
                    posMins,
                    status,
                    matchedPlayerId,
                    matchedPlayerName,
                    options,
                    row.isStarter()    // propagate from parser
            );
        }).collect(Collectors.toList());
    }

    private String extractFirstName(String rawName) {
        return rawName.trim()
                .replaceAll("[^a-zA-Z0-9 ]", "")
                .trim()
                .split("\\s+")[0]
                .toLowerCase();
    }

    /**
     * D-116-02: the one translation call site. Returns, in input order, one entry per non-zero
     * minute label, carrying the format- and formation-translated code. Zero-minute entries are
     * never written.
     */
    private List<CsvImportDto.PositionMinute> translatePositionMinutes(
            List<CsvImportDto.PositionMinute> positionMinutes, int squadSize, String formation,
            String playerName) {
        // D-116-05: first source label seen for each translated code, and the minutes per code, in
        // submission order. One LM+RM pair under 9v9 1-3-2-3 may share CM (D-117-06); at most once per code.
        Map<String, Integer> minutesByCode = new LinkedHashMap<>();
        Map<String, String> sourceLabelByCode = new LinkedHashMap<>();
        Set<String> mergedCodes = new HashSet<>();
        for (CsvImportDto.PositionMinute pm : positionMinutes) {
            if (pm.minutes() == 0) continue;
            String label = pm.position();
            String code = PositionLabelTranslator.translate(label, squadSize, formation);
            String earlierLabel = sourceLabelByCode.putIfAbsent(code, label);
            if (earlierLabel == null) {
                minutesByCode.put(code, pm.minutes());
                continue;
            }
            boolean lmRmPair = ("LM".equals(earlierLabel) && "RM".equals(label))
                || ("RM".equals(earlierLabel) && "LM".equals(label));
            if (squadSize == 9 && PositionLabelTranslator.FORMATION_1_3_2_3.equals(formation)
                    && lmRmPair && mergedCodes.add(code)) {
                minutesByCode.merge(code, pm.minutes(), Integer::sum);
                continue;
            }
            // Fail loud: never sum, drop or keep one of two real minute counts beyond the carve-out
            // above. Confirm is transactional (the annotation below), so a create-mode match or
            // attach-mode wipe already written rolls back.
            String fmt = squadSize == 9
                ? "9v9 match (formation " + formation + ")"
                : squadSize + "v" + squadSize + " match";
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Position labels " + earlierLabel + " and " + label + " both map to " + code
                    + " for " + playerName + " in this " + fmt
                    + " — remove one column from the CSV and re-import.");
        }
        List<CsvImportDto.PositionMinute> result = new ArrayList<>();
        minutesByCode.forEach((code, minutes) -> result.add(new CsvImportDto.PositionMinute(code, minutes)));
        return result;
    }

    /**
     * Resolves the formation to store and translate with, before confirm's first write. D-117-12:
     * exact string equality against the two known values, no trim or case folding. D-117-13: the
     * request's value, else the stored value, else 1-2-1-2-2-1; a non-9v9 match stores NULL.
     */
    private String resolveFormation(String requested, int squadSize, String stored) {
        if (requested != null && squadSize != 9) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Formation '" + requested + "' is not valid for a " + squadSize + "v" + squadSize
                    + " match — choose a 9v9 match or leave the formation out.");
        }
        if (requested != null && !PositionLabelTranslator.KNOWN_9V9_FORMATIONS.contains(requested)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Unknown formation '" + requested + "' — use 1-2-1-2-2-1 or 1-3-2-3, or leave the formation out.");
        }
        if (squadSize != 9) return null;
        if (requested != null) return requested;
        if (stored != null) return stored;
        return PositionLabelTranslator.DEFAULT_9V9_FORMATION;
    }

    /**
     * D-117-14: the labels each 9v9 formation's SubTime export never carries, keyed by the formation
     * in use. A 1-2-1-2-2-1 export has CM and ST columns but no CB or CF; a 1-3-2-3 export is the
     * reverse. Non-zero minutes in one of these columns mean the CSV came from the other formation.
     */
    private static final Map<String, Set<String>> COLUMNS_ONLY_THE_OTHER_EXPORT_HAS = Map.of(
        PositionLabelTranslator.FORMATION_1_2_1_2_2_1, Set.of("CB", "CF"),
        PositionLabelTranslator.FORMATION_1_3_2_3, Set.of("CM", "ST"));

    /**
     * D-120-01: the columns only a 9v9 SubTime export carries. The real 7v7 export is
     * GK,LB,RB,LM,CM,RM,ST; both 9v9 formations carry LF and RF (1-2-1-2-2-1 and 1-3-2-3); the 5v5
     * export carries CB, which is why CB is not in the set (D-120-02). Exactly LF and RF, never a
     * column count.
     */
    private static final Set<String> COLUMNS_ONLY_A_9V9_EXPORT_HAS = Set.of("LF", "RF");

    /**
     * D-117-14 (review WR-01): refuses a 9v9 confirm whose players carry minutes in a column that only
     * the other formation's SubTime export has, so a forgotten Formation picker cannot store a whole
     * match under the wrong roles. Runs before confirm's first write, on the resolved formation (the
     * request's, else the stored one, else the default; D-117-13). It only refuses: the formation is
     * never inferred or switched from the CSV (D-117-01). Exactly the zero-minute entries are skipped
     * (a negative cell is not), the same predicate translatePositionMinutes skips on (review WR-01,
     * D-120). 9v9 only; 7v7 has its own check,
     * reject9v9ColumnsInA7v7Tournament (D-120-03), and 11v11 imports are untouched.
     */
    private void rejectColumnsOfTheOtherFormation(
            List<CsvImportDto.MappedPlayerDto> players, int squadSize, String formation) {
        if (squadSize != 9) return;
        Set<String> foreign = COLUMNS_ONLY_THE_OTHER_EXPORT_HAS.get(formation);
        String other = PositionLabelTranslator.FORMATION_1_2_1_2_2_1.equals(formation)
            ? PositionLabelTranslator.FORMATION_1_3_2_3
            : PositionLabelTranslator.FORMATION_1_2_1_2_2_1;
        for (CsvImportDto.MappedPlayerDto p : players) {
            for (CsvImportDto.PositionMinute pm : p.positionMinutes()) {
                if (pm.minutes() != 0 && foreign.contains(pm.position())) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "This CSV has minutes in its " + pm.position() + " column, which only a " + other
                            + " SubTime export has, but the formation is " + formation
                            + " — set the Formation picker to " + other + " and import again.");
                }
            }
        }
    }

    /**
     * D-120-01: refuses a 7v7 confirm whose players carry non-zero minutes in the LF or RF column, which
     * only a 9v9 SubTime export has, so a 9v9 CSV picked into a 7v7 tournament cannot be silently stored
     * under the 7v7 roles (the 2026-10-10 Princeton incident). Exactly the zero-minute entries are
     * skipped (a negative cell is not), the same predicate translatePositionMinutes skips on (review
     * WR-01, D-120), so no LF/RF entry the translator would store gets past it. 7v7 only (D-120-03):
     * 9v9 belongs to rejectColumnsOfTheOtherFormation and 11v11 is deliberately unguarded. The size is
     * the one confirm already computed through PositionLabelTranslator.effectiveSquadSize, so a NULL
     * squad size counts as 7 (D-120-04). Runs before confirm's first write, so create and attach mode
     * alike leave nothing written (D-120-05). Create mode keeps D-120-06's message; attach mode names the
     * match's tournament and points at a 9v9 tournament's match (D-126-01). It only refuses: the format is
     * never inferred or switched from the CSV. The translator's 7v7 LF/RF cells (D-96-04) are therefore
     * reached only by PositionLabelTranslatorTest; no confirm input can reach them.
     */
    private void reject9v9ColumnsInA7v7Tournament(List<CsvImportDto.MappedPlayerDto> players, int squadSize,
                                                      boolean attach) {
        if (squadSize != 7) return;
        for (CsvImportDto.MappedPlayerDto p : players) {
            for (CsvImportDto.PositionMinute pm : p.positionMinutes()) {
                if (pm.minutes() != 0 && COLUMNS_ONLY_A_9V9_EXPORT_HAS.contains(pm.position())) {
                    String head = "This CSV has minutes in its " + pm.position()
                        + " column, which only a 9v9 SubTime export has, but ";
                    String tail = attach
                        ? "the match's tournament is " + squadSize + "v" + squadSize
                            + " — import it into a 9v9 tournament's match instead."
                        : "the tournament is " + squadSize + "v" + squadSize
                            + " — pick a 9v9 tournament and import again.";
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, head + tail);
                }
            }
        }
    }

    @Transactional
    public CsvImportDto.ConfirmResponse confirm(CsvImportDto.ConfirmRequest req, String originalFilename) {
        // 1. Validate re-import consent
        if ("attach".equals(req.mode()) && req.matchId() != null) {
            boolean isReimport = statRepository.existsByMatchIdAndSource(req.matchId(), "CSV_IMPORT");
            if (isReimport && !req.confirmOverwrite()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Re-import detected. Set confirmOverwrite=true to proceed.");
            }
        }

        // 2. Resolve the tournament (create) or the existing match (attach), then the format and the
        // formation, all before the first write (D-117-12: every formation 400 leaves nothing written;
        // the D-117-14 formation-signature check below is one of them, and so is the D-120-05 7v7 check).
        Tournament tournament;
        Match existing = null;
        if ("create".equals(req.mode())) {
            tournament = tournamentRepository.findById(req.tournamentId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tournament not found"));
        } else {
            existing = matchRepository.findById(req.matchId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Match not found"));
            tournament = existing.getTournament();
        }
        // D-116-01/D-116-06: the format comes from the match's tournament, for create and attach alike.
        int squadSize = PositionLabelTranslator.effectiveSquadSize(tournament.getSquadSize());
        String formation = resolveFormation(req.formation(), squadSize,
            existing != null ? existing.getFormation() : null);
        rejectColumnsOfTheOtherFormation(req.players(), squadSize, formation);
        reject9v9ColumnsInA7v7Tournament(req.players(), squadSize, existing != null);

        Match match;
        if (existing == null) {
            match = Match.builder()
                .tournament(tournament)
                .matchDate(req.matchDate())
                .opponent(req.opponent())
                .status(MatchStatus.COMPLETED)
                .goalsFor(req.goalsFor())
                .goalsAgainst(req.goalsAgainst())
                .formation(formation)
                .build();
            match = matchRepository.save(match);
        } else {
            match = existing;
            if (req.updateScore()) {
                match.setGoalsFor(req.goalsFor());
                match.setGoalsAgainst(req.goalsAgainst());
            }
            match.setStatus(MatchStatus.COMPLETED);
            match.setFormation(formation);
            match = matchRepository.save(match);

            // Stats: wipe only CSV_IMPORT rows (preserve MANUAL user-entered stats)
            statRepository.deleteByMatchIdAndSource(match.getId(), "CSV_IMPORT");
            // Events: CSV is authoritative — wipe all events so nothing duplicates
            matchEventRepository.deleteByMatchId(match.getId());
        }

        Long matchId = match.getId();
        final Match finalMatch = match;
        int statsWritten = 0;
        int eventsWritten = 0;

        // 3. Write player stats + position minutes
        for (CsvImportDto.MappedPlayerDto p : req.players()) {
            Player player = playerRepository.findById(p.playerId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Player not found: " + p.playerId()));

            List<CsvImportDto.PositionMinute> translated =
                translatePositionMinutes(p.positionMinutes(), squadSize, formation, player.getName());

            PlayerMatchStat stat = statRepository.findByMatchIdAndPlayerId(matchId, p.playerId())
                .orElseGet(() -> PlayerMatchStat.builder()
                    .match(finalMatch)
                    .player(player)
                    .build());

            stat.setMinutesPlayed(p.minutesPlayed());
            stat.setSource("CSV_IMPORT");
            stat.setGoals(0);
            stat.setAssists(0);
            stat.getPositionMinutes().clear();
            for (CsvImportDto.PositionMinute pm : translated) {
                stat.getPositionMinutes().add(
                    PlayerMatchPositionMinute.builder()
                        .stat(stat)
                        .position(pm.position())
                        .minutes(pm.minutes())
                        .build()
                );
            }
            statRepository.save(stat);
            statsWritten++;
        }

        // 4. Upsert match squad for all mapped players
        List<Long> mappedPlayerIds = req.players().stream()
            .map(CsvImportDto.MappedPlayerDto::playerId)
            .collect(Collectors.toList());
        for (Long pid : mappedPlayerIds) {
            MatchSquadId squadId = new MatchSquadId(matchId, pid);
            if (matchSquadRepository.existsById(squadId)) {
                matchSquadRepository.deleteById(squadId);
            }
        }
        for (CsvImportDto.MappedPlayerDto p : req.players()) {
            Player player = playerRepository.getReferenceById(p.playerId());
            MatchSquadId squadId = new MatchSquadId(matchId, p.playerId());
            MatchSquad entry = MatchSquad.builder()
                .id(squadId)
                .match(match)
                .player(player)
                .role(p.isStarter() ? SquadRole.STARTER : SquadRole.SUB)
                .build();
            matchSquadRepository.save(entry);
        }

        // 5. Write goal events (source=CSV_IMPORT)
        for (CsvImportDto.ParsedGoalDto g : req.goals()) {
            Player scorer = g.scorerPlayerId() != null
                ? playerRepository.getReferenceById(g.scorerPlayerId())
                : null;
            Player assister = g.assisterPlayerId() != null
                ? playerRepository.getReferenceById(g.assisterPlayerId())
                : null;
            MatchEvent event = MatchEvent.builder()
                .match(match)
                .eventType(EventType.GOAL)
                .player(scorer)
                .assistPlayer(assister)
                .minute(g.minute())
                .ownGoal(g.isOwnGoal())
                .guestPlayerName(g.scorerGuestName())
                .assistGuestName(g.assisterGuestName())
                .source("CSV_IMPORT")
                .build();
            matchEventRepository.save(event);
            eventsWritten++;

            // Update goals/assists on CSV_IMPORT stat rows
            if (scorer != null && !g.isOwnGoal()) {
                statRepository.findByMatchIdAndPlayerId(matchId, scorer.getId()).ifPresent(s -> {
                    s.setGoals(s.getGoals() + 1);
                    statRepository.save(s);
                });
            }
            if (assister != null) {
                statRepository.findByMatchIdAndPlayerId(matchId, assister.getId()).ifPresent(s -> {
                    s.setAssists(s.getAssists() + 1);
                    statRepository.save(s);
                });
            }
        }

        // 6. Write substitution events (source=CSV_IMPORT)
        for (CsvImportDto.ParsedSubDto s : req.subs()) {
            Player playerIn = s.playerInId() != null
                ? playerRepository.getReferenceById(s.playerInId())
                : null;
            Player playerOut = s.playerOutId() != null
                ? playerRepository.getReferenceById(s.playerOutId())
                : null;
            MatchEvent event = MatchEvent.builder()
                .match(match)
                .eventType(EventType.SUBSTITUTION)
                .player(playerIn)
                .playerOut(playerOut)
                .minute(s.minute())
                .guestPlayerName(s.playerInGuestName())
                .playerOutGuestName(s.playerOutGuestName())
                .source("CSV_IMPORT")
                .build();
            matchEventRepository.save(event);
            eventsWritten++;
        }

        // Write import log record
        ImportLog logEntry = ImportLog.builder()
            .importedAt(java.time.Instant.now())
            .filename(originalFilename != null ? originalFilename : "unknown.csv")
            .rowCount(req.players().size())
            .match(match)
            .build();
        importLogRepository.save(logEntry);

        return new CsvImportDto.ConfirmResponse(matchId, statsWritten, eventsWritten);
    }
}
