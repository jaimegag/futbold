---
phase: 27-r2-photo-storage
plan: "02"
subsystem: backend
tags: [storage, aws-sdk, r2, local-storage, config, implementation]
dependency_graph:
  requires:
    - com.futbold.storage.StorageService interface (plan 01)
    - AWS SDK v2 s3 + url-connection-client on classpath (plan 01)
  provides:
    - com.futbold.storage.LocalStorageService (filesystem impl)
    - com.futbold.storage.R2StorageService (Cloudflare R2 impl via S3Client)
    - com.futbold.storage.StorageConfig (@Configuration bean factory with fail-fast validator)
    - Spring resolves StorageService bean at startup
  affects:
    - backend/src/main/java/com/futbold/storage/LocalStorageService.java
    - backend/src/main/java/com/futbold/storage/R2StorageService.java
    - backend/src/main/java/com/futbold/storage/StorageConfig.java
    - backend/src/test/java/com/futbold/storage/LocalStorageServiceTest.java
    - backend/src/test/java/com/futbold/storage/R2StorageServiceTest.java
    - backend/src/test/java/com/futbold/storage/StorageConfigTest.java
tech_stack:
  added: []
  patterns:
    - SmartInitializingSingleton for post-startup validation (new pattern for this project)
    - Factory @Bean method (single method selects impl based on env-var count)
    - ApplicationContextRunner for lightweight Spring context tests (no @SpringBootTest / no DB)
    - TDD RED/GREEN for all 6 new classes (tests written first, fail verified, then impl)
    - UrlConnectionHttpClient.create() — correct class name in AWS SDK v2.34.0
key_files:
  created:
    - backend/src/main/java/com/futbold/storage/LocalStorageService.java
    - backend/src/main/java/com/futbold/storage/R2StorageService.java
    - backend/src/main/java/com/futbold/storage/StorageConfig.java
    - backend/src/test/java/com/futbold/storage/LocalStorageServiceTest.java
    - backend/src/test/java/com/futbold/storage/R2StorageServiceTest.java
    - backend/src/test/java/com/futbold/storage/StorageConfigTest.java
  modified: []
decisions:
  - "UrlConnectionHttpClient (not UrlConnectionClient) is the correct class name in AWS SDK v2.34.0 — confirmed via JAR inspection"
  - "LocalStorageService has no Spring annotations (no @Service) — constructed by StorageConfig @Bean factory"
  - "R2StorageService has no Spring annotations — constructed by StorageConfig @Bean factory"
  - "publicUrl trailing-slash handled by substring check (not stripTrailing) for Java 11+ compat consistency with plan code"
  - "StorageConfig reads R2_* env vars directly via @Value (not app.r2.* YAML keys) — Spring relaxed binding maps env vars directly"
metrics:
  duration: ~8 minutes
  completed: "2026-04-17"
  tasks_completed: 2
  files_modified: 6
---

# Phase 27 Plan 02: Storage Implementations + Config Summary

LocalStorageService and R2StorageService implemented with their unit tests, plus StorageConfig wiring both implementations with a SmartInitializingSingleton fail-fast validator. Spring now resolves a StorageService bean at startup — local dev uses the filesystem, prod (all 5 R2_* env vars present) uses Cloudflare R2 via AWS SDK v2 S3Client.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Implement LocalStorageService + R2StorageService with unit tests | 719a8ce | LocalStorageService.java, R2StorageService.java, LocalStorageServiceTest.java, R2StorageServiceTest.java |
| 2 | Implement StorageConfig (bean wiring + fail-fast validator) with ApplicationContextRunner tests | 84d7f68 | StorageConfig.java, StorageConfigTest.java |

## Files Created

### backend/src/main/java/com/futbold/storage/LocalStorageService.java (NEW)
Filesystem implementation of StorageService. No Spring annotations — constructed manually by StorageConfig's `@Bean storageService` method. Constructor accepts `String uploadDir`. Extracts the exact file I/O logic previously in `PlayerService.uploadPhoto` (lines 107–116): `Files.createDirectories(target.getParent())` + `Files.copy(inputStream, target, StandardCopyOption.REPLACE_EXISTING)`. Returns `/api/files/photos/{filename}`. IOException is wrapped as `ResponseStatusException(500, "Failed to store photo")`.

### backend/src/main/java/com/futbold/storage/R2StorageService.java (NEW)
Cloudflare R2 implementation via AWS SDK v2 S3Client. No Spring annotations — constructed by StorageConfig. Constructor accepts `S3Client s3Client, String bucketName, String publicUrl`. Calls `S3Client.putObject(PutObjectRequest, RequestBody.fromInputStream(inputStream, contentLength))` with `contentLength` always provided (avoids chunked encoding fallback). Returns `{publicUrl}/{filename}` with trailing-slash stripping on publicUrl. S3Exception wrapped as `ResponseStatusException(500, "Failed to store photo in R2")`.

### backend/src/main/java/com/futbold/storage/StorageConfig.java (NEW)
`@Configuration` class that implements `SmartInitializingSingleton` for fail-fast partial-config validation. Five `@Value("${R2_*:}")` fields with blank defaults (absent in local dev → empty string). `afterSingletonsInstantiated()` counts non-blank fields and throws `IllegalStateException("Partial R2 configuration: all five R2_* env vars must be set together or none.")` when 1–4 of 5 vars are set. `@Bean storageService(String uploadDir)` returns `R2StorageService` when all 5 are non-blank, `LocalStorageService` otherwise. Private `buildS3Client()` builds with: `endpointOverride(https://{accountId}.r2.cloudflarestorage.com)`, `Region.US_EAST_1`, `pathStyleAccessEnabled(true)`, `chunkedEncodingEnabled(false)`, `UrlConnectionHttpClient.create()`, `StaticCredentialsProvider` with `AwsBasicCredentials`.

