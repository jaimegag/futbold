# Phase 130 — Backend Rescan (DEP-01, DEP-02)

This is the record of the Phase 130 rescan: the backend Maven dependencies and the rebuilt backend image, scanned after the Spring Boot 3.5.16 parent bump, the explicit-version bumps and the BOM property overrides, and diffed against Phase 129's frozen baseline (`129-SCAN-BASELINE.md` and `129-trivy-backend-deps.json` / `129-trivy-backend-image.json`, none of which this phase edits). It uses Phase 129's three dispositions, grouping, row order, carrier and empty rules unchanged (D-03). The frontend targets are Phase 131's and are not rescanned here. The trivy JSON beside this file (`130-trivy-<target>.json`, one per target) is the evidence each section's Findings line is computed from.

## Build and scan setup

Tool: trivy 0.76.1
Vulnerability DB updated: 2026-10-26T01:20:01.38093772Z
Java DB updated: 2026-10-25T00:59:20.065031654Z
Scan date: 2026-10-26
Scanners: vuln only (--scanners vuln, as Phase 129)

One DB snapshot: the vulnerability DB and the Java DB were refreshed once, in Plan 01 of this phase (`trivy image --download-db-only`, `trivy image --download-java-db-only`; the Java DB was already current, so its call did not refetch). Every scan in the phase, the pre-record scans of Plan 02 included, runs with `--skip-db-update --skip-java-db-update`, and each scan in this record was preceded by a check that the cached DB's `UpdatedAt` values equal the two above, so both targets are measured against the same data.

### Commands

Run from the repo root, with relative paths, so the committed JSON carries `backend/pom.xml` and the neutral image tag as artifact names and no home-directory path.

```bash
trivy fs --scanners vuln --skip-db-update --skip-java-db-update --list-all-pkgs --format json \
  --output .planning/phases/130-backend-upgrade/130-trivy-backend-deps.json backend/pom.xml
docker pull eclipse-temurin:21-jre-alpine
docker pull maven:3-eclipse-temurin-21-alpine
docker image inspect <floating-tag> --format '{{join .RepoDigests ","}}'
docker build --pull -t futbold-backend:rescan backend
trivy image --scanners vuln --image-src docker --skip-db-update --skip-java-db-update --list-all-pkgs --format json \
  --output .planning/phases/130-backend-upgrade/130-trivy-backend-image.json futbold-backend:rescan
```

The backend scan aims at `backend/pom.xml`, never at `backend/`, so the stale jars in `backend/target` and `backend/uploads` are not walked. Trivy's pom analyzer covers compile and runtime scopes only, so test-scope dependencies are not in the backend-deps target; the shipped jar is covered again by the backend-image target. The built image is local only: neutral tag, no registry prefix, never pushed (Phase 129 D-07).

### Base images

The two floating tags the backend Dockerfile uses stay unpinned (D-08). Both were pulled explicitly on 2026-10-26 and read with `docker image inspect`, and the image was then built with `--pull`, so it sits on exactly these bases. The runtime tag resolves to the same digest as in Phase 129: upstream has not published a new `eclipse-temurin:21-jre-alpine` since the baseline. The build tag moved: after the review-fix rebuild (see below) `maven:3-eclipse-temurin-21-alpine` resolves to a newer digest than in Phase 129. The build stage is discarded and is not scanned, so that does not affect the scan.

| Stage | Floating tag | Phase 129 digest | Phase 130 digest |
|---|---|---|---|
| runtime | eclipse-temurin:21-jre-alpine | eclipse-temurin@sha256:b48e02e0ea88d7bfb305335df94923bdef394905f4147dccd52e873cf17b1088 | eclipse-temurin@sha256:b48e02e0ea88d7bfb305335df94923bdef394905f4147dccd52e873cf17b1088 |
| build | maven:3-eclipse-temurin-21-alpine | maven@sha256:2ac8cace93acab0f3261103a8c17f391ad836b23ac6899d894d3cf0611cf779b | maven@sha256:59df013352e3a01a18592b553c380cda6399b810d4213cefc86c867b22e1029e |

Built image futbold-backend:rescan: sha256:7f71e47ea82224399497bb4c1a4d3c078999a9b698276b54a7fbb67d4a99aa6f

