---
phase: 152-public-facing-docs
plan: 02
subsystem: docs
tags: [readme, outsider-wording, spring-boot-badge, first-login]
requires:
  - phase: 152-public-facing-docs
    provides: plan 152-01's SECURITY.md (links README.md#try-it, which plan 152-03 adds)
provides:
  - README opening that says Futbold is a self-hosted, single-team app run by one manager, with SubTime optional
  - one-line maintenance statement (personal project, issues welcome, no outside PRs expected)
  - Spring Boot badge matching backend/pom.xml, GSD phase number removed from the Railway section, corrected First Login viewer sentence
affects: [152-03, 153-flip-and-settings]
actuals:
  tokens: 1033
  tasks: 2
  commits: 2
plan_head_before: 76a80927953632c5bfe8f58bdb46b680674b36e9
plan_head_after: 42803867d59789ed5315cc19d3eda8a9f01449d5
tech-stack:
  added: []
  patterns:
    - "README claims about versions and accounts are checked against pom/package.json/Dockerfile/workflow/yml sources before editing"
key-files:
  created: []
  modified:
    - README.md
key-decisions:
  - "Opening wording stays within D-06..D-08: no age group, club, place or person; manual entry stated before the optional SubTime import"
  - "First Login viewer sentence rewritten to match application-local.yml (viewer/viewer under the default local profile) and the prod profile (no viewer unless both variables are set), CLAUDE.md rule 2(b) cheap prose fix"
  - "docker-compose.yml's misleading commented viewer lines are left unchanged (D-01) and carried as a named residual"
requirements-completed: [DOC-37]
coverage:
  - id: D1
    description: "README line 3 opens with the self-hosted, single-team, run-by-its-manager description with SubTime presented as optional; line 5 is the maintenance line"
    requirement: DOC-37
    verification:
      - kind: other
        ref: "OPENING_OK verify command (line 3 and line 5 required strings, shields.io badge lines identical to a00a6305 apart from the Spring Boot version, frontend/ and backend/ unchanged)"
        status: pass
    human_judgment: true
    rationale: "Whether the opening reads as intended to someone who knows nothing about the team is a judgment call no command asserts"
  - id: D2
    description: "Spring Boot badge reads 3.5, no GSD phase number or decision id remains, Railway section reads 'until October 2026', First Login viewer sentence matches the code"
    requirement: DOC-37
    verification:
      - kind: other
        ref: "WORDING_OK verify command (badge, phase-number regex 0, viewer sentence, heading list and technical sections identical to a00a6305)"
        status: pass
    human_judgment: false
  - id: D3
    description: "README reads 0 hits against both v6.2 expression lists, doc-links is green in a clean worktree, seed-demo.test.sh is green"
    verification:
      - kind: other
        ref: "README_OUTSIDER_OK (README.md narrow hits=0, broad hits=0, seed-demo.test.sh exit 0) and DOC_LINKS_CLEAN_OK (Results: 7 passed, 0 failed), run after each task"
        status: pass
    human_judgment: false
duration: 1min
completed: 2026-12-23
status: complete
---

# Phase 152 Plan 02: README Outsider Opening Summary

**README now opens as a self-hosted, single-team app run by one manager with SubTime optional and a one-line maintenance note, with the stale Spring Boot badge, a GSD phase number and a wrong First Login viewer sentence fixed and every technical section byte-identical**

## Performance

- **Duration:** 1 min of executor time (23:24Z to 23:25Z)
- **Tasks:** 2 (one tracer, one auto)
- **Files modified:** 1 (README.md: 6 insertions, 4 deletions)

## Accomplishments

