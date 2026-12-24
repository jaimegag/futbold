---
phase: "152"
slug: "public-facing-docs"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-23"
---

# Phase 152 — Validation Strategy

> Reconstructed after execution (State B: no VALIDATION.md, three SUMMARYs). Docs-only phase:
> `README.md`, `SECURITY.md`, `scripts/__tests__/doc-links.test.sh` and `scripts/__tests__/README.md`
> changed; nothing under `frontend/`, `backend/`, `docker-compose.yml` or the seed files did.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | bash script suites under `scripts/__tests__/` (the `test-scripts` CI job in both workflows) |
| **Config file** | none (`SCAN_FILES` array in `scripts/__tests__/doc-links.test.sh`) |
| **Quick run command** | `bash scripts/__tests__/doc-links.test.sh` |
| **Full suite command** | `doc-links.test.sh`, `seed-demo.test.sh` and `ci-wiring.test.sh`, run in a throwaway clean worktree (`git worktree add --detach "$(mktemp -d)/check" HEAD`) |
| **Estimated runtime** | ~20 seconds |

---

## Sampling Rate

- **After every task commit:** the task's own `<automated>` verify lines (plan files), plus doc-links in a clean worktree
- **After every plan wave:** the full suite command above
- **Before `/gsd-verify-work`:** full suite green. Run 2026-12-23 at `ef055b0e` in a clean worktree: doc-links `=== DOC-LINKS PASSED ===` (7 passed, scan set 16 files), seed-demo `Results: 61 passed, 0 failed`, ci-wiring `Results: 41 passed, 0 failed`
- **Max feedback latency:** ~20 seconds

---

## Per-Task Verification Map

Re-run on 2026-12-23 at HEAD `ef055b0e` unless the Status says otherwise.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 152-01-01 | 01 | 1 | SEC-06 | — | Reporter is sent to GitHub private reporting, never a public issue; no email or host name | doc check + gate | `SEC_CORE_OK`, `DOC_LINKS_CLEAN_OK`, `RED_CHECK_OK` (152-01-PLAN Task 1) | ✅ | ✅ green |
| 152-01-02 | 01 | 1 | SEC-06 | — | Known non-issues match the code; no real names | doc check | `SEC_FULL_OK`, `SCRUB_ZERO_OK`, `DOC_LINKS_CLEAN_OK` (152-01-PLAN Task 2) | ✅ | ✅ green |
| 152-02-01 | 02 | 1 | DOC-37 | — | N/A | doc check + gate | `OPENING_OK`, `README_OUTSIDER_OK`, `DOC_LINKS_CLEAN_OK` (152-02-PLAN Task 1) | ✅ | ✅ green |
| 152-02-02 | 02 | 1 | DOC-37 | — | N/A | doc check | `WORDING_OK`, `README_OUTSIDER_OK` (152-02-PLAN Task 2) | ✅ | ✅ green at 152-02 close (`85e04791`)¹ |
| 152-03-01 | 03 | 2 | DOC-37 | — | Seed loopback guard kept strict (option-a) | decision record | `DECISION_OK` | ✅ (`local/152/decision.txt`, untracked) | ✅ green |
| 152-03-02 | 03 | 2 | DOC-37 | — | Seed runs only against the proof's own Compose project | tracer, live stack | `TRY_IT_TEXT_OK` (re-run green); `SEED_COUNTS_OK`, `API_READ_OK`, `VERBATIM_SO_FAR_OK`, `OWN_PROJECT_OK` (run against the live stack during execution, see 152-03-SUMMARY) | ✅ | ✅ green |
| 152-03-03 | 03 | 2 | DOC-37 | — | Teardown removed only the proof's own processes, containers and volumes | teardown + gate | `TEARDOWN_OK`, `VERBATIM_OK` (run at execution, see 152-03-SUMMARY); `SCRUB_ZERO_OK`, `DOC_LINKS_CLEAN_OK`, `PHASE_BOUNDARY_OK` (re-run green) | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

¹ At HEAD, `WORDING_OK`'s heading-list diff against `a00a6305` differs by exactly one line, `## Try It`, which plan 152-03 adds by design. The check was written for the state at the 152-02 close, and there it passes (the heading list at `85e04791` equals `a00a6305`'s). Every other clause of it passes at HEAD.

The durable regression coverage is `doc-links.test.sh`, now scanning `SECURITY.md` (16 files): a dead repo path in README.md or SECURITY.md reds `test-scripts`, which gates `deploy`. The wording checks above are one-shot plan verifies, not CI suites. Per CLAUDE.md calibration rules 1 and 5, no suite is added to pin README or SECURITY.md wording: the only way to break it is a deliberate edit by the repo owner.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| A stranger following README **Try It** verbatim lands on the Riverbend FC roster | DOC-37 | Needs Docker, ports 5432/8080/5173 free, a full backend and frontend boot, and a browser; it is not a CI-runnable suite | Done in 152-03 Task 2: run verbatim in a clean clone at `9b8327bc` on the first attempt; the operator approved the browser check 2026-12-23 (login and header read "Riverbend FC", roster starts Owen Marsh #1, Theo Blackwood #2, no real names) |
| The SECURITY.md link opens GitHub's private reporting form | SEC-06 | Depends on a repository setting, not on repo content; the repo is private until Phase 153 | Phase 153 (OPS-34) enables private vulnerability reporting; check the link then |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none MISSING)
- [x] No watch-mode flags
- [x] Feedback latency < 30s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-23
