---
phase: 147-config-binding
verified: 2026-12-13T18:45:00Z
status: human_needed
score: 20/21 must-haves verified
covered_files:
  - ".planning/phases/147-config-binding/147-01-PLAN.md"
  - ".planning/phases/147-config-binding/147-01-SUMMARY.md"
  - ".planning/phases/147-config-binding/147-02-PLAN.md"
  - ".planning/phases/147-config-binding/147-02-SUMMARY.md"
  - "backend/README.md"
  - "backend/src/main/java/com/futbold/config/CorsProperties.java"
  - "backend/src/main/java/com/futbold/config/ManagerProperties.java"
  - "backend/src/main/java/com/futbold/config/RequiredProperty.java"
  - "backend/src/main/java/com/futbold/config/SecurityConfig.java"
  - "backend/src/main/java/com/futbold/config/ViewerProperties.java"
  - "backend/src/main/java/com/futbold/config/WebConfig.java"
  - "backend/src/main/java/com/futbold/storage/R2Properties.java"
  - "backend/src/main/java/com/futbold/storage/StorageConfig.java"
  - "backend/src/main/java/com/futbold/storage/UploadProperties.java"
  - "backend/src/main/resources/application-local.yml"
  - "backend/src/main/resources/application-prod.yml"
  - "backend/src/main/resources/application.yml"
  - "backend/src/test/java/com/futbold/config/SecurityPropertiesTest.java"
  - "backend/src/test/java/com/futbold/storage/StorageConfigTest.java"
  - "docs/CLOUD-RUN-SETUP.md"
  - "docs/CLOUDFLARE-R2-SETUP.md"
  - "docs/RAILWAY-SETUP.md"
covered_digest: "v4:sha256:c6613454b33a4faadd3ea83fc5d6112be4a6ddbca7857b67c4a684a6e5b92c08"
covered_files_note: "CLAUDE.md (one-line IN-04 wording fix, f31aa195/09c69112) is deliberately not covered: it is a repo-wide doc edited by most phases, so listing it would stale this report without any change to phase 147's code. ROADMAP.md, REQUIREMENTS.md and STATE.md are excluded per CLAUDE.md § Verification fingerprints."
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "D-10 / SC5: after the next Cloud Run deploy (Actions -> Cloud Run CI/CD), open the Cloud Run frontend URL, log in as manager with the MANAGER_USERNAME / MANAGER_PASSWORD secrets, open /roster, upload a photo for any player, then check the R2 bucket (Cloudflare dashboard -> R2 -> futbold-photos) for the new object and confirm the player's photo URL starts with the R2_PUBLIC_URL host, not /api/files/photos/."
    expected: "Login succeeds; the backend starts (no 'Required property' or 'Partial R2 configuration' failure in the Cloud Run log); the uploaded object appears in the bucket and the photo URL is the R2 public URL."
    why_human: "No test reaches the real Cloud Run login or the real R2 bucket. The prod profile path (application.yml's ${R2_*:} mapping with all five Secret Manager secrets set, and ManagerProperties accepting the real secrets) is proven only by runner tests and ITs locally."
  - test: "Confirm the five judgment-tier prohibitions from the two plans (listed in 'Prohibitions' below with the verifier's non-authoritative verdict and evidence for each)."
    expected: "All five hold: no env var or key renamed and no --set-secrets list edited; the app.r2 binding and the prod app.r2 deletion shipped in one commit (e7978628); no failure message echoes a bound value; a half-set viewer does not fail startup; no default added to prod manager.*/app.allowed-origin and no key-reader test or script added."
    why_human: "Judgment-tier prohibitions get a non-authoritative LLM verdict only; per the verifier contract a human resolves them. Each verdict below rests on deterministic diff/grep evidence, so this should be a quick read."
---

# Phase 147: Config Binding Verification Report

**Phase Goal:** Backend configuration is read through typed properties records, so a key in `application.yml` or `application-prod.yml` configures what it says it configures, and a key nothing reads no longer exists.
**Verified:** 2026-12-13T18:45:00Z (against HEAD `bbda14bd`, after the code-review fix pass e7993172..f31aa195)
**Status:** human_needed
**Re-verification:** No (initial verification)

## Goal Achievement