- Line 3 of `README.md` says Futbold is a self-hosted web app for one soccer team, run by its manager, one team per deployment and not a multi-club service; matches and stats can be entered by hand and an optional SubTime CSV import fills them in automatically. It names no age group, club, place or person.
- Line 5 is the maintenance line: a personal project kept up by one person, issues welcome, outside pull requests not expected. The badge block starts on line 7.
- Spring Boot badge reads 3.5 (`backend/pom.xml` pins 3.5.16). The Railway (paused) section's first sentence reads `until October 2026`; no GSD phase number or decision id remains in the README.
- First Login's last sentence no longer claims that leaving the viewer variables unset means no viewer account exists. It now says the account exists when both `VIEWER_USERNAME` and `VIEWER_PASSWORD` are set, that local runs use the default `local` profile which sets `viewer` / `viewer` in `backend/src/main/resources/application-local.yml`, and that `prod` creates none unless both are set.

## Task Commits

1. **Task 1 (tracer): outsider opening and maintenance line** - `8bdd8e09` (docs)
2. **Task 2: badge, Railway history and First Login viewer wording** - `42803867` (docs)

**Plan metadata:** committed separately after this file (docs: complete plan).

## Files Created/Modified

- `README.md` - opening paragraphs, Spring Boot badge version, Railway sentence, First Login viewer sentence

## Decisions Made

Version claims checked at execution time, each against its source:

- Spring Boot 3.5 (badge corrected from 3.4): `backend/pom.xml` parent `spring-boot-starter-parent` 3.5.16.
- Java 21, left as is: `backend/pom.xml` `<java.version>21`, `.github/workflows/ci-cloudrun.yml` `java-version: '21'`.
- React 19, left as is: `frontend/package.json` `"react": "^19.3.1"`.
- PostgreSQL 16, left as is: `docker-compose.yml` `image: postgres:16`.
- Node.js 24, left as is: `frontend/Dockerfile` `FROM node:24-alpine`, `ci-cloudrun.yml` `node-version: '24'`.
- Viewer account facts: `application.yml` (`viewer.username: ${VIEWER_USERNAME:}` and `spring.profiles.active: local`), `application-local.yml` (`viewer` / `viewer`), `application-prod.yml` (no viewer keys), `ViewerProperties.isEnabled()` (both values non-blank).

## Verification Results

- `OPENING_OK`, `README_OUTSIDER_OK`, `DOC_LINKS_CLEAN_OK` after Task 1; `WORDING_OK`, `README_OUTSIDER_OK`, `DOC_LINKS_CLEAN_OK` after Task 2.
- Scrub counts, counts only, committed README after each task: `README.md narrow hits=0`, `README.md --broad hits=0`.
- doc-links in a clean throwaway worktree of the committed HEAD: `scan set is non-empty (16 files)`, `Results: 7 passed, 0 failed`.
- `seed-demo.test.sh` exits 0 (README screenshot wiring intact).
- `git diff --quiet a00a6305 HEAD -- frontend backend docker-compose.yml docs/images` succeeds, so the frontend and backend test gates do not apply (D-20).
- `git worktree list` shows only the main worktree; `git status --porcelain` is clean.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None. The tracer gate ran in end-of-phase mode with an automated-only verify: re-ran end to end, passed, continued to Task 2.

## Named Residuals

- **docker-compose.yml commented viewer lines.** Its commented `VIEWER_USERNAME` / `VIEWER_PASSWORD` lines say uncommenting them creates a local viewer account, but the default `local` profile already creates one. Reason carried: D-01 keeps `docker-compose.yml` unchanged in this phase. Suggested follow-up: a `/gsd-quick` fix after Phase 152.

## Known Stubs

One forward reference carried from plan 152-01, not a stub of this plan: SECURITY.md links `README.md#try-it`, and the `## Try It` heading does not exist yet. Plan 152-03 adds it.

## Threat Flags

None. Scrub check reads 0 hits against both v6.2 lists (T-152-06); the First Login sentence now matches the code (T-152-07).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for Plan 152-03 (`## Try It` section, final SC-4 check over README.md and SECURITY.md). It must add the `## Try It` heading between `## Screenshots` and `## Prerequisites`.

---
*Phase: 152-public-facing-docs*
*Completed: 2026-12-23*

## Self-Check: PASSED

- FOUND: README.md, .planning/phases/152-public-facing-docs/152-02-SUMMARY.md
- FOUND commits: 8bdd8e09, 42803867 (both ancestors of HEAD)
