---
phase: 130-backend-upgrade
plan: 03
subsystem: infra
tags: [trivy, rescan, docker, alpine, brotli, dependency-triage]
status: complete

requires:
  - phase: 130-backend-upgrade
    provides: Plan 02 final backend/pom.xml (Boot 3.5.16, explicit bumps, six BOM overrides), Plan 01 trivy DB snapshot
provides:
  - 130-RESCAN.md, the Phase 130 backend rescan record (backend-deps and backend-image), diffed against Phase 129's frozen baseline
  - 130-trivy-backend-deps.json and 130-trivy-backend-image.json, the evidence behind every Findings line
  - backend/Dockerfile runtime stage upgrades brotli-libs, clearing the one fixable HIGH the base image still carried
affects: [130-04]

actuals:
  tokens: 109000   # chars/4 over the realized diff (436955 chars), dominated by the two trivy JSON files
  tasks: 3
  commits: 4
plan_head_before: 22c3621c5462db29d28929b6f20a2dd78a609395
plan_head_after: 1c2f008d1af9f56fe0acd4106452608c8e8e2b8a

key-files:
  created:
    - .planning/phases/130-backend-upgrade/130-RESCAN.md
    - .planning/phases/130-backend-upgrade/130-trivy-backend-deps.json
    - .planning/phases/130-backend-upgrade/130-trivy-backend-image.json
  modified:
    - backend/Dockerfile

key-decisions:
  - "D-01: the two spring-webmvc CRITICALs (CVE-2026-47884, CVE-2026-47890) are not-affected on a re-run reachability grep; the only OSS fix is Spring 7 / Boot 4 (6.2.20 is Enterprise-only)"
  - "D-02 (user, at the checkpoint): fix brotli-libs CVE-2026-111497 in the phase with a one-line apk upgrade in the runtime stage, floating tags stay unpinned (D-08)"

requirements-completed: [DEP-02]  # DEP-01 stays Pending: it needs Plan 04's live deploy

duration: about 1h across two sessions
completed: 2026-10-26
---

# Phase 130 Plan 03: Backend rescan record and brotli-libs fix Summary

Both backend targets were rescanned under one trivy DB snapshot and diffed against Phase 129 (backend-deps 125 to 2 findings, backend-image 126 to 2); the two that remain are the Spring Framework 7-only spring-webmvc CRITICALs, dispositioned not-affected, and the last fixable HIGH (Alpine brotli-libs) was cleared by a one-line `apk upgrade` in `backend/Dockerfile`.

## What was done

### Task 1 (tracer), commit `3e1d86fd`
- `trivy fs` over `backend/pom.xml` with the phase snapshot (Vulnerability DB 2026-10-26T01:20:01Z, Java DB 2026-10-25T00:59:20Z), recorded in `130-RESCAN.md` with Phase 129's triage rules quoted verbatim, the Version changes table and the BOM-managed package before/after table.
- backend-deps: **2 findings** (CRITICAL 2). Diff against Phase 129: 125 to 2, cleared 123, new 0, carried 2. No `io.netty` package (D-06).
- D-01: CVE-2026-47884 (XsltView) and CVE-2026-47890 (SSE with view fragments) on spring-webmvc 6.2.19 are `not-affected`. Evidence re-run at execution: `grep -rnE 'XsltView|SseEmitter|FragmentsRendering|ServerSentEvent' backend/src` found nothing and `backend/pom.xml` declares no view-technology dependency. 6.2.20 fixes both but is Enterprise-only (user-verified 2026-10-25); trivy's only OSS fix is 7.0.9 (Spring Framework 7, Boot 4).

