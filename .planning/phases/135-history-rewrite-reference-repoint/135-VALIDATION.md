---
phase: "135"
slug: "history-rewrite-reference-repoint"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-08"
---

# Phase 135 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Source: `135-RESEARCH.md` § "Validation Architecture". No new tracked guard (calibration rules 1, 3, 5).
> Standing rule: every check below reports counts, paths and labels only, never a value.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Existing bash suites in `scripts/__tests__/`, vitest (frontend), `mvn -B verify` (backend), plus untracked `local/134-measure.py` for the rewrite checks |
| **Config file** | none new |
| **Quick run command** | `bash scripts/__tests__/doc-links.test.sh && bash scripts/__tests__/archive-policy.test.sh && bash scripts/__tests__/identity-scrub.test.sh` |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build`; `cd backend && mvn -B verify`; every `scripts/__tests__/*.test.sh`; then the final measurement and the clean-checkout `doc-links` run |
| **Estimated runtime** | ~420 seconds for the rewrite itself; suites as usual |

---

## Sampling Rate

- **After every task commit:** `bash local/134-value-gate.sh` (Phase 134 D-11), plus the quick run command when docs or tests changed
- **After every plan wave:** the success-criterion commands for that wave
- **Before `/gsd-verify-work`:** full suite, final measurement and clean-checkout `doc-links` all green
- **Max feedback latency:** 420 seconds (the rewrite); other checks well under that

---

## Per-Task Verification Map

Filled by the planner. Each Automated Command cell names the success token the task's `<verify>`
block prints; the full commands live in the PLAN files. "W0 in-task" means the untracked `local/`
tool the command needs is created by an earlier step of the same task (Wave 0 below).

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 135-01-01 | 01 | 1 | SEC-05, PRIV-03 (D-01, D-02, D-07, D-08, D-10) | T-135-01 | 10 GCP literals longest first, fakes hold no real value, callback over every HEAD byte changes only `.planning/` ten-value files and reads 0 after | tracer (script) | `python3 -I local/135-gen.py` then `python3 -I local/135-predict.py`, prints `T1-INPUTS-OK` | ❌ W0 in-task | ✅ green |
| 135-01-02 | 01 | 1 | PRIV-03, SEC-05 (D-08, D-10) | T-135-02 | pre-rewrite baseline nonzero where the rewrite must act; record holds no value | measurement | `134-measure.py --list-dir local/135-measure-cfg --values local/135-values-ten.txt` etc., prints `T2-BASELINE-OK`, `T2-RECORD-OK` | ✅ tool / ❌ W0 in-task (cfg, checks) | ✅ green |
| 135-02-01 | 02 | 2 | SC1 (D-04, D-05) | T-135-03 | mirror backup and an independent mirror clone match the pre-run refs, fsck clean; 21 branches deleted after | command | mirror clone + `for-each-ref` diff + fsck + counts, prints `T1-BACKUP-OK`, `T1-STATE-OK` | ✅ git | ✅ green |
| 135-02-02 | 02 | 2 | D-11 checkpoint 1 | T-135-SC | package facts shown and operator `go` before install and run | checkpoint (blocking-human) | manual; operator answer `go` (135-02-SUMMARY) | n/a | ✅ green |
| 135-02-03 | 02 | 2 | PRIV-03, SEC-05, SC4 tree (D-03, D-06, D-10, D-13) | T-135-04, T-135-05, T-135-06, T-135-07 | one filter-repo run; origin removed; refs main + 43 tags; HEAD tree equals the prediction; D-01 files and lockfile unchanged | command | prints `T3-REWRITE-OK`, `T3-TREE-OK`, `T3-RECORD-OK` | ✅ git / filter-repo installed in-task | ✅ green |
| 135-03-01 | 03 | 3 | SC2/PRIV-03, SC4/SEC-05, SC3 (D-01, D-07, D-08, D-09, D-12) | T-135-08 | all-scope ten-run 30 of 30 rows at 0; kept labels nonzero; TEAM_ABBR only on integrity lines and binaries; 1 version per substituted path | measurement | prints `T1-TEN-ZERO-OK`, `T1-RESIDUALS-OK`, `T1-RECORD-OK` | ✅ (from 135-01) | ✅ green |
| 135-03-02 | 03 | 3 | SC3 eye check, D-11 checkpoint 2 | T-135-09 | operator verdict per exported image before any repoint commit | checkpoint (blocking-human) | manual; operator answer `approve — all synthetic or diagram` (135-03-SUMMARY) | n/a | ✅ green |
| 135-03-03 | 03 | 3 | SC3 (D-12) | T-135-09 | verdicts recorded by path and version count; exports deleted | command | prints `T3-EYECHECK-OK` | ✅ | ✅ green |
| 135-04-01 | 04 | 4 | DOC-33 | T-135-10 | CLAUDE.md citations repointed through the commit-map; commit is SHA-token-only; archive-policy and doc-links green | tracer (script + suites) | `local/135-repoint.py --dry-run`, `--apply CLAUDE.md`, `--verify-commit`, prints `T1-CLAUDE-REPOINT-OK` | ❌ W0 in-task | ✅ green |
| 135-04-02 | 04 | 4 | DOC-33, regression | T-135-10, T-135-12 | every citation repointed, no moved old token left; frontend, `mvn -B verify`, 13 suites equal the Phase 134 baseline | script + suites | prints `T2-REPOINT-OK`, `T2-APP-GATES-OK`, `T2-SUITES-OK` | ✅ | ✅ green |
| 135-04-03 | 04 | 4 | DOC-33 (Phase 134 D-16) | T-135-11 | only repoint-only reports re-fingerprinted, through `verification.fingerprint`; other digests unchanged | command | prints `T3-D16-RECORD-OK` | ✅ | ✅ green |
| 135-05-01 | 05 | 5 | SEC-05 | T-135-13 | archive rehearsed in a throwaway worktree, doc-links and archive-policy green, nothing committed | tracer (suites in worktree) | prints `T1-SEED-DRYRUN-OK` (recorded as `SEED-DRYRUN: doc-links=ok archive-policy=ok seeds-rows=2 where=empty`, 135-05-SUMMARY:57; the rehearsal missed the empty `.planning/seeds/` directory a clean checkout drops, caught by the 135-05-03 clean-checkout run and fixed in `ee9f111f`) | ✅ | ✅ green |
| 135-05-02 | 05 | 5 | D-11 checkpoint 3 | T-135-14 | operator approves the resolved record and the move | checkpoint (blocking-human) | manual; operator answer `approve` (135-05-SUMMARY) | n/a | ✅ green |
| 135-05-03 | 05 | 5 | SEC-05, DOC-33, PRIV-03 (SC4 archive, SC5) | T-135-13, T-135-14, T-135-15 | archive commit with the deletion; 13 suites; repoint verify; no remote; closing ten-run 0 and clean-checkout doc-links last | suite + measurement | prints `T3-ARCHIVE-OK`, `T3-FINAL-OK`, `CLOSING-OK` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

All untracked under `local/`, created inside the task that first runs them (no separate Wave 0 plan):

- [x] `local/135-gen.py`, `local/135-fakes.tsv`, `local/135-expressions.txt` (generated; D-02 strings), 135-01-01
- [x] `local/135-subst.tsv` (6 paths from `git rev-parse HEAD:<path>`; not the 9v9 CSV, written by `135-gen.py`), 135-01-01
- [x] `local/135-file-info-callback.py` and `local/135-predict.py` (the predicted HEAD tree the tree comparison diffs against), 135-01-01
- [x] `local/135-measure-cfg/`, `local/135-values-ten.txt`, `local/135-values-kept.txt`, 135-01-01
- [x] `local/135-checks.py` (`abbr` TEAM_ABBR classifier, `versions`, `csv9v9`, `export-images`), 135-01-02
- [x] `local/135-repoint.py` with `--dry-run`, `--apply`, `--verify`, `--residual`, `--verify-commit`, `--verify-replacement-only`, `--messages`, 135-04-01
- [x] Framework install: none. git-filter-repo is a tool install, gated by the blocking-human `checkpoint:decision` 135-02-02 (decision type, because `workflow.human_verify_mode` defaults to end-of-phase and would suppress a `human-verify` task)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Every image blob reachable after the rewrite is synthetic or a diagram, including the earliest card and stats screenshots | PRIV-03 (SC3) | The text measurement cannot read pixels | D-12: 135-03-01 exports each distinct image blob from every ref into the executor's session scratchpad; at 135-03-02 the operator opens each and gives a verdict; 135-03-03 records it by path and version count and deletes the exports |
| Go-ahead before filter-repo, after the measurement, and before the SEED-001 archive | D-11 | Operator stop points | Checkpoints 1–3 in CONTEXT D-11 = tasks 135-02-02, 135-03-02, 135-05-02, each a `checkpoint:decision` with `gate="blocking-human"` |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 420s (the rewrite itself is the one long step)
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-11-14 (retroactive, at the v6.2 milestone audit: every task's sentinel tokens are recorded as printed in the matching SUMMARY; the three blocking-human checkpoints carry verbatim operator answers)

## Validation Audit 2026-11-15

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