The image was built from the repo root with `docker build --pull -t futbold-backend:rescan backend`: no build args, no registry prefix, never pushed. It was built twice: the first build (before the D-02 decision below) left the runtime stage untouched and carried brotli-libs 1.2.0-r1; the second build, recorded here, includes the runtime-stage `apk upgrade` line the D-02 decision added to `backend/Dockerfile` (see Version changes). The runtime base digest is the same for both builds. A third build (`docker build --pull -t futbold-backend:rescan backend`, never pushed), run after review finding WR-01 removed apache5-client from the pom, produced the image id recorded above and the backend-image JSON beside this file; it carries the same Dockerfile as the second build, so only the jar contents changed (the httpclient5/httpcore5/httpcore5-h2 jars are gone). The runtime base's layer list is a prefix of the built image's layer list, which proves the build used the recorded runtime base (the apk upgrade adds a layer on top of it). Docker Desktop's containerd image store lists one local `futbold-backend@sha256` entry under the image's RepoDigests (the repository name carries no registry host); that is the store's own bookkeeping, not a push. The tags stay unpinned because the repo has no Dependabot or Renovate, so a pin would go stale silently; CI builds on a fresh runner and pulls the current tag on every deploy.

### Version changes

| Change | Phase 129 / pre-phase | Phase 130 | Why |
|---|---|---|---|
| spring-boot-starter-parent | 3.4.3 | 3.5.16 | Highest 3.5.x in Maven Central metadata fetched 2026-10-26 (DEP-01) |
| software.amazon.awssdk:s3 | 2.34.0 | 2.57.3 | Latest 2.x (D-04) |
| software.amazon.awssdk:url-connection-client | 2.34.0 | 2.57.3 | Lockstep with s3 (D-04) |
| com.google.cloud.sql:postgres-socket-factory | 1.25.1 | 1.30.2 | Latest 1.x (D-04) |
| testcontainers-bom import | 1.21.0 | dropped | The 3.5.16 BOM manages Testcontainers 1.21.4, equal to the latest 1.x, so the hand-maintained import is redundant (D-05) |
| software.amazon.awssdk:netty-nio-client | transitive of s3 | excluded | The app builds a sync S3Client on url-connection-client; the async netty engine was dead weight, and no io.netty artifact remains in the tree (D-06) |
| tomcat.version | 10.1.55 (BOM) | 10.1.61 | CVE-2026-65182, CVE-2026-65905, CVE-2026-68525 (CRITICAL) |
| jackson-bom.version | 2.21.4 (BOM) | 2.21.8 | jackson-core CVE-2026-89407, CVE-2026-89425; jackson-databind CVE-2026-68497, CVE-2026-91776, CVE-2026-91777 (HIGH), plus six MEDIUM ids |
| postgresql.version | 42.7.11 (BOM) | 42.7.14 | CVE-2026-54291 (HIGH) |
| log4j2.version | 2.24.3 (BOM) | 2.25.5 | log4j-api CVE-2026-49844 (MEDIUM; 2.24.x has no fix) |
| software.amazon.awssdk:apache5-client | transitive of s3 (runtime) | excluded | Review finding WR-01. The app never constructs it (`StorageConfig` passes `UrlConnectionHttpClient.create()` explicitly), and it was the only path for httpclient5, httpcore5 and httpcore5-h2. The exclusion replaces the `httpcore5.version` (5.4.4) and `httpclient5.version` (5.6.5) overrides Plan 02 had added for CVE-2026-54399, CVE-2026-54428 and CVE-2026-64607, which are deleted. `dependency:tree` now shows no org.apache.httpcomponents.client5 or core5 artifact |
| backend/Dockerfile runtime stage | no OS-package step | `RUN apk upgrade --no-cache brotli-libs` | brotli-libs CVE-2026-111497 (HIGH), D-02 decision (fix-in-phase, user-authorized): Alpine v3.24 publishes 1.2.1-r0 but the unchanged eclipse-temurin:21-jre-alpine digest still carries 1.2.0-r1. Drop the line once the base ships brotli-libs >= 1.2.1-r0. The floating tags stay unpinned (D-08) |

BOM-managed packages the Phase 129 worklist named (DEP-01), installed version in Phase 129 and now:

| Package | Phase 129 | Phase 130 |
|---|---|---|
| org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 10.1.61 |
| org.springframework.security:spring-security-web | 6.4.3 | 6.5.11 |
| org.springframework.security:spring-security-core | 6.4.3 | 6.5.11 |
| org.springframework.security:spring-security-crypto | 6.4.3 | 6.5.11 |
| org.springframework:spring-webmvc | 6.2.3 | 6.2.19 |
| org.springframework:spring-core | 6.2.3 | 6.2.19 |
| org.springframework:spring-expression | 6.2.3 | 6.2.19 |
| org.springframework:spring-web | 6.2.3 | 6.2.19 |
| org.springframework:spring-context | 6.2.3 | 6.2.19 |
| com.fasterxml.jackson.core:jackson-core | 2.18.2 | 2.21.8 |
| com.fasterxml.jackson.core:jackson-databind | 2.18.2 | 2.21.8 |
| org.postgresql:postgresql | 42.7.5 | 42.7.14 |
| org.springframework.boot:spring-boot | 3.4.3 | 3.5.16 |
| org.springframework.boot:spring-boot-autoconfigure | 3.4.3 | 3.5.16 |
| org.springframework.data:spring-data-commons | 3.4.3 | 3.5.13 |
| ch.qos.logback:logback-core | 1.5.16 | 1.5.34 |
| org.apache.logging.log4j:log4j-api | 2.24.3 | 2.25.5 |

### Triage rules

The rules are Phase 129's, quoted unchanged, with one bullet added for D-02 at the end.

- **A finding** is one unique (ID, package, installed version) in a target's JSON. The same ID on two packages in one target is two findings and two rows.
- **Three dispositions (D-02).** `fix (DEP-01)`, `fix (DEP-02)` or `fix (DEP-03)` names the carrier that will move the package. `not-affected` carries a written reason. `no-fix-upstream` means trivy reports no fixed-in version; it is accepted and rechecked on rescan. Phase 132's threshold ("with a fix available") leaves `no-fix-upstream` findings out by construction.
- **Order of the rules.** (R1) No fixed-in version: `no-fix-upstream`, always, so the Fixed in cell reads `none` exactly when the disposition is `no-fix-upstream`. (R2) A fix exists and a reachability sketch affirmatively shows the app does not use the vulnerable component or path: `not-affected`. (R3) Otherwise, and whenever unsure: `fix`. Unsure never becomes `not-affected`.
- **Carrier rule.** A backend Maven package that spring-boot-starter-parent's effective `dependencyManagement` covers, with no explicit version in `backend/pom.xml`, carries DEP-01 (Boot 3.5.x parent bump, Phase 130). A backend package with an explicit version in `backend/pom.xml`, or one the BOM does not manage, carries DEP-02. Every frontend package carries DEP-03 (Phase 131). A Boot-managed package stays DEP-01 even where the latest 3.5.x BOM may not reach its fixed version; Phase 130 bumps the parent first and moves any residual to an explicit bump (DEP-02) on rescan.
- **Not-affected sketch standard (D-04).** One or two sentences that name their evidence: a lockfile `dev` flag plus no import under `frontend/src`, a grep showing a code path is never reached, a configuration fact, or a component the app does not build. No exploit analysis. A not-affected reason describes the repo at the pre-phase HEAD, so a later change (enabling HTTP/2, adding method security, building an async S3 client) invalidates it; the rescans recheck.
- **Dev-only rule (frontend).** The lockfile is scanned with dev dependencies so the record is complete. A fixable finding on a package whose lockfile `dev` flag is true, with no import of it under `frontend/src` outside tests, is `not-affected`: it exists on the developer machine and in the Docker build stage, is not bundled into `dist`, and is not in the nginx runtime image. An import found under `frontend/src` makes it a runtime row.
- **Grouping (D-01).** CRITICAL and HIGH findings get one row each. MEDIUM, LOW and UNKNOWN findings share one row per (severity, package, installed version, disposition), split further only where two `not-affected` reasons differ; the ID cell lists every ID and the Fixed in cell every distinct fixed version (or `none`). Grouping is by package, never by layer, so one row never mixes a fixable and an unfixable finding. UNKNOWN is grouped like MEDIUM and LOW; D-01 does not name it.
- **Reason text for fixes.** Names the minimal fixed version on the installed major line (preferring the installed minor line), or says "Only a higher major lists a fix" with that version marked `major`, and how the carrier reaches it. The Fixed in cell lists every fixed version trivy reports.
- **Row order.** Within each target section, rows run by severity rank CRITICAL, HIGH, MEDIUM, LOW, UNKNOWN, with no inversion. Within one severity they sort by package (C locale), then installed version, then ID. The worklist sorts by highest severity, then package.
- **Adjacency.** The same finding in two targets is one row in each target's section. The worklist merges by (carrier, package, installed version) into one row naming every target it came from.
- **Worklist columns.** Target fixed-in is the highest of the rows' minimal fixed versions on the installed major line, or that version plus `(major)`. IDs lists the fix findings only. A `not-affected` finding whose fix stays inside the current major is listed apart under "Not-affected but fixable within the current major (optional in the same bump)": not a fix row, offered because the bump reaches it anyway.
- **Empty rule.** A target with no findings keeps its section with a zero Findings line and the line "No findings." A carrier with no fix row reads "None."
- **Excluded-major rule (Phase 130, D-02).** A finding whose only fixed versions lie in Spring Framework 7, Spring Boot 4 or an Enterprise-only line is `not-affected` only when a reachability note affirmatively shows the vulnerable path is unused; otherwise R3 applies and the user decides at a checkpoint rather than the executor choosing.

