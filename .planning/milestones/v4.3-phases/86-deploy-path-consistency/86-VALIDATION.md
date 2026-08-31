---
phase: 86
slug: deploy-path-consistency
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: false
wave_0_complete: true
created: 2026-08-30
---

# Phase 86 — Validation Strategy

> Reconstructed retroactively by `/gsd-validate-phase 86` (State B — no VALIDATION.md existed;
> rebuilt from `86-01/02/03-SUMMARY.md` `coverage:` blocks, then each claimed ref re-run live
> rather than taken from the SUMMARYs' self-reports).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Hand-rolled bash suites in `scripts/__tests__/`, sourcing `_helpers.sh` (`assert_eq`, `assert_contains`, `assert_not_contains`) |
| **Config file** | none — no runner config; each suite is an executable script with its own `print_results` |
| **Quick run command** | `bash scripts/__tests__/confirm-target.test.sh` |
| **Full suite command** | `for s in scripts/__tests__/*.test.sh; do bash "$s" \|\| echo "FAIL $s"; done` |
| **Estimated runtime** | ~10s for the eleven static suites; ~90s including the Docker-backed `db-migration.integration.test.sh` |

**CI gating.** All twelve suites run in the `test-scripts` job of **both**
`.github/workflows/ci-cloudrun.yml` and `.github/workflows/ci-railway.yml`, and both workflows gate
`deploy` on that job. Every assertion below is therefore a real deploy gate, not a local-only check.

**Self-count convention.** Each suite counts its own assertions and compares against a figure in
`scripts/__tests__/README.md`, printing `SELF-COUNT DRIFT` on mismatch. Figures must be set from a
real run, never predicted.

**Line budget.** `cat scripts/__tests__/*.sh | wc -l` = **6,027** after this validation round
(6,019 at phase close, +8 for GAP-1 below). See the CLAUDE.md rule-3 note recording the exceedance.

---

## Sampling Rate

- **After every task commit:** Run the suite owning that task's requirement (`confirm-target` for
  OPS-18, `deploy-cloudrun-resolution` for OPS-17, `ci-wiring` for RUN-06)
- **After every plan wave:** Full twelve-suite sweep
- **Before `/gsd-verify-work`:** Full suite must be green, with Docker actually up — check
  `docker info` directly, since a wedged daemon and an absent one both print SKIPPED and exit 0
