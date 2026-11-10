---
phase: "114"
slug: "cloud-sql-backups-in-bootstrap-setup-doc"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-04"
---

# Phase 114 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

This is a script-and-docs phase: `scripts/bootstrap-gcp.sh` gains one flag plus a comment, and
`docs/CLOUD-RUN-SETUP.md` gains a verify block and a Troubleshooting row. No `frontend/` or
`backend/` path changed, so the frontend and backend gates do not apply. Reconstructed from
artifacts (State B) on 2026-10-04. Every `<automated>` command in 114-01-PLAN.md was re-run at
HEAD `2a982c7f`, after the WR-01/IN-01 fix in `37ad4e4f`.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | bash script suites under `scripts/__tests__/`, plus per-task `bash -n`/awk/grep one-liners in the PLAN |
| **Config file** | none |
| **Quick run command** | `bash -n scripts/bootstrap-gcp.sh && bash scripts/__tests__/doc-links.test.sh` |
| **Full suite command** | `bash scripts/__tests__/doc-links.test.sh; bash scripts/__tests__/identity-scrub.test.sh` (in a clean `git worktree add --detach` checkout) |
| **Estimated runtime** | ~20 seconds |

---

## Sampling Rate

- **After every task commit:** Run the quick command
- **After every plan wave:** Run the full suite command
- **Before `/gsd-verify-work`:** Full suite green in a clean worktree (D-09; CLAUDE.md close-procedure step 4)
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 114-01-01 | 01 | 1 | OPS-19 | T-114-01, T-114-02, T-114-05 | Create command is one unbroken 7-line continuation chain that carries the flag | grep + syntax | 114-01-PLAN Task 1 `TRACER_OK` (`bash -n` plus the exact 7-line block comparison) | ✅ | ✅ green (re-run) |
| 114-01-02 | 01 | 1 | DOC-24 | T-114-02, T-114-03, T-114-05 | Excerpt uses `${PROJECT_ID}`, not live output; the flag is identical in all 4 places | grep + suite | `DOC_OK`; `doc-links` 6/0, `identity-scrub` 45/0 | ✅ | ✅ green (re-run) |
| 114-01-03 | 01 | 1 | OPS-19, DOC-24 | T-114-04 | Clean-checkout green, scope limited to 2 paths | suite + git | `CLEAN_WORKTREE_OK` (`6/0 \| 45/0`), `SCOPE_OK` | ✅ | ✅ green (re-run) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Durable vs phase-time coverage.** Two suites run in CI on every push (`test-scripts`, both
workflows):
- `doc-links.test.sh` resolves the newly cited `scripts/db-export-cloudsql.sh` and
  `docs/DB-MIGRATION.md`.
- `identity-scrub.test.sh` guards the excerpt against a pasted live project id.

The flag-presence and doc-wording checks stay phase-time one-liners in the PLAN on purpose. The
plan prohibits a new test, guard or CI step over `bootstrap-gcp.sh` or the new doc text (CLAUDE.md
calibration rules 1 and 5; REQUIREMENTS Out of Scope). A check like that would pin a flag that only
the repo owner edits. This is a deliberate choice, not a gap.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| A rebuilt instance has automated backups on from creation (`enabled: true`, first backup listed after the 10:00 UTC window) | OPS-19 | Server-side Cloud SQL behavior; needs mutating gcloud calls against a GCP project | 114-UAT.md test 1: a throwaway-project rebuild, or accept the SDK-source evidence in 114-REVIEW.md plus the 2026-10-04 live patch. Passed 2026-10-04 |
| Doc text reads correctly to the operator | DOC-24 | Prose quality needs a human reader | 114-UAT.md test 2. Passed 2026-10-04 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none)
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-10-04
