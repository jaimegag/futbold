---
phase: 145-import-refusals-client-major-checks
plan: 01
subsystem: infra
tags: [bash, postgres, pg_dump, db-import, scripts, testing]
status: complete

requires:
  - phase: 144-qr-code-player-links
    provides: none used here (script-only plan, no code dependency)
provides:
  - "scripts/lib/pg-major.sh: PG_EXPECTED_MAJOR=16 (the one written expected major) and pg_refuse_unloadable_dump"
  - "db-import-local.sh, db-import-railway.sh, db-import-cloudsql.sh refuse a too-new or pre-V18 dump before any database or proxy contact (OPS-30, OPS-31)"
  - "integration refusal runs (local and railway) with target state signature compared, and DB-free cloudsql refusals with ordering check"
affects: [145-02 (adds the client-major checks to the same library), docs/DB-MIGRATION.md rewrite (DOC-35)]

actuals:
  tokens: 4060
  tasks: 3
  commits: 4
plan_head_before: 1c80d6fd055b273e68b623882c04621039950673
plan_head_after: cb742ed6f0ae9f8c480a2ba1d899db14ca53b1d6

tech-stack:
  added: []
  patterns:
    - "sourced strict-mode-free lib in scripts/lib/ (second one, after confirm-target.sh)"
    - "file-only refusal placed before any database or proxy contact, no bypass lever"

key-files:
  created:
    - scripts/lib/pg-major.sh
  modified:
    - scripts/db-import-local.sh
    - scripts/db-import-railway.sh
    - scripts/db-import-cloudsql.sh
    - scripts/__tests__/db-migration.integration.test.sh
    - scripts/__tests__/confirm-target.test.sh
    - scripts/__tests__/README.md

key-decisions:
  - "PG_EXPECTED_MAJOR=16 is assigned once, unconditionally at file scope in scripts/lib/pg-major.sh (not exported, not readonly), so an ambient value cannot override it"
  - "Refusal messages echo only the digits captured from the version header, never the raw header line"
  - "The pre-V18 fixture block is inserted before the first COPY public. line, so a regressed (unrefused) import fails right after the TRUNCATE and the unchanged-signature assertion can actually fail"
  - "pg-major.sh is sourced after confirm-target.sh in railway and cloudsql, so the lone-copy abort still names confirm-target.sh"

patterns-established:
  - "Refusal-test shape: assert_refused_import = non-zero exit + message needle + no 'Will TRUNCATE and reload' + unchanged state signature, stdin pre-answered yes so an unrefused import would really run"

requirements-completed: [OPS-30, OPS-31]

coverage:
  - id: D1
    description: "A too-new pg_dump header makes all three importers refuse before any database or proxy contact, naming the dump version and the expected major"
    requirement: "OPS-30"
    verification:
      - kind: integration
        ref: "bash scripts/__tests__/db-migration.integration.test.sh (local and railway too-new cases, state signature unchanged)"
        status: pass
      - kind: unit
        ref: "bash scripts/__tests__/confirm-target.test.sh (cloudsql too-new dump case and ordering check)"
        status: pass
    human_judgment: false
  - id: D2
    description: "A pre-V18 dump holding a COPY public.player_positions line, even with zero rows, is refused with a pointer to the documented sed strip; the file is never modified"
    requirement: "OPS-31"
    verification:
      - kind: integration
        ref: "bash scripts/__tests__/db-migration.integration.test.sh (local and railway pre-V18 cases, state signature unchanged)"
        status: pass
      - kind: unit
        ref: "bash scripts/__tests__/confirm-target.test.sh (cloudsql zero-row pre-V18 case)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Header-less and zero-byte dumps are refused (fail loud, D-07); encoding edges (CRLF, non-UTF-8 bytes, 9.6/15/16.13 pass, 17/18/18beta1 refused) resolved by a one-time matrix"
    requirement: "OPS-30"
    verification:
      - kind: unit
        ref: "bash scripts/__tests__/confirm-target.test.sh (zero-byte case); one-time edge matrix, output below"
        status: pass
    human_judgment: false

duration: 45 min
completed: 2026-11-29
---

# Phase 145 Plan 01: Import Refusals Summary

**`db-import-local.sh`, `db-import-railway.sh` and `db-import-cloudsql.sh` now refuse a dump from a pg_dump newer than major 16, a header-less dump, and a pre-V18 export holding a `COPY public.player_positions` block, all before any database or proxy contact, using one library that is the only place the expected major is written.**

## Accomplishments

