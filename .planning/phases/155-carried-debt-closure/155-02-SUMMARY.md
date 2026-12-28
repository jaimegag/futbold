---
phase: 155-carried-debt-closure
plan: 02
subsystem: infra
tags: [docker, alpine, trivy, maven, project-record]

requires:
  - phase: 155-carried-debt-closure
    provides: "155-01: the .mvn check catches the R-151-01 and R-151-02 spellings, so PROJECT.md may call them closed"
provides:
  - "backend/Dockerfile comments that match the linux/amd64 base and Alpine v3.24 on 2026-12-27, and an apk upgrade line without brotli-libs"
  - "The Maven Central download recorded as accepted for good, in the Dockerfile and in PROJECT.md Key Decisions (DOC-40)"
  - "Live PROJECT.md text that says Phase 155 closed R-151-01 and R-151-02"
affects: [155 phase close (two Active items move to Validated), 155 fix plan for frontend/Dockerfile, 156 first CI run]

actuals:
  tokens: 1813
  tasks: 2
  commits: 2
plan_head_before: f8d2a0d9e766d6e78dcbfcad1ed16e5302c32aeb
plan_head_after: 6c6124d0f511bcb2131ac8cb823c79a0c688a8d5

tech-stack:
  added: []
  patterns: []

key-files:
  created: []
  modified:
    - backend/Dockerfile
    - .planning/PROJECT.md

key-decisions:
  - "brotli-libs leaves the apk upgrade line: the linux/amd64 base ships 1.2.1-r0 (D-10)"
  - "The Maven Central download in every backend image build is accepted for good: the same build fetches every dependency from Central (DOC-40)"

requirements-completed: [TEST-32, DOC-39, DOC-40]

coverage:
  - id: D1
    description: "The comments in backend/Dockerfile carry the versions the amd64 base ships and Alpine v3.24 publishes, and brotli-libs is gone"
    requirement: "DOC-39"
    verification:
      - kind: manual_procedural
        ref: "docker run --platform linux/amd64 eclipse-temurin:21-jre-alpine apk policy (output below) and Alpine v3.24 secdb; grep counts from the plan's acceptance criteria"
        status: pass
    human_judgment: true
    rationale: "Whether each sentence matches the versions read is a reading; no test asserts it"
  - id: D2
    description: "The backend image built from the edited Dockerfile has no fixable HIGH or CRITICAL finding outside .trivyignore.yaml"
    requirement: "DOC-39"
    verification:
      - kind: integration
        ref: "bash scripts/security-scan.sh: SECURITY SCAN: PASSED, exit 0 (local arm64 build)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The Maven Central download is recorded as accepted with its reason, in one Dockerfile comment and one Key Decisions row"
    requirement: "DOC-40"
    verification:
      - kind: other
        ref: "grep -c DOC-40: 1 in backend/Dockerfile, 2 lines in .planning/PROJECT.md"
        status: pass
    human_judgment: true
    rationale: "Whether the recorded reason says what was decided is a reading"
  - id: D4
    description: "No live PROJECT.md text calls R-151-01 or R-151-02 open; the v7.0 text says they were carried at that close and closed in Phase 155"
    requirement: "TEST-32"
    verification:
      - kind: other
        ref: "grep -cE 'stay residuals|are named residuals' .planning/PROJECT.md is 0; git grep of R-151 hits listed below"
        status: pass
    human_judgment: true
    rationale: "The plan lists the history prohibition as judgment-verified"

duration: 13min
completed: 2026-12-27
status: complete
---

# Phase 155 Plan 02: Dockerfile comments and carried-debt record Summary

**`backend/Dockerfile` now says what the amd64 base ships and Alpine publishes, drops `brotli-libs`, and passes the security scan, while `PROJECT.md` accepts the Maven Central download and records R-151-01 and R-151-02 as closed.**

## Performance

- **Duration:** 13 min, most of it the security scan (from the recorded start, after the required reading)
- **Started:** 2026-12-28T00:24:55Z
- **Completed:** 2026-12-28T00:38:10Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- The CVE comments in `backend/Dockerfile` are current: busybox 1.37.0-r35 is published (fixed in r32), sqlite-libs 3.54.1-r1 is published, and no `.trivyignore.yaml` entry covers CVE-2026-119586.
- `brotli-libs` left the comments and the `apk upgrade` line.
- One comment above `RUN ./mvnw --version` and one Key Decisions row accept the Maven Central download (DOC-40).
- The IN-03 row, the v7.0 summary and the v7.0 state block in `PROJECT.md` say Phase 155 closed the two residuals.

## Task Commits

1. **Task 1 (tracer): backend Dockerfile comments, brotli-libs, DOC-40 line** - `d4e101b8` (docs)
2. **Task 2: PROJECT.md** - `6c6124d0` (docs)

