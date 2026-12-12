---
phase: 146-maven-wrapper
plan: 02
subsystem: docs
tags: [maven-wrapper, docs-sweep, security-scan, doc-links]
status: complete

requires: [146-01]
provides:
  - README, backend README, seed-demo hint and runbooks say ./mvnw
  - security-scan.sh warms the Maven cache through backend/mvnw, still COULD NOT RUN on failure
  - CLAUDE.md test commands, Close step 0 and the executor allowlist name ./mvnw
affects: [146-03 CI proof]

actuals:
  tokens: 6000
  tasks: 3
  commits: 3
plan_head_before: 398293d93674665b821a0074b14a6370134238fc
plan_head_after: d308f0b9

key-files:
  modified:
    - README.md
    - backend/README.md
    - scripts/seed-demo.sh
    - docs/DB-MIGRATION.md
    - docs/CLOUDFLARE-R2-SETUP.md
    - scripts/security-scan.sh
    - CLAUDE.md
    - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
    - backend/src/test/java/com/futbold/hygiene/NoDeprecatedMockAnnotationsTest.java

requirements-completed: [DOC-36]
---

# Phase 146 Plan 02: Docs and scripts sweep onto ./mvnw Summary

Every live instruction that told a reader to run Maven now says `./mvnw`, the scan gate warms its cache through the pinned wrapper, and two commands that were wrong regardless of the wrapper are fixed.

## Commits

| Task | Commit | Message |
|------|--------|---------|
| 1 | `d74e348d` | docs(146-02): point the READMEs, seed-demo hint and runbooks at ./mvnw |
| 2 | `f3d70e9a` | build(146-02): warm the scan's Maven cache through the wrapper; CLAUDE.md says ./mvnw |
| 3 | `d308f0b9` | docs(146-02): Java test comments cite ./mvnw |

## What changed

- **Task 1 (tracer):** README prerequisites say Maven is not needed and cite `backend/.mvn/wrapper/maven-wrapper.properties` (file, not version number); Run Locally and Backend tests use `./mvnw`. `backend/README.md` likewise. `seed-demo.sh`'s no-schema hint is `(cd backend && SPRING_PROFILES_ACTIVE=local SPRING_DATASOURCE_URL=... ./mvnw spring-boot:run)` with the env prefix inside the subshell. D-11 defects fixed: `docs/DB-MIGRATION.md` no longer names `flyway:migrate` (the pom has no such plugin; both places say start the backend once so Flyway migrates at startup), and `docs/CLOUDFLARE-R2-SETUP.md` drops the multi-module `-pl backend` flag. The README's own `(cd backend && ./mvnw -B test)` ran green: 205 tests, 0 failures, BUILD SUCCESS.
- **Task 2:** `security-scan.sh` section 5 checks `[ ! -x backend/mvnw ]` and runs `backend/mvnw -B -q -f backend/pom.xml dependency:resolve`; both failure branches call `could_not_run` (COULD NOT RUN, exit 2), nothing else in the script changed. The exact warm-up line run from the repo root exits 0. CLAUDE.md: Backend tests bullet, ITs bullet, permanent-gap item 1 and the `-Dtest` sentence say `./mvnw`; a sentence says Maven runs only through the wrapper; Close step 0 lists Docker, Java 21, `jq` and `curl` and says Maven comes from `backend/mvnw`; the allowlist entry is `Bash(./mvnw:*)` (the system-Maven entry is gone) and the yq prose says "an unlisted `./mvnw`/`npm` call".
- **Task 3:** both Java comments cite `./mvnw`; the `NoDeprecatedMockAnnotationsTest` Javadoc now says Surefire's working directory is the module basedir under both invocation styles and only an IDE run from the repo root needs `backend/src`. Comment text only. Both classes pass (65 tests, 0 failures).

## Verification

- `cd backend && ./mvnw -B test`: 205 tests, 0 failures, BUILD SUCCESS (after Task 1).
- `bash -n` clean on `scripts/seed-demo.sh` and `scripts/security-scan.sh`.
- Sweep: `git grep -w mvn` over the live paths (excluding the four D-08 provenance files) leaves exactly four lines, all `.mvn` path citations, not Maven commands (see Deviations). With `(?<![.\w])mvn(?!\w)` the sweep prints nothing (rc 1).
- doc-links in a throwaway worktree of HEAD (`d308f0b9`): `Results: 7 passed, 0 failed`, `DOC-LINKS PASSED`; `extracted 157 concrete paths (floor 40)`, `all 146 checkable cited paths resolve`. Worktree removed.
- D-08 (no edit): `.planning/PROJECT.md` line 1241 sits under the dated `Test & CI state (v4.3 shipped 2026-08-31)` snapshot, so it is historical and stays as written. PROJECT.md's `## Current State` section names no Maven command (`grep -cw mvn` = 0), so its sweep is a verified no-op.
- D-08 commit check: `git log --name-only` over the three 146-02 commits against `.planning/`, `backend/pom.xml` and the classifier provenance files prints nothing. STATE.md was left unstaged.

## Deviations from Plan

**1. [Acceptance criterion, not a defect] `grep -cw mvn` == 0 cannot hold for files that cite the pin file.** `grep -w` treats `.` and `/` as word boundaries, so `backend/.mvn/wrapper/maven-wrapper.properties` counts as a hit for `mvn`. The plan itself requires that citation in README.md (Task 1) and CLAUDE.md (Task 2), and I added it as a comment in `security-scan.sh`; `backend/Dockerfile`'s `COPY .mvn .mvn` (146-01) is the same case. Four hits remain: CLAUDE.md:107, README.md:49, backend/Dockerfile:4, scripts/security-scan.sh:145. None is a Maven command; I verified the intent with a PCRE sweep that excludes `.mvn`, which is empty. Same finding as 146-01 deviation 2.

No other deviations. No Rule 1 to 4 fixes were needed.

## Known Stubs

None.

## Threat Flags

None.

## Self-Check: PASSED

- FOUND commits in HEAD ancestry: d74e348d, f3d70e9a, d308f0b9
- FOUND all nine files modified as listed