- **Max feedback latency:** ~10s static / ~90s with the integration suite

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 86-01/D1 | 01 | 1 | OPS-18 | T-86-* | `_parse_db_url` rejects `host`/`hostaddr`/`port`/`dbname`/`service` case-insensitively and percent-encoded; abort names only the canonical keyword, never raw input | unit | `bash scripts/__tests__/confirm-target.test.sh` | ✅ | ✅ green |
| 86-01/D2 | 01 | 1 | OPS-18 | T-86-* | Both prod importers validate the URL before any connection opens — crafted URL refused before the DESTRUCTIVE WARNING banner or any `psql` | integration + unit | `bash scripts/__tests__/db-migration.integration.test.sh` · `bash scripts/__tests__/confirm-target.test.sh` | ✅ | ✅ green |
| 86-01/D3 | 01 | 1 | OPS-18 | — | `docs/DB-MIGRATION.md` describes both layers and the deliberate D-02 divergence from `seed-demo.sh` | other | `bash scripts/__tests__/doc-links.test.sh` | ✅ | ✅ green |
| 86-02/D1 | 02 | 2 | OPS-17 | — | Origin gate runs unconditionally in section 5b, immediately before the frontend `docker build` — no flag, toggle or conditional can skip it | unit | `bash scripts/__tests__/deploy-cloudrun-resolution.test.sh` | ✅ | ✅ green |
| 86-02/D2 | 02 | 2 | OPS-17 | — | A `VITE_API_URL` matching no resolved backend origin aborts the local deploy before the frontend image is built | unit | `bash scripts/__tests__/deploy-cloudrun-resolution.test.sh` | ✅ | ✅ green |
| 86-02/D3 | 02 | 2 | OPS-17 | — | `docs/CLOUD-RUN-SETUP.md` documents the gate on both paths, its local prerequisites, and the bootstrap step | other | `bash scripts/__tests__/doc-links.test.sh` | ✅ | ✅ green |
| 86-03/D1 | 03 | 3 | RUN-06 | — | Backend `--min-instances=1` and frontend `=0` agree between `deploy-cloudrun.sh` and `ci-cloudrun.yml` | unit | `bash scripts/__tests__/ci-wiring.test.sh` | ✅ | ✅ green |
| 86-03/D2 | 03 | 3 | RUN-06 | — | The parity check fails closed on drift (workflow-side, script-side, duplicated flag) | manual | — (see Manual-Only) | n/a | ⬜ manual |
| 86-03/D3 | 03 | 3 | RUN-06 | — | README figure matches a real run; `CLOUD-RUN-SETUP.md`'s in-sync claim points at the enforcing check | other | `bash scripts/__tests__/ci-wiring.test.sh` · `bash scripts/__tests__/doc-links.test.sh` | ✅ | ✅ green |
| 86-03/D4 | 03 | 3 | RUN-06 | T-86-19 | ROADMAP/REQUIREMENTS restatements accurately state delivered properties; Status cells stay bare enums | manual | — (see Manual-Only) | n/a | ⬜ manual |
| 86-03/D5 | 03 | 3 | RUN-06 | — | Line budget at ceiling; twelve-suite sweep green including real Docker run | manual | — (see Manual-Only) | n/a | ⬜ manual |
| **86-V/G1** | **val** | **—** | **OPS-18** | — | **`derive_target_db` precedes the first code-level `psql` in BOTH importers (comment-excluded) — validation before connection, durably asserted** | **unit** | `bash scripts/__tests__/confirm-target.test.sh` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Live re-run, 2026-08-30 (this validation round, not copied from SUMMARYs):**
all twelve suites PASS, 0 failing — `ci-classify-backend-failure` 23, `ci-verify-backend-origin` 29,
`ci-wiring` 41, `confirm-target` 143, `csv-cleanup` 13, `db-import-local` 4,
`db-migration.integration` 57 (real Docker, `docker info` confirmed up), `deploy-cloudrun-resolution` 41,
`doc-links` 6, `failsafe-binding` 33, `identity-scrub` 45, `seed-demo` 48.

---

## Wave 0 Requirements

Existing infrastructure covered all phase requirements — no framework install, no new suite file.
The one gap found by this audit (86-V/G1) was closed by extending `confirm-target.test.sh` in place.

---

## Gap Closed This Round

**GAP-1 / named residual R-86-01-a — OPS-18, coverage id 86-01/D2, was PARTIAL.**

Plan 86-01 hoisted `derive_target_db` above the first `psql` in both prod importers so a crafted
connection URL is rejected before libpq ever honours a `?host=` override. That hoist was proven once
by a one-off shell command at ship time and then left unguarded: nothing in `scripts/__tests__/`
went red if a refactor moved the call back down or introduced an earlier `psql`. The existing
`assert_sentinel_precedes_truncate` helper (`confirm-target.test.sh:765`) does *not* cover it — it
checks a different property (`CONFIRM_TARGET_DB_OK` before `TRUNCATE`) and runs only against four
synthetic in-memory fixtures, never the real files.

**Closed by** two `assert_eq`s appended to `confirm-target.test.sh` (141 → 143 assertions, +8 lines),
looping over `SUBJECT_RAILWAY`/`SUBJECT_CLOUDSQL` — which resolve to the **real** repo importers at
`confirm-target.test.sh:27-28`, so the check is non-vacuous. Comment lines are stripped via
`grep -vn '^[[:space:]]*#' | grep -m1 … | cut -d: -f1`, which is load-bearing:
`db-import-railway.sh:5` carries a pre-existing comment containing the substring `"psql "`, and a
naive `grep -n 'psql '` matches it first and false-negatives always (this is exactly the deviation
86-01-SUMMARY.md documented).

**Teeth proven against the real suite, not just the extraction logic.** The `derive_target_db` line
was moved below the first `psql` in the actual `scripts/db-import-railway.sh`, and the real suite
was run:

