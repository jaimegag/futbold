---
phase: 130-backend-upgrade
verified: 2026-11-01T23:12:08Z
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
covered_digest: "v3:sha256:09616d4c3af47fcba27cdeedabd9af9bf7ee4c6e6b1cac3cae2c1a9bee16c2cb"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 17/17
  previous_verified: 2026-10-27T21:25:00Z
  staleness_cause: "covered files .github/workflows/ci-cloudrun.yml, .github/workflows/ci-railway.yml and scripts/__tests__/failsafe-binding.test.sh changed in 22ce7479 (Phase 132-01: security-scan job added to both workflows, deploy.needs extended with security-scan, two failsafe-binding corpus records re-anchored on the new needs line, one Railway header comment reworded). No other covered file changed since 99bda21a; backend/ is byte-identical to the prior verification"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
advisory:
  - finding: "DISCHARGED 2026-11-01. The prior advisory: main was ahead of production by the WR-01 pom change (5ba11a9b), so the R2 transport was proven by a local jar smoke only. 5ba11a9b shipped in the Phase 131-05 deploy (run 40697017846, sha 80c28b24, all jobs success); backend/ is identical from 80c28b24 through HEAD. On 2026-11-01 the operator re-uploaded a player photo on production /roster and reported 'Photo uploaded, observed no issues'"
    category: other
    reason: "Recorded as discharged by operator report; no action remains"
    evidence_status: "operator report 2026-11-01 (also recorded in the v6.1 milestone audit); read-only gh run view of 40697017846"
  - finding: "software.amazon.awssdk:s3 2.57.4 was published 2026-10-26T20:53Z, after Plan 02 fetched metadata the same day (2.57.3 was then the highest)"
    category: other
    reason: "D-04's contract is 'latest 2.x on the day', met by the recorded fetch. No CVE drives 2.57.4, and the CI security-scan job (added in Phase 132) is green on the 2.57.3 pom. Information only, carried forward unchanged"
    evidence_status: "Maven Central metadata read 2026-10-27"
---

# Phase 130: Backend Upgrade Verification Report

**Phase Goal:** The backend runs the latest Spring Boot 3.5.x with its dependencies and runtime base image current, and a rescan shows nothing fixable and untriaged. Spring Boot 4.0 and Spring Framework 7 stay out of scope.
**Verified:** 2026-11-01T23:12:08Z
**Status:** passed
**Re-verification:** Yes. The 2026-10-27 report (passed, 17/17) read `stale` because three covered files changed in 22ce7479 (Phase 132-01). This pass checks whether that commit regresses anything Phase 130 verified, and re-fingerprints.

## Staleness Analysis

`git diff --quiet 99bda21a HEAD` per covered file: 17 of 20 unchanged, including `backend/pom.xml`, `backend/Dockerfile`, `StorageConfig.java`, the rescan record and both trivy JSONs. `git diff --stat 99bda21a HEAD -- backend/` is empty. The three changed files all change in 22ce7479 only:

| File | Change in 22ce7479 | Touches what Phase 130 verified? |
|---|---|---|
| `ci-cloudrun.yml` | new `security-scan` job; `deploy.needs` gains `security-scan` | No. The `test-backend` job's yq node is identical to 99bda21a's. The Phase 130 comment ("silently un-gating every IT.", line 33) is still there. `deploy.needs` = all four other jobs, `deploy` has no `if:` |
| `ci-railway.yml` | same job and needs change, plus a header comment that now mentions the scan | No. Same checks as above (comment at line 42, `test-backend` node identical) |
| `failsafe-binding.test.sh` | two corpus records (`wf-deploy-drops-test-backend`, `healthy-wf-needs-reordered`) re-anchored on the new `needs:` line | No. Only the fixture-anchor text changed. The verdict functions are untouched, and both records still assert the same offender sets (`WF-DEPLOY-NEEDS-BACKEND,WF-DEPLOY-NEEDS-CLOSED`, and healthy-silent). Guard run by this verifier: `Results: 31 passed, 0 failed`, `=== FAILSAFE-BINDING PASSED ===` |

