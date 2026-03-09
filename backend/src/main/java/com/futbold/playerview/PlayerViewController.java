package com.futbold.playerview;

import com.futbold.player.Player;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class PlayerViewController {

    private final PlayerViewService playerViewService;

    // --- Manager-facing endpoints (not intercepted — numeric playerId, not UUID) ---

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
            HttpServletRequest request) {
        Player player = (Player) request.getAttribute("resolvedPlayer");
        return playerViewService.getPlayerStats(player);
    }

    @GetMapping("/api/player/{token}/matches")
    public PlayerViewDto.MatchHistoryResponse getMatchHistory(
            @PathVariable String token,
            HttpServletRequest request) {
        Player player = (Player) request.getAttribute("resolvedPlayer");
        return playerViewService.getMatchHistory(player);
    }
}
