---
phase: 147-config-binding
plan: 02
subsystem: backend-config
tags: [spring-boot, configuration-properties, records, security, cors, key-audit]

requires:
  - phase: 147-config-binding
    provides: "Plan 01 record pattern (class-level @ConfigurationProperties, @EnableConfigurationProperties on the consumer, compact-constructor checks)"
provides:
  - RequiredProperty package-private helper (of, ofList), message names the key only
  - ManagerProperties, ViewerProperties, CorsProperties records bound to manager, viewer and app.allowed-origin
  - SecurityConfig reading all three by constructor, no Value annotation left in backend/src/main/java
  - D-07 key audit of the three yml files (table below)
affects: [147-verify, 148 config work, Cloud Run UAT]

actuals:
  tokens: 3200
  tasks: 2
  commits: 2
plan_head_before: 45ef69f72d6c9aa8b45c7af6b68045cd195dee51
plan_head_after: b8e73b8804b117934f8bdec10a54689d8e4d01f0

tech-stack:
  added: []
  patterns:
    - "Compact-constructor check through one shared helper (RequiredProperty), not @Validated jakarta constraints: the binder keeps an unresolvable placeholder as literal text, which @NotBlank passes"
    - "One record per prefix; optional values (viewer) carry no check and expose an isEnabled() predicate"

key-files:
  created:
    - backend/src/main/java/com/futbold/config/RequiredProperty.java
    - backend/src/main/java/com/futbold/config/ManagerProperties.java
    - backend/src/main/java/com/futbold/config/ViewerProperties.java
    - backend/src/main/java/com/futbold/config/CorsProperties.java
    - backend/src/test/java/com/futbold/config/SecurityPropertiesTest.java
  modified:
    - backend/src/main/java/com/futbold/config/SecurityConfig.java

key-decisions:
  - "D-01 check lives in a compact constructor via RequiredProperty, not @Validated: jakarta needs a regex per field plus element constraints and its message echoes the rejected value"
  - "ViewerProperties applies no check and no placeholder test (D-02): no yml can produce an unresolved viewer value, base defaults are empty, prod sets none, local sets literals"
  - "SecurityConfig field names managerProps, viewerProps, corsProps, avoiding the cors lambda parameter and the local var manager"

requirements-completed: [CONF-05, CONF-06, CONF-07]

coverage:
  - id: D1
    description: "manager.* binds through ManagerProperties; null, blank or unresolved username or password fails startup with an IllegalStateException naming the key and never the value"
    requirement: CONF-05
    verification:
      - kind: unit
        ref: "backend/src/test/java/com/futbold/config/SecurityPropertiesTest.java#unresolvedPlaceholderIsRejected (red-checked twice)"
        status: pass
    human_judgment: false
  - id: D2
    description: "app.allowed-origin binds as List<String>; http://a,http://b gives exactly two elements; empty, blank-element and unresolved values fail startup naming app.allowed-origin"
    requirement: CONF-05
    verification:
      - kind: unit
        ref: "SecurityPropertiesTest#goodValuesBind, #unresolvedAllowedOriginIsRejected, #emptyAllowedOriginIsRejected"
        status: pass
    human_judgment: false
  - id: D3
    description: "A viewer is registered only when both values are non-blank; half-set or absent registers none; authorization rules untouched"
    requirement: CONF-05
    verification:
      - kind: unit
        ref: "SecurityPropertiesTest#userStoreRegistersViewerOnlyWhenBothSet; ViewerAuthorizationTest (19 cases, file unchanged since f75a91bf)"
        status: pass
    human_judgment: false
  - id: D4
    description: "No Value annotation anywhere in backend/src/main/java; SecurityConfig takes its three records by constructor; the 11 ITs boot under the it profile"
    requirement: CONF-06
    verification:
      - kind: integration
        ref: "./mvnw -B verify: surefire 211 tests, failsafe 129 tests over 11 ITs, BUILD SUCCESS; grep -ro '@Value(' backend/src/main/java prints 0"
        status: pass
    human_judgment: false
  - id: D5
    description: "Every key of application.yml, application-prod.yml and application-local.yml has a reader (key-audit table below)"
    requirement: CONF-07
    verification:
      - kind: other
        ref: "yq leaf-key listing of the three files, 29 + 7 + 6 keys, each mapped in the table"
        status: pass
    human_judgment: false
  - id: D6
    description: "After the next Cloud Run deploy, manager login works with the configured credentials and a roster photo upload lands in the R2 bucket"
    requirement: CONF-05
    verification: []
    human_judgment: true
    rationale: "No test reaches the real R2 bucket or the Cloud Run login (D-10); UAT item recorded under Next"

duration: 4 min
completed: 2026-12-13
status: complete
---

# Phase 147 Plan 02: Security Config Binding Summary

