---
phase: 129-security-baseline-review-policy
plan: 03
subsystem: security
tags: [trivy, sca, container-image, base-image-digest, triage, worklist]

requires:
  - phase: 129-02
    provides: "129-SCAN-BASELINE.md header, triage rules, backend-deps and frontend-lockfile targets, worklist; one trivy DB snapshot"
provides:
  - "129-trivy-backend-image.json and 129-trivy-frontend-image.json: trivy image JSON, vuln scanner only, one DB snapshot shared with the other two targets"
  - "129-SCAN-BASELINE.md: ### Base images (four resolved digests, both built image Ids), ## Target: backend-image, ## Target: frontend-image, finalized ## Worklist (DEP-01/02/03)"
  - "Local images futbold-backend:baseline and futbold-frontend:baseline, kept for before/after rescans in Phases 130 and 131"
affects: [130, 131, 132]

plan_head_before: e448cfad1dac145ab16df5f6d7981be5866dd263
plan_head_after: e6988361c925c0cf324c1f41da489d832381d699

actuals:
  tokens: 8700   # chars/4 over the authored record diff (129-SCAN-BASELINE.md, +34659 chars); the two trivy JSON files are generated tool output and excluded
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Record sections generated from the committed JSON by scratchpad scripts, then proven by the recompute record check; backend-image jar rows are the backend-deps rows with Layer jar"

key-files:
  created:
    - .planning/phases/129-security-baseline-review-policy/129-trivy-backend-image.json
    - .planning/phases/129-security-baseline-review-policy/129-trivy-frontend-image.json
  modified:
    - .planning/phases/129-security-baseline-review-policy/129-SCAN-BASELINE.md

key-decisions:
  - "brotli-libs 1.2.0-r1 (CVE-2026-111497, HIGH) is fix, not not-affected, in both runtime images: no verified evidence that the base's brotli library is unused (nginx.conf enabling gzip only, and the backend having no java.awt use, do not show it), and unsure never becomes not-affected. Carriers: DEP-02 (eclipse-temurin:21-jre-alpine), DEP-03 (nginx:alpine)"
  - "The 125 jar findings in backend-image are identical (ID, package, installed version, severity, fixed-in) to the 125 backend-deps findings, so those rows carry the same disposition and reason with Layer jar"

requirements-completed: [SEC-01]

coverage:
  - id: D1
    description: "Both runtime images built locally at HEAD on recorded base digests, neutral tags, no push; backend image scanned and triaged consistently with backend-deps"
    requirement: SEC-01
    verification:
      - kind: other
        ref: "Task 1 verify 1: RECORD-CHECK backend-deps, frontend-lockfile, backend-image all PASS (backend-image 60 of 60 CRITICAL+HIGH rows)"
        status: pass
      - kind: other
        ref: "Task 1 verify 2 (adapted, see Deviations): digests-ok, no-registry-path, prefix-ok, vuln-only, trees-unchanged"
        status: pass
    human_judgment: false
  - id: D2
    description: "Frontend image scanned and triaged, worklist finalized, whole record proven complete across four targets and three carriers"
    requirement: SEC-01
    verification:
      - kind: other
        ref: "Task 2 verify 1: RECORD-CHECK PASS for all four targets"
        status: pass
      - kind: other
        ref: "Task 2 verify 2: WORKLIST DEP-01 PASS (17 packages), DEP-02 PASS (1), DEP-03 PASS (3)"
        status: pass
      - kind: other
        ref: "Task 2 verify 3 (adapted, see Deviations): section order, no leftover plan/task text, four JSON files, nothing added outside the phase directory, backend/ frontend/ .github/ unchanged"
        status: pass
    human_judgment: true
    rationale: "Whether leaving brotli-libs as fix rather than a not-affected sketch is the right call is a reviewer judgment; the checks prove completeness and shape only"

duration: 12min
completed: 2026-10-25
status: complete
---

# Phase 129 Plan 03: Image Scan Baseline Summary

