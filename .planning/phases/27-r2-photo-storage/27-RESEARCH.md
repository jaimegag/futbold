# Phase 27: R2 Photo Storage - Research

**Researched:** 2026-04-15
**Domain:** Cloudflare R2 / AWS SDK v2 / Spring Boot conditional beans / file storage abstraction
**Confidence:** HIGH (most claims verified via official docs or Maven Central)

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** R2 activation is credential-driven, not profile-driven. All four env vars present → use R2. None set → local filesystem.
- **D-02:** Partial config (some vars set but not all) must cause a fail-fast error at startup.
- **D-03:** Four required R2 env vars: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`. No additional `R2_PUBLIC_URL` var.
- **D-04:** In prod (R2 active), `player.photoUrl` stores the full R2 public URL directly. Frontend uses it as-is.
- **D-05:** The R2 public base URL is constructed from `R2_ACCOUNT_ID` and `R2_BUCKET_NAME` env vars only.
  - **RESEARCH FLAG — D-05 CONTRADICTION:** See the "Critical Finding" section below. The r2.dev public URL contains an opaque hash that is NOT constructible from account ID + bucket name. This decision requires user revision before planning.
- **D-06:** Local filesystem uploads continue to store `/api/files/photos/filename`.
- **D-07:** `StorageService` interface with `LocalStorageService` and `R2StorageService` implementations.
- **D-08:** Package `com.futbold.storage/`.
- **D-09:** `PlayerService` depends on injected `StorageService`; no direct R2/filesystem logic remains.
- **D-10:** No cleanup of old photos on re-upload.

### Claude's Discretion
- AWS SDK v2 S3Client configuration details (endpoint, region, path-style).
- Bean wiring strategy for `StorageService` conditional activation.
- Whether `WebConfig` resource handler for `/api/files/photos/**` should be removed or kept.

### Deferred Ideas (OUT OF SCOPE)
- Migrate existing locally-stored player photos to R2.
- MinIO or local blobstore emulation for dev.
- Custom domain in front of R2.
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| PHOTO-01 | Photos uploaded in prod are stored in Cloudflare R2 and served from the R2 public URL (persistent across container redeploys) | AWS SDK v2 S3Client with R2 endpoint; public URL stored in player.photoUrl; conditional bean wires R2 implementation when all 4 env vars present |
| PHOTO-02 | Photo upload falls back to local filesystem when no R2 credentials are configured (local dev workflow unchanged) | StorageService interface; LocalStorageService preserves existing upload logic; conditional bean wires local implementation when env vars absent |
</phase_requirements>

---

## Summary

Phase 27 adds a `StorageService` abstraction over the existing hard-coded filesystem photo upload in `PlayerService.uploadPhoto()`. In production (Railway), all four R2 env vars are present and the Spring context wires `R2StorageService`; in local dev (no env vars set), `LocalStorageService` is wired instead. Partial configuration fails fast at startup.

The AWS SDK v2 `software.amazon.awssdk:s3` (version 2.34.0) provides a synchronous `S3Client` that works against Cloudflare R2's S3-compatible endpoint `https://{accountId}.r2.cloudflarestorage.com`. The upload path uses `PutObjectRequest` + `RequestBody.fromInputStream()`. The Spring wiring strategy uses a `@Configuration` class with two `@Bean` methods — one `@ConditionalOnProperty` (local, fires when R2 vars absent) and one that fires when R2 vars are present — plus startup validation that throws `IllegalStateException` for partial config.

**CRITICAL FINDING — D-05 requires user decision:** The r2.dev public URL (`https://pub-<OPAQUE_HASH>.r2.dev`) contains an opaque hash that is NOT derivable from `R2_ACCOUNT_ID` or `R2_BUCKET_NAME`. Constructing the public URL from those two vars alone is impossible. The recommended resolution is to introduce a fifth env var `R2_PUBLIC_URL` that the user pastes from the Cloudflare dashboard after enabling public access on the bucket. Decision D-03 ("no additional env var") conflicts with D-05 and must be revisited.

**Primary recommendation:** Add `R2_PUBLIC_URL` as a fifth env var; store that as the base for photo URLs in prod. This is the only approach consistent with D-04 (store full URL in `player.photoUrl`) and D-05's intent.

---

## CRITICAL FINDING: R2 Public URL Cannot Be Constructed from Account ID + Bucket Name

**This finding directly impacts D-03, D-04, and D-05 from CONTEXT.md.**

### The Problem

Decision D-03 says no extra `R2_PUBLIC_URL` env var. Decision D-04 says `player.photoUrl` stores the full R2 public URL. Decision D-05 says the base URL is constructed from `R2_ACCOUNT_ID` + `R2_BUCKET_NAME`.

This is impossible for the r2.dev public subdomain. From Cloudflare R2 documentation and confirmed by Neon's R2 integration guide:

> The r2.dev public URL format is `https://pub-<OPAQUE_HASH>.r2.dev` where the hash is a Cloudflare-generated opaque identifier — it is NOT derived from account ID or bucket name.
> [CITED: neon.com/docs/guides/cloudflare-r2]

The S3-compatible endpoint `https://{accountId}.r2.cloudflarestorage.com/{bucket}/{key}` is an **authenticated write endpoint**, not a public read URL. Accessing it without credentials returns 403. [CITED: developers.cloudflare.com/r2/api/s3/api/]

### The Resolution Options

| Option | Pros | Cons |
|--------|------|------|
| **Add `R2_PUBLIC_URL` env var (5th var)** | Decouples app from URL format; works with custom domain too | Contradicts D-03 |
| **Use S3-compatible endpoint + presigned URLs** | No dashboard step needed | URLs expire; not appropriate for persistent stored photoUrls |
| **Store object key only; resolve at serve time** | No URL env var needed | Adds complexity at read path; contradicts D-04 |

**Recommended resolution:** Add a fifth env var `R2_PUBLIC_URL` (e.g., `https://pub-abc123.r2.dev`). The user pastes this value from the Cloudflare dashboard after enabling public access on the bucket. The stored `player.photoUrl` becomes `{R2_PUBLIC_URL}/{filename}`.

This means:
- D-03 changes to: five required env vars, not four.
- D-05 changes to: base URL comes from `R2_PUBLIC_URL` env var, not constructed.
- The fail-fast check at startup validates all five vars are present together.

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| File upload (receive multipart) | API / Backend | — | Spring MVC already handles this in `PlayerController` |
| File validation (type, size) | API / Backend | — | Stays in `PlayerService` pre-delegation call |
| File persistence (R2) | API / Backend | CDN / Static (R2) | Backend writes via S3Client; R2 serves public reads |
| File persistence (local dev) | API / Backend | — | Filesystem write stays server-side |
| Public URL construction | API / Backend | — | `R2StorageService.store()` returns full URL |
| Public URL serving (prod) | CDN / Static (R2) | — | Frontend fetches R2 URL directly; backend not in read path |
| Public URL serving (local dev) | Frontend Server (SSR) / API | — | WebConfig resource handler serves `/api/files/photos/**` |
| Bean selection (local vs R2) | API / Backend | — | Spring configuration class; no frontend involvement |

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `software.amazon.awssdk:s3` | 2.34.0 | S3Client for R2 upload | AWS SDK v2 is the standard for S3-compatible APIs; Cloudflare officially documents it for R2 |
| Spring Boot conditional (`@ConditionalOnProperty`, `@ConditionalOnMissingBean`) | 3.4.3 (BOM) | Wire correct `StorageService` at startup | Built-in; no extra dependency |

**Version verification:** [VERIFIED: Maven Central — `software.amazon.awssdk:s3` latest is 2.34.0, published 2025]

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `software.amazon.awssdk:url-connection-client` | 2.34.0 | Sync HTTP transport for `S3Client` | Required alongside `s3` artifact when NOT using Netty async client |

**Note on HTTP client:** AWS SDK v2 `S3Client` (synchronous) requires an HTTP client on the classpath. In Spring Boot, the default is `UrlConnectionClient` (JDK-based). It must be declared explicitly if the `netty-nio-client` is not present.

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `software.amazon.awssdk:s3` (S3Client sync) | `S3AsyncClient` | Async is unnecessary overhead for a simple upload in a request thread; sync is simpler and sufficient |
| `@ConditionalOnProperty` wiring | `@Profile("prod")` / `@Profile("local")` | Profile-based wiring is what D-01 explicitly rejected; credential-driven is the decision |
| `@ConditionalOnProperty` wiring | `@Primary` + `@Conditional` custom class | Unnecessary complexity for a two-impl case |
| `com.adobe.testing:s3mock-junit5` for tests | `@MockitoBean S3Client` in unit tests | S3Mock adds a container (overhead); mocking `S3Client` at unit-test level is simpler and sufficient |

**Installation:**
```xml
<!-- AWS SDK v2 S3 client -->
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

**Note:** AWS SDK v2 does not use Spring Boot's BOM. Version must be declared explicitly in `pom.xml` (no `<dependencyManagement>` entry for `software.amazon.awssdk`).

---

## Architecture Patterns

### System Architecture Diagram

```
[Manager Browser]
      |
      | POST /api/players/{id}/photo (multipart)
      v
[PlayerController]
      |
      | delegates to
      v
[PlayerService.uploadPhoto()]
      |
      | validates (content-type, size, UUID filename)
      | then calls StorageService.store(filename, inputStream, contentType)
      v
[StorageService interface]
      |
      +--[env vars absent]---> [LocalStorageService]
      |                              | writes to filesystem (uploadDir)
      |                              | returns "/api/files/photos/{filename}"
      |                              v
      |                        [WebConfig resource handler]
      |                              | serves /api/files/photos/** from disk
      |                              v
      |                        [Manager Browser reads photo from /api/files/photos/...]
      |
      +--[all 5 env vars]---> [R2StorageService]
                                     | calls S3Client.putObject()
                                     | endpoint: https://{R2_ACCOUNT_ID}.r2.cloudflarestorage.com
                                     | returns "{R2_PUBLIC_URL}/{filename}"
                                     v
                               [Cloudflare R2 bucket (public)]
                                     | serves object publicly via r2.dev URL
                                     v
                               [Manager/Player Browser reads photo from https://pub-xxx.r2.dev/...]
```

### Recommended Project Structure
```
backend/src/main/java/com/futbold/
├── storage/
│   ├── StorageService.java        # interface: store(String filename, InputStream, String contentType)
│   ├── LocalStorageService.java   # @Service @ConditionalOnMissingBean(R2StorageService.class)
│   ├── R2StorageService.java      # @Service
│   └── StorageConfig.java         # @Configuration: validates env vars, builds S3Client bean
├── player/
│   └── PlayerService.java         # injects StorageService (no change to upload contract)
└── config/
    └── WebConfig.java             # resource handler for /api/files/photos/** — kept (local mode needs it)
```

### Pattern 1: S3Client Bean (StorageConfig.java)

```java
// Source: developers.cloudflare.com/r2/examples/aws/aws-sdk-java/
// and olaolulode.medium.com/uploading-files-to-cloudflare-r2-with-springboot

@Configuration
public class StorageConfig {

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

    @Bean
    @ConditionalOnR2Configured   // custom Condition or @ConditionalOnExpression
    public S3Client s3Client() {
        AwsBasicCredentials credentials = AwsBasicCredentials.create(accessKeyId, secretAccessKey);
        return S3Client.builder()
            .credentialsProvider(StaticCredentialsProvider.create(credentials))
            .endpointOverride(URI.create("https://" + accountId + ".r2.cloudflarestorage.com"))
            .region(Region.US_EAST_1)        // R2 accepts us-east-1 as alias for "auto"
            .serviceConfiguration(S3Configuration.builder()
                .pathStyleAccessEnabled(true)
                .chunkedEncodingEnabled(false) // REQUIRED for R2 — signature mismatch otherwise
                .build())
            .httpClient(UrlConnectionClient.create())
            .build();
    }
}
```

**CRITICAL:** `chunkedEncodingEnabled(false)` is required — R2 does not support chunked transfer encoding and will return a signature mismatch error without this setting. [CITED: developers.cloudflare.com/r2/examples/aws/aws-sdk-java/]

### Pattern 2: Bean Wiring Strategy for StorageService

The cleanest approach for credential-driven wiring uses a single `@Configuration` class with an `@PostConstruct` (or `SmartInitializingSingleton`) fail-fast validator, and `@ConditionalOnExpression` to select implementations:

```java
// StorageConfig.java — validator + selector

@Configuration
public class StorageConfig implements SmartInitializingSingleton {

    @Value("${R2_ACCOUNT_ID:}") private String accountId;
    @Value("${R2_ACCESS_KEY_ID:}") private String accessKeyId;
    @Value("${R2_SECRET_ACCESS_KEY:}") private String secretAccessKey;
    @Value("${R2_BUCKET_NAME:}") private String bucketName;
    @Value("${R2_PUBLIC_URL:}") private String publicUrl;

    private boolean r2Active() {
        return !accountId.isBlank() && !accessKeyId.isBlank()
            && !secretAccessKey.isBlank() && !bucketName.isBlank()
            && !publicUrl.isBlank();
    }

    @Override
    public void afterSingletonsInstantiated() {
        long present = Stream.of(accountId, accessKeyId, secretAccessKey, bucketName, publicUrl)
            .filter(v -> !v.isBlank()).count();
        if (present > 0 && present < 5) {
            throw new IllegalStateException(
                "Partial R2 configuration detected. All five R2_* env vars must be set or none.");
        }
    }

    @Bean
    @ConditionalOnExpression("'${R2_ACCOUNT_ID:}'.length() > 0")
    public R2StorageService r2StorageService(S3Client s3Client) {
        return new R2StorageService(s3Client, bucketName, publicUrl);
    }

    @Bean
    @ConditionalOnMissingBean(StorageService.class)
    public LocalStorageService localStorageService(@Value("${app.upload.dir:uploads/photos}") String uploadDir) {
        return new LocalStorageService(uploadDir);
    }
}
```

**Why not `@ConditionalOnProperty`:** `@ConditionalOnProperty` works on Spring property names (`app.upload.dir`), not on OS-level env vars like `R2_ACCOUNT_ID`. Using `@ConditionalOnExpression` with `${R2_ACCOUNT_ID:}` correctly reads the env var. [ASSUMED — needs testing; the property binding behavior for raw env var names in `@ConditionalOnExpression` should be verified during implementation]

**Alternative (simpler):** A factory `@Bean StorageService storageService(Environment env)` that checks all five vars in a single `@Bean` method and returns the right implementation — avoids two conditional beans and the `@ConditionalOnMissingBean` interaction. This is also valid and may be cleaner.

### Pattern 3: PutObjectRequest with MultipartFile

```java
// Source: Context7 /aws/aws-sdk-java-v2 — sync upload pattern
// olaolulode.medium.com/uploading-files-to-cloudflare-r2-with-springboot

public String store(String filename, InputStream inputStream, long contentLength, String contentType) {
    PutObjectRequest request = PutObjectRequest.builder()
        .bucket(bucketName)
        .key(filename)
        .contentType(contentType)
        .contentLength(contentLength)
        .build();

    s3Client.putObject(request, RequestBody.fromInputStream(inputStream, contentLength));
    return publicUrl + "/" + filename;
}
```

**Note:** `RequestBody.fromInputStream()` requires `contentLength`. Use `file.getSize()` from `MultipartFile` — it is available synchronously before the stream is opened. [VERIFIED: AWS SDK v2 Context7 docs]

### Pattern 4: WebConfig Resource Handler — Keep It

`WebConfig.addResourceHandlers()` must be kept unconditionally. In local dev mode, it serves `/api/files/photos/**` from the filesystem. In prod mode (R2), the handler exists but is never invoked for R2 URLs (they are absolute `https://` URLs that the browser fetches directly). Conditionally removing it adds complexity with no benefit. [ASSUMED — safe because the handler only activates on request path match, not on startup]

### Anti-Patterns to Avoid

- **Not disabling chunked encoding:** R2 rejects chunked transfer with a signature mismatch error. `chunkedEncodingEnabled(false)` is mandatory in `S3Configuration`.
- **Using `Region.of("auto")`:** While R2's native region is `auto`, `Region.US_EAST_1` is the correct alias to use with the AWS SDK v2 — it avoids region validation errors in the SDK while R2 treats it as `auto`. [CITED: developers.cloudflare.com/r2/api/s3/api/]
- **Constructing public URL from account ID + bucket name:** The r2.dev subdomain uses an opaque hash, not account ID + bucket name. The URL must come from an env var or dashboard, not be computed.
- **Using `ObjectCannedACL.PUBLIC_READ` on PutObject:** R2 uses bucket-level public access, not per-object ACLs. Setting an ACL on PutObject is ignored and may cause an error. Public access is enabled once per bucket in the Cloudflare dashboard.
- **Wiring `StorageService` with `@Profile`:** D-01 explicitly rejected profile-based activation. The credential-driven approach is the locked decision.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| S3-compatible upload | Custom HTTP multipart PUT | `S3Client.putObject()` (AWS SDK v2) | Content-length, signature (SigV4), retry, error mapping are non-trivial |
| Credential provider | Manual `Authorization` header construction | `StaticCredentialsProvider.create(AwsBasicCredentials)` | SigV4 signing is complex; SDK handles it |
| Partial config validation | Custom `@Value`-based null check in service | `SmartInitializingSingleton` + `IllegalStateException` | Ensures fail-fast before any bean that uses the config is activated |

**Key insight:** The AWS SDK v2 handles SigV4 request signing automatically. Any custom HTTP approach for R2 upload would require reimplementing the full signing algorithm.

---

## Common Pitfalls

### Pitfall 1: chunkedEncodingEnabled Not Set to False
**What goes wrong:** R2 returns a 400 or signature mismatch error on `PutObject`.
**Why it happens:** AWS SDK v2 defaults to chunked encoding for streaming uploads; R2 does not support AWS chunked transfer encoding.
**How to avoid:** Always set `chunkedEncodingEnabled(false)` in `S3Configuration` when building `S3Client` for R2.
**Warning signs:** `SdkClientException` or HTTP 400 on any put operation against R2.

### Pitfall 2: r2.dev URL Cannot Be Constructed Programmatically
**What goes wrong:** D-05 says "construct from R2_ACCOUNT_ID + R2_BUCKET_NAME" — this is impossible for the r2.dev subdomain.
**Why it happens:** Cloudflare assigns an opaque `pub-<hash>` to each bucket when public access is enabled. The hash is not derivable from account ID or bucket name.
**How to avoid:** Store the public base URL in `R2_PUBLIC_URL` env var (pasted from Cloudflare dashboard). Decision D-03/D-05 must be revised.
**Warning signs:** Frontend shows broken image links in prod; URL pattern is `https://{accountId}.r2.cloudflarestorage.com/...` (authenticated endpoint, not public).

### Pitfall 3: `@ConditionalOnProperty` Does Not Read Raw Env Vars
**What goes wrong:** Bean wiring silently ignores env vars like `R2_ACCOUNT_ID` because `@ConditionalOnProperty` expects Spring property names.
**Why it happens:** `@ConditionalOnProperty(name="R2_ACCOUNT_ID")` may not match if Spring's relaxed binding doesn't normalize the key correctly.
**How to avoid:** Use `@ConditionalOnExpression("'${R2_ACCOUNT_ID:}'.length() > 0")` or a factory `@Bean` pattern with `Environment.getProperty("R2_ACCOUNT_ID")`. Test in actual environment.
**Warning signs:** Local mode activates in prod even though env vars are set; or R2 mode activates locally when it shouldn't.

### Pitfall 4: contentLength Required for fromInputStream
**What goes wrong:** `RequestBody.fromInputStream(stream)` (no length) works but uses chunked encoding under the hood — triggering Pitfall 1.
**Why it happens:** Without `contentLength`, the SDK falls back to chunked encoding to stream without buffering.
**How to avoid:** Always pass `file.getSize()` as `contentLength` to `RequestBody.fromInputStream(inputStream, contentLength)`.
**Warning signs:** Signature mismatch errors even after setting `chunkedEncodingEnabled(false)`.

### Pitfall 5: S3Client Has No Automatic Version Managed by Spring Boot BOM
**What goes wrong:** Build fails with missing dependencies or incompatible versions.
**Why it happens:** AWS SDK v2 is not part of Spring Boot's dependency management BOM.
**How to avoid:** Declare version `2.34.0` explicitly in `pom.xml`. Also declare `url-connection-client` separately if not bringing in Netty.
**Warning signs:** `NoClassDefFoundError` for `software.amazon.awssdk.*` at runtime.

### Pitfall 6: LocalStack Now Requires Auth Token (as of March 2026)
**What goes wrong:** Testcontainers LocalStack container fails to start without `LOCALSTACK_AUTH_TOKEN`.
**Why it happens:** LocalStack community edition now requires a free auth token.
**How to avoid:** Use `@MockitoBean` for `S3Client` in unit tests instead of LocalStack. This is simpler and sufficient for `R2StorageService` unit tests.
**Warning signs:** Container startup failure in CI with "auth token required" message.

---

## Code Examples

### Full S3Client Configuration
```java
// Source: developers.cloudflare.com/r2/examples/aws/aws-sdk-java/
S3Client s3Client = S3Client.builder()
    .credentialsProvider(StaticCredentialsProvider.create(
        AwsBasicCredentials.create(accessKeyId, secretAccessKey)))
    .endpointOverride(URI.create("https://" + accountId + ".r2.cloudflarestorage.com"))
    .region(Region.US_EAST_1)
    .serviceConfiguration(S3Configuration.builder()
        .pathStyleAccessEnabled(true)
        .chunkedEncodingEnabled(false)  // MANDATORY for R2
        .build())
    .httpClient(UrlConnectionClient.create())
    .build();
```

### StorageService Interface
```java
public interface StorageService {
    /**
     * Stores the file and returns the full public URL to be persisted in player.photoUrl.
     */
    String store(String filename, InputStream inputStream, long contentLength, String contentType);
}
```

### R2StorageService.store()
```java
// Source: Context7 /aws/aws-sdk-java-v2 — PutObjectRequest sync upload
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
        return publicUrl + "/" + filename;
    } catch (S3Exception e) {
        throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to store photo in R2");
    }
}
```

### PlayerService.uploadPhoto() Refactored (key lines)
```java
// Validation stays in PlayerService (content-type, size, UUID filename)
String filename = id + "_" + UUID.randomUUID() + "." + extension;
try {
    String photoUrl = storageService.store(filename, file.getInputStream(),
        file.getSize(), contentType);
    player.setPhotoUrl(photoUrl);
} catch (IOException e) {
    throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to read uploaded file");
}
```

### Unit Test Pattern (mock S3Client — no LocalStack needed)
```java
@ExtendWith(MockitoExtension.class)
class R2StorageServiceTest {

