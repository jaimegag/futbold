# Phase 147: Config Binding - Research

**Researched:** 2026-12-13
**Domain:** Spring Boot 3.5.16 `@ConfigurationProperties` record binding (backend config hygiene)
**Confidence:** HIGH (every behavioural claim below was observed by running code on this repo's classpath, not recalled)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Required values fail startup when missing. The records for `manager.username`, `manager.password` and `app.allowed-origin` reject a value that is blank or still holds an unresolved `${...}`. Startup fails with a message naming the offending key. Either `@Validated` + jakarta constraints or a compact-constructor check is fine (discretion). `@NotBlank` alone does not catch the literal-placeholder case. The fix includes a regression test that binds an unresolved placeholder and asserts startup fails; red-check it against a record without the check. The researcher confirms the binder's literal-placeholder behavior on Spring Boot 3.5.16 before planning relies on it.
- **D-02:** Viewer stays optional, unchanged semantics. Both `viewer.username` and `viewer.password` non-blank means a VIEWER user is registered; otherwise none (D-06 / T-50-05 in `SecurityConfig`). A half-set viewer is not turned into a failure in this phase.
- **D-03:** Delete the `app.r2` block from `application-prod.yml`. `application.yml` already maps all five keys to `${R2_*:}` with empty defaults. Prod keeps its no-default `manager.*` and `app.allowed-origin` lines.
- **D-04:** One record per concern, next to its consumer. `R2Properties` (`app.r2`) in `com.futbold.storage`. `UploadProperties` (`app.upload`, `dir`) shared by `WebConfig` and `StorageConfig`. Security config in `com.futbold.config`: a `@ConfigurationProperties` record binds one prefix, so the top-level `manager` and `viewer` prefixes and `app.allowed-origin` need two or three small records. How they are split within `config/` is planner discretion. Key names must not change.
- **D-05:** `app.allowed-origin` binds as `List<String>`. The yml values and the `ALLOWED_ORIGIN` secret stay byte-identical. An empty list, or an element holding an unresolved placeholder, fails startup per D-01.
- **D-06:** The all-five-or-none check moves into `R2Properties`' compact constructor. Same `IllegalStateException`, exact message `Partial R2 configuration: all five R2_* env vars must be set together or none.` Blank counts as absent. The record exposes `isActive()` (all five non-blank). `StorageConfig` drops `SmartInitializingSingleton` and its five `@Value` fields. `StorageConfigTest` keeps its three cases, switches inputs from `R2_ACCOUNT_ID=…` to `app.r2.account-id=…` and siblings, enables the records on the `ApplicationContextRunner`, and the partial case asserts the root cause's message (`getRootCause()` / `hasRootCauseMessage`).
- **D-07:** One-time key audit, no new guard. The VERIFICATION report lists every key in `application.yml`, `application-prod.yml`, `application-local.yml` with its reader. Spring Boot counts as the reader for `spring.*` and `server.*`. No test or script is added.
- **D-08:** No `@Value` remains in any configuration class, including `StorageConfig`'s `@Value` bean-method parameter. `WebConfig` gets `PlayerViewInterceptor` and `UploadProperties` through its constructor; the `@Autowired` field goes.
- **D-09:** `app.team.*` deletion covers live docs only: delete the two `app.team` lines from `application.yml` and the `APP_TEAM_NAME` / `APP_TEAM_LOGO_URL` rows at `backend/README.md:28-29` (they also document a non-existent `/api/team` endpoint). Re-grep at execution. Historical records stay as written.
- **D-10:** The deploy-time check stays human (UAT): after the next Cloud Run deploy, manager login works and a roster photo upload lands in R2.

### Claude's Discretion
- D-01's check: jakarta `@Validated` + custom placeholder check, or a compact constructor.
- `UploadProperties`' package, and whether `app.upload.dir` also carries a record-level default of `uploads/photos`.
- `@EnableConfigurationProperties({...})` on consuming config classes vs `@ConfigurationPropertiesScan` on `FutboldApplication`.
- Whether an unresolved placeholder in an optional `viewer.*` field also fails.
- Whether to add `spring-boot-configuration-processor` (leaning no).
- `SecurityConfig` / `TestSecurityConfig` profiles (`!it` / `it`) stay as they are; records must not break IT context startup.

### Deferred Ideas (OUT OF SCOPE)
- Making a half-set viewer fail startup (behavior change, not hygiene).
- Do NOT move the backend-hygiene todo to `completed/` at this phase's close (parts 3-4 belong to Phase 148).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CONF-04 | R2 storage config bound through an `app.r2` record; env names unchanged; all-five-or-none keeps exact message; `StorageConfigTest` binds through the record | Probe G1-G3 + spike `StorageConfigTest` green with `hasRootCauseMessage`; prod no-R2 probe (D-03) |
| CONF-05 | Manager/viewer credentials + allowed origin bound through properties record(s) consumed by `SecurityConfig`; `ViewerAuthorizationTest` keys unchanged; manager login works on Cloud Run | Probes A-E, spike `ViewerAuthorizationTest` 19/19 green unchanged; Cloud Run login is human UAT (D-10) |
| CONF-06 | `app.upload.dir` bound through one record used by `WebConfig` and `StorageConfig`; constructor injection; no `@Value` in any config class | Probe F1-F4, spike `WebConfig` constructor shape green in `@WebMvcTest` + all 11 ITs |
| CONF-07 | Every key in `application.yml` / `application-prod.yml` has a reader; `app.team.*` deleted with doc mentions | Key audit table below; grep result below |
</phase_requirements>

## Summary

The refactor is small and the design in CONTEXT.md holds, with **one correction**: D-04's suggestion that one credentials record "may serve both manager and viewer through `@Bean @ConfigurationProperties(prefix = …)` methods" does **not work for records**. The context starts, no error, and every field is silently `null` (probe H1). That would boot Cloud Run with null credentials. Use separate records per prefix (`ManagerProperties`, `ViewerProperties`, plus one for `app.allowed-origin`).

D-01's premise is confirmed: with a real strict `PropertySourcesPlaceholderConfigurer`, `@Value("${manager.username}")` fails with `PlaceholderResolutionException` when the yml holds `${MANAGER_USERNAME}`, while a bound record receives the literal text `${MANAGER_USERNAME}` (probes A1/A3 vs A2/A4). A compact-constructor check (one shared helper) closes it, names the key, and the failure reaches tests with the compact constructor's `IllegalStateException` as the root cause.

I validated the whole design on a throwaway copy of `backend/` (under the scratchpad; nothing in the repo changed): `./mvnw -B -o verify` ran 208 unit tests (205 baseline + 3 new) and all 129 IT tests green, including `ViewerAuthorizationTest` (19/19, `@TestPropertySource` keys unchanged), the rewritten `StorageConfigTest`, and a red-check of the new regression test.

**Primary recommendation:** Use `@EnableConfigurationProperties` on the consuming `@Configuration` classes (not `@ConfigurationPropertiesScan`), plain records with compact-constructor checks, separate records per prefix, `@DefaultValue("uploads/photos")` on `UploadProperties.dir`, and delete prod's `app.r2` block.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Config binding / startup validation | API / Backend (Spring context) | — | Pure backend startup concern; no frontend or DB involvement |
| Photo storage selection (R2 vs local) | API / Backend | Database / Storage (R2 bucket) | `StorageConfig` picks the `StorageService` impl from `R2Properties` |
| CORS allowed origins | API / Backend | — | `SecurityConfig` CORS source |
| Manager/viewer credentials | API / Backend | — | In-memory `UserDetailsService` |

## Standard Stack

No new dependencies. `spring-boot-starter-validation` (pom ~line 80) stays but is **not needed** by the recommended compact-constructor approach. `spring-boot-configuration-processor`: do not add (not needed; no IDE metadata requirement for 4 small records). Package Legitimacy Audit: not applicable (no external packages installed).

| Item | Version | Source |
|------|---------|--------|
| Spring Boot parent | 3.5.16 | [VERIFIED: ~/.m2 contains `org/springframework/boot/spring-boot/3.5.16`; `backend/pom.xml` parent; all probes ran on this classpath] |
| Hibernate Validator (transitive, only if `@Validated` chosen) | 8.0.3.Final | [VERIFIED: probe log `HV000001: Hibernate Validator 8.0.3.Final`] |

## Observed Binder Behaviour (answers to key questions 1-5)

All rows were produced by running `ApplicationContextRunner` probes on the backend's real test classpath (probe sources lived only in the session scratchpad, now deleted).

### Q1. Unresolved placeholder (D-01) [VERIFIED: probe run, Spring Boot 3.5.16]

| Case | Observed |
|------|----------|
| Plain record, `manager.username=${MANAGER_USERNAME}` | **binds literally**: `Plain[username=${MANAGER_USERNAME}, password=${MANAGER_PASSWORD}]` |
| Plain record, prod-shaped yml (`username: ${MANAGER_USERNAME}`) loaded through `ConfigDataApplicationContextInitializer` | same literal binding |
| Plain record, keys totally absent | context starts, fields `null` (no exception) |
| `@Value("${manager.username}")` + real `PropertyPlaceholderAutoConfiguration` | **fails**: `BeanCreationException: ... Injection of autowired dependencies failed` caused by `PlaceholderResolutionException: Could not resolve placeholder 'MANAGER_USERNAME' in value "${MANAGER_USERNAME}" <-- "${manager.username}"` |
| `@Value` in a *bare* `ApplicationContextRunner` (no `PropertyPlaceholderAutoConfiguration`) | **starts** (lenient default embedded resolver) |

Consequence for the regression test: bind the record through `ApplicationContextRunner` (as above). Do not try to prove the old behaviour with a bare-runner `@Value`; it is lenient there and gives a misleading green.

### Q2. Failure shapes [VERIFIED: probe run]

Compact-constructor throw, e.g. `manager.username=${MANAGER_USERNAME}`:
```
ConfigurationPropertiesBindException: Error creating bean with name 'manager-p.Probe$Checked': Could not bind properties to ...
 -> org.springframework.boot.context.properties.bind.BindException: Failed to bind properties under 'manager' to ...
 -> org.springframework.beans.BeanInstantiationException: Failed to instantiate [...]: Constructor threw exception
 -> java.lang.IllegalStateException: Required property 'manager.username' is missing, blank or an unresolved placeholder   (ROOT CAUSE)
```
- The compact constructor's exception is always the **root cause**. `hasRootCauseMessage("Partial R2 configuration: all five R2_* env vars must be set together or none.")` passed in the spike `StorageConfigTest` (exact-string match).
- AssertJ: `assertThat(ctx).hasFailed().getFailure().rootCause().hasMessageContaining("manager.username")` works [VERIFIED: spike SecurityPropertiesTest green, then red when the check was removed].
- Jakarta alternative (`@Validated` + `@NotBlank` + `@Pattern(regexp="^(?!.*\\$\\{).*$")`): fails with root cause `BindValidationException: Binding validation errors on manager | Field error in object 'manager' on field 'username': rejected value [${MANAGER_USERNAME}]; codes [Pattern.manager.username,...`. It works, but needs two annotations per field, a regex, and `List<@NotBlank String>` element constraints for the origin list, and the message is Spring's default, not a custom one naming the env var. **Recommendation: compact constructor** (one rule for null / blank / `${`, custom message, same mechanism as D-06's R2 check).

