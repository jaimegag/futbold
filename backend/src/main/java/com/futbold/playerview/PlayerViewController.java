package com.futbold.playerview;

import com.futbold.match.MatchDto;
import com.futbold.match.MatchService;
import com.futbold.player.Player;
import com.futbold.stats.StatsDto;
import com.futbold.stats.StatsService;
import com.futbold.tournament.TournamentDto;
import com.futbold.tournament.TournamentService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class PlayerViewController {

    private final PlayerViewService playerViewService;
    private final StatsService statsService;
    private final TournamentService tournamentService;
    private final MatchService matchService;

    // --- Manager-facing player view endpoints (session-authenticated, /api/players/** path) ---

    @GetMapping("/api/players/{playerId}/view/stats")
    public PlayerViewDto.StatsResponse getManagerPlayerStats(
            @PathVariable Long playerId,
            @RequestParam(required = false) List<Long> tournamentIds,
            @RequestParam(required = false) List<String> seasons) {
        Player player = playerViewService.getPlayerById(playerId);
        return playerViewService.getPlayerStats(player, tournamentIds, seasons);
    }

    @GetMapping("/api/players/{playerId}/view/matches")
    public PlayerViewDto.MatchHistoryResponse getManagerMatchHistory(@PathVariable Long playerId) {
        Player player = playerViewService.getPlayerById(playerId);
        return playerViewService.getMatchHistory(player);
    }

    // 98-01 D-98-01/D-98-02: session-gated manager mirror of the token-side tournaments
    // endpoint below. getPlayerById 404s on an unknown playerId (same guard the two mirrors
    // above use); findByPlayerId is reused verbatim — zero new service/repository code — so
    // both auth modes return byte-identical lists for the same player (CARD-20's convergence).
    @GetMapping("/api/players/{playerId}/view/tournaments")
    public List<TournamentDto.TournamentResponse> getManagerTournaments(@PathVariable Long playerId) {
        playerViewService.getPlayerById(playerId);
        return tournamentService.findByPlayerId(playerId);
    }

    // --- Token management endpoints (not intercepted — numeric playerId, not UUID) ---

    @PostMapping("/api/player/{playerId}/token")
    public ResponseEntity<PlayerViewDto.TokenResponse> generateToken(
            @PathVariable Long playerId) {
        PlayerAccessToken token = playerViewService.generateToken(playerId);
        return ResponseEntity.ok(new PlayerViewDto.TokenResponse(
                playerId,
                token.getToken().toString(),
                token.getExpiresAt().toString()
        ));
    }

    @GetMapping("/api/player/{playerId}/token")
    public ResponseEntity<PlayerViewDto.TokenResponse> getExistingToken(
            @PathVariable Long playerId) {
        return playerViewService.getExistingToken(playerId)
                .map(t -> ResponseEntity.ok(new PlayerViewDto.TokenResponse(
                        playerId,
                        t.getToken().toString(),
                        t.getExpiresAt().toString()
                )))
                .orElse(ResponseEntity.notFound().build());
    }

    // --- Player-facing endpoints (interceptor validates UUID token, sets resolvedPlayer) ---

    @GetMapping("/api/player/{token}/stats")
    public PlayerViewDto.StatsResponse getStats(
            @PathVariable String token,
            @RequestParam(required = false) List<Long> tournamentIds,
            @RequestParam(required = false) List<String> seasons,
            HttpServletRequest request) {
        Player player = (Player) request.getAttribute("resolvedPlayer");
        if (player == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player token not found");
        }
        return playerViewService.getPlayerStats(player, tournamentIds, seasons);
    }

    @GetMapping("/api/player/{token}/matches")
    public PlayerViewDto.MatchHistoryResponse getMatchHistory(
            @PathVariable String token,
            HttpServletRequest request) {
        Player player = (Player) request.getAttribute("resolvedPlayer");
        if (player == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player token not found");
        }
        return playerViewService.getMatchHistory(player);
    }

    @GetMapping("/api/player/{token}/seasons")
    public List<String> getSeasons(@PathVariable String token, HttpServletRequest request) {
        // Defense-in-depth: PlayerViewInterceptor has already validated the token and set
        // resolvedPlayer; mirror the other token handlers so a future interceptor mapping
        // change can never serve this global list unauthenticated (WR-02).
        if (request.getAttribute("resolvedPlayer") == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player token not found");
        }
        // Return global season list — no player filtering (D-02).
        return statsService.getDistinctSeasons();
    }

    @GetMapping("/api/player/{token}/tournaments")
    public List<TournamentDto.TournamentResponse> getTournaments(@PathVariable String token, HttpServletRequest request) {
        // 93-01 D-01/D-04: scoped to tournaments this player has a match_squads row in — this
        // REVERSES the global list the endpoint originally shipped (D-02, phase 50).
        Player player = (Player) request.getAttribute("resolvedPlayer");
        if (player == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player token not found");
        }
        return tournamentService.findByPlayerId(player.getId());
    }

    // --- 93-02 D-06: tournament detail surface for a token holder ---
    // VIEW-21 (Phase 144, reverses 93-02 D-08 and 142 D-10, closes AR-142-01): every handler in this
    // group answers only for a tournament the resolved player has a match_squads row in, the same
    // membership rule as the list above (93-01 D-01/D-02). Any other id, existing or not, gets the
    // identical 404 "Tournament not found" (D-01), so a token cannot probe which ids exist. The check
    // runs before the service call, so a format mismatch never answers 400 for a tournament the
    // player is not in. Every handler in this group still repeats the resolvedPlayer
    // defense-in-depth check (WR-02 pattern), and the match list below is the tournament's full
    // fixture list, not the player's own squad rows (D-09).

    @GetMapping("/api/player/{token}/tournaments/{tournamentId}")
    public TournamentDto.TournamentResponse getTournamentDetail(
            @PathVariable String token, @PathVariable Long tournamentId, HttpServletRequest request) {
        Player player = (Player) request.getAttribute("resolvedPlayer");
        if (player == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player token not found");
        }
        tournamentService.requirePlayerInTournament(player.getId(), tournamentId);
        return tournamentService.findById(tournamentId);
    }

    @GetMapping("/api/player/{token}/tournaments/{tournamentId}/standings")
    public TournamentDto.StandingsResponse getTournamentStandings(
            @PathVariable String token, @PathVariable Long tournamentId, HttpServletRequest request) {
        Player player = (Player) request.getAttribute("resolvedPlayer");
        if (player == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player token not found");
        }
        tournamentService.requirePlayerInTournament(player.getId(), tournamentId);
        return tournamentService.getStandings(tournamentId);
    }

    @GetMapping("/api/player/{token}/tournaments/{tournamentId}/bracket")
    public TournamentDto.BracketResponse getTournamentBracket(
            @PathVariable String token, @PathVariable Long tournamentId, HttpServletRequest request) {
        Player player = (Player) request.getAttribute("resolvedPlayer");
        if (player == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player token not found");
        }
        tournamentService.requirePlayerInTournament(player.getId(), tournamentId);
        return tournamentService.getBracket(tournamentId);
    }

    // Nested under the tournament rather than a sibling /api/player/{token}/matches route, because
    // that flat path already exists and returns the player's own MatchHistoryResponse for the same
    // resolvedPlayer (D-06) — the nesting avoids the collision, not a stylistic choice.
    @GetMapping("/api/player/{token}/tournaments/{tournamentId}/matches")
    public List<MatchDto.MatchResponse> getTournamentMatches(
            @PathVariable String token, @PathVariable Long tournamentId, HttpServletRequest request) {
        Player player = (Player) request.getAttribute("resolvedPlayer");
        if (player == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player token not found");
        }
        tournamentService.requirePlayerInTournament(player.getId(), tournamentId);
        return matchService.findByTournamentId(tournamentId);
    }

    // 142 D-08 (VIEW-20): the tournament page's Top Scorers / Top Assisters rows. Scoped like the
    // handlers above (VIEW-21 replaces 142 D-10), and the response carries only the four card
    // fields: playerId, playerName, goals, assists.
    @GetMapping("/api/player/{token}/tournaments/{tournamentId}/top-performers")
    public List<StatsDto.TopPerformerResponse> getTournamentTopPerformers(
            @PathVariable String token, @PathVariable Long tournamentId, HttpServletRequest request) {
        Player player = (Player) request.getAttribute("resolvedPlayer");
        if (player == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player token not found");
        }
        tournamentService.requirePlayerInTournament(player.getId(), tournamentId);
        return statsService.getTournamentTopPerformers(tournamentId);
    }
}
