package com.futbold.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;

import static org.assertj.core.api.Assertions.assertThat;

class SecurityPropertiesTest {

    @Configuration
    @EnableConfigurationProperties(ManagerProperties.class)
    static class Cfg {
    }

    private final ApplicationContextRunner runner = new ApplicationContextRunner()
        .withUserConfiguration(Cfg.class);

    @Test
    void unresolvedPlaceholderIsRejected() {
        runner
            .withPropertyValues("manager.username=${MANAGER_USERNAME}", "manager.password=p")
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
        runner
            .withPropertyValues("manager.username=u", "manager.password=p")
            .run(ctx -> {
                assertThat(ctx).hasNotFailed();
                var props = ctx.getBean(ManagerProperties.class);
                assertThat(props.username()).isEqualTo("u");
                assertThat(props.password()).isEqualTo("p");
            });
    }

    @Test
    void userStoreHoldsBoundManager() {
        var config = new SecurityConfig(new ManagerProperties("u", "p"));
        var store = config.userDetailsService(PasswordEncoderFactories.createDelegatingPasswordEncoder());
        UserDetails user = store.loadUserByUsername("u");
        assertThat(user.getAuthorities()).extracting("authority").containsExactly("ROLE_MANAGER");
    }
}