The tracer's verify is automated only and the run uses `end-of-phase` verification, so there was no checkpoint. Its scan had passed on the committed file before Task 2 started.

## Package versions read

`docker run --rm --pull always --platform linux/amd64 eclipse-temurin:21-jre-alpine` (digest `sha256:5d7689f47d670aca766b9503a70bccc2d73b4eb9221ae8f714ae958313c4ce70`), `uname -m` printed `x86_64`. All values are the ones planning read.

| Package | Base ships | Alpine v3.24 publishes |
|---|---|---|
| brotli-libs | 1.2.1-r0 | 1.2.1-r0 |
| busybox, busybox-binsh, ssl_client | 1.37.0-r31 | 1.37.0-r35 |
| libcrypto3, libssl3, openssl | 3.5.9-r1 | 3.5.10-r0 |
| sqlite-libs | 3.53.4-r0 | 3.54.1-r1 |

**brotli-libs outcome:** the first one (shipped at 1.2.1-r0 or later), so the comment and the package were removed. No other package on the line is shipped at or above its fixed version.

The fixing versions per CVE are not in `apk policy`, so they were read from `https://secdb.alpinelinux.org/v3.24/main.json`: CVE-2026-140044 busybox 1.37.0-r32, CVE-2026-107494 openssl 3.5.10-r0, CVE-2026-119373 sqlite 3.54.1-r0, CVE-2026-119586 sqlite 3.54.1-r1.

## Security scan

One run of `bash scripts/security-scan.sh`, exit 0:

```
SECURITY SCAN: PASSED - no fixable HIGH/CRITICAL finding outside .trivyignore.yaml
```

trivy 0.76.1 (it printed a notice that 0.77.0 exists), vulnerability DB updated 2026-12-27 19:05 UTC, Java DB updated 2026-12-27 01:01 UTC. The backend image build upgraded the seven packages on the line.

## Remaining R-151 hits

`git grep -nE 'R-151-0[12]'` outside `.planning/milestones`, `MILESTONES.md`, `RETROSPECTIVE.md` and `.planning/phases`:

| Hit | Why it is right |
|---|---|
| `PROJECT.md`, v7.1 target features | A goal of this phase |
| `PROJECT.md`, v7.0 summary | Says they were carried at the v7.0 close and closed in Phase 155 |
| `PROJECT.md`, Active item | A goal of this phase; it moves to Validated at the phase close |
| `PROJECT.md`, IN-03 row | Says Phase 155 closed them |
| `PROJECT.md`, v7.0 state block (two lines) | The list of what that close carried, followed by what closed since |
| `PROJECT.md`, dated footer for the v7.1 start | A dated record |
| `REQUIREMENTS.md`, TEST-32 | The requirement of this phase |
| `ROADMAP.md`, Phase 155 entries | The goal, success criteria and plan list of this phase |

`MILESTONES.md`, `RETROSPECTIVE.md`, `.planning/milestones/` and `.github/workflows` are unchanged since `c3fb3166`.

## Decisions Made

- None beyond the plan; see key-decisions.
- `actuals.tokens` is chars/4 over the `git diff` of the two task commits (7,251 characters). The plan estimated 15,000.

## Deviations from Plan

None - plan executed as written. No auto-fixes were needed. Two read-only checks went beyond the plan's commands: the Alpine secdb lookup above, and an amd64 read of `nginx:alpine` for the finding below.

## Issues Encountered

`frontend/Dockerfile` has stale comments of the same kind: on amd64, `nginx:alpine` now ships libxslt 1.1.43-r4 and libxml2 2.13.9-r5, so both should leave its `apk upgrade` line, and Alpine publishes busybox 1.37.0-r35, not r32. It was not changed here because this plan and DOC-39 name the backend file only. It needs a fix plan in Phase 155 (CLAUDE.md rule 2(b)); details are in `deferred-items.md`.

## Known Stubs

None.

## Not verified

- The scan builds for the local arm64 host. The linux/amd64 image was not built or scanned; the `security-scan` job does that in Phase 156.
- Nothing was pushed or dispatched.

## User Setup Required

None.

## Next Phase Readiness

At the phase close, the two Active items in `PROJECT.md` (the `backend/.mvn/` check, and the Dockerfile comment with the Maven Central download) still have to move to Validated (D-15). The `frontend/Dockerfile` comments are open.

---
*Phase: 155-carried-debt-closure*
*Completed: 2026-12-27*

## Self-Check: PASSED

`backend/Dockerfile`, `.planning/PROJECT.md`, this SUMMARY, `deferred-items.md` and commits `d4e101b8` and `6c6124d0` exist.
