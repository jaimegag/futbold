---
created: 2026-08-03T00:00:00.000Z
title: Migrate @MockBean to @MockitoBean — hard blocker for the Spring Boot 4 upgrade
area: backend
resolves_phase: 81
do_at: Before or as the first step of a Spring Boot 4 upgrade. Safe to do now on 3.4.3 — the replacement already exists.
files:

  - backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java
  - backend/pom.xml (only if bundled with the Boot version bump)

audit_acknowledged:
  milestone: v4.2
  at: 2026-08-22
---

## Problem

Surfaced by CI warnings on the first post-v4.1 run (2026-08-03, both workflows green):

> `org.springframework.boot.test.mock.mockito.MockBean` in
> `org.springframework.boot.test.mock.mockito` has been deprecated and marked for removal

Two occurrences, both in one file:

```
backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java:7   (import)
backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java:61  (@MockBean)
backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java:69  (@MockBean)
```

No `@SpyBean` anywhere in the codebase (checked) — so `ViewerAuthorizationTest` is the whole
surface.

## Why this matters more than a normal deprecation

Current version: **Spring Boot 3.4.3** (`pom.xml:11`).

`@MockBean`/`@SpyBean` were deprecated in Boot 3.4 in favor of the Spring Framework 6.2 bean-override
API (`@MockitoBean`/`@MockitoSpyBean`), and are **removed in Spring Boot 4.0** — not merely
deprecated further. So on a Boot 4 upgrade this is not a warning to triage later; the test source
stops compiling and `test-backend` goes red in both CI workflows, which gates `deploy` in both. It
turns a version bump into a broken pipeline unless done first.

Doing it **now, on 3.4.3**, decouples the two changes: `@MockitoBean` already exists in this
version, so the migration is independently verifiable against a green build before any Boot version
moves.

## Fix

```java
// remove
import org.springframework.boot.test.mock.mockito.MockBean;
// add
import org.springframework.test.context.bean.override.mockito.MockitoBean;
```

then `@MockBean` → `@MockitoBean` at both sites.

Note the package change is not cosmetic — `@MockitoBean` lives in **spring-test**
(`org.springframework.test.context.bean.override.mockito`), not in spring-boot-test. It is part of
the general Framework bean-override mechanism rather than a Boot-specific one.

**Semantics worth verifying, not assuming:** the bean-override API is not a drop-in rename in every
case. Differences to check against this specific test — reset behavior between test methods, and
how a mock replaces a bean that does not already exist in the context (the old `@MockBean` would
create one; the override API is stricter about this in some configurations). If
`ViewerAuthorizationTest` mocks a bean absent from its slice, that is where it will bite.

## Verification

```bash
cd backend && mvn --batch-mode verify
```

Use `verify`, not `test` — this pom has no Failsafe plugin, so a bare `mvn -B test` runs
`*Test.java` only and would skip the `*IT.java` Testcontainers classes. `ViewerAuthorizationTest`
is a `*Test`, so `test` would cover this file, but `verify` is what CI runs and is the honest gate.

Expect the two deprecation warnings to disappear from the `test-backend` job output.

## If bundling with the Spring Boot 4 upgrade

Do this migration **first, as its own commit**, so a green build separates "test API migrated" from
"framework version bumped". If the upgrade then goes wrong, the failure is unambiguous.

Other things that will want checking in a Boot 4 pass, listed here only so they are not forgotten —
each needs its own verification, none is asserted here:

- Java baseline (Boot 4 raises the minimum; this project builds on JDK 21 per both CI workflows)
- Flyway, Testcontainers, and Hibernate versions come from the Boot parent's dependency management
  and will move with it — 13 migrations (V1–V13) currently applied

- `SecurityConfig` / `TestSecurityConfig` — the `@Profile("it")` split and the
  `PasswordEncoderFactories.createDelegatingPasswordEncoder()` + `{noop}` arrangement documented in
  CLAUDE.md are exactly the kind of thing a Spring Security major touches

## Related

- [[2026-08-03-player-builder-default-annotations]] — the other warning from the same CI run; both
  are small backend-hygiene items that could share a phase.

---

## Closed 2026-08-23 (v4.3 scoping)

The underlying fix shipped in **v4.2** and is enforced by a guard test; this file was simply never
moved out of `pending/`, which made the v4.3 backlog look larger than it was. Verified against the
live repo at scoping, not assumed. A proposed Phase 87 "Backend Hygiene Regression Lock" was
dropped rather than run as ceremony over already-guarded code — see `.planning/ROADMAP.md`'s
v4.3 structure note.
