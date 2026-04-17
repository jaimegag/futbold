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
            .withPropertyValues("R2_ACCOUNT_ID=only-one-var")
            .run(ctx -> assertThat(ctx).hasFailed()
                .getFailure().hasMessageContaining("Partial R2 configuration"));
    }

    @Test
    void allFiveR2Vars_wiresR2StorageService() {
        runner
            .withPropertyValues(
                "R2_ACCOUNT_ID=test-account",
                "R2_ACCESS_KEY_ID=test-key-id",
                "R2_SECRET_ACCESS_KEY=test-secret",
                "R2_BUCKET_NAME=test-bucket",
                "R2_PUBLIC_URL=https://pub-xyz.r2.dev"
            )
            .run(ctx -> {
                assertThat(ctx).hasSingleBean(StorageService.class);
                assertThat(ctx.getBean(StorageService.class)).isInstanceOf(R2StorageService.class);
            });
    }
}