### Task 2, commit `bdf958a0`
- Both floating tags pulled and read: digests are identical to Phase 129's (`eclipse-temurin@sha256:b48e02e0...`, `maven@sha256:2ac8cace...`), so upstream published no new base. Recorded in a Base images table.
- `futbold-backend:rescan` built with `--pull`, scanned with the same snapshot. It sits on the recorded runtime base by layer prefix, and every RepoDigests entry is a local `futbold-backend@sha256` name (never pushed).
- The first image scan still showed brotli-libs 1.2.0-r1 with CVE-2026-111497 (HIGH, fixed 1.2.1-r0). Reachability could not be ruled out (freetype via fontconfig/font-dejavu, gnutls via gnupg-dirmngr; the JRE's own freetype use is not provable from the repo), so R3 applied and the row was written as pending D-02.

### Task 3 (checkpoint:decision, D-02), commits `1b67f541` and `1c2f008d`
- User decision: **fix-in-phase, apk line now.** `backend/Dockerfile` runtime stage gained:
  ```
  RUN apk upgrade --no-cache brotli-libs
  ```
  with a comment naming CVE-2026-111497 and the drop condition (remove once `eclipse-temurin:21-jre-alpine` ships brotli-libs >= 1.2.1-r0). Floating tags unchanged (D-08).
- Image rebuilt with `--pull` (runtime base digest unchanged), new image id `sha256:31918d78dcbace482e72c8c553473775149106ba34da926bc83a5b440d027f6f`. Rescanned against the same snapshot (DB `UpdatedAt` values asserted equal before the scan) and `130-trivy-backend-image.json` overwritten.
- Result: `apk info -v brotli-libs` in the built image reads **1.2.1-r0**, the scan has no CVE-2026-111497, and `java -version` still starts (21.0.12.1). backend-image is now **2 findings** (CRITICAL 2): Phase 129 126, Phase 130 2, cleared 124, new 0, carried 2.
- `130-RESCAN.md` updated: the brotli row removed, Findings and Diff lines recomputed with jq, Version changes gained a Dockerfile row, the DEP-02 worklist now reads `None.` with a note on the fixed row, built image id replaced.

## Verification

Task 2's record verify was re-run after the update (extracted from the plan, unmodified):
- `BACKEND-IMAGE-OK`, `brotli-libs now 1.2.1-r0`, both base digests match Phase 129 and the local tags.
- `RECORD-CHECK backend-deps: PASS`, `RECORD-CHECK backend-image: PASS`.
- `SC2 backend-deps: open 0, pending D-02 0`; `SC2 backend-image: open 0, pending D-02 0`.
- `WORKLIST DEP-01: PASS (none)`, `WORKLIST DEP-02: PASS (none)`; both Diff lines equal their jq-computed lines.
- The three Phase 129 files are unchanged since `fcaece6e`.
- `bash scripts/__tests__/doc-links.test.sh`: 6 passed, 0 failed (working-tree run; the change adds no doc citation).
- No repo test guards `backend/Dockerfile`: grep over `scripts/__tests__` and `.github/workflows` found only a comment in `doc-links.test.sh` and a context note in `scripts/deploy-cloudrun.sh`. No frontend files touched, so the frontend gate does not apply; no backend Java changed, so no `mvn` run was needed for this plan.

## Deviations from Plan

**1. [User-authorized decision at the D-02 checkpoint] `backend/Dockerfile` changed.**
- **Found during:** Task 2 image scan (pending row), decided at Task 3.
- **Issue:** the fresh base image does not yet carry brotli-libs 1.2.1-r0 although Alpine v3.24 publishes it; the plan's `files_modified` did not list `backend/Dockerfile`, and Task 2's acceptance criterion "backend/Dockerfile is unchanged" is superseded by this decision.
- **Fix:** the single `RUN apk upgrade --no-cache brotli-libs` line above (the plan's Task 3 named this as an option; D-08's floating-tag stance is unchanged).
- **Files modified:** `backend/Dockerfile`
- **Commit:** `1b67f541`

No auth gates. No other deviations.

## Notes for Plan 04

Plan 04's deploy now ships this Dockerfile change, so the live check should note the image change as well as the dependency bumps: the backend image build runs `apk upgrade` against Alpine's network repository, and the deployed runtime image will carry brotli-libs 1.2.1-r0. The line is a temporary patch; once the Temurin base catches up (the weekly rescan or Phase 132's policy will show brotli-libs >= 1.2.1-r0 with no line needed), it can be deleted.

## Known Stubs

None.

## Threat Flags

None. The only new surface is an `apk` network fetch at image build time from Alpine's own repository, the same one the base image was built from.

## Self-Check: PASSED

- `.planning/phases/130-backend-upgrade/130-RESCAN.md`, `130-trivy-backend-deps.json`, `130-trivy-backend-image.json`: found.
- `backend/Dockerfile` carries the `apk upgrade --no-cache brotli-libs` line: found.
- Commits `3e1d86fd`, `bdf958a0`, `1b67f541`, `1c2f008d` are ancestors of HEAD: found (`git rev-list --count` from the ledger base reads 4).