All configuration in `backend/src/main/java` now binds through five records: `R2Properties`, `UploadProperties`, `ManagerProperties`, `ViewerProperties` and `CorsProperties`. Nothing reads config another way: `grep -rn '@Value' backend/src/main/java` finds nothing, and neither does a grep for `System.getenv`, `getProperty(` or `Environment`. I re-derived the leaf keys of all three yml files with yq (29 + 7 + 6), and each one has a reader. `app.team.*` and prod's dead `app.r2` block are gone. The only thing left open is the deploy-time check (SC5), which only a human can run.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / CONF-04: R2 is configured through the `app.r2` record with the same five env var names. All five set binds R2, one to four set fails with the unchanged message, none set gives local storage. StorageConfigTest binds through `app.r2.*` and covers all three cases. | ✓ VERIFIED | `R2Properties.java:11` `@ConfigurationProperties("app.r2")`, and lines 19-27 hold the check with the exact message. `application.yml:40-44` maps `${R2_*:}`. StorageConfigTest has 4 tests and all pass: none, partial (`hasRootCauseMessage` exact), all five, and the WR-02 test that loads the real application.yml through the `R2_*` names. The env names are unchanged: `git diff --quiet f75a91bf HEAD -- .github/workflows scripts/deploy-cloudrun.sh` exits 0. The real-bucket half is SC5. |
| 2 | SC2 / CONF-05: manager login, viewer limits and the allowed origin are read through records by SecurityConfig. ViewerAuthorizationTest passes with its keys unchanged. | ✓ VERIFIED | `SecurityConfig.java:29-37`: `@EnableConfigurationProperties` over the three records, plus `@RequiredArgsConstructor` with final fields. Line 44 is `corsProps.allowedOrigin()`, lines 95-96 read `managerProps.*` and line 102 is `viewerProps.isEnabled()`. ViewerAuthorizationTest: 19/19 pass, and the file is unchanged since f75a91bf. The SecurityConfig diff against f75a91bf has no `requestMatchers`/`hasRole`/`permitAll`/`authenticated()` line. The Cloud Run half is SC5. |
| 3 | SC3 / CONF-06: WebConfig and StorageConfig read the upload dir through one record, WebConfig is constructor-injected, and no config class has `@Value`. | ✓ VERIFIED | `UploadProperties` is used at `StorageConfig.java:26,31` and `WebConfig.java:18,23`. WebConfig has `@RequiredArgsConstructor` and two `private final` fields. A repo-wide grep finds 0 `@Value` and 0 imports of the Value annotation in `backend/src/main/java`. |
| 4 | SC4 / CONF-07: every key in application.yml and application-prod.yml has a reader, and `app.team.*` is gone from both files and from every doc or script. | ✓ VERIFIED | I re-ran `yq '.. \| select(tag != "!!map") \| path \| join(".")'` on each file: 29 / 7 / 6 keys, identical to the 147-02-SUMMARY audit table. `spring.*`/`server.*` are read by Spring Boot, and every `app.*`/`manager.*`/`viewer.*` key maps to a record. `git grep -e 'app\.team' -e 'APP_TEAM' -- . ':(exclude).planning'` exits 1 (no hits). `yq '.app\|keys'` lists application.yml as [upload, r2] and prod as [allowed-origin]. |
| 5 | SC5 / D-10: after the next Cloud Run deploy, manager login works and a photo upload lands in R2. | ? HUMAN (insufficient_spec, backstop) | A deploy-time check by design. No test reaches Cloud Run or the bucket. See Human Verification. |
| 6 | D-03: application-prod.yml has no `app.r2` block, so application.yml's mapping is the only `app.r2` source in every profile. | ✓ VERIFIED | `yq '.app \| keys \| length'` on prod prints 1. The prod diff only deletes the six `r2:` lines. `${ALLOWED_ORIGIN}` and `${MANAGER_*}` are byte-identical. |
| 7 | R2Properties exposes `isActive()`. StorageConfig picks the implementation from it and reads no env name directly. | ✓ VERIFIED | `StorageConfig.java:27` `if (r2.isActive())`. No `R2_` string appears in StorageConfig. |
| 8 | Absent keys (runner) and empty strings (yml defaults, the IT case) both select LocalStorageService, and all 11 ITs boot. | ✓ VERIFIED | `noR2Vars_wiresLocalStorageService` covers absent keys. The pinned-empty half of `r2EnvVarNames_reachTheBindingThroughApplicationYml` covers empty strings. `./mvnw -B verify`: Failsafe 129/129 across 11 ITs. |
| 9 | With no `app.upload.dir` set, `UploadProperties.dir()` is `uploads/photos`, and application.yml keeps the key. | ✓ VERIFIED | `UploadProperties.java:11` `@DefaultValue("uploads/photos")`. The yml-less runner builds LocalStorageService. `yq '.app.upload.dir'` prints `uploads/photos`. |
| 10 | Both yml files parse after the deletions, and the app maps hold exactly the expected keys. | ✓ VERIFIED | The yq reads in rows 4 and 6 succeed. |
| 11 | (backstop) Four of five set fails with the same message. | ✓ VERIFIED (observed) | jshell probe against `target/classes`: `new R2Properties("a","b","c","d","")` throws `IllegalStateException: Partial R2 configuration: all five R2_* env vars must be set together or none.` |
| 12 | (backstop) Blank means `isBlank()`, and values reach the S3 client unmodified. | ✓ VERIFIED (observed) | Probe: a whitespace-only fifth value still throws. Five whitespace/empty values give `isActive()=false`. `accountId` `" acc "` is returned unchanged. |
| 13 | (backstop) The records are immutable and WebConfig's fields are final. | ✓ VERIFIED (observed) | Probe: `R2Properties`/`UploadProperties` `isRecord()=true`. `WebConfig.java:17-18` declares both fields `private final`. No mutable shared state was added. |
| 14 | D-01: ManagerProperties rejects a null, blank or `${...}` username/password with an IllegalStateException that names the key and never the value. | ✓ VERIFIED | `ManagerProperties.java:12-15` calls `RequiredProperty.of`. `RequiredProperty.java:21-23` builds the message from the key only. `unresolvedPlaceholderIsRejected` passes and asserts the root cause type, that the message contains `manager.username` and that it does not contain the placeholder. The SUMMARY's two red-checks were not re-run here. The test's `hasFailed()` assertion is the one a check-less record breaks. |
| 15 | D-05: CorsProperties binds `app.allowed-origin` as a trimmed `List<String>`. An empty value, a blank element or a `${` element fails. | ✓ VERIFIED | `CorsProperties.java:12-15` and `RequiredProperty.ofList`. These pass: `goodValuesBind` (exactly `[http://a, http://b]`), `unresolvedAllowedOriginIsRejected` and `emptyAllowedOriginIsRejected`. |
| 16 | D-02: ViewerProperties applies no check, and a VIEWER user is registered only when both values are non-blank. | ✓ VERIFIED | `ViewerProperties.java` has no compact constructor. `userStoreRegistersViewerOnlyWhenBothSet` passes: half-set throws `UsernameNotFoundException`, both set gives `ROLE_VIEWER`. |
| 17 | ViewerAuthorizationTest is unchanged and green, and no authorization rule changed. | ✓ VERIFIED | Same evidence as row 2. |
| 18 | No `@Value` anywhere in `backend/src/main/java`, and SecurityConfig receives its three records by constructor. | ✓ VERIFIED | Same evidence as rows 2 and 3. |
| 19 | D-07: the key-audit table in 147-02-SUMMARY lists every key with its reader, and no test or script was added for the audit. | ✓ VERIFIED | The table has 42 rows, matching the yq re-derivation exactly. `git diff --name-only f75a91bf HEAD -- scripts .github` is empty. |
| 20 | D-04: the security records sit in `com.futbold.config`, one per prefix, enabled on SecurityConfig, which stays `@Profile("!it")`. The ITs boot without them. | ✓ VERIFIED | `SecurityConfig.java:28` still carries `@Profile("!it")`. No `@ConfigurationPropertiesScan` exists. The ITs are green under `local,it`. |
| 21 | SecurityPropertiesTest covers the boundary cases: blank/missing/`${...}` manager values rejected, empty or unresolved origin rejected, well-formed origins bound. | ✓ VERIFIED | SecurityPropertiesTest: 8/8 pass (the 6 planned cases, plus `unclosedPlaceholderTokenInAValueBinds` from IN-01 and `toStringMasksPasswords` from IN-02). |

