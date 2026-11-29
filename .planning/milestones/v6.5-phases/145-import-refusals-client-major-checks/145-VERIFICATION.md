---
phase: 145-import-refusals-client-major-checks
verified: 2026-11-29T16:30:00Z
status: passed
score: 15/15 must-haves verified
covered_files:
  - ".github/workflows/ci-cloudrun.yml"
  - ".github/workflows/ci-railway.yml"
  - ".planning/milestones/v6.5-phases/145-import-refusals-client-major-checks/145-01-PLAN.md"
  - ".planning/milestones/v6.5-phases/145-import-refusals-client-major-checks/145-01-SUMMARY.md"
  - ".planning/milestones/v6.5-phases/145-import-refusals-client-major-checks/145-02-PLAN.md"
  - ".planning/milestones/v6.5-phases/145-import-refusals-client-major-checks/145-02-SUMMARY.md"
  - "docs/DB-MIGRATION.md"
  - "scripts/__tests__/README.md"
  - "scripts/__tests__/confirm-target.test.sh"
  - "scripts/__tests__/db-migration.integration.test.sh"
  - "scripts/__tests__/doc-links.test.sh"
  - "scripts/db-import-cloudsql.sh"
  - "scripts/db-import-local.sh"
  - "scripts/db-import-railway.sh"
  - "scripts/lib/pg-major.sh"
covered_digest: "v4:sha256:c8c63c1d97f9a67afac3b48ed0a9432e21702fc44cf884458f2028acc0086e15"
covered_files_note: "CLAUDE.md and .planning/todos/pending/2026-11-20-revisit-postgres-18-upgrade.md were edited by this phase (DOC-35) but are left out of the digest on purpose. Both are edited by most later phases, so listing them would make this report stale with no change to this phase's code. The report body records the evidence for them. REQUIREMENTS.md, ROADMAP.md and STATE.md are excluded per CLAUDE.md \u00a7 Verification fingerprints. After the v6.5 milestone archive (2026-11-29) these paths were repointed from .planning/phases/ to .planning/milestones/v6.5-phases/ and re-fingerprinted; every covered file is byte-identical to its blob at the commit that wrote the previous digest (141e4812)."
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Push main, then let (or dispatch) the Cloud Run CI/CD workflow run. Read the test-scripts job's 'Verify psql and pg_dump are the expected major, and yq is on PATH' step and the 'Run DB-migration integration tests' step."
    expected: "The version step prints psql and pg_dump 16.x, then pg_require_client_majors prints nothing and the step goes green. The integration test reports 72 passed, 0 failed. The other test-scripts steps (ci-wiring 41, failsafe-binding, confirm-target 155, doc-links 7) stay green, and deploy is not blocked."
    why_human: "The workflow edits are not pushed yet, so no runner has executed the new step. Locally the step body was run under bash -e with the real 16 client (exit 0) and with an 18.1 PATH shim (exit 1, naming both binaries). The green path on a real ubuntu-latest runner with the apt postgresql-client-16 install has not been seen. workflow_dispatch runs the remote workflow file, so the push has to come first."
  - test: "Review the four judgment-tier prohibitions (145-01: dump left byte-identical; no bypass and no ambient override of PG_EXPECTED_MAJOR; no DB/proxy connection or prompt for a refused dump. 145-02: no '|| true', continue-on-error, print-only fallback or env skip on the CI step or preflight) against the evidence in the 'Prohibitions' section of this report, and accept or reject each."
    expected: "Each prohibition is confirmed held. The verifier's verdict is NOT authoritative for these (ADR-550 D4): it found every one held."
    why_human: "Judgment-tier prohibitions need explicit human resolution. There is no test-tier enforcement to mark them green, and the verifier must not pass them silently."
---

# Phase 145: Import Refusals & Client-Major Checks Verification Report

**Phase Goal:** A dump the target cannot load (written by a `pg_dump` newer than 16, or a pre-V18 export) is refused before the TRUNCATE can empty the database, and both CI and the local migration test go red on a `psql` or `pg_dump` that is not major 16, all of them reading one named expected major.
**Verified:** 2026-11-29T16:30:00Z
**Status:** human_needed (all automated checks pass; one live-CI observation and the judgment-tier prohibition sign-off remain)
**Re-verification:** No. This is the initial verification, run after the review fixes in 671c28c1.