Recommended shared helper (spike-verified):
```java
// com.futbold.config, package-private
final class RequiredProperty {
    private RequiredProperty() {}
    static String of(String key, String value) {
        if (value == null || value.isBlank() || value.contains("${")) {
            throw new IllegalStateException("Required property '" + key
                + "' is missing, blank or an unresolved ${...} placeholder");
        }
        return value;
    }
}
```
Red-check performed: removing `|| value.contains("${")` turned `SecurityPropertiesTest.unresolvedPlaceholderIsRejected` red (`Expecting: ...` assertion failure); restoring it turned it green.

### Q3. `List<String>` for `app.allowed-origin` [VERIFIED: probe run]

| Input | Result |
|-------|--------|
| `http://localhost:5173,http://localhost` | `[http://localhost:5173, http://localhost]` |
| ` http://a , http://b ` | `[http://a, http://b]` (trimmed) |
| empty value (`app.allowed-origin=`) | `[]` (empty list, no exception) |
| key absent | `null` |
| `${ALLOWED_ORIGIN}` unresolved | `[${ALLOWED_ORIGIN}]` (literal one-element list) |
| `http://a,` (trailing comma) | `[http://a, ]` (second element is the empty string) |
| other `app.*` keys present (`app.upload.dir`, `app.r2.account-id`) | ignored; record bound to prefix `app` with only `allowedOrigin` binds fine |

