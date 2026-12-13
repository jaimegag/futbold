---
phase: 147-config-binding
reviewed: 2026-12-13T18:20:00Z
depth: standard
files_reviewed: 15
files_reviewed_list:
  - backend/README.md
  - backend/src/main/java/com/futbold/config/CorsProperties.java
  - backend/src/main/java/com/futbold/config/ManagerProperties.java
  - backend/src/main/java/com/futbold/config/RequiredProperty.java
  - backend/src/main/java/com/futbold/config/SecurityConfig.java
  - backend/src/main/java/com/futbold/config/ViewerProperties.java
  - backend/src/main/java/com/futbold/config/WebConfig.java
  - backend/src/main/java/com/futbold/storage/R2Properties.java
  - backend/src/main/java/com/futbold/storage/StorageConfig.java
  - backend/src/main/java/com/futbold/storage/UploadProperties.java
  - backend/src/main/resources/application-prod.yml
  - backend/src/main/resources/application.yml
  - backend/src/test/java/com/futbold/config/SecurityPropertiesTest.java
  - backend/src/test/java/com/futbold/storage/StorageConfigTest.java
  - docs/CLOUDFLARE-R2-SETUP.md
findings:
  critical: 0
  warning: 2
  info: 4
  total: 6
  necessity: 0
status: issues_found
---

# Phase 147: Code Review Report

**Reviewed:** 2026-12-13T18:20:00Z
**Depth:** standard
**Files Reviewed:** 15
**Status:** issues_found

## Summary

I reviewed the phase diff (`3f660b26..HEAD`), which moves every backend `@Value` onto `@ConfigurationProperties` records (`ManagerProperties`, `ViewerProperties`, `CorsProperties`, `R2Properties`, `UploadProperties`). It also deletes the unused `app.team.*` keys and the prod `app.r2` block, and updates the README and the R2 runbook.

The production behavior holds up when traced:
- **Auth rules:** the matcher chain and the viewer-only-when-both-set rule are unchanged.
- **R2 selection:** all five values set gives R2, none gives local storage, and a partial set fails startup with the same message.
- **Prod env-var names:** `R2_*`, `MANAGER_*`, `VIEWER_*` and `ALLOWED_ORIGIN` are unchanged.
- **Placeholders:** the binder keeps an unresolvable placeholder as literal text, and `RequiredProperty` catches it. A missing prod env var still fails startup.
- **Prod `app.r2` block:** deleting it was required. Left in place, an unset var would have bound as the literal `${R2_...}`, which counts as "present".
- **Shared `UploadProperties`:** registering it in both `StorageConfig` and `WebConfig` is safe. Spring Boot's registrar skips a definition that already exists, and each class needs its own registration for its test slice.

`./mvnw -B test` is green: 211 tests, 0 failures.

The defects are in the tests and the docs:
- **SecurityPropertiesTest depends on the developer's environment.** Three of its six tests go red when common prod env vars are exported. I reproduced this.
- **The R2 env-var contract lost its test.** The StorageConfigTest rewrite dropped the only check that `R2_*` env vars actually reach the backend.
- **Info items:** one regression for a literal `${` in a credential, secrets in the records' generated `toString()`, and two wrong doc sentences.

Necessity: I checked the duplicate `UploadProperties` registration, the null checks in `ViewerProperties`/`R2Properties`, and the null-element handling in `RequiredProperty.ofList`. Each is either needed by a test slice or guards environment input (a trust boundary). None is a necessity finding.

## Warnings

### WR-01: SecurityPropertiesTest fails when common prod env vars are exported in the shell

**File:** `backend/src/test/java/com/futbold/config/SecurityPropertiesTest.java:22-23, 36-46, 48-61, 73-84`
**Issue:** `ApplicationContextRunner` builds a `StandardEnvironment`, which includes the process environment, and Spring Boot's binder applies relaxed env-var mapping to it. Three tests therefore depend on what the developer happens to have exported:
- `unresolvedPlaceholderIsRejected` uses `${MANAGER_USERNAME}`, and `unresolvedAllowedOriginIsRejected` uses `${ALLOWED_ORIGIN}`. These are the real prod env-var names, so the "unresolved" placeholder resolves whenever the variable is set, the context starts, and `hasFailed()` fails.
- `goodValuesBind` never sets `viewer.password`. An exported `VIEWER_PASSWORD` maps to `viewer.password` through relaxed binding, so `isEnabled()` returns `true` and the `isFalse()` assertion fails.

Reproduced:
- `MANAGER_USERNAME=someone ALLOWED_ORIGIN=https://x.example ./mvnw -B test -Dtest=SecurityPropertiesTest` gives `Tests run: 6, Failures: 2`.
- `VIEWER_PASSWORD=x ./mvnw -B test -Dtest=SecurityPropertiesTest` gives `Tests run: 6, Failures: 1`.

CLAUDE.md (§ "Shell env BEATS `.env.local`") records a real incident where vars stayed exported in a shell, so this is an accident-class failure, not sabotage. The test is wrong on inputs its own names claim to cover ("unresolved placeholder"), which makes it a defect under rule 2(b).
**Fix:** Use placeholder names that cannot exist in any environment, and pin every key the assertions depend on through test property values, which take precedence over the environment:
```java
withValidExcept("manager.username",
        "manager.username=${FUTBOLD_TEST_NEVER_SET_MANAGER_USERNAME}")
    ...
    .hasMessageNotContaining("${FUTBOLD_TEST_NEVER_SET_MANAGER_USERNAME}");

withValidExcept("app.allowed-origin",
        "app.allowed-origin=${FUTBOLD_TEST_NEVER_SET_ALLOWED_ORIGIN}")
    ...

// goodValuesBind
withValidExcept("app.allowed-origin", "app.allowed-origin=http://a,http://b",
        "viewer.username=v", "viewer.password=")
```

