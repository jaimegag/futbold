package com.futbold.storage;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.stream.Stream;

/**
 * The five Cloudflare R2 settings, bound from the {@code app.r2.*} keys.
 * application.yml maps each key from its R2_* env var, with an empty default.
 */
@ConfigurationProperties("app.r2")
public record R2Properties(
        String accountId,
        String accessKeyId,
        String secretAccessKey,
        String bucketName,
        String publicUrl) {

    public R2Properties {
        long present = Stream.of(accountId, accessKeyId, secretAccessKey, bucketName, publicUrl)
            .filter(v -> v != null && !v.isBlank())
            .count();
        if (present > 0 && present < 5) {
            throw new IllegalStateException(
                "Partial R2 configuration: all five R2_* env vars must be set together or none.");
        }
    }

    /** True only when all five values are non-blank. */
    public boolean isActive() {
        return Stream.of(accountId, accessKeyId, secretAccessKey, bucketName, publicUrl)
            .allMatch(v -> v != null && !v.isBlank());
    }

    /** Masks both keys, which the generated record toString() would print. */
    @Override
    public String toString() {
        return "R2Properties[accountId=" + accountId
            + ", accessKeyId=" + (accessKeyId == null ? null : "****")
            + ", secretAccessKey=" + (secretAccessKey == null ? null : "****")
            + ", bucketName=" + bucketName
            + ", publicUrl=" + publicUrl + "]";
    }
}
