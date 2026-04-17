package com.futbold.storage;

import org.springframework.beans.factory.SmartInitializingSingleton;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.http.urlconnection.UrlConnectionHttpClient;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.S3Configuration;

import java.net.URI;
import java.util.stream.Stream;

/**
 * Wires the StorageService bean based on R2 env-var presence (D-01).
 * Credential-driven, not profile-driven: all 5 R2_* env vars set -> R2StorageService;
 * none set -> LocalStorageService; partial set -> fail fast at startup (D-02).
 */
@Configuration
public class StorageConfig implements SmartInitializingSingleton {

    @Value("${R2_ACCOUNT_ID:}")
    private String accountId;

    @Value("${R2_ACCESS_KEY_ID:}")
    private String accessKeyId;

    @Value("${R2_SECRET_ACCESS_KEY:}")
    private String secretAccessKey;

    @Value("${R2_BUCKET_NAME:}")
    private String bucketName;

    @Value("${R2_PUBLIC_URL:}")
    private String publicUrl;

    @Override
    public void afterSingletonsInstantiated() {
        long present = Stream.of(accountId, accessKeyId, secretAccessKey, bucketName, publicUrl)
            .filter(v -> v != null && !v.isBlank())
            .count();
        if (present > 0 && present < 5) {
            throw new IllegalStateException(
                "Partial R2 configuration: all five R2_* env vars must be set together or none.");
        }
    }

    @Bean
    public StorageService storageService(
            @Value("${app.upload.dir:uploads/photos}") String uploadDir) {
        if (isR2Active()) {
            S3Client s3Client = buildS3Client();
            return new R2StorageService(s3Client, bucketName, publicUrl);
        }
        return new LocalStorageService(uploadDir);
    }

    private boolean isR2Active() {
        return notBlank(accountId) && notBlank(accessKeyId) && notBlank(secretAccessKey)
            && notBlank(bucketName) && notBlank(publicUrl);
    }

    private static boolean notBlank(String s) {
        return s != null && !s.isBlank();
    }

    private S3Client buildS3Client() {
        AwsBasicCredentials credentials = AwsBasicCredentials.create(accessKeyId, secretAccessKey);
        return S3Client.builder()
            .credentialsProvider(StaticCredentialsProvider.create(credentials))
            .endpointOverride(URI.create("https://" + accountId + ".r2.cloudflarestorage.com"))
            .region(Region.US_EAST_1)   // R2 accepts us-east-1 as "auto" alias
            .serviceConfiguration(S3Configuration.builder()
                .pathStyleAccessEnabled(true)
                .chunkedEncodingEnabled(false)  // MANDATORY — R2 rejects chunked encoding (Pitfall 1)
                .build())
            .httpClient(UrlConnectionHttpClient.create())
            .build();
    }
}
