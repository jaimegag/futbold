package com.futbold.playerview;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.testcontainers.junit.jupiter.Testcontainers;

/**
 * Integration tests for PlayerViewController.
 * All methods are @Disabled until the controller is implemented in plan 05-02.
 * Requires Docker — skips gracefully on dev machine without Docker.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers(disabledWithoutDocker = true)
class PlayerViewControllerIT {

    @Test @Disabled("Pending plan 05-02")
    void generateToken_createsTokenForPlayer() {}

    @Test @Disabled("Pending plan 05-02")
    void regenerateToken_invalidatesOldToken() {}

    @Test @Disabled("Pending plan 05-02")
    void getStats_validToken_returns200WithAggregates() {}

    @Test @Disabled("Pending plan 05-02")
    void getStats_expiredToken_returns401WithExpiredCode() {}

    @Test @Disabled("Pending plan 05-02")
    void getStats_unknownToken_returns401() {}

    @Test @Disabled("Pending plan 05-02")
    void getMatches_validToken_returnsOnlyPlayerMatches() {}

    @Test @Disabled("Pending plan 05-02")
    void getMatches_newestFirst() {}
}
