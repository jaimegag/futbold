---
phase: 130-backend-upgrade
plan: 02
subsystem: infra
tags: [maven, aws-sdk, netty, testcontainers, trivy, bom-overrides]
status: complete

requires:
  - phase: 130-backend-upgrade
    provides: Plan 01 parent 3.5.16, residual table, trivy DB snapshot
provides:
  - backend/pom.xml with every explicit version current within its major
  - netty-nio-client excluded; no io.netty artifact in the dependency tree
  - testcontainers-bom import dropped (D-05)
  - six BOM property overrides clearing every fixable HIGH/CRITICAL residual
  - pre-record scan: only the two D-01 spring-webmvc CRITICALs remain
affects: [130-03, 130-04]

actuals:
  tokens: 950
  tasks: 2
  commits: 2
plan_head_before: 4091040289dbd9a93a1712d81f1fabbc05a66fb2
plan_head_after: 74200cf3e223c253056c09fea33b9a90ff9ac391

tech-stack:
  added: []
  patterns: [BOM property override with CVE + drop-condition comment]

key-files:
  created: []
  modified:
    - backend/pom.xml

key-decisions:
  - "D-05 branch: drop the testcontainers-bom import (BOM 1.21.4 equals latest 1.x 1.21.4)"
  - "Six Boot BOM property overrides, each commented with CVE ids and a drop condition"

requirements-completed: []  # DEP-01 needs Plan 04's live deploy; DEP-02 needs Plan 03's rescan record. REQUIREMENTS.md left Pending.

duration: 8min
completed: 2026-10-26
---

# Phase 130 Plan 02: Explicit bumps, netty exclusion and BOM overrides Summary

AWS SDK 2.57.3 in lockstep with the unused netty engine excluded, Cloud SQL connector 1.30.2, the redundant Testcontainers BOM import dropped, and six BOM overrides that leave only the two D-01 spring-webmvc CRITICALs fixable-but-unfixed in the pre-record scan.

Requirements note: DEP-01 and DEP-02 are advanced but not closed. `requirements mark-complete` was not run; REQUIREMENTS.md stays Pending for both.

## Versions chosen (metadata fetched once on 2026-10-26, all HTTP 200, no 429)

| Coordinate | Was | Now | Evidence |
|---|---|---|---|
| software.amazon.awssdk:s3 | 2.34.0 | **2.57.3** | `local/130/awssdk-s3-metadata.xml` (top two: 2.57.2, 2.57.3) |
| software.amazon.awssdk:url-connection-client | 2.34.0 | **2.57.3** | same file, lockstep (D-04) |
| com.google.cloud.sql:postgres-socket-factory | 1.25.1 | **1.30.2** | `local/130/socket-factory-metadata.xml` (top two: 1.30.1, 1.30.2) |

No dependency crossed a major.

## Task 1 (tracer): R2 transport slice, commit `ae29f468`

- `netty-nio-client` excluded from the `s3` dependency (a commented `<exclusions>` block; deleting it restores the jars, D-06).
- **Netty tree.** `mvn dependency:tree -Dincludes=io.netty` wrote an empty file, because the dependency plugin (3.8.1) writes no root line when the filter matches nothing; the plan's verify expects a root line. Two pieces of evidence replace it: (a) a control run of the same filter against the pre-change pom (`git show HEAD:backend/pom.xml`) printed `s3:2.34.0 -> netty-nio-client:2.34.0:runtime`, so the filter works; (b) the **unfiltered** tree is written to `local/130/130-02-netty-tree.txt` (root line `com.futbold:futbold:jar:0.0.1-SNAPSHOT` present, `grep -c io.netty` = 0). No io.netty artifact remains and no second puller exists.
- Observed, not acted on (D-06): `io.grpc:grpc-netty-shaded:1.83.0` arrives via `postgres-socket-factory` (jdbc-socket-factory-core). It bundles netty inside its own jar under a shaded package, with no `io.netty` coordinates. Trivy's scan lists no `io.netty` package (`jq` check true), so it adds no finding. Left alone: no exclusion chase.
- `mvn -B clean package`: BUILD SUCCESS, 201 unit tests, 0 failures/errors/skips (`R2StorageServiceTest` included).
- **Jar smoke** (`futbold-130-smoke-pg` on 127.0.0.1:55433, jar on 18080, five dummy `R2_*` variables, `R2_PUBLIC_URL` on `photos.example.invalid`):
  - `Successfully applied 18 migrations to schema "public", now at version v18`
  - `Started FutboldApplication in 4.202 seconds`
  - `http=401` for `GET /api/players`
  - WARN/deprecation lines in the smoke log: **none (0)**, so no yml rename was needed or made.
  - Container and jar process removed afterwards.
