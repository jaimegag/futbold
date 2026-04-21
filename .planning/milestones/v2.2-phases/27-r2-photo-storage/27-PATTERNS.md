# Phase 27: R2 Photo Storage - Pattern Map

**Mapped:** 2026-04-15
**Files analyzed:** 9 (6 new, 3 modified)
**Analogs found:** 9 / 9

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `com/futbold/storage/StorageService.java` | service (interface) | file-I/O | `com/futbold/player/PlayerService.java` (uploadPhoto method) | partial (same I/O concern, different abstraction level) |
| `com/futbold/storage/LocalStorageService.java` | service | file-I/O | `com/futbold/player/PlayerService.java` lines 89–117 | exact (extracts existing logic verbatim) |
| `com/futbold/storage/R2StorageService.java` | service | file-I/O | `com/futbold/player/PlayerService.java` lines 89–117 | role-match (same pattern, different backend) |
| `com/futbold/storage/StorageConfig.java` | config | request-response | `com/futbold/config/SecurityConfig.java` | role-match (same @Configuration + @Bean + @Value pattern) |
| `com/futbold/player/PlayerService.java` (modified) | service | file-I/O | self | exact (inject StorageService, delegate uploadPhoto I/O block) |
| `backend/src/main/resources/application.yml` (modified) | config | — | self | exact (extend existing env-var property pattern) |
| `backend/src/main/resources/application-prod.yml` (modified) | config | — | self | exact (extend existing env-var property pattern) |
| `com/futbold/config/WebConfig.java` (no-change) | config | — | self | exact (keep as-is per Pattern 4 in RESEARCH.md) |
| `backend/pom.xml` (modified) | build | — | self | exact (add two explicit-versioned deps) |
| `com/futbold/storage/R2StorageServiceTest.java` | test | file-I/O | `com/futbold/playerview/PlayerViewInterceptorTest.java` | role-match (same @ExtendWith(MockitoExtension) + @Mock + @BeforeEach setup + assertThat) |
| `com/futbold/storage/LocalStorageServiceTest.java` | test | file-I/O | `com/futbold/playerview/PlayerViewInterceptorTest.java` | role-match |
| `com/futbold/storage/StorageConfigTest.java` | test | — | `com/futbold/player/PlayerControllerIT.java` | partial (Spring context loading, @SpringBootTest pattern) |

---

## Pattern Assignments

### `com/futbold/storage/StorageService.java` (interface, file-I/O)

**Analog:** `com/futbold/player/PlayerService.java` (upload concern, lines 89–117)

This is a new interface — no existing interface analog exists. Follow the method signature derived from the existing `uploadPhoto` logic. The interface must accept `InputStream` + `contentLength` (not `MultipartFile`) so `R2StorageService` does not depend on the web layer.

**Interface contract to implement:**
```java
package com.futbold.storage;

import java.io.InputStream;

public interface StorageService {
    /**
     * Stores the given bytes and returns the full public URL to persist in player.photoUrl.
     * Throws ResponseStatusException(500) on storage failure.
     */
    String store(String filename, InputStream inputStream, long contentLength, String contentType);
}
```

---

### `com/futbold/storage/LocalStorageService.java` (service, file-I/O)

**Analog:** `com/futbold/player/PlayerService.java` lines 89–117 (uploadPhoto — the exact logic being extracted)

**Package declaration pattern** (from any existing service):
```java
package com.futbold.storage;
```

**@Value injection pattern** (PlayerService.java line 26):
```java
@Value("${app.upload.dir:uploads/photos}")
private String uploadDir;
```

**Core file-I/O pattern to extract** (PlayerService.java lines 107–116):
```java
try {
    Path target = Paths.get(uploadDir).resolve(filename);
    Files.createDirectories(target.getParent());
    Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
} catch (IOException e) {
    throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to store photo");
}
player.setPhotoUrl("/api/files/photos/" + filename);
```

