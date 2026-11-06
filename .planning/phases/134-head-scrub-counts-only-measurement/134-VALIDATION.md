---
phase: "134"
slug: "head-scrub-counts-only-measurement"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-11-05"
---

# Phase 134 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Standing rule: counts, paths and labels only. No real player name, team form or GCP identity value in this file.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest + eslint + `tsc -b` (frontend); JUnit + Failsafe/Testcontainers (backend); bash suites in `scripts/__tests__/`; untracked `local/134-*` measurement engine (python3 -I) |
| **Config file** | existing (`frontend/vite.config.ts`, `backend/pom.xml`); `local/134-expressions.txt` + `local/134-labels.tsv` + `local/134-exclusions.tsv` are Wave 0 (operator-authored, untracked) |
| **Quick run command** | `python3 -I local/134-measure.py --scope head --summary` and `bash local/134-value-gate.sh` |
| **Full suite command** | `cd frontend && npm run lint && npx vitest run --no-file-parallelism && npm run build`; `cd backend && mvn -B verify`; `for t in scripts/__tests__/*.test.sh; do bash "$t" \|\| echo "RED $t"; done` |
| **Estimated runtime** | measure ~45 s full / seconds HEAD-only; full suite several minutes |

---

## Sampling Rate

- **Before every commit:** `bash local/134-value-gate.sh` (staged diff, untracked files, new paths). **After every commit:** `bash local/134-value-gate.sh --last-commit`.
- **After every task commit:** the touched area's tests (frontend triple if `frontend/` changed; `doc-links` + `archive-policy` if CLAUDE.md changed).
- **After every plan wave:** frontend triple + all 13 script suites; full measure at baseline, after scrub, and at phase end.
- **Before `/gsd-verify-work`:** full suite green, after-table recorded in `134-MEASUREMENT.md`.
- **Max feedback latency:** ~60 seconds for the quick checks.

---

## Per-Task Verification Map

Filled in by the planner/executor per task. Success-criterion mapping (from 134-RESEARCH.md § Validation Architecture):

| Criterion | Behavior | Test Type | Automated Command | File Exists | Status |
|-----------|----------|-----------|-------------------|-------------|--------|
| SC1 | counts-only per category × scope; no needle in output | smoke | `bash local/134-measure.sh` exits 0; its built-in SELF-LEAK scan suppresses the output and exits 2 on any needle (proven by a path-fragment fixture in 134-01) | ❌ W0 | ⬜ pending |
| SC1 | nonzero baseline where todo / Phase 129 recorded hits | smoke | baseline table vs RESEARCH figures | ❌ W0 | ⬜ pending |
| SC1 | missing / empty / too-short-literal lists exit 2 | negative | three scratch lists, assert `$? -eq 2` | ❌ W0 | ⬜ pending |
| SC1 | nothing tracked | smoke | `git ls-files local \| wc -l` = 0; `git check-ignore -q local/134-*` | ✅ | ⬜ pending |
| SC2 | HEAD reads 0 for names and team forms | smoke | `python3 -I local/134-measure.py --scope head --summary` | ❌ W0 | ⬜ pending |
| SC2 | replacements only from `scripts/seed-demo.sql` | smoke | `python3 -I local/134-measure.py --validate` | ❌ W0 | ⬜ pending |
| SC3 | frontend / backend / scripts green | integration | full suite command above | ✅ | ⬜ pending |
| SC3 | no test weakened | diff check | per edited test file `it(`/`test(` and `expect(` counts unchanged; vitest total unchanged vs pre-edit record | ❌ W0 (record) | ⬜ pending |
| SC4 | pre-phase commits keep their hashes | smoke | `git merge-base --is-ancestor <pre-phase-HEAD> HEAD` | ✅ | ⬜ pending |
| SC4 | new commit messages measure 0 | smoke | `bash local/134-value-gate.sh --last-commit` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `local/134-expressions.txt`, `local/134-labels.tsv`, `local/134-exclusions.tsv` — operator-authored (human-action checkpoint), never printed by an agent
- [ ] `local/134-measure.sh` / `local/134-measure.py`, `local/134-apply.py`, `local/134-value-gate.sh` — created, untracked
- [ ] Pre-edit record of the vitest total and per-file `it(`/`expect(` counts for every test file the scrub will edit
- [ ] Baseline run recorded in `134-MEASUREMENT.md` (labels and counts only) and committed before the first scrub edit

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Expressions file covers every real form | PRIV-01, PRIV-02 | Only the operator holds the real strings; agents must not read or print them | Operator reviews `local/134-expressions.txt` against the roster and the team forms, then confirms the baseline reads nonzero where expected |
| Coincidental part-name classification | PRIV-01 | Judging real vs. coincidental needs the value in context | Operator reviews `--where` output (`LABEL:path:line`) and fills `local/134-exclusions.tsv` |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
