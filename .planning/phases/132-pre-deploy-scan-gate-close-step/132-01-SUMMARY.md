---
phase: 132-pre-deploy-scan-gate-close-step
plan: 01
subsystem: infra
tags: [trivy, ci, deploy-gate, github-actions, bash]

requires:
  - phase: 130-backend-upgrade
    provides: the webmvc not-affected triage (CVE-2026-47884, CVE-2026-47890)
  - phase: 131-frontend-upgrade-node-wording
    provides: the zod not-affected triage (CVE-2023-54404)
provides:
  - scripts/security-scan.sh, the shared pre-deploy gate and milestone-close scan (PASSED / FOUND / COULD NOT RUN)
  - .trivyignore.yaml with three version-pinned not-affected entries
  - a byte-identical security-scan job in both deploy workflows, required by deploy.needs
affects: [132-02 CLAUDE.md close step and MILESTONES.md rule, 132-03 real-runner dispatch]

actuals:
  tokens: 5200
  tasks: 3
  commits: 2
plan_head_before: bec0d096c4bc93cd9c0f84ec4aa996e13c6e8fa8
plan_head_after: 160f1b1f2b1972d3e7ec4bae1f25adb6f1b0fd24

tech-stack:
  added: [trivy 0.76.1 (pinned release tarball, sha256 checked)]
  patterns: [three-way verdict banner with exit 0/1/2, fresh DB cache per run, Maven warm-up before the pom scan]

key-files:
  created: [scripts/security-scan.sh, .trivyignore.yaml]
  modified: [.github/workflows/ci-cloudrun.yml, .github/workflows/ci-railway.yml, scripts/__tests__/failsafe-binding.test.sh]

key-decisions:
  - "trivy is always the pinned tarball, never a PATH binary (drops the research sketch's PATH shortcut), so a local close-step pass means a CI pass"
  - "--posture jq pass runs inside scan() right after each clean target, so a FOUND or errored run never prints a posture line"
  - "jq is required up front when --posture is given (fails early as COULD NOT RUN), instead of after the gate"

requirements-completed: [SEC-02]

duration: 25min
completed: 2026-10-29
status: complete
---

# Phase 132 Plan 01: Pre-Deploy Scan Gate Summary

**One bash gate, `scripts/security-scan.sh`, scans four targets with a sha256-pinned trivy 0.76.1 at "HIGH or CRITICAL with a fix", and `deploy` in both workflows now needs the `security-scan` job that runs it.**

## Accomplishments

- `scripts/security-scan.sh` (mode 755): pinned trivy download with sha256 check before extraction, fresh DB cache dir on every run, `mvn dependency:resolve` warm-up, two `docker build --pull` image builds (neutral local tags, never pushed), four scans, a three-way verdict, and `--posture`.
- `.trivyignore.yaml`: three entries, each CVE id plus a version-pinned purl plus a `statement`, no paths, no expiry.
- `security-scan` job added to `ci-cloudrun.yml` and `ci-railway.yml` (identical JSON via `yq`), `deploy.needs` is `[test-backend, test-frontend, test-scripts, security-scan]` in both; the Railway paused header comment now mentions the scan.
- The two `failsafe-binding.test.sh` corpus records (`wf-deploy-drops-test-backend`, `healthy-wf-needs-reordered`) were re-anchored in the same commit as the workflow edit. No new corpus id, no new suite.

## Task Commits

| Task | Commit | What |
|---|---|---|
| 1 (tracer) | `8f66ffd1` | pom target end to end: script, ignore file (2 entries), job in both workflows, deploy.needs, corpus records |
| 2 | `160f1b1f` | lockfile and both images, zod entry, `--posture` |
| 3 | none (evidence only) | red-checks; logs under gitignored `local/132/` |

## Red-check evidence (SC2, D-08)

Database dates for every run on 2026-10-29: vulnerability DB `UpdatedAt: 2026-10-29 19:18:50 UTC`, Java DB `UpdatedAt: 2026-10-29 01:08:14 UTC`. trivy `Version: 0.76.1`.

**Run 1, FOUND** (throwaway worktree of HEAD, the two webmvc entries deleted with `yq -i`, the real script run from there; `local/132/132-01-redcheck-found.log`):

```
Total: 2 (HIGH: 0, CRITICAL: 2)
-- backend deps (backend/pom.xml): FOUND
-- frontend deps (frontend/package-lock.json, dev included): clean
Total: 2 (HIGH: 0, CRITICAL: 2)
-- backend image (built from backend/Dockerfile): FOUND
-- frontend image (built from frontend/Dockerfile): clean
SECURITY SCAN: FOUND - HIGH/CRITICAL vulnerabilities with a fix available (tables above)
exit=1
```

Rows naming both CVEs, once per target (pom, then image jar):