### WR-02: StorageConfigTest no longer covers the `R2_*` env-var contract it used to cover

**File:** `backend/src/test/java/com/futbold/storage/StorageConfigTest.java:21-43` (contract lives in `backend/src/main/resources/application.yml:39-44`)
**Issue:** Before this phase, the test set `R2_ACCOUNT_ID=...` and friends, which are the names the operator sets in Secret Manager and Railway, and `StorageConfig` read them directly. The rewrite binds `app.r2.*` directly. The runner never loads `application.yml`, so nothing now tests the only link between `R2_*` and `app.r2.*`: the five `${R2_...:}` lines in `application.yml`.

If that block is deleted (this phase deleted its prod twin as dead-looking config) or a key is renamed, every `R2_*` env var is silently ignored. Relaxed binding maps `R2_ACCOUNT_ID` to `r2.account-id`, not `app.r2.account-id`. Prod would then fall back to `LocalStorageService` with no error and write photos to the ephemeral container filesystem, which loses them on restart. Requirement CONF-04 says "env var names are unchanged", and the suite stays green when they are not.

This is coverage the phase removed, not a new guard: it restores the single regression test the original file already provided.
**Fix:** Add one test that loads the real config files and drives the env-var names:
```java
@Test
void r2EnvVarNames_reachTheBindingThroughApplicationYml() {
    new ApplicationContextRunner()
        .withInitializer(new ConfigDataApplicationContextInitializer())
        .withUserConfiguration(StorageConfig.class)
        .withPropertyValues(
            "R2_ACCOUNT_ID=test-account",
            "R2_ACCESS_KEY_ID=test-key-id",
            "R2_SECRET_ACCESS_KEY=test-secret",
            "R2_BUCKET_NAME=test-bucket",
            "R2_PUBLIC_URL=https://pub-xyz.r2.dev")
        .run(ctx -> assertThat(ctx.getBean(StorageService.class))
            .isInstanceOf(R2StorageService.class));
}
```

## Info

### IN-01: `RequiredProperty` rejects a real credential that contains a literal `${`

**File:** `backend/src/main/java/com/futbold/config/RequiredProperty.java:16`
**Issue:** `value.contains("${")` rejects any value that contains the two characters, not only an unresolved placeholder. `MANAGER_PASSWORD` set to something like `ab${cd` (an unclosed `${`, which Spring's placeholder parser leaves as plain text) used to work with `@Value`. It now fails startup with a message blaming an "unresolved ${...} placeholder", which points the operator at the wrong cause. A password with a closed `${x}` already failed before this phase, so only the unclosed form regresses. It fails loudly at startup and a random password rarely contains `${`, so this is Info.
**Fix:** Match a whole placeholder rather than the opening token, e.g. `Pattern.compile("\\$\\{[^}]*}").matcher(value).find()`. Or name the literal-`${` limitation in the README row for `MANAGER_PASSWORD`.

### IN-02: The records' generated `toString()` prints secrets

**File:** `backend/src/main/java/com/futbold/config/ManagerProperties.java:10`, `backend/src/main/java/com/futbold/config/ViewerProperties.java:10`, `backend/src/main/java/com/futbold/storage/R2Properties.java:12-17`
**Issue:** A Java record's automatic `toString()` includes every component, so `ManagerProperties[username=admin, password=<plaintext>]` and `R2Properties[..., secretAccessKey=<plaintext>, ...]`. Before this phase these values were private fields on config classes with no `toString()`. Nothing logs these beans today (no actuator in `backend/pom.xml`, no log statement), but one future `log.debug("{}", props)` or debugger dump would print the credentials.
**Fix:** Override `toString()` in the three records and redact the secret components, e.g. `return "ManagerProperties[username=" + username + ", password=***]";`.

### IN-03: The R2 runbook's new troubleshooting row gives a fix that contradicts its own cause

**File:** `docs/CLOUDFLARE-R2-SETUP.md:138`
**Issue:** The Cause column now says the failure comes from an illegal host-name character in `R2_ACCOUNT_ID`, and that a blank value goes to the `Partial R2 configuration` row instead. The Fix column still opens with "Check the values — none should be empty", which belongs to the old cause. A cheap prose fix under rule 2(b).
**Fix:** Change the opening to something like "Check `R2_ACCOUNT_ID` for a stray space, quote or brace, often pasted with the value". Keep the existing `gcloud secrets versions access` / redeploy steps.

### IN-04: README says manager and viewer passwords are "stored as `{noop}`-prefixed plaintext", but the code stores bcrypt (pre-existing)

**File:** `backend/README.md:25, 27`
**Issue:** `SecurityConfig.userDetailsService` (`SecurityConfig.java:96, 105`) runs each password through `passwordEncoder.encode(...)`, and `passwordEncoder()` is `PasswordEncoderFactories.createDelegatingPasswordEncoder()`. That stores a `{bcrypt}` hash, not `{noop}` plaintext. An operator who reads the row as "prefix the value with `{noop}`" gets a password that must be typed with the literal prefix. This predates the phase, but the file is in scope and the sentence is wrong. CLAUDE.md § Authentication carries the same wording.
**Fix:** Reword to "plain text; the backend hashes it at startup (`DelegatingPasswordEncoder`, bcrypt), so do NOT pre-hash or add a `{...}` prefix". Correct the CLAUDE.md sentence in the same change.

---

_Reviewed: 2026-12-13T18:20:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
