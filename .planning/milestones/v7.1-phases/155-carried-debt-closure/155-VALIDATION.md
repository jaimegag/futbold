---
phase: "155"
slug: "carried-debt-closure"
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-27"
---

# Phase 155 — Validation Strategy

> Rebuilt after execution from the three plans' verify blocks (State B). Results are from the phase's own runs on 2026-12-27.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Bash fixture suites in `scripts/__tests__/` |
| **Config file** | none |
| **Quick run command** | `bash scripts/__tests__/ci-check-maven-config.test.sh` |
| **Full suite command** | the quick command, plus `bash scripts/__tests__/doc-links.test.sh` in a clean worktree and `bash scripts/security-scan.sh` (Docker required) |

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 155-01-01 | 01 | 1 | TEST-32 | T-155-01, T-155-02 | a `-D` split from `test=` by a line break is red | fixture suite | `ci-check-maven-config.test.sh` | ✅ | ✅ green |
| 155-01-02 | 01 | 1 | TEST-32 | T-155-01, T-155-03 | every named spelling is red; `-Dfoo.latest=1` passes | fixture suite | `ci-check-maven-config.test.sh` cases 10 to 12 | ✅ | ✅ green (42/42 with the review fix) |
| 155-01-03 | 01 | 1 | TEST-32 | — | CLAUDE.md lists what the check catches | docs | `doc-links.test.sh` | ✅ | ✅ green (7/7) |
| 155-02-01 | 02 | 2 | DOC-39, DOC-40 | T-155-05, T-155-06 | no fixable HIGH or CRITICAL finding in the backend image | image scan | `scripts/security-scan.sh` | ✅ | ✅ PASSED |
| 155-02-02 | 02 | 2 | DOC-40, TEST-32 | T-155-06 | PROJECT.md accepts the download and calls no residual open | docs | the plan's `grep` counts | ✅ | ✅ green |
| 155-03-01 | 03 | 3 | DOC-39 | T-155-05 | no fixable HIGH or CRITICAL finding in the frontend image | image scan | `scripts/security-scan.sh` | ✅ | ✅ PASSED |

The new failing cases were red against the Phase 151 script (26 passed, 15 failed), and case 13 was red against the pre-review script (41 passed, 1 failed).

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Result |
|----------|-------------|------------|--------|
| The CVE comments match the versions read on linux/amd64 | DOC-39 | a sentence compared with command output | read in plans 02 and 03, tables in both SUMMARYs |

The amd64 images are first scanned by CI in Phase 156.

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify
- [x] No watch-mode flags
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-27

## Validation Audit 2026-12-27

| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
