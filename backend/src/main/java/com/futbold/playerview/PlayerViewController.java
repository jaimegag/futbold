package com.futbold.playerview;

import com.futbold.player.Player;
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
}