**Score:** 20/21 truths verified (0 present-but-behavior-unverified; 1 deploy-time human check)

### Prohibitions (judgment tier, non-authoritative verdicts, human confirmation requested)

| # | Prohibition | Verifier verdict | Evidence |
|---|-------------|------------------|----------|
| P1 | MUST NOT rename an env var or property key, or edit the `--set-secrets` lists | Holds (unverified-prohibition, human review recommended) | `git diff --quiet f75a91bf HEAD -- .github/workflows scripts/deploy-cloudrun.sh` exits 0. The yml diffs are deletions only (`app.team.*`, prod `app.r2.*`). |
| P2 | MUST NOT commit the `app.r2` binding apart from the prod `app.r2` deletion | Holds (flagged) | `git show --name-only e7978628` lists R2Properties, StorageConfig, UploadProperties, application-prod.yml and StorageConfigTest, all in one commit. |
| P3 | MUST NOT put a bound value into any startup failure message | Holds (flagged) | RequiredProperty's message concatenates only `key`. R2Properties' message is a constant. IN-02 also masks secrets in the records' `toString()`, and tests assert it. |
| P4 | MUST NOT make a half-set viewer fail startup, or register a viewer unless both are non-blank | Holds (flagged) | ViewerProperties has no check, and `userStoreRegistersViewerOnlyWhenBothSet` covers it. |
| P5 | MUST NOT add a default to prod `manager.*` / `app.allowed-origin`, or add a key-reader test/script/CI check | Holds (flagged) | Prod still reads `${MANAGER_USERNAME}`, `${MANAGER_PASSWORD}` and `${ALLOWED_ORIGIN}` with no default. Nothing new under `scripts/` or `.github/`. |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/java/com/futbold/storage/R2Properties.java` | record on `app.r2`, all-five-or-none check, `isActive()` | ✓ VERIFIED | Exact message present. Used by StorageConfig. |
| `backend/src/main/java/com/futbold/storage/UploadProperties.java` | record on `app.upload`, default `uploads/photos` | ✓ VERIFIED | Used by StorageConfig and WebConfig. |
| `backend/src/main/java/com/futbold/storage/StorageConfig.java` | bean picked from the records | ✓ VERIFIED | `@EnableConfigurationProperties({R2Properties, UploadProperties})`. No `SmartInitializingSingleton`, no `@Value`. |
| `backend/src/main/java/com/futbold/config/WebConfig.java` | constructor injection, `@EnableConfigurationProperties(UploadProperties.class)` | ✓ VERIFIED | Present. The `@WebMvcTest` slice (ViewerAuthorizationTest) loads. |
| `backend/src/main/java/com/futbold/config/RequiredProperty.java` | `of`, `ofList`, key-only message | ✓ VERIFIED | The IN-01 regex `\$\{[^}]*}` replaced the substring check. A closed placeholder is still rejected (tests 14, 15), and an unclosed one binds. |
| `backend/src/main/java/com/futbold/config/ManagerProperties.java` | record on `manager`, both values required | ✓ VERIFIED | |
| `backend/src/main/java/com/futbold/config/ViewerProperties.java` | record on `viewer`, `isEnabled()` | ✓ VERIFIED | |
| `backend/src/main/java/com/futbold/config/CorsProperties.java` | record on `app`, `List<String> allowedOrigin` | ✓ VERIFIED | |
| `backend/src/main/java/com/futbold/config/SecurityConfig.java` | reads the three records by constructor | ✓ VERIFIED | |
| `backend/src/test/java/com/futbold/storage/StorageConfigTest.java` | none / partial / all five on `app.r2.*` | ✓ VERIFIED | 4 tests, including the env-name contract through application.yml. |
| `backend/src/test/java/com/futbold/config/SecurityPropertiesTest.java` | D-01 regression plus origin, viewer and user-store cases | ✓ VERIFIED | 8 tests. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| application.yml | R2Properties | `account-id: ${R2_ACCOUNT_ID:}` and siblings | ✓ WIRED | `application.yml:40-44`. Proven end to end by `r2EnvVarNames_reachTheBindingThroughApplicationYml`. |
| StorageConfig | R2Properties | `storageService(R2Properties, UploadProperties)` branches on `isActive()` | ✓ WIRED | `StorageConfig.java:26-27` |
| WebConfig | UploadProperties | constructor field; `"file:" + uploadProperties.dir() + "/"` | ✓ WIRED | `WebConfig.java:18,23` |
| application-prod.yml | ManagerProperties | `username: ${MANAGER_USERNAME}`, where an unresolved literal is rejected | ✓ WIRED | `application-prod.yml:17`, `ManagerProperties.java:13` |
| SecurityConfig | CorsProperties | `config.setAllowedOrigins(corsProps.allowedOrigin())` | ✓ WIRED | `SecurityConfig.java:44` |
| SecurityConfig | ViewerProperties | `if (viewerProps.isEnabled())` | ✓ WIRED | `SecurityConfig.java:102` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| StorageService bean | R2 credentials / upload dir | env `R2_*` -> application.yml `app.r2.*` -> R2Properties; `app.upload.dir` -> UploadProperties | Yes (runner test through the real yml) | ✓ FLOWING |
| User store | manager/viewer credentials | env `MANAGER_*`/`VIEWER_*` -> yml -> records -> `userDetailsService` | Yes | ✓ FLOWING |
| CORS config | allowed origins | env `ALLOWED_ORIGIN` / local yml -> CorsProperties -> `setAllowedOrigins` | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Unit tests and all 11 ITs green at HEAD | `cd backend && ./mvnw -B verify` (Docker up) | Surefire `Tests run: 214, Failures: 0, Errors: 0`; Failsafe `Tests run: 129, Failures: 0, Errors: 0`; BUILD SUCCESS | ✓ PASS |
| R2Properties boundary behavior | `jshell --class-path backend/target/classes` probe | 4-of-5 and whitespace cases throw the exact message; 0-of-5 inactive; values unmodified | ✓ PASS |
| No `@Value` / env reads in main | `grep -rn '@Value' backend/src/main/java`; `grep -rnE 'System\.getenv\|getProperty\(\|Environment\b'` | no output | ✓ PASS |
| `app.team` gone from live files | `git grep -e 'app\.team' -e 'APP_TEAM' -- . ':(exclude).planning'` | exit 1 | ✓ PASS |
| Doc links still resolve | `bash scripts/__tests__/doc-links.test.sh` | `Results: 7 passed, 0 failed` | ✓ PASS |

### Probe Execution

Not applicable. Neither plan declares a probe, and this is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| CONF-04 | 147-01 | R2 config through an `app.r2` record; env names unchanged; exact fail-fast message; StorageConfigTest binds through the record | ✓ SATISFIED (local); deploy half is SC5 human check | Truths 1, 6-8, 11-12 |
| CONF-05 | 147-02 | Manager/viewer credentials and allowed origin through records consumed by SecurityConfig; ViewerAuthorizationTest keys unchanged; manager login still works on Cloud Run | ✓ SATISFIED (local); "login still works on Cloud Run" is SC5 human check | Truths 2, 14-17, 21 |
| CONF-06 | 147-01, 147-02 | `app.upload.dir` through one record for WebConfig and StorageConfig; WebConfig constructor injection; no `@Value` in any config class | ✓ SATISFIED | Truths 3, 9, 13, 18 |
| CONF-07 | 147-01, 147-02 | Every key in application.yml and application-prod.yml is read; `app.team.*` deleted with doc mentions | ✓ SATISFIED | Truths 4, 10, 19 |

No orphaned requirements. REQUIREMENTS.md maps exactly CONF-04..07 to Phase 147, and every one is claimed by a plan.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (none) | | | | The debt-marker scan over all 17 phase-modified files outside CLAUDE.md found no TBD/FIXME/XXX/TODO/HACK. The only `PLACEHOLDER` hits are the `UNRESOLVED_PLACEHOLDER` identifier in RequiredProperty, which is not a marker. |

Code-review findings: 6 total, 6 fixed in-phase (147-REVIEW-DISPOSITION.md, open 0). The fixer marked IN-01 "requires human verification" because the substring check became a regex. I have resolved that here: `unclosedPlaceholderTokenInAValueBinds` passes, and the two closed-placeholder rejection tests still pass at HEAD.

### Human Verification Required

#### 1. Cloud Run deploy-time check (D-10 / SC5)

**Where:** the Cloud Run frontend URL, after the next run of Actions -> Cloud Run CI/CD. Use `/login`, then `/roster`, at desktop width.
**Test:** Log in as manager with the configured secrets. Upload a photo for any player on `/roster`. In the Cloudflare dashboard (R2 -> the photos bucket), confirm the new object exists.
**Expected:** The backend boots with no `Required property ...` or `Partial R2 configuration` in the Cloud Run log. Login succeeds. The object is in the bucket, and the player's photo URL uses the R2 public URL host.
**Why human:** No test reaches the real Cloud Run login or R2 bucket.

#### 2. Confirm the five judgment-tier prohibitions

**Test:** Read the "Prohibitions" table above.
**Expected:** All five hold, as the evidence column shows.
**Why human:** Judgment-tier prohibitions get only a non-authoritative LLM verdict.

### Gaps Summary

There are no gaps. The phase goal holds in the codebase at HEAD:
- Every configuration value in `backend/src/main/java` is bound through a typed record.
- Every key in the three yml files has a named reader.
- The two unread blocks (`app.team.*`, prod `app.r2.*`) are deleted with their doc mentions.
- The full backend gate is green: 214 unit tests and 129 IT tests across 11 ITs.

The status is `human_needed`, not `passed`, for two reasons. The roadmap's own SC5 is a deploy-time human check. And the plans' judgment-tier prohibitions need a human sign-off.

Out of scope and not a gap: parts 3 and 4 of `.planning/todos/pending/2026-12-09-bind-backend-config-to-configurationproperties-and-add-the-m.md` belong to Phase 148, as both plans state.

---

_Verified: 2026-12-13T18:45:00Z_
_Verifier: Claude (gsd-verifier)_
