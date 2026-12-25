---
phase: "150"
slug: "pre-flip-sweep-exposure-review"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-24"
---

# Phase 150 — Validation Strategy

> Reconstructed after execution (State B: no VALIDATION.md, five SUMMARYs), at the v7.0 milestone
> audit's request. Evidence phase: a counts-only sweep, a counts-only exposure scan with operator
> dispositions, and SEED-001 precondition 7. Most checks replay recorded counts in the untracked
> `local/150/` directory, so they run only on the machine that holds it. No value, id or hostname
> appears in this file.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | The plans' `<automated>` verify lines (grep/awk over `local/150/*` count files, `local/150-scan.py --check-dispositions`, read-only `gh`), plus the bash suites under `scripts/__tests__/` |
| **Config file** | none (`local/150/scan-patterns.tsv` and `dispositions.tsv` feed the scan; untracked by design) |
| **Quick run command** | `python3 -I local/150-scan.py --check-dispositions local/150/dispositions.tsv` (reads HEAD only, prints counts only) |
| **Full suite command** | every `<automated>` line in `150-0[1-5]-PLAN.md` from the repo root, plus `failsafe-binding`, `ci-wiring`, `ci-verify-backend-origin`, `identity-scrub`, and `doc-links.test.sh` in a throwaway clean worktree |
| **Estimated runtime** | ~90 seconds |

---

## Sampling Rate

- **After every task commit:** the task's own `<automated>` lines
- **After every plan wave:** all lines so far, plus doc-links in a clean worktree
- **Re-run 2026-12-24 (this reconstruction):** 31 lines and suites. 29 green, 2 red by design (footnote). One line, 150-02 T3a, read **red** first (`DISPOSITION 1 fix residual=1`); that was a real regression, fixed in `d2fe2bcf` and green after (see "Regression found")
- **Max feedback latency:** ~90 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 150-01-01 | 01 | 1 | PUB-01 | — | Sweep line well-formed; probed = rewritten ids = sum of classes; probe tool unchanged | evidence replay | 3 `<automated>` lines (sweep-summary shape, count identity, `shasum -c` of the probe) | ✅ (local) | ✅ green |
| 150-01-02 | 01 | 1 | PUB-01 | — | 150-SWEEP.md carries every summary line, no raw id or URL; last line `ok200=0 errors=0` | evidence replay + doc-links | 4 `<automated>` lines | ✅ | ✅ green |
| 150-02-01 | 02 | 2 | PUB-03 | — | Scan covered all three surfaces and four categories; no minors' names or credentials | evidence replay | 3 `<automated>` lines | ✅ (local) | ✅ green (T1a red by design ¹) |
| 150-02-02 | 02 | 2 | PUB-03 | — | Operator disposition per category | checkpoint:decision | — (recorded in 150-EXPOSURE-REVIEW.md) | — | ✅ recorded |
| 150-02-03 | 02 | 2 | PUB-03 | — | Every `fix` category has 0 residual at HEAD; every `untrack` path is untracked | regression (HEAD) | `python3 -I local/150-scan.py --check-dispositions local/150/dispositions.tsv` + 2 lines | ✅ (local) | ✅ green after `d2fe2bcf` |
| 150-03-01 | 03 | 3 | PUB-02 | — | Workflow reads branding as secrets, not vars; guard suites green | regression (tracked) | `failsafe-binding`, `ci-wiring`, `ci-verify-backend-origin`, `identity-scrub` + 2 lines | ✅ | ✅ green (31/0, 41/0, 29/0, 45/0) |
| 150-03-02 | 03 | 3 | PUB-02 | — | Setup docs say secrets; doc-links and scrub green in clean checkout | regression (tracked) | 2 `<automated>` lines | ✅ | ✅ green |
| 150-03-03 | 03 | 3 | PUB-02 | — | Operator sets secrets, push, proof run | checkpoint:human-action | — | — | ✅ recorded (150-03-SUMMARY) |
| 150-04-01 | 04 | 4 | PUB-02 | — | Proof run log masked: 0 scrubbed values, 0 clear VITE lines | evidence replay | 2 `<automated>` lines | ✅ (local) | ✅ green |
| 150-04-02 | 04 | 4 | PUB-02 | — | Operator approves run and variable deletion | checkpoint:decision | — | — | ✅ recorded |
| 150-04-03 | 04 | 4 | PUB-02 | — | No VITE_ repository variable remains | live read-back | `gh variable list` line | ✅ | ✅ green (T3a red by design ²) |
| 150-05-01 | 05 | 5 | PUB-02 | — | Preconditions 1–2: 0 in 42 SCOPE rows, kept-label control fires, 0 real findings | evidence replay | 3 `<automated>` lines | ✅ (local) | ✅ green |
| 150-05-02 | 05 | 5 | PUB-02 | — | SEED-001 holds a precondition 7 record with 5 PASS lines; doc-links green | regression (tracked) | 3 `<automated>` lines | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

¹ 150-02 T1a compares the scan's file count with the current tree under `.planning`, `CLAUDE.md` and
`mockup/`. The tree has grown by 59 files since the scan, so this point-in-time line no longer matches. The durable
form of that check is T3a, which re-scans HEAD.
² 150-04 T3a expects the proof run to still exist. Phase 153-01 deleted every pre-flip run with
operator approval (RUNS-AFTER total=0), so it reads red by design.

---

## Regression found

`--check-dispositions` read `DISPOSITION 1 fix residual=1` at HEAD `24a1d87e`: one category-1 local
path (`session_path`) in `.planning/milestones/quick/261222-vnw-SUMMARY.md`, written 2026-12-22, after
the Phase 150 fix. Fixed under rule 2(b) as cheap prose in `d2fe2bcf` (HEAD only, per D-06; the old
wording stays in history and was already on the public `origin/main`). After the fix all four
categories read `ok`. The disposition check itself is the regression test, so no new test was added.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Live sweep: no rewritten old id is served by GitHub | PUB-01 | Point-in-time network probe of 3,600 ids, run once on 2026-12-19; the replay lines check the record, not GitHub now | Re-run `local/150-sweep.py` only if the operator wants a fresh count. 153-VERIFICATION records a 10-id sample after the flip at 0 fetchable |
| Operator dispositions and approvals | PUB-02, PUB-03 | Human decisions (checkpoints 02-02, 03-03, 04-02) | Read 150-EXPOSURE-REVIEW.md and 150-03/04-SUMMARY |
| Evidence-replay lines | PUB-01..03 | Depend on untracked `local/150/`; they run only on the operator's machine | Run the plan lines from the repo root on that machine |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or are recorded human checkpoints
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none)
- [x] No watch-mode flags
- [x] Feedback latency < 90s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-24
