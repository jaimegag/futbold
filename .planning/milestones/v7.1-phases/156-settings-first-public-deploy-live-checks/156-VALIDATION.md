---
phase: "156"
slug: "settings-first-public-deploy-live-checks"
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-29"
---

# Phase 156 — Validation Strategy

> Rebuilt after execution from the three plans' verify blocks (State B). Results are from the phase's own runs, 2026-12-27 to 2026-12-29.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | read-only checks through `gh`, `gcloud` and `curl`; the untracked `local/156-audit.py`; the repo's own suites |
| **Config file** | none |
| **Quick run command** | `python3 -I local/156-audit.py local/156/run.log` (this machine only) |
| **Full suite command** | the 19 deploy gates: backend `./mvnw -B verify`, frontend lint, test and build, `bash scripts/security-scan.sh`, and the 14 suites of the `test-scripts` job |

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 156-01-01 | 01 | 1 | OPS-36, OPS-37 | T-156-01 | settings read back; the audit sees every private value | live read, control count | the plan's SETTINGS_OK and `156-audit.py` commands | ✅ | ✅ green (41/41 labels) |
| 156-01-02 | 01 | 1 | SEC-09 | T-156-02, T-156-03 | the prompt hands the value over unchanged; all gates on one commit | shell check, full suites | the plan's PROMPT_OK and GATES_OK commands | ✅ | ✅ green (19/19) |
| 156-02-01 | 02 | 2 | OPS-38 | T-156-05 | nothing private in the push | counts-only audit | `156-audit.py` on the push range | ✅ | ✅ green |
| 156-02-03 | 02 | 2 | OPS-38 | T-156-04, T-156-06, T-156-07 | a green run on the approved commit with a clean log | live read, audit | the plan's RUN_OK, JOBS_OK and `156-audit.py` commands | ✅ | ✅ green (run 2) |
| 156-03-01 | 03 | 3 | SEC-10, SEC-11 | T-156-08 | CORS and refused tokens | live requests | the plan's CORS_OK, ORIGINS_OK and TOKENS_OK commands | ✅ | ✅ green |
| 156-03-03 | 03 | 3 | SEC-10, SEC-11 | T-156-08 | records hold no private value and no dead path | audit, docs | `156-audit.py` on the records, `doc-links.test.sh` | ✅ | ✅ green (7/7) |

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Result |
|----------|-------------|------------|--------|
| Both live passwords are strong and absent from the repository, or rotated | SEC-09 | nobody but the operator may read them | both rotated |
| The live session cookie's three settings | SEC-11 | needs a manager login in a browser | read by the operator: Secure, HttpOnly, SameSite=None |
| Replacing a player link | SEC-10 | needs a manager login | done by the operator, answers read by Claude |
| A manager login from another network while the Mac is locked out | SEC-11 (live SEC-07) | needs a second network | done by the operator on a phone |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or are operator checkpoints listed above
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] No watch-mode flags
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated 2026-12-29
