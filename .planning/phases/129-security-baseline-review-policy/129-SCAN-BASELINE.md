# Phase 129 — Security Scan Baseline (SEC-01)

This is the record of the v6.1 baseline trivy scan: every finding in the app's four scan targets (backend Maven dependencies, the frontend npm lockfile, the backend image and the frontend image), each triaged. Phases 130 and 131 read the `## Worklist` at the bottom to know what to bump. Phase 132's CI threshold and the later rescans diff against the committed trivy JSON beside this file (`129-trivy-<target>.json`, one per target).

## Build and scan setup

Tool: trivy 0.76.1
Vulnerability DB updated: 2026-10-24T19:09:13.779511838Z
Java DB updated: 2026-10-25T00:59:20.065031654Z
Scan date: 2026-10-24
Scanners: vuln only (--scanners vuln, D-03)

One DB snapshot: the vulnerability DB and the Java DB were refreshed once before the first scan (`trivy image --download-db-only`, `trivy image --download-java-db-only`), and every scan in this phase runs with `--skip-db-update --skip-java-db-update`, so all four targets are measured against the same data.

### Commands

Run from the repo root, with relative paths, so the committed JSON carries `backend/pom.xml` and `frontend/package-lock.json` as artifact names and no home-directory path.

```bash
trivy image --download-db-only
trivy image --download-java-db-only
trivy fs --scanners vuln --skip-db-update --skip-java-db-update --list-all-pkgs --format json \
  --output .planning/phases/129-security-baseline-review-policy/129-trivy-backend-deps.json backend/pom.xml
```

The backend scan aims at `backend/pom.xml`, never at `backend/`, so the stale jars in `backend/target` and `backend/uploads` are not walked; the frontend scan aims at the lockfile for the same reason. Trivy's pom analyzer covers compile and runtime scopes only, so test-scope dependencies (Testcontainers, JUnit, spring-boot-starter-test) are not in the backend-deps target; the shipped jar is covered again by the backend-image target.

### Base images

Plan 129-03 records the base-image digests with the two image builds.

### Triage rules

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

## Target: backend-deps

Scope: compile and runtime scopes of backend/pom.xml (trivy fs over the pom file). Test-scope dependencies are not covered; the shipped jar is covered again by the backend-image target.

Findings: 125 (CRITICAL 11, HIGH 48, MEDIUM 51, LOW 15, UNKNOWN 0)

