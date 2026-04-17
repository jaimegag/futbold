---
phase: 27-r2-photo-storage
plan: "01"
subsystem: backend
tags: [storage, aws-sdk, r2, config, interface]
dependency_graph:
  requires: []
  provides:
    - AWS SDK v2 s3 + url-connection-client on backend classpath
    - app.r2.* property bindings (local with blank defaults, prod without defaults)
    - com.futbold.storage.StorageService interface contract
  affects:
    - backend/pom.xml
    - backend/src/main/resources/application.yml
    - backend/src/main/resources/application-prod.yml
    - backend/src/main/java/com/futbold/storage/StorageService.java
tech_stack:
  added:
    - software.amazon.awssdk:s3:2.34.0
    - software.amazon.awssdk:url-connection-client:2.34.0
  patterns:
    - explicit Maven version (no BOM entry for AWS SDK v2)
    - blank-default env var pattern (${VAR:}) for local dev safety
    - no-default env var pattern (${VAR}) for prod fail-fast
    - TDD RED/GREEN for interface contract test
key_files:
  created:
    - backend/src/main/java/com/futbold/storage/StorageService.java
    - backend/src/test/java/com/futbold/storage/StorageServiceContractTest.java
  modified:
    - backend/pom.xml
    - backend/src/main/resources/application.yml
    - backend/src/main/resources/application-prod.yml
decisions:
  - AWS SDK v2 versions declared explicitly per-dependency (not in dependencyManagement) per RESEARCH.md Pitfall 5
  - Five R2_* env vars (including R2_PUBLIC_URL) per D-03/D-05 resolution documented in 27-RESEARCH.md
  - StorageService has no Spring annotations — created by StorageConfig @Bean factory (plan 02)
  - TDD contract test uses reflection to verify interface signature without requiring an implementation
metrics:
  duration: ~15 minutes
  completed: "2026-04-16"
  tasks_completed: 3
  files_modified: 5
---

# Phase 27 Plan 01: SDK + Config + Interface Summary

AWS SDK v2 Maven dependencies added, five R2 env-var bindings wired into both YAML profiles, and the `StorageService` interface established — all three foundations that plans 02 and 03 require.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Add AWS SDK v2 dependencies to pom.xml | 8ea6cdc | backend/pom.xml |
| 2 | Wire R2_* env vars into YAML files | 73b1129 | application.yml, application-prod.yml |
| 3 (RED) | Failing contract test for StorageService | da40da9 | StorageServiceContractTest.java |
| 3 (GREEN) | Create StorageService interface | 67443f7 | StorageService.java |

## Files Modified

### backend/pom.xml
Added two dependencies after existing Testcontainers deps, before closing `</dependencies>`:
- `software.amazon.awssdk:s3:2.34.0` — S3Client for Cloudflare R2 upload
- `software.amazon.awssdk:url-connection-client:2.34.0` — sync HTTP transport (JDK-based, required without Netty)

Explicit versions on each dependency — AWS SDK v2 is not in Spring Boot's BOM.

### backend/src/main/resources/application.yml
Extended existing `app:` section with new `r2:` subkey containing five env-var bindings:
```yaml
app:
  r2:
    account-id: ${R2_ACCOUNT_ID:}
    access-key-id: ${R2_ACCESS_KEY_ID:}
    secret-access-key: ${R2_SECRET_ACCESS_KEY:}
    bucket-name: ${R2_BUCKET_NAME:}
    public-url: ${R2_PUBLIC_URL:}
```
Blank defaults (`:}`) — absent in local dev yields empty string; StorageConfig treats this as "no R2, use local filesystem".

### backend/src/main/resources/application-prod.yml
Extended existing `app:` block under `allowed-origin` with five R2 bindings, no defaults:
```yaml
app:
  r2:
    account-id: ${R2_ACCOUNT_ID}
    access-key-id: ${R2_ACCESS_KEY_ID}
    secret-access-key: ${R2_SECRET_ACCESS_KEY}
    bucket-name: ${R2_BUCKET_NAME}
    public-url: ${R2_PUBLIC_URL}
```
No defaults — Spring will fail at startup if any var is missing in prod (plan 02's fail-fast validator adds a second explicit check).

### backend/src/main/java/com/futbold/storage/StorageService.java (NEW)
Interface in new package `com.futbold.storage`. Single method:
```java
String store(String filename, InputStream inputStream, long contentLength, String contentType);
```
No Spring annotations. Created by `StorageConfig` `@Bean` factory (plan 02). Javadoc documents return value (full public URL), contentLength requirement for R2 chunked-encoding avoidance, and caller responsibility for UUID filename generation.

### backend/src/test/java/com/futbold/storage/StorageServiceContractTest.java (NEW)
TDD RED/GREEN contract test. Uses reflection to verify:
- `StorageService` is an interface
- `store` method has the exact signature `(String, InputStream, long, String) -> String`
- Interface has no annotations

## Verification Results

All plan verification criteria confirmed passing:
1. `mvn -DskipTests compile` exits 0
2. `grep -r "software.amazon.awssdk" backend/pom.xml` returns 2 matches
3. 5 R2_* vars in application.yml (each with blank default)
4. 5 R2_* vars in application-prod.yml (each with no default)
5. `StorageService.java` exists at canonical path

## TDD Gate Compliance

- RED gate: commit `da40da9` — test fails to compile (StorageService not found)
- GREEN gate: commit `67443f7` — interface created, all 3 contract tests pass

## Deviations from Plan

None — plan executed exactly as written.

## Handoff Notes for Plan 02

Plan 02 (StorageConfig + LocalStorageService + R2StorageService) can now:
1. Import `com.futbold.storage.StorageService` — interface exists on classpath
2. Read `app.r2.*` properties via `@Value("${app.r2.account-id:}")` or the R2_* env var names directly
3. Use `software.amazon.awssdk.services.s3.S3Client` and `software.amazon.awssdk.http.urlconnection.UrlConnectionClient` — JARs on classpath
4. Wire `StorageService` into `PlayerService` — the `@RequiredArgsConstructor` pattern will pick it up once field is added

Key reminder from RESEARCH.md: `@ConditionalOnExpression` vs factory `@Bean` for bean wiring — plan 02 uses the factory `@Bean` pattern (single method, no `@ConditionalOnExpression`) to avoid Pitfall 3 (raw env var binding ambiguity).

## Known Stubs

None — this plan creates infrastructure only (dependency, config, interface). No UI-facing stubs introduced.

## Threat Flags

None — this plan only adds build dependencies, binds env vars via existing Spring `${VAR}` pattern, and creates a pure interface. No new network endpoints, auth paths, or trust-boundary crossings introduced. Threat model T-27-01-01 (secrets in YAML) mitigated: all R2 values are `${ENV_VAR}` references with no committed secrets.

## Self-Check: PASSED

All files confirmed present on disk. All task commits confirmed in git log:
- 8ea6cdc — Task 1: pom.xml AWS SDK deps
- 73b1129 — Task 2: YAML R2 property bindings
- da40da9 — Task 3 RED: failing contract test
- 67443f7 — Task 3 GREEN: StorageService interface
