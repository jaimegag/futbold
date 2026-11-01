# Phase 132: Pre-Deploy Scan Gate & Close Step - Pattern Map

**Mapped:** 2026-10-29
**Files analyzed:** 9
**Analogs found:** 8 / 9 (all analog paths verified git-tracked source; no mirror paths)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `scripts/security-scan.sh` | utility (CI + local script) | batch / request-response | `scripts/ci-classify-backend-failure.sh` (header, fail-closed exit codes); `scripts/db-import-local.sh` (section banners) | role-match |
| `.trivyignore.yaml` | config | transform | none in repo (use 132-RESEARCH.md Pattern 2 verified draft) | no analog |
| `.github/workflows/ci-cloudrun.yml` (new `security-scan` job, `deploy.needs`) | config (CI job) | batch | `test-backend` job (lines 7-50) + `test-scripts` preflight (87-91) | exact |
| `.github/workflows/ci-railway.yml` (same job, `needs` at line 130, header comment) | config (CI job) | batch | `ci-cloudrun.yml` job once written | exact |
| `scripts/__tests__/failsafe-binding.test.sh` (2 corpus records, lines 1808, 1848) | test (guard maintenance) | transform | the same two records | exact |
| `CLAUDE.md` (line 101 job-set wording; Close procedure item) | docs | n/a | existing Close procedure list (lines ~244-260) | exact |
| `README.md` (line 157) | docs | n/a | same line | exact |
| `.planning/MILESTONES.md` (posture-line rule) | docs | n/a | existing entry layout, `## v6.0 ...` | role-match |

## Pattern Assignments

### `scripts/security-scan.sh` (utility, batch)

**Analog:** `scripts/ci-classify-backend-failure.sh`

**Header pattern** (lines 1-21): shebang, `set -euo pipefail`, a block comment giving name, why it exists, what it is and is NOT, "Implements: D-xx", "Context: path".
```bash
#!/usr/bin/env bash
set -euo pipefail

# ci-classify-backend-failure.sh — reads a captured maven log ... 
# Why this exists (D-06): ...
# What this script IS: a reporter. ...
# What this script is NOT: a gate, and NOT a retry. ...
# Implements: D-06 (with D-05, ...)
```
Copy that header shape (use `set -Eeuo pipefail` per the research sketch because of the ERR trap). Do NOT cite a `.planning/phases/132-*` path in comments if CLAUDE.md quotes the script (phase dir is archived at close). Cite D-numbers only.

**Fail-closed, distinct exit codes** (lines 23-43): each bad-input case prints a named message to stderr and exits with its own code.
```bash
if [ "$#" -lt 1 ]; then
  echo "ci-classify-backend-failure.sh: no log path given (usage: $0 <maven-log>)" >&2
  exit 2
fi
```
Apply to security-scan: `could_not_run()` helper plus ERR trap, exit 0 clean / 1 findings / 2 could not run (full sketch in 132-RESEARCH.md "Code Examples", lines 385-448; it was run flag-by-flag, not as a whole file).

**Section banner style** (`scripts/db-import-local.sh` lines 4, 12): `# ── 1. Validate Inputs ───...`. Use numbered `# ── N. ... ──` section comments for: trivy install+sha256, DB download, Maven warm-up, image builds, four scans, verdict.

The literal text `docker build` lives ONLY in this script, never in workflow YAML or its comments (ci-wiring.test.sh line 328 takes the first `docker build` line in `ci-cloudrun.yml`).

### `.trivyignore.yaml` (config)

**No repo analog.** Use the verified draft from 132-RESEARCH.md Pattern 2 (lines 237-261): top-level `vulnerabilities:`, three entries (`CVE-2026-47884`, `CVE-2026-47890` on `pkg:maven/org.springframework/spring-webmvc@6.2.19`; `CVE-2023-54404` on `pkg:npm/zod@3.25.76`), each with a `statement`, no `expired_at`, no `paths`. Must be passed explicitly: `--ignorefile .trivyignore.yaml`. Re-read 130-RESCAN.md and 131-RESCAN.md for the final statement wording. Open Question 1: the zod CVE is absent on the 2026-10-29 DB; seed anyway per D-02 and record in SUMMARY which entries matched live.

### `.github/workflows/ci-cloudrun.yml` and `ci-railway.yml` (CI job, batch)

