---
phase: 147-config-binding
plan: 01
subsystem: backend-config
tags: [spring-boot, configuration-properties, records, r2, storage]

requires:
  - phase: 146-maven-wrapper
    provides: ./mvnw pinned Maven wrapper used for every verification run
provides:
  - R2Properties record bound to app.r2 (all-five-or-none check, isActive())
  - UploadProperties record bound to app.upload (dir default uploads/photos)
  - StorageConfig and WebConfig reading both through the records, no @Value
  - application-prod.yml without its no-default app.r2 block; app.team deleted
affects: [147-02 security records, 147-02 D-07 key audit, 147-02 Cloud Run UAT]

actuals:
  tokens: 3500
  tasks: 2
  commits: 2
plan_head_before: 3f660b26c1ea2e8e405e1f3c9669803663f597f6
plan_head_after: 25b3d99bd18578a20e0de371f66b52ed9487434b

tech-stack:
  added: []
  patterns:
    - "Plain Java records with class-level @ConfigurationProperties, enabled by @EnableConfigurationProperties on the consuming @Configuration (never @ConfigurationPropertiesScan)"
    - "Compact-constructor validation surfaces as the root cause of the binding failure; tests assert hasRootCauseMessage"

key-files:
  created:
    - backend/src/main/java/com/futbold/storage/R2Properties.java
    - backend/src/main/java/com/futbold/storage/UploadProperties.java
  modified:
    - backend/src/main/java/com/futbold/storage/StorageConfig.java
    - backend/src/main/java/com/futbold/config/WebConfig.java
    - backend/src/main/resources/application.yml
    - backend/src/main/resources/application-prod.yml
    - backend/src/test/java/com/futbold/storage/StorageConfigTest.java
    - backend/README.md
    - docs/CLOUDFLARE-R2-SETUP.md

key-decisions:
  - "UploadProperties.dir carries @DefaultValue(uploads/photos) so the yml-less test runner builds LocalStorageService; application.yml keeps its dir line so the key keeps a reader"
  - "WebConfig enables UploadProperties itself because it sits in every @WebMvcTest slice where StorageConfig is absent"
  - "The prod app.r2 deletion ships in the same commit as the binding (research pitfall 5)"

patterns-established:
  - "One record per concern next to its consumer, kebab-case keys, constructor binding"

requirements-completed: [CONF-04, CONF-06, CONF-07]

coverage:
  - id: D1
    description: "app.r2 binds into R2Properties; none selects LocalStorageService, one value fails startup with the exact root-cause message, all five select R2StorageService"
    requirement: CONF-04
    verification:
      - kind: unit
        ref: "backend/src/test/java/com/futbold/storage/StorageConfigTest.java (3 cases)"
        status: pass
    human_judgment: false
  - id: D2
    description: "application-prod.yml has no app.r2 block, so prod with no R2 vars still runs on local storage"
    requirement: CONF-04
    verification:
      - kind: other
        ref: "yq '.app | keys | length' backend/src/main/resources/application-prod.yml prints 1"
        status: pass
    human_judgment: true
    rationale: "Prod-profile behavior and Cloud Run with all five secrets set is confirmed by the D-10 deploy-time UAT in 147-02, not by a test here"
  - id: D3
    description: "UploadProperties is the single source of the upload directory for StorageConfig and WebConfig; WebConfig is constructor-injected; no @Value in either class"
    requirement: CONF-06
    verification:
      - kind: integration
        ref: "./mvnw -B verify (205 unit tests, 129 IT tests, 11 ITs, ViewerAuthorizationTest unedited and green)"
        status: pass
    human_judgment: false
  - id: D4
    description: "app.team deleted from application.yml and backend/README.md; no tracked file outside .planning mentions app.team or APP_TEAM"
    requirement: CONF-07
    verification:
      - kind: other
        ref: "git grep -e 'app\\.team' -e 'APP_TEAM' -- . ':(exclude).planning' exits 1"
        status: pass
    human_judgment: false
  - id: D5
    description: "R2 runbook names R2Properties and two stale troubleshooting rows are corrected"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/doc-links.test.sh: Results: 7 passed, 0 failed"
        status: pass
    human_judgment: false

duration: 5 min
completed: 2026-12-13
status: complete
---

# Phase 147 Plan 01: Storage and Web Config Binding Summary

**app.r2 and app.upload now bind through immutable Spring records (R2Properties, UploadProperties) consumed by StorageConfig and WebConfig, with prod's dead app.r2 block and the unread app.team keys deleted.**

## Performance

- **Duration:** 5 min
- **Started:** 2026-12-13T17:59:43Z
- **Completed:** 2026-12-13T18:05:00Z
- **Tasks:** 2
- **Files modified:** 9 (2 created, 7 modified)

## Accomplishments