## Goal Achievement

### Observable Truths

Roadmap success criteria (SC1–SC5) come first, then the plan must-haves they do not already restate.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / OPS-30: given a dump written by a `pg_dump` newer than 16, each of the three importers exits non-zero before the TRUNCATE, with a message naming the dump's version and 16, and the target's rows are unchanged | ✓ VERIFIED | `pg_refuse_unloadable_dump "${SQL_FILE}" \|\| exit 1` is at local:20, railway:22 and cloudsql:38, each before the first `psql`, `derive_target_db` and the proxy. Integration run (Docker up, really ran): 72/0, including 8 PASSes for the local and railway too-new refusals (refusal text `written by pg_dump 18.1, newer than the expected major 16`, no `Will TRUNCATE and reload`, state signature unchanged). confirm-target 155/0 covers the cloudsql too-new case. Red-check: with the call removed in a scratch copy, the integration run had 10 FAILs (including signature-changed) and confirm-target had 8 FAILs. |
| 2 | SC2 / OPS-31: a pre-V18 dump holding `COPY public.player_positions` is refused by all three before the TRUNCATE, pointing to the strip step, with the target unchanged; a major-16 dump without that block still imports as before | ✓ VERIFIED | The integration run includes 8 PASSes for the local and railway pre-V18 refusals (`Strip the block with the sed command in docs/DB-MIGRATION.md`, no listing, signature unchanged). The pre-existing round-trip, idempotency, decline and guard assertions all pass in the same 72/0 run. Red-check with only the grep disabled: 6 FAILs, signature-changed among them. confirm-target covers the cloudsql zero-row pre-V18 case. |
| 3 | SC3 / DOC-35: DB-MIGRATION.md's two Shared troubleshooting entries say the import refuses up front, not that the target is left empty | ✓ VERIFIED | docs/DB-MIGRATION.md:629-648. Both entries say "before any database contact and refuse it up front" and "the target is unchanged". The sed strip at line 646 is byte-identical to the pre-phase line 633 (base 1c80d6fd). |
| 4 | SC4 / TEST-29 + TEST-30: both workflows' test-scripts version step fails on a non-16 psql or pg_dump, and the integration preflight fails naming the found and expected major (and still fails when a binary is absent) | ✓ VERIFIED (live runner pending, see Human Verification) | The step bodies (cloudrun:103-109, railway:112-118) are identical (diff empty): `source scripts/lib/pg-major.sh; psql --version; pg_dump --version; pg_require_client_majors; yq --version`. There is no job-level `defaults`/`shell` and no `continue-on-error`, so the default `bash -e` applies. The verifier ran it under `bash -e` with an 18.1 shim: exit 1, `psql is major 18, expected major 16.` and `pg_dump is major 18, expected major 16.`; with the real 16.13 client: exit 0; with pg_dump alone at 18: exit 1. The preflight with the shim: exit 1, both lines printed, no container started. With psql/pg_dump absent: exit 1, "must be installed". |
| 5 | SC5: the expected major is written in one place, and the refusals, the CI step and the preflight all read it | ✓ VERIFIED | `grep -rn "PG_EXPECTED_MAJOR=" scripts .github` returns exactly one line: scripts/lib/pg-major.sh:33. All three importers, both workflows and the integration test source that file. With `PG_EXPECTED_MAJOR=18` in the environment, sourcing it still gives 16. |
| 6 | With SQL_INSTANCE_CONN set, cloudsql refuses a too-new dump before the proxy start, and the call sits after the SQL_INSTANCE_CONN check and before the `cloud-sql-proxy` line | ✓ VERIFIED | Source order: cloudsql:32 (`SQL_INSTANCE_CONN` check), then :38 (refusal), then :42 (`cloud-sql-proxy`). The confirm-target ordering assertion passes, and it went red when the call was removed. |
| 7 | A zero-byte dump, or one with no header in its first 20 lines, is refused, naming the missing header and 16 (D-07) | ✓ VERIFIED | confirm-target `zero-byte dump` assertions pass. Verifier probes: empty file rc=1; no header rc=1; header on line 21 rc=1 with the expected message. |
| 8 | The major is parsed numerically: 9.6.24, 15.8, `16.13 (Homebrew)` and a CRLF 16.4 pass; 17.2, `18.1 (Ubuntu …)` and 18beta1 are refused (D-08) | ✓ VERIFIED | Verifier probes: rc=0, 0, 0, 0 and rc=1, 1, 1, exactly as listed. |
| 9 | A pre-V18 dump whose COPY block has zero rows is still refused | ✓ VERIFIED | confirm-target `zero-row pre-V18 dump` assertions (4) pass. |
| 10 | The marker match is byte-wise, anchored, schema-qualified and followed by a space: commented, indented and `_archive` lines don't trigger it, while CRLF and non-UTF-8 dumps still do | ✓ VERIFIED | Verifier probes: commented 0, indented 0, `player_positions_archive` 0, plain 1, CRLF 1, non-UTF-8 bytes (under a UTF-8 locale) 1. A refused file's sha before and after the refusal is identical. |
| 11 | A lone railway or cloudsql copy without `lib/` still aborts naming confirm-target.sh, and local resolves its lib through SCRIPT_DIR (D-06) | ✓ VERIFIED | Railway:9-10 and cloudsql:9-10 source confirm-target.sh before pg-major.sh. Local:6-7 uses SCRIPT_DIR. The confirm-target D-12 lone-copy assertions pass. |
| 12 | With the real major-16 client the integration test passes end to end, 72/0 | ✓ VERIFIED | Verifier run: `Results: 72 passed, 0 failed`, self-count matches the README, exit 0, no `SKIPPED`. |
| 13 | The two workflows' step bodies are byte-identical; ci-wiring and failsafe-binding stay green; the Install PostgreSQL 16 client step and PG_IMAGE stay literal (D-02, D-03) | ✓ VERIFIED | The step-body diff is empty. ci-wiring 41/0. failsafe-binding 31/0, PASSED. `postgresql-client-16` and `/usr/lib/postgresql/16/bin` are in both workflows, and integration test:36 still reads `PG_IMAGE="postgres:16"`. |
| 14 | CLAUDE.md's Database and DB-migration-test bullets match the new behaviour; the Postgres 18 todo names PG_EXPECTED_MAJOR in scripts/lib/pg-major.sh; doc-links passes in a clean worktree | ✓ VERIFIED | `git diff 1c80d6fd HEAD -- CLAUDE.md` rewrites both bullets (pre-V18 refusal before any DB contact; preflight exits 1 before Docker, naming binary and majors). The todo gains item 7 (`PG_EXPECTED_MAJOR` in `scripts/lib/pg-major.sh`). doc-links in a throwaway worktree at HEAD 4052ab4b: 7/0, `DOC-LINKS PASSED`. The worktree was removed afterwards. |
| 15 | doc-links skips a cited path under a directory-only ignore rule even when the directory is absent, with one regression assertion (rule 2(b) defect fix) | ✓ VERIFIED | `cited_path_is_gitignored` also tries `${p%/}/`. The throwaway-repo assertion `an absent directory under a directory-only ignore rule counts as gitignored` passes. The clean-worktree run is green even though `backend/target` is absent there. |

