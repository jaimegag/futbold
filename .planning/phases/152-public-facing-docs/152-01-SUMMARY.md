---
phase: 152-public-facing-docs
plan: 01
subsystem: docs
tags: [security-policy, github-private-vulnerability-reporting, doc-links]
requires:
  - phase: 150-pre-flip-sweep-exposure-review
    provides: the exposure review that cleared the repository handle used in the reporting link
provides:
  - root SECURITY.md (supported version, private reporting route, scope, response expectations, known non-issues)
  - SECURITY.md in the doc-links live-doc scan set
affects: [152-02, 152-03, 153-flip-and-settings]
actuals:
  tokens: 1175
  tasks: 2
  commits: 2
plan_head_before: ec75d28e9ed895111d8d2ab69df6ea2cebe452a3
plan_head_after: a8e6026480647d607aa517b010acf0fc490121a1
tech-stack:
  added: []
  patterns:
    - "A live doc that cites repo paths joins SCAN_FILES; the suite stays at 7 assertions"
key-files:
  created:
    - SECURITY.md
  modified:
    - scripts/__tests__/doc-links.test.sh
    - scripts/__tests__/README.md
key-decisions:
  - "Reporting link is an absolute URL to the repository's advisories form, so it resolves the same from the file view and GitHub's Security policy page (D-15, Claude's discretion)"
  - "SECURITY.md names no host and no email; Scope points reporters to a local copy via README.md#try-it, a heading Plan 152-03 adds"
requirements-completed: [SEC-06]
coverage:
  - id: D1
    description: "Root SECURITY.md gives a private reporting route (direct advisories link plus click path), names main as the only supported version, and publishes no email address"
    requirement: SEC-06
    verification:
      - kind: other
        ref: "SEC_CORE_OK and SEC_FULL_OK verify commands (heading, link, bold click-path labels, public-issue sentence, email-shape grep 0, mailto grep 0, wc -l 31)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Scope, response expectations and three known non-issues, each checked against source before writing"
    requirement: SEC-06
    verification:
      - kind: other
        ref: "SEC_FULL_OK plus the per-fact source reads listed under Decisions Made"
        status: pass
    human_judgment: true
    rationale: "Whether the wording reads as intended for an outsider is a judgment call no command asserts"
  - id: D3
    description: "SECURITY.md is in doc-links' scan set, green in a clean worktree and provably read by the suite"
    verification:
      - kind: other
        ref: "DOC_LINKS_CLEAN_OK (scan set 16 files, 168 paths, Results: 7 passed, 0 failed) and RED_CHECK_OK (planted dead path reds the suite naming SECURITY.md)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Counts-only scrub check of SECURITY.md against both v6.2 expression lists"
    verification:
      - kind: other
        ref: "SECURITY.md: narrow 0, broad 0 (python3 -I local/134-measure.py --scope head --where SECURITY.md [--broad])"
        status: pass
    human_judgment: false
duration: 14min
completed: 2026-12-23
status: complete
---

# Phase 152 Plan 01: SECURITY.md Summary

**A 31-line solo-maintainer SECURITY.md that routes reporters to GitHub private vulnerability reporting with a direct link, with its repo-path citations enforced by the existing doc-links gate**

## Performance

- **Duration:** 14 min
- **Completed:** 2026-12-23T23:22Z
- **Tasks:** 2 (one tracer, one auto)
- **Files modified:** 3 (1 created, 2 edited)

## Accomplishments

- `SECURITY.md` at the repo root with the headings Supported versions, Reporting a vulnerability, Scope, What to expect and Known non-issues, in that order, 31 lines.
- Reporting route: absolute link to `https://github.com/jaimegag/futbold/security/advisories/new`, the click path in words (**Security** tab, then **Report a vulnerability**), and a request not to open a public issue or pull request. No email address and no mail link.
- `SECURITY.md` added to the first `SCAN_FILES` loop and the header comment in `scripts/__tests__/doc-links.test.sh`, and to the scan-set list in `scripts/__tests__/README.md`. No new assertion; the suite still reports 7.