**Both runtime images are built locally on recorded base digests and scanned with trivy (vuln only, one DB snapshot): the backend image adds 125 jar findings identical to backend-deps plus one Alpine finding, the frontend image has one Alpine finding (the same brotli-libs CVE), and the closing worklist hands Phase 130 DEP-01 (17 packages) and DEP-02 (1), and Phase 131 DEP-03 (3).**

## Performance

- **Duration:** about 12 min
- **Tasks:** 2 (1 tracer, 1 auto)
- **Files:** 3 touched (2 created, 1 modified)

## Snapshot check

Before scanning, `trivy --version --format json` reported the vulnerability DB `2026-10-24T19:09:13.779511838Z` and the Java DB `2026-10-25T00:59:20.065031654Z`, equal to the record header. No contingency rescan was needed; all four targets share one snapshot.

## Base image digests (D-07)

| Stage | Floating tag | Resolved digest |
|---|---|---|
| runtime | eclipse-temurin:21-jre-alpine | `eclipse-temurin@sha256:b48e02e0ea88d7bfb305335df94923bdef394905f4147dccd52e873cf17b1088` |
| runtime | nginx:alpine | `nginx@sha256:a3554c0d0b48177b1413c26e01f695334428020d9df01243fbae3e11cfd17417` |
| build | maven:3-eclipse-temurin-21-alpine | `maven@sha256:2ac8cace93acab0f3261103a8c17f391ad836b23ac6899d894d3cf0611cf779b` |
| build | node:24-alpine | `node@sha256:06d7adf3e0ef61a13f1d28682726366f97a15aa1888c934d3ecec86c33918b53` |

Built image Ids:

- `futbold-backend:baseline`: `sha256:fc2eb025ba2f03167b2937e2ee51fe692a3c1edec6faecca7d8f9db60142d4d3`
- `futbold-frontend:baseline`: `sha256:5d17a1abb46439f7cdda1218ea074c7ee9c4c375a16cd52d8c6625210e6c578a`

Layer-prefix check (the base's `RootFS.Layers` equals the leading slice of the built image's): `eclipse-temurin:21-jre-alpine` under `futbold-backend:baseline` printed `true`; `nginx:alpine` under `futbold-frontend:baseline` printed `true`. The four tags were pulled explicitly and the builds ran without `--pull`.

## Final per-target totals

| Target | Findings | CRITICAL | HIGH | MEDIUM | LOW | UNKNOWN | Rows: fix | Rows: not-affected | Rows: no-fix-upstream |
|---|---|---|---|---|---|---|---|---|---|
| backend-deps | 125 | 11 | 48 | 51 | 15 | 0 | 49 (DEP-01) | 43 | 0 |
| frontend-lockfile | 163 | 2 | 62 | 84 | 15 | 0 | 2 (DEP-03) | 95 | 0 |
| backend-image | 126 | 11 | 49 | 51 | 15 | 0 | 50 (49 DEP-01, 1 DEP-02) | 43 | 0 |
| frontend-image | 1 | 0 | 1 | 0 | 0 | 0 | 1 (DEP-03) | 0 | 0 |

Findings by disposition for the two image targets: backend-image 70 fix (69 DEP-01, 1 DEP-02) and 56 not-affected; frontend-image 1 fix (DEP-03). No target has a no-fix-upstream finding: every finding lists a fixed version.

## Per-carrier worklist (the worklist check printed these)

- `WORKLIST DEP-01: PASS (17 packages)`: unchanged package set; each Boot-managed row now names `backend-deps, backend-image`.
- `WORKLIST DEP-02: PASS (1 packages)`: brotli-libs 1.2.0-r1 to 1.2.1-r0 (backend-image).
- `WORKLIST DEP-03: PASS (3 packages)`: brotli-libs (frontend-image), zod, react-router (frontend-lockfile).

The "Not-affected but fixable within the current major" lists merge targets: the netty, Tomcat and spring-security-core entries now read `(backend-deps, backend-image; ...)`.

## Consistency spot-check (jar rows against backend-deps rows)

The 125 backend-image jar findings equal the 125 backend-deps findings on (ID, package, installed version, severity, fixed-in), checked by diffing the sorted unique tuples. The rows were built from the backend-deps rows with only Layer changed, so Disposition and Reason match. Pairs checked by eye in the committed record:

