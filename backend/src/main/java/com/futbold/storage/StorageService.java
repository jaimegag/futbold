package com.futbold.storage;

import java.io.InputStream;

/**
 * Abstraction over photo storage. Two implementations exist:
 * - LocalStorageService: writes to the local filesystem (local dev).
 * - R2StorageService: writes to Cloudflare R2 via AWS SDK v2 S3Client (prod).
 *
 * StorageConfig wires the correct implementation at startup based on whether
 * all five R2_* env vars are present (credential-driven, not profile-driven).
 */
public interface StorageService {
    /**
     * Stores the given bytes and returns the full public URL to persist in player.photoUrl.
     * Throws org.springframework.web.server.ResponseStatusException(INTERNAL_SERVER_ERROR, ...)
     * on storage failure.
     *
     * @param filename      target filename (caller is responsible for UUID generation to prevent path traversal)
     * @param inputStream   source bytes; implementations consume but do not close (Spring MVC manages the lifecycle)
     * @param contentLength exact byte count (from MultipartFile.getSize()) — REQUIRED for R2 to avoid chunked encoding
     * @param contentType   MIME type (from MultipartFile.getContentType()) — e.g. image/jpeg
     * @return full URL suitable for storage in player.photoUrl (local: /api/files/photos/..., r2: https://pub-xxx.r2.dev/...)
     */
    String store(String filename, InputStream inputStream, long contentLength, String contentType);
}