    @Mock S3Client s3Client;

    R2StorageService service;

    @BeforeEach
    void setUp() {
        service = new R2StorageService(s3Client, "my-bucket", "https://pub-abc.r2.dev");
    }

    @Test
    void store_putsObjectAndReturnsPublicUrl() throws Exception {
        byte[] data = "photo".getBytes();
        String url = service.store("test.jpg",
            new ByteArrayInputStream(data), data.length, "image/jpeg");

        verify(s3Client).putObject(any(PutObjectRequest.class), any(RequestBody.class));
        assertThat(url).isEqualTo("https://pub-abc.r2.dev/test.jpg");
    }
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| AWS SDK v1 (com.amazonaws:aws-java-sdk) | AWS SDK v2 (software.amazon.awssdk) | ~2018, v2 GA | Different artifact coordinates; v2 required for modern Spring Boot 3 |
| LocalStack free (no auth) | LocalStack requires LOCALSTACK_AUTH_TOKEN | March 2026 | Integration tests using LocalStack now need a token; unit test mocking is simpler |

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `@ConditionalOnExpression("'${R2_ACCOUNT_ID:}'.length() > 0")` correctly reads raw env vars via Spring property binding | Pattern 2, Pitfall 3 | Bean wiring silently wrong in prod or local; must be tested during implementation |
| A2 | `WebConfig` resource handler can stay unconditional — R2 URLs are absolute and never trigger the local handler in prod | Pattern 4 | Low risk — the handler only activates on `/api/files/photos/**` path match, which will not occur for R2 URLs |
| A3 | `file.getSize()` returns the correct byte count before the `InputStream` is opened, so passing it to `RequestBody.fromInputStream()` is safe | Pattern 3 | If Spring MVC has already read the stream, `getInputStream()` will throw; unlikely but should verify |
| A4 | `UrlConnectionClient` (JDK HTTP) is sufficient as the sync transport for `S3Client` — no Netty needed | Standard Stack | If `url-connection-client` artifact is missing, runtime `ClassNotFoundException`; easily fixed by adding the dep |

---

## Open Questions

1. **R2_PUBLIC_URL env var (D-03/D-05 conflict)**
   - What we know: The r2.dev subdomain URL is opaque and not constructible from account ID + bucket name.
   - What's unclear: Whether the user wants to add a fifth env var (`R2_PUBLIC_URL`) or use an alternative approach (e.g., store object key only and serve via a backend redirect).
   - Recommendation: Present the options to the user and update D-03/D-05 before planning.

2. **`@ConditionalOnExpression` vs factory `@Bean` pattern**
   - What we know: Both approaches work for credential-driven bean selection.
   - What's unclear: Whether `@ConditionalOnExpression` reliably reads env vars like `R2_ACCOUNT_ID` (not a Spring app property) in all environments.
   - Recommendation: Plan for the factory `@Bean` pattern as a fallback (inject `Environment`, check with `getProperty()`). This is unambiguously correct.

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Docker Desktop | Testcontainers (existing ITs) | ✓ | Available (confirmed in STATE.md) | — |
| Maven | Build | ✓ | Available (CLAUDE.md: use `mvn` not `./mvnw`) | — |
| Cloudflare R2 account | PHOTO-01 acceptance testing | [needs Railway env setup] | — | Local filesystem for unit tests |

**Note:** No new external tool dependencies are required for implementation. The AWS SDK `s3` JAR is fetched from Maven Central at build time.

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | JUnit 5 + Spring Boot Test + Testcontainers (existing) |
| Config file | `backend/src/test/resources/application.properties` (sets `spring.profiles.active=local,it`) |
| Quick run command | `mvn test -pl backend -Dtest=R2StorageServiceTest,LocalStorageServiceTest -q` |
| Full suite command | `mvn verify -pl backend -q` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| PHOTO-01 | R2StorageService.store() calls S3Client.putObject and returns correct public URL | unit | `mvn test -pl backend -Dtest=R2StorageServiceTest -q` | ❌ Wave 0 |
| PHOTO-01 | StorageConfig wires R2StorageService when all 5 env vars present | unit/Spring context | `mvn test -pl backend -Dtest=StorageConfigTest -q` | ❌ Wave 0 |
| PHOTO-01 | StorageConfig fails fast when partial env vars set | unit/Spring context | `mvn test -pl backend -Dtest=StorageConfigTest -q` | ❌ Wave 0 |
| PHOTO-02 | LocalStorageService.store() writes file to disk and returns /api/files/photos/ URL | unit | `mvn test -pl backend -Dtest=LocalStorageServiceTest -q` | ❌ Wave 0 |
| PHOTO-02 | StorageConfig wires LocalStorageService when no R2 env vars present | unit/Spring context | `mvn test -pl backend -Dtest=StorageConfigTest -q` | ❌ Wave 0 |
| PHOTO-01+02 | PlayerService.uploadPhoto delegates to StorageService (not filesystem directly) | unit | existing `PlayerControllerIT` can cover delegation | ✅ (partial) |

### Sampling Rate
- **Per task commit:** `mvn test -pl backend -Dtest="R2StorageServiceTest,LocalStorageServiceTest,StorageConfigTest" -q`
- **Per wave merge:** `mvn verify -pl backend -q`
- **Phase gate:** Full suite green before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] `backend/src/test/java/com/futbold/storage/R2StorageServiceTest.java` — covers PHOTO-01 (mock S3Client)
- [ ] `backend/src/test/java/com/futbold/storage/LocalStorageServiceTest.java` — covers PHOTO-02 (temp dir)
- [ ] `backend/src/test/java/com/futbold/storage/StorageConfigTest.java` — covers wiring logic and fail-fast validation