**manager, viewer and app.allowed-origin now bind through immutable records consumed by SecurityConfig's constructor, with a shared fail-loud check that rejects a blank, missing or still-unresolved `${...}` value by key name only, and no `@Value` left in the backend.**

## Performance

- **Duration:** 4 min
- **Started:** 2026-12-13T18:04:35Z
- **Completed:** 2026-12-13T18:08:10Z (code); SUMMARY and state follow
- **Tasks:** 2
- **Files:** 6 (5 created, 1 modified)

## Accomplishments

- `ManagerProperties` rejects a null, blank or `${`-holding username or password at binding time. The message is "Required property 'manager.username' is missing, blank or an unresolved ${...} placeholder", built from the key only (T-147-05).
- Prod can no longer boot with the guessable username `${MANAGER_USERNAME}`: the binder keeps the unresolved placeholder as literal text, and the record now refuses it (T-147-04).
- `CorsProperties` binds `app.allowed-origin` as a trimmed `List<String>`. The yml values and the ALLOWED_ORIGIN secret are byte-identical; the hand-written comma split is gone (T-147-07).
- `ViewerProperties.isEnabled()` keeps D-02 exactly: a VIEWER user only when both values are non-blank (T-147-06).
- SecurityConfig lost its five annotated fields. The authorizeHttpRequests block, exception handling, session management and the three disabled filters are byte-identical: the SecurityConfig diff against f75a91bf holds no `requestMatchers`, `hasRole`, `permitAll` or `authenticated()` line.

## TDD red evidence (Task 1)

Tracer test `SecurityPropertiesTest.unresolvedPlaceholderIsRejected` (manager.username=`${MANAGER_USERNAME}`, manager.password=`p`; expects a failed context whose root cause is an IllegalStateException naming `manager.username`).

- **Red-check 1 of 2 (plain record, no check):** `Tests run: 3, Failures: 1`; `SecurityPropertiesTest.unresolvedPlaceholderIsRejected:26->lambda$unresolvedPlaceholderIsRejected$0:27`. Line 27 is `assertThat(ctx).hasFailed()`: the plain record bound the literal and the context started. Semantic assessment: the target test executed and failed on the planned assertion for the intended reason. The other two cases (`goodValuesBind`, `userStoreHoldsBoundManager`) passed.
  - Note: the test calls `new SecurityConfig(ManagerProperties)`, so the SecurityConfig constructor wiring was in place before this run (otherwise the class does not compile and RED would be a build failure, not an assertion failure). Only the check was withheld.
- **Green:** after `RequiredProperty` and the compact constructor, `Tests run: 3, Failures: 0`.
- **Red-check 2 of 2 (only the `${` clause removed, leaving `value == null || value.isBlank()`, the `@NotBlank`-equivalent):** `Tests run: 3, Failures: 1`, `unresolvedPlaceholderIsRejected:26->...:27` again. The clause was restored (verified by grep) and `SecurityPropertiesTest,ViewerAuthorizationTest` ran `Tests run: 22, Failures: 0`, BUILD SUCCESS.

Task 2's tests were written first but did not compile before the records existed (the plan's expected RED shape); the list and viewer cases were not separately red-checked beyond that, since Task 1 red-checked the shared `of` path that `ofList` delegates to per element.

Tracer gate: Task 1's `<verify>` (`SecurityPropertiesTest,ViewerAuthorizationTest`) was green before expansion.

## Task Commits

1. **Task 1: Tracer, manager credentials through ManagerProperties with a fail-loud placeholder check** - `bf724a84` (refactor)
2. **Task 2: viewer and allowed origin through records, no annotated value fields remain** - `b8e73b88` (refactor)

## Verification

