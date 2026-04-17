package com.futbold.storage;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Exception;

import java.io.IOException;
import java.io.InputStream;

/**
 * Writes photos to Cloudflare R2 via AWS SDK v2 S3Client. Used in prod (all 5 R2_* env vars set).
 * Returns the full public URL constructed from R2_PUBLIC_URL + filename (per D-04 and D-05 updated).
 */
public class R2StorageService implements StorageService {

    private final S3Client s3Client;
    private final String bucketName;
    private final String publicUrl;

    public R2StorageService(S3Client s3Client, String bucketName, String publicUrl) {
        this.s3Client = s3Client;
        this.bucketName = bucketName;
        this.publicUrl = publicUrl;
    }

    @Override
    public String store(String filename, InputStream inputStream, long contentLength, String contentType) {
        try {
            byte[] bytes = inputStream.readAllBytes();
            PutObjectRequest request = PutObjectRequest.builder()
                .bucket(bucketName)
                .key(filename)
                .contentType(contentType)
                .contentLength((long) bytes.length)
                .build();
            s3Client.putObject(request, RequestBody.fromBytes(bytes));
            // Strip a single trailing slash off publicUrl (if user pasted one from dashboard) before joining with filename.
            String base = publicUrl.endsWith("/") ? publicUrl.substring(0, publicUrl.length() - 1) : publicUrl;
            return base + "/" + filename;
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to read uploaded file");
        } catch (S3Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to store photo in R2");
        }
    }
}
