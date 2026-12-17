---
phase: quick-261216-vov
plan: 01
subsystem: security-scan
tags: [vite, trivy, sqlite-libs, cve, v6.6-close]
requires: []
provides:
  - vite 7.3.8 in frontend (CVE-2026-140097 cleared)
  - version-pinned not-affected triage for sqlite-libs CVE-2026-119586
  - v6.6 close security posture record
affects: [frontend/package.json, frontend/package-lock.json, .trivyignore.yaml, backend/Dockerfile]
tech-stack:
  added: []
  patterns: [version-pinned arch-neutral apk purl in .trivyignore.yaml]
key-files:
  modified:
    - frontend/package.json
    - frontend/package-lock.json
    - .trivyignore.yaml
    - backend/Dockerfile
key-decisions:
  - "vite lockfile edited by hand (vite entry only) because npm 11.5.1 strips 34 libc fields on any install"
  - "CVE-2026-119586 triaged not-affected with a qualifier-less purl so arm64 local and amd64 CI both match"
requirements-completed: [V6.6-CLOSE-SCAN-01, V6.6-CLOSE-SCAN-02, V6.6-CLOSE-SCAN-03]
status: complete
duration: ~25m
completed: 2026-12-16
actuals:
  tokens: 4000
  tasks: 3
  commits: 2
plan_head_before: 78aa15f82e2d1c7657cbb90d421145b5af6864ac
plan_head_after: 43c698bb269986de85acd079a98a4e76867e0a0f
---

# Quick 261216-vov: Fix v6.6 close scan findings Summary

vite bumped to 7.3.8 and sqlite-libs CVE-2026-119586 triaged not-affected, so `bash scripts/security-scan.sh --posture` now exits 0 with `SECURITY SCAN: PASSED`.

## Commits

- `73dbc138` fix(quick-261216-vov): bump vite to 7.3.8 (CVE-2026-140097)
- `43c698bb` fix(quick-261216-vov): triage sqlite-libs CVE-2026-119586 not-affected

## Tasks

1. **vite 7.3.8.** `package.json` now `^7.3.8`; the lockfile resolves a single vite at 7.3.8 with the registry integrity `sha512-3tTi78MA...vYXfw==`. `npm ci` succeeded and `npm ls vite` shows every peer deduped to 7.3.8. Gate: `npm run lint` clean, `npm run test` 53 files / 732 tests passed (default parallelism, no flake), `npm run build` built in 2.26s.
2. **sqlite-libs triage.** Facts re-confirmed on `futbold-scan-backend:scan` (aarch64, Alpine 3.24.4): sqlite-libs-3.54.1-r0, no `sqlite3` binary, reverse deps only gpg-2.4.9-r1 and gnupg-keyboxd-2.4.9-r1, 0 SQLite references in `backend/src` and `backend/pom.xml`. Added the fourth `.trivyignore.yaml` entry with the sole purl `pkg:apk/alpine/sqlite-libs@3.54.1-r0` (no arch/distro qualifier). `backend/Dockerfile` gained one comment line; the `RUN apk upgrade` line is untouched.
3. **Posture scan.** PASSED, exit 0, run against the committed state of both fixes. Log deleted from scratch after copying the lines below.

## Security posture record

```
**Security posture:** trivy 0.76.1, DB 2026-12-17 — 0 fixable HIGH/CRITICAL; 4 accepted not-affected (.trivyignore.yaml); 0 unfixed HIGH/CRITICAL
ignore entry CVE-2026-47884: matched a live finding
ignore entry CVE-2026-47890: matched a live finding
ignore entry CVE-2023-54404: matched nothing on this database
ignore entry CVE-2026-119586: matched a live finding

SECURITY SCAN: PASSED - no fixable HIGH/CRITICAL finding outside .trivyignore.yaml
```

Scanner versions printed by the script: trivy 0.76.1; Vulnerability DB version 2, UpdatedAt 2026-12-17 01:08:52 UTC; Java DB version 1, UpdatedAt 2026-12-17 00:59:36 UTC.

Notes for the close procedure:

- The local run proves the arm64 build only. The amd64 match rests on the qualifier-less purl under trivy's Match semantics; CI's `security-scan` job on the next push re-proves it on x86_64.
- **Flagged for the step 0 re-review:** the existing entry `CVE-2023-54404` (zod 3.25.76) reported "matched nothing on this database". It is not removed here; the close procedure decides.

## Deviations from Plan

**1. [Rule 3 - Blocking] npm rewrites unrelated lockfile content.** `npm install --save-dev vite@^7.3.8` (npm 11.5.1) removed 34 `"libc"` lines from platform-specific optional packages, in addition to the vite change. Restored and retried once; it repeated identically. Per the plan's "vite-only lockfile change" expectation, I restored both files and edited by hand: the root `devDependencies` range and the `node_modules/vite` version, resolved and integrity lines (vite 7.3.8's dependency, peer and optional ranges were verified identical to 7.3.7's). `npm ci` then installed cleanly and verified integrity. Commit `73dbc138` touches 5 insertions / 5 deletions across the two files. Worth knowing for any future npm install on this box: expect the libc stripping.

Otherwise the plan was executed as written. No new test, guard or check was added.

## Known Stubs

None.

## Threat Flags

None.

## Self-Check: PASSED

- `73dbc138` and `43c698bb` are ancestors of HEAD; `git rev-list --count 78aa15f8..HEAD` = 2, matching `commits: 2`.
- Task 1 and Task 2 gates passed; scan log not in the repo; `git status --short` shows only the untracked `.planning/quick/`.