**Adapted for LocalStorageService.store():**
- Replace `file.getInputStream()` with the `InputStream inputStream` parameter
- Replace `Files.copy(inputStream, ...)` (note: `Files.copy` accepts InputStream directly)
- Return `"/api/files/photos/" + filename` instead of setting it on the player
- Constructor injection (no Lombok @RequiredArgsConstructor — bean is created manually in StorageConfig): accept `String uploadDir` in constructor

**Error handling pattern** (ResponseStatusException — same as all services):
```java
throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to store photo");
```

**Class skeleton:**
```java
package com.futbold.storage;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.*;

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
```

---

### `com/futbold/storage/R2StorageService.java` (service, file-I/O)

**Analog:** `com/futbold/player/PlayerService.java` lines 89–117 (same role: stores bytes, returns URL)

**Constructor injection pattern** (no @Service annotation — created by StorageConfig @Bean):
```java
public class R2StorageService implements StorageService {

    private final S3Client s3Client;
    private final String bucketName;
    private final String publicUrl;

    public R2StorageService(S3Client s3Client, String bucketName, String publicUrl) {
        this.s3Client = s3Client;
        this.bucketName = bucketName;
        this.publicUrl = publicUrl;
    }
    // ...
}
```

**Core PutObject pattern** (from RESEARCH.md Code Examples):
```java
@Override
public String store(String filename, InputStream inputStream, long contentLength, String contentType) {
    try {
        PutObjectRequest request = PutObjectRequest.builder()
            .bucket(bucketName)
            .key(filename)
            .contentType(contentType)
            .contentLength(contentLength)
            .build();
        s3Client.putObject(request, RequestBody.fromInputStream(inputStream, contentLength));
        return publicUrl.stripTrailing() + "/" + filename;
    } catch (S3Exception e) {
        throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to store photo in R2");
    }
}
```

**Required imports:**
```java
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Exception;
import java.io.InputStream;
```

---

### `com/futbold/storage/StorageConfig.java` (@Configuration, factory)

**Analog:** `com/futbold/config/SecurityConfig.java` — same `@Configuration` + `@Bean` + `@Value` pattern (lines 1–83)

**@Configuration + @Value injection pattern** (SecurityConfig.java lines 1–33):
```java
package com.futbold.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SecurityConfig {

    @Value("${manager.username}")
    private String managerUsername;

    @Value("${manager.password}")
    private String managerPassword;

    @Value("${app.allowed-origin}")
    private String allowedOriginRaw;
    // ...
    @Bean
    public SecurityFilterChain filterChain(...) { ... }
}
```

**Adapted for StorageConfig — @Value with blank defaults (env vars absent in local dev):**
```java
@Value("${R2_ACCOUNT_ID:}")     private String accountId;
@Value("${R2_ACCESS_KEY_ID:}")  private String accessKeyId;
@Value("${R2_SECRET_ACCESS_KEY:}") private String secretAccessKey;
@Value("${R2_BUCKET_NAME:}")    private String bucketName;
@Value("${R2_PUBLIC_URL:}")     private String publicUrl;
```

**Fail-fast validation via SmartInitializingSingleton** (no existing analog — new pattern for this project):
```java
implements SmartInitializingSingleton

@Override
public void afterSingletonsInstantiated() {
    long present = Stream.of(accountId, accessKeyId, secretAccessKey, bucketName, publicUrl)
        .filter(v -> !v.isBlank()).count();
    if (present > 0 && present < 5) {
        throw new IllegalStateException(
            "Partial R2 configuration: all five R2_* env vars must be set together or none.");
    }
}
```

