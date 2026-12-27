package com.futbold.auth;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class LoginThrottleTest {

    private final LoginThrottle throttle = new LoginThrottle();

    @Test
    void attemptsWithNoResultYetCountTowardsTheLimit() {
        for (int i = 0; i < 5; i++) {
            assertThat(throttle.tryAcquire("203.0.113.1")).isTrue();
        }

        assertThat(throttle.tryAcquire("203.0.113.1")).isFalse();
    }

    @Test
    void oneIpv6Slash64IsOneKey() {
        for (int i = 1; i <= 5; i++) {
            assertThat(throttle.tryAcquire("2001:db8:1:2::" + i)).isTrue();
        }

        assertThat(throttle.tryAcquire("2001:db8:1:2:ffff:ffff:ffff:ffff")).isFalse();
        assertThat(throttle.tryAcquire("2001:db8:1:3::1")).isTrue();
    }
}