So the record must reject **null, empty list, and any element that is blank or contains `${`**; the trailing-comma case is caught by the per-element blank check (a deliberate tightening; prior `split(",")` would have passed `""` to CORS silently, which is a harmless edge, not a regression).

### Q4. Record layout for `manager` / `viewer` / `app.allowed-origin` [VERIFIED: probe run + full spike]

- **`@Bean @ConfigurationProperties("manager") Cred manager()` on a record DOES NOT BIND** (probe H1: both beans start with `username=null, password=null`, no error). Do not use it. This overrides the "one credentials record via @Bean methods" option in D-04 (D-04 said it was up to the planner, so no locked decision is reopened).
- Use one record per prefix:
  - `ManagerProperties` (`@ConfigurationProperties("manager")`): compact constructor calls `RequiredProperty.of` for both fields.
  - `ViewerProperties` (`@ConfigurationProperties("viewer")`): no checks, plus `isEnabled()` = both non-blank. With no `viewer.*` keys at all the bean still exists with null fields (probe D1); half-set binds as-is (D2); empty strings bind (D3). Unchanged D-02 semantics.
  - `CorsProperties` (`@ConfigurationProperties("app")`, component `List<String> allowedOrigin`): compact constructor checks null / empty / each element. Binding prefix `app` with a single component is fine (E7).