**Factory @Bean that returns the correct StorageService** (single-method factory — simpler than two conditional beans, avoids @ConditionalOnExpression env-var binding ambiguity per RESEARCH.md Pitfall 3):
```java
@Bean
public StorageService storageService(
        @Value("${app.upload.dir:uploads/photos}") String uploadDir) {
    boolean r2Active = !accountId.isBlank() && !accessKeyId.isBlank()
        && !secretAccessKey.isBlank() && !bucketName.isBlank()
        && !publicUrl.isBlank();

    if (r2Active) {
        S3Client s3Client = buildS3Client();
        return new R2StorageService(s3Client, bucketName, publicUrl);
    } else {
        return new LocalStorageService(uploadDir);
    }
}
```

**S3Client builder** (from RESEARCH.md Code Examples — mandatory settings):
```java
private S3Client buildS3Client() {
    AwsBasicCredentials credentials = AwsBasicCredentials.create(accessKeyId, secretAccessKey);
    return S3Client.builder()
        .credentialsProvider(StaticCredentialsProvider.create(credentials))
        .endpointOverride(URI.create("https://" + accountId + ".r2.cloudflarestorage.com"))
        .region(Region.US_EAST_1)   // R2 accepts us-east-1 as "auto" alias
        .serviceConfiguration(S3Configuration.builder()
            .pathStyleAccessEnabled(true)
            .chunkedEncodingEnabled(false)  // MANDATORY — R2 rejects chunked encoding
            .build())
        .httpClient(UrlConnectionClient.create())
        .build();
}
```

**Required imports for StorageConfig:**
```java
import org.springframework.beans.factory.SmartInitializingSingleton;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.http.urlconnection.UrlConnectionClient;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.S3Configuration;
import java.net.URI;
import java.util.stream.Stream;
```

---

### `com/futbold/player/PlayerService.java` (modified — inject StorageService)

**Analog:** self (lines 1–145 — modify in place)

**Current @Value injection to remove** (PlayerService.java line 26):
```java
@Value("${app.upload.dir:uploads/photos}")
private String uploadDir;
```

**Replace with StorageService injection** (follow @RequiredArgsConstructor pattern already used — add field):
```java
// Add to the final fields (PlayerService already uses @RequiredArgsConstructor)
private final StorageService storageService;
```

**Current uploadPhoto I/O block to replace** (PlayerService.java lines 107–116):
```java
// REMOVE this block:
try {
    Path target = Paths.get(uploadDir).resolve(filename);
    Files.createDirectories(target.getParent());
    Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
} catch (IOException e) {
    throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to store photo");
}
player.setPhotoUrl("/api/files/photos/" + filename);
```

**Replace with delegation** (from RESEARCH.md Code Examples):
```java
// REPLACE WITH:
try {
    String photoUrl = storageService.store(filename, file.getInputStream(),
        file.getSize(), contentType);
    player.setPhotoUrl(photoUrl);
} catch (IOException e) {
    throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to read uploaded file");
}
```

**Imports to remove from PlayerService:**
```java
// REMOVE — no longer needed:
import java.nio.file.*;
import java.nio.file.StandardCopyOption;
// (keep java.io.IOException for the catch block)
```

**Import to add:**
```java
import com.futbold.storage.StorageService;
```

---

### `backend/src/main/resources/application.yml` (modified — add R2 properties)

**Analog:** self lines 36–44 (the `app:` section with env-var fallback pattern)

**Existing env-var property pattern to copy** (application.yml lines 40–44):
```yaml
app:
  team:
    name: ${APP_TEAM_NAME:My Team}        # set via env var; fallback for local dev
    logo-url: ${APP_TEAM_LOGO_URL:}       # optional; empty = no logo shown
```

**New R2 properties to add** under `app:` (same section, same pattern — blank defaults mean absent locally):
```yaml
app:
  upload:
    dir: uploads/photos
  r2:
    account-id: ${R2_ACCOUNT_ID:}
    access-key-id: ${R2_ACCESS_KEY_ID:}
    secret-access-key: ${R2_SECRET_ACCESS_KEY:}
    bucket-name: ${R2_BUCKET_NAME:}
    public-url: ${R2_PUBLIC_URL:}
```