- `scripts/lib/pg-major.sh` (mode 644, sourced, bash 3.2 compatible, no strict mode of its own) holds `PG_EXPECTED_MAJOR=16` and `pg_refuse_unloadable_dump <file>`. The function reads the first 20 lines for the `-- Dumped by pg_dump version` header (numeric major comparison, only a NEWER major refuses), then does one byte-wise (`LC_ALL=C`) anchored search for `^COPY public\.player_positions `. It prints one line, returns 1, never exits, never modifies the file and reads no environment variable.
- All three importers call `pg_refuse_unloadable_dump "${SQL_FILE}" || exit 1`: local after the file check and before the table listing; railway before `derive_target_db` and the DESTRUCTIVE WARNING; cloudsql after the `SQL_INSTANCE_CONN` check and before the `cloud-sql-proxy` start. The operator never types a confirmation for a refused import.
- `db-migration.integration.test.sh` goes 56 to 72 assertions: four `assert_refused_import` runs (local and railway, too-new and pre-V18) against the real `postgres:16`, each with stdin pre-answered yes, asserting non-zero exit, the message, no `Will TRUNCATE and reload` line, and an unchanged target state signature. Fixtures are derived from the real export at test time with awk, never committed.
- `confirm-target.test.sh` goes 143 to 154 assertions: three DB-free cloudsql refusals (too-new, zero-row pre-V18, zero-byte) with `SQL_INSTANCE_CONN` set to a deliberately malformed value, and one check that the refusal call precedes the `cloud-sql-proxy "` line.
- README figures updated (72 and 154); stale line-number citations in `confirm-target.test.sh` comments repointed to the sections they meant, and the `db-import-cloudsql.sh` D-10/T-79-14 comment corrected (it said the `SQL_INSTANCE_CONN` check is the last check before the proxy; it is now the last input check).

## Task Commits

1. **Task 1 (tracer): library + local importer + integration refusals** - `4548e014`
2. **Task 2: railway importer + integration refusals** - `190f0400`
3. **Task 3: cloudsql importer + DB-free refusals and ordering check** - `67ed8bfe`
4. **Red-check fix: a deleted cloudsql call reads as a counted FAIL** - `cb742ed6`

Tracer gate: `<verify>` was automated-only, so it was re-run end to end (integration suite 64 passed, 0 failed, self-count OK) before expanding.

## Verification Results

| Check | Result |
|-------|--------|
| `db-migration.integration.test.sh` (Docker up, `docker info` exit 0, psql/pg_dump 16.13) | Results: 72 passed, 0 failed; self-count OK 72 == README (not skipped) |
| `confirm-target.test.sh` | Results: 154 passed, 0 failed; self-count OK |
| `db-import-local.test.sh` | 4 passed, 0 failed |
| `ci-wiring.test.sh` | 41 passed, 0 failed |
| `identity-scrub.test.sh` | 45 passed, 0 failed |
| `doc-links.test.sh` | 6 passed, 0 failed |
| `failsafe-binding.test.sh` | 31 passed, 0 failed, FAILSAFE-BINDING PASSED |
| `PG_EXPECTED_MAJOR=` assignments under `scripts/` and `.github/` | 1 |
| ORDER_OK awk gates | local, railway, cloudsql all ORDER_OK |
| Library is not executable; no `set -` and no `${VAR:-` outside comments | confirmed (0 and 0) |
| Stale-comment gates (`Keep this the last check before the proxy starts`, `lines 10-13\|line 17\|line 41`) | both 0 |

No frontend or backend change, so neither the frontend gate nor `mvn -B verify` applies.

## Red-check (D-12)

Each new case was run against a neutralized library or script before being trusted green. After each run the file was restored with `git checkout -- <file>` and the tree was clean under `scripts/` (`git status --porcelain scripts` printed nothing; the repo-wide status still shows the `.planning/STATE.md` modification that existed before this plan started). A neutralized file was never committed.

**Run a, too-new comparison made to never fire (`-gt 99`), integration suite, 66 passed / 6 failed:**
- `[OPS-30] db-import-local.sh refuses a too-new dump: output carries the refusal`
- `[OPS-30] db-import-local.sh refuses a too-new dump: no table listing or prompt was reached`
- `[OPS-30] db-import-local.sh refuses a too-new dump: target state signature unchanged`
- `[OPS-30] db-import-railway.sh refuses a too-new dump: output carries the refusal`
- `[OPS-30] db-import-railway.sh refuses a too-new dump: no table listing or prompt was reached`
- `[OPS-30] db-import-railway.sh refuses a too-new dump: target state signature unchanged`

