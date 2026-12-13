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

    /** Valid values for every key; a case overrides the one property under test. */
    private static final String[] VALID = {
        "manager.username=u", "manager.password=p", "app.allowed-origin=http://a"
    };

    private ApplicationContextRunner withValidExcept(String key, String... overrides) {
        var kept = java.util.Arrays.stream(VALID).filter(v -> !v.startsWith(key + "=")).toArray(String[]::new);
        return runner.withPropertyValues(kept).withPropertyValues(overrides);
    }

    @Test
    void unresolvedPlaceholderIsRejected() {
        withValidExcept("manager.username", "manager.username=${MANAGER_USERNAME}")
            .run(ctx -> {
                assertThat(ctx).hasFailed();
                assertThat(ctx.getStartupFailure())
                    .hasRootCauseInstanceOf(IllegalStateException.class)
                    .rootCause()
                    .hasMessageContaining("manager.username")
                    .hasMessageNotContaining("${MANAGER_USERNAME}");
            });
    }

    @Test
    void goodValuesBind() {
        withValidExcept("app.allowed-origin", "app.allowed-origin=http://a,http://b",
                "viewer.username=v")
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
    void userStoreHoldsBoundManager() {
        var config = new SecurityConfig(new ManagerProperties("u", "p"),
            new ViewerProperties(null, null), new CorsProperties(List.of("http://a")));
        var store = config.userDetailsService(PasswordEncoderFactories.createDelegatingPasswordEncoder());
        UserDetails user = store.loadUserByUsername("u");
        assertThat(user.getAuthorities()).extracting("authority").containsExactly("ROLE_MANAGER");
    }

    @Test
    void unresolvedAllowedOriginIsRejected() {
        withValidExcept("app.allowed-origin", "app.allowed-origin=${ALLOWED_ORIGIN}")
            .run(ctx -> {
                assertThat(ctx).hasFailed();
                assertThat(ctx.getStartupFailure())
                    .hasRootCauseInstanceOf(IllegalStateException.class)
                    .rootCause()
                    .hasMessageContaining("app.allowed-origin")
                    .hasMessageNotContaining("${ALLOWED_ORIGIN}");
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
