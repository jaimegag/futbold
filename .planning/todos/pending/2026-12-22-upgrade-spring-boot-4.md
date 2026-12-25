---
created: 2026-12-22T00:00:00.000Z
title: Upgrade Spring Boot 3.5 → 4.x to retire the BOM overrides
area: backend
resolves_phase: null  # unscheduled; weigh when scoping the next milestone
audit_acknowledged:
  milestone: v7.0
  at: 2026-12-25
---

## Why

While the parent stays on Spring Boot 3.5, every new Tomcat 10.1 CVE needs another `tomcat.version`
pin in `backend/pom.xml`. CVE-2026-118028 (quick task 261222-vnw, 10.1.61 to 10.1.63) is the second
pin round after Phase 130 (DEP-02). Each round costs a scan failure on the deploy gate, a pom edit and
a push, and the Boot 3.x BOM does not catch up on its own.

## Facts at filing (2026-12-22; re-derive before acting)

- The parent is `spring-boot-starter-parent` 3.5.16, the newest 3.x on Maven Central. Its BOM manages
  Tomcat 10.1.55.
- The four `backend/pom.xml` overrides and their values after quick task 261222-vnw:
  `tomcat.version` 10.1.63, `jackson-bom.version` 2.21.8, `postgresql.version` 42.7.14,
  `log4j2.version` 2.25.5.
- Spring Boot 4.2.1's BOM manages `tomcat.version` 11.0.30, `jackson-bom.version` 3.1.9,
  `postgresql.version` 42.7.15 and `log4j2.version` 2.26.1, so it would retire all four overrides.
- It would also let three `.trivyignore.yaml` entries lapse: CVE-2026-47884 and CVE-2026-47890
  (spring-webmvc@6.2.19) and CVE-2026-47889 (spring-web@6.2.19), whose only OSS fix is 7.0.9.
- Zero files under `backend/src` import `com.fasterxml.jackson` (grep at filing), which shrinks the
  Jackson 2 to 3 part of the migration.
- Spring's support window for 3.5 was not verified at filing; check it at spring.io when scoping.
  No support or end-of-life date is claimed here.

## Scope when picked up

A major migration: Spring Framework 7, Tomcat 11 (Servlet 6.1), Jackson 2 to 3 (the package rename
from `com.fasterxml.jackson` to `tools.jackson`, including transitive and config use, not only
imports), and removed deprecated APIs. Re-check at that time, by grep and against the Boot 4
migration guide:

- starter and artifact names;
- Testcontainers, Flyway and AWS SDK / Cloud SQL socket-factory compatibility;
- the parent's `<pluginManagement>` Failsafe binding (CLAUDE.md's "binding is partly inherited" item;
  the local `integration-tests` execution must stay);
- CLAUDE.md's Stack line ("Spring Boot 3").

The upgrade drops every override the new BOM meets or exceeds, per the pom's own "Bumping this?"
comment.

## Source

Cloud Run CI/CD run 51080861084 (`SECURITY SCAN: FOUND`, commit 02280ea7) and quick task 261222-vnw.