1. io.netty:netty-handler 4.1.118.Final CVE-2026-75595, CRITICAL: not-affected, sync S3 client reason, in both.
2. org.apache.tomcat.embed:tomcat-embed-core 10.1.36 CVE-2026-43515, CRITICAL: fix (DEP-01), in both.
3. org.springframework:spring-webmvc 6.2.3 CVE-2026-47884, CRITICAL: fix (DEP-01), major-only reason, in both.
4. com.fasterxml.jackson.core:jackson-databind 2.18.2 CVE-2026-54512, HIGH: fix (DEP-01), in both.
5. org.springframework.security:spring-security-core 6.4.3 CVE-2025-41248, HIGH: not-affected, method-security reason, in both.
6. org.postgresql:postgresql 42.7.5 CVE-2026-54291, HIGH: fix (DEP-01), in both.

## VALUE-GATE lines printed before each commit

- Task 1 commit `fc7ab4e9`: `VALUE-GATE: clean (13 values checked)`
- Task 2 commit `e6988361`: `VALUE-GATE: clean (13 values checked)`
- SUMMARY commit: run immediately before it (line recorded in the completion message).

## Task Commits

1. **Task 1 (tracer): backend image end to end** - `fc7ab4e9` (docs)
2. **Task 2: frontend image and final worklist** - `e6988361` (docs)

Tracer gate: the `<verify>` is automated-only and re-ran green before expansion (three `RECORD-CHECK ...: PASS` lines and the image checks), so Task 2 proceeded.

## Deviations from Plan

**1. [Rule 1 - Bug] The "zero RepoDigests" assertion cannot hold on this Docker store**
- **Found during:** Task 1 verify
- **Issue:** Docker Desktop uses the containerd image store (`io.containerd.snapshotter.v1`). It lists one local entry under each image's `RepoDigests`, of the form `futbold-backend@sha256:<id>`, with no registry host, even for an image that was never pushed. The plan's `{{len .RepoDigests}} = 0` check therefore fails for a correct, unpushed image.
- **Fix:** The intent (never pushed, no registry path) is checked as "every `RepoDigests` entry is exactly `futbold-<name>@sha256:<64 hex>`", which is true for both images; no `docker push` ran and no registry-prefixed tag exists. The record's `### Base images` text explains the local entry.
- **Files modified:** none (check wording only)
- **Commit:** n/a

No other deviations. The record's `frontend-image` brotli-libs row notes why it stays a fix; no source, Dockerfile, nginx.conf, pom or lockfile was touched.

Notes that are not deviations:

- Rows and the worklist were produced from the committed JSON by scratchpad scripts (not committed); the pipeline was first shown to reproduce the Plan 02 record byte for byte, and the committed record check is the guarantee.
- A small change to the scratchpad assembler merges the not-affected-but-fixable list across targets, so a package seen in two targets is one line naming both.

## Issues Encountered

None.

## Known Stubs

None. The record holds no placeholder text; the only "None." line was removed from DEP-02 when brotli-libs landed there.

## Threat Flags

None. T-129-07 (images never pushed) mitigated: neutral tags, no push, the adapted registry-path check passes. T-129-08 mitigated by the four-target record check and three-carrier worklist check. T-129-09 mitigated by recorded digests and the two layer-prefix `true` results. The image JSON carries no home-directory path (0 matches) and the value gate is clean.

## User Setup Required

None.

## Next Phase Readiness

SEC-01 is complete. Phase 130 reads DEP-01 then DEP-02 (the `eclipse-temurin:21-jre-alpine` row plus any residual after the Boot parent bump); Phase 131 reads DEP-03. Both baseline images remain in the local Docker store, unpushed, for before/after rescans. Plan 04 (SEED-001 assessment) is next.

---
*Phase: 129-security-baseline-review-policy*
*Completed: 2026-10-25*

## Self-Check: PASSED

- FOUND: 129-trivy-backend-image.json, 129-trivy-frontend-image.json, 129-SCAN-BASELINE.md (phase directory)
- FOUND: commits `fc7ab4e9` and `e6988361` (ancestors of HEAD)
