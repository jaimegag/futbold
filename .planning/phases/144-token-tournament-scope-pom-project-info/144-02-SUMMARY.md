---
phase: 144-token-tournament-scope-pom-project-info
plan: 02
subsystem: build
tags: [maven, pom, project-info, licensing]

requires:
  - phase: 144-token-tournament-scope-pom-project-info
    provides: "Plan 144-01's token tournament scope code, covered by this plan's full verify run"
  - phase: 139-license-asset-rights
    provides: "The POM project-info block (name, description, licenses) these elements extend"
provides:
  - "backend/pom.xml declares this project's own url, one developer and scm"
  - "Effective POM no longer credits Spring in url, scm or developers"
  - "Make-public todo step 6 marked done; steps 3 to 5 open"
affects: [make-public todo steps 3 to 5, secure-phase 144]

actuals:
  tokens: 1500
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Declare every child of url/scm explicitly: declared values print verbatim in the effective POM, inherited ones get a /futbold suffix"

key-files:
  created: []
  modified:
    - backend/pom.xml
    - .planning/todos/pending/2026-11-05-make-repo-public-with-license.md

key-decisions:
  - "D-04..D-07 implemented as decided: url and scm for https://github.com/jaimegag/futbold, one developer with id and name only, no email/organization/url/roles, no scm tag, no inherit.append.path attributes"

requirements-completed: [LIC-4]

duration: 10min
completed: 2026-11-28
plan_head_before: 4003ac5e0d4a2b542cb785c20a206bfdc00b1ece
plan_head_after: f4308dc07831093d3cc5cef334532ef0b21362b0
commits: 2
status: complete
---

# Phase 144 Plan 02: POM Project Info Summary

**`backend/pom.xml` now declares its own `<url>`, a single `<developer>` (id and name only) and a three-child `<scm>`, so the effective POM credits this project instead of Spring Boot (LIC-4).**

## Accomplishments

- Added 14 lines to `backend/pom.xml`, all outside `<build>`: `<url>`, `<developers>` (id `jaimegag`, name only) and `<scm>` (`url`, `connection`, `developerConnection`, no `<tag>`).
- Effective-POM gate printed `EFFECTIVE_POM_OK`: values verbatim, developer children exactly `id,name`, scm children exactly the three. No `/futbold` suffix appeared, so no `child.*.inherit.append.path` attribute was needed. `NO_SPRING_IN_PROJECT_INFO` printed too.
- `failsafe-binding.test.sh`: `Results: 31 passed, 0 failed`, `=== FAILSAFE-BINDING PASSED ===`. `POM_ADDITIONS_ONLY` and `BUILD_BLOCK_UNCHANGED` both printed against `e5d6ac7d`.
- Make-public todo: step 6 carries the "Done in Phase 144 (v6.5)" note, the Status line names Phase 144, `grep -c "Done in Phase"` prints 3, steps 3 to 5 untouched, file still in `pending/`. `doc-links.test.sh`: 6 passed, 0 failed, `=== DOC-LINKS PASSED ===`.

## Full backend verify (covers 144-01 and 144-02 together)

`mvn -B -f backend/pom.xml verify`, Docker up, first run, BUILD SUCCESS:

- Surefire: `Tests run: 205, Failures: 0, Errors: 0, Skipped: 0`
- Failsafe: `Tests run: 129, Failures: 0, Errors: 0, Skipped: 0` (11 IT report files)
- `PlayerViewControllerIT`: `Tests run: 44, Failures: 0, Errors: 0, Skipped: 0`

The two `ERROR ... duplicate key value` lines in the log are expected 409-path ITs (unique constraint tests), not failures. No infrastructure failure, no re-run.

## Task Commits

1. **Task 1 (tracer): url, developers, scm in backend/pom.xml** - `db480766` (feat)
2. **Task 2: todo step 6 done and full verify** - `f4308dc0` (docs)

## Deviations from Plan

None - plan executed exactly as written.

## Notes for the Orchestrator

- Editing the acknowledged make-public todo makes `audit-open` resurface it at the next scan; re-acknowledge it at the v6.5 close.
- The `<automated>` gates were run from the repo root (the pin guard was run as a root-equality check against `/Users/jaime/workspace/futbold` before each commit).

## Known Stubs

None.

## Threat Flags

None. T-144-04 (no contact detail beyond id and name) and T-144-05 (additions only, Failsafe guard and all eleven ITs green) are covered by the gates above.

## Self-Check: PASSED

- FOUND: backend/pom.xml (contains `<id>jaimegag</id>` once and the developerConnection line once)
- FOUND: .planning/todos/pending/2026-11-05-make-repo-public-with-license.md
- FOUND commit db480766, FOUND commit f4308dc0
