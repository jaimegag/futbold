package com.futbold.storage;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.ConfigDataApplicationContextInitializer;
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
                assertThat(ctx.getBean(R2Properties.class).toString())
                    .doesNotContain("test-key-id").doesNotContain("test-secret");
            });
    }

    /**
     * The R2_* env-var names reach app.r2.* only through the five lines in application.yml, so
     * this case loads the real config files. Every R2_* key is pinned, so an exported R2 var in
     * the developer's shell cannot change the outcome.
     */
    @Test
    void r2EnvVarNames_reachTheBindingThroughApplicationYml() {
        var withConfigFiles = new ApplicationContextRunner()
            .withInitializer(new ConfigDataApplicationContextInitializer())
            .withUserConfiguration(StorageConfig.class);

        withConfigFiles
            .withPropertyValues(
                "R2_ACCOUNT_ID=test-account",
                "R2_ACCESS_KEY_ID=test-key-id",
                "R2_SECRET_ACCESS_KEY=test-secret",
                "R2_BUCKET_NAME=test-bucket",
                "R2_PUBLIC_URL=https://pub-xyz.r2.dev")
            .run(ctx -> assertThat(ctx.getBean(StorageService.class)).isInstanceOf(R2StorageService.class));

        withConfigFiles
            .withPropertyValues(
                "R2_ACCOUNT_ID=", "R2_ACCESS_KEY_ID=", "R2_SECRET_ACCESS_KEY=",
                "R2_BUCKET_NAME=", "R2_PUBLIC_URL=")
            .run(ctx -> assertThat(ctx.getBean(StorageService.class)).isInstanceOf(LocalStorageService.class));
    }
}
