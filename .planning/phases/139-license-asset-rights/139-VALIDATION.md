---
phase: "139"
slug: "license-asset-rights"
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-19"
---

# Phase 139 — Validation Strategy

> Reconstructed after execution (State B) from 139-01/139-02 PLAN `<automated>` blocks and SUMMARYs.

This phase declares a license and records a one-time asset-rights check. It changes no
application behavior. Its verification is the plans' own re-runnable shell assertions plus the
existing project suites. Per CLAUDE.md calibration rules 1 and 5, no persistent checker is added
for a one-time declaration.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | shell assertions (`shasum`, `node -p`, `yq`, `git ls-files`), plus existing vitest / Maven Surefire+Failsafe / `scripts/__tests__/*.test.sh` |
| **Config file** | none new |
| **Quick run command** | the `LIC_DECLARED_OK` and `ASSETS_OK` one-liners in `139-01-PLAN.md` Task 1/2 `<verify>` |
| **Full suite command** | `npm --prefix frontend run lint && npm --prefix frontend run test && npm --prefix frontend run build`; `mvn -B -f backend/pom.xml verify`; `for f in scripts/__tests__/*.test.sh; do bash "$f"; done`; `doc-links.test.sh` in a clean worktree |
| **Estimated runtime** | ~5 s quick; ~4 min full (Docker needed for `mvn verify`) |

---

## Sampling Rate

- **After every task commit:** that task's `<automated>` commands
- **After every plan wave:** the full suite (run by 139-01 Task 2, SC-4)
- **Before `/gsd-verify-work`:** full suite green; nothing outside `.planning/` has changed since it ran (`git diff --stat 479da655 HEAD -- . ':!.planning'` is empty)
- **Max feedback latency:** ~4 min

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 139-01-01 | 01 | 1 | LIC-01, LIC-02 | — | N/A | shell assertion | `LIC_DECLARED_OK` one-liner (LICENSE sha256, package.json + lockfile `license`, pom `licenses` via `yq`, README `](LICENSE)` link); `failsafe-binding.test.sh`; `git diff --numstat c9c80673` | ✅ | ✅ green (re-run 2026-11-19) |
| 139-01-02 | 01 | 1 | LIC-03 (react.svg removal), SC-4 | — | N/A | shell assertion + regression suites | `ASSETS_OK`; `SAME_COMMIT_OK`; frontend lint/test/build; `mvn -B verify`; 13 script suites; clean-worktree doc-links | ✅ | ✅ green (686 tests, 11 ITs, 13/13 suites, doc-links 6/0) |
| 139-02-01 | 02 | 2 | LIC-03 | — | N/A | shell assertion | `INVENTORY_CHECKED` (no MISSING); `RECORD_SHAPE_OK`; `RECORD_CLEAN` (privacy measure) | ✅ | ✅ green (re-run 2026-11-19) |
| 139-02-02 | 02 | 2 | LIC-03 | — | N/A | shell assertion | `CONFIRMATION_RECORDED`; `TODO_OK`; privacy measure on both edited files; clean-worktree doc-links | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| The 14 committed PNGs show only synthetic or scrubbed data, and the 3 architecture diagrams carry no third-party logo | LIC-03 | Only the operator knows the real names. A binary asset's content is a recorded human judgment (D-07, ROADMAP note, calibration rule 5) | Done 2026-11-19: the operator replied `approved`, quoted verbatim in `139-ASSET-RIGHTS.md` § Operator confirmation |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none)
- [x] No watch-mode flags
- [x] Feedback latency < 300s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-11-19