```
│ org.springframework:spring-webmvc           │ CVE-2026-47884 │ CRITICAL │ fixed │ 6.2.19 │ 7.0.9 │ ...
│                                             │ CVE-2026-47890 │          │       │        │       │ ...
│ org.springframework:spring-webmvc (app.jar) │ CVE-2026-47884 │ CRITICAL │ fixed │ 6.2.19 │ 7.0.9 │ ...
│                                             │ CVE-2026-47890 │          │       │        │       │ ...
```

This also proves the adjacency edge: the one entry per CVE covers both the pom and the image-jar target (removing it reds both; the real tree greens both). The worktree was removed afterwards (`git worktree list` shows only the main tree).

**Run 2, PASSED** (real tree, no `--posture`, the CI path; `local/132/132-01-redcheck-green.log`), exit 0:

```
-- backend deps (backend/pom.xml): clean
-- frontend deps (frontend/package-lock.json, dev included): clean
-- backend image (built from backend/Dockerfile): clean
-- frontend image (built from frontend/Dockerfile): clean
SECURITY SCAN: PASSED - no fixable HIGH/CRITICAL finding outside .trivyignore.yaml
exit=0
```

Wall-clock of this PASSED run: **147 s** on the laptop, with warm Docker layer cache and warm `~/.m2`. A cold runner will be slower (research measured DB 15 s + 90 s, Maven 55 s, image builds 61 s + 43 s); 132-03's dispatch measures that.

**Run 3, COULD NOT RUN** (`TRIVY_DB_REPOSITORY=localhost:1/none/trivy-db:2` as a one-shot prefix; `local/132/132-01-redcheck-cnr.log`):

```
SECURITY SCAN: COULD NOT RUN - the vulnerability DB download failed
This is a scanner, database or setup error, NOT a vulnerability finding. Nothing was verified.
exit=2
```

Exactly one `SECURITY SCAN:` line. The cache is a fresh temp dir every run, so a failed download cannot fall back to a stale local DB.

## Boundary evidence

`POM_PACKAGES=180 FIXABLE_LOW_MEDIUM_POM=0 FIXABLE_LOW_MEDIUM_LOCKFILE=0` (`local/132/132-01-boundary.txt`, PATH trivy and a throwaway cache).

- 180 pom packages: the Maven warm-up gives the full resolution, not the 11-package fail-open scan.
- No fixable LOW or MEDIUM finding exists in either dependency target on this DB, so the "below threshold never reds" edge is NOT shown by a live PASSED run here; it rests on trivy's `--severity HIGH,CRITICAL` filter alone. Likewise no live fixable HIGH target exists; HIGH rests on the same filter, and CRITICAL is proven live by Run 1.

## Posture line and ignore-entry record (`local/132/132-01-t2-posture.log`, `--posture`, exit 0)

```
**Security posture:** trivy 0.76.1, DB 2026-10-29 — 0 fixable HIGH/CRITICAL; 3 accepted not-affected (.trivyignore.yaml); 0 unfixed HIGH/CRITICAL
ignore entry CVE-2026-47884: matched a live finding
ignore entry CVE-2026-47890: matched a live finding
ignore entry CVE-2023-54404: matched nothing on this database
```

- Matched a live finding: CVE-2026-47884 and CVE-2026-47890 (spring-webmvc 6.2.19).
- Matched nothing: CVE-2023-54404 (zod 3.25.76), as research expected. The entry is kept per D-02; it is harmless and protects the first DB that reports it again. This is the Open Question 1 record for the close-step re-review.
- 0 unfixed HIGH/CRITICAL on this DB, so the close step has no no-fix-upstream finding to carry.

## Guard suites

`bash scripts/__tests__/failsafe-binding.test.sh`: `Results: 31 passed, 0 failed`. `bash scripts/__tests__/ci-wiring.test.sh`: `Results: 41 passed, 0 failed` (both after the workflow edit). `docker build` appears exactly twice in `ci-cloudrun.yml`, both in the deploy job.

## Deviations from Plan

None - plan executed as written. Two small implementation choices inside plan latitude:

- `--posture` requires `jq` up front (COULD NOT RUN early) rather than after the gate, so a missing `jq` does not cost a full scan first.
- The posture JSON pass is run per target inside `scan()` when that target is clean, rather than as a separate stage after the verdict; the posture line is still printed only after all four targets passed.

## Known Stubs

None.

## Threat Flags

None. The new surface (a pinned tarball download, registry pulls for DBs and base images) is the plan's own threat register (T-132-01 to T-132-07). Residuals carried from the plan, not new: A3 (Maven warm-up on a real runner) and A5 (Docker Hub rate limit) are proven only by 132-03's dispatch; local arm64 vs CI amd64 images are not pinned with `--platform`.

## Self-Check: PASSED

- `scripts/security-scan.sh` and `.trivyignore.yaml` exist; commits `8f66ffd1` and `160f1b1f` are ancestors of HEAD.
- `git worktree list` shows no leftover redcheck worktree; the only untracked paths are under gitignored `local/`.
