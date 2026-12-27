package com.futbold.auth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;

    private final LoginThrottle loginThrottle;

    public AuthController(AuthenticationManager authenticationManager, LoginThrottle loginThrottle) {
        this.authenticationManager = authenticationManager;
        this.loginThrottle = loginThrottle;
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(
            @RequestBody LoginRequest request,
            HttpServletRequest httpRequest) {
        String address = httpRequest.getRemoteAddr();
        if (!loginThrottle.tryAcquire(address)) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                "Too many failed attempts. Try again in 15 minutes.");
        }
        try {
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.username(), request.password())
            );
            // A viewer only takes back its own attempt, so its password cannot reset a guesser's count.
            if ("MANAGER".equals(extractRole(authentication))) {
                loginThrottle.clear(address);
            } else {
                loginThrottle.release(address);
            }
            // An id known before login must not be worth anything after it.
            if (httpRequest.getSession(false) != null) {
                httpRequest.changeSessionId();
            }
            SecurityContextHolder.getContext().setAuthentication(authentication);
            HttpSession session = httpRequest.getSession(true);
            session.setAttribute(
                HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY,
                SecurityContextHolder.getContext()
            );
            return ResponseEntity.ok(Map.of(
                "username", authentication.getName(),
                "role",     extractRole(authentication)
            ));
        } catch (AuthenticationException e) {
            loginThrottle.recordFailure(address);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid username or password.");
        }
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, String>> me() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(Map.of(
            "username", auth.getName(),
            "role",     extractRole(auth)
        ));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        SecurityContextHolder.clearContext();
        return ResponseEntity.ok().build();
    }

    /**
     * Extracts the role name from the authenticated principal's granted authorities.
     * Spring Security stores roles as "ROLE_MANAGER" / "ROLE_VIEWER"; this helper
     * strips the 5-char "ROLE_" prefix to produce the clean role token ("MANAGER",
     * "VIEWER"). Falls back to "VIEWER" (least privilege) when no ROLE_ authority
     * is present — per T-50-04 the frontend must never escalate on a missing role.
     */
    private String extractRole(Authentication auth) {
        return auth.getAuthorities().stream()
            .map(a -> a.getAuthority())
            .filter(a -> a.startsWith("ROLE_"))
            .map(a -> a.substring(5))
            .findFirst()
            .orElse("VIEWER");
    }

    public record LoginRequest(String username, String password) {}
}
