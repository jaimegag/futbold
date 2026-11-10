---
phase: 77-db-import-guard-extraction
plan: 02
subsystem: infra
tags: [bash, sed, db-import, cloud-sql, railway, shared-library, refactor]

# Dependency graph
requires:
  - phase: 77-01
    provides: "scripts/__tests__/confirm-target.test.sh (51-assertion DB-free golden matrix) — the proof mechanism this plan's extraction is validated against"
provides:
  - "scripts/lib/confirm-target.sh — the single definition of the prod-import type-to-confirm guard (sanitize_db_url, derive_target_db, confirm_target_db), sourced by both importers"
  - "db-import-railway.sh reduced to sourced calls, observable behavior byte-identical, proven by the unmodified 67-assertion db-migration.integration.test.sh suite"
  - "db-import-cloudsql.sh reduced to sourced calls, plus the D-02 derived-display-target fix"
affects: [77-03, 77-04]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "scripts/lib/ — the repo's first shared bash library convention: sourced (never executed), no strict-mode declaration of its own, BASH_SOURCE-relative resolution from callers, fail-loudly on a missing source"

key-files:
  created:
    - scripts/lib/confirm-target.sh
  modified:
    - scripts/db-import-railway.sh
    - scripts/db-import-cloudsql.sh

key-decisions:
  - "Doc-comments describing the D-01 scope boundary and the D-02 change were paraphrased rather than quoting the importer-only strings verbatim (e.g. 'the all-caps destructive-action warning banner' instead of the literal '!!! DESTRUCTIVE WARNING !!!' text) — the plan's own acceptance-criteria greps assert those literal strings appear zero times in the library and zero times outside the Target DB line in the importer, and a doc-comment quoting them for explanatory purposes would trip that automated gate. Meaning preserved, literal match avoided."

requirements-completed: [OPS-10, OPS-11]

# Metrics
duration: ~20min
completed: 2026-08-02
---

# Phase 77 Plan 02: DB Import Guard Extraction Summary

**Extracted the duplicated type-to-confirm guard into `scripts/lib/confirm-target.sh` (three functions: two pure derivations + one interactive prompt/compare/abort), pointed both importers at it via BASH_SOURCE-relative sourcing, and proved the extraction behavior-identical — Railway byte-for-byte via the unmodified 67-assertion integration suite, Cloud SQL with exactly one sanctioned display-line fix (D-02).**

## Performance

- **Duration:** ~20 min
- **Completed:** 2026-08-02
- **Tasks:** 3 (all `type="auto"`, no checkpoints)
- **Files created:** 1 (`scripts/lib/confirm-target.sh`, 64 lines)
- **Files modified:** 2 (`scripts/db-import-railway.sh`, `scripts/db-import-cloudsql.sh`)

## Accomplishments

- Closed OPS-10: `scripts/lib/confirm-target.sh` is now the single definition of the prod-import type-to-confirm guard, exposing `sanitize_db_url`, `derive_target_db` (both pure, no I/O) and `confirm_target_db` (interactive — derives, prompts, compares, aborts with `exit 1` from inside the lib per D-11, no bypass lever).
- Closed OPS-11: `db-import-railway.sh`'s observable behavior is proven byte-identical — every printed string (`!!! DESTRUCTIVE WARNING !!!`, `LIVE PROD Railway`, `Continue? [y/N]: `, `Aborted.`, `Target DB: `, the confirm prompt, the abort message, the closing `Import complete` line) survives unchanged, and `bash scripts/__tests__/db-migration.integration.test.sh` reports **67 assertions, 0 failures** — a real Docker run, not the SKIPPED banner (confirmed: Docker was running; no SKIPPED text appeared in the output).
- `db-import-cloudsql.sh` lands the single sanctioned D-02 change: its `Target DB:` line now prints a derived, userinfo-stripped value (`sanitize_db_url "${CLOUDSQL_DATABASE_URL}"`) instead of the previous hardcoded `${SQL_DATABASE} @ 127.0.0.1`, which could disagree with the database actually being truncated.
- The `cloud-sql-proxy` lifecycle (`PROXY_PID`, `trap` reap, `sleep 3`, `kill -0` liveness check) is untouched — `git diff -U0` shows no hunk touching those lines, and the proxy start (line 22) still precedes the `DESTRUCTIVE WARNING` banner (line 51), per D-05.
- `confirm_target_db` is called as a bare statement in both importers — `grep -c '$(confirm_target_db'` is 0 in both files — closing the T-77-04 fail-open hazard the plan's threat model flagged as its highest-severity item.
- Verified the missing-library fail-loudly path empirically: copying `db-import-railway.sh` alone into a `mktemp -d` and running it aborts with `No such file or directory` at the `source` line, before any `psql` call.

