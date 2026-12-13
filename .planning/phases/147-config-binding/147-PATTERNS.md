# Phase 147: Config Binding - Pattern Map

**Mapped:** 2026-12-13
**Files analyzed:** 14
**Analogs found:** 4 / 14 (no `@ConfigurationProperties` exists yet; new records follow RESEARCH.md skeletons, which were proven green in a spike)

All paths under `/Users/jaime/workspace/futbold/backend/`. All analog files are git-tracked.

## File Classification

| File | Role | Data Flow | Analog | Match |
|------|------|-----------|--------|-------|
| `src/main/java/com/futbold/storage/R2Properties.java` (new) | config record | binding | RESEARCH.md "Q4"/"R2Properties" skeleton | none in repo |
| `src/main/java/com/futbold/storage/UploadProperties.java` (new, `@DefaultValue("uploads/photos")`) | config record | binding | RESEARCH.md Q5 | none |
| `src/main/java/com/futbold/config/ManagerProperties.java`, `ViewerProperties.java`, `CorsProperties.java` (new, one per prefix) | config record | binding | RESEARCH.md Q2/Q4 | none |
| `src/main/java/com/futbold/config/RequiredProperty.java` (new, package-private helper) | utility | transform | RESEARCH.md Q2 helper | none |
| `src/main/java/com/futbold/storage/StorageConfig.java` (modify) | config | request-response | itself | exact |
| `src/main/java/com/futbold/config/WebConfig.java` (modify) | config | request-response | itself | exact |
| `src/main/java/com/futbold/config/SecurityConfig.java` (modify) | config | request-response | itself | exact |
| `src/test/java/com/futbold/storage/StorageConfigTest.java` (modify) | test | runner | itself | exact |
| `src/test/java/com/futbold/config/SecurityPropertiesTest.java` (new; dir does not exist) | test | runner | `StorageConfigTest` style | role-match |
| `src/main/resources/application.yml`, `application-prod.yml` (delete `app.team.*`, prod `app.r2` block) | config | n/a | n/a | n/a |
| `README.md` in `backend/` (delete lines 28-29) | doc | n/a | n/a | n/a |

## Pattern Assignments

### New records: copy the RESEARCH.md skeletons
Use `RequiredProperty.of(key, value)` (RESEARCH.md lines 103-116), compact constructors, `@EnableConfigurationProperties` on consumers (not `@ConfigurationPropertiesScan`). `@Bean @ConfigurationProperties` on a record binds nothing: do not use it. R2 compact constructor keeps the exact existing message (below).

### `StorageConfig.java` (modify)
Current shape to remove (`storage/StorageConfig.java` lines 3-5, 25-57): `SmartInitializingSingleton`, five `@Value("${R2_*:}")` fields, and the `@Value("${app.upload.dir:uploads/photos}")` bean-method parameter. Move the partial check, with this exact message, into `R2Properties`' compact constructor (blank counts as absent):
```java
if (present > 0 && present < 5) {
    throw new IllegalStateException(
        "Partial R2 configuration: all five R2_* env vars must be set together or none.");
}
```
Keep `buildS3Client` body (lines 66-79) but take an `R2Properties r2` parameter. Target shape: RESEARCH.md lines 156-169.

### `WebConfig.java` (modify)
Remove the `@Value uploadDir` and `@Autowired playerViewInterceptor` fields (lines 13-18). Use a constructor taking `(PlayerViewInterceptor, UploadProperties)` and `@EnableConfigurationProperties(UploadProperties.class)`, which is required because `WebConfig` is inside the `@WebMvcTest` slice of `ViewerAuthorizationTest`. Resource location becomes `"file:" + upload.dir() + "/"` (line 23).

### `SecurityConfig.java` (modify)
Current `@Value` fields at lines 31-44. Replace with constructor-injected `ManagerProperties managerProps`, `ViewerProperties viewerProps`, `CorsProperties corsProps` (those names avoid the `cors` lambda parameter at line 48 and the local `manager`). Add `@EnableConfigurationProperties({...})` next to `@Profile("!it")` (line 28). Use sites to rewrite:
- line 51: `Arrays.asList(allowedOriginRaw.split(","))` becomes `corsProps.allowedOrigin()`
- lines 102-103: manager username/password via `managerProps`
- lines 109-113: viewer registration guard becomes `viewerProps.isEnabled()` (both non-blank), same semantics (D-02).
Remove now-unused imports (`Value`, possibly `Arrays`).

### `StorageConfigTest.java` (modify)
Keep the existing `ApplicationContextRunner` (`.withUserConfiguration(StorageConfig.class)`, lines 10-12), the three test names, and the `assertThat(ctx).hasSingleBean(...)`/`isInstanceOf` style. Changes:
- inputs `R2_ACCOUNT_ID=...` become `app.r2.account-id=...`, `app.r2.access-key-id`, `app.r2.secret-access-key`, `app.r2.bucket-name`, `app.r2.public-url`
- partial case: replace `.getFailure().hasMessageContaining("Partial R2 configuration")` with `.getFailure().hasRootCauseMessage("Partial R2 configuration: all five R2_* env vars must be set together or none.")`

### `SecurityPropertiesTest.java` (new)
Same runner style as above. Use the skeleton at RESEARCH.md lines 187-203: a nested `@Configuration @EnableConfigurationProperties({...}) static class Cfg`, tests `unresolvedPlaceholderIsRejected`, `emptyAllowedOriginIsRejected`, `goodValuesBind`; assert via `hasFailed().getFailure().rootCause().hasMessageContaining("manager.username")`. Red-check by removing the `value.contains("${")` clause, confirm red, restore.

### YAML and docs
Delete `app.team.*` (`application.yml:40-41`), the prod `app.r2` block (D-03, must land in the same plan as the R2 binding), and `README.md:28-29`. Re-grep `app\.team\|APP_TEAM` at execution.

## Shared Patterns
- Failure mode: compact-constructor `IllegalStateException` naming the key (never the value), which surfaces as the root cause of `ConfigurationPropertiesBindException`.
- Verify with `cd backend && ./mvnw -B test` and `./mvnw -B verify` (Docker); no frontend gate.

## No Analog Found
All five new records plus the helper: no `@ConfigurationProperties` in the repo; use RESEARCH.md skeletons.

## Metadata
**Analog search scope:** `backend/src/main`, `backend/src/test`
**Files read:** StorageConfig, WebConfig, SecurityConfig (relevant ranges), StorageConfigTest, RESEARCH.md
**Date:** 2026-12-13
