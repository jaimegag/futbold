---
phase: 130-backend-upgrade
plan: 01
subsystem: infra
tags: [spring-boot, maven, failsafe, trivy, testcontainers]
status: complete

requires:
  - phase: 129-security-baseline-review-policy
    provides: DEP-01 / DEP-02 worklists and triage rules R1-R3
provides:
  - backend parent at spring-boot-starter-parent 3.5.16, unit suite and all ten ITs green
  - pom Failsafe comment naming the effective Failsafe version (3.5.6)
  - stale present-tense IT count removed from 12 comment/message lines
  - ROADMAP Phase 130 criteria 2 and 4 reworded (D-03, D-07)
  - the phase's one trivy DB snapshot and the post-parent residual list (Plan 02 input)
affects: [130-02, 130-03, 130-04]

actuals:
  tokens: 2470
  tasks: 3
  commits: 2
plan_head_before: 91320079d6cefabbe7c799cfbbb4eea429f65135
plan_head_after: 4636880b9bdbae154eef8f38b8dbbfc6a59ad361

tech-stack:
  added: []
  patterns: []

key-files:
  created: []
  modified:
    - backend/pom.xml
    - .planning/ROADMAP.md
    - .github/workflows/ci-cloudrun.yml
    - .github/workflows/ci-railway.yml
    - scripts/__tests__/failsafe-binding.test.sh

key-decisions:
  - "Parent is 3.5.16, the highest 3.5.x in Maven Central metadata fetched 2026-10-26"
  - "Failsafe plugin node left untouched; only comment prose edited (D-11)"

requirements-completed: []  # DEP-01/DEP-02 are advanced, not closed, by this plan; Plan 04 (deploy) closes DEP-01, Plans 02-03 close DEP-02

duration: 6min
completed: 2026-10-26
---

# Phase 130 Plan 01: Spring Boot 3.5.16 parent Summary

Backend parent moved from 3.4.3 to Spring Boot 3.5.16 with the unit suite, all ten ITs and the Failsafe guard green, and the post-parent trivy scan lists exactly which findings the BOM left for Plan 02.

Note on requirements: this plan advances DEP-01 (parent step) and DEP-02 (residual list) but closes neither. `requirements mark-complete` was run once and then reverted by hand (REQUIREMENTS.md restored to Pending for both) because DEP-01 needs the live deploy (Plan 04) and DEP-02 needs the bumps and rescan record (Plans 02-03).

## Accomplishments

- **Parent (Task 1, commit `e31d90c5`).** Maven Central `maven-metadata.xml` fetched 2026-10-26 into `local/130/boot-parent-metadata.xml`; highest `3.5.N` is **3.5.16** (3.5.14, 3.5.15, 3.5.16 were the top three). `git diff` of the commit is exactly one line, the parent version.
  - `mvn -B test`: BUILD SUCCESS, 201 tests, 0 failures/errors/skips.
  - `mvn -B clean verify` (Docker up): BUILD SUCCESS on the first attempt, exactly ten `TEST-*IT.xml` in `backend/target/failsafe-reports`, all with errors/failures/skipped 0, including `PlayerLastSeasonTieBreakIT`. No INFRASTRUCTURE re-run was needed and the classifier was not invoked.
  - `git diff --quiet 9c807d7b -- backend/src/test` exits 0: no test edited, disabled or removed. No main-code fix was needed.
  - `failsafe-binding.test.sh`: `=== FAILSAFE-BINDING PASSED ===`, `Results: 31 passed, 0 failed`.
- **Failsafe comment and IT-count prose (Task 2, commit `4636880b`).**
  - Effective POM (`mvn help:effective-pom`, read with yq) pins `maven-failsafe-plugin` **3.5.6**; the pom comment sentence now reads "maven-failsafe-plugin at 3.5.6 via". The yq JSON of the Failsafe plugin node is identical to `9c807d7b`'s (empty diff).
  - ROADMAP Phase 130 criterion 2 now says "the Phase 129 baseline record or the Phase 130 rescan record (`130-RESCAN.md`)"; criterion 4 now includes "re-uploading one existing player's photo on `/roster` stores it in R2 and it renders" before "(DEP-01)".
  - doc-links in a clean detached worktree at the commit: `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`.
  - `ci-wiring`, `ci-verify-backend-origin` and `identity-scrub` pass. Outside the backend-tests run string both workflows parse identical to `9c807d7b`'s, and the run string's comment-stripped body is unchanged. numstat: 1/1, 1/1 and 7/7 for the two workflows and the guard (one line out, one in).
- **Trivy snapshot and post-parent scan (Task 3, scratch only).** `trivy 0.76.1`, one DB snapshot for the phase (in `local/130/trivy-db.json`):
  - Vulnerability DB `UpdatedAt` 2026-10-26T01:20:01Z (`DownloadedAt` 2026-10-26T04:22:46Z)
  - Java DB `UpdatedAt` 2026-10-25T00:59:20Z (`DownloadedAt` 2026-10-25T02:46:31Z; the Java DB was already current, so the download-only call did not refetch it)
  - Plans 02 and 03 assert these two `UpdatedAt` values before each scan.
  - Post-parent scan: 31 distinct fixable findings (Severity/Package/Installed/ID/Fixed tuples) across 12 packages, in `local/130/130-01-residuals.tsv`.

## Residual table (Plan 02 input)

Boot BOM properties read from `~/.m2/.../spring-boot-dependencies-3.5.16.pom`. Carrier under the Phase 129 rule: DEP-02 for everything below except the two D-01 rows.

