package com.futbold.match;

import com.futbold.player.Player;
import com.futbold.player.PlayerRepository;
import com.futbold.stats.StatsService;
import com.futbold.tournament.Tournament;
import com.futbold.tournament.TournamentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MatchService {

    private final MatchRepository matchRepository;
    private final MatchSquadRepository matchSquadRepository;
    private final MatchEventRepository matchEventRepository;
    private final TournamentRepository tournamentRepository;
    private final PlayerRepository playerRepository;
    private final StatsService statsService;

    // --- Matches ---

    public List<MatchDto.MatchResponse> findAll() {
        return matchRepository.findAllWithTournament()
            .stream()
            .map(this::toMatchResponse)
            .collect(Collectors.toList());
    }

    // 93-02 D-06/D-09: the tournament's full fixture list for a token user — not scoped to the
    // player's own squad rows. First caller of findAllByTournamentIdWithTournament, which already
    // orders by matchDate DESC, identical to findAllWithTournament().
    public List<MatchDto.MatchResponse> findByTournamentId(Long tournamentId) {
        // IN-01 (93 code review): 404 on an unknown tournament rather than an empty list, matching
        // the three sibling token endpoints (detail/standings/bracket all route through
        // TournamentService.findOrThrow). Without this, "tournament has no matches" and "tournament
        // does not exist" are the same response on this endpoint alone.
        if (!tournamentRepository.existsById(tournamentId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Tournament not found");
        }
        return matchRepository.findAllByTournamentIdWithTournament(tournamentId)
            .stream()
            .map(this::toMatchResponse)
            .collect(Collectors.toList());
    }

    public MatchDto.MatchResponse findById(Long id) {
        Match match = matchRepository.findByIdWithTournament(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Match not found"));
        return toMatchResponse(match);
    }

    @Transactional
    public MatchDto.MatchResponse create(MatchDto.CreateMatchRequest req) {
        Tournament tournament = tournamentRepository.findById(req.tournamentId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tournament not found"));

        HomeAway homeAway = null;
        if (req.homeAway() != null && !req.homeAway().isBlank()) {
            homeAway = parseHomeAway(req.homeAway());
        }

        Match match = Match.builder()
            .tournament(tournament)
            .matchDate(req.matchDate())
            .opponent(req.opponent())
            .venue(req.venue())
            .homeAway(homeAway)
            .round(req.round())
            .build();

        return toMatchResponse(matchRepository.save(match));
    }

    @Transactional
    public MatchDto.MatchResponse update(Long id, MatchDto.UpdateMatchRequest req) {
        Match match = findMatchOrThrow(id);

        HomeAway homeAway = null;
        if (req.homeAway() != null && !req.homeAway().isBlank()) {
            homeAway = parseHomeAway(req.homeAway());
        }

        match.setMatchDate(req.matchDate());
        match.setOpponent(req.opponent());
        match.setVenue(req.venue());
        match.setHomeAway(homeAway);
        match.setRound(req.round());

        return toMatchResponse(matchRepository.save(match));
    }

    @Transactional
    public MatchDto.MatchResponse updateScore(Long id, MatchDto.UpdateScoreRequest req) {
        Match match = findMatchOrThrow(id);
        match.setGoalsFor(req.goalsFor());
        match.setGoalsAgainst(req.goalsAgainst());
        // Penalty validation
        boolean hasPenalties = req.penaltyFor() != null || req.penaltyAgainst() != null;
        if (hasPenalties) {
            if (req.penaltyFor() == null || req.penaltyAgainst() == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Both penalty scores are required for a shootout.");
            }
            if (!req.goalsFor().equals(req.goalsAgainst())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Penalty scores are only valid when regulation is tied.");
            }
            if (req.penaltyFor().equals(req.penaltyAgainst())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Penalty scores must differ — a shootout always has a winner.");
            }
        }
        // If regulation is not tied, clear any stale penalty columns regardless of request payload
        if (!req.goalsFor().equals(req.goalsAgainst())) {
            match.setPenaltyFor(null);
            match.setPenaltyAgainst(null);
        } else {
            match.setPenaltyFor(req.penaltyFor());
            match.setPenaltyAgainst(req.penaltyAgainst());
        }
        return toMatchResponse(matchRepository.save(match));
    }

    @Transactional
    public MatchDto.MatchResponse updateStatus(Long id, MatchDto.UpdateStatusRequest req) {
        Match match = findMatchOrThrow(id);
        MatchStatus status = parseMatchStatus(req.status());
        match.setStatus(status);
        return toMatchResponse(matchRepository.save(match));
    }

    @Transactional
    public void delete(Long id) {
        findMatchOrThrow(id);
        matchRepository.deleteById(id);
    }

    // --- Squad ---

    public List<MatchDto.SquadEntryResponse> getSquad(Long matchId) {
        findMatchOrThrow(matchId);
        return matchSquadRepository.findByMatchIdWithPlayers(matchId)
            .stream()
            .map(ms -> new MatchDto.SquadEntryResponse(
                ms.getPlayer().getId(),
                ms.getPlayer().getName(),
                ms.getPlayer().isActive(),
                ms.getRole().name()))
            .collect(Collectors.toList());
    }

    @Transactional
    public List<MatchDto.SquadEntryResponse> updateSquad(Long matchId, MatchDto.UpdateSquadRequest req, boolean unlock) {
        Match match = findMatchOrThrow(matchId);

        if (match.getStatus() == MatchStatus.COMPLETED && !unlock) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                "Squad is locked for completed matches. Pass unlock=true to override.");
        }

        matchSquadRepository.deleteByMatchId(matchId);

        List<MatchSquad> squadEntries = req.squad().stream().map(entry -> {
            SquadRole role = parseSquadRole(entry.role());
            Player player = playerRepository.findById(entry.playerId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Player not found: " + entry.playerId()));

            MatchSquadId squadId = new MatchSquadId(matchId, entry.playerId());
            return MatchSquad.builder()
                .id(squadId)
                .match(match)
                .player(player)
                .role(role)
                .build();
        }).collect(Collectors.toList());

        List<MatchSquad> saved = matchSquadRepository.saveAll(squadEntries);

        statsService.syncStatRowsToSquad(matchId);

        return saved.stream()
            .map(ms -> new MatchDto.SquadEntryResponse(
                ms.getPlayer().getId(),
                ms.getPlayer().getName(),
                ms.getPlayer().isActive(),
                ms.getRole().name()))
            .collect(Collectors.toList());
    }

    // --- Events ---

    public List<MatchDto.MatchEventResponse> getEvents(Long matchId) {
        findMatchOrThrow(matchId);
        return matchEventRepository.findByMatchIdOrderByMinute(matchId)
            .stream()
            .map(this::toEventResponse)
            .collect(Collectors.toList());
    }

    @Transactional
    public List<MatchDto.MatchEventResponse> bulkReplaceEvents(Long matchId, MatchDto.BulkEventsRequest req) {
        Match match = findMatchOrThrow(matchId);

        // Validate events
        for (MatchDto.MatchEventRequest evtReq : req.events()) {
            EventType eventType = parseEventType(evtReq.eventType());
            if (eventType == EventType.SUBSTITUTION
                    && evtReq.playerOutId() == null
                    && (evtReq.playerOutGuestName() == null || evtReq.playerOutGuestName().isBlank())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "SUBSTITUTION event requires player_out_id or player_out_guest_name");
            }
            if (eventType == EventType.GOAL && evtReq.isOwnGoal() && evtReq.playerId() != null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Own goal (is_own_goal=true) must have null player_id");
            }
        }

        matchEventRepository.deleteByMatchId(matchId);

        List<MatchEvent> events = req.events().stream().map(evtReq -> {
            EventType eventType = parseEventType(evtReq.eventType());

            Player player = null;
            if (evtReq.playerId() != null) {
                player = playerRepository.findById(evtReq.playerId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Player not found: " + evtReq.playerId()));
            }

            Player assistPlayer = null;
            if (evtReq.assistPlayerId() != null) {
                assistPlayer = playerRepository.findById(evtReq.assistPlayerId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Assist player not found: " + evtReq.assistPlayerId()));
            }

            Player playerOut = null;
            if (evtReq.playerOutId() != null) {
                playerOut = playerRepository.findById(evtReq.playerOutId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Player out not found: " + evtReq.playerOutId()));
            }

            return MatchEvent.builder()
                .match(match)
                .eventType(eventType)
                .player(player)
                .minute(evtReq.minute())
                .assistPlayer(assistPlayer)
                .playerOut(playerOut)
                .ownGoal(evtReq.isOwnGoal())
                .guestPlayerName(evtReq.guestPlayerName())
                .assistGuestName(evtReq.assistGuestName())
                .playerOutGuestName(evtReq.playerOutGuestName())
                .build();
        }).collect(Collectors.toList());

        List<MatchEvent> saved = matchEventRepository.saveAll(events);

        statsService.recomputeGoalsAssistsFromEvents(matchId);

        return saved.stream()
            .map(this::toEventResponse)
            .collect(Collectors.toList());
    }

    // --- Helpers ---

    private Match findMatchOrThrow(Long id) {
        return matchRepository.findByIdWithTournament(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Match not found"));
    }

    private String deriveResult(Match m) {
        if (m.getStatus() != MatchStatus.COMPLETED) return null;
        if (m.getGoalsFor() == null || m.getGoalsAgainst() == null) return null;
        int gf = m.getGoalsFor(), ga = m.getGoalsAgainst();
        if (gf != ga) return gf > ga ? "W" : "L";
        // Regulation tied — check penalty shootout
        if (m.getPenaltyFor() != null && m.getPenaltyAgainst() != null
                && !m.getPenaltyFor().equals(m.getPenaltyAgainst())) {
            return m.getPenaltyFor() > m.getPenaltyAgainst() ? "W" : "L";
        }
        return "D";
    }

    private MatchDto.MatchResponse toMatchResponse(Match m) {
        return new MatchDto.MatchResponse(
            m.getId(),
            m.getTournament().getId(),
            m.getTournament().getName(),
            m.getMatchDate(),
            m.getOpponent(),
            m.getVenue(),
            m.getHomeAway() != null ? m.getHomeAway().name() : null,
            m.getStatus().name(),
            m.getGoalsFor(),
            m.getGoalsAgainst(),
            m.getPenaltyFor(),
            m.getPenaltyAgainst(),
            m.getRound() != null ? m.getRound().name() : null,
            // Review IN-01: a formation means something only while the tournament is 9v9 (D-117-02).
            // Gated on read, never clears the stored value. Since MATCH-16 the API refuses a squad-size
            // change once a match exists, so the gate covers data changed before MATCH-16 shipped and
            // any hand-written SQL change (D-126-08).
            Integer.valueOf(9).equals(m.getTournament().getSquadSize()) ? m.getFormation() : null,
            deriveResult(m));
    }

    private MatchDto.MatchEventResponse toEventResponse(MatchEvent e) {
        return new MatchDto.MatchEventResponse(
            e.getId(),
            e.getMatch().getId(),
            e.getEventType().name(),
            e.getPlayer() != null ? e.getPlayer().getId() : null,
            e.getPlayer() != null ? e.getPlayer().getName() : null,
            e.getGuestPlayerName(),
            e.getMinute(),
            e.getAssistPlayer() != null ? e.getAssistPlayer().getId() : null,
            e.getAssistPlayer() != null ? e.getAssistPlayer().getName() : null,
            e.getAssistGuestName(),
            e.getPlayerOut() != null ? e.getPlayerOut().getId() : null,
            e.getPlayerOut() != null ? e.getPlayerOut().getName() : null,
            e.getPlayerOutGuestName(),
            e.isOwnGoal());
    }

    private HomeAway parseHomeAway(String value) {
        try {
            return HomeAway.valueOf(value.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid homeAway value: " + value);
        }
    }

    private MatchStatus parseMatchStatus(String value) {
        try {
            return MatchStatus.valueOf(value.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status: " + value);
        }
    }

    private SquadRole parseSquadRole(String value) {
        try {
            return SquadRole.valueOf(value.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid squad role: " + value);
        }
    }

    private EventType parseEventType(String value) {
        try {
            return EventType.valueOf(value.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid event type: " + value);
        }
    }
}