**Note:** StorageConfig uses `@Value("${R2_ACCOUNT_ID:}")` — Spring's relaxed binding maps `R2_ACCOUNT_ID` env var to property key `R2_ACCOUNT_ID` directly. The YAML block above is optional documentation but StorageConfig reads the env vars directly without requiring the YAML keys. Add YAML entries for documentation/IDE support consistency.

---

### `backend/src/main/resources/application-prod.yml` (modified — add R2 env vars)

**Analog:** self lines 1–13 (all prod secrets are bare `${ENV_VAR}` with no default — fail-fast if unset)

**Existing prod env-var pattern** (application-prod.yml lines 5–13):
```yaml
spring:
  datasource:
    url: ${DATABASE_JDBC_URL}

app:
  allowed-origin: ${ALLOWED_ORIGIN}

manager:
  username: ${MANAGER_USERNAME}
  password: ${MANAGER_PASSWORD}
```

**New R2 entries to add** (no defaults — prod must have them; StorageConfig fail-fast validator catches partial config):
```yaml
app:
  r2:
    account-id: ${R2_ACCOUNT_ID}
    access-key-id: ${R2_ACCESS_KEY_ID}
    secret-access-key: ${R2_SECRET_ACCESS_KEY}
    bucket-name: ${R2_BUCKET_NAME}
    public-url: ${R2_PUBLIC_URL}
```

---

### `com/futbold/config/WebConfig.java` (no change)

**Decision:** Keep as-is. In prod (R2 URLs are absolute `https://` URLs), the `/api/files/photos/**` resource handler is never triggered. In local dev, it continues to serve local photos. Removing it conditionally adds complexity for zero benefit. See RESEARCH.md Pattern 4.

---

### `backend/pom.xml` (modified — add AWS SDK v2 dependencies)

**Analog:** self lines 88–99 (Testcontainers deps added with explicit versions via BOM)

**Existing explicit-version dependency block pattern** (pom.xml lines 88–99):
```xml
<dependency>
  <groupId>org.testcontainers</groupId>
  <artifactId>junit-jupiter</artifactId>
  <scope>test</scope>
</dependency>
```

**New AWS SDK deps to add** (no Spring Boot BOM entry for these — version must be explicit per RESEARCH.md):
```xml
<!-- AWS SDK v2 S3 client (for Cloudflare R2 upload) -->
<dependency>
  <groupId>software.amazon.awssdk</groupId>
  <artifactId>s3</artifactId>
  <version>2.34.0</version>
</dependency>
<!-- Sync HTTP transport (required for S3Client without Netty) -->
<dependency>
  <groupId>software.amazon.awssdk</groupId>
  <artifactId>url-connection-client</artifactId>
  <version>2.34.0</version>
</dependency>
```

**Placement:** Add inside `<dependencies>` block after the existing Testcontainers deps, before `</dependencies>`. No `<dependencyManagement>` entry needed (versions are explicit in each `<dependency>`).

---

### `com/futbold/storage/R2StorageServiceTest.java` (new unit test)

**Analog:** `com/futbold/playerview/PlayerViewInterceptorTest.java` (same @ExtendWith(MockitoExtension.class) + @Mock + @BeforeEach setUp + assertThat pattern)

**Test class structure** (PlayerViewInterceptorTest.java lines 1–42):
```java
package com.futbold.storage;   // match source package

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;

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
    void store_putsObjectAndReturnsPublicUrl() throws Exception {
        byte[] data = "photo".getBytes();
        String url = service.store("test.jpg",
            new java.io.ByteArrayInputStream(data), data.length, "image/jpeg");

        verify(s3Client).putObject(any(PutObjectRequest.class), any(RequestBody.class));
        assertThat(url).isEqualTo("https://pub-abc.r2.dev/test.jpg");
    }

    @Test
    void store_s3ExceptionWrappedAsResponseStatusException() {
        when(s3Client.putObject(any(PutObjectRequest.class), any(RequestBody.class)))
            .thenThrow(S3Exception.builder().message("fail").statusCode(500).build());

        assertThatThrownBy(() ->
            service.store("x.jpg", new java.io.ByteArrayInputStream(new byte[0]), 0, "image/jpeg"))
            .isInstanceOf(org.springframework.web.server.ResponseStatusException.class);
    }
}
```