- `./mvnw -B test -Dtest='SecurityPropertiesTest,ViewerAuthorizationTest'`: 6 + 19 tests, `Tests run: 25, Failures: 0, Errors: 0`.
- `./mvnw -B verify` (Docker up): surefire `Tests run: 211, Failures: 0, Errors: 0` (205 baseline + 6 new, which includes the whole `test` phase); failsafe `Tests run: 129, Failures: 0, Errors: 0` over the 11 ITs; BUILD SUCCESS.
- `grep -ro '@Value(' backend/src/main/java | wc -l` prints 0; no import of the Value annotation remains.
- `git diff --quiet f75a91bf -- .github/workflows scripts/deploy-cloudrun.sh backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java`: exit 0.
- All acceptance criteria of both tasks re-run and passing (split( count 0, 6 test declarations, `@Profile("!it")` still present, SecurityConfig authorization-line diff count 0).
- The frontend is untouched, so the frontend gate does not apply.

## D-07 key audit

One-time audit, `yq '.. | select(tag != "!!map") | path | join(".")'` over each file, no test or script added (calibration rules 1 and 5). Counts: 29 keys in application.yml (31 before 147-01 deleted `app.team`'s two keys), 7 in application-prod.yml, 6 in application-local.yml. Every key has a reader.

| File | Key | Reader |
|------|-----|--------|
| application.yml | spring.profiles.active | Spring Boot |
| application.yml | spring.jackson.serialization.write-dates-as-timestamps | Spring Boot |
| application.yml | spring.jpa.hibernate.ddl-auto | Spring Boot |
| application.yml | spring.jpa.show-sql | Spring Boot |
| application.yml | spring.jpa.open-in-view | Spring Boot |
| application.yml | spring.flyway.enabled | Spring Boot |
| application.yml | spring.flyway.locations | Spring Boot |
| application.yml | spring.flyway.baseline-on-migrate | Spring Boot |
| application.yml | spring.servlet.multipart.max-file-size | Spring Boot |
| application.yml | spring.servlet.multipart.max-request-size | Spring Boot |
| application.yml | spring.datasource.hikari.maximum-pool-size | Spring Boot |
| application.yml | spring.datasource.hikari.minimum-idle | Spring Boot |
| application.yml | spring.datasource.hikari.connection-timeout | Spring Boot |
| application.yml | spring.datasource.hikari.idle-timeout | Spring Boot |
| application.yml | spring.datasource.hikari.max-lifetime | Spring Boot |
| application.yml | spring.datasource.hikari.keepalive-time | Spring Boot |
| application.yml | spring.datasource.hikari.leak-detection-threshold | Spring Boot |
| application.yml | server.port | Spring Boot |
| application.yml | server.servlet.session.timeout | Spring Boot |
| application.yml | app.upload.dir | UploadProperties |
| application.yml | app.r2.account-id | R2Properties |
| application.yml | app.r2.access-key-id | R2Properties |
| application.yml | app.r2.secret-access-key | R2Properties |
| application.yml | app.r2.bucket-name | R2Properties |
| application.yml | app.r2.public-url | R2Properties |
| application.yml | manager.username | ManagerProperties |
| application.yml | manager.password | ManagerProperties |
| application.yml | viewer.username | ViewerProperties |
| application.yml | viewer.password | ViewerProperties |
| application-prod.yml | server.forward-headers-strategy | Spring Boot |
| application-prod.yml | server.servlet.session.cookie.same-site | Spring Boot |
| application-prod.yml | server.servlet.session.cookie.secure | Spring Boot |
| application-prod.yml | spring.datasource.url | Spring Boot |
| application-prod.yml | app.allowed-origin | CorsProperties |
| application-prod.yml | manager.username | ManagerProperties |
| application-prod.yml | manager.password | ManagerProperties |
| application-local.yml | spring.datasource.url | Spring Boot |
| application-local.yml | spring.datasource.username | Spring Boot |
| application-local.yml | spring.datasource.password | Spring Boot |
| application-local.yml | app.allowed-origin | CorsProperties |
| application-local.yml | viewer.username | ViewerProperties |
| application-local.yml | viewer.password | ViewerProperties |

## Decisions Made

- Compact-constructor helper rather than `@Validated`: one check covers null, blank and `${`, and its message cannot echo a value. This differs from the spring-boot-baseline skill's `@Validated` default; CONTEXT's discretion governs.
- `RequiredProperty.ofList` returns `List.copyOf(values)` after checking every element, so a trailing comma (an empty element) and a literal `${ALLOWED_ORIGIN}` element both fail.
- `spring-boot-starter-validation` stays in the pom, unused by this design and not removed (T-147-SC).

## Deviations from Plan

None - plan executed exactly as written. The `./mvnw -B test` run listed separately in Task 2's `<verify>` was covered by `./mvnw -B verify`, which runs the same surefire phase first (211 unit tests) before Failsafe.

## Issues Encountered

None.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, auth path or trust boundary: the authorization rules are untouched and the CORS source still sets the same origins from the same secret. T-147-04 to T-147-07 are mitigated as planned.

## User Setup Required

None.

## Next

- **UAT (D-10, human check):** after the next Cloud Run deploy, log in at the Cloud Run frontend URL as manager, upload a roster photo, and confirm the object appears in the R2 bucket. No test reaches the real bucket or the Cloud Run login, and this plan did not push or dispatch a deploy.
- `.planning/todos/pending/2026-12-09-bind-backend-config-to-configurationproperties-and-add-the-m.md` stays in `pending/`: its parts 3 and 4 belong to Phase 148.
- Phase 147 has no further plans: ready for `/gsd-verify-work 147`.

## Self-Check: PASSED

- FOUND: RequiredProperty.java, ManagerProperties.java, ViewerProperties.java, CorsProperties.java, SecurityConfig.java, SecurityPropertiesTest.java
- FOUND commits: bf724a84, b8e73b88 (both ancestors of HEAD)
- All acceptance criteria of both tasks re-run and passing.

---
*Phase: 147-config-binding*
*Completed: 2026-12-13*