- The smoke was re-run on the final pom (Task 2's jar): same `now at version v18`, `Started FutboldApplication in 4.822 seconds`, `http=401`, 0 WARN lines (`130-02-jar-smoke-final.log`).
- The real R2 transport remains unproven until Plan 04's live photo re-upload (D-07, T-130-03).

## Task 2: connector, D-05, overrides, gate, scan, commit `74200cf3`

### D-05 branch
- Boot 3.5.16 BOM manages Testcontainers **1.21.4** (`help:evaluate -Dexpression=testcontainers.version`).
- Latest 1.x in `local/130/tc-bom-metadata.xml`: **1.21.4** (the metadata also lists 2.0.x, which D-04 excludes).
- Equal, so the **whole `<dependencyManagement>` block was deleted** (it held only that import). `dependency:tree -Dincludes=org.testcontainers` shows `junit-jupiter`, `testcontainers`, `postgresql`, `jdbc` and `database-commons` all at 1.21.4.

### BOM property overrides (properties block, each with a CVE and drop-condition comment)

Highest patch on the BOM's own minor line was used, with highest availability read from Maven Central metadata fetched once into `local/130/` (`tomcat-meta.xml`, `jackson-meta.xml`, `pg-meta.xml`, `log4j-meta.xml`, `httpcore5-meta.xml`, `httpclient5-meta.xml`).

| Property | BOM | Override | Clears | Severity |
|---|---|---|---|---|
| `tomcat.version` | 10.1.55 | **10.1.61** | CVE-2026-65182, CVE-2026-65905, CVE-2026-68525 | CRITICAL |
| `jackson-bom.version` | 2.21.4 | **2.21.8** | jackson-core CVE-2026-89407, CVE-2026-89425; jackson-databind CVE-2026-68497, CVE-2026-91776, CVE-2026-91777 (HIGH) plus six MEDIUM ids | HIGH |
| `postgresql.version` | 42.7.11 | **42.7.14** | CVE-2026-54291 | HIGH |
| `log4j2.version` | 2.24.3 | **2.25.5** | log4j-api CVE-2026-49844 (2.24.x has no fix, so a new minor of the same major is used) | MEDIUM, discretionary |
| `httpcore5.version` | 5.3.6 | **5.4.4** | httpcore5 CVE-2026-54399, httpcore5-h2 CVE-2026-54428 (fixed 5.4.3; first minor with a fix, same major) | HIGH |
| `httpclient5.version` | 5.5.2 | **5.6.5** | httpclient5 CVE-2026-64607 (fixed 5.6.3); raised with httpcore5 since 5.6 is the line built against core 5.4 | MEDIUM, discretionary |

- **No below-HIGH override was dropped**: log4j2 and httpclient5 both passed every test.
- The two httpcomponents rows were not in Plan 01's table: the AWS SDK bump to 2.57.3 made `s3` pull `apache5-client` (runtime), which brought httpclient5/httpcore5 into the tree. They surfaced in the first pre-record scan (HIGH x2, MEDIUM x1) and were closed by overrides, then the gate was re-run. The app never uses that client (`StorageConfig` passes `UrlConnectionHttpClient.create()`), and no `RestTemplate`/`RestClient`/other HttpClient in `backend/src/main`.
- Netty rows from Plan 01's table are gone with the exclusion (no `netty.version` override added, per D-06).
- No override crosses a major.

### Gate on the final pom (gate was run twice: after the first set of overrides, then again after the httpcomponents ones; both green)
- `docker info`: ok.
- `mvn -B test`: BUILD SUCCESS, 201 tests, 0 failures/errors/skips (`130-02-test.log`).
- `mvn -B clean verify`: BUILD SUCCESS on the first attempt each time, ITs `Tests run: 119, Failures: 0, Errors: 0, Skipped: 0`, exactly **10** `TEST-*IT.xml` in `backend/target/failsafe-reports` all with errors/failures/skipped 0 (`130-02-verify.log`). The two `ERROR ... duplicate key` log lines in the log are the expected 409-path assertions of `TournamentControllerIT`/`PlayerControllerIT`, not failures. No INFRASTRUCTURE flake, so the classifier was not needed and no IT was re-run.
- `git diff --quiet 9c807d7b -- backend/src/test`: exit 0 (no test touched).
- `failsafe-binding.test.sh`: `Results: 31 passed, 0 failed`, `=== FAILSAFE-BINDING PASSED ===` (`130-02-fsb.log`).

### Pre-record scan (DEP-02)
- Trivy DB equals Plan 01's snapshot: Vulnerability DB `UpdatedAt` and Java DB `UpdatedAt` both match `local/130/trivy-db.json`.
- Command: `trivy fs --scanners vuln --skip-db-update --skip-java-db-update --list-all-pkgs --format json --output local/130/130-02-postbump-deps.json backend/pom.xml`.
- No `io.netty` package in the scan.
- **Open list (`local/130/130-02-open-high.tsv`) is empty.** The only vulnerabilities left in the scan are the two D-01 rows:

| Severity | Package | Installed | ID | Fix |
|---|---|---|---|---|
| CRITICAL | org.springframework:spring-webmvc | 6.2.19 | CVE-2026-47884 | 7.0.9 only (Spring 7 / Boot 4); 6.2.20 Enterprise-only |
| CRITICAL | org.springframework:spring-webmvc | 6.2.19 | CVE-2026-47890 | same |

- No other fixable-only-in-an-excluded-major entry exists, so Plan 03 has no extra D-02 case to handle beyond D-01. Plan 03 re-runs the grep for D-01's reachability note itself.
- Assumption check: trivy's pom analyzer did apply the child pom's property overrides (tomcat 10.1.61 etc. disappeared from the scan), consistent with `mvn dependency:tree`. No disagreement found.

## Deviations from Plan

**1. [Rule 3 - Blocking] netty tree file shape.** The plan's verify requires a root line `com.futbold:futbold:jar` in `130-02-netty-tree.txt`, but the filtered tree is empty when nothing matches. Wrote the unfiltered tree to that file (it contains the root line and zero io.netty lines) and proved the filter with a control run on the pre-change pom. Verification then passed as written. Files: none beyond scratch.

**2. [Rule 2 - Missing critical] httpcore5/httpclient5 overrides added.** Not in Plan 01's table (the AWS SDK bump introduced the dependency path); two HIGH findings were fixable in-major, so overrides were required by the plan's step 6 ("another override is missing: add it and re-run step 4"). Commit `74200cf3`.

No checkpoint, no auth gate, no Rule 4 situation.

## Known Stubs

None.

## Threat Flags

None. `grpc-netty-shaded` (transitive of the Cloud SQL connector) is noted above as an observation, not new surface.

## Self-Check: PASSED

- `backend/pom.xml` carries s3 and url-connection-client at 2.57.3, the `netty-nio-client` exclusion, socket factory 1.30.2, six overrides, and no `dependencyManagement`: found.
- Commits `ae29f468` and `74200cf3` are ancestors of HEAD: found.
- `local/130/130-02-*` evidence files exist (gitignored scratch).
- Smoke container `futbold-130-smoke-pg` and the jar process are gone.