The change makes the deploy gate stricter: deploy now also waits on a trivy scan of the same pom, so it adds no route to deploying with ITs un-gated. DEP-01 and DEP-02 do not regress. The scan job also gives DEP-02 extra live evidence: Cloud Run run 40950956351 (sha 4821073b, which contains 22ce7479 and matches HEAD in `backend/` and `.github/`) ran `test-backend`, `test-frontend`, `test-scripts`, `security-scan` and `deploy`, and all five succeeded.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: the parent is the latest Spring Boot 3.5.x; `mvn -B verify` with all ten ITs green, none `@Disabled`/dropped; `mvn -B test` green (DEP-01) | ✓ VERIFIED | `backend/pom.xml:12` is still `3.5.16` (the pom is unchanged since the prior pass). The orchestrator's regression gate at HEAD on 2026-11-01 (`scratchpad/regress/backend.log`) shows `mvn -B verify` BUILD SUCCESS, banner `(v3.5.16)`, Failsafe `Tests run: 119, F0 E0 S0`. This verifier read the 10 `backend/target/failsafe-reports/TEST-*IT.xml` files (written 2026-11-01 18:07): they are exactly the ten ITs CLAUDE.md names, each with errors, failures and skipped all 0. `grep -rn @Disabled backend/src/test`: 0 |
| 2 | SC2: a rescan of backend deps and the rebuilt image shows no fixable HIGH/CRITICAL that isn't triaged not-affected with a reason; runtime base bumped or confirmed current (DEP-02) | ✓ VERIFIED | The record and both JSONs are unchanged (still only CVE-2026-47884/47890, not-affected per D-01). Added since the prior pass: `.trivyignore.yaml` scopes those same two CVEs to `pkg:maven/org.springframework/spring-webmvc@6.2.19`, with the same reachability reason. Run 40950956351's `security-scan` job, a fresh-DB trivy gate over the pom and both images, is green at a tree identical to HEAD in `backend/` |
| 3 | SC3: `failsafe-binding.test.sh` passes; the pom comment names the Failsafe version the parent pins (DEP-01) | ✓ VERIFIED | Verifier run at HEAD: 31 passed, 0 failed, PASSED. The orchestrator's log agrees. `pom.xml:185` still reads "maven-failsafe-plugin at 3.5.6" (pom unchanged) |
| 4 | SC4: after one push and Cloud Run dispatch the live site works (login, /roster, a tournament, a match, R2 photo re-upload) and startup shows Flyway V18 with no error (DEP-01) | ✓ VERIFIED | Carried forward: run 40271157275 at d995a364, plus operator approval of the five live steps on 2026-10-27. New: the WR-01 tree (5ba11a9b) shipped in run 40697017846 (80c28b24, all jobs success; 5ba11a9b is an ancestor). `backend/` is identical from there to HEAD, and the operator's 2026-11-01 production photo re-upload proves the R2 transport live on that tree |
| 5 | Plan 01 / D-13: present-tense "seven ITs" wording removed; workflows changed in comment lines only; guard verdict logic unchanged | ✓ VERIFIED | Scoped to Phase 130's own range: `git diff --stat 9c807d7b 99bda21a -- .github/` is 1+1 lines (4636880b, the comment). The later non-comment workflow change is 22ce7479, Phase 132-01's own scope, and leaves `test-backend` byte-identical (see Staleness Analysis). The guard is green, and the orchestrator's `ci-wiring` run is 41/0 |
| 6 | Plan 01 backstop: a `mvn verify` matching zero ITs still fails (failIfNoTests honored at runtime by the new Failsafe) | ✓ VERIFIED | Carried forward from the prior pass's red-check, which observed directly: exit 1, "No tests were executed!". `backend/pom.xml` is unchanged since then, so the Failsafe configuration is the same bytes |
| 7 | Plan 01 / D-03 / D-07: ROADMAP criteria 2 and 4 reworded; doc-links green in a clean worktree | ✓ VERIFIED | Carried forward. The orchestrator's HEAD regression run includes `doc-links.test.sh` (passed) |
| 8 | Plan 01 ordering edge: PlayerLastSeasonTieBreakIT green on the new Hibernate, driver and Spring versions | ✓ VERIFIED | `TEST-com.futbold.player.PlayerLastSeasonTieBreakIT.xml` from the 2026-11-01 HEAD run: tests 1, errors 0, failures 0, skipped 0 |
| 9 | Plan 02 / D-04: s3 and url-connection-client in lockstep at the latest 2.x; socket factory at the latest 1.x; no major crossed | ✓ VERIFIED | The pom is unchanged; the prior evidence holds. See advisory (2.57.4) |
| 10 | Plan 02 / D-06: netty-nio-client excluded, no io.netty artifact | ✓ VERIFIED | The pom is unchanged; the prior tree and JSON evidence holds |
| 11 | Plan 02 / D-05: Testcontainers BOM import settled on evidence | ✓ VERIFIED | The pom is unchanged; the prior evidence holds |
| 12 | Plan 02 / DEP-02: each in-major HIGH/CRITICAL residual reached by a commented BOM override | ✓ VERIFIED | The pom is unchanged. CI `security-scan` is green on it (run 40950956351) |
| 13 | Plan 02 / D-06-D-07 pre-deploy half: the packaged jar boots with the R2 branch active and no netty | ✓ VERIFIED | Carried forward (local jar smoke at the same backend tree). The live photo re-upload on 2026-11-01 now also proves it in production |
| 14 | Plan 03 / D-03: 130-RESCAN.md uses Phase 129's record shape for both targets; JSON beside it; 129 files frozen | ✓ VERIFIED | `130-RESCAN.md` and both JSONs are unchanged since 99bda21a. The prior gap closure (bc531545) stands |
| 15 | Plan 03 / D-01: CVE-2026-47884/47890 not-affected with reasons naming the grep classes, no view-tech dependency, 6.2.20 Enterprise-only, 7.0.9 the only OSS fix | ✓ VERIFIED | The record is unchanged, and `.trivyignore.yaml` restates all four elements in its two `statement`s. `backend/src` is unchanged since the prior grep |
| 16 | Plan 03 / D-08: floating tags unpinned; digests recorded; image built with `--pull`, never pushed; no CVE-2026-111497 | ✓ VERIFIED | `backend/Dockerfile` and the image JSON are unchanged; the prior evidence holds |
| 17 | Plan 04 / D-09: one push of main and one Cloud Run dispatch on the pushed sha; no Railway run; no workflow edit | ✓ VERIFIED | Scoped to Phase 130: the only `.github/` commit in 9c807d7b..99bda21a is 4636880b (comment). The newest `ci-railway.yml` run is still 38921799678 (2026-10-16), so no Railway run since. The later Cloud Run dispatches and the 22ce7479 workflow edit belong to Phases 131/132 |

