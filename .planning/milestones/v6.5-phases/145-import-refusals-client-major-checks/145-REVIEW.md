---
phase: 145-import-refusals-client-major-checks
reviewed: 2026-11-29T00:00:00Z
depth: standard
files_reviewed: 12
files_reviewed_list:
  - scripts/lib/pg-major.sh
  - scripts/db-import-local.sh
  - scripts/db-import-railway.sh
  - scripts/db-import-cloudsql.sh
  - scripts/__tests__/db-migration.integration.test.sh
  - scripts/__tests__/confirm-target.test.sh
  - scripts/__tests__/doc-links.test.sh
  - scripts/__tests__/README.md
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml
  - docs/DB-MIGRATION.md
  - CLAUDE.md
findings:
  critical: 0
  warning: 1
  info: 3
  total: 4
  necessity: 0
status: issues_found
---

# Phase 145: Code Review Report

**Reviewed:** 2026-11-29
**Depth:** standard
**Files Reviewed:** 12
**Status:** issues_found

## Summary

I reviewed the phase diff (`git diff 1c80d6fd HEAD`) for the 12 listed files. For CLAUDE.md and the two workflows I reviewed only the changed hunks.

The core behaviour is correct. `pg_refuse_unloadable_dump` runs in all three importers after input validation. It runs before `derive_target_db`, the proxy start, the table listing and both prompts, so the operator never types a confirmation for an import that is then refused (D-04). The header parse, the major comparison (it refuses only a newer major, D-08), the header-less refusal (D-07) and the anchored `LC_ALL=C` marker search (D-09) all behave as documented.

I probed these edge cases in a scratch shell, and each gave the intended result:
- a header on line 1 with no trailing newline
- a header with leading zeros (`016.1` passes, `0017.1` is refused)
- an indented header
- a header past line 20
- an unreadable file

The client-major helpers use exact equality, report both binaries, and are correct under `bash -e` and inside `if`. Both workflow step bodies are identical, keep the `psql --version` and `pg_dump --version` literals that ci-wiring asserts, and run from the repo root (the `test-scripts` job has no `defaults.run.working-directory`).

The doc-links slash-form skip adds no false skips here. Every directory-only rule in `.gitignore` is anchored, and comparing the skip set over the current candidates with and without the slash form gave no difference.

I re-ran the DB-free suites locally:

| Suite | Result | Self-count |
|---|---|---|
| `confirm-target.test.sh` | 154/0 | OK |
| `doc-links.test.sh` | 7/0 | OK |
| `ci-wiring.test.sh` | 41/0 | OK |
| `db-import-local.test.sh` | 4/0 | OK |

There are no blockers. One warning: line-number citations went stale. One of them, confirm-target.test.sh:392, was broken by this phase's own line shift and was missed by plan 145-01's repoint pass. Its fix is a cheap prose correction under rule 2(b). The three info items are a missing `--` on an operator-supplied path given to grep, a misleading diagnosis in the header-less refusal message, and one merged over-long comment line.

Necessity: I assessed it per `necessity-review.md` and found nothing. Every new guard reads operator-supplied files or the output of a local binary, which is a trust boundary, so it falls outside the necessity taxonomy.

## Warnings

### WR-01: Stale line-number citations in files this phase edited (one caused by this phase)

**File:** `scripts/__tests__/confirm-target.test.sh:392`, `scripts/__tests__/confirm-target.test.sh:381`, `scripts/db-import-cloudsql.sh:18`, `docs/DB-MIGRATION.md:223-227`

**Issue:** Each of these cites a specific line in another file, and each now points at the wrong lines:

- **confirm-target.test.sh:392 (caused by this phase).** It prints `mirroring db-import-railway.sh:38-50`. Before the phase, lines 38-50 of the railway importer held the `[y/N]` prompt (40) through `confirm_target_db` (48). This phase added 8 lines above them, so the prompt is now line 48 and `confirm_target_db` is line 56. The cited range now covers the table listing and banner and misses the call it claims to mirror. Plan 145-01 says it repointed the stale line citations in this file's comments but missed this one, which is in an `echo` rather than a comment.
- **db-import-cloudsql.sh:18 (stale before this phase, in a file it edited).** It says `mirrors db-import-railway.sh:52's use of TARGET_DB`. `TARGET_DB` is assigned at railway:27 and used at railway:72. Line 52 is the `[y/N]` branch.
- **DB-MIGRATION.md:223-224 (stale before this phase, in a file it edited).** It says, in the present tense, "In both `scripts/db-import-railway.sh:23` and `scripts/db-import-cloudsql.sh:53`, this validation now runs before the first `psql` call". The `derive_target_db` lines were 19 and 49 before this phase and are 27 and 59 now. Line 227's `pre-OPS-18` numbers describe history and can stay.
- **confirm-target.test.sh:381 (stale before this phase).** It cites "the identical hazard documented at db-migration.integration.test.sh:347-350". That note (`Run it in a subshell so only the subshell exits`) was at 327-329 before this phase and is at 337-339 now.

Under CLAUDE.md rule 2(b), a known-wrong sentence is never left in place, and these are cheap prose fixes.

**Fix:** Replace each line number with a stable anchor, as plan 145-01 did elsewhere in this file, so the next edit does not break them again:
```bash
# confirm-target.test.sh:392
echo "=== typed-name comparison, mirroring db-import-railway.sh's [y/N] prompt and confirm_target_db call (Task 2 Part B) ==="
# confirm-target.test.sh:381
# the identical hazard documented above the guard-reject case in db-migration.integration.test.sh
# ("Run it in a subshell so only the subshell exits"); without the
# db-import-cloudsql.sh:18
# target was futbold_import_test; mirrors db-import-railway.sh's use of TARGET_DB in its final "Import complete" line.
```
In DB-MIGRATION.md, write "at the `TARGET_DB="$(derive_target_db ...)"` line in both `scripts/db-import-railway.sh` and `scripts/db-import-cloudsql.sh`" instead of `:23` and `:53`.

## Info

### IN-01: Operator-supplied dump path reaches `grep` without `--`

**File:** `scripts/lib/pg-major.sh:77`

**Issue:** `LC_ALL=C grep -qE '^COPY public\.player_positions ' "${file}"` passes the operator's path where grep can read it as options. A dump path that starts with `-` (for example `-old.sql`, run from its own directory) is parsed as option flags. Usually that is an invalid option, so grep returns 2 and the function refuses with "could not search it", which fails loud but gives the wrong reason. A name that is a valid option set, such as `-r`, turns the call into a recursive search of the current directory, which can produce a false result in either direction. Export file names (`railway-export-YYYYMMDD.sql`) never start with a dash, so this is unlikely in practice. The fix is one token.

**Fix:**
```bash
LC_ALL=C grep -qE -e '^COPY public\.player_positions ' -- "${file}" || rc=$?
```

### IN-02: Header-less refusal message misdiagnoses the cause

**File:** `scripts/lib/pg-major.sh:63`

**Issue:** The message ends "so this file is hand-built or truncated". A truncated dump loses its tail, not its header, so it passes this check. The export scripts also write to `.tmp` and `mv` only on success. The files that actually reach this branch are:
- an empty file
- a custom-format or compressed dump (`PGDMP` or gzip bytes)
- an unreadable file: I probed this, and bash prints `Permission denied` and then this same message
- a hand-built SQL file

So the message points the operator at the wrong cause.

**Fix:** Reword it, for example: `... so it is empty, unreadable, hand-built, or not a plain-format pg_dump export; nothing was imported.`

### IN-03: Merged comment line left over-long

**File:** `scripts/__tests__/confirm-target.test.sh:556`

**Issue:** When the line-number citations were removed, two comment lines were joined into one line of about 150 characters (`# them ever reach the proxy start or the DESTRUCTIVE WARNING banner, which would mean a live network call or a truncation prompt was one step away.`). Every other comment in the file wraps at about 100 characters. The 145-02 SUMMARY notes the same issue in the README's `perl` bullet.

**Fix:** Re-wrap both at about 100 characters.

---

_Reviewed: 2026-11-29_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
