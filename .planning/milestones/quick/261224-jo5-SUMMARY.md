---
phase: quick-261224-jo5
plan: 01
subsystem: security-scan
tags: [trivy, spring, cve, sqlite-libs, v7.0-close]
milestone_context: "during the v7.0 close (step 0 scan)"
requires: []
provides:
  - version-pinned not-affected triage for spring-beans CVE-2026-59282 and spring-webmvc CVE-2026-59313
  - removal of the lapsed sqlite-libs CVE-2026-119586 entry
  - v7.0 close security posture record
affects: [.trivyignore.yaml]
tech-stack:
  added: []
  patterns: []
key-files:
  modified:
    - .trivyignore.yaml
key-decisions:
  - "CVE-2026-59282 not-affected: no handler binds a command object, so no DataBinder property path with a list index is reachable from a request"
  - "CVE-2026-59313 not-affected: no functional-framework endpoint and no SSE anywhere in backend/src"
  - "sqlite-libs entry removed: the backend image ships 3.54.1-r1, so the r0-pinned entry matched nothing, as its statement planned"
requirements-completed: [V7.0-CLOSE-SCAN-01]
status: complete
duration: ~40m (three scan runs)
completed: 2026-12-25
actuals:
  tasks: 2
  commits: 2
plan_head_before: af1130202ecab8d68e592221db57143bc508ed4e
plan_head_after: ec5036b8
---

# Quick 261224-jo5: v7.0 close scan findings

The v7.0 close step 0 scan (`bash scripts/security-scan.sh --posture`) now exits 0 with
`SECURITY SCAN: PASSED`.

## Runs

1. **COULD NOT RUN (exit 2).** The backend image build failed on a Docker 500 while pulling
   `moby/buildkit:buildx-stable-1`. A manual pull then succeeded and the builder reported the
   `docker` driver, so this was a transient setup error, not a finding. The scan was re-run once.
2. **FOUND (exit 1).** Two findings, the same in `backend/pom.xml` and the backend image:
   - `spring-beans` 6.2.19, CVE-2026-59282 (HIGH): denial of service through unbounded list growth
     in `AbstractNestablePropertyAccessor` during data binding.
   - `spring-webmvc` 6.2.19, CVE-2026-59313 (CRITICAL): stream corruption in Server-Sent Events
     emitted through the Spring MVC functional web framework.
   For both, the only OSS fix is 7.0.9 (Spring Framework 7, which needs Boot 4).
3. **PASSED (exit 0)** after the triage below; a fourth run after removing the lapsed entry also
   PASSED, and its posture line is the one recorded.

## Evidence

- All 61 handler mappings in `backend/src/main` take only `@PathVariable`, `@RequestParam`
  (scalars, `List<Long>`, `List<String>`, `MultipartFile`), Jackson `@RequestBody` or
  `HttpServletRequest`. There is no `@ModelAttribute`, `@InitBinder`, `DataBinder`, `BeanWrapper`
  or `PropertyAccessor` use, and `formLogin` is disabled (login is a JSON body). A `@RequestParam`
  list goes through type conversion, not a bean property path, so no request reaches the indexed
  path in CVE-2026-59282.
- No `RouterFunction`, `ServerResponse`, `.sse(`, `SseEmitter`, `ServerSentEvent` or
  `text/event-stream` appears in `backend/src/main`, so CVE-2026-59313's path is absent.
- The rebuilt backend image lists `sqlite-libs-3.54.1-r1`, so the r0-pinned CVE-2026-119586 entry
  matched nothing and was removed.

## Posture recorded

**Security posture:** trivy 0.76.1, DB 2026-12-25 — 0 fixable HIGH/CRITICAL; 6 accepted
not-affected (.trivyignore.yaml); 1 unfixed HIGH/CRITICAL

Entries re-reviewed: the five Spring entries matched live findings and stay until a Boot 4 upgrade
(pending todo `2026-12-22-upgrade-spring-boot-4.md`); CVE-2023-54404 matched nothing on this
database, but the nested dev-only zod 3.25.76 is still in the lockfile, so it stays.

## Commits

- `ec5036b8` fix(quick-261224-jo5): triage two Spring CVEs not-affected, drop the lapsed sqlite-libs entry
