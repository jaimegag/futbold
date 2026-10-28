---
phase: 131-frontend-upgrade-node-wording
plan: 03
subsystem: infra
tags: [trivy, docker, nginx, brotli, curl, npm, lockfile, security-scan]

requires:
  - phase: 131-02
    provides: upgraded lockfile (zod 4.6.7, react-router 7.18.5), the one trivy DB snapshot (UpdatedAt 2026-10-28T07:10:42.861393948Z)
provides:
  - 131-RESCAN.md, the Phase 131 frontend rescan record (both targets triaged under Phase 129's rules, diffed against the frozen baseline)
  - 131-trivy-frontend-lockfile.json and 131-trivy-frontend-image.json
  - frontend/Dockerfile runtime-stage `apk upgrade --no-cache brotli-libs` line (CVE-2026-111497 cleared, user's Task 2 answer)
  - An empty DEP-03 worklist ("None.")
affects: [131-04, 131-05, 132]

actuals:
  tokens: 203259
  tasks: 3
  commits: 2
plan_head_before: ca47722a61622a1cba18c3140009c54c6092bb71
plan_head_after: 518680537dfc2fbccfcbaaa991ae7dc7ca3e7bc7

tech-stack:
  added: []
  patterns:
    - "Floating base tags stay unpinned (D-07); a base that upstream has not rebuilt gets a runtime-stage apk upgrade line with a CVE comment, as in backend/Dockerfile (Phase 130)"
    - "Same base digest read against a newer trivy DB can surface new findings; triage them under R1 to R3, do not assume a re-pull explains the diff"

key-files:
  created:
    - .planning/phases/131-frontend-upgrade-node-wording/131-RESCAN.md
    - .planning/phases/131-frontend-upgrade-node-wording/131-trivy-frontend-lockfile.json
    - .planning/phases/131-frontend-upgrade-node-wording/131-trivy-frontend-image.json
  modified:
    - frontend/Dockerfile

key-decisions:
  - "Task 2 (user answer): fix-in-phase. Add `RUN apk upgrade --no-cache brotli-libs` after `FROM nginx:alpine AS runtime` with a CVE-2026-111497 comment and the drop condition (nginx:alpine ships brotli-libs 1.2.1-r0 or later); no other Dockerfile change"
  - "curl and libcurl 8.22.0-r0 findings (new, from the unchanged base against the phase DB) triaged not-affected under R2: the container never starts a curl process; the fix would need a wider apk line than the user authorized"

patterns-established:
  - "R2 evidence for an unused base-image tool: apk info -r (who requires the library), ldd of the served binary, entrypoint scripts, and a grep of Dockerfile, nginx.conf, compose, workflows and deploy scripts"

requirements-completed: []

coverage:
  - id: D1
    description: "Lockfile rescan recorded and triaged; zod 4.x CVE-2023-54404 and react-router CVE-2026-53669 rows gone; dev-only evidence re-checked"
    requirement: DEP-03
    verification:
      - kind: other
        ref: "Task 1 verifies: HEADER-RULES-OK, LOCKFILE-RECORD-OK (run in the earlier session, commit ced6d333)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Base images confirmed current with digests beside Phase 129's; futbold-frontend:rescan built with --pull, local only; brotli-libs 1.2.1-r0 in the image; CVE-2026-111497 gone"
    requirement: DEP-03
    verification:
      - kind: other
        ref: "Task 3 verify 1: FRONTEND-IMAGE-OK"
        status: pass
    human_judgment: false
  - id: D3
    description: "Every CRITICAL or HIGH finding of both JSON files has its row, none fixable-and-open, both Diff lines equal the jq line, worklist has its DEP-03 heading"
    requirement: DEP-03
    verification:
      - kind: other
        ref: "Task 3 verify 2: RECORD-OK"
        status: pass
    human_judgment: true
  - id: D4
    description: "Dockerfile carries only the authorized line and the CLAUDE.md frontend gate is green"
    requirement: DEP-03
    verification:
      - kind: other
        ref: "Task 3 verify 3: DOCKERFILE-LINE-AND-GATE-OK (lint, vitest 53 files / 673 tests, build)"
        status: pass
    human_judgment: false

duration: 34 min (wall clock from the plan_head_before commit, including the Task 2 wait)
completed: 2026-10-28
status: complete
---

# Phase 131 Plan 03: Frontend rescan and base image Summary

**Lockfile and image rescanned under one trivy DB snapshot: lockfile 158 -> 2 findings (both dev-only), brotli-libs fixed to 1.2.1-r0 by the user-approved apk line, and an empty DEP-03 worklist; one new class of findings (curl 8.22.0-r0 in the unchanged nginx:alpine base) is triaged not-affected and flagged for the user**

## Performance

- **Duration:** 34 min wall clock (08:13 to 08:47 local), including the Task 2 checkpoint wait
- **Tasks:** 3 (Task 1 tracer, Task 2 decision answered by the user, Task 3 auto)
- **Files:** 3 created (record and two trivy JSON), 1 modified (`frontend/Dockerfile`); no `frontend/src` change

## Accomplishments

- **Task 1 (earlier session, `ced6d333`):** lockfile scan committed and triaged, `HEADER-RULES-OK` and `LOCKFILE-RECORD-OK`. `Findings: 2 (CRITICAL 0, HIGH 1, MEDIUM 0, LOW 1, UNKNOWN 0)`: the shadcn-nested dev copy `zod 3.25.76` (CVE-2023-54404, not-affected) and `deepmerge 4.3.1` (CVE-2026-93753, LOW, no-fix-upstream, dev-only).
- **Task 2 (user answer, no commit):** fix-in-phase, applied in Task 3.
- **Task 3 (`51868053`):** base images pulled and recorded, `futbold-frontend:rescan` built with `--pull`, scanned, triaged and recorded; Dockerfile line added; frontend gate run.

### Base images (Phase 129 digest equals Phase 131 digest for both)

| Tag | Digest (Phase 129 and Phase 131) |
|---|---|
| nginx:alpine | `nginx@sha256:a3554c0d0b48177b1413c26e01f695334428020d9df01243fbae3e11cfd17417` |
| node:24-alpine | `node@sha256:06d7adf3e0ef61a13f1d28682726366f97a15aa1888c934d3ecec86c33918b53` |

Upstream rebuilt neither base. Built image `futbold-frontend:rescan`: `sha256:e4eb834c13ce4a4471ada36d2154796ad71607305d9fe700647f2c8213d1111c` (manifest list; config `2f3339e2...`). Never pushed: its only RepoDigests entry is `futbold-frontend@sha256:e4eb834c...`. Layer-prefix proof against nginx:alpine passed. The build's `npm ci` ran on node:24-alpine (linux musl) from the npm 11.21.1 lockfile and added 669 packages; the lockfile installs on Linux.

### Brotli outcome

Pulled base: brotli-libs 1.2.0-r1 (`apk list -I brotli-libs`; `apk info -v` prints no version on this image). `apk policy` after `apk update` showed 1.2.1-r0 available from Alpine v3.24/main. The user chose **fix-in-phase** at Task 2. The build log shows `Upgrading brotli-libs (1.2.0-r1 -> 1.2.1-r0)`; the image scan reports brotli-libs 1.2.1-r0 and no CVE-2026-111497.

### Findings and Diff lines

```
frontend-lockfile  Findings: 2 (CRITICAL 0, HIGH 1, MEDIUM 0, LOW 1, UNKNOWN 0)
frontend-image     Findings: 48 (CRITICAL 0, HIGH 2, MEDIUM 2, LOW 44, UNKNOWN 0)
Diff frontend-lockfile: Phase 129 153, Phase 131 2; cleared 152, new 1, carried 1 (unique ID and package pairs)
Diff frontend-image: Phase 129 1, Phase 131 48; cleared 1, new 48, carried 0 (unique ID and package pairs)
```

Verify lines printed this session: `FRONTEND-IMAGE-OK`, `RECORD-OK`, `DOCKERFILE-LINE-AND-GATE-OK`. Gate: lint exit 0, build exit 0, vitest `Test Files 53 passed (53)`, `Tests 673 passed (673)` (equal to the Plan 01 baseline; the parallel run was green, no serial re-run needed). Run with `FORCE_COLOR=0 NO_COLOR=1`.

### Version changes and worklist

No direct dependency changed major, so no D-04 major was taken. The Dockerfile row was added to the record's Version changes table. `## Worklist` reads `### DEP-03 ... None.` with the not-affected list (curl, libcurl) and a note on why zod 3.25.76 is not listed (its fix is a higher major).

## Decisions Made

- **Task 2 answer from the user: fix-in-phase** for brotli-libs / CVE-2026-111497, applied exactly as Task 3 step 1 describes, mirroring the `backend/Dockerfile` Phase 130 comment style.
- **curl and libcurl triaged `not-affected` (R2), executor judgment, needs the user's eye** (see Deviation 1).

## Deviations from Plan

### Auto-fixed Issues

None.

### Findings the plan did not anticipate

**1. [Judgment call, flagged for the user] 48 new curl and libcurl findings in the image scan, including one fixable HIGH**
- **Found during:** Task 3, image scan
- **Issue:** The plan expected the image scan to be clean once brotli-libs was upgraded. It reports `curl` and `libcurl` 8.22.0-r0, fixed in 8.23.0-r0: 1 HIGH (CVE-2026-92392, HTTP/2 upload use-after-free), 1 MEDIUM (CVE-2026-92388) and 22 LOW IDs on each package. The nginx:alpine digest is identical to Phase 129's, whose scan had only the brotli finding, so these are new to this phase's DB snapshot (the base did not change).
- **Disposition:** `not-affected` under R2. Evidence recorded in `131-RESCAN.md` (checked 2026-10-28): `apk info -r libcurl` shows curl as the only requirer, `ldd /usr/sbin/nginx` lists no curl library, the base entrypoint scripts never call curl, and a grep of `frontend/Dockerfile`, `frontend/nginx.conf`, `docker-compose.yml` (its one healthcheck is postgres's `pg_isready`), `ci-cloudrun.yml` and `scripts/deploy-cloudrun.sh` finds no curl call. The vulnerable paths all need a curl process to run a transfer, and the container never starts one.
- **Why not fixed:** the user authorized exactly one Dockerfile line (brotli-libs) and plan prohibition 4 forbids more. The record names the alternative: `RUN apk upgrade --no-cache brotli-libs curl libcurl` would reach 8.23.0-r0.
- **Needs from the user:** confirm the R2 call, or reply to widen the apk line to `brotli-libs curl libcurl`. It is a one-line, reversible change and the fix is available in Alpine v3.24/main (`apk policy curl` shows 8.23.0-r0). Phase 132's "with a fix available" threshold counts a fixable HIGH, so this row may matter there; the rule is "unsure means fix", and the executor judged the evidence affirmative but did not own the Dockerfile scope.
- **Files modified:** `131-RESCAN.md`, `131-trivy-frontend-image.json`
- **Commit:** `51868053`

**Total deviations:** 0 auto-fixed, 1 judgment call flagged. **Impact:** the DEP-03 worklist is empty by the record's own rules, but ROADMAP criterion 2 rests on the curl R2 reasoning until the user confirms it.

## Issues Encountered

- None blocking. The Docker daemon did not give the transient 500 seen last time; both pulls succeeded first try. The backend on :8080 was left running and untouched.
- The `eslint@9.39.5` deprecation warning and the `3 vulnerabilities (1 low, 2 high)` `npm audit` notice appear in the image build's `npm ci` output (dev tooling, unchanged from Plan 02).

## Known Stubs

None. No source file was created or modified beyond the Dockerfile.

## Threat Flags

None. The Dockerfile line adds no endpoint, auth path or trust-boundary file. Register check: T-131-07 (no fixable CRITICAL or HIGH marked not-affected without affirmative evidence; the curl call is disclosed above), T-131-08 (image never pushed, RepoDigests local only), T-131-09 (DB UpdatedAt asserted equal to the snapshot before the image scan) all hold.

## Next Phase Readiness

- Plan 04 (browser re-check) can run against the upgraded tree; the Dockerfile change touches only the runtime image, not the dev server.
- Open item for the user: the curl R2 call above. If widened, the apk line, the image JSON, the record's image table and the Findings/Diff lines all need regenerating (a rebuild and one scan).
- `futbold-frontend:rescan` stays in the local Docker store; removing it is harmless. Scratch logs are under `local/131/` (gitignored).

---
*Phase: 131-frontend-upgrade-node-wording*
*Completed: 2026-10-28*

## Self-Check: PASSED
