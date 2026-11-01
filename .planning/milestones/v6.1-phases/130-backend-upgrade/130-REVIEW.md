---
phase: 130-backend-upgrade
reviewed: 2026-10-27T00:00:00Z
depth: standard
files_reviewed: 5
files_reviewed_list:
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml
  - backend/Dockerfile
  - backend/pom.xml
  - scripts/__tests__/failsafe-binding.test.sh
findings:
  critical: 0
  warning: 1
  info: 2
  total: 3
status: issues_found
---

# Phase 130: Code Review Report

**Reviewed:** 2026-10-27
**Depth:** standard
**Files Reviewed:** 5
**Status:** issues_found

## Summary

Scope: `git diff 50c2609b..HEAD` over the five files. That covers the Spring Boot 3.5.16 parent, the AWS SDK 2.57.3 and postgres-socket-factory 1.30.2 bumps, the `netty-nio-client` exclusion, the dropped `testcontainers-bom` import, six BOM property overrides, the Dockerfile `apk upgrade --no-cache brotli-libs` line, and rewording in comments and messages.

Checked against real artifacts, not taken on trust:

- **Overrides are above the parent.** `spring-boot-dependencies-3.5.16.pom` in `~/.m2` manages tomcat 10.1.55, jackson-bom 2.21.4, postgresql 42.7.11, log4j2 2.24.3, httpcore5 5.3.6, httpclient5 5.5.2 and testcontainers 1.21.4. Every override sits above its managed value, as the pom comment says.
- **Override property names take effect.** `mvn -o dependency:tree` resolves tomcat-embed-* 10.1.61, jackson-core 2.21.8, postgresql 42.7.14, log4j-api and log4j-to-slf4j 2.25.5, httpcore5 and httpcore5-h2 5.4.4, httpclient5 5.6.5, and Testcontainers 1.21.4 throughout. So D-05's drop branch is correct.
- **CVE comments are accurate.** Checked against `129-trivy-backend-deps.json`: the three Tomcat CRITICALs are fixed in 10.1.58. Jackson has five HIGH and six MEDIUM ids above 2.21.4, last fixed in 2.21.7. Log4j's only fix lines are 2.25.5 and 2.26.1. The httpclient5 5.6.5 parent declares `httpcore.version` 5.4.4, which matches the "5.6 line pairs with httpcore5 5.4" claim.
- **The netty exclusion is safe.** No `io.netty` artifact remains (only gRPC's shaded jar, which D-06 covers). `StorageConfig.buildS3Client()` passes `UrlConnectionHttpClient.create()` explicitly, so having several sync HTTP implementations on the classpath cannot trigger the SDK's "multiple HTTP implementations" failure. No `S3AsyncClient` is used anywhere.
- **The Failsafe comment version is right.** The pom comment now names Failsafe 3.5.6, and the parent's `maven-failsafe-plugin.version` is 3.5.6.
- **The Dockerfile line works and degrades safely.** Probed in `eclipse-temurin:21-jre-alpine`: `apk upgrade --no-cache brotli-libs` exits 0. Run on a package that is not installed, `apk upgrade` installs nothing and exits 0. So the line becomes a harmless no-op once the base catches up, or if it ever stops shipping brotli-libs.
- **The guard still passes.** `bash -n` is clean, and the suite run gives `Results: 31 passed, 0 failed` and `FAILSAFE-BINDING PASSED`. No test or script asserts on the reworded message text.

No correctness or security defect was found in the change set. One maintainability gap: the reason the phase gives for excluding Netty applies equally to a second unused transport, which the phase kept and patched instead. There are also two small prose items.

## Warnings

### WR-01: `apache5-client` is unused, just like Netty, but it was kept and patched with two hand-maintained BOM overrides

**File:** `backend/pom.xml:39-48` (overrides), `backend/pom.xml:135-147` (s3 dependency)
**Issue:** AWS SDK 2.57.3 makes `s3` pull `software.amazon.awssdk:apache5-client` at runtime (tree: `s3 -> apache5-client:2.57.3:runtime -> httpclient5 / httpcore5 / httpcore5-h2`). The app never uses it, because `StorageConfig` pins `UrlConnectionHttpClient`. That is exactly the reason the pom gives for excluding `netty-nio-client` ("the async Netty engine is dead weight"). Instead of excluding it, the phase added two property overrides, `httpcore5.version` 5.4.4 and `httpclient5.version` 5.6.5. Their only job is to clear CVEs in a client that is never constructed.

Each override is a permanent manual obligation. Each has a "drop once the parent's BOM manages X or later" condition that nothing enforces. On a future parent bump that manages a higher httpcore5 or httpclient5, each one silently turns into a downgrade (see IN-01). Excluding the unused client removes both overrides, and removes httpcomponents-5 findings from every future scan, which is the stated reason for D-06. D-06's "report rather than chase with more exclusions" applies to netty pulled in by *another* dependency. It is not a decision to keep this second SDK transport.

**Fix:** Add a second exclusion beside the netty one and delete the two overrides and their comments:
```xml
<exclusion>
  <groupId>software.amazon.awssdk</groupId>
  <artifactId>apache5-client</artifactId>
</exclusion>
```
Then confirm that `mvn -B dependency:tree -Dincludes=org.apache.httpcomponents.client5,org.apache.httpcomponents.core5` prints nothing, and that `mvn -B test` passes. Because the R2 transport shape does not change (it is still `UrlConnectionHttpClient`), D-07's live re-upload is not invalidated. A rescan of backend-deps should then show the same two spring-webmvc rows and nothing else. If the operator wants to keep the client instead, record that choice and its reason in `130-RESCAN.md` as a named residual.

## Info

### IN-01: Nothing tells someone bumping the parent to revisit the six overrides, and a stale override becomes a silent downgrade

**File:** `backend/pom.xml:11` (parent `<version>`), `backend/pom.xml:24-26`
**Issue:** The overrides' drop rule ("Drop an override once the parent's BOM manages that version or later, otherwise it would pin the build below a future parent") is written in `<properties>`. A future parent bump edits only line 11. If, say, Boot 3.5.17 manages tomcat 10.1.62, the build stays at 10.1.61 with no warning, which could bring back a CVE the newer parent fixed. This is the dependency-bump accident class from calibration rule 1, so it passes that screen. A static guard for it would be new hardening under rule 2(a), so only the cheap prose fix is proposed.
**Fix:** Add a one-line comment on the parent version, where the bump actually happens, for example `<!-- Bumping this? Re-check every *.version override under <properties>; drop any the new BOM meets or exceeds. -->`. If WR-01 is fixed, the list to re-check shrinks from six to four.

### IN-02: The prose sweep from "seven" to "every IT" missed the guard's README

**File:** `scripts/__tests__/README.md:239`
**Issue:** The phase reworded the present-tense "seven-container" and "seven ITs" wording in the guard's comments and offender messages, in the pom comment, and in both workflows. The README paragraph that describes the same `POM-EXEC-CONFIG` rule still says "this would double the seven-container Testcontainers run", and CLAUDE.md lists ten ITs. Other remaining mentions of "seven" are dated historical records, which is correct: the workflows' `2026-08-24 ... took all seven ITs down`, `ci-classify-backend-failure.sh:9`, and CLAUDE.md's D-01/D-02 measurement. This one is not dated, so it is a known-wrong sentence and falls under cheap prose fixes.
**Fix:** Change it to "this would double the full Testcontainers IT run", which mirrors the new wording at `failsafe-binding.test.sh:383`.

---

_Reviewed: 2026-10-27_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
