package com.futbold.csvimport;

import com.futbold.match.Match;
import com.futbold.match.MatchRepository;
import com.futbold.player.Player;
import com.futbold.player.PlayerRepository;
import com.futbold.stats.PlayerMatchStat;
import com.futbold.stats.PlayerMatchStatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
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

    public CsvImportDto.ParseResponse parse(MultipartFile file, String mode, Long matchId) {
        // 1. Read CSV lines
        List<String> lines;
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            lines = reader.lines().collect(Collectors.toList());
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Failed to read CSV file");
        }

        // 2. Parse CSV structure
        CsvParser.CsvParseResult parsed = CsvParser.parse(lines);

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

        return playerRows.stream().map(row -> {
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
                posMins.add(new CsvImportDto.PositionMinute(pm.position(), pm.minutes()));
            }

            return new CsvImportDto.PlayerMapping(
                    row.csvName(),
                    row.minutesPlayed(),
                    posMins,
                    status,
                    matchedPlayerId,
                    matchedPlayerName,
                    options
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

    // confirm() will be added in Plan 04-02
}
