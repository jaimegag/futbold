package com.futbold.playerview;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;

/**
 * Unit tests for PlayerViewInterceptor.
 * All methods are @Disabled until the interceptor is implemented in plan 05-02.
 */
class PlayerViewInterceptorTest {

    @Test @Disabled("Pending plan 05-02")
    void validToken_allowsRequest() {}

    @Test @Disabled("Pending plan 05-02")
    void expiredToken_returns401WithExpiredCode() {}

    @Test @Disabled("Pending plan 05-02")
    void unknownToken_returns401Generic() {}

    @Test @Disabled("Pending plan 05-02")
    void malformedUuid_returns401Generic() {}
}