**Score:** 17/17 truths verified (0 present, behavior-unverified)

### Prohibitions (ADR-550)

| Plan | Prohibition | Tier | Verdict | Evidence |
|---|---|---|---|---|
| 01, 02 | No IT disabled/skipped/quarantined to get green | test | ✓ held | `ledger_offenders` is in the guard, green at HEAD (this verifier's run). HEAD reports: 10/10, 0 skipped. `@Disabled` count 0 |
| 01 | No parsed Failsafe node change | test | ✓ held | The pom is unchanged since the prior pass. Guard closed key sets green |
| 01 | No non-comment workflow change | test | ✓ held | Phase 130's own range is comment-only. 22ce7479 is Phase 132's change and leaves the guard green (WF-RUN-BODY, WF-DEPLOY-NEEDS-CLOSED) |
| 01, 02 | No Boot 4 / Framework 7 / Java change / any major move | test | ✓ held | The pom is unchanged: 3.5.16, Java 21, spring-webmvc 6.2.19 (also the purl `.trivyignore.yaml` pins) |
| 03 | 129 record and JSON unedited | test | ✓ held | Carried forward. No 129 directory change in 99bda21a..HEAD |
| 03 | Rescan image never pushed or registry-tagged | test | ✓ held | Carried forward |
| 04 | No Railway dispatch, no workflow edit for green | test | ✓ held | Truth 17 |
| 04 | No GCP identity value in tracked files | test | ✓ held | `identity-scrub.test.sh` is in the orchestrator's 2026-11-01 HEAD run, passed |
| 02 | Don't chase another netty puller with more exclusions | judgment | ✓ held, human-resolved | Unchanged pom |
| 03 | No not-affected without an affirmative reachability note | judgment | ✓ held, human-resolved | Unchanged record. The ignore-file statements carry the same note |
| 04 | No push/dispatch from the headless executor | judgment | ✓ held, human-resolved | Carried forward (130-04-SUMMARY) |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `backend/pom.xml` | parent 3.5.16, Failsafe comment 3.5.6, explicit bumps, exclusions, overrides | ✓ VERIFIED | Unchanged; built, tested and scanned at HEAD |
| `backend/Dockerfile` | floating tags, brotli-libs upgrade line | ✓ VERIFIED | Unchanged; deployed in run 40950956351 |
| `.planning/ROADMAP.md` | SC2/SC4 reworded | ✓ VERIFIED | Carried forward |
| `.github/workflows/ci-cloudrun.yml`, `ci-railway.yml` | Phase 130's comment-only change | ✓ VERIFIED | The comment is still present. The later security-scan addition leaves `test-backend` identical |
| `scripts/__tests__/failsafe-binding.test.sh` | IT-count prose only (Phase 130) | ✓ VERIFIED | 31/31 green after 22ce7479's re-anchor |
| `130-RESCAN.md` | rescan record | ✓ VERIFIED | Unchanged |
| `130-trivy-backend-deps.json`, `130-trivy-backend-image.json` | rescan evidence | ✓ VERIFIED | Unchanged |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `backend/pom.xml` | `failsafe-binding.test.sh` | yq parse of the Failsafe node | ✓ WIRED | Guard green at HEAD |
| `ci-cloudrun.yml` | `failsafe-binding.test.sh` | WF-RUN-BODY / WF-DEPLOY-NEEDS rules | ✓ WIRED | Guard green on the four-element `needs` |
| `backend/pom.xml` | `StorageConfig.java` | sync S3Client over `UrlConnectionHttpClient.create()` | ✓ WIRED | Both unchanged. Proven live by the 2026-11-01 photo re-upload |
| `local/130/trivy-db.json` | `130-RESCAN.md` | DB UpdatedAt snapshot | ✓ WIRED | Carried forward |
| `130-RESCAN.md` | `129-trivy-backend-*.json` | Diff counts | ✓ WIRED | Carried forward |
| `ci-cloudrun.yml` | `backend/pom.xml` | test-backend `mvn verify` (+ security-scan since 132) → deploy | ✓ WIRED | Run 40950956351: all five jobs success |

### Data-Flow Trace (Level 4)

Not applicable: no rendered dynamic data was added or changed. The one runtime data path this phase touched (R2 photo upload) is proven live on the current backend tree (operator, 2026-11-01).

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Full backend gate at HEAD | orchestrator's `mvn -B verify` (2026-11-01, not re-run); report files read by verifier | BUILD SUCCESS; 119 IT; 10 reports clean | ✓ PASS |
| Failsafe guard after 22ce7479 | `bash scripts/__tests__/failsafe-binding.test.sh` | 31 passed, 0 failed (16s) | ✓ PASS |
| test-backend job unchanged | `yq '.jobs.test-backend'` at 99bda21a vs HEAD, both workflows | identical | ✓ PASS |
| Deploy gated on all jobs | `yq '.jobs.deploy.needs'`, `has("if")` | all four other jobs; no `if` | ✓ PASS |
| Live deploy with new gate | `gh run view 40950956351` | 5/5 jobs success | ✓ PASS |
| WR-01 tree shipped | `gh run view 40697017846`; `merge-base --is-ancestor 5ba11a9b 80c28b24` | success; ancestor | ✓ PASS |

### Probe Execution

Not applicable: no `scripts/*/tests/probe-*.sh` is declared or implied by this phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| DEP-01 | 130-01, 02, 03, 04 | Backend runs the latest Spring Boot 3.5.x; `mvn -B verify` green with all ten ITs | ✓ SATISFIED | Truths 1, 3, 4, 6, 8. Production runs the HEAD backend tree. HEAD verify is green |
| DEP-02 | 130-01, 02, 03, 04 | Backend deps and base image bumped so a rescan shows no untriaged fixable HIGH/CRITICAL | ✓ SATISFIED | Truths 2, 9-16. The CI security-scan gate is now green on the same pom and images |

No orphaned requirements: REQUIREMENTS.md maps only DEP-01 and DEP-02 to Phase 130 (both `Complete`), and every plan claims both.

### Anti-Patterns Found

None. The 22ce7479 lines in covered files carry no TBD/FIXME/XXX/TODO/HACK markers.

### Human Verification Required

None outstanding. SC4's live steps were approved on 2026-10-27. The one remaining live check, an R2 photo re-upload on the WR-01 tree, was done by the operator on 2026-11-01 ("Photo uploaded, observed no issues").

### Gaps Summary

No gaps and no regressions. The report went stale only because Phase 132-01 (22ce7479) added a `security-scan` job, extended `deploy.needs`, and re-anchored two guard fixtures. None of that touches the `test-backend` job, the Failsafe binding, the pom or the backend tree, and the guard stays 31/31 green. The prior WR-01 advisory is discharged by the operator's live photo re-upload on 2026-11-01, on the tree shipped in run 40697017846.

---

_Verified: 2026-11-01T23:12:08Z_
_Verifier: Claude (gsd-verifier)_
