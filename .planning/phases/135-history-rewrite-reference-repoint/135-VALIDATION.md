---
phase: "135"
slug: "history-rewrite-reference-repoint"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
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

Filled by the planner. The map from requirement and criterion to check:

| Req / Criterion | Behavior | Test Type | Automated Command | File Exists | Status |
|-----------------|----------|-----------|-------------------|-------------|--------|
| SC1 | Mirror backup exists outside repo and restores with identical refs | command | `for-each-ref` diff (source, mirror, restored clone), `fsck`, equal `rev-list --all --count` | ❌ W0 (inline) | ⬜ pending |
| SC2 / PRIV-03 | NAME and TEAM read 0 in every blob, message, tag message, path and ref name | measurement | `134-measure.py` with `--values local/135-values-ten.txt`; awk asserts every scope row is 0 | ✅ tool / ❌ W0 cfg | ⬜ pending |
| SC2 residual | `TEAM_ABBR` only in lockfile `integrity` lines and binary blobs | classifier | scratch script reusing the measure module | ❌ W0 | ⬜ pending |
| SC3 / PRIV-03 | 1 version each of the 4 screenshots and the 2 substituted CSVs | command | distinct blob count per path; image blob count from `rev-list --objects` | ❌ W0 | ⬜ pending |
| SC4 / SEC-05 | 10 GCP labels read 0; 3 kept labels reported nonzero by label | measurement | ten-label run (awk 0) and kept-label run (printed) | ❌ W0 | ⬜ pending |
| SC4 tree | HEAD tree differs only in files that held one of the 10 values; `.github/` and `scripts/` blob ids unchanged | script | `ls-tree` old (mirror) against new | ❌ W0 | ⬜ pending |
| SC4 archive | SEED-001 resolved, moved, citations repointed | suite | `doc-links.test.sh`, `archive-policy.test.sh`, CLAUDE.md two-row seeds grep, `git ls-files -- .planning/milestones/seeds/` | ✅ | ⬜ pending |
| SC5 / DOC-33 | Every changed SHA token resolves; no old resolvable token remains | script | `local/135-repoint.py --verify` | ❌ W0 | ⬜ pending |
| SC5 clean checkout | `doc-links.test.sh` green in a clean worktree after the last commit | suite | `git worktree add --detach "$(mktemp -d)/check" HEAD`, run, `git worktree remove --force` | ✅ | ⬜ pending |
| SC5 final | Measurement still 0 after the last commit | measurement | same ten/NAME/TEAM run | ✅ | ⬜ pending |
| Regression | Product unchanged | suite | frontend gate, `mvn -B verify`, all `scripts/__tests__` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `local/135-gen.py`, `local/135-fakes.tsv`, `local/135-expressions.txt` (generated; D-02 strings)
- [ ] `local/135-subst.tsv` generator (6 paths from `git rev-parse HEAD:<path>`; not the 9v9 CSV)
- [ ] `local/135-file-info-callback.py`
- [ ] `local/135-measure-cfg/`, `local/135-values-ten.txt`, `local/135-values-kept.txt`
- [ ] `TEAM_ABBR` residual classifier and tree-comparison script (scratch, counts only)
- [ ] `local/135-repoint.py` with `--dry-run` and `--verify`
- [ ] Framework install: none (git-filter-repo is a tool install, gated by a human-verify checkpoint)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Every image blob reachable after the rewrite is synthetic or a diagram, including the earliest card and stats screenshots | PRIV-03 (SC3) | The text measurement cannot read pixels | D-12: export each distinct image blob from every ref into the session scratchpad, operator opens each, verdict recorded by path and version count; exports deleted afterwards |
| Go-ahead before filter-repo, after the measurement, and before the SEED-001 archive | D-11 | Operator stop points | Checkpoints 1–3 in CONTEXT D-11 |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 420s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