---

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | — |
| V3 Session Management | no | — |
| V4 Access Control | yes | Existing `ProtectedRoute` + Spring Security already gate `POST /api/players/{id}/photo`; no new endpoints |
| V5 Input Validation | yes | Content-type check + 5MB limit already in `PlayerService.uploadPhoto()`; preserved |
| V6 Cryptography | no | R2 credentials transmitted over HTTPS; AWS SDK handles SigV4 signing |

### Known Threat Patterns

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Path traversal via filename | Tampering | UUID filename generation (already implemented in `PlayerService`) |
| Unauthorized photo upload | Elevation of Privilege | Spring Security session auth already gates the upload endpoint |
| R2 credentials in logs | Information Disclosure | Never log `R2_SECRET_ACCESS_KEY`; `@Value` injection keeps it out of serialized beans |
| Unrestricted file type upload | Tampering | Content-type `startsWith("image/")` check already in `PlayerService` |
| Object ACL on PutObject bypasses bucket policy | Tampering | Do NOT set `ObjectCannedACL` — R2 uses bucket-level public access; ACL on object would be ignored anyway |

---

## Sources

### Primary (HIGH confidence)
- [Cloudflare R2 S3 API docs](https://developers.cloudflare.com/r2/api/s3/api/) — endpoint format, region alias, S3 compatibility
- [Cloudflare R2 aws-sdk-java example](https://developers.cloudflare.com/r2/examples/aws/aws-sdk-java/) — `chunkedEncodingEnabled(false)`, path-style, region, `S3Configuration`
- [Cloudflare R2 Public Buckets docs](https://developers.cloudflare.com/r2/buckets/public-buckets/) — public bucket must be enabled in dashboard; r2.dev subdomain exists
- [Maven Central — software.amazon.awssdk:s3](https://search.maven.org/) — version 2.34.0 verified 2025-04 [VERIFIED: npm view equivalent via curl]
- [Maven Central — com.adobe.testing:s3mock-testcontainers](https://search.maven.org/) — version 4.11.0 (not used; noted as deprecated in favor of Testcontainers)
- Context7 `/aws/aws-sdk-java-v2` — S3Client sync upload, `RequestBody.fromInputStream`, `PutObjectRequest`

### Secondary (MEDIUM confidence)
- [Neon R2 integration guide](https://neon.com/docs/guides/cloudflare-r2) — confirmed r2.dev URL uses opaque `pub-<hash>` not constructible from account ID
- [Spring Boot Uploading Files To Cloudflare R2 (Medium)](https://olaolulode.medium.com/uploading-files-to-cloudflare-r2-with-springboot-cc180cc85540) — Maven artifact coordinates, `S3Configuration` builder usage

### Tertiary (LOW confidence)
- Various Cloudflare Community posts — confirmed r2.dev URL format `pub-<hash>.r2.dev`; not official docs

---

## Metadata

**Confidence breakdown:**
- Standard stack (AWS SDK v2 dependency, version): HIGH — verified on Maven Central
- R2 endpoint URL format and chunkedEncodingEnabled requirement: HIGH — official Cloudflare docs
- r2.dev URL is opaque (D-05 conflict): HIGH — confirmed by official docs behavior + Neon guide
- Spring conditional bean wiring: MEDIUM — patterns verified; `@ConditionalOnExpression` with env vars needs runtime confirmation (A1)
- Test strategy (mock S3Client): MEDIUM — standard Spring Boot test pattern; no official source specifically for this use case

**Research date:** 2026-04-15
**Valid until:** 2026-07-15 (stable APIs; Cloudflare R2 feature set changes slowly)
