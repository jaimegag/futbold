---
phase: "134"
slug: "head-scrub-counts-only-measurement"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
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
| SC1 | counts-only per category × scope; no needle in output | smoke | `bash local/134-measure.sh` exits 0; its built-in SELF-LEAK scan suppresses the output and exits 2 on any needle (proven by a path-fragment fixture in 134-01) | ✅ | ✅ green |
| SC1 | nonzero baseline where todo / Phase 129 recorded hits | smoke | baseline table vs RESEARCH figures | ✅ | ✅ green |
| SC1 | missing / empty / too-short-literal lists exit 2 | negative | three scratch lists, assert `$? -eq 2` | ✅ | ✅ green |
| SC1 | nothing tracked | smoke | `git ls-files local \| wc -l` = 0; `git check-ignore -q local/134-*` | ✅ | ✅ green |
| SC2 | HEAD reads 0 for names and team forms | smoke | `python3 -I local/134-measure.py --scope head --summary` | ✅ | ✅ green |
| SC2 | replacements only from `scripts/seed-demo.sql` | smoke | `python3 -I local/134-measure.py --validate` | ✅ | ✅ green |
| SC3 | frontend / backend / scripts green | integration | full suite command above | ✅ | ✅ green |
| SC3 | no test weakened | diff check | per edited test file `it(`/`test(` and `expect(` counts unchanged; vitest total unchanged vs pre-edit record | ✅ | ✅ green |
| SC4 | pre-phase commits keep their hashes | smoke | `git merge-base --is-ancestor <pre-phase-HEAD> HEAD` | ✅ | ✅ green |
| SC4 | new commit messages measure 0 | smoke | `bash local/134-value-gate.sh --last-commit` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Evidence (2026-11-07 audit, HEAD after the phase close):** `local/134-measure.sh --scope head` exits 0 with the SELF-LEAK scan active; `--expect-zero NAME` exits 0; `--validate` prints `ok (186 expressions, 22 labels, 28 exclusion rows)`; an empty list dir exits 2 (missing/empty/short-literal refusals also proven in 134-01 and re-run by the verifier); `git ls-files local` = 0 and `local/` is gitignored; the pre-phase HEAD `0461a12d` is an ancestor of HEAD; the value gate is clean on the last commit; baseline NAME 44 HEAD files / 53 commits in `134-MEASUREMENT.md`; frontend 53/675, backend 201 + 119 and 13 script suites equal the pre-edit record (134-06, verifier re-ran the frontend); `--test-counts` reproduces the baseline byte for byte. SC2 team forms: TEAM_FULL, TEAM_W12 and TEAM_SLUG read 0; TEAM_ABBR's coincidental lockfile `integrity` and binary matches are the operator-accepted deviation (`134-SECURITY.md` AR-134-01), so `--expect-zero NAME,TEAM` is not the check for that row. The two Manual-Only rows were done by the operator at the 134-03 checkpoint and confirmed in UAT tests 8 and 9.


---

## Wave 0 Requirements

- [x] `local/134-expressions.txt`, `local/134-labels.tsv`, `local/134-exclusions.tsv` — operator-authored (human-action checkpoint), never printed by an agent
- [x] `local/134-measure.sh` / `local/134-measure.py`, `local/134-apply.py`, `local/134-value-gate.sh` — created, untracked
- [x] Pre-edit record of the vitest total and per-file `it(`/`expect(` counts for every test file the scrub will edit
- [x] Baseline run recorded in `134-MEASUREMENT.md` (labels and counts only) and committed before the first scrub edit

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Expressions file covers every real form | PRIV-01, PRIV-02 | Only the operator holds the real strings; agents must not read or print them | Operator reviews `local/134-expressions.txt` against the roster and the team forms, then confirms the baseline reads nonzero where expected |
| Coincidental part-name classification | PRIV-01 | Judging real vs. coincidental needs the value in context | Operator reviews `--where` output (`LABEL:path:line`) and fills `local/134-exclusions.tsv` |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated 2026-11-07

## Validation Audit 2026-11-08

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