---

### `com/futbold/storage/LocalStorageServiceTest.java` (new unit test)

**Analog:** `com/futbold/playerview/PlayerViewInterceptorTest.java` (same @ExtendWith + @BeforeEach + assertThat)

**Core test pattern** (uses JUnit 5 temp dir, no mocks needed):
```java
package com.futbold.storage;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.ByteArrayInputStream;
import java.nio.file.Files;
import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;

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
}
```

---

### `com/futbold/storage/StorageConfigTest.java` (new Spring context test)

**Analog:** `com/futbold/player/PlayerControllerIT.java` lines 1–37 (Spring context loading pattern)

**Fail-fast validation test** (tests that partial config throws IllegalStateException at startup):
```java
package com.futbold.storage;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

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
    void partialR2Vars_failsFast() {
        runner
            .withPropertyValues("R2_ACCOUNT_ID=only-one-var")
            .run(ctx -> assertThat(ctx).hasFailed()
                .getFailure().hasMessageContaining("Partial R2 configuration"));
    }
}
```

**Note:** `ApplicationContextRunner` is lighter than `@SpringBootTest` for config validation tests — no Postgres or security config required.

---

## Shared Patterns

### @Value injection for environment properties
**Source:** `backend/src/main/java/com/futbold/player/PlayerService.java` line 26; `backend/src/main/java/com/futbold/config/SecurityConfig.java` lines 6–33
**Apply to:** `StorageConfig.java`
```java
@Value("${R2_ACCOUNT_ID:}")         // blank default = absent in local dev, passes gracefully
private String accountId;
```

### ResponseStatusException error pattern
**Source:** `backend/src/main/java/com/futbold/player/PlayerService.java` lines 50–52, 112–113
**Apply to:** `LocalStorageService.java`, `R2StorageService.java`
```java
throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to store photo");
```

### Unit test class structure
**Source:** `backend/src/test/java/com/futbold/playerview/PlayerViewInterceptorTest.java` lines 1–42
**Apply to:** `R2StorageServiceTest.java`, `LocalStorageServiceTest.java`
```java
@ExtendWith(MockitoExtension.class)
class XxxTest {
    @Mock  SomeDep dep;
    XxxService service;

    @BeforeEach void setUp() { service = new XxxService(dep, ...); }

    @Test
    void methodName_condition_expectation() {
        // arrange / act / assert with assertThat(...)
    }
}
```

### Constructor injection (non-@Service beans)
**Source:** `backend/src/main/java/com/futbold/playerview/PlayerViewInterceptor.java` (constructor injected by WebConfig @Autowired)
**Apply to:** `LocalStorageService.java`, `R2StorageService.java` (created by StorageConfig @Bean factory, not Spring component scan)
Pattern: explicit public constructor, no `@Service` annotation, no Lombok `@RequiredArgsConstructor`.

### Prod profile env-var binding (no defaults)
**Source:** `backend/src/main/resources/application-prod.yml` lines 5–13
**Apply to:** R2 env vars in `application-prod.yml`
```yaml
manager:
  username: ${MANAGER_USERNAME}   # no default — must be set in prod
```

---

## No Analog Found

None — all new files have close analogs in the existing codebase.

---

## Metadata

**Analog search scope:**
- `backend/src/main/java/com/futbold/` (all feature slices)
- `backend/src/test/java/com/futbold/` (all test files)
- `backend/src/main/resources/` (YAML config files)
- `backend/pom.xml`

**Files scanned:** 14 source files read directly
**Pattern extraction date:** 2026-04-15