## Target: backend-deps

Scope: compile and runtime scopes of backend/pom.xml (trivy fs over the pom file). Test-scope dependencies are not covered; the shipped jar is covered again by the backend-image target.

Findings: 2 (CRITICAL 2, HIGH 0, MEDIUM 0, LOW 0, UNKNOWN 0)

Of Phase 129's 125 findings, 123 are gone. The two that remain are the Spring Framework 7-only CRITICALs on spring-webmvc, which D-01 dispositions below. No netty package appears in the scan (D-06).

The backend-deps target and the backend-image target were both re-recorded after review finding WR-01 (apache5-client excluded, httpcore5/httpclient5 overrides deleted): same DB snapshot, same two findings, no httpclient5, httpcore5 or apache5-client package in either scan. Only the legacy `org.apache.httpcomponents:httpclient` and `httpcore` 4.x jars remain (a Cloud SQL connector transitive); neither has a finding. This pom change landed on main after the Plan 04 deploy and ships with the next Cloud Run deploy; the live R2 proof stands, because R2 uses `UrlConnectionHttpClient`, not apache5-client.

Reachability evidence for both rows, re-run at execution on 2026-10-26: `grep -rnE 'XsltView|SseEmitter|FragmentsRendering|ServerSentEvent' backend/src` printed nothing (exit 1), and `backend/pom.xml` declares no thymeleaf, freemarker, mustache, groovy-templates or jasper dependency (count 0).

| Severity | Package | Installed | Fixed in | ID | Layer | Disposition | Reason |
|---|---|---|---|---|---|---|---|
| CRITICAL | org.springframework:spring-webmvc | 6.2.19 | 7.0.9 | CVE-2026-47884 | pom | not-affected | The vulnerable path is XsltView (RCE through an XSLT view path limitation). The reachability grep over backend/src searched for XsltView, SseEmitter, FragmentsRendering, ServerSentEvent and found none of them; the backend is a JSON REST API with no XSLT view, no Server-Sent Events and no view fragments, and backend/pom.xml declares no view-technology dependency. A bump cannot fix it: 6.2.20 fixes both webmvc CVEs but is Enterprise-only, not an OSS release (verified by the user on 2026-10-25), and trivy's only OSS fix is 7.0.9, which is Spring Framework 7 and needs Boot 4 (the Boot 4.0 Future Requirement). |
| CRITICAL | org.springframework:spring-webmvc | 6.2.19 | 7.0.9 | CVE-2026-47890 | pom | not-affected | The vulnerable path is Server-Sent Events combined with view fragments (stream corruption). The reachability grep over backend/src searched for XsltView, SseEmitter, FragmentsRendering, ServerSentEvent and found none of them; the backend is a JSON REST API with no XSLT view, no Server-Sent Events and no view fragments, and backend/pom.xml declares no view-technology dependency. A bump cannot fix it: 6.2.20 fixes both webmvc CVEs but is Enterprise-only, not an OSS release (verified by the user on 2026-10-25), and trivy's only OSS fix is 7.0.9, which is Spring Framework 7 and needs Boot 4 (the Boot 4.0 Future Requirement). |

## Target: backend-image

Scope: the OS packages of eclipse-temurin:21-jre-alpine (Alpine 3.24.3) plus the jars inside app.jar, as futbold-backend:rescan built with `--pull` at the commit Plan 02 left plus the one-line runtime-stage `apk upgrade` added under the D-02 decision, rebuilt once more after WR-01 removed apache5-client from the pom. The jar findings are the same findings as backend-deps with Layer jar (same ID, package, installed version, disposition and reason); the OS-package layer, which no dependency scan sees, has no remaining finding (its one row, brotli-libs, was fixed in the phase; see below).

Findings: 2 (CRITICAL 2, HIGH 0, MEDIUM 0, LOW 0, UNKNOWN 0)

Of Phase 129's 126 findings, 124 are gone, and no netty package appears in the image scan (D-06).