| Package | Installed | Highest | IDs | Minimal fix on installed line | BOM property |
|---|---|---|---|---|---|
| org.apache.tomcat.embed:tomcat-embed-core | 10.1.55 | CRITICAL | CVE-2026-65182, CVE-2026-65905, CVE-2026-68525 | 10.1.58 | `tomcat.version` |
| com.fasterxml.jackson.core:jackson-core | 2.21.4 | HIGH | CVE-2026-89407, CVE-2026-89425 | 2.21.7 | `jackson-bom.version` |
| com.fasterxml.jackson.core:jackson-databind | 2.21.4 | HIGH | HIGH: CVE-2026-68497, CVE-2026-91776, CVE-2026-91777; MEDIUM: CVE-2026-19032, CVE-2026-54515, CVE-2026-59889, CVE-2026-77310, CVE-2026-83557, GHSA-mhm7-754m-9p8w | 2.21.7 (clears every row; CVE-2026-54515 also lists 3.1.4, a major, but 2.21.5 suffices) | `jackson-bom.version` |
| org.postgresql:postgresql | 42.7.11 | HIGH | CVE-2026-54291 | 42.7.12 | `postgresql.version` |
| org.apache.logging.log4j:log4j-api | 2.24.3 | MEDIUM | CVE-2026-49844 | 2.25.5 (same Log4j 2 major; fix list is 2.25.5, 2.26.1) | `log4j2.version` |
| io.netty:netty-handler | 4.1.135.Final | CRITICAL | CVE-2026-75595; MEDIUM CVE-2026-75596 | 4.1.137.Final | `netty.version`, but see D-06 below |
| io.netty:netty-codec | 4.1.135.Final | HIGH | CVE-2026-59901 | 4.1.136.Final | `netty.version`, D-06 |
| io.netty:netty-codec-http | 4.1.135.Final | HIGH | HIGH: CVE-2026-55831, CVE-2026-55833, CVE-2026-56745; MEDIUM: CVE-2026-56746, CVE-2026-59898, CVE-2026-59899, CVE-2026-59903, CVE-2026-59921 | 4.1.137.Final | `netty.version`, D-06 |
| io.netty:netty-codec-http2 | 4.1.135.Final | HIGH | CVE-2026-56819; MEDIUM CVE-2026-59900 | 4.1.136.Final | `netty.version`, D-06 |
| org.springframework:spring-webmvc | 6.2.19 | CRITICAL | CVE-2026-47884, CVE-2026-47890 | only 7.0.9 (major, Spring 7 / Boot 4); 6.2.20 is Enterprise-only | none: **D-01 rows, not bumped**, for Plan 03 not-affected triage |

- **Netty (D-06).** `mvn dependency:tree` confirms every `io.netty` jar arrives via `software.amazon.awssdk:netty-nio-client:2.34.0` (runtime scope under the `s3` dependency). Plan 02's `<exclusion>` removes them; do not bump `netty.version`. Plan 02 must confirm with `mvn dependency:tree` that no `io.netty` artifact remains after the exclusion.
- No finding other than the two spring-webmvc rows is fixable only in Spring 7, Boot 4 or an Enterprise-only line, so no D-02 case exists at this point.
- Fixable CRITICAL/HIGH after the parent, excluding netty (leaves with D-06) and the D-01 rows: tomcat, jackson-core, jackson-databind, postgresql. Plan 02 reaches them with BOM property overrides (`tomcat.version`, `jackson-bom.version`, `postgresql.version`). log4j-api is MEDIUM only and is Plan 02's judgement call.

## Phase 129 DEP-01 packages the parent cleared outright

Compared against `129-trivy-backend-deps.json` (fixable CRITICAL/HIGH packages, zero remaining rows now): `spring-boot`, `spring-core`, `spring-expression`, `spring-data-commons`, `spring-security-core`, `spring-security-crypto`, `spring-security-web`. Still present, with newer versions: tomcat-embed-core, jackson-core, jackson-databind, postgresql, spring-webmvc and the netty family.

## IT-count prose

12 lines changed, one line out and one in each (the count word dropped so adding an IT cannot make them stale again):

- `backend/pom.xml`: the "what makes the ITs run today" comment, the "full Testcontainers IT suite runs TWICE" line, the includes comment ("every *IT.java class matches it").
- `.github/workflows/ci-cloudrun.yml` line 33 and `.github/workflows/ci-railway.yml` line 42: "silently un-gating every IT."
- `scripts/__tests__/failsafe-binding.test.sh`: header line 5, line 383, line 387, the POM-EXEC-CONFIG message (line 390), the WF-SKIP-FLAG message (line 524), line 597, and the failure footer (line 2046).

Four lines kept as written:

- guard line 11: past-perfect history of Phase 84 ("Seven Testcontainers ITs had therefore never gated a ..."), true of that time.
- guard line 1081: "seven-field record" counts fields of a corpus record, not ITs.
- `ci-cloudrun.yml` line 40 and `ci-railway.yml` line 49: the dated 2026-08-24 ryuk incident ("took all seven ITs down"), true for the suite as it stood that day.

## Deviations from Plan

None. The plan executed as written. No Rule 1-4 deviation, no checkpoint, no INFRASTRUCTURE re-run.

Observed, not caused by this plan: `.planning/STATE.md` was already modified in the working tree before the first task (the execute-phase start marker). It is left to the state-update step below and was never staged in a task commit.

## Known Stubs

None.

## Threat Flags

None. No new network endpoint, auth path, file access or schema surface; only an already-declared coordinate's parent version changed (T-130-SC accepted).

## Self-Check: PASSED

- `backend/pom.xml` parent is 3.5.16 and the Failsafe comment names 3.5.6: found.
- Commits `e31d90c5` and `4636880b` are ancestors of HEAD: found.
- `local/130/trivy-db.json`, `130-01-postparent-deps.json`, `130-01-residuals.tsv` exist (gitignored scratch).