**Analog:** `test-backend` job, `.github/workflows/ci-cloudrun.yml` lines 7-21 (permissions, checkout, setup-java with maven cache); `test-scripts` preflight, lines 87-91.
```yaml
  test-backend:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v5
      - name: Set up JDK 21
        uses: actions/setup-java@v5
        with:
          java-version: '21'
          distribution: 'temurin'
          cache: maven
```
New job (insert immediately before `deploy:` at line 119; identical step names in both files):
```yaml
  security-scan:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v5
      - name: Set up JDK 21
        uses: actions/setup-java@v5
        with: { java-version: '21', distribution: 'temurin', cache: maven }
      - name: Scan dependencies and images with trivy
        run: bash scripts/security-scan.sh
```
(write `with:` in block style to match the file.) Preflight "fail loud on missing tool" lives inside the script (trivy sha256, `mvn` check), not as a separate step.

**needs line** (cloudrun line 121, railway line 130), keep ONE line, flow style, `test-scripts` before the closing `]` (ci-wiring regex `needs:[^]]*test-scripts`):
```yaml
    needs: [test-backend, test-frontend, test-scripts, security-scan]
```
No `if:` on deploy; no job-level `continue-on-error`; do not add workflow-level `env`. Railway: also update the paused header comment (lines 1-9: "still runs the three test jobs") to mention the scan job.

### `scripts/__tests__/failsafe-binding.test.sh` (guard maintenance, same commit as workflow edit)

Edit with the Edit tool on exact text (fields separated by U+2502; `perl -pi` silently does nothing). Line 1808 and line 1848 anchors currently `needs: [test-backend, test-frontend, test-scripts]`; change to:
```
'wf-deploy-drops-test-backend│wf│replace-in-line│needs: [test-backend, test-frontend, test-scripts, security-scan]││needs: [test-frontend, test-scripts, security-scan]│WF-DEPLOY-NEEDS-BACKEND,WF-DEPLOY-NEEDS-CLOSED'
'healthy-wf-needs-reordered│wf│replace-in-line│needs: [test-backend, test-frontend, test-scripts, security-scan]││needs: [security-scan, test-scripts, test-backend, test-frontend]'
```
Expected: 31 passed, 0 failed. No new corpus id.

### `CLAUDE.md`

- Line 101: "identical `test-backend` / `test-frontend` / `test-scripts` job set, and both gate `deploy` on all three" -> add `security-scan`, "all four".
- Close procedure (steps 1-7, ~244-260): cited elsewhere by step number (CLAUDE.md lines 260, 288; ROADMAP 337, 496). Do NOT renumber. Add the scan as an item numbered `0.` or a bold lead-in above step 1, keeping item 1's text `1. **Extend \`ALLOW_ABSENT\`` intact (archive-policy.test.sh reads it). Content: command `bash scripts/security-scan.sh`, pass condition (exit 0; red blocks close until fixed or triaged into `.trivyignore.yaml` with reason; re-review every existing entry), result recorded as one posture line in the MILESTONES.md entry. Cite only `scripts/security-scan.sh` (doc-links checks it exists in a clean checkout; commit it first); never cite a `.planning/phases/132-*` path.

### `README.md` line 157

Current: "Both deploy workflows run all three suites and deploy only when all three pass: ..." Reword to include the scan job (it is a job, not a suite).

### `.planning/MILESTONES.md`

Layout: `# Milestones` then `## vX.Y Name (Shipped: date)` entries with bold-label lines (`**Goal:**`, `**Stats:**`). The gsd-core inserter places each new entry directly after the first heading, so a rule paragraph under `# Milestones` drifts below the newest entry. Word position-independently: "Every entry in this file from v6.1 on carries one `**Security posture:**` line, e.g. `**Security posture:** trivy 0.76.1, DB 2026-10-29 — 0 fixable HIGH/CRITICAL; 3 accepted not-affected (.trivyignore.yaml); 2 unfixed HIGH/CRITICAL`." The v6.1 line itself is written at Phase 133 close.

## Shared Patterns

- **Fail loud, never skip:** distinct "FOUND" vs "COULD NOT RUN" banners and exit codes (classifier script lines 23-43 style; 132-RESEARCH Pattern 1 exit table).
- **Guard coupling:** every workflow `needs:` edit and the two corpus records change in one commit. After: `bash scripts/__tests__/failsafe-binding.test.sh && bash scripts/__tests__/ci-wiring.test.sh` (31/0 and 41/0), then archive-policy, then doc-links in a throwaway worktree.
- **No `docker build` text** in either workflow file.
- **No scratch files in repo;** red-check via `git worktree` in `mktemp -d` (RESEARCH "Red-check commands").
- **Calibration:** no `security-scan.test.sh` (would be picked up by ci-wiring on-disk suite enumeration).

## No Analog Found

| File | Role | Reason |
|---|---|---|
| `.trivyignore.yaml` | config | First scanner config in repo; use RESEARCH Pattern 2 draft |

## Metadata

**Analog search scope:** `scripts/`, `.github/workflows/`, CLAUDE.md, README.md, MILESTONES.md
**Files scanned:** ~10
**Pattern extraction date:** 2026-10-29
