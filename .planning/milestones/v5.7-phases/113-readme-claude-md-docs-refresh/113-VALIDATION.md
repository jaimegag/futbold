---
phase: "113"
slug: "readme-claude-md-docs-refresh"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-01"
---

# Phase 113 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

Docs-only phase (README.md, CLAUDE.md, six `docs/images/*.png`). No `frontend/` or `backend/` path
changed, so the frontend and backend gates do not apply. Reconstructed from artifacts (State B) on
2026-10-01. Every re-runnable `<automated>` command in the three plans was re-executed on that date.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | bash script suites under `scripts/__tests__/` (plus per-task grep/sips one-liners in the PLANs) |
| **Config file** | none |
| **Quick run command** | `bash scripts/__tests__/doc-links.test.sh` |
| **Full suite command** | `for t in doc-links archive-policy seed-demo; do bash scripts/__tests__/$t.test.sh; done` (in a clean `git worktree add --detach` checkout) |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `doc-links.test.sh`
- **After every plan wave:** Run the full suite command
- **Before `/gsd-verify-work`:** Full suite green in a clean worktree (CLAUDE.md close-procedure step 4)
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 113-01-01 | 01 | 1 | DOC-19 | T-113-01, T-113-02, T-113-03 | Demo backend reads `futbold_demo` only; 0 share tokens | live-state | 113-01-PLAN Task 1 `TRACER_OK` (needs the demo stack running, so it can't be re-run now; dims re-checked: roster 2748×1664) | ✅ | ✅ green (at execution) |
| 113-01-02 | 01 | 1 | DOC-19, DOC-20 | T-113-01 | No real PII in images | live-state | 113-01-PLAN Task 2 `CAPTURE_SET_OK` + `seed-demo.test.sh` 55/0 (dims re-checked 2026-10-01: all four fixed sizes match; timeline 1480 wide, pitch 754 wide, within bounds) | ✅ | ✅ green |
| 113-01-03 | 01 | 1 | DOC-19, DOC-20 | T-113-01, T-113-11 | Operator approval before commit | checkpoint | `UNSTAGED_SET_OK` + recorded "approved" | ✅ | ✅ green (at execution) |
| 113-02-01 | 02 | 1 | DOC-21 | T-113-07 | N/A | grep | `FEATURES_SHAPE_OK`, `FEATURE_MARKERS_OK`, `INTRO_AND_STALE_OK` | ✅ | ✅ green (re-run) |
| 113-02-02 | 02 | 1 | DOC-22 | T-113-05 | N/A | grep | `PREREQS_LINKS_OK`, `TESTING_OK` | ✅ | ✅ green (re-run) |
| 113-02-03 | 02 | 1 | DOC-23 | T-113-06 | N/A | grep + suite | `CLAUDE_MD_OK`, `FACTS_OK`, `doc-links` 6/0, `archive-policy` 11/0 | ✅ | ✅ green (re-run) |
| 113-03-01 | 03 | 2 | DOC-19, DOC-20 | T-113-11 | Commit holds exactly 7 paths | grep + git | `GRID_COMMIT_OK` (re-run against `aacbfc89`, since HEAD has moved past it), `seed-demo` 55/0, `doc-links` 6/0 | ✅ | ✅ green (re-run) |
| 113-03-02 | 03 | 2 | DOC-19, DOC-20 | T-113-08 | Clean-checkout green | suite | clean-worktree run: `6/0 \| 11/0 \| 55/0`; `SCOPE_OK` | ✅ | ✅ green (re-run) |
| 113-03-03 | 03 | 2 | DOC-19 | T-113-09, T-113-10 | `futbold_demo` dropped; dev servers restored | live-state | `TEARDOWN_OK`, `RESTORED_OK` | ✅ | ✅ green (re-run) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Durable vs phase-time coverage.** Running in CI on every push: `doc-links.test.sh`, which resolves
every README citation, including the six images and both runbooks, plus `seed-demo.test.sh` and
`archive-policy.test.sh`. The README and CLAUDE.md wording checks stay phase-time one-liners in the
PLANs on purpose. Moving them into a CI suite would pin prose that only the repo owner edits, and
CLAUDE.md calibration rules 1 and 5 rule that out. This is a deliberate choice, not a gap.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Every visible name/photo in the six images is synthetic (no real PII) | DOC-19, DOC-20 | Image content needs a human eye; the automated layers (datasource, NULL photos, empty `document.images`) only prove where the pixels came from | Open each `docs/images/*.png` and compare names against the `scripts/seed-demo.sql` roster. Done at the 113-01 approval gate ("approved") |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none)
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-10-01

## Validation Audit 2026-10-01

| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