## Task Commits

1. **Task 1 (tracer): reporting route and doc-links scan set** - `1bee2c78` (docs)
2. **Task 2: scope, expectations and code-checked non-issues** - `a8e60264` (docs)

**Plan metadata:** committed separately after this file (docs: complete plan).

## Files Created/Modified

- `SECURITY.md` - the security policy
- `scripts/__tests__/doc-links.test.sh` - SECURITY.md joins the live-doc scan set (two lines)
- `scripts/__tests__/README.md` - the doc-links subsection lists SECURITY.md (one line)

## Decisions Made

Each D-14 fact and the file that confirmed it (read at execution time):

- Default `spring.profiles.active: local` and manager keys `${MANAGER_USERNAME:admin}` / `${MANAGER_PASSWORD:admin}`: `backend/src/main/resources/application.yml`.
- `viewer` / `viewer` login and `futbold` / `futbold` datasource under the `local` profile: `backend/src/main/resources/application-local.yml`.
- `futbold` / `futbold` Postgres credentials and `admin` / `admin` manager environment: `docker-compose.yml`.
- `prod` profile has no manager default (`${MANAGER_USERNAME}` / `${MANAGER_PASSWORD}`) and an unresolved or blank value fails startup: `backend/src/main/resources/application-prod.yml`, `ManagerProperties.java`, `RequiredProperty.java`.
- Viewer login registers only when both values are non-blank: `ViewerProperties.isEnabled()`.
- Player link is a random UUID, expires one year after creation, generating a new link deletes the old one, and an unknown or expired token gets 401: `PlayerViewService.generateToken`, `PlayerViewInterceptor`.
- Both workflows define a `security-scan:` job running `bash scripts/security-scan.sh`; the script gates on HIGH/CRITICAL with a fix available outside `.trivyignore.yaml`: `.github/workflows/ci-cloudrun.yml`, `.github/workflows/ci-railway.yml`, `scripts/security-scan.sh`.

Link form: absolute URL (resolves from the file view and from GitHub's Security policy page, and a fork still points reporters upstream).

## Verification Results

- `SEC_CORE_OK`, `SEC_FULL_OK`, `DOC_LINKS_CLEAN_OK` (twice, in clean throwaway worktrees of the committed HEAD), `RED_CHECK_OK`, `SCRUB_ZERO_OK`.
- doc-links in a clean worktree: `scan set is non-empty (16 files)` (15 before this plan), `extracted 168 concrete paths`, `Results: 7 passed, 0 failed`.
- Scrub counts, counts only: `SECURITY.md: narrow 0, broad 0`.
- `git diff --quiet a00a6305 HEAD -- frontend backend` succeeds, so the frontend and backend test gates do not apply (D-20).
- `bash scripts/__tests__/ci-wiring.test.sh` exits 0. `git worktree list` shows only the main worktree.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None. The tracer gate ran in end-of-phase mode with an automated-only verify: re-ran end to end, passed, continued to Task 2.

## Known Stubs

One forward reference, not a stub: SECURITY.md's Scope links `README.md#try-it`. The `## Try It` heading does not exist yet; Plan 152-03 adds it. Anchors are not checked by doc-links, and README.md is a bare filename the path regex does not check, so the suite is green. Until 152-03 lands the anchor falls back to the top of the README.

## Threat Flags

None. The reporting route goes live only when Phase 153 enables private vulnerability reporting (OPS-34); the repository stays private until then.

## User Setup Required

None - no external service configuration required. (Phase 153 OPS-34 turns on private vulnerability reporting in repository settings.)

## Next Phase Readiness

Ready for Plan 152-02 (README opening and wording pass). 152-03 must add a `## Try It` heading so the SECURITY.md link resolves.

---
*Phase: 152-public-facing-docs*
*Completed: 2026-12-23*

## Self-Check: PASSED

- FOUND: SECURITY.md, scripts/__tests__/doc-links.test.sh, scripts/__tests__/README.md
- FOUND commits: 1bee2c78, a8e60264 (both ancestors of HEAD)
