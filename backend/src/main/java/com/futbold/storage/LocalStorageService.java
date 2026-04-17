package com.futbold.storage;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

/**
 * Writes photos to the local filesystem. Used in local dev (no R2 env vars set).
 * Returns a relative URL served by WebConfig's /api/files/photos/** resource handler.
 */
public class LocalStorageService implements StorageService {

    private final String uploadDir;

    public LocalStorageService(String uploadDir) {
        this.uploadDir = uploadDir;
    }

    @Override
    public String store(String filename, InputStream inputStream, long contentLength, String contentType) {
        try {
            Path target = Paths.get(uploadDir).resolve(filename);
            Files.createDirectories(target.getParent());
            Files.copy(inputStream, target, StandardCopyOption.REPLACE_EXISTING);
            return "/api/files/photos/" + filename;
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to store photo");
        }
    }
}