| Severity | Package | Installed | Fixed in | ID | Layer | Disposition | Reason |
|---|---|---|---|---|---|---|---|
| CRITICAL | io.netty:netty-handler | 4.1.118.Final | 4.2.17.Final, 4.1.137.Final | CVE-2026-75595 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| CRITICAL | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.118, 10.1.55, 11.0.22 | CVE-2026-41293 | pom | not-affected | HTTP/2 is not enabled: no server.http2 setting under backend/src/main/resources and no use-http2 flag in scripts/, ci-cloudrun.yml or docs/CLOUD-RUN-SETUP.md, so Tomcat serves HTTP/1.1 only. |
| CRITICAL | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.118, 10.1.55, 11.0.22 | CVE-2026-43512 | pom | not-affected | Authentication is Spring Security (SecurityConfig.java:88-89 disables formLogin and httpBasic). The repo has no web.xml, context.xml, server.xml or Tomcat Realm, so Tomcat's own authenticators and realms are never installed. |
| CRITICAL | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.118, 10.1.55, 11.0.22 | CVE-2026-43515 | pom | fix (DEP-01) | Fixed in 10.1.55 on the installed line; Boot 3.5.x BOM manages it. |
| CRITICAL | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 11.0.25, 10.1.58, 9.0.121 | CVE-2026-65182 | pom | fix (DEP-01) | Fixed in 10.1.58 on the installed line; Boot 3.5.x BOM manages it. |
| CRITICAL | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 11.0.25, 10.1.58, 9.0.121 | CVE-2026-65905 | pom | not-affected | Authentication is Spring Security (SecurityConfig.java:88-89 disables formLogin and httpBasic). The repo has no web.xml, context.xml, server.xml or Tomcat Realm, so Tomcat's own authenticators and realms are never installed. |
| CRITICAL | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 11.0.25, 10.1.58, 9.0.121 | CVE-2026-68525 | pom | not-affected | Authentication is Spring Security (SecurityConfig.java:88-89 disables formLogin and httpBasic). The repo has no web.xml, context.xml, server.xml or Tomcat Realm, so Tomcat's own authenticators and realms are never installed. |
| CRITICAL | org.springframework.security:spring-security-core | 6.4.3 | 6.4.6 | CVE-2025-41232 | pom | not-affected | Method-security annotation lookup is never run: grep finds no @EnableMethodSecurity, @EnableGlobalMethodSecurity, @PreAuthorize, @PostAuthorize or @Secured under backend/src, and SecurityConfig authorizes by URL matcher. |
| CRITICAL | org.springframework.security:spring-security-web | 6.4.3 | 6.5.9, 7.0.4 | CVE-2026-22732 | pom | fix (DEP-01) | Fixed in 6.5.9 on the installed line; Boot 3.5.x BOM manages it. |
| CRITICAL | org.springframework:spring-webmvc | 6.2.3 | 7.0.9 | CVE-2026-47884 | pom | fix (DEP-01) | Only a higher major lists a fix (7.0.9, major); Boot 3.5.x BOM manages it. |
| CRITICAL | org.springframework:spring-webmvc | 6.2.3 | 7.0.9 | CVE-2026-47890 | pom | fix (DEP-01) | Only a higher major lists a fix (7.0.9, major); Boot 3.5.x BOM manages it. |
| HIGH | com.fasterxml.jackson.core:jackson-core | 2.18.2 | 2.18.8, 2.21.4 | CVE-2026-68494 | pom | fix (DEP-01) | Fixed in 2.18.8 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | com.fasterxml.jackson.core:jackson-core | 2.18.2 | 2.18.11, 2.21.7, 2.22.3 | CVE-2026-89407 | pom | fix (DEP-01) | Fixed in 2.18.11 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | com.fasterxml.jackson.core:jackson-core | 2.18.2 | 2.21.7, 2.22.3, 2.18.11 | CVE-2026-89425 | pom | fix (DEP-01) | Fixed in 2.18.11 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | com.fasterxml.jackson.core:jackson-databind | 2.18.2 | 2.18.8, 3.1.4, 2.21.4 | CVE-2026-54512 | pom | fix (DEP-01) | Fixed in 2.18.8 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | com.fasterxml.jackson.core:jackson-databind | 2.18.2 | 2.18.8, 2.21.4, 3.1.4 | CVE-2026-54513 | pom | fix (DEP-01) | Fixed in 2.18.8 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | com.fasterxml.jackson.core:jackson-databind | 2.18.2 | 2.18.10, 2.21.6, 2.22.2 | CVE-2026-68497 | pom | fix (DEP-01) | Fixed in 2.18.10 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | com.fasterxml.jackson.core:jackson-databind | 2.18.2 | 2.18.11, 2.21.7, 2.22.3 | CVE-2026-91776 | pom | fix (DEP-01) | Fixed in 2.18.11 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | com.fasterxml.jackson.core:jackson-databind | 2.18.2 | 2.21.7, 2.18.11, 2.22.3 | CVE-2026-91777 | pom | fix (DEP-01) | Fixed in 2.18.11 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | io.netty:netty-codec | 4.1.118.Final | 4.1.133.Final | CVE-2026-42583 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| HIGH | io.netty:netty-codec | 4.1.118.Final | 4.1.136.Final | CVE-2026-59901 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| HIGH | io.netty:netty-codec-http | 4.1.118.Final | 4.1.132.Final, 4.2.10.Final | CVE-2026-33870 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| HIGH | io.netty:netty-codec-http | 4.1.118.Final | 4.2.13.Final, 4.1.133.Final | CVE-2026-42584 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| HIGH | io.netty:netty-codec-http | 4.1.118.Final | 4.2.13.Final, 4.1.133.Final | CVE-2026-42587 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| HIGH | io.netty:netty-codec-http | 4.1.118.Final | 4.2.16.Final, 4.1.136.Final | CVE-2026-55831 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| HIGH | io.netty:netty-codec-http | 4.1.118.Final | 4.2.16.Final, 4.1.136.Final | CVE-2026-55833 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| HIGH | io.netty:netty-codec-http | 4.1.118.Final | 4.2.16.Final, 4.1.136.Final | CVE-2026-56745 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| HIGH | io.netty:netty-codec-http2 | 4.1.118.Final | 4.2.4.Final, 4.1.124.Final | CVE-2025-55163 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| HIGH | io.netty:netty-codec-http2 | 4.1.118.Final | 4.1.132.Final, 4.2.11.Final | CVE-2026-33871 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| HIGH | io.netty:netty-codec-http2 | 4.1.118.Final | 4.2.13.Final, 4.1.133.Final | CVE-2026-42587 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| HIGH | io.netty:netty-codec-http2 | 4.1.118.Final | 4.2.16.Final, 4.1.136.Final | CVE-2026-56819 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| HIGH | io.netty:netty-handler | 4.1.118.Final | 4.2.15.Final, 4.1.135.Final | CVE-2026-44249 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| HIGH | io.netty:netty-handler | 4.1.118.Final | 4.2.15.Final, 4.1.135.Final | CVE-2026-45416 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| HIGH | io.netty:netty-handler | 4.1.118.Final | 4.2.15.Final, 4.1.135.Final | CVE-2026-50010 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| HIGH | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 11.0.8, 10.1.42, 9.0.106 | CVE-2025-48988 | pom | fix (DEP-01) | Fixed in 10.1.42 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 11.0.10, 10.1.44, 9.0.108 | CVE-2025-48989 | pom | not-affected | HTTP/2 is not enabled: no server.http2 setting under backend/src/main/resources and no use-http2 flag in scripts/, ci-cloudrun.yml or docs/CLOUD-RUN-SETUP.md, so Tomcat serves HTTP/1.1 only. |
| HIGH | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 11.0.9, 10.1.43, 9.0.107 | CVE-2025-52520 | pom | fix (DEP-01) | Fixed in 10.1.43 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.107, 10.1.43, 11.0.9 | CVE-2025-53506 | pom | fix (DEP-01) | Fixed in 10.1.43 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 11.0.11, 10.1.45, 9.0.109 | CVE-2025-55752 | pom | not-affected | No RewriteValve is configured: no rewrite.config or Valve setting under backend/src, and Boot adds none by default. |
| HIGH | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 11.0.18, 10.1.52, 9.0.115 | CVE-2026-24734 | pom | not-affected | The Tomcat connector has no TLS: no server.ssl setting under backend/src, and Cloud Run terminates TLS in front of the container, so Tomcat never validates client certificates or OCSP. |
| HIGH | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.116, 10.1.52, 11.0.20 | CVE-2026-24880 | pom | fix (DEP-01) | Fixed in 10.1.52 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.116, 10.1.54, 11.0.21 | CVE-2026-34483 | pom | not-affected | No JsonAccessLogValve is configured: Boot's access log is off (server.tomcat.accesslog is unset) and no Valve setting exists under backend/src. |
| HIGH | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.117, 10.1.54, 11.0.21 | CVE-2026-34487 | pom | fix (DEP-01) | Fixed in 10.1.54 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.118, 10.1.55, 11.0.22 | CVE-2026-41284 | pom | fix (DEP-01) | Fixed in 10.1.55 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.118, 10.1.55, 11.0.22 | CVE-2026-42498 | pom | fix (DEP-01) | Fixed in 10.1.55 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.118, 10.1.55, 11.0.22 | CVE-2026-43513 | pom | not-affected | Authentication is Spring Security (SecurityConfig.java:88-89 disables formLogin and httpBasic). The repo has no web.xml, context.xml, server.xml or Tomcat Realm, so Tomcat's own authenticators and realms are never installed. |
| HIGH | org.postgresql:postgresql | 42.7.5 | 42.7.7 | CVE-2025-49146 | pom | fix (DEP-01) | Fixed in 42.7.7 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | org.postgresql:postgresql | 42.7.5 | 42.7.11 | CVE-2026-42198 | pom | fix (DEP-01) | Fixed in 42.7.11 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | org.postgresql:postgresql | 42.7.5 | 42.7.12 | CVE-2026-54291 | pom | fix (DEP-01) | Fixed in 42.7.12 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | org.springframework.boot:spring-boot | 3.4.3 | 3.3.11, 3.4.5 | CVE-2025-22235 | pom | fix (DEP-01) | Fixed in 3.4.5 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | org.springframework.boot:spring-boot | 3.4.3 | 4.0.6, 3.5.14 | CVE-2026-40973 | pom | fix (DEP-01) | Fixed in 3.5.14 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | org.springframework.data:spring-data-commons | 3.4.3 | 4.0.6, 3.5.12 | CVE-2026-41695 | pom | fix (DEP-01) | Fixed in 3.5.12 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | org.springframework.data:spring-data-commons | 3.4.3 | 4.0.6, 3.5.12 | CVE-2026-41716 | pom | fix (DEP-01) | Fixed in 3.5.12 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | org.springframework.security:spring-security-core | 6.4.3 | 6.4.10, 6.5.4 | CVE-2025-41248 | pom | not-affected | Method-security annotation lookup is never run: grep finds no @EnableMethodSecurity, @EnableGlobalMethodSecurity, @PreAuthorize, @PostAuthorize or @Secured under backend/src, and SecurityConfig authorizes by URL matcher. |
| HIGH | org.springframework.security:spring-security-crypto | 6.4.3 | 6.3.8, 6.4.4, 6.2.10, 6.1.14, 6.0.16, 5.8.18, 5.7.16 | CVE-2025-22228 | pom | fix (DEP-01) | Fixed in 6.4.4 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | org.springframework:spring-core | 6.2.3 | 6.2.11 | CVE-2025-41249 | pom | fix (DEP-01) | Fixed in 6.2.11 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | org.springframework:spring-expression | 6.2.3 | 7.0.8, 6.2.19 | CVE-2026-41850 | pom | fix (DEP-01) | Fixed in 6.2.19 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | org.springframework:spring-webmvc | 6.2.3 | 7.0.8, 6.2.19 | CVE-2026-41842 | pom | fix (DEP-01) | Fixed in 6.2.19 on the installed line; Boot 3.5.x BOM manages it. |
| HIGH | org.springframework:spring-webmvc | 6.2.3 | 7.0.8, 6.2.19 | CVE-2026-41845 | pom | fix (DEP-01) | Fixed in 6.2.19 on the installed line; Boot 3.5.x BOM manages it. |
| MEDIUM | ch.qos.logback:logback-core | 1.5.16 | 1.3.16, 1.5.19 | CVE-2025-11226 | pom | fix (DEP-01) | Highest minimal fix is 1.5.19 on the installed line; Boot 3.5.x BOM manages it. |
| MEDIUM | com.fasterxml.jackson.core:jackson-core | 2.18.2 | 2.18.6, 2.21.1 | CVE-2026-18401 | pom | fix (DEP-01) | Highest minimal fix is 2.18.6 on the installed line; Boot 3.5.x BOM manages it. |
| MEDIUM | com.fasterxml.jackson.core:jackson-databind | 2.18.2 | 2.18.8, 2.18.9, 2.18.10, 2.21.4, 2.21.5, 2.21.6, 2.22.1, 2.22.2, 3.1.4 | CVE-2026-19032, CVE-2026-54514, CVE-2026-54515, CVE-2026-59888, CVE-2026-59889, CVE-2026-77310, CVE-2026-83557, GHSA-mhm7-754m-9p8w | pom | fix (DEP-01) | Highest minimal fix is 2.18.10 on the installed line; Boot 3.5.x BOM manages it. |
| MEDIUM | io.netty:netty-codec | 4.1.118.Final | 4.1.125.Final | CVE-2025-58057 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| MEDIUM | io.netty:netty-codec-http | 4.1.118.Final | 4.1.129.Final, 4.1.133.Final, 4.1.135.Final, 4.1.136.Final, 4.1.137.Final, 4.2.8.Final, 4.2.13.Final, 4.2.15.Final, 4.2.16.Final, 4.2.17.Final | CVE-2025-67735, CVE-2026-41417, CVE-2026-42580, CVE-2026-42581, CVE-2026-42585, CVE-2026-50020, CVE-2026-56746, CVE-2026-59898, CVE-2026-59899, CVE-2026-59903, CVE-2026-59921 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| MEDIUM | io.netty:netty-codec-http2 | 4.1.118.Final | 4.1.135.Final, 4.1.136.Final, 4.2.15.Final, 4.2.16.Final | CVE-2026-47244, CVE-2026-48043, CVE-2026-50560, CVE-2026-59900 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| MEDIUM | io.netty:netty-handler | 4.1.118.Final | 4.1.137.Final, 4.2.17.Final | CVE-2026-75596 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| MEDIUM | org.apache.logging.log4j:log4j-api | 2.24.3 | 2.25.5, 2.26.1 | CVE-2026-49844 | pom | fix (DEP-01) | Highest minimal fix is 2.25.5 on the installed line; Boot 3.5.x BOM manages it. |
| MEDIUM | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.104, 10.1.40, 11.0.6 | CVE-2025-31650 | pom | not-affected | HTTP/2 is not enabled: no server.http2 setting under backend/src/main/resources and no use-http2 flag in scripts/, ci-cloudrun.yml or docs/CLOUD-RUN-SETUP.md, so Tomcat serves HTTP/1.1 only. |
| MEDIUM | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.106, 10.1.42, 11.0.8 | CVE-2025-49124 | pom | not-affected | Affects the Windows installer, which is not part of the tomcat-embed-core jar; the runtime image is Linux (eclipse-temurin alpine). |
| MEDIUM | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.106, 10.1.42, 11.0.8 | CVE-2025-49125 | pom | fix (DEP-01) | Highest minimal fix is 10.1.42 on the installed line; Boot 3.5.x BOM manages it. |
| MEDIUM | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.106, 10.1.42, 11.0.8 | CVE-2025-55668 | pom | not-affected | No RewriteValve is configured: no rewrite.config or Valve setting under backend/src, and Boot adds none by default. |
| MEDIUM | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.113, 10.1.50, 11.0.15 | CVE-2025-66614 | pom | not-affected | The Tomcat connector has no TLS: no server.ssl setting under backend/src, and Cloud Run terminates TLS in front of the container, so Tomcat never validates client certificates or OCSP. |
| MEDIUM | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.116, 10.1.53, 11.0.20 | CVE-2026-25854 | pom | not-affected | No LoadBalancerDrainingValve is configured: no Valve setting exists under backend/src and Boot adds none by default. |
| MEDIUM | org.springframework.boot:spring-boot-autoconfigure | 3.4.3 | 3.5.15, 4.0.7 | CVE-2026-41001 | pom | fix (DEP-01) | Highest minimal fix is 3.5.15 on the installed line; Boot 3.5.x BOM manages it. |
| MEDIUM | org.springframework.data:spring-data-commons | 3.4.3 | 3.5.12, 4.0.6 | CVE-2026-41711, CVE-2026-41721 | pom | fix (DEP-01) | Highest minimal fix is 3.5.12 on the installed line; Boot 3.5.x BOM manages it. |
| MEDIUM | org.springframework.security:spring-security-core | 6.4.3 | 6.4.4 | CVE-2025-22223 | pom | not-affected | Method-security annotation lookup is never run: grep finds no @EnableMethodSecurity, @EnableGlobalMethodSecurity, @PreAuthorize, @PostAuthorize or @Secured under backend/src, and SecurityConfig authorizes by URL matcher. |
| MEDIUM | org.springframework.security:spring-security-core | 6.4.3 | 6.5.10, 7.0.5 | CVE-2026-22751 | pom | not-affected | JdbcOneTimeTokenService is not used: grep finds no oneTimeToken configuration or OneTimeToken class under backend/src. |
| MEDIUM | org.springframework.security:spring-security-web | 6.4.3 | 6.5.11 | CVE-2026-47838 | pom | not-affected | X.509 client-certificate login is not configured: grep finds no x509 setting under backend/src, and the app has no TLS client auth. |
| MEDIUM | org.springframework:spring-expression | 6.2.3 | 6.2.19, 7.0.8 | CVE-2026-41851 | pom | fix (DEP-01) | Highest minimal fix is 6.2.19 on the installed line; Boot 3.5.x BOM manages it. |
| MEDIUM | org.springframework:spring-web | 6.2.3 | 6.1.21, 6.2.8, 6.2.19, 7.0.8 | CVE-2025-41234, CVE-2026-41854 | pom | fix (DEP-01) | Highest minimal fix is 6.2.19 on the installed line; Boot 3.5.x BOM manages it. |
| MEDIUM | org.springframework:spring-webmvc | 6.2.3 | 6.2.10, 6.2.17, 6.2.18, 6.2.19, 7.0.6, 7.0.7, 7.0.8 | CVE-2025-41242, CVE-2026-22737, CVE-2026-22745, CVE-2026-41841, CVE-2026-41843, CVE-2026-41844, CVE-2026-41846, CVE-2026-41853 | pom | fix (DEP-01) | Highest minimal fix is 6.2.19 on the installed line; Boot 3.5.x BOM manages it. |
| LOW | ch.qos.logback:logback-core | 1.5.16 | 1.5.25, 1.5.33, 1.5.34 | CVE-2026-10532, CVE-2026-1225, CVE-2026-9828 | pom | fix (DEP-01) | Highest minimal fix is 1.5.34 on the installed line; Boot 3.5.x BOM manages it. |
| LOW | io.netty:netty-codec-http | 4.1.118.Final | 4.1.125.Final, 4.2.5.Final | CVE-2025-58056 | pom | not-affected | Netty is on the classpath only through software.amazon.awssdk:netty-nio-client, the S3 async client's HTTP engine. StorageConfig.java:80 builds a sync S3Client on UrlConnectionHttpClient and grep finds no S3AsyncClient or io.netty use under backend/src, so no netty code runs. |
| LOW | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.104, 10.1.40, 11.0.6 | CVE-2025-31651 | pom | not-affected | No RewriteValve is configured: no rewrite.config or Valve setting under backend/src, and Boot adds none by default. |
| LOW | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.105, 10.1.41, 11.0.7 | CVE-2025-46701 | pom | not-affected | No CGI servlet is configured: embedded Tomcat registers none and no web.xml exists in the repo. |
| LOW | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.109, 9.0.110, 10.1.45, 10.1.47, 11.0.11, 11.0.12 | CVE-2025-55754, CVE-2025-61795 | pom | fix (DEP-01) | Highest minimal fix is 10.1.47 on the installed line; Boot 3.5.x BOM manages it. |
| LOW | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.118, 10.1.55, 11.0.22 | CVE-2026-43514 | pom | not-affected | No AJP connector exists: embedded Tomcat starts only the HTTP connector and backend/src configures no other. |
| LOW | org.springframework.security:spring-security-core | 6.4.3 | 6.5.10, 7.0.5 | CVE-2026-22746 | pom | fix (DEP-01) | Highest minimal fix is 6.5.10 on the installed line; Boot 3.5.x BOM manages it. |
| LOW | org.springframework:spring-context | 6.2.3 | 6.1.20, 6.2.7 | CVE-2025-22233 | pom | fix (DEP-01) | Highest minimal fix is 6.2.7 on the installed line; Boot 3.5.x BOM manages it. |
| LOW | org.springframework:spring-core | 6.2.3 | 6.2.19, 7.0.8 | CVE-2026-41848 | pom | fix (DEP-01) | Highest minimal fix is 6.2.19 on the installed line; Boot 3.5.x BOM manages it. |
| LOW | org.springframework:spring-expression | 6.2.3 | 6.2.19, 7.0.8 | CVE-2026-41852 | pom | fix (DEP-01) | Highest minimal fix is 6.2.19 on the installed line; Boot 3.5.x BOM manages it. |
| LOW | org.springframework:spring-webmvc | 6.2.3 | 6.2.17, 6.2.18, 7.0.6, 7.0.7 | CVE-2026-22735, CVE-2026-22741 | pom | fix (DEP-01) | Highest minimal fix is 6.2.18 on the installed line; Boot 3.5.x BOM manages it. |