## Task Commits

Each task was committed atomically:

1. **Task 1: Create scripts/lib/confirm-target.sh — the single definition of the guard** - `7a1ed18` (feat)
2. **Task 2: Point db-import-railway.sh at the library with byte-identical observable behavior** - `72231d0` (refactor)
3. **Task 3: Point db-import-cloudsql.sh at the library and land the D-02 derived display line** - `a749ca3` (refactor)

## Files Created/Modified

- `scripts/lib/confirm-target.sh` - New. 64 lines. `sanitize_db_url`, `derive_target_db` (pure), `confirm_target_db` (interactive, exits 1 on mismatch from inside the lib, no bypass env var). No `set -euo pipefail` declaration (sourced, not executed — mirrors `_helpers.sh`'s convention). Not executable.
- `scripts/db-import-railway.sh` - Modified. Added the D-12 `SCRIPT_DIR`/`source` block; `DISPLAY_TARGET` and `TARGET_DB`/`confirm_target_db` now call the library. Net -6 lines. Every operator-visible string unchanged.
- `scripts/db-import-cloudsql.sh` - Modified. Same sourcing block; `TARGET_DB`/`confirm_target_db` now call the library; `Target DB:` line now prints `${DISPLAY_TARGET}` (derived) instead of the previous hardcoded value — the single sanctioned D-02 change. Proxy lifecycle (lines 20-34) untouched.

## Decisions Made

- The plan's Task 1/Task 3 action text explicitly instructs writing doc-comments that name the importer-only strings the library does NOT own (e.g. quoting `!!! DESTRUCTIVE WARNING !!!`, `LIVE PROD`, `Continue? [y/N]`, `Target DB:`, and the old hardcoded `${SQL_DATABASE} @ 127.0.0.1` line) — but the same task's acceptance criteria assert `grep -Ec` for those exact literals equals 0 in the library, and `grep -cF '@ 127.0.0.1'` equals 0 in the cloudsql importer. Quoting them verbatim in an explanatory comment would trip the automated gate that exists specifically to catch a real duplicate. Resolved by paraphrasing the doc-comments (e.g. "the all-caps destructive-action warning banner", "the previous hardcoded display line") — same meaning, no literal match. This is a Rule 1 fix to the plan's internal contradiction, not a scope or behavior change; the moved code itself (the actual seds and strings that the suites assert on) is byte-identical to the plan's literal spec.
- Followed D-08's sequencing rule literally: `scripts/__tests__/confirm-target.test.sh` (wave 1) was not touched in this plan — it still mirrors the seds locally rather than sourcing the new library. Its `[PROV]` provenance block already tolerates both pre- and post-extraction states, so it continued passing 51/0 unmodified throughout all three tasks. Re-pointing it at the library is explicitly plan 77-03's job.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug in plan's own text] Doc-comments quoting forbidden literal strings**
- **Found during:** Task 1 (writing the library header) and Task 3 (writing the D-02 comment)
- **Issue:** The plan's action text asked for doc-comments naming the importer-only strings by quoting them verbatim (D-01 scope boundary comment; the D-02 comment referencing the old hardcoded `Target DB:` line). The plan's own acceptance criteria for the same tasks assert those literals appear zero times via `grep -Ec`/`grep -cF`. Writing the comments as literally specified would have failed the plan's own automated verification.
- **Fix:** Paraphrased both comments to preserve their explanatory meaning without the literal matched substrings (e.g. "the all-caps destructive-action warning banner" instead of `!!! DESTRUCTIVE WARNING !!!`; "the previous hardcoded display line" instead of quoting `${SQL_DATABASE} @ 127.0.0.1`).
- **Files modified:** `scripts/lib/confirm-target.sh`, `scripts/db-import-cloudsql.sh`
- **Verification:** Re-ran every listed `grep -Ec`/`grep -cF` acceptance check after the edit; all now report the required counts (0 for the forbidden literals, 1 for the required functional strings).
- **Committed in:** `7a1ed18` (Task 1), `a749ca3` (Task 3)

---

**Total deviations:** 1 auto-fixed (Rule 1 — a self-contradiction inside the plan's own task text; resolved by rewording documentation, zero effect on the moved code's actual behavior or the byte-identical seds/strings the test suites assert on).
**Impact on plan:** None on scope or the code being extracted. Only prose inside comments changed from the plan's literal suggested wording.

## Issues Encountered

None beyond the doc-comment wording conflict documented above.

## User Setup Required

None — no external service configuration required. The manual Cloud SQL verification (D-13/D-14/OPS-12) is scoped to a later plan (77-04 per the phase's canonical refs / STATE.md roadmap shape), not this one.

## Verification Evidence

- `bash scripts/__tests__/confirm-target.test.sh` — **51 passed, 0 failed** (unmodified file, wave-1 golden matrix, tolerant `[PROV]` block).
- `bash scripts/__tests__/db-migration.integration.test.sh` — **67 passed, 0 failed**. Docker was confirmed running (`docker info` succeeded) before the run; the output contained no SKIPPED banner, so this is a genuine end-to-end pass, not a vacuous exit 0.
- `git diff --quiet scripts/__tests__/db-migration.integration.test.sh` — exits 0 (unmodified, OPS-11 requirement).
- `git diff --quiet scripts/__tests__/confirm-target.test.sh` — exits 0 (untouched, wave-2 boundary honored — re-pointing is 77-03's job).
- `grep -c '$(confirm_target_db' scripts/db-import-railway.sh scripts/db-import-cloudsql.sh` — 0 in both files (T-77-04 fail-open hazard closed).
- `git diff --stat` for both importers plus the new library (vs. the pre-plan commit `3111b9a`):
  ```
   scripts/db-import-cloudsql.sh | 27 +++++++++---------
   scripts/db-import-railway.sh  | 26 +++++++-----------
   scripts/lib/confirm-target.sh | 64 +++++++++++++++++++++++++++++++++++++++++++
   3 files changed, 87 insertions(+), 30 deletions(-)
  ```
- Fail-loudly check: copying `db-import-railway.sh` alone into a `mktemp -d` and running it exits non-zero citing `.../lib/confirm-target.sh: No such file or directory`, before any `psql` call.
- `git diff -U0 scripts/db-import-cloudsql.sh` shows no hunk touching the `PROXY_PID`/`trap`/`sleep 3`/`kill -0` lines; `cloud-sql-proxy "${SQL_INSTANCE_CONN}"` (line 22) still precedes `DESTRUCTIVE WARNING` (line 51) — D-05 holds.

## Next Phase Readiness

- `scripts/lib/confirm-target.sh` exists with exactly three functions, byte-identical seds/strings, no strict-mode declaration, no bypass lever, and a documented caller contract — ready for plan 77-03 to re-point `scripts/__tests__/confirm-target.test.sh`'s mirror-based assertions at it directly.
- Both importers source the library via the D-12 `BASH_SOURCE` pattern; neither retains a copy of either derivation sed or the typed-name comparison — `scripts/__tests__/confirm-target.test.sh`'s `[PROV]` block will find the seds in the library now, tightening naturally when 77-03 sharpens it to the D-09 structural pair.
- `db-import-railway.sh` observable behavior is unchanged (proven by the unmodified 67/0 suite); `db-import-cloudsql.sh` prints a correct derived `Target DB:` line and its proxy lifecycle is unmoved.
- Nothing blocks 77-03 (test re-pointing) or 77-04 (docs/manual verification, per STATE.md's roadmap shape).

---
*Phase: 77-db-import-guard-extraction*
*Completed: 2026-08-02*

## Self-Check: PASSED

- FOUND: scripts/lib/confirm-target.sh
- FOUND: .planning/phases/77-db-import-guard-extraction/77-02-SUMMARY.md
- FOUND commit: 7a1ed18
- FOUND commit: 72231d0
- FOUND commit: a749ca3
- FOUND commit: b5ccbb4
