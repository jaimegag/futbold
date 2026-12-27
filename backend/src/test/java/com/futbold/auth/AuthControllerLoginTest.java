package com.futbold.auth;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.autoconfigure.flyway.FlywayAutoConfiguration;
import org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration;
import org.springframework.boot.autoconfigure.orm.jpa.HibernateJpaAutoConfiguration;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;

import com.futbold.config.GlobalExceptionHandler;
import com.futbold.config.SecurityConfig;

/**
 * Login throttle and session id, over real HTTP on real Tomcat with the real SecurityConfig and no
 * database. Each test uses its own X-Forwarded-For address, so tests never share a count.
 */
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT, properties = {
    "server.forward-headers-strategy=native",
    "manager.username=admin",
    "manager.password=admin-secret",
    "viewer.username=viewer",
    "viewer.password=viewer-secret",
    "app.allowed-origin=http://localhost:5173"
})
@ActiveProfiles("login-test")
class AuthControllerLoginTest {

    @LocalServerPort
    private int port;

    @Autowired
    private MutableClock clock;

    private final HttpClient client = HttpClient.newHttpClient();

    @Test
    void sixthAttemptIsRefusedWithTheCorrectPasswordWhileAnotherAddressLogsIn() throws Exception {
        String address = "203.0.113.1";
        failLogins(address, 5);

        HttpResponse<String> refused = managerLogin(address);

        assertThat(refused.statusCode()).isEqualTo(429);
        assertThat(refused.body())
            .isEqualTo("{\"error\":\"Too many failed attempts. Try again in 15 minutes.\"}");
        assertThat(managerLogin("203.0.113.2").statusCode()).isEqualTo(200);
    }

    @Test
    void refusalEndsFifteenMinutesAfterTheFifthFailure() throws Exception {
        String address = "203.0.113.3";
        failLogins(address, 4);
        clock.advance(Duration.ofMinutes(10));
        failLogins(address, 1);

        clock.advance(Duration.ofMinutes(14).plusSeconds(59));
        assertThat(managerLogin(address).statusCode()).isEqualTo(429);

        clock.advance(Duration.ofSeconds(1));
        assertThat(managerLogin(address).statusCode()).isEqualTo(200);
    }

    @Test
    void viewerLoginDoesNotClearTheCount() throws Exception {
        String address = "203.0.113.4";
        failLogins(address, 4);
        assertThat(login(address, "viewer", "viewer-secret", null).statusCode()).isEqualTo(200);
        failLogins(address, 1);

        assertThat(managerLogin(address).statusCode()).isEqualTo(429);
    }

    @Test
    void managerLoginClearsTheCount() throws Exception {
        String address = "203.0.113.5";
        failLogins(address, 4);
        assertThat(managerLogin(address).statusCode()).isEqualTo(200);

        failLogins(address, 5);
    }

    @Test
    void loginWithAnExistingSessionIssuesANewSessionId() throws Exception {
        String address = "203.0.113.6";
        String first = sessionId(managerLogin(address)).orElseThrow();

        HttpResponse<String> again = login(address, "admin", "admin-secret", first);

        assertThat(again.statusCode()).isEqualTo(200);
        String second = sessionId(again).orElseThrow(
            () -> new AssertionError("the second login set no JSESSIONID cookie"));
        assertThat(second).isNotEqualTo(first);
        assertThat(me(second).statusCode()).isEqualTo(200);
        assertThat(me(first).statusCode()).isEqualTo(401);
    }

    private void failLogins(String address, int times) throws Exception {
        for (int i = 0; i < times; i++) {
            assertThat(login(address, "admin", "wrong", null).statusCode()).isEqualTo(401);
        }
    }

    private HttpResponse<String> managerLogin(String address) throws Exception {
        return login(address, "admin", "admin-secret", null);
    }

    private HttpResponse<String> login(String address, String username, String password, String sessionId)
            throws Exception {
        HttpRequest.Builder request = request("/api/auth/login")
            .header("Content-Type", "application/json")
            .header("X-Forwarded-For", address)
            .POST(HttpRequest.BodyPublishers.ofString(
                "{\"username\":\"%s\",\"password\":\"%s\"}".formatted(username, password)));
        if (sessionId != null) {
            request.header("Cookie", "JSESSIONID=" + sessionId);
        }
        return client.send(request.build(), HttpResponse.BodyHandlers.ofString());
    }

    private HttpResponse<String> me(String sessionId) throws Exception {
        return client.send(
            request("/api/auth/me").header("Cookie", "JSESSIONID=" + sessionId).build(),
            HttpResponse.BodyHandlers.ofString());
    }

    private HttpRequest.Builder request(String path) {
        return HttpRequest.newBuilder(URI.create("http://localhost:" + port + path));
    }

    private static Optional<String> sessionId(HttpResponse<?> response) {
        return response.headers().allValues("Set-Cookie").stream()
            .filter(cookie -> cookie.startsWith("JSESSIONID="))
            .map(cookie -> cookie.substring("JSESSIONID=".length(), cookie.indexOf(';')))
            .findFirst();
    }

    // Nested on purpose: a top-level class would be picked up by the ITs' component scan.
    @Configuration
    @EnableAutoConfiguration(exclude = {
        DataSourceAutoConfiguration.class,
        HibernateJpaAutoConfiguration.class,
        FlywayAutoConfiguration.class
    })
    @Import({AuthController.class, SecurityConfig.class, GlobalExceptionHandler.class})
    static class LoginTestApplication {

        @Bean
        MutableClock clock() {
            return new MutableClock();
        }

        @Bean
        LoginThrottle loginThrottle(MutableClock clock) {
            return new LoginThrottle(clock);
        }
    }

    /** A clock that moves only when a test moves it. */
    static class MutableClock extends Clock {

        private volatile Instant now = Instant.parse("2026-01-01T00:00:00Z");

        void advance(Duration duration) {
            now = now.plus(duration);
        }

        @Override
        public Instant instant() {
            return now;
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }
    }
}
