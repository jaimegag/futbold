package com.futbold.config;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class SecurityPropertiesTest {

    @Configuration
    @EnableConfigurationProperties({ManagerProperties.class, ViewerProperties.class, CorsProperties.class})
    static class Cfg {
    }

    private final ApplicationContextRunner runner = new ApplicationContextRunner()
        .withUserConfiguration(Cfg.class);

    /**
     * Valid values for every key; a case overrides the one property under test. The runner's
     * environment includes the process env, so every key an assertion depends on is pinned here
     * (or in the case), and placeholders use names no environment sets.
     */
    private static final String[] VALID = {
        "manager.username=u", "manager.password=p", "app.allowed-origin=http://a"
    };

    private ApplicationContextRunner withValidExcept(String key, String... overrides) {
        var kept = java.util.Arrays.stream(VALID).filter(v -> !v.startsWith(key + "=")).toArray(String[]::new);
        return runner.withPropertyValues(kept).withPropertyValues(overrides);
    }

    @Test
    void unresolvedPlaceholderIsRejected() {
        withValidExcept("manager.username", "manager.username=${FUTBOLD_TEST_NEVER_SET_MANAGER_USERNAME}")
            .run(ctx -> {
                assertThat(ctx).hasFailed();
                assertThat(ctx.getStartupFailure())
                    .hasRootCauseInstanceOf(IllegalStateException.class)
                    .rootCause()
                    .hasMessageContaining("manager.username")
                    .hasMessageNotContaining("${FUTBOLD_TEST_NEVER_SET_MANAGER_USERNAME}");
            });
    }

    @Test
    void goodValuesBind() {
        withValidExcept("app.allowed-origin", "app.allowed-origin=http://a,http://b",
                "viewer.username=v", "viewer.password=")
            .run(ctx -> {
                assertThat(ctx).hasNotFailed();
                var manager = ctx.getBean(ManagerProperties.class);
                assertThat(manager.username()).isEqualTo("u");
                assertThat(manager.password()).isEqualTo("p");
                assertThat(ctx.getBean(CorsProperties.class).allowedOrigin())
                    .containsExactly("http://a", "http://b");
                assertThat(ctx.getBean(ViewerProperties.class).isEnabled()).isFalse();
            });
    }

    @Test
    void unclosedPlaceholderTokenInAValueBinds() {
        withValidExcept("manager.password", "manager.password=ab${cd")
            .run(ctx -> {
                assertThat(ctx).hasNotFailed();
                assertThat(ctx.getBean(ManagerProperties.class).password()).isEqualTo("ab${cd");
            });
    }

    @Test
    void toStringMasksPasswords() {
        assertThat(new ManagerProperties("u", "manager-secret").toString()).doesNotContain("manager-secret");
        assertThat(new ViewerProperties("v", "viewer-secret").toString()).doesNotContain("viewer-secret");
    }

    @Test
    void userStoreHoldsBoundManager() {
        var config = new SecurityConfig(new ManagerProperties("u", "p"),
            new ViewerProperties(null, null), new CorsProperties(List.of("http://a")));
        var store = config.userDetailsService(PasswordEncoderFactories.createDelegatingPasswordEncoder());
        UserDetails user = store.loadUserByUsername("u");
        assertThat(user.getAuthorities()).extracting("authority").containsExactly("ROLE_MANAGER");
    }

    @Test
    void unresolvedAllowedOriginIsRejected() {
        withValidExcept("app.allowed-origin", "app.allowed-origin=${FUTBOLD_TEST_NEVER_SET_ALLOWED_ORIGIN}")
            .run(ctx -> {
                assertThat(ctx).hasFailed();
                assertThat(ctx.getStartupFailure())
                    .hasRootCauseInstanceOf(IllegalStateException.class)
                    .rootCause()
                    .hasMessageContaining("app.allowed-origin")
                    .hasMessageNotContaining("${FUTBOLD_TEST_NEVER_SET_ALLOWED_ORIGIN}");
            });
    }

    @Test
    void emptyAllowedOriginIsRejected() {
        withValidExcept("app.allowed-origin", "app.allowed-origin=")
            .run(ctx -> {
                assertThat(ctx).hasFailed();
                assertThat(ctx.getStartupFailure())
                    .hasRootCauseInstanceOf(IllegalStateException.class)
                    .rootCause()
                    .hasMessageContaining("app.allowed-origin");
            });
    }

    @Test
    void userStoreRegistersViewerOnlyWhenBothSet() {
        var encoder = PasswordEncoderFactories.createDelegatingPasswordEncoder();
        var manager = new ManagerProperties("u", "p");
        var cors = new CorsProperties(List.of("http://a"));

        var halfSet = new SecurityConfig(manager, new ViewerProperties("v", null), cors)
            .userDetailsService(encoder);
        assertThatThrownBy(() -> halfSet.loadUserByUsername("v"))
            .isInstanceOf(UsernameNotFoundException.class);

        var bothSet = new SecurityConfig(manager, new ViewerProperties("v", "w"), cors)
            .userDetailsService(encoder);
        assertThat(bothSet.loadUserByUsername("v").getAuthorities())
            .extracting("authority").containsExactly("ROLE_VIEWER");
    }
}