```
=== mutated ordering ===
derive=23 psql=22
=== REAL SUITE against mutated importer ===
  FAIL: db-import-railway.sh: derive_target_db precedes first psql call
  PASS: db-import-cloudsql.sh: derive_target_db precedes first psql call
Results: 142 passed, 1 failed
```

Reverted with `git checkout --`; `git diff --stat` on all three implementation files
(`db-import-railway.sh`, `db-import-cloudsql.sh`, `lib/confirm-target.sh`) is empty, and the suite
returns to 143/143 with `self-count OK`. No mutation fixture was committed.

**Budget.** This deliberately exceeds the CLAUDE.md rule-3 ceiling, 6,019 → 6,027. The operator was
presented with three routes — leave it a named residual, exceed the ceiling, or fund it at net zero
by deleting rules from `failsafe-binding.test.sh` — and chose to exceed. CLAUDE.md's figure is
amended in the same commit range, with the rationale recorded so 6,027 reads as the new hard
ceiling rather than as precedent for the next exceedance.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| RUN-06 parity check fails closed on drift (86-03/D2) | RUN-06 | Mutation testing — a durable "this test would fail if the code were wrong" assertion is a checker for the checker (CLAUDE.md rule 5). Partly mitigated structurally: the composite `"<workflow>:<script>"` compare against `"1:1"`/`"0:0"` cannot pass on an empty extraction, since an empty side yields `":"`. | Edit `--min-instances` in `.github/workflows/ci-cloudrun.yml`, then in `scripts/deploy-cloudrun.sh`, then duplicate the flag; run `bash scripts/__tests__/ci-wiring.test.sh` after each and confirm a RED naming `[RUN-06]`; revert and confirm `git diff --exit-code` is clean. |
| ROADMAP/REQUIREMENTS restatement prose is accurate (86-03/D4) | RUN-06 | Declared `human_judgment: true` in 86-03-SUMMARY.md. Whether a restatement *accurately and clearly* states the delivered property is not test-provable; only structural properties (diff scope, doc-links, bare-enum Status cells) are mechanical, and those are green. | Read Phase 86 criteria 2/3/4 in `.planning/ROADMAP.md` and the OPS-17/OPS-18/RUN-06 prose in `.planning/REQUIREMENTS.md`; confirm each names the rejected alternative, the reason, the delivered property and its evidence. Confirm Status cells read exactly `Complete` (CLAUDE.md enum rule). |
| Line budget and full-sweep discipline (86-03/D5) | RUN-06 | A durable assertion on `scripts/__tests__/`'s own line count is the canonical rule-5 violation — a checker guarding the guard's size. Deliberately not automated. | `cat scripts/__tests__/*.sh \| wc -l` — expect ≤ 6,027. Then `docker info` and the twelve-suite sweep. |
| Percent-encoded key coverage is one entry, not a sub-matrix (R-86-01-b) | OPS-18 | Accepted residual from 86-01. One entry (`%68ost=`) is asserted and green; a full sub-matrix would cost lines against an already-exceeded ceiling. | Spot-check additional encodings (`%48OST`, `%68%6fst`) against `_parse_db_url` by hand if the guard is ever reworked. |
| Abort message carries no terminal escape bytes (R-86-01-c) | OPS-18 | Accepted residual from 86-01 — safe *by construction*: the message interpolates only a matched canonical keyword literal, never the raw attacker-supplied key. An assertion would test a property the code cannot violate. | Re-check by inspection if the abort message is ever changed to echo any part of the supplied URL. |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or a recorded manual-only justification
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references — GAP-1 closed in place, no new file needed
- [x] No watch-mode flags (all suites are one-shot bash; no `vitest`/`mvn` watch invoked)
- [x] Feedback latency < 90s (< 10s excluding the Docker-backed integration suite)
- [ ] `nyquist_compliant: true` — **not set.** Four behaviors remain manual-only by deliberate
      CLAUDE.md rule-2/rule-5 calibration, not by oversight. This is PARTIAL, and correctly so:
      forcing it to `true` would mean building mutation-testing and line-count checkers this
      project has explicitly decided against.

**Approval:** approved 2026-08-30

---

*Phase: 86-deploy-path-consistency*
*Validated: 2026-08-30 · 1 gap found, 1 resolved, 0 escalated, 4 manual-only*
