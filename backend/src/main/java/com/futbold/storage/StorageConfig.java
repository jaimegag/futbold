package com.futbold.storage;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.http.urlconnection.UrlConnectionHttpClient;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.S3Configuration;

import java.net.URI;

/**
 * Wires the StorageService bean from {@link R2Properties} (D-01).
 * Credential-driven, not profile-driven: all five R2 values set -> R2StorageService;
 * none set -> LocalStorageService. A partial set is rejected by R2Properties' constructor,
 * so startup fails during binding, before the app serves anything (D-02).
 */
@Configuration
@EnableConfigurationProperties({R2Properties.class, UploadProperties.class})
public class StorageConfig {

    @Bean
    public StorageService storageService(R2Properties r2, UploadProperties upload) {
        if (r2.isActive()) {
            S3Client s3Client = buildS3Client(r2);
            return new R2StorageService(s3Client, r2.bucketName(), r2.publicUrl());
        }
        return new LocalStorageService(upload.dir());
    }

    private S3Client buildS3Client(R2Properties r2) {
        AwsBasicCredentials credentials = AwsBasicCredentials.create(r2.accessKeyId(), r2.secretAccessKey());
        return S3Client.builder()
            .credentialsProvider(StaticCredentialsProvider.create(credentials))
            .endpointOverride(URI.create("https://" + r2.accountId() + ".r2.cloudflarestorage.com"))
            .region(Region.US_EAST_1)   // R2 accepts us-east-1 as "auto" alias
            .serviceConfiguration(S3Configuration.builder()
                .pathStyleAccessEnabled(true)
                .chunkedEncodingEnabled(false)  // MANDATORY — R2 rejects chunked encoding (Pitfall 1)
                .build())
            .httpClient(UrlConnectionHttpClient.create())
            .build();
    }
}
