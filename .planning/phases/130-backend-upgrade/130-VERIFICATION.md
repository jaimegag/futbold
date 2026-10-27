---
phase: 130-backend-upgrade
verified: 2026-10-27T21:25:00Z
status: passed
score: 17/17 must-haves verified
covered_files:
  - ".github/workflows/ci-cloudrun.yml"
  - ".github/workflows/ci-railway.yml"
  - ".planning/phases/130-backend-upgrade/130-01-PLAN.md"
  - ".planning/phases/130-backend-upgrade/130-01-SUMMARY.md"
  - ".planning/phases/130-backend-upgrade/130-02-PLAN.md"
  - ".planning/phases/130-backend-upgrade/130-02-SUMMARY.md"
  - ".planning/phases/130-backend-upgrade/130-03-PLAN.md"
  - ".planning/phases/130-backend-upgrade/130-03-SUMMARY.md"
  - ".planning/phases/130-backend-upgrade/130-04-PLAN.md"
  - ".planning/phases/130-backend-upgrade/130-04-SUMMARY.md"
  - ".planning/phases/130-backend-upgrade/130-CONTEXT.md"
  - ".planning/phases/130-backend-upgrade/130-RESCAN.md"
  - ".planning/phases/130-backend-upgrade/130-REVIEW-DISPOSITION.md"
  - ".planning/phases/130-backend-upgrade/130-trivy-backend-deps.json"
  - ".planning/phases/130-backend-upgrade/130-trivy-backend-image.json"
  - "backend/Dockerfile"
  - "backend/pom.xml"
  - "backend/src/main/java/com/futbold/storage/StorageConfig.java"
  - "scripts/__tests__/README.md"
  - "scripts/__tests__/failsafe-binding.test.sh"
covered_digest: "v3:sha256:2efdde558c66be4c70adab0ad695e84e68e3bafc05ece6476e54505f2b5be762"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 16/17
  gaps_closed:
    - "D-03 (Plan 03): 130-RESCAN.md backend-image section. Commit 00366042 put back the table header and delimiter rows above the two spring-webmvc rows, and reworded the Scope sentence: it now says the OS-package layer has no remaining finding"
  gaps_remaining: []
  regressions: []
advisory:
  - finding: "main is ahead of production by the WR-01 pom change (apache5-client exclusion, httpcore5/httpclient5 overrides deleted, one comment). The live proof (SC4, operator-approved 2026-10-27) is for the pushed tree f468e8a5"
    category: other
    reason: "Operator decision 'fix now, no redeploy' on record in 130-REVIEW-DISPOSITION.md. The change does not alter the Boot version (DEP-01's subject), and the HEAD jar was re-smoked by this verifier with the R2 branch active (S3Client built over UrlConnectionHttpClient, no apache5/httpclient5 jar in BOOT-INF/lib, Flyway v18, Started, http=401, 0 WARN). Recommend one R2 photo re-upload after the next Cloud Run deploy (Phase 131 or 132) to prove the transport live on the new tree"
    evidence_status: "local jar smoke at HEAD; not live"
  - finding: "software.amazon.awssdk:s3 2.57.4 was published 2026-10-26T20:53Z, after Plan 02 fetched metadata the same day (2.57.3 was then the highest)"
    category: other
    reason: "D-04's contract is 'latest 2.x on the day', met by the recorded fetch. No CVE drives 2.57.4 (the independent rescan shows no awssdk finding). Information only"
    evidence_status: "Maven Central metadata read 2026-10-27"
---

# Phase 130: Backend Upgrade Verification Report