### backend/src/test/java/com/futbold/storage/LocalStorageServiceTest.java (NEW)
3 JUnit 5 tests using `@TempDir`: `store_writesFileAndReturnsApiPath`, `store_createsDirectoryIfMissing`, `store_overwritesExistingFile`. All verify byte content and URL return value.

### backend/src/test/java/com/futbold/storage/R2StorageServiceTest.java (NEW)
3 JUnit 5 tests using `@ExtendWith(MockitoExtension.class)` + `@Mock S3Client`: `store_putsObjectWithCorrectRequestFieldsAndReturnsPublicUrl` (ArgumentCaptor verifies bucket/key/contentType/contentLength), `store_stripsTrailingSlashFromPublicUrl`, `store_s3ExceptionWrappedAsResponseStatusException`.

### backend/src/test/java/com/futbold/storage/StorageConfigTest.java (NEW)
3 `ApplicationContextRunner` tests (no `@SpringBootTest`, no DB): `noR2Vars_wiresLocalStorageService`, `partialR2Vars_failsFastWithIllegalStateException`, `allFiveR2Vars_wiresR2StorageService`. Lightweight — loads only `StorageConfig` into context.

## AWS SDK HTTP Client Class Name Confirmation

**Correct class:** `software.amazon.awssdk.http.urlconnection.UrlConnectionHttpClient`

Confirmed via JAR inspection of `url-connection-client-2.34.0.jar`. The PATTERNS.md used the older name `UrlConnectionClient.create()` — this is incorrect for v2.34.0. The plan's action section correctly identified `UrlConnectionHttpClient.create()`. StorageConfig uses `UrlConnectionHttpClient.create()`.

## Verification Results

```
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0 -- LocalStorageServiceTest
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0 -- R2StorageServiceTest
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0 -- StorageConfigTest
Total: 9 tests, 0 failures, BUILD SUCCESS
```

`mvn -q -DskipTests compile` exits 0 — full backend compiles cleanly.

## TDD Gate Compliance

- Task 1 RED: tests written first (LocalStorageServiceTest, R2StorageServiceTest); compilation failed on missing `LocalStorageService`/`R2StorageService` symbols — confirmed
- Task 1 GREEN: commit 719a8ce — implementations created, 6 tests pass
- Task 2 RED: StorageConfigTest written first; compilation failed on missing `StorageConfig` symbol — confirmed
- Task 2 GREEN: commit 84d7f68 — StorageConfig created, 3 tests pass

## Deviations from Plan

### Auto-fixed Issues

None — plan executed exactly as written.

The one notable discovery: PATTERNS.md contained an incorrect class name `UrlConnectionClient.create()` (older naming). The plan's action section correctly specified `UrlConnectionHttpClient.create()`. JAR inspection confirmed `UrlConnectionHttpClient` is the correct v2.34.0 class. Used `UrlConnectionHttpClient` as specified in the plan's action section.

## Handoff Notes for Plan 03

Plan 03 (PlayerService delegation) can now:

1. Import `com.futbold.storage.StorageService` — interface exists, two implementations exist
2. `StorageService` bean is registered in the Spring context by `StorageConfig` — injectable via `@RequiredArgsConstructor` pattern used by `PlayerService`
3. Replace the 3-line file I/O block in `PlayerService.uploadPhoto` (lines 107–116) with:
   ```java
   try {
       String photoUrl = storageService.store(filename, file.getInputStream(),
           file.getSize(), contentType);
       player.setPhotoUrl(photoUrl);
   } catch (IOException e) {
       throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to read uploaded file");
   }
   ```
4. Remove `@Value("${app.upload.dir:uploads/photos}")` field and unused `Path`/`Files` imports from PlayerService
5. Add `private final StorageService storageService;` field (Lombok `@RequiredArgsConstructor` picks it up)

## Known Stubs

None — this plan creates infrastructure only. No UI-facing stubs introduced.

## Threat Flags

None — no new network endpoints or auth paths. Threat model mitigations confirmed:
- T-27-02-01 (credential disclosure): R2 fields are `private String`; `IllegalStateException` message lists env-var names only, never values
- T-27-02-05 (ObjectCannedACL bypass): No ACL set on PutObjectRequest — R2 uses bucket-level public access per plan design

## Self-Check: PASSED

All files confirmed present:
- FOUND: backend/src/main/java/com/futbold/storage/LocalStorageService.java
- FOUND: backend/src/main/java/com/futbold/storage/R2StorageService.java
- FOUND: backend/src/main/java/com/futbold/storage/StorageConfig.java
- FOUND: backend/src/test/java/com/futbold/storage/LocalStorageServiceTest.java
- FOUND: backend/src/test/java/com/futbold/storage/R2StorageServiceTest.java
- FOUND: backend/src/test/java/com/futbold/storage/StorageConfigTest.java

Task commits confirmed in git log:
- 719a8ce — Task 1: LocalStorageService + R2StorageService + tests
- 84d7f68 — Task 2: StorageConfig + StorageConfigTest
