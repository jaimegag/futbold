package com.futbold.tournament;

import com.futbold.match.Match;
import com.futbold.match.MatchRepository;
import com.futbold.match.MatchStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TournamentService {

    private final TournamentRepository tournamentRepository;
    private final TeamStandingRepository standingRepository;
    private final ExternalMatchRepository externalMatchRepository;
    private final MatchRepository matchRepository;

    private static final String TOURNAMENT_NOT_FOUND = "Tournament not found";

    // Keep byte-identical to the lock note in frontend/src/features/tournament/TournamentForm.tsx (D-128-10).
    private static final String SQUAD_SIZE_FIXED_MESSAGE =
        "Squad size is fixed once matches exist — delete the matches to change it.";

    public List<TournamentDto.TournamentResponse> findAll() {
        return tournamentRepository.findAllByOrderByCreatedAtDesc()
            .stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    // 93-01 D-01/D-04: player-scoped list for a token holder — only tournaments the player
    // has a match_squads row in (D-02's definition of "played in").
    public List<TournamentDto.TournamentResponse> findByPlayerId(Long playerId) {
        return tournamentRepository.findByPlayerSquadMembership(playerId)
            .stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public TournamentDto.TournamentResponse findById(Long id) {
        return toResponse(findOrThrow(id));
    }

    // VIEW-21 (Phase 144): the token tournament reads answer only for tournaments the player has a
    // match_squads row in (D-02: the same rule as findByPlayerId). Anything else, existing or not,
    // gets the unknown-id 404 exactly (D-01), so one exists check covers both cases and a token
    // cannot probe which ids exist.
    public void requirePlayerInTournament(Long playerId, Long tournamentId) {
        if (!tournamentRepository.existsPlayerSquadMembership(playerId, tournamentId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, TOURNAMENT_NOT_FOUND);
        }
    }

    @Transactional
    public TournamentDto.TournamentResponse create(TournamentDto.CreateTournamentRequest req) {
        TournamentFormat format = parseFormat(req.format());
        Tournament tournament = Tournament.builder()
            .name(req.name())
            .format(format)
            .season(req.season())
            .startDate(req.startDate())
            .endDate(req.endDate())
            .gameDuration(req.gameDuration())
            .squadSize(validateSquadSize(req.squadSize()))
            .build();
        return toResponse(tournamentRepository.save(tournament));
    }

    @Transactional
    public TournamentDto.TournamentResponse update(Long id, TournamentDto.UpdateTournamentRequest req) {
        Tournament tournament = findOrThrow(id);
        TournamentFormat format = parseFormat(req.format());
        Integer squadSize = validateSquadSize(req.squadSize());
        // D-126-06: checked before any setter, so a refused PUT writes nothing.
        rejectSquadSizeChangeOnceMatchesExist(tournament, squadSize);
        tournament.setName(req.name());
        tournament.setFormat(format);
        tournament.setSeason(req.season());
        tournament.setStartDate(req.startDate());
        tournament.setEndDate(req.endDate());
        tournament.setGameDuration(req.gameDuration());
        tournament.setSquadSize(squadSize);
        Tournament saved = tournamentRepository.save(tournament);
        // Stored formations are never touched here. A squad-size change is refused once matches
        // exist (D-126-06), so a change can only happen while there are no formations to keep.
        // MatchService still hides a formation while the tournament is not 9v9, which covers data
        // changed before MATCH-16 shipped and any hand-written SQL change (D-126-08).
        return toResponse(saved);
    }

    private void rejectSquadSizeChangeOnceMatchesExist(Tournament tournament, Integer squadSize) {
        // A stored NULL counts as 7 (D-116-07 NULL-as-7); the Edit form can only show a NULL as 7.
        int stored = tournament.getSquadSize() == null ? 7 : tournament.getSquadSize();
        if (stored != squadSize && matchRepository.existsByTournamentId(tournament.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, SQUAD_SIZE_FIXED_MESSAGE);
        }
    }

    @Transactional
    public TournamentDto.TournamentResponse activate(Long id) {
        Tournament tournament = findOrThrow(id);
        try {
            // saveAndFlush (not save) is load-bearing here: Hibernate's default dirty-check
            // flush order does not guarantee this clear is written before the target's set
            // below, and the V15 partial unique index rejects any instant where two rows are
            // both is_active=true — even transiently within the same transaction. A plain
            // save() left both updates to flush together in an order that could put the
            // target's "true" write first, tripping the index against the still-active
            // previous row (found via Task 3's activateTournament_clearsPreviouslyActive).
            tournamentRepository.findByActiveTrue()
                    .filter(t -> !t.getId().equals(id))
                    .ifPresent(previouslyActive -> {
                        previouslyActive.setActive(false);
                        tournamentRepository.saveAndFlush(previouslyActive);
                    });
            tournament.setActive(true);
            // saveAndFlush, not save: `tournament` is already managed, so save() is a no-op
            // merge and the UPDATE would flush at COMMIT — after this method (and this
            // try/catch) has returned. A concurrent activate that won the race between our
            // findByActiveTrue() read and our commit would then violate the V15 partial
            // unique index outside the catch, surfacing as an unhandled 500 instead of the
            // 409 TOUR-06 requires. Flushing here brings that violation inside the catch.
            return toResponse(tournamentRepository.saveAndFlush(tournament));
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Cannot activate tournament: another tournament is already active.");
        }
    }

    @Transactional
    public TournamentDto.TournamentResponse deactivate(Long id) {
        Tournament tournament = findOrThrow(id);
        tournament.setActive(false);
        return toResponse(tournamentRepository.save(tournament));
    }

    @Transactional
    public void delete(Long id) {
        findOrThrow(id);
        try {
            tournamentRepository.deleteById(id);
            tournamentRepository.flush();
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Cannot delete tournament: it still has matches. Delete all matches first.");
        }
    }

    // --- Standings ---

    @Transactional(readOnly = true)
    public TournamentDto.StandingsResponse getStandings(Long tournamentId) {
        Tournament tournament = findOrThrow(tournamentId);
        if (tournament.getFormat() != TournamentFormat.LEAGUE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Standings are only available for LEAGUE tournaments");
        }

        // Compute our team row from completed matches
        List<Match> completed = matchRepository.findByTournamentIdAndStatus(tournamentId, MatchStatus.COMPLETED);
        int p = completed.size();
        int w = (int) completed.stream()
                .filter(m -> m.getGoalsFor() != null && m.getGoalsAgainst() != null
                        && m.getGoalsFor() > m.getGoalsAgainst())
                .count();
        int d = (int) completed.stream()
                .filter(m -> m.getGoalsFor() != null && m.getGoalsAgainst() != null
                        && m.getGoalsFor().equals(m.getGoalsAgainst()))
                .count();
        int l = p - w - d;
        int gf = completed.stream()
                .filter(m -> m.getGoalsFor() != null)
                .mapToInt(Match::getGoalsFor).sum();
        int ga = completed.stream()
                .filter(m -> m.getGoalsAgainst() != null)
                .mapToInt(Match::getGoalsAgainst).sum();
        int gd = gf - ga;
        int pts = w * 3 + d;
        TournamentDto.StandingsRowResponse ourRow = new TournamentDto.StandingsRowResponse(
                null, "Our Team", p, w, d, l, gf, ga, gd, pts, true);

        // Load manual opponent rows
        List<TournamentDto.StandingsRowResponse> manualRows = standingRepository
                .findByTournamentId(tournamentId)
                .stream()
                .map(this::toStandingsRow)
                .collect(Collectors.toList());

        // Combine and sort: pts desc, gd desc, gf desc
        List<TournamentDto.StandingsRowResponse> allRows = new ArrayList<>();
        allRows.add(ourRow);
        allRows.addAll(manualRows);
        allRows.sort(Comparator
                .comparingInt(TournamentDto.StandingsRowResponse::points).reversed()
                .thenComparingInt(TournamentDto.StandingsRowResponse::goalDifference).reversed()
                .thenComparingInt(TournamentDto.StandingsRowResponse::goalsFor).reversed());

        return new TournamentDto.StandingsResponse(allRows);
    }

    @Transactional
    public TournamentDto.StandingsRowResponse addStanding(Long tournamentId,
                                                           TournamentDto.CreateStandingRequest req) {
        Tournament tournament = findOrThrow(tournamentId);
        if (tournament.getFormat() != TournamentFormat.LEAGUE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Standings are only available for LEAGUE tournaments");
        }

        TeamStanding standing = TeamStanding.builder()
                .tournament(tournament)
                .teamName(req.teamName())
                .played(req.played())
                .won(req.won())
                .drawn(req.drawn())
                .lost(req.lost())
                .goalsFor(req.goalsFor())
                .goalsAgainst(req.goalsAgainst())
                .build();

        try {
            TeamStanding saved = standingRepository.save(standing);
            return toStandingsRow(saved);
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "A standing for team '" + req.teamName() + "' already exists in this tournament");
        }
    }

    @Transactional
    public TournamentDto.StandingsRowResponse updateStanding(Long tournamentId, Long standingId,
                                                              TournamentDto.UpdateStandingRequest req) {
        Tournament tournament = findOrThrow(tournamentId);
        if (tournament.getFormat() != TournamentFormat.LEAGUE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Standings are only available for LEAGUE tournaments");
        }

        TeamStanding standing = standingRepository.findById(standingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Standing not found"));
        if (!standing.getTournament().getId().equals(tournamentId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Standing not found in this tournament");
        }

        standing.setTeamName(req.teamName());
        standing.setPlayed(req.played());
        standing.setWon(req.won());
        standing.setDrawn(req.drawn());
        standing.setLost(req.lost());
        standing.setGoalsFor(req.goalsFor());
        standing.setGoalsAgainst(req.goalsAgainst());

        return toStandingsRow(standingRepository.save(standing));
    }

    @Transactional
    public void deleteStanding(Long tournamentId, Long standingId) {
        findOrThrow(tournamentId);
        TeamStanding standing = standingRepository.findById(standingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Standing not found"));
        if (!standing.getTournament().getId().equals(tournamentId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Standing not found in this tournament");
        }
        standingRepository.deleteById(standingId);
    }

    // --- Bracket ---

    @Transactional(readOnly = true)
    public TournamentDto.BracketResponse getBracket(Long tournamentId) {
        Tournament tournament = findOrThrow(tournamentId);
        if (tournament.getFormat() != TournamentFormat.CUP) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Bracket is only available for CUP tournaments");
        }

        // Our matches with a round set
        List<Match> ourMatches = matchRepository.findByTournamentIdAndRoundIsNotNull(tournamentId);
        // External matches
        List<ExternalMatch> externalMatches = externalMatchRepository.findByTournamentId(tournamentId);

        // Group by round
        // Track earliest date per round (from our matches only — external matches have no date)
        Map<String, LocalDate> earliestDateByRound = ourMatches.stream()
                .collect(Collectors.toMap(
                        m -> m.getRound().name(),
                        Match::getMatchDate,
                        (d1, d2) -> d1.isBefore(d2) ? d1 : d2));

        // Collect bracket matches per round
        Map<String, List<TournamentDto.BracketMatchResponse>> matchesByRound =
                new java.util.LinkedHashMap<>();

        for (Match m : ourMatches) {
            String round = m.getRound().name();
            boolean isHome = m.getHomeAway() != null &&
                    m.getHomeAway().name().equals("HOME");
            String homeTeam = isHome ? "Us" : m.getOpponent();
            String awayTeam = isHome ? m.getOpponent() : "Us";
            // If homeAway is null, default: homeTeam="Us", awayTeam=opponent, isOurTeamHome=true
            if (m.getHomeAway() == null) {
                homeTeam = "Us";
                awayTeam = m.getOpponent();
                isHome = true;
            }
            Integer homeScore = isHome ? m.getGoalsFor() : m.getGoalsAgainst();
            Integer awayScore = isHome ? m.getGoalsAgainst() : m.getGoalsFor();
            Integer homePenalty = isHome ? m.getPenaltyFor() : m.getPenaltyAgainst();
            Integer awayPenalty = isHome ? m.getPenaltyAgainst() : m.getPenaltyFor();
            TournamentDto.BracketMatchResponse resp = new TournamentDto.BracketMatchResponse(
                    m.getId(), "OUR_MATCH", homeTeam, awayTeam,
                    homeScore, awayScore, homePenalty, awayPenalty, isHome, m.getId());
            matchesByRound.computeIfAbsent(round, k -> new ArrayList<>()).add(resp);
        }

        for (ExternalMatch em : externalMatches) {
            String round = em.getRound();
            TournamentDto.BracketMatchResponse resp = new TournamentDto.BracketMatchResponse(
                    em.getId(), "EXTERNAL", em.getHomeTeam(), em.getAwayTeam(),
                    em.getHomeScore(), em.getAwayScore(), em.getHomePenalty(), em.getAwayPenalty(),
                    false, null);
            matchesByRound.computeIfAbsent(round, k -> new ArrayList<>()).add(resp);
        }

        // Sort rounds: by earliest match date, then alphabetically for rounds with no date
        List<TournamentDto.BracketRoundResponse> rounds = matchesByRound.entrySet().stream()
                .sorted(Comparator.comparing(
                        (Map.Entry<String, List<TournamentDto.BracketMatchResponse>> e) -> {
                            LocalDate date = earliestDateByRound.get(e.getKey());
                            return date != null ? date : LocalDate.MAX;
                        })
                        .thenComparing(Map.Entry::getKey))
                .map(e -> new TournamentDto.BracketRoundResponse(e.getKey(), e.getValue()))
                .collect(Collectors.toList());

        return new TournamentDto.BracketResponse(rounds);
    }

    @Transactional
    public TournamentDto.BracketMatchResponse createExternalMatch(Long tournamentId,
                                                                   TournamentDto.CreateExternalMatchRequest req) {
        Tournament tournament = findOrThrow(tournamentId);
        if (tournament.getFormat() != TournamentFormat.CUP) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Bracket is only available for CUP tournaments");
        }

        validateExternalMatchPenalties(req.homeScore(), req.awayScore(), req.homePenalty(), req.awayPenalty());

        // Determine effective penalty values (clear if regulation is not tied)
        Integer homePenalty = null;
        Integer awayPenalty = null;
        if (req.homeScore() != null && req.awayScore() != null && req.homeScore().equals(req.awayScore())) {
            homePenalty = req.homePenalty();
            awayPenalty = req.awayPenalty();
        }

        ExternalMatch em = ExternalMatch.builder()
                .tournament(tournament)
                .round(req.round())
                .homeTeam(req.homeTeam())
                .awayTeam(req.awayTeam())
                .homeScore(req.homeScore())
                .awayScore(req.awayScore())
                .homePenalty(homePenalty)
                .awayPenalty(awayPenalty)
                .build();

        ExternalMatch saved = externalMatchRepository.save(em);
        return new TournamentDto.BracketMatchResponse(
                saved.getId(), "EXTERNAL", saved.getHomeTeam(), saved.getAwayTeam(),
                saved.getHomeScore(), saved.getAwayScore(),
                saved.getHomePenalty(), saved.getAwayPenalty(), false, null);
    }

    @Transactional
    public TournamentDto.BracketMatchResponse updateExternalMatch(Long tournamentId, Long externalMatchId,
                                                                   TournamentDto.UpdateExternalMatchRequest req) {
        findOrThrow(tournamentId);
        ExternalMatch em = externalMatchRepository.findById(externalMatchId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "External match not found"));
        if (!em.getTournament().getId().equals(tournamentId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "External match not found in this tournament");
        }

        validateExternalMatchPenalties(req.homeScore(), req.awayScore(), req.homePenalty(), req.awayPenalty());

        em.setRound(req.round());
        em.setHomeTeam(req.homeTeam());
        em.setAwayTeam(req.awayTeam());
        em.setHomeScore(req.homeScore());
        em.setAwayScore(req.awayScore());
        // Clear stale penalty columns if regulation is not tied
        if (req.homeScore() != null && req.awayScore() != null && req.homeScore().equals(req.awayScore())) {
            em.setHomePenalty(req.homePenalty());
            em.setAwayPenalty(req.awayPenalty());
        } else {
            em.setHomePenalty(null);
            em.setAwayPenalty(null);
        }

        ExternalMatch saved = externalMatchRepository.save(em);
        return new TournamentDto.BracketMatchResponse(
                saved.getId(), "EXTERNAL", saved.getHomeTeam(), saved.getAwayTeam(),
                saved.getHomeScore(), saved.getAwayScore(),
                saved.getHomePenalty(), saved.getAwayPenalty(), false, null);
    }

    @Transactional
    public void deleteExternalMatch(Long tournamentId, Long externalMatchId) {
        findOrThrow(tournamentId);
        ExternalMatch em = externalMatchRepository.findById(externalMatchId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "External match not found"));
        if (!em.getTournament().getId().equals(tournamentId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "External match not found in this tournament");
        }
        externalMatchRepository.deleteById(externalMatchId);
    }

    // --- Helpers ---

    private void validateExternalMatchPenalties(Integer homeScore, Integer awayScore,
                                                 Integer homePenalty, Integer awayPenalty) {
        boolean hasPenalties = homePenalty != null || awayPenalty != null;
        if (hasPenalties) {
            if (homePenalty == null || awayPenalty == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Both penalty scores are required for a shootout.");
            }
            if (homeScore == null || awayScore == null || !homeScore.equals(awayScore)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Penalty scores are only valid when regulation is tied.");
            }
            if (homePenalty.equals(awayPenalty)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Penalty scores must differ — a shootout always has a winner.");
            }
        }
    }

    private Tournament findOrThrow(Long id) {
        return tournamentRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, TOURNAMENT_NOT_FOUND));
    }

    private TournamentFormat parseFormat(String format) {
        try {
            return TournamentFormat.valueOf(format.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid format: " + format);
        }
    }

    private Integer validateSquadSize(Integer squadSize) {
        if (squadSize == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Squad size is required");
        }
        if (squadSize != 7 && squadSize != 9 && squadSize != 11) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Must be 7, 9, or 11");
        }
        return squadSize;
    }

    private TournamentDto.TournamentResponse toResponse(Tournament t) {
        return new TournamentDto.TournamentResponse(
            t.getId(),
            t.getName(),
            t.getFormat().name(),
            t.getSeason(),
            t.getStartDate(),
            t.getEndDate(),
            t.getGameDuration(),
            t.getSquadSize(),
            t.isActive(),
            // D-126-04: derived on every response, never stored. One exists query per tournament,
            // acceptable for one manager with a handful of tournaments.
            matchRepository.existsByTournamentId(t.getId())
        );
    }

    private TournamentDto.StandingsRowResponse toStandingsRow(TeamStanding s) {
        int gd = s.getGoalsFor() - s.getGoalsAgainst();
        int pts = s.getWon() * 3 + s.getDrawn();
        return new TournamentDto.StandingsRowResponse(
                s.getId(), s.getTeamName(), s.getPlayed(), s.getWon(), s.getDrawn(), s.getLost(),
                s.getGoalsFor(), s.getGoalsAgainst(), gd, pts, false);
    }
}
