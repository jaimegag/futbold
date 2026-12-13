package com.futbold.storage;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

import static org.assertj.core.api.Assertions.assertThat;

class StorageConfigTest {

    private final ApplicationContextRunner runner = new ApplicationContextRunner()
        .withUserConfiguration(StorageConfig.class);

    @Test
    void noR2Vars_wiresLocalStorageService() {
        runner.run(ctx -> {
            assertThat(ctx).hasSingleBean(StorageService.class);
            assertThat(ctx.getBean(StorageService.class)).isInstanceOf(LocalStorageService.class);
        });
    }

    @Test
    void partialR2Vars_failsFastWithIllegalStateException() {
        runner
            .withPropertyValues("app.r2.account-id=only-one-var")
            .run(ctx -> assertThat(ctx).hasFailed()
                .getFailure().hasRootCauseMessage("Partial R2 configuration: all five R2_* env vars must be set together or none."));
    }

    @Test
    void allFiveR2Vars_wiresR2StorageService() {
        runner
            .withPropertyValues(
                "app.r2.account-id=test-account",
                "app.r2.access-key-id=test-key-id",
                "app.r2.secret-access-key=test-secret",
                "app.r2.bucket-name=test-bucket",
                "app.r2.public-url=https://pub-xyz.r2.dev"
            )
            .run(ctx -> {
                assertThat(ctx).hasSingleBean(StorageService.class);
                assertThat(ctx.getBean(StorageService.class)).isInstanceOf(R2StorageService.class);
            });
    }
}
