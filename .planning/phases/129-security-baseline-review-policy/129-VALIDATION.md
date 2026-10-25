---
phase: "129"
slug: "security-baseline-review-policy"
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-25"
---

# Phase 129 — Validation Strategy

> Reconstructed after execution by `/gsd-validate-phase 129` (State B: no VALIDATION.md, five SUMMARYs).

Phase 129 ships documents, not code: `CLAUDE.md` calibration rule 2 (DOC-32), the dependency and
image scan baseline `129-SCAN-BASELINE.md` with its four trivy JSON files (SEC-01), and the SEED-001
assessment `129-SEED-001-ASSESSMENT.md` (SEC-04). `git diff <pre-phase HEAD> HEAD -- backend frontend
.github` is empty. Verification is the plans' own `<automated>` shell checks over those documents,
plus `scripts/__tests__/doc-links.test.sh`, which CI already runs. No new test files were added:
per CLAUDE.md calibration rules 1 and 5, a persistent CI check over a phase's planning records would
be a checker for the record, not a guard against an accident.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | bash + `jq`/`awk`/`grep` checks embedded in each PLAN's `<automated>` blocks; `scripts/__tests__/doc-links.test.sh` |
| **Config file** | none |
| **Quick run command** | `bash scripts/__tests__/doc-links.test.sh` (clean worktree) |
| **Full suite command** | Extract and run every `<automated>` block from `129-0*-PLAN.md` (HTML-unescape first) |
| **Estimated runtime** | ~60 seconds (Docker needed for the 129-03 image-layer checks) |

---

## Sampling Rate

- **After every task commit:** the task's own `<automated>` block
- **After every plan wave:** doc-links in a clean worktree
- **Before `/gsd-verify-work`:** all blocks green at the plan's own HEAD
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

Re-run at HEAD `9e8fc3e0` on 2026-10-25. "Superseded" means the block pins a state that a later,
approved plan or review round deliberately changed. Its still-meaningful parts were re-run and pass.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 129-01-01 | 01 | 1 | SEC-04 | T-129 value gate | Pre-phase snapshot present; value gate clean; missing values file reds (exit 2) | shell | PLAN 01 blocks 1–2 | ✅ | ✅ green |
| 129-01-02 | 01 | 1 | DOC-32 | — | Rule 2 split (a)/(b) present | shell | PLAN 01 block 3 (`RULE2-OK`) | ✅ | ✅ green |
| 129-01-02 | 01 | 1 | DOC-32 | — | Diff confined to old lines 32–40 | shell | PLAN 01 block 4 | ✅ | superseded: 129-05 added the Calibration lead-in outside that range; 129-05 block 3/7 (`GUARD-SIDE-UNCHANGED`) is the current scope check, green |
| 129-01-02 | 01 | 1 | DOC-32 | — | Doc links resolve in a clean checkout | shell | doc-links in worktree | ✅ | ✅ green |
| 129-02-01 | 02 | 2 | SEC-01 | — | backend-deps: every CRITICAL/HIGH row triaged, dispositions consistent | shell | PLAN 02 block 1 | ✅ | ✅ green |
| 129-02-01 | 02 | 2 | SEC-01 | — | DEP-01/DEP-02 worklists complete | shell | PLAN 02 block 2 | ✅ | ✅ green |
| 129-02-01 | 02 | 2 | SEC-01 | — | Scan header (5 lines), vuln scanner only, SEC-01 text, no app change | shell | PLAN 02 block 3 | ✅ | partly superseded: its `\| SEC-01 \| Phase 129 \| (Pending\|Complete) \|` clause reads `Gaps Found` (set by the round-1 verification; `phase.complete` flips it). Other clauses re-run green |
| 129-02-02 | 02 | 2 | SEC-01 | — | frontend-lockfile triaged; DEP-03 worklist | shell | PLAN 02 blocks 4–5 | ✅ | ✅ green |
| 129-03-01 | 03 | 3 | SEC-01 | T-129-07 | backend image digests recorded, built on its base, never pushed | shell + docker | PLAN 03 blocks 1–2 | ✅ | ✅ green with the deviation in 129-03-SUMMARY.md:150: under the containerd image store `RepoDigests` holds one registry-less `futbold-<name>@sha256:` entry; re-checked as "every entry matches `^futbold-<name>@sha256:[0-9a-f]{64}$`" → true for both |
| 129-03-02 | 03 | 3 | SEC-01 | T-129-08 | frontend image triaged; four targets; three-carrier worklist | shell + docker | PLAN 03 blocks 3–5 | ✅ | ✅ green (block 5 same RepoDigests deviation as above) |
| 129-04-01 | 04 | 4 | SEC-04 | — | PROJECT_ID inventory, tracer doc, recreate/re-run sections | shell | PLAN 04 blocks 1–4 | ✅ | ✅ green |
| 129-04-02 | 04 | 4 | SEC-04 | — | Go/no-go written; no history rewrite; no real value committed | shell | PLAN 04 blocks 5–7 (`NO-REWRITE: PASS`, `PHASE-VALUE-CHECK: PASS`) | ✅ | ✅ green |
| 129-04-02 | 04 | 4 | SEC-04 | — | Doc links | shell | doc-links in worktree | ✅ | ✅ green |
| 129-05-01 | 05 | 5 | DOC-32 | — | Rule 2 line/lead-in/guard-side unchanged; CR-01 recorded | shell | PLAN 05 blocks 1–4, 6–7 | ✅ | ✅ green |
| 129-05-01 | 05 | 5 | DOC-32 | — | Rule 2 contains the 129-05 phrasings | shell | PLAN 05 block 5 | ✅ | superseded: round-2 fixes (WR-04, IN-01) reworded "fixed in a phase added to the current milestone" and the carry-record list; the final wording was approved in UAT test 1 |
| 129-05-02 | 05 | 5 | DOC-32 | — | Memory mirror of rule 2 | shell | PLAN 05 block 8 | ✅ | partly superseded: the `local/129-05/MEMORY.md.before` snapshot was cleaned up; the content clauses re-run green (`MEMORY-MIRROR-OK`) |
| 129-05-02 | 05 | 5 | DOC-32 | — | Review records complete | shell | PLAN 05 block 9 | ✅ | superseded: it pins `total: 8`; the round-2 REVIEW.md has 7 findings and REVIEW-DISPOSITION.md reads `total: 7`, `open: 0` |
| 129-05-02 | 05 | 5 | DOC-32 | — | Doc links | shell | doc-links in worktree | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Rule 2(b) wording says what the owner intends | DOC-32 | Intent judgement | 129-UAT.md test 1: passed 2026-10-25 |
| Not-affected rows match each advisory's own scope | SEC-01 | Advisory text is external | 129-UAT.md test 2: passed 2026-10-25 (5 advisories sampled) |
| No GitHub-side reads during Plan 04 | SEC-04 | Session behavior, not repo state | 129-UAT.md test 3: passed 2026-10-25 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing)
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-10-25
