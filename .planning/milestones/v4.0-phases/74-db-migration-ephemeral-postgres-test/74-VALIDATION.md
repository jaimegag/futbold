---
phase: 74
slug: db-migration-ephemeral-postgres-test
status: approved
nyquist_compliant: true
wave_0_complete: true
created: 2026-07-26
---

# Phase 74 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

**Reconstructed retroactively (State B)** — no VALIDATION.md existed; this was rebuilt from the
5 PLAN/SUMMARY pairs after execution, then two gaps were closed by `gsd-nyquist-auditor`.

**Note on framing:** this phase's *deliverable is itself a test suite*. "Filling validation gaps"
therefore meant adding assertions to that suite, not writing tests for application code.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Plain bash + `psql`, with a sourced assert-helper library (`scripts/__tests__/_helpers.sh`) |
| **Config file** | none — no runner config; `_helpers.sh` owns `PASS_COUNT`/`FAIL_COUNT` and `print_results` |
| **Quick run command** | `bash scripts/__tests__/db-import-local.test.sh && bash scripts/__tests__/csv-cleanup.test.sh` (DB-free, ~2s) |
| **Full suite command** | `bash scripts/__tests__/db-migration.integration.test.sh` |
| **Estimated runtime** | ~60s full suite (Docker container + 2× Flyway migrate); ~2s DB-free siblings |
| **Prerequisites** | Docker running, `psql` + `pg_dump` on PATH. Prints `SKIPPED` and exits 0 locally without Docker; hard-fails when `CI=true` (D-09) |
| **CI gate** | `test-scripts` job in both `.github/workflows/ci-railway.yml` and `.github/workflows/ci-cloudrun.yml` |

---

## Sampling Rate

- **After every task commit:** `bash scripts/__tests__/db-migration.integration.test.sh`
- **After every plan wave:** full suite + both DB-free siblings
- **Before `/gsd:verify-work`:** full suite must be green
- **Max feedback latency:** ~60 seconds

---

## Per-Task Verification Map

Requirement clauses decomposed from TEST-02 / TEST-03, each mapped to the assertions that verify it.
All commands are `bash scripts/__tests__/db-migration.integration.test.sh`.

| Clause | Plan | Requirement | Threat Ref | Secure Behavior | Test Type | Evidence (assertion labels) | Status |
|--------|------|-------------|------------|-----------------|-----------|------------------------------|--------|
| T-02.a | 03, 04 | TEST-02 | — | Real unmodified scripts driven end-to-end against ephemeral `postgres:16` | integration | `[SC-1] db-export-railway.sh exits 0`, `[D-03.4] db-import-railway.sh exits 0 …`, `[D-01] db-import-local.sh exits 0 …` | ✅ green |
| T-02.b | 01, 03 | TEST-02 | — | Tests live in `scripts/__tests__/` | structural | File location; `_helpers.sh` sourced | ✅ green |
| T-02.c | 03 | TEST-02 | T-74-02 | Distinct non-default port; hard-abort if 55432 already answers | integration | Preflight 3 port probe (hard-abort, pre-assertion) | ✅ green |
| **T-02.d** | 03 | TEST-02 | **T-74-01, T-74-02** | **Guard REJECTS a non-ephemeral target — destructive ops can never reach a real DB** | integration | `[SC-1] assert_ephemeral_target hard-aborts against the unmarked 'postgres' db`, `[SC-1] guard's abort message shows it actually reached 'postgres'` | ✅ green *(gap closed 2026-07-26)* |
| T-03.a | 04 | TEST-03 | T-74-05 | Every prompt fed via stdin; never hangs on non-TTY | integration | `[SC-2] db-import-local.sh with stdin from /dev/null exits non-zero (never hangs)` | ✅ green |
| T-03.b | 04 | TEST-03 | — | Asserts actual restored row/field data, not exit codes | integration | 7 `assert_row_count` + 10 `assert_field_equals` under `[D-03.1]`; `state_signature()` for `[D-03.2]`/`[D-03.3]` | ✅ green |
| **T-03.c** | 05 | TEST-03 | T-74-06 | **CI wiring is machine-asserted, not eyeballed** | static/grep | 12 `[D-08]` assertions across both workflows: job exists, `psql --version`, `pg_dump --version`, invokes the test, `deploy.needs` includes `test-scripts` | ✅ green *(gap closed 2026-07-26)* |
| T-03.d | 03, 05 | TEST-03 | — | `psql`/`pg_dump` present on runner PATH | integration + CI | Preflight 1 in-test; `psql --version`/`pg_dump --version` steps in both CI jobs (now asserted by `[D-08]`) | ✅ green |
| — | 04 | TEST-02 | T-74-07 | Scripts under test byte-for-byte unmodified | git | Empty `git log v3.6..HEAD` over all five `scripts/db-*.sh`; `scripts/lib/confirm-target.sh` absent | ✅ green |
| — | 02 | TEST-02 | T-74-08 | Runbook states the Cloud SQL coverage gap honestly | manual | `docs/DB-MIGRATION.md` §Test Coverage — see Manual-Only below | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. `_helpers.sh` (plan 74-01) supplied the
`assert_row_count` / `assert_field_equals` primitives before the harness needed them; the two
gap-closing additions reused existing helpers plus one new local `assert_grep_regex`.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Cloud SQL export/import pair (`db-export-cloudsql.sh`, `db-import-cloudsql.sh`) | TEST-02 | Deliberate (D-02). Automating requires the `cloud-sql-proxy` lifecycle; stubbing the proxy would produce a test that passes without testing anything. Covered *indirectly* — the importer's TRUNCATE/type-to-confirm/`psql -f` body is identical to the Railway importer's, which IS directly exercised | Follow `docs/DB-MIGRATION.md` §Railway → Cloud SQL against a non-production instance; the proxy leg is the specific unverified step |
| Docs coverage claims are honest and not overstated | TEST-02 | Requires human judgement about whether prose misleads an operator mid-prod-import | Read `docs/DB-MIGRATION.md` §Test Coverage; confirm it distinguishes directly-exercised / covered-indirectly / manually-verified-only and names `cloud-sql-proxy` as the unverified leg |

