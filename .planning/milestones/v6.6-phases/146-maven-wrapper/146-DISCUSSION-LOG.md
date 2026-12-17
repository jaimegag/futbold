# Phase 146: Maven Wrapper - Discussion Log

> **Audit trail only.** Do not use this log as input to planning, research or execution agents.
> CONTEXT.md holds the decisions; this log keeps the alternatives that were considered.

**Date:** 2026-12-11
**Phase:** 146-maven-wrapper
**Areas discussed:** Version & wrapper form, Docker build stage, Scripts that run mvn, Sweep boundary

---

## Todo fold

| Option | Description | Selected |
|--------|-------------|----------|
| Fold part 2 | Record part 2 as this phase's source; the todo closes when the last part lands | ✓ |
| Don't fold | Leave the todo for the milestone as a whole | |

## Version & wrapper form

| Option | Description | Selected |
|--------|-------------|----------|
| 3.9.16 | Newest 3.9 release on Maven Central | ✓ |
| 3.9.9 | Matches the local SDKMAN Maven | |

| Option | Description | Selected |
|--------|-------------|----------|
| Script-only | Wrapper 3.3.x default, no jar in git | ✓ |
| Jar-based | Also commits `.mvn/wrapper/maven-wrapper.jar` | |

| Option | Description | Selected |
|--------|-------------|----------|
| Pin the sha256 | `distributionSha256Sum` from Maven Central | ✓ |
| No checksum | Trust the TLS download | |

## Docker build stage

| Option | Description | Selected |
|--------|-------------|----------|
| eclipse-temurin:21-jdk-alpine | JDK only; Maven comes from the wrapper | ✓ |
| Pinned maven:3.9.16 image | Still runs ./mvnw; the image's Maven goes unused | |

| Option | Description | Selected |
|--------|-------------|----------|
| Keep floating | JDK/JRE tags keep picking up security patches | ✓ |
| Pin by digest | Reproducible images, but a manual bump for every CVE | |

## Scripts that run mvn

| Option | Description | Selected |
|--------|-------------|----------|
| Switch security-scan.sh to backend/mvnw | Drops `mvn` from the CLAUDE.md step 0 prerequisites | ✓ |
| Leave it on PATH mvn | Still needs a system Maven | |

| Option | Description | Selected |
|--------|-------------|----------|
| `(cd backend && ./mvnw spring-boot:run)` | Matches the README shape | ✓ |
| `backend/mvnw -f backend/pom.xml …` | Keeps the run-from-repo-root shape | |

## Sweep boundary

| Option | Description | Selected |
|--------|-------------|----------|
| Leave history as written | Sweep live instructions only | ✓ |
| Rewrite everything | Including the archive | |

| Option | Description | Selected |
|--------|-------------|----------|
| Update Java comments | Two-line wording change | ✓ |
| Leave them | Outside DOC-36's list | |

| Option | Description | Selected |
|--------|-------------|----------|
| Replace `Bash(mvn:*)` | List `Bash(./mvnw:*)` only | ✓ |
| Keep both | More lenient | |

| Option | Description | Selected |
|--------|-------------|----------|
| Fix broken commands in this sweep | `mvn flyway:migrate` (no plugin), `-pl backend` (single module); rule 2(b) | ✓ |
| Mechanical swap only | Would need a written residual reason | |

## Claude's Discretion

- Dockerfile layer ordering for caching
- Whether setup-java's maven cache covers `~/.m2/wrapper`
- The exact `security-scan.sh` invocation shape
- The `wrapper:wrapper` generation invocation

## Deferred Ideas

None.
