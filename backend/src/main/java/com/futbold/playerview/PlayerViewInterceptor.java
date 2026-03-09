package com.futbold.playerview;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.util.AntPathMatcher;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class PlayerViewInterceptor implements HandlerInterceptor {

    private final PlayerAccessTokenRepository tokenRepository;
    private final AntPathMatcher pathMatcher = new AntPathMatcher();

    @Override
    public boolean preHandle(HttpServletRequest request,
                             HttpServletResponse response,
                             Object handler) throws IOException {
        String path = request.getRequestURI();
        String pattern = "/api/player/{token}/**";

        if (!pathMatcher.match(pattern, path)) {
            return true;
        }

        Map<String, String> vars = pathMatcher.extractUriTemplateVariables(pattern, path);
        String tokenString = vars.get("token");

        // Numeric segment means manager endpoint (e.g. /api/player/{playerId}/token) — pass through
        if (tokenString != null && tokenString.matches("\\d+")) {
            return true;
        }

        UUID uuid;
        try {
            uuid = UUID.fromString(tokenString);
        } catch (IllegalArgumentException e) {
            writeError(response, HttpServletResponse.SC_UNAUTHORIZED, "INVALID_TOKEN", "Invalid or missing token");
            return false;
        }

        PlayerAccessToken token = tokenRepository.findByToken(uuid).orElse(null);
        if (token == null) {
            writeError(response, HttpServletResponse.SC_UNAUTHORIZED, "INVALID_TOKEN", "Invalid or missing token");
            return false;
        }

        if (token.getExpiresAt().isBefore(LocalDateTime.now())) {
            writeError(response, HttpServletResponse.SC_UNAUTHORIZED, "EXPIRED", "Token has expired");
            return false;
        }

        request.setAttribute("resolvedPlayer", token.getPlayer());
        return true;
    }

    private void writeError(HttpServletResponse response, int status, String error, String message)
            throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.getWriter().write(
                "{\"error\":\"" + error + "\",\"message\":\"" + message + "\"}"
        );
    }
}
