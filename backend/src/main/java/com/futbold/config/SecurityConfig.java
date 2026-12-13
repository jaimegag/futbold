package com.futbold.config;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.web.cors.CorsConfiguration;

@Configuration
@EnableWebSecurity
@Profile("!it")
@EnableConfigurationProperties(ManagerProperties.class)
@RequiredArgsConstructor
public class SecurityConfig {

    private final ManagerProperties managerProps;

    @Value("${viewer.username:}")
    private String viewerUsername;

    @Value("${viewer.password:}")
    private String viewerPassword;

    @Value("${app.allowed-origin}")
    private String allowedOriginRaw;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(request -> {
                var config = new CorsConfiguration();
                config.setAllowedOrigins(Arrays.asList(allowedOriginRaw.split(",")));
                config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
                config.setAllowedHeaders(List.of("*"));
                config.setAllowCredentials(true);
                return config;
            }))
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                // Public endpoints — permitAll, evaluated before method/role matchers
                .requestMatchers("/api/auth/login", "/api/auth/me", "/api/auth/logout").permitAll()
                // Token management (numeric player id) reads or mints the credential for a
                // player's data, so it is MANAGER-only for GET and POST. It MUST appear before
                // the /api/player/** permitAll below (142 CR-01; supersedes T-50-03, which
                // accepted the POST as public share-link generation).
                .requestMatchers("/api/player/{playerId:\\d+}/token").hasRole("MANAGER")
                // The rest of /api/player/** is the public UUID-token player view. It is
                // permitAll and MUST appear before the POST /api/** → MANAGER rule (D-03).
                .requestMatchers("/api/player/**").permitAll()
                .requestMatchers("/api/files/**").permitAll()
                // Import is MANAGER-only for all methods (D-02)
                .requestMatchers("/api/import/**").hasRole("MANAGER")
                // Write methods require MANAGER (D-03 / T-50-01)
                .requestMatchers(HttpMethod.POST,   "/api/**").hasRole("MANAGER")
                .requestMatchers(HttpMethod.PUT,    "/api/**").hasRole("MANAGER")
                .requestMatchers(HttpMethod.PATCH,  "/api/**").hasRole("MANAGER")
                .requestMatchers(HttpMethod.DELETE, "/api/**").hasRole("MANAGER")
                // GETs and all other reads: any authenticated user (MANAGER or VIEWER)
                .requestMatchers("/api/**").authenticated()
                .anyRequest().permitAll()
            )
            .exceptionHandling(e -> e
                // D-09: return 401 (not 403) for unauthenticated requests so the frontend
                // 401 → /login redirect fires correctly. The AccessDeniedHandler path
                // (403 for authenticated-but-forbidden) is untouched — Phase 50 viewer-write
                // block stays at 403. authenticationEntryPoint fires ONLY when there is no
                // authenticated principal; it does NOT affect authenticated VIEWER reads.
                .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED))
            )
            .sessionManagement(session -> session
                .maximumSessions(1)
            )
            .formLogin(form -> form.disable())
            .httpBasic(basic -> basic.disable())
            .logout(logout -> logout.disable());

        return http.build();
    }

    @Bean
    public UserDetailsService userDetailsService(PasswordEncoder passwordEncoder) {
        var manager = User.builder()
            .username(managerProps.username())
            .password(passwordEncoder.encode(managerProps.password()))
            .roles("MANAGER")
            .build();
        List<UserDetails> users = new ArrayList<>();
        users.add(manager);
        // Register viewer only when both credentials are explicitly set (D-06 / T-50-05)
        if (viewerUsername != null && !viewerUsername.isBlank()
                && viewerPassword != null && !viewerPassword.isBlank()) {
            var viewer = User.builder()
                .username(viewerUsername)
                .password(passwordEncoder.encode(viewerPassword))
                .roles("VIEWER")
                .build();
            users.add(viewer);
        }
        return new InMemoryUserDetailsManager(users);
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }
}