---

## Validation Audit 2026-07-26

| Metric | Count |
|--------|-------|
| Clauses audited | 10 |
| Covered before audit | 8 |
| Gaps found | 2 |
| Resolved | 2 |
| Escalated | 0 |

**Gap 1 — T-02.d (high value).** `assert_ephemeral_target()` is the load-bearing safety control
(see `74-SECURITY.md`, threats T-74-01/T-74-02), but all 9 call sites pointed at legitimate
ephemeral databases, so only its PASS branch was ever exercised. The ABORT branch — the actual
safety property — had been demonstrated exactly once via a disposable scratch copy that
`74-03-SUMMARY.md` records as deliberately discarded. A later refactor that broadened the subnet
clause, inverted a condition, or dropped the marker check would leave all 53 assertions green while
the guard silently stopped guarding.

Closed by a permanent negative test against the **unmarked `postgres` maintenance database inside
the same throwaway container** — never a real or external database. Because the guard calls
`exit 1`, it is invoked in a subshell with the exit code captured, so only the subshell dies. A
second assertion greps the guard's own stderr for `postgres @`, proving it rejected *for the right
reason* (marker/known-name mismatch) rather than an incidental connection failure.

**Gap 2 — T-03.c (lower value).** TEST-03's "wired into the CI job" clause was verified only by
human inspection. Closed by 12 grep-based `[D-08]` assertions across both workflow files, using
whitespace-resilient patterns (`needs:[^]]*test-scripts`) rather than exact formatting.

**Constraint compliance (independently re-verified by the orchestrator, not taken from the agent's report):**
- `git status --porcelain` → only `M scripts/__tests__/db-migration.integration.test.sh`
- `assert_ephemeral_target` internals unchanged — the guard was **not** weakened to make it testable
  (`git diff` over `shobj_description`/`current_database`/`inet_server_addr`/`EPHEMERAL_MARKER`/`NETWORK_SUBNET` → empty)
- Negative target is `127.0.0.1:${HOST_PORT}/postgres`; the only other `:5432` in the file is
  Flyway's container-name DNS, internal to the private docker network
- Both CI workflow YAMLs and all five `scripts/db-*.sh` read only, never edited
- Suite run twice by the auditor and once independently by the orchestrator: **67 passed, 0 failed**, exit 0
- No `futbold-dbmigr` container or network residue; siblings green (`db-import-local` 4/4, `csv-cleanup` 13/13)

---

## Validation Sign-Off

- [x] All clauses have an automated verify or a documented manual-only entry
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none outstanding)
- [x] No watch-mode flags (`vitest run` / one-shot bash only)
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-07-26