## Worklist

### DEP-01 — Spring Boot 3.5.x parent (Phase 130)

| Package | Installed | Target fixed-in | IDs | Targets | Highest severity |
|---|---|---|---|---|---|
| org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 10.1.58 | CVE-2025-48988, CVE-2025-49125, CVE-2025-52520, CVE-2025-53506, CVE-2025-55754, CVE-2025-61795, CVE-2026-24880, CVE-2026-34487, CVE-2026-41284, CVE-2026-42498, CVE-2026-43515, CVE-2026-65182 | backend-deps | CRITICAL |
| org.springframework.security:spring-security-web | 6.4.3 | 6.5.9 | CVE-2026-22732 | backend-deps | CRITICAL |
| org.springframework:spring-webmvc | 6.2.3 | 6.2.19; 7.0.9 (major) for CVE-2026-47884, CVE-2026-47890 | CVE-2025-41242, CVE-2026-22735, CVE-2026-22737, CVE-2026-22741, CVE-2026-22745, CVE-2026-41841, CVE-2026-41842, CVE-2026-41843, CVE-2026-41844, CVE-2026-41845, CVE-2026-41846, CVE-2026-41853, CVE-2026-47884, CVE-2026-47890 | backend-deps | CRITICAL |
| com.fasterxml.jackson.core:jackson-core | 2.18.2 | 2.18.11 | CVE-2026-18401, CVE-2026-68494, CVE-2026-89407, CVE-2026-89425 | backend-deps | HIGH |
| com.fasterxml.jackson.core:jackson-databind | 2.18.2 | 2.18.11 | CVE-2026-19032, CVE-2026-54512, CVE-2026-54513, CVE-2026-54514, CVE-2026-54515, CVE-2026-59888, CVE-2026-59889, CVE-2026-68497, CVE-2026-77310, CVE-2026-83557, CVE-2026-91776, CVE-2026-91777, GHSA-mhm7-754m-9p8w | backend-deps | HIGH |
| org.postgresql:postgresql | 42.7.5 | 42.7.12 | CVE-2025-49146, CVE-2026-42198, CVE-2026-54291 | backend-deps | HIGH |
| org.springframework.boot:spring-boot | 3.4.3 | 3.5.14 | CVE-2025-22235, CVE-2026-40973 | backend-deps | HIGH |
| org.springframework.data:spring-data-commons | 3.4.3 | 3.5.12 | CVE-2026-41695, CVE-2026-41711, CVE-2026-41716, CVE-2026-41721 | backend-deps | HIGH |
| org.springframework.security:spring-security-crypto | 6.4.3 | 6.4.4 | CVE-2025-22228 | backend-deps | HIGH |
| org.springframework:spring-core | 6.2.3 | 6.2.19 | CVE-2025-41249, CVE-2026-41848 | backend-deps | HIGH |
| org.springframework:spring-expression | 6.2.3 | 6.2.19 | CVE-2026-41850, CVE-2026-41851, CVE-2026-41852 | backend-deps | HIGH |
| ch.qos.logback:logback-core | 1.5.16 | 1.5.34 | CVE-2025-11226, CVE-2026-10532, CVE-2026-1225, CVE-2026-9828 | backend-deps | MEDIUM |
| org.apache.logging.log4j:log4j-api | 2.24.3 | 2.25.5 | CVE-2026-49844 | backend-deps | MEDIUM |
| org.springframework.boot:spring-boot-autoconfigure | 3.4.3 | 3.5.15 | CVE-2026-41001 | backend-deps | MEDIUM |
| org.springframework:spring-web | 6.2.3 | 6.2.19 | CVE-2025-41234, CVE-2026-41854 | backend-deps | MEDIUM |
| org.springframework.security:spring-security-core | 6.4.3 | 6.5.10 | CVE-2026-22746 | backend-deps | LOW |
| org.springframework:spring-context | 6.2.3 | 6.2.7 | CVE-2025-22233 | backend-deps | LOW |

