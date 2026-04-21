---
phase: 27-r2-photo-storage
plan: "03"
subsystem: backend/storage
tags: [refactor, storage, photo-upload, spring-boot]
dependency_graph:
  requires:
    - 27-01 (StorageService interface)
    - 27-02 (LocalStorageService, R2StorageService, StorageConfig)
  provides:
    - PlayerService.uploadPhoto delegating to StorageService bean
  affects:
    - backend/player (PlayerService wiring changed)
tech_stack:
  added: []
  patterns:
    - StorageService injection via @RequiredArgsConstructor
    - Credential-driven storage backend selection (no profile switch)
key_files:
  modified:
    - backend/src/main/java/com/futbold/player/PlayerService.java
decisions:
  - "storageService.store call wraps only file.getInputStream() in try/catch — IOException from InputStream read is distinguished from storage failures (which R2StorageService/LocalStorageService wrap internally as ResponseStatusException)"
  - "player.setPhotoUrl receives the exact URL returned by storageService.store — no local string prefix applied in PlayerService"
metrics:
  duration: "~5 minutes"
  completed: "2026-04-16"
  tasks_completed: 1
  tasks_total: 1
  files_modified: 1
  files_created: 0
---

# Phase 27 Plan 03: PlayerService Storage Delegation Summary

PlayerService.uploadPhoto refactored to delegate all byte-writing to the injected StorageService bean — removing all direct filesystem I/O (Files.copy, Paths.get, StandardCopyOption) and replacing them with a single storageService.store(...) call that returns the persisted URL.

## What Was Done

Single task executed: refactored `backend/src/main/java/com/futbold/player/PlayerService.java`.

### Exact diff applied

**Imports — removed:**
```java
import org.springframework.beans.factory.annotation.Value;
import java.nio.file.*;
```

**Imports — added:**
```java
import com.futbold.storage.StorageService;
```

**Fields — removed:**
```java
@Value("${app.upload.dir:uploads/photos}")
private String uploadDir;
```

**Fields — added:**
```java
private final StorageService storageService;
```
(Picked up automatically by the existing `@RequiredArgsConstructor` — generates a 2-arg constructor `(PlayerRepository, StorageService)`.)

**uploadPhoto body — replaced (try/catch + setPhotoUrl):**

Before:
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

After:
```java
try {
    String photoUrl = storageService.store(filename, file.getInputStream(),
        file.getSize(), contentType);
    player.setPhotoUrl(photoUrl);
} catch (IOException e) {
    throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to read uploaded file");
}
```

**Unchanged:** content-type validation, 5MB size limit, UUID filename generation, all other methods (findById, findAll, create, update, deactivate, reactivate, delete, findOrThrow, parsePositions, toResponse).

## Test Suite Results

```
Tests run: 25, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

Breakdown:
- `PlayerViewInterceptorTest`: 4 tests — PASS
- `R2StorageServiceTest`: 3 tests — PASS (from plan 02)
- `LocalStorageServiceTest`: 3 tests — PASS (from plan 02)
- `StorageConfigTest`: 3 tests — PASS (from plan 02, includes the partial-config error case)
- `StorageServiceContractTest`: 3 tests — PASS (from plan 02)
- `CsvParserTest`: 9 tests — PASS

The WARN log about "Partial R2 configuration" during test run is expected and intentional — it is exercised by `StorageConfigTest.partialR2Config_throwsIllegalState()`.

No existing player tests exist as integration tests in the unit-test suite (PlayerController integration tests would require Testcontainers/Docker); the refactor compiles cleanly and the Spring context wires correctly in tests via `@MockBean` / local profile.

## UAT Handoff Notes (PHOTO-01 end-to-end verification)

To verify R2 storage works in production after deploying this phase:

1. **Set 5 R2 env vars on Railway** (if not already done from plan 02):
   - `R2_ACCOUNT_ID` — Cloudflare account ID
   - `R2_ACCESS_KEY_ID` — R2 API token Access Key ID
   - `R2_SECRET_ACCESS_KEY` — R2 API token Secret
   - `R2_BUCKET` — bucket name (e.g. `futbold-photos`)
   - `R2_PUBLIC_URL` — public bucket URL (e.g. `https://pub-xxx.r2.dev`)

2. **Redeploy** the backend service on Railway.

3. **Upload a photo** via the player management UI (Edit player → upload photo).

4. **Verify** the photo loads from the R2 public URL (browser DevTools → Network tab → confirm image request goes to `{R2_PUBLIC_URL}/{uuid}.jpg`, not `/api/files/photos/...`).

5. **Restart the Railway service** and verify the photo still loads (confirms R2 persistence, not ephemeral local storage).

## No Regressions

- All 25 backend tests pass after refactor
- No other methods in PlayerService were modified
- Spring wiring is unchanged except the additional `StorageService` dependency in the constructor (provided by `StorageConfig` `@Bean` from plan 02)
- Local dev behavior is identical to pre-refactor: `LocalStorageService` writes to `uploads/photos/` and returns `/api/files/photos/{filename}` — same URL the old code hardcoded

## Deviations from Plan

None — plan executed exactly as written.

## Threat Flags

None — no new network endpoints, auth paths, file access patterns, or schema changes introduced. All security mitigations (UUID filename, content-type check, 5MB limit, IOException wrapping) preserved verbatim.