- R2Properties holds the all-five-or-none check in its compact constructor, with the message unchanged. The check now throws during binding, so startup fails before the app serves anything. It exposes `isActive()`.
- UploadProperties is the one source of the upload directory for both StorageConfig and WebConfig. WebConfig now takes the interceptor and the record by constructor, and neither class carries a `@Value`.
- application-prod.yml no longer has a no-default `app.r2` block: `yq '.app | keys | length'` prints 1. Unset R2 vars stay empty and select local storage. The env var names and the `--set-secrets` lists are untouched.
- `app.team` is gone from application.yml and backend/README.md. No tracked file outside `.planning` mentions `app.team` or `APP_TEAM`.
- docs/CLOUDFLARE-R2-SETUP.md describes the record, and two troubleshooting rows that were already wrong are corrected.

## TDD red evidence (Task 1, step 1)

StorageConfigTest was rewritten onto `app.r2.*` keys and run against the unchanged StorageConfig first. It failed as expected (Tests run: 3, Failures: 2):

- `StorageConfigTest.partialR2Vars_failsFastWithIllegalStateException:25`: the context started, because the old code read bare `R2_*` names.
- `StorageConfigTest.allFiveR2Vars_wiresR2StorageService:40->...:42`: the bean was LocalStorageService, because the old code ignored `app.r2.*`.

After the change: `Tests run: 22, Failures: 0` for StorageConfigTest plus ViewerAuthorizationTest, then the full unit suite `Tests run: 205, Failures: 0, Errors: 0`, BUILD SUCCESS.

## Task Commits

1. **Task 1: Tracer: app.r2 and app.upload bind through records into StorageConfig, prod app.r2 block deleted** - `e7978628` (refactor)
2. **Task 2: WebConfig constructor injection, app.team deleted, R2 runbook corrected** - `25b3d99b` (refactor)

**Plan metadata:** recorded in the docs(147-01) commit that follows this file.

Tracer gate: Task 1's `<verify>` (targeted tests, full unit suite, yq) was re-run end to end and passed before Task 2 began, so expansion went ahead.

## Verification (Task 2 close-out)

- `./mvnw -B test -Dtest='StorageConfigTest,ViewerAuthorizationTest'`: `Tests run: 22, Failures: 0, Errors: 0`.
- `./mvnw -B verify`: surefire `Tests run: 205, Failures: 0, Errors: 0`. Failsafe `Tests run: 129, Failures: 0, Errors: 0` over 11 ITs. BUILD SUCCESS.
- `bash scripts/__tests__/doc-links.test.sh`: `Results: 7 passed, 0 failed`, `=== DOC-LINKS PASSED ===`.
- `git grep` for `app.team` / `APP_TEAM` outside `.planning`: exit 1, no hits. The live-hit check in frontend/, docs/ and scripts/ found nothing to delete beyond the two planned places.
- `yq '.app | keys | length'`: 1 on application-prod.yml (`allowed-origin` only) and 2 on application.yml (`upload`, `r2`). `yq '.app.upload.dir'` prints `uploads/photos`. Prod's `manager.username` still reads `${MANAGER_USERNAME}`.
- `git diff --quiet f75a91bf HEAD -- .github/workflows scripts/deploy-cloudrun.sh .../ViewerAuthorizationTest.java`: exit 0 (workflows, deploy script and the authorization test untouched).
- The frontend is untouched, so the frontend gate does not apply.

## Decisions Made

- `@DefaultValue("uploads/photos")` on `UploadProperties.dir`, as the plan's discretion choice. application.yml keeps `dir: uploads/photos`, so the key still has a reader.
- WebConfig carries its own `@EnableConfigurationProperties(UploadProperties.class)`. Without it `ViewerAuthorizationTest`'s `@WebMvcTest` slice cannot build WebConfig. Two configs enabling the same record give one bean.

## Deviations from Plan

None - plan executed exactly as written. One cosmetic point: the `hasRootCauseMessage(...)` assertion in StorageConfigTest sits on one line so the plan's literal acceptance grep matches it.

Both troubleshooting-row rewrites held up when re-read against R2Properties (a blank counts as unset; one to four set fails startup), so both were applied as planned.

## Issues Encountered

None.

## Known Stubs

None.

## Threat Flags

None. The plan adds no endpoint, auth path or trust boundary. T-147-01 (prod block deleted with the binding in one commit), T-147-02 (message names env vars only, no values) and T-147-03 (partial set still fails startup, asserted by StorageConfigTest) are mitigated as planned.

## User Setup Required

None - no external service configuration required. The Cloud Run deploy-time check (all five secrets set still selects R2) is the D-10 UAT in 147-02.

## Next Phase Readiness

Ready for 147-02 (manager, viewer and origin records for SecurityConfig, the repo-wide `@Value` zero, the D-07 key audit and the Cloud Run UAT). It follows the record pattern set here.

## Self-Check: PASSED

- FOUND: R2Properties.java, UploadProperties.java, StorageConfig.java, WebConfig.java, StorageConfigTest.java
- FOUND commits: e7978628, 25b3d99b (both ancestors of HEAD)
- All acceptance criteria of both tasks re-run and passing.

---
*Phase: 147-config-binding*
*Completed: 2026-12-13*