- Watch for naming shadows when injecting into `SecurityConfig`: a field named `cors` collides with the lambda parameter `cors ->` in `http.cors(cors -> ...)`, and a field named `manager` collides with the local `var manager = User.builder()...`. Name the fields `managerProps` / `viewerProps` / `corsProps` (hit as compile errors in the spike).

### Q5. `@EnableConfigurationProperties` vs `@ConfigurationPropertiesScan` [VERIFIED: spike]

Use `@EnableConfigurationProperties({...})` on the consumers:
- `StorageConfig`: `@EnableConfigurationProperties({R2Properties.class, UploadProperties.class})`. `StorageConfigTest`'s runner (`withUserConfiguration(StorageConfig.class)`) then needs **no extra wiring**.
- `WebConfig`: `@EnableConfigurationProperties(UploadProperties.class)`. **Required**, not optional: `ViewerAuthorizationTest` is a `@WebMvcTest` slice and `WebConfig` (a `WebMvcConfigurer`) is in that slice, so it needs `UploadProperties` without `StorageConfig` present. Two configs enabling the same record is fine (probe F3: one bean, no duplicate error).
- `SecurityConfig` (`@Profile("!it")`): `@EnableConfigurationProperties({ManagerProperties.class, ViewerProperties.class, CorsProperties.class})`. Under the `it` profile `SecurityConfig` is absent, so the manager/viewer/cors records are never created and IT context startup is unaffected. `ViewerAuthorizationTest` imports `SecurityConfig`, so the records come with it and its five `@TestPropertySource` keys work unchanged (19/19 green).
- `@ConfigurationPropertiesScan` on `FutboldApplication` would register every record in every slice and under `it`, defeating the profile gating and forcing each `@WebMvcTest`/runner test to satisfy all records. Rejected.

`UploadProperties`: `record UploadProperties(@DefaultValue("uploads/photos") String dir)` [VERIFIED: probe F1 `Upload[dir=uploads/photos]` with no property; F2 override works]. The default is what lets the yml-less `StorageConfigTest` runner build `LocalStorageService`. Caveat (F4): `app.upload.dir=` (explicitly empty) yields `""`, not the default; no current yml does this, so no handling needed.