**Phase Goal:** The backend runs the latest Spring Boot 3.5.x with its dependencies and runtime base image current, and a rescan shows nothing fixable and untriaged. Spring Boot 4.0 and Spring Framework 7 stay out of scope.
**Verified:** 2026-10-27T21:25:00Z
**Status:** passed
**Re-verification:** Yes. This follows the gap-closure commit 00366042 (docs only). The first pass, at 3ae6154a, returned gaps_found 16/17

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: the parent is the latest Spring Boot 3.5.x; `mvn -B verify` with all ten ITs green, none `@Disabled`/dropped; `mvn -B test` green (DEP-01) | ✓ VERIFIED | `backend/pom.xml:12` is `3.5.16`. Maven Central metadata read today (2026-10-27): the highest 3.5.x is still 3.5.16. Verifier ran `mvn -B clean verify` at HEAD 3ae6154a with Docker up: BUILD SUCCESS, Surefire `Tests run: 201, F0 E0 S0`, Failsafe `Tests run: 119, F0 E0 S0`, exactly 10 `TEST-*IT.xml` (the ten CLAUDE.md names), each errors/failures/skipped 0. `grep @Disabled backend/src/test`: none. `git diff fcaece6e HEAD -- backend/src/test backend/src/main` is empty |
| 2 | SC2: a rescan of backend deps and the rebuilt image shows no fixable HIGH/CRITICAL that isn't triaged not-affected with a reason; runtime base bumped or confirmed current (DEP-02) | ✓ VERIFIED | jq over both committed JSON files: only CVE-2026-47884 and CVE-2026-47890 (spring-webmvc 6.2.19, CRITICAL, fix 7.0.9). Both are not-affected in 130-RESCAN.md with reachability reasons. Independent `trivy fs` of the HEAD pom by this verifier (same DB snapshot, 180 packages) gives the same two. The image JSON's ImageID equals the local `futbold-backend:rescan` id (built after WR-01), and brotli-libs is 1.2.1-r0. Registry check today: `eclipse-temurin:21-jre-alpine` resolves to `sha256:b48e02e0…`, the digest recorded, so the base is confirmed current |
| 3 | SC3: `failsafe-binding.test.sh` passes; the pom comment names the Failsafe version the parent pins (DEP-01) | ✓ VERIFIED | Guard run: `Results: 31 passed, 0 failed`, `=== FAILSAFE-BINDING PASSED ===`. `spring-boot-dependencies-3.5.16.pom` sets `maven-failsafe-plugin.version` 3.5.6, and the pom comment reads "maven-failsafe-plugin at 3.5.6". yq JSON of the Failsafe plugin node is identical to fcaece6e's |
| 4 | SC4: after one push and Cloud Run dispatch the live site works (login, /roster, a tournament, a match, R2 photo re-upload) and startup shows Flyway V18 with no error (DEP-01) | ✓ VERIFIED | Read-only `gh run view 40271157275`: `Cloud Run CI/CD\|workflow_dispatch\|success\|f468e8a5…`, all four jobs success. f468e8a5 is on origin/main and equals `local/130/pushed_sha.txt`. Startup log (local, gitignored) shows `(v3.5.16)`, `Successfully validated 18 migrations`, `Current version of schema "public": 18`, `Started FutboldApplication`, and 0 error/exception lines. Operator approved the five live steps, the R2 re-upload included, on 2026-10-27 (130-04-SUMMARY Task 3). This was already human-approved and is not re-raised |
| 5 | Plan 01 / D-13: present-tense "seven ITs" wording removed; workflows changed in comment lines only; guard verdict logic unchanged | ✓ VERIFIED | `git diff fcaece6e HEAD -- .github/` is two lines, both the comment "silently un-gating every IT." Guard 31/31 green. `ci-wiring` 41/41 green |
| 6 | Plan 01 backstop: a `mvn verify` matching zero ITs still fails (failIfNoTests honored at runtime by the new Failsafe) | ✓ VERIFIED | Direct observation in a scratch copy of `backend/` with every `*IT.java` deleted: `mvn -B -o verify` exits 1 with `maven-failsafe-plugin:3.5.6:integration-test … No tests were executed!`. Scratch copy removed |
| 7 | Plan 01 / D-03 / D-07: ROADMAP criteria 2 and 4 reworded; doc-links green in a clean worktree | ✓ VERIFIED | ROADMAP Phase 130 SC2 names `130-RESCAN.md` and SC4 names the R2 photo re-upload. `doc-links.test.sh` in a detached worktree at HEAD prints `=== DOC-LINKS PASSED ===`. Worktree removed |
| 8 | Plan 01 ordering edge: PlayerLastSeasonTieBreakIT green on the new Hibernate, driver and Spring versions | ✓ VERIFIED | `TEST-com.futbold.player.PlayerLastSeasonTieBreakIT.xml`: tests 1, errors 0, failures 0, skipped 0 (verifier run) |
| 9 | Plan 02 / D-04: s3 and url-connection-client in lockstep at the latest 2.x; socket factory at the latest 1.x; no major crossed | ✓ VERIFIED | pom: both awssdk at 2.57.3, socket factory 1.30.2 (the Maven Central `release` today). Tree confirms. See advisory: 2.57.4 shipped later on the fetch day |
| 10 | Plan 02 / D-06: netty-nio-client excluded, no io.netty artifact | ✓ VERIFIED | `dependency:tree`: io.netty count 0, netty-nio-client 0. Both trivy JSONs have no io.netty package. Only the shaded `io.grpc:grpc-netty-shaded:1.83.0` (via the Cloud SQL connector) remains, and it was left alone per D-06 |
| 11 | Plan 02 / D-05: Testcontainers BOM import settled on evidence | ✓ VERIFIED | Boot 3.5.16 BOM `testcontainers.version` 1.21.4, the latest 1.x. The pom has no `<dependencyManagement>`, and the tree shows `junit-jupiter`/`postgresql` at 1.21.4 |
| 12 | Plan 02 / DEP-02: each in-major HIGH/CRITICAL residual reached by a commented BOM override | ✓ VERIFIED | Four overrides remain (tomcat 10.1.61, jackson-bom 2.21.8, postgresql 42.7.14, log4j2 2.25.5), each above its BOM value and each commented with its CVEs and a drop condition. The tree resolves all four. The two httpcomponents overrides were replaced by the WR-01 `apache5-client` exclusion, and the tree shows no client5/core5 artifact |
| 13 | Plan 02 / D-06-D-07 pre-deploy half: the packaged jar boots with the R2 branch active and no netty | ✓ VERIFIED | Verifier re-ran at HEAD: ephemeral postgres:16 on 127.0.0.1:55434, five dummy `R2_*` vars, `(v3.5.16)`, `Successfully applied 18 migrations … now at v18`, `Started FutboldApplication`, `http=401` on `/api/players`, 0 WARN. `BOOT-INF/lib` has `url-connection-client-2.57.3.jar` and no apache5/httpclient5/netty-nio jar. Container and process removed |
| 14 | Plan 03 / D-03: 130-RESCAN.md uses Phase 129's record shape, grouping, row order, carrier and empty rules unchanged for both targets; JSON beside it; 129 files frozen | ✓ VERIFIED (gap closed) | Commit 00366042 changes `130-RESCAN.md` only (+3/-1; no backend, `.github` or scripts change). Both target sections now carry the `\| Severity \| Package \| … \| Reason \|` header plus delimiter (lines 114 and 129), as all four 129 sections do. Line 121 no longer claims an alpine row: "the OS-package layer … has no remaining finding (its one row, brotli-libs, was fixed in the phase)". Record re-check per target: header 1, rows 2, JSON vulnerabilities 2, undispositioned CRITICAL/HIGH 0 in both. 129 directory unchanged since fcaece6e |
| 15 | Plan 03 / D-01: CVE-2026-47884/47890 not-affected with reasons naming the grep classes, no view-tech dependency, 6.2.20 Enterprise-only, 7.0.9 the only OSS fix | ✓ VERIFIED | Both rows carry all four elements in both targets. Verifier re-ran `grep -rnE 'XsltView\|SseEmitter\|FragmentsRendering\|ServerSentEvent' backend/src`: exit 1, no match. The pom has 0 thymeleaf/freemarker/mustache/groovy-templates/jasper mentions |
| 16 | Plan 03 / D-08: floating tags unpinned; digests recorded; image built with `--pull`, never pushed; no CVE-2026-111497 | ✓ VERIFIED | The Dockerfile keeps both floating tags and adds the user-authorized `apk upgrade --no-cache brotli-libs` line (D-02 checkpoint decision) with a drop condition. Local image RepoDigests is a bare `futbold-backend@sha256:…` (no registry host). The image JSON has brotli-libs 1.2.1-r0 and no CVE-2026-111497 |
| 17 | Plan 04 / D-09: one push of main and one Cloud Run dispatch on the pushed sha; no Railway run; no workflow edit | ✓ VERIFIED | Run 40271157275 headSha = pushed sha. `gh run list --workflow ci-railway.yml`: newest run is 2026-10-16 (e1b40266), so none for this phase. No `.github/` commit after dfe11220 (Plan 01's comment edit) |

**Score:** 17/17 truths verified (0 present, behavior-unverified)

### Prohibitions (ADR-550)

| Plan | Prohibition | Tier | Verdict | Evidence |
|---|---|---|---|---|
| 01, 02 | No IT disabled/skipped/quarantined to get green | test | ✓ held | Enforcement wired: the guard's `ledger_offenders`, run green, plus `failIfNoTests` (red-checked, truth 6). Verifier run: 10/10 reports, 0 skipped. No `@Disabled`. Test tree unchanged since fcaece6e |
| 01 | No parsed Failsafe node change | test | ✓ held | Guard closed key sets green; yq node diff empty |
| 01 | No non-comment workflow change | test | ✓ held | Guard WF-RUN-BODY green; the diff is two comment lines |
| 01, 02 | No Boot 4 / Framework 7 / Java change / any major move | test | ✓ held | Parent 3.5.16, `java.version` 21, spring-webmvc 6.2.19, TC 1.21.4, awssdk 2.x, connector 1.x (direct tree read) |
| 03 | 129 record and JSON unedited | test | ✓ held | `git diff --quiet fcaece6e HEAD` on the 129 directory |
| 03 | Rescan image never pushed or registry-tagged | test | ✓ held | RepoDigests local-only name |
| 04 | No Railway dispatch, no workflow edit for green | test | ✓ held | Truth 17 |
| 04 | No GCP identity value in tracked files | test | ✓ held | `identity-scrub.test.sh`: 45 passed, 0 failed |
| 02 | Don't chase another netty puller with more exclusions | judgment | ✓ held, human-resolved | grpc-netty-shaded left in place. The later `apache5-client` exclusion is not a netty puller: it was the operator's WR-01 decision (130-REVIEW-DISPOSITION.md) |
| 03 | No not-affected without an affirmative reachability note | judgment | ✓ held, human-resolved | Both not-affected rows are the D-01 rows the user decided at discuss (130-CONTEXT D-01), with the grep re-run by this verifier. brotli went to the D-02 checkpoint instead (the user chose fix-in-phase) |
| 04 | No push/dispatch from the headless executor | judgment | ✓ held, human-resolved | Plan 04 Task 1 was a `checkpoint:human-action` done by the interactive session/operator (130-04-SUMMARY) |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `backend/pom.xml` | parent 3.5.16, Failsafe comment 3.5.6, explicit bumps, exclusions, overrides | ✓ VERIFIED | Substantive and live (built, tested, scanned) |
| `backend/Dockerfile` | floating tags, brotli-libs upgrade line | ✓ VERIFIED | Built into the scanned image and deployed |
| `.planning/ROADMAP.md` | SC2/SC4 reworded | ✓ VERIFIED | Contains `130-RESCAN.md` and the R2 re-upload |
| `.github/workflows/ci-cloudrun.yml`, `ci-railway.yml` | comment-only change | ✓ VERIFIED | Contain "silently un-gating every IT." |
| `scripts/__tests__/failsafe-binding.test.sh` | IT-count prose only | ✓ VERIFIED | 31/31 green |
| `130-RESCAN.md` | rescan record | ✓ VERIFIED | Both target tables have their header; the stale sentence was fixed in 00366042 |
| `130-trivy-backend-deps.json`, `130-trivy-backend-image.json` | rescan evidence | ✓ VERIFIED | Consistent with HEAD (independent rescan, image id match) |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `backend/pom.xml` | `failsafe-binding.test.sh` | yq parse of the Failsafe node | ✓ WIRED | Guard green on HEAD pom |
| `ci-cloudrun.yml` | `failsafe-binding.test.sh` | WF-RUN-BODY comment-stripped compare | ✓ WIRED | Guard green |
| `backend/pom.xml` | `StorageConfig.java` | sync S3Client over `UrlConnectionHttpClient.create()` | ✓ WIRED | `StorageConfig.java:80`. Jar smoke with the R2 branch boots |
| `local/130/trivy-db.json` | `130-RESCAN.md` | DB UpdatedAt snapshot | ✓ WIRED | Cache metadata UpdatedAt 2026-10-26T01:20:01Z / Java 2026-10-25T00:59:20Z equals the record |
| `130-RESCAN.md` | `129-trivy-backend-*.json` | Diff counts | ✓ WIRED | Diff lines present (125→2, 126→2) |
| `ci-cloudrun.yml` | `backend/pom.xml` | test-backend `mvn verify` → deploy | ✓ WIRED | Run 40271157275 all four jobs success |

### Data-Flow Trace (Level 4)

Not applicable: no rendered dynamic data was added or changed. The one runtime data path this phase touched (R2 photo upload) was proven live by the operator on the deployed tree.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Full backend gate at HEAD | `mvn -B clean verify` (Docker) | BUILD SUCCESS; 201 unit, 119 IT, 10 reports clean | ✓ PASS |
| Zero-IT verify fails | scratch copy, ITs deleted, `mvn -B -o verify` | exit 1, "No tests were executed!" | ✓ PASS |
| Failsafe guard | `bash scripts/__tests__/failsafe-binding.test.sh` | 31 passed, 0 failed | ✓ PASS |
| Doc links, clean checkout | worktree at HEAD, `doc-links.test.sh` | DOC-LINKS PASSED | ✓ PASS |
| Identity scrub / CI wiring | the two suites | 45/45, 41/41 | ✓ PASS |
| Rescan at HEAD | `trivy fs --scanners vuln --skip-db-update --skip-java-db-update backend/pom.xml` | only the two D-01 CRITICALs | ✓ PASS |
| Jar boot, R2 branch, HEAD | ephemeral postgres:16 plus dummy R2 vars | v18, Started, 401, 0 WARN | ✓ PASS |
| Latest 3.5.x today | Maven Central metadata | 3.5.16 highest | ✓ PASS |
| Base current today | `docker buildx imagetools inspect eclipse-temurin:21-jre-alpine` | `sha256:b48e02e0…` (as recorded) | ✓ PASS |

### Probe Execution

Not applicable: no `scripts/*/tests/probe-*.sh` is declared or implied by this phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| DEP-01 | 130-01, 02, 03, 04 | Backend runs the latest Spring Boot 3.5.x; `mvn -B verify` green with all ten ITs | ✓ SATISFIED | Truths 1, 3, 4, 6, 8. Production runs 3.5.16 (startup log). HEAD verify green, re-run by the verifier. The post-deploy WR-01 delta leaves the Boot version unchanged (advisory) |
| DEP-02 | 130-01, 02, 03, 04 | Backend deps and base image bumped so a rescan shows no untriaged fixable HIGH/CRITICAL | ✓ SATISFIED | Truths 2, 9-16 |

No orphaned requirements: REQUIREMENTS.md maps only DEP-01 and DEP-02 to Phase 130, and every plan claims both.

### Anti-Patterns Found

None open. The first pass found two warnings in `130-RESCAN.md`: the backend-image table had no header or delimiter row, and line 121 described an alpine row that no longer existed. Commit 00366042 fixed both. No TBD/FIXME/XXX/TODO/HACK markers in any file this phase modified.

### Human Verification Required

None outstanding. The live checks (login, `/roster`, a tournament, a match, R2 photo re-upload) were approved by the operator on 2026-10-27 (130-04-SUMMARY, Task 3) and are recorded as satisfied (SC4).

### Gaps Summary

No gaps remain. The DEP-01 and DEP-02 substance was checked independently of the SUMMARYs:
- Boot 3.5.16 is still the newest 3.5.x today.
- The HEAD tree passes `mvn -B clean verify`, with all ten ITs, in this verifier's own run.
- The zero-IT safety net was red-checked.
- An independent trivy rescan of the HEAD pom shows only the two Spring 7-only spring-webmvc CRITICALs, triaged not-affected per D-01.
- The base image digest is current.
- Production booted 3.5.16 at Flyway V18, and the operator approved the live flows.

The one docs gap from the first pass, the rescan record's backend-image table shape and a stale sentence, was closed by 00366042. That commit touches only `130-RESCAN.md`, so the earlier gate runs still hold for the code.

Advisory, not blocking: main is ahead of production by the WR-01 pom change, per the operator's "fix now, no redeploy" decision. This verifier re-proved the HEAD jar boots with the R2 branch active. One photo re-upload after the next Cloud Run deploy would close the live-transport question for the new tree.

---

_Verified: 2026-10-27T21:25:00Z_
_Verifier: Claude (gsd-verifier)_
