---
phase: 132-pre-deploy-scan-gate-close-step
fixed_at: 2026-10-29T21:00:00Z
review_path: .planning/phases/132-pre-deploy-scan-gate-close-step/132-REVIEW.md
iteration: 1
findings_in_scope: 4
fixed: 4
skipped: 0
status: all_fixed
---

# Phase 132: Code Review Fix Report

**Fixed at:** 2026-10-29
**Source review:** .planning/phases/132-pre-deploy-scan-gate-close-step/132-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 4
- Fixed: 4
- Skipped: 0

`workflow.use_worktrees` is `false` in `.planning/config.json`, so all edits and commits were made in the main checkout (no fixer worktree). One commit per finding.

## Fixed Issues

### WR-01: A trivy crash (Go panic or runtime fatal error) exits 2 and is reported as `FOUND`, not `COULD NOT RUN`

**Files modified:** `scripts/security-scan.sh`
**Commit:** 29155654
**Applied fix:** `--exit-code 2` became `--exit-code 10` and the `case` arm `2)` became `10)`, so exit 2 (Go panic, runtime fatal error) and exit 1 (trivy fatal) now both fall into the `scanner error` arm. Both stale comments (header contract, scan-section comment) were updated. The script's own exit codes (0, 1, 2) are unchanged. The `--posture` second pass already uses `--exit-code 0` and is unaffected. Logic-class finding: requires human verification, though the FOUND and PASSED paths were both exercised (see Verification).

### WR-02: CLAUDE.md says the script's last line names the outcome, but for FOUND and COULD NOT RUN it does not

**Files modified:** `CLAUDE.md`
**Commit:** 2561bae8
**Applied fix:** Took the prose option. The sentence now reads "It ends with one `SECURITY SCAN:` banner line (on the two red paths followed by one line of advice) saying which of three things happened". The script was left alone.

### IN-01: Close procedure step 0 names Docker as the only prerequisite

**Files modified:** `CLAUDE.md`
**Commit:** fdf99657
**Applied fix:** Step 0 now reads "with Docker running and `mvn`, `jq` and `curl` on PATH (Apple-silicon macOS or x86_64 Linux, the only hosts with a pinned trivy build)". The optional reordering of the PATH checks was not done (kept minimal).

### IN-02: The posture ignore-entry check is spelling-sensitive

**Files modified:** `scripts/security-scan.sh`
**Commit:** 759454f5
**Applied fix:** `ENTRIES` now uses `sed -n -E 's/^  - id:[[:space:]]*"?([A-Za-z0-9._-]+)"?.*$/\1/p'`, which strips quotes, a trailing comment and a CR. Checked against a sample covering a bare id, a quoted id with a comment, a CRLF id and a non-matching `- idx:` line, and against the live `.trivyignore.yaml` (3 bare ids). It was also exercised end to end by the `--posture` run below.

## Verification

All gates ran in the **main checkout** (not an isolated worktree), except where noted, so they are reproducible from this tree. Logs are in the gitignored `local/132/`.

- `bash -n scripts/security-scan.sh`: OK after each edit.
- **FOUND path re-proved (WR-01), in a throwaway `git worktree add --detach` of HEAD** with the two `spring-webmvc` entries (CVE-2026-47884, CVE-2026-47890) removed from that copy's `.trivyignore.yaml`: `-- backend deps (backend/pom.xml): FOUND`, `-- backend image ...: FOUND`, then `SECURITY SCAN: FOUND - HIGH/CRITICAL vulnerabilities with a fix available (tables above)`, **exit 1**. The worktree was then removed (`git worktree list` shows only the main checkout). Log: `local/132/found.log`.
- **Normal path, `bash scripts/security-scan.sh --posture` in the main checkout:** all four targets `clean`, ends `SECURITY SCAN: PASSED - no fixable HIGH/CRITICAL finding outside .trivyignore.yaml`, **exit 0**. Log: `local/132/pass.log`. Posture output: `trivy 0.76.1, DB 2026-10-29 - 0 fixable HIGH/CRITICAL; 3 accepted not-affected; 0 unfixed HIGH/CRITICAL`; CVE-2026-47884 and CVE-2026-47890 `matched a live finding`.
- `bash scripts/__tests__/failsafe-binding.test.sh`: 31 passed, 0 failed.
- `bash scripts/__tests__/ci-wiring.test.sh`: 41 passed, 0 failed.
- `bash scripts/__tests__/archive-policy.test.sh`: 11 passed, 0 failed.
- `bash scripts/__tests__/doc-links.test.sh`, run in a clean throwaway worktree of the post-fix HEAD: 6 passed, 0 failed.

## Observation (not a finding, no action taken)

In the `--posture` run, the third ignore entry (CVE-2023-54404, nested dev-only `zod@3.25.76`) printed `matched nothing on this database`. Under close step 0 that is a prompt to re-review the entry, not a gate failure. The gate itself passed. It is for the next milestone-close review, not this fix.

---

_Fixed: 2026-10-29_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
