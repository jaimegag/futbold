package com.futbold.storage;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Exception;

import java.io.ByteArrayInputStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class R2StorageServiceTest {

    @Mock
    S3Client s3Client;

    R2StorageService service;

    @BeforeEach
    void setUp() {
        service = new R2StorageService(s3Client, "my-bucket", "https://pub-abc.r2.dev");
    }

    @Test
    void store_putsObjectWithCorrectRequestFieldsAndReturnsPublicUrl() {
        byte[] data = "photo".getBytes();

        String url = service.store("test.jpg",
            new ByteArrayInputStream(data), data.length, "image/jpeg");

        ArgumentCaptor<PutObjectRequest> reqCaptor = ArgumentCaptor.forClass(PutObjectRequest.class);
        verify(s3Client).putObject(reqCaptor.capture(), any(RequestBody.class));
        PutObjectRequest captured = reqCaptor.getValue();
        assertThat(captured.bucket()).isEqualTo("my-bucket");
        assertThat(captured.key()).isEqualTo("test.jpg");
        assertThat(captured.contentType()).isEqualTo("image/jpeg");
        assertThat(captured.contentLength()).isEqualTo((long) data.length);
        assertThat(url).isEqualTo("https://pub-abc.r2.dev/test.jpg");
    }

    @Test
    void store_stripsTrailingSlashFromPublicUrl() {
        R2StorageService svc = new R2StorageService(s3Client, "my-bucket", "https://pub-abc.r2.dev/");
        byte[] data = "x".getBytes();

        String url = svc.store("f.jpg", new ByteArrayInputStream(data), data.length, "image/jpeg");

        assertThat(url).isEqualTo("https://pub-abc.r2.dev/f.jpg");
    }

    @Test
    void store_s3ExceptionWrappedAsResponseStatusException() {
        when(s3Client.putObject(any(PutObjectRequest.class), any(RequestBody.class)))
            .thenThrow(S3Exception.builder().message("fail").statusCode(500).build());

        assertThatThrownBy(() ->
            service.store("x.jpg", new ByteArrayInputStream(new byte[0]), 0, "image/jpeg"))
            .isInstanceOf(ResponseStatusException.class)
            .hasMessageContaining("Failed to store photo in R2");
    }
}