#### Not-affected but fixable within the current major (optional in the same bump)

- io.netty:netty-handler 4.1.118.Final to 4.1.137.Final (backend-deps; CVE-2026-44249, CVE-2026-45416, CVE-2026-50010, CVE-2026-75595, CVE-2026-75596)
- org.apache.tomcat.embed:tomcat-embed-core 10.1.36 to 10.1.58 (backend-deps; CVE-2025-31650, CVE-2025-31651, CVE-2025-46701, CVE-2025-48989, CVE-2025-49124, CVE-2025-55668, CVE-2025-55752, CVE-2025-66614, CVE-2026-24734, CVE-2026-25854, CVE-2026-34483, CVE-2026-41293, CVE-2026-43512, CVE-2026-43513, CVE-2026-43514, CVE-2026-65905, CVE-2026-68525)
- org.springframework.security:spring-security-core 6.4.3 to 6.5.10 (backend-deps; CVE-2025-22223, CVE-2025-41232, CVE-2025-41248, CVE-2026-22751)
- io.netty:netty-codec 4.1.118.Final to 4.1.136.Final (backend-deps; CVE-2025-58057, CVE-2026-42583, CVE-2026-59901)
- io.netty:netty-codec-http 4.1.118.Final to 4.1.137.Final (backend-deps; CVE-2025-58056, CVE-2025-67735, CVE-2026-33870, CVE-2026-41417, CVE-2026-42580, CVE-2026-42581, CVE-2026-42584, CVE-2026-42585, CVE-2026-42587, CVE-2026-50020, CVE-2026-55831, CVE-2026-55833, CVE-2026-56745, CVE-2026-56746, CVE-2026-59898, CVE-2026-59899, CVE-2026-59903, CVE-2026-59921)
- io.netty:netty-codec-http2 4.1.118.Final to 4.1.136.Final (backend-deps; CVE-2025-55163, CVE-2026-33871, CVE-2026-42587, CVE-2026-47244, CVE-2026-48043, CVE-2026-50560, CVE-2026-56819, CVE-2026-59900)
- org.springframework.security:spring-security-web 6.4.3 to 6.5.11 (backend-deps; CVE-2026-47838)

### DEP-02 — backend dependencies and base image (Phase 130)

None.

### DEP-03 — frontend dependencies and base image (Phase 131)

Frontend targets are triaged in Task 2 and Plan 129-03.