**Score:** 15/15 truths verified (0 present but behavior-unverified). The "target unchanged" invariants (truths 1, 2) are behavior-dependent, and they are proven by the integration run plus two red-checks, not by the code being present.

### Prohibitions (judgment tier, verifier verdict is non-authoritative)

| Plan | Prohibition | Verifier verdict | Evidence |
|------|-------------|------------------|----------|
| 145-01 | MUST NOT modify or strip the dump; only point to the sed strip | held (flagged for human sign-off) | The function only reads the file (`read` loop, `grep -q`). A probed refused file's sha is unchanged. |
| 145-01 | MUST NOT ship a bypass env, flag or prompt; MUST NOT let an ambient PG_EXPECTED_MAJOR override | held (flagged) | pg-major.sh reads no env var. The unconditional assignment at :33 holds, and the ambient `PG_EXPECTED_MAJOR=18` probe sourced to 16. The importers have no flag that skips the call. |
| 145-01 | MUST NOT open a DB or proxy connection, or prompt, for a refused dump | held (flagged) | The call precedes every `psql`, `derive_target_db`, `cloud-sql-proxy` and `read -p` in all three scripts. The integration `no table listing or prompt was reached` assertions pass (4), and so do the cloudsql `never reaches proxy start` assertions (3). |
| 145-02 | MUST NOT let the CI step or preflight pass on a wrong-major client | held (flagged) | No `\|\| true`, `continue-on-error` or skip env on the step. The preflight is an `if ! pg_require_client_majors; then … exit 1`. Both shim red paths were observed. |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/lib/pg-major.sh` | PG_EXPECTED_MAJOR=16, pg_refuse_unloadable_dump, client-major functions | ✓ VERIFIED | 143 lines, substantive, sourced by 3 importers, 2 workflows and 2 test suites |
| `scripts/db-import-local.sh` | SCRIPT_DIR lib plus a refusal before the table listing | ✓ VERIFIED | :6-7, :20 |
| `scripts/db-import-railway.sh` | refusal before derive_target_db | ✓ VERIFIED | :22 before :27 |
| `scripts/db-import-cloudsql.sh` | refusal after SQL_INSTANCE_CONN, before the proxy | ✓ VERIFIED | :32, :38, :42 |
| `scripts/__tests__/db-migration.integration.test.sh` | 4 refusal runs plus the preflight major check | ✓ VERIFIED | `assert_refused_import` ×4 (16 assertions); `pg_require_client_majors` in Preflight 1 before Preflight 2 (Docker) |
| `scripts/__tests__/confirm-target.test.sh` | DB-free cloudsql refusals plus the ordering check | ✓ VERIFIED | `run_cloudsql_refusal` (too-new, zero-row pre-V18, zero-byte), IN-01 dash-path regression, ordering assertion at :953 |
| `.github/workflows/ci-cloudrun.yml` / `ci-railway.yml` | version step sources lib, runs pg_require_client_majors | ✓ VERIFIED | identical bodies |
| `docs/DB-MIGRATION.md` | refuse-up-front entries; lib named in Prerequisites | ✓ VERIFIED | :64-67, :629-648 |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| db-import-local.sh | lib/pg-major.sh | `source "${SCRIPT_DIR}/lib/pg-major.sh"`, then the call at :20 | ✓ WIRED |
| db-import-railway.sh | lib/pg-major.sh | source after confirm-target.sh, call before derive_target_db | ✓ WIRED |
| db-import-cloudsql.sh | lib/pg-major.sh | source after confirm-target.sh, call between the SQL_INSTANCE_CONN check and the proxy | ✓ WIRED |
| db-migration.integration.test.sh | lib/pg-major.sh | sourced after _helpers.sh; the fixture version and needle derive from PG_EXPECTED_MAJOR; Preflight 1 calls pg_require_client_majors | ✓ WIRED |
| ci-cloudrun.yml / ci-railway.yml | lib/pg-major.sh | `source scripts/lib/pg-major.sh` + `pg_require_client_majors` (the job has no working-directory default, so it runs from the repo root) | ✓ WIRED |
| ci-wiring.test.sh | both workflows | literal `psql --version` / `pg_dump --version` kept | ✓ WIRED (41/0) |

### Data-Flow Trace (Level 4)

Not applicable. No rendered dynamic data. The refusal messages carry only `BASH_REMATCH` digits parsed from the header plus `PG_EXPECTED_MAJOR`.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Integration suite, real client, Docker up | `bash scripts/__tests__/db-migration.integration.test.sh` | 72 passed, 0 failed, exit 0 | ✓ PASS |
| Integration red-check (both refusal calls removed, scratch copy) | same, in a scratch copy | 62 passed, 10 failed | ✓ PASS (tests have teeth) |
| Integration red-check (pre-V18 grep only disabled) | same | 66 passed, 6 failed, signature FAILs included | ✓ PASS |
| confirm-target | `bash scripts/__tests__/confirm-target.test.sh` | 155/0 | ✓ PASS |
| confirm-target red-check (cloudsql call removed) | scratch copy | 147/8 | ✓ PASS |
| ci-wiring / failsafe-binding / db-import-local / identity-scrub | each suite | 41/0, 31/0, 4/0, 45/0 | ✓ PASS |
| doc-links, clean worktree at HEAD | `git worktree add --detach …` | 7/0 | ✓ PASS |
| Preflight, 18.1 shim | `PATH=shim:$PATH bash …integration.test.sh` | exit 1, both binaries named, no container | ✓ PASS |
| Preflight, binaries absent | restricted PATH | exit 1, "must be installed" | ✓ PASS |
| CI step body, 18.1 shim, bash -e | extracted step body | exit 1, `psql is major 18, expected major 16.` + `pg_dump …` | ✓ PASS |
| CI step body, real 16 | same | exit 0 | ✓ PASS |
| Ambient override | `PG_EXPECTED_MAJOR=18 bash -c 'source …; echo $PG_EXPECTED_MAJOR'` | 16 | ✓ PASS |

All scratch fixtures, shims and red-check copies lived in the session scratchpad. The working tree was clean (`git status --porcelain` empty) after the runs, and no `futbold-dbmigr-test-pg` container was left behind.

### Probe Execution

Not applicable. The phase declares no `probe-*.sh` scripts. Its runnable checks are the test suites above, which the verifier ran itself.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| OPS-30 | 145-01 | Refuse a too-new dump before the TRUNCATE, naming both versions, target untouched | ✓ SATISFIED | Truths 1, 6, 7, 8 |
| OPS-31 | 145-01 | Refuse a pre-V18 dump before the TRUNCATE, pointing to the strip step | ✓ SATISFIED | Truths 2, 9, 10 |
| DOC-35 | 145-02 | DB-MIGRATION.md entries say the import refuses up front | ✓ SATISFIED | Truths 3, 14 |
| TEST-29 | 145-02 | test-scripts version step fails on non-16 psql/pg_dump | ✓ SATISFIED (live run pending) | Truths 4, 13 |
| TEST-30 | 145-02 | Integration preflight fails naming found and expected major | ✓ SATISFIED | Truths 4, 12 |

REQUIREMENTS.md maps exactly these five IDs to Phase 145, and all five are claimed by a plan, so there are no orphans. The one-place-major constraint (REQUIREMENTS.md:38-39) is covered by truth 5.

### Anti-Patterns Found

No TBD, FIXME, XXX, TODO, HACK or placeholder markers in any line this phase added (scanned the `git diff 1c80d6fd HEAD` additions of all 11 implementation files). The review findings WR-01 and IN-01..IN-03 are fixed in 671c28c1 (disposition file: open 0). The IN-01 `--` fix and its regression assertion are present at pg-major.sh:81 and confirm-target.test.sh:621-626.

ℹ️ Info: the exit-status assertions in the refusal tests stay green even when the refusal is removed, because an unrefused bad dump also exits non-zero. The SUMMARY notes this honestly. The message, no-prompt, signature and ordering assertions are what carry the proof, and the red-checks confirm they do.

### Human Verification Required

#### 1. Live CI run of the new version step

**Test:** Push main and let the Cloud Run CI/CD workflow run (or dispatch it after the push). Read the test-scripts job.
**Expected:** The version step prints psql and pg_dump 16.x and goes green. The integration test reports 72/0, and the rest of test-scripts stays green.
**Why human:** The workflow edits are not pushed. Only the local `bash -e` replay of the step body has been seen, not a real ubuntu-latest runner.

#### 2. Judgment-tier prohibition sign-off

**Test:** Review the four prohibitions in the table above against their evidence.
**Expected:** Accept each as held.
**Why human:** Judgment-tier prohibitions need explicit human resolution, and the verifier's verdict is advisory only.

### Gaps Summary

None. Every roadmap success criterion and plan must-have is backed by code the verifier read and tests it ran, including red-checks showing that the refusal assertions fail when the refusals are removed. The status is `human_needed` only for the unobserved live CI run (unpushed workflow edits) and the required human sign-off on judgment-tier prohibitions.

---

_Verified: 2026-11-29T16:30:00Z_
_Verifier: Claude (gsd-verifier)_