`R2Properties`: five `String` components, compact constructor with the exact D-06 message, `isActive()` = `accountId` non-blank (all-or-none is already enforced, so one non-blank implies five; or spell out all five, planner's taste). Absent properties give null (G1); empty-default style (`account-id=`, ...) gives `""` and counts as absent (G3); partial throws the exact message as root cause (G2).

## Code Examples (all from the green spike)

```java
// StorageConfig after the change
@Configuration
@EnableConfigurationProperties({R2Properties.class, UploadProperties.class})
public class StorageConfig {
    @Bean
    public StorageService storageService(R2Properties r2, UploadProperties upload) {
        if (r2.isActive()) {
            return new R2StorageService(buildS3Client(r2), r2.bucketName(), r2.publicUrl());
        }
        return new LocalStorageService(upload.dir());
    }
    // buildS3Client(R2Properties r2) uses r2.accessKeyId(), r2.secretAccessKey(), r2.accountId()
}

// WebConfig after the change
@Configuration
@EnableConfigurationProperties(UploadProperties.class)
public class WebConfig implements WebMvcConfigurer {
    private final PlayerViewInterceptor playerViewInterceptor;
    private final UploadProperties upload;
    public WebConfig(PlayerViewInterceptor playerViewInterceptor, UploadProperties upload) { ... }
    // addResourceLocations("file:" + upload.dir() + "/")
}

// StorageConfigTest inputs (all five): "app.r2.account-id=test-account", "app.r2.access-key-id=...",
// "app.r2.secret-access-key=...", "app.r2.bucket-name=...", "app.r2.public-url=https://pub-xyz.r2.dev"
// partial case: .run(ctx -> assertThat(ctx).hasFailed().getFailure()
//     .hasRootCauseMessage("Partial R2 configuration: all five R2_* env vars must be set together or none."))
```

D-01 regression test (new file, e.g. `backend/src/test/java/com/futbold/config/SecurityPropertiesTest.java`; one small runner test, not a guard suite):
```java
@Configuration
@EnableConfigurationProperties({ManagerProperties.class, ViewerProperties.class, CorsProperties.class})
static class Cfg {}
private final ApplicationContextRunner runner = new ApplicationContextRunner().withUserConfiguration(Cfg.class);

@Test void unresolvedPlaceholderIsRejected() {
    runner.withPropertyValues("manager.username=${MANAGER_USERNAME}", "manager.password=p",
            "app.allowed-origin=http://a")
        .run(ctx -> assertThat(ctx).hasFailed().getFailure()
            .hasRootCauseInstanceOf(IllegalStateException.class)
            .rootCause().hasMessageContaining("manager.username"));
}
// plus: emptyAllowedOriginIsRejected (rootCause mentions app.allowed-origin) and goodValuesBind
// (allowedOrigin containsExactly("http://a","http://b"); ViewerProperties.isEnabled() false)
```

### D-03 proven end to end [VERIFIED: throwaway test loading the real `application.yml` + `application-prod.yml` with profile `prod`]
- Prod yml **without** its `app.r2` block, manager/origin set, no R2 vars: context starts, `StorageService` = `LocalStorageService`.
- Prod yml **with** its `app.r2` block kept, same inputs: startup fails with `URISyntaxException: Illegal character in authority at index 9: https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`. That is exactly the "junk R2" failure D-03 prevents.
- Prod with nothing set: fails with `Required property 'app.allowed-origin' is missing, blank or an unresolved ${...} placeholder` (fail-loud preserved).

### Env var mapping note [VERIFIED: file reads]
Today `StorageConfig` reads `@Value("${R2_ACCOUNT_ID:}")`, i.e. the env var directly; prod's `app.r2.*` yml block and base `app.r2.*` were read by nothing (the dead keys CONF-07 targets). After the change `application.yml` `app.r2.account-id: ${R2_ACCOUNT_ID:}` is the live path, so env var names and `--set-secrets` lists in `.github/workflows/ci-cloudrun.yml:256` and `scripts/deploy-cloudrun.sh:144` (which list `R2_*`, `ALLOWED_ORIGIN`, `MANAGER_*`, `VIEWER_*`) need no change.

## Key Audit for D-07 (Q6) [VERIFIED: files read this session]

| File | Key | Reader after phase |
|------|-----|--------------------|
| application.yml | `spring.profiles.active` | Spring Boot |
| application.yml | `spring.jackson.serialization.write-dates-as-timestamps` | Spring Boot (Jackson autoconfig) |
| application.yml | `spring.jpa.hibernate.ddl-auto`, `show-sql`, `open-in-view` | Spring Boot (JPA autoconfig) |
| application.yml | `spring.flyway.enabled`, `locations`, `baseline-on-migrate` | Spring Boot (Flyway autoconfig) |
| application.yml | `spring.servlet.multipart.max-file-size`, `max-request-size` | Spring Boot (multipart autoconfig) |
| application.yml | `spring.datasource.hikari.*` (7 keys) | Spring Boot (Hikari binding) |
| application.yml | `server.port`, `server.servlet.session.timeout` | Spring Boot |
| application.yml | `app.upload.dir` | `UploadProperties` (new) |
| application.yml | `app.team.name`, `app.team.logo-url` | **none today; DELETE** |
| application.yml | `app.r2.account-id` / `access-key-id` / `secret-access-key` / `bucket-name` / `public-url` | `R2Properties` (new; currently unread, `StorageConfig` read the bare `R2_*` env names) |
| application.yml | `manager.username`, `manager.password` | `ManagerProperties` |
| application.yml | `viewer.username`, `viewer.password` | `ViewerProperties` |
| application-prod.yml | `server.forward-headers-strategy`, `server.servlet.session.cookie.same-site`, `.secure` | Spring Boot |
| application-prod.yml | `spring.datasource.url` | Spring Boot |
| application-prod.yml | `app.allowed-origin` | `CorsProperties` |
| application-prod.yml | `app.r2.*` (5 keys) | **DELETE (D-03)** |
| application-prod.yml | `manager.username`, `manager.password` | `ManagerProperties` |
| application-local.yml | `spring.datasource.url` / `username` / `password` | Spring Boot |
| application-local.yml | `app.allowed-origin` | `CorsProperties` |
| application-local.yml | `viewer.username`, `viewer.password` | `ViewerProperties` |

Test resources: `src/test/resources/application.properties` = `spring.profiles.active=local,it`; `application-it.properties` is comments only (no keys). Under `it`, `application.yml` still supplies `manager.*` defaults (`admin`/`admin`) and `local` supplies `app.allowed-origin`, but `SecurityConfig` and its records are absent. Only `app.upload.dir` / `app.r2.*` are consumed (by `StorageConfig`, `WebConfig`) in ITs; both have defaults/empty values.

### `app.team` re-grep (Q6) [VERIFIED: grep, whole repo excluding node_modules/.git/target/milestones]
Live hits: `backend/src/main/resources/application.yml:40-41` (the two keys) and `backend/README.md:28-29` (the `APP_TEAM_NAME` / `APP_TEAM_LOGO_URL` rows, both citing a non-existent `/api/team`). Nothing in `frontend/`, `docs/`, `scripts/`, `.github/`. Other hits are `.planning/` records (ROADMAP, PROJECT.md:88, REQUIREMENTS, the pending todo, this phase's CONTEXT): planning records, not live docs. The README table is the only prose to edit; the R2 fallback paragraph (README line 36) names `app.upload.dir` and stays accurate. Re-run the grep at execution.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Comma-split of allowed origins | `split(",")` + trimming | `List<String>` record component | Binder splits and trims (probe E1/E2) |
| R2 partial check at `afterSingletonsInstantiated` | `SmartInitializingSingleton` | compact constructor | Fails during binding, before any bean uses the record |
| Required-value check | jakarta `@Pattern` regexes | one `RequiredProperty.of` helper | Covers null, blank and `${`, custom message |

## Common Pitfalls

1. **`@Bean @ConfigurationProperties(prefix)` on a record silently binds nothing** (probe H1). Use class-level `@ConfigurationProperties` records enabled via `@EnableConfigurationProperties`.
2. **`@NotBlank` passes a literal `${MANAGER_USERNAME}`** (non-blank text). The `${` check is the point of D-01.
3. **`WebConfig` is inside `@WebMvcTest` slices.** It must enable `UploadProperties` itself or `ViewerAuthorizationTest` fails to start.
4. **Partial-R2 assertion must use the root cause.** The top-level exception is `ConfigurationPropertiesBindException`; `hasMessageContaining("Partial R2 configuration")` on the top-level no longer matches in the way the old test relied on.
5. **Prod yml `${R2_*}` without defaults turns "unset" into five non-blank literals** once R2 is bound, so `isActive()` would be true with junk. Hence D-03 must land in the same plan as the R2 binding (not before/after as a separate step that could ship alone).
6. **Field-name shadowing in `SecurityConfig`** (`cors` lambda parameter, `manager` local). Use `managerProps` etc.
7. **Absent `viewer.*` keys give a record with nulls, not no bean.** `isEnabled()` handles it; do not null-check the record itself.
8. **A bare `ApplicationContextRunner` has a lenient `@Value` resolver**; do not use it to demonstrate old behaviour.
9. **Red-check the D-01 regression test** (remove the `${` clause, see red, restore). The spike did this once; the executor repeats it in the real tree per the red-check practice.

## Runtime State Inventory

Not a rename phase; skipped. (The only "migration-like" element is deleting dead yml keys; no stored data, services or OS state carry them. The Cloud Run secrets keep the same names.)

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| JDK + `./mvnw` (offline OK, deps cached) | all test runs | yes | wrapper-pinned Maven | none needed |
| Docker daemon | `./mvnw -B verify` (11 ITs) | yes | Server 29.9.3 | `./mvnw -B test` for unit-only |
| `timeout` binary | n/a | no (macOS) | n/a | do not wrap Maven in `timeout` (the spike's first `timeout ... verify` printed nothing for that reason) |

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | JUnit 5 + AssertJ + Spring Boot Test (`ApplicationContextRunner`, `@WebMvcTest`), Testcontainers for ITs |
| Config file | `backend/pom.xml` (Surefire `*Test`, Failsafe `*IT`); `src/test/resources/application.properties` |
| Quick run command | `cd backend && ./mvnw -B test -Dtest='StorageConfigTest,SecurityPropertiesTest,ViewerAuthorizationTest'` |
| Full suite command | `cd backend && ./mvnw -B test` (unit), then `cd backend && ./mvnw -B verify` (adds the 11 ITs, Docker) |

Baseline measured in the spike: 205 unit tests before the phase's new test class (208 with the 3-test `SecurityPropertiesTest`), 129 IT tests across the 11 ITs, all green.

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CONF-04 | none / partial (exact root-cause message) / all-five wiring through `app.r2.*` | unit (runner) | `./mvnw -B test -Dtest=StorageConfigTest` | exists, edit inputs + root-cause assertion |
| CONF-05 | unresolved `${...}`, empty origin list rejected; good values bind; viewer optional | unit (runner) | `./mvnw -B test -Dtest=SecurityPropertiesTest` | Wave 0: new file |
| CONF-05 | roles/CORS/authorization behavior unchanged with unchanged `@TestPropertySource` keys | `@WebMvcTest` | `./mvnw -B test -Dtest=ViewerAuthorizationTest` | exists, no edit |
| CONF-05 | IT context starts with `it` profile (no `SecurityConfig`, no manager records) | IT | `./mvnw -B verify` | exists (all 11 ITs) |
| CONF-06 | `UploadProperties` default feeds `LocalStorageService`; `WebConfig` constructor-injected in slice | unit + slice | `StorageConfigTest`, `ViewerAuthorizationTest` | exists |
| CONF-06 | no `@Value` left in config classes | review check | `grep -rn "@Value" backend/src/main/java/com/futbold/config backend/src/main/java/com/futbold/storage` (expect none); one-off, not a new guard | n/a |
| CONF-07 | every yml key has a reader; `app.team` gone | one-time audit in VERIFICATION (D-07); `grep -rIn "app\.team\|APP_TEAM" --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=target --exclude-dir=milestones --exclude-dir=.planning .` returns nothing | manual/grep | n/a |
| CONF-05 (deploy) / D-10 | manager login + R2 photo upload on Cloud Run | human UAT after deploy | n/a | UAT item |

D-03 proof (optional, cheap, may be kept as part of `StorageConfigTest` or run once and recorded): runner with `spring.profiles.active=prod` loading real yml via `ConfigDataApplicationContextInitializer` and no R2 vars yields `LocalStorageService`. This is a one-off verification in the spike; adding it permanently is a judgment call under calibration rule 5 (a runner test that fails loudly is fine; recommend recording the result in VERIFICATION rather than shipping a prod-profile test).

### Sampling Rate
- Per task commit: quick run command above.
- Per wave merge: `./mvnw -B test`.
- Phase gate: `./mvnw -B verify` green (Docker) before `/gsd-verify-work`. No frontend changes, so the frontend gate does not apply.

### Wave 0 Gaps
- [ ] `backend/src/test/java/com/futbold/config/SecurityPropertiesTest.java`: D-01 regression + origin-list checks (the directory `src/test/java/com/futbold/config/` does not exist yet).
- Red-check step in the plan: temporarily drop the `${` clause from `RequiredProperty`, confirm `unresolvedPlaceholderIsRejected` fails, restore.

## Security Domain

Rule 4 applies: no new untrusted external input. Realistic failure modes only.

| ASVS Category | Applies | Control |
|---------------|---------|---------|
| V2 Authentication | yes (credentials source) | Compact-constructor fail-fast on missing/placeholder manager credentials; password still encoded by `PasswordEncoderFactories` delegating encoder (unchanged) |
| V14 Configuration | yes | Required values fail startup; no secret literal `${...}` accepted; viewer unchanged |
| V3/V4/V5/V6 | no change | Authorization rules in `SecurityConfig.filterChain` untouched |

| Failure mode | Mitigation |
|--------------|------------|
| Prod boots with username `${MANAGER_USERNAME}` | `ManagerProperties` rejects `${` (D-01, tested) |
| Prod CORS origin literal `${ALLOWED_ORIGIN}` | `CorsProperties` rejects (D-05) |
| Prod tries R2 with literal junk | prod `app.r2` block deleted (D-03, proven by probe) |
| Error message leaks secret value | Messages name the **key only**, never the value (the helper does not interpolate `value`) |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Cloud Run revision will still boot with all five R2 secrets and the base `app.r2.* : ${R2_*:}` mapping; verified only through runner tests and ITs, not a live Cloud Run deploy | Summary | Caught by D-10 human UAT (manager login + R2 upload) |

All other claims were verified by running code or reading files this session.

## Open Questions

1. Keep a prod-profile runner test permanently? Recommendation: no; record the one-off result in VERIFICATION (calibration rules 1 and 5). Planner may decide otherwise.

## Sources

### Primary (HIGH confidence)
- Probe runs on Spring Boot 3.5.16 classpath (scratchpad, deleted): Binder literal placeholder, `@Value` strictness, `List<String>` conversion, `@DefaultValue`, `@Bean`-method record non-binding, exception chains.
- Full-copy spike (`./mvnw -B -o verify`): 208 unit + 129 IT green; red-check of the new regression test.
- Repo files read: `StorageConfig.java`, `SecurityConfig.java`, `WebConfig.java`, `application.yml`, `application-prod.yml`, `application-local.yml`, `src/test/resources/application*.properties`, `StorageConfigTest.java`, `TestSecurityConfig.java`, `ViewerAuthorizationTest.java` (header/annotations), `backend/README.md:20-40`, `.github/workflows/ci-cloudrun.yml:256`, `scripts/deploy-cloudrun.sh:144`.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH (no new dependencies)
- Architecture: HIGH (design run green end to end on a copy)
- Pitfalls: HIGH (each reproduced)

**Research date:** 2026-12-13
**Valid until:** until the Spring Boot parent version changes (re-run the binder probes if 3.5.16 is bumped)