CVE-2026-111497 on brotli-libs is gone: the image now installs brotli-libs 1.2.1-r0 (`apk info -v brotli-libs` inside the built image, and the Packages list of the scan). The first rescan of this phase still showed it at 1.2.0-r1 because the freshly pulled runtime base is the same digest as Phase 129's (see Base images) and does not yet carry Alpine v3.24's 1.2.1-r0. Reachability was not affirmatively shown unused (apk info -r shows brotli-libs is required by freetype via fontconfig and font-dejavu, and by gnutls via gnupg-dirmngr; the JRE's own freetype use cannot be ruled out from the repo), so R3 applied and the user decided at the D-02 checkpoint to fix it in the phase: `backend/Dockerfile` gained `RUN apk upgrade --no-cache brotli-libs` in the runtime stage, with a comment naming the CVE and the condition for dropping it. The scan below ran against the same DB snapshot as every other scan in the phase.

| Severity | Package | Installed | Fixed in | ID | Layer | Disposition | Reason |
|---|---|---|---|---|---|---|---|
| CRITICAL | org.springframework:spring-webmvc | 6.2.19 | 7.0.9 | CVE-2026-47884 | jar | not-affected | The vulnerable path is XsltView (RCE through an XSLT view path limitation). The reachability grep over backend/src searched for XsltView, SseEmitter, FragmentsRendering, ServerSentEvent and found none of them; the backend is a JSON REST API with no XSLT view, no Server-Sent Events and no view fragments, and backend/pom.xml declares no view-technology dependency. A bump cannot fix it: 6.2.20 fixes both webmvc CVEs but is Enterprise-only, not an OSS release (verified by the user on 2026-10-25), and trivy's only OSS fix is 7.0.9, which is Spring Framework 7 and needs Boot 4 (the Boot 4.0 Future Requirement). |
| CRITICAL | org.springframework:spring-webmvc | 6.2.19 | 7.0.9 | CVE-2026-47890 | jar | not-affected | The vulnerable path is Server-Sent Events combined with view fragments (stream corruption). The reachability grep over backend/src searched for XsltView, SseEmitter, FragmentsRendering, ServerSentEvent and found none of them; the backend is a JSON REST API with no XSLT view, no Server-Sent Events and no view fragments, and backend/pom.xml declares no view-technology dependency. A bump cannot fix it: 6.2.20 fixes both webmvc CVEs but is Enterprise-only, not an OSS release (verified by the user on 2026-10-25), and trivy's only OSS fix is 7.0.9, which is Spring Framework 7 and needs Boot 4 (the Boot 4.0 Future Requirement). |

## Diff against Phase 129

Counts are unique (ID, package) pairs, recomputed with jq from `129-trivy-<target>.json` and `130-trivy-<target>.json`.

Diff backend-deps: Phase 129 125, Phase 130 2; cleared 123, new 0, carried 2 (unique ID and package pairs)
Diff backend-image: Phase 129 126, Phase 130 2; cleared 124, new 0, carried 2 (unique ID and package pairs)

- New in backend-deps: none.
- Carried in backend-deps: org.springframework:spring-webmvc (CVE-2026-47884, CVE-2026-47890), both D-01 not-affected.
- New in backend-image: none.
- Carried in backend-image: org.springframework:spring-webmvc (CVE-2026-47884, CVE-2026-47890), both D-01 not-affected.
- Cleared by a Dockerfile change rather than a dependency bump: brotli-libs CVE-2026-111497 (apk upgrade line, D-02).

## Worklist

Phase 130 consumed Phase 129's DEP-01 and DEP-02 worklists. DEP-01 (the Boot-managed rows) is cleared outright by the 3.5.16 parent plus the four BOM property overrides and the apache5-client exclusion listed under Version changes, and DEP-02's explicit bumps are in `backend/pom.xml` and its one OS-package fix (brotli-libs) is the `apk upgrade` line in `backend/Dockerfile`. A carrier with no fix row reads `None.`

### DEP-01 — Spring Boot 3.5.x parent (Phase 130)

None.

### DEP-02 — backend dependencies and base image (Phase 130)

None.

The one fix row that survived the rescan, brotli-libs 1.2.0-r1 to 1.2.1-r0 (CVE-2026-111497, HIGH, backend-image), was fixed in this phase by the Dockerfile `apk upgrade` line and is gone from the final scan.

### Not-affected, fixable only in an excluded major or Enterprise line

These land with the Boot 4.0 Future Requirement (Spring Framework 7), not in Phase 130 (D-01).

- org.springframework:spring-webmvc 6.2.19 to 7.0.9 (major) (backend-deps, backend-image; CVE-2026-47884, CVE-2026-47890). 6.2.20 fixes both but is Enterprise-only.

