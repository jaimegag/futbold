package com.futbold.storage;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.web.server.ResponseStatusException;

import java.io.ByteArrayInputStream;
import java.nio.file.Files;
import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class LocalStorageServiceTest {

    @TempDir
    Path tempDir;

    @Test
    void store_writesFileAndReturnsApiPath() throws Exception {
        LocalStorageService service = new LocalStorageService(tempDir.toString());
        byte[] data = "image-bytes".getBytes();

        String url = service.store("player_1_abc.jpg",
            new ByteArrayInputStream(data), data.length, "image/jpeg");

        assertThat(url).isEqualTo("/api/files/photos/player_1_abc.jpg");
        assertThat(Files.readAllBytes(tempDir.resolve("player_1_abc.jpg"))).isEqualTo(data);
    }

    @Test
    void store_createsDirectoryIfMissing() throws Exception {
        Path nestedDir = tempDir.resolve("nested/sub");
        LocalStorageService service = new LocalStorageService(nestedDir.toString());
        byte[] data = "x".getBytes();

        String url = service.store("f.jpg",
            new ByteArrayInputStream(data), data.length, "image/jpeg");

        assertThat(url).isEqualTo("/api/files/photos/f.jpg");
        assertThat(Files.exists(nestedDir.resolve("f.jpg"))).isTrue();
    }

    @Test
    void store_overwritesExistingFile() throws Exception {
        LocalStorageService service = new LocalStorageService(tempDir.toString());
        Files.write(tempDir.resolve("dup.jpg"), "old".getBytes());
        byte[] data = "new".getBytes();

        service.store("dup.jpg", new ByteArrayInputStream(data), data.length, "image/jpeg");

        assertThat(Files.readAllBytes(tempDir.resolve("dup.jpg"))).isEqualTo(data);
    }
}