The pre-V18 cases stayed green in this run, as expected. (Task 1's own run, before the railway cases existed, showed the same three local labels failing: 61 passed / 3 failed.)

**Run b, marker search pointed at a table name that cannot exist, integration suite, 66 passed / 6 failed:**
- `[OPS-31] db-import-local.sh refuses a pre-V18 dump: output carries the refusal`, `...no table listing or prompt was reached`, `...target state signature unchanged`
- the same three labels for `db-import-railway.sh`

(Task 1's own run: the three local labels, 61 passed / 3 failed.)

**Run c, cloudsql call commented out, `confirm-target.test.sh`, 146 passed / 8 failed:**
- `too-new dump: names the dump version and the expected major`, `too-new dump: never reaches proxy start`
- `zero-row pre-V18 dump: names the player_positions block`, `...points to the sed strip in the docs`, `...never reaches proxy start`
- `zero-byte dump: names the missing header and the expected major`, `zero-byte dump: never reaches proxy start`
- `db-import-cloudsql.sh: dump refusal call precedes the cloud-sql-proxy start`

Honest notes: the exit-status assertions stay green under every neutralization (an unrefused bad dump also exits non-zero: from `psql -f` for local and railway, and from the proxy-failure path, exit 1, for cloudsql), so they are not what proves the refusal; the message, no-prompt, signature and ordering assertions are. The first run of run c aborted the suite under `set -e` at the ordering assertion (`first_line` returns non-zero on no match) instead of reporting a labelled FAIL: that is the defect fixed in `cb742ed6` (see Deviations), after which run c was repeated and gave the result above. The signature assertion fails in the integration runs because the fixtures insert the bad block or SET before the first COPY, so an unrefused import dies right after the TRUNCATE and leaves the target empty.

## Edge matrix (one-time, not committed)

Lib-level probe over temporary files, run under `/bin/bash` 3.2.57 and the PATH bash (also 3.2.57): all cases matched, `EDGE-MATRIX-OK`. Cases: pass for `16.13 (Homebrew)`, `15.8`, `9.6.24`, CRLF-terminated `16.4`, a dump with a commented, an indented and a `player_positions_archive` COPY lookalike, and a dump with non-UTF-8 bytes and no marker; refuse for `17.2`, `18.1 (Ubuntu 18.1-1.pgdg24.04+1)`, `18beta1`, a zero-byte file, a file with no header, a 16.4 dump with a `COPY public.player_positions` block (LF and CRLF, with and without rows), and a non-UTF-8 dump that does hold the marker. A second probe confirmed the function behaves correctly both bare under `set -euo pipefail` (returns 0 for a clean dump) and in a `|| ...` context (returns 1 and prints the message).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Ordering assertion aborted the suite instead of reporting a FAIL**
- **Found during:** Task 3 red-check
- **Issue:** `first_line` (grep under `set -e` and `pipefail`) exits non-zero when the call is missing, so the new ordering assertion aborted `confirm-target.test.sh` without a Results line or a labelled FAIL.
- **Fix:** `|| true` on the two `first_line` captures in the new ordering assertion; the existing derive/psql loop was left as it was.
- **Files modified:** `scripts/__tests__/confirm-target.test.sh`
- **Commit:** `cb742ed6`

**Total deviations:** 1 auto-fixed (1 bug in a new test). **Impact:** none on scope or counts (154 stays 154).

Other notes, not deviations: TEST-29 and TEST-30 (the CI step and test preflight client-major checks, and their PATH-shim proof) belong to plan 145-02 and were not touched here. DOC-35 (docs) is also 145-02.

## Authentication Gates

None.

## Known Stubs

None.

## Threat Flags

None. The plan's register (T-145-01 to T-145-07) is mitigated as planned: refusal before any database contact (T-145-01/02/07), header-less refused (T-145-03), unconditional file-scope assignment with no defaulted env read (T-145-04), digits-only messages (T-145-05). T-145-06 (a COPY data row starting with the marker) stays accepted.

## Next Phase Readiness

Plan 145-02 can add the three client-major functions to `scripts/lib/pg-major.sh` and wire the CI `test-scripts` step and the test preflight; it should rewrite the two Shared troubleshooting entries in `docs/DB-MIGRATION.md` (the refusals now cite their `sed` strip command, so the strip text must stay).

## Self-Check: PASSED

- `scripts/lib/pg-major.sh` exists; `scripts/db-import-local.sh`, `db-import-railway.sh`, `db-import-cloudsql.sh` and both test files carry the changes.
- Commits `4548e014`, `190f0400`, `67ed8bfe`, `cb742ed6` are ancestors of HEAD (`git rev-list --count` from the ledger base reads 4).
- All task acceptance criteria and plan-level verification commands re-run green (table above).
