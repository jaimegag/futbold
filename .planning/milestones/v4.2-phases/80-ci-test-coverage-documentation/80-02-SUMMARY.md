---
phase: 80-ci-test-coverage-documentation
plan: 02
subsystem: testing
tags: [bash, ci, github-actions, documentation, gsd-test-suite]

# Dependency graph
requires:
  - phase: 80-01
    provides: "ci-wiring.test.sh's on-disk enumeration (SUITES_ON_DISK) — the D-11 README-coverage block reuses it directly"
provides:
  - "csv-cleanup.test.sh and db-import-local.test.sh source scripts/__tests__/_helpers.sh with zero local assert helpers, proven byte-identical (normalized for pre-existing mktemp nondeterminism) to a pre-retrofit capture"
  - "scripts/__tests__/README.md — canonical per-suite doc for all 8 *.test.sh suites, per-filename D-11 guard in ci-wiring.test.sh"
  - "docs/DB-MIGRATION.md § Test Coverage points at the README instead of duplicating it; corrected two stale assertion-count figures"
  - "REQUIREMENTS.md / ROADMAP.md § Phase 80 text amended to the true 5-orphan / 8-suite inventory, count-free where wave 3 could invalidate a number"
affects: [80-03]

# Actuals (#2632)
actuals:
  tokens: 6750
  tasks: 3
  commits: 4

tech-stack:
  added: []
  patterns:
    - "Golden-capture proof must normalize inherent subprocess nondeterminism (mktemp tmpdir names embedded in a subject script's own stdout) before a byte-identical diff is meaningful — confirmed via self-diff of the unmodified script run twice"
    - "D-11 README-coverage assertion reuses the D-07(1) on-disk enumeration variable rather than re-walking the directory, inheriting its non-vacuity guard"
    - "Per-suite README subsections (### <filename>, unnumbered, no total) so a later wave's suite lands as a pure append"

key-files:
  created:
    - scripts/__tests__/README.md
  modified:
    - scripts/__tests__/csv-cleanup.test.sh
    - scripts/__tests__/db-import-local.test.sh
    - scripts/__tests__/_helpers.sh
    - scripts/__tests__/ci-wiring.test.sh
    - docs/DB-MIGRATION.md
    - .planning/REQUIREMENTS.md
    - .planning/ROADMAP.md

key-decisions:
  - "D-09 applied literally: all seven local helper bodies (5 in csv-cleanup.test.sh, 2 in db-import-local.test.sh) verified character-identical to _helpers.sh before deletion — the escalation path was checked, not triggered"
  - "Golden-capture byte-identity check normalized for mktemp-generated tmpdir paths embedded in csv-cleanup.sh's own stdout — this nondeterminism is pre-existing and unrelated to the retrofit, confirmed by diffing two consecutive runs of the unmodified script before making any edit"
  - "D-11: ci-wiring.test.sh's README-coverage block reuses SUITES_ON_DISK (already computed for D-07(1)) rather than re-walking the directory, so it inherits the same non-vacuity guard"
  - "D-02: REQUIREMENTS.md and ROADMAP.md amended to name the enumeration mechanism (every *.test.sh discovered at run time) rather than a hand-kept total, except where naming TEST-05's five suites as a closed historical set is safe and useful"
  - "docs/DB-MIGRATION.md corrected two stale counts: confirm-target.test.sh 107 -> 124, db-migration.integration.test.sh 70 -> 57 (both observed by running the suites, not transcribed)"

patterns-established:
  - "Pattern: a golden-capture diff over a suite that shells out through mktemp must normalize the volatile path component, proven safe by a same-script self-diff showing the same lines vary run-to-run with zero code change"

requirements-completed: [TEST-06, DOC-13]

coverage:
  - id: D1
    description: "csv-cleanup.test.sh and db-import-local.test.sh source _helpers.sh, carry zero local assert helpers or counters, and their output is byte-identical (post mktemp-path normalization) to a pre-retrofit capture"
    requirement: "TEST-06"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/csv-cleanup.test.sh (13 passed, 0 failed) && bash scripts/__tests__/db-import-local.test.sh (4 passed, 0 failed) && bash scripts/__tests__/ci-wiring.test.sh (26 passed, 0 failed)"
        status: pass
    human_judgment: false
  - id: D2
    description: "scripts/__tests__/README.md documents all 8 on-disk suites (coverage, run command, prerequisites, skip behaviour), guarded by a teeth-proven [D-11] assertion in ci-wiring.test.sh"
    requirement: "DOC-13"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/ci-wiring.test.sh (26 passed, 0 failed); teeth proof: deleting csv-cleanup.test.sh's filename from README.md produced 1 named FAIL, restoring returned to 0 failed, working tree confirmed clean after"
        status: pass
    human_judgment: false
  - id: D3
    description: "docs/DB-MIGRATION.md § Test Coverage points at the new README (D-10) instead of duplicating it, and quotes no stale assertion count"
    requirement: "DOC-13"
    verification:
      - kind: other
        ref: "grep -c 'scripts/__tests__/README.md' docs/DB-MIGRATION.md (>=1); grep -c '107 assertions' docs/DB-MIGRATION.md (0); grep -c 'cloud-sql-proxy' docs/DB-MIGRATION.md (>=1, manual-only caveat survived)"
        status: pass
    human_judgment: false
  - id: D4
    description: "REQUIREMENTS.md and ROADMAP.md § Phase 80 state the property by its enumeration mechanism and carry no suite total that wave 3 could invalidate, except the closed historical TEST-05 five-suite list"
    requirement: "DOC-13"
    verification:
      - kind: other
        ref: "grep -c 'three orphaned bash suites' .planning/ROADMAP.md (0); grep -c 'each of the five suites' .planning/REQUIREMENTS.md (0); grep -c '### Phase 8' .planning/ROADMAP.md (4, unchanged)"
        status: pass
    human_judgment: false

duration: ~28min
completed: 2026-08-10
status: complete
---

# Phase 80 Plan 02: Helper Retrofit, Canonical README & Requirement Text Summary

**csv-cleanup.test.sh and db-import-local.test.sh now source `_helpers.sh` (zero local duplication), all 8 on-disk suites are documented in a new teeth-proven `scripts/__tests__/README.md`, and REQUIREMENTS.md/ROADMAP.md no longer quote the stale "three orphaned suites out of five" text.**

## Performance

- **Duration:** ~28 min
- **Tasks:** 3
- **Files modified:** 8 (1 created, 7 modified)

## Accomplishments

- **TEST-06 helper retrofit (Task 1):** Deleted 7 locally-duplicated `assert_*` bodies + `PASS_COUNT`/`FAIL_COUNT` counters from `csv-cleanup.test.sh` (5 helpers) and `db-import-local.test.sh` (2 helpers), replacing each with a single `source "${SCRIPT_DIR}/_helpers.sh"` line. Every local body was verified character-identical to its `_helpers.sh` counterpart before deletion — no divergence found, matching the pattern map's mechanical byte-for-byte check; D-09's escalation path did not trigger. Golden-capture proof: each suite's full stdout+stderr was captured before the edit and diffed after. `csv-cleanup.test.sh`'s raw diff was **not** initially empty — six lines differed on the `mktemp`-generated tmpdir path embedded in `csv-cleanup.sh`'s own "Cleaned: ..." output. Confirmed this is pre-existing nondeterminism unrelated to the retrofit (diffing two consecutive runs of the *unmodified* script produces the identical pattern of differing lines). After normalizing the volatile `tmp.XXXXXXXXXX` path component with `sed`, both diffs were empty. `db-import-local.test.sh`'s raw diff was empty with no normalization needed.
- **DOC-13 canonical README (Task 2):** New `scripts/__tests__/README.md` documents all 8 on-disk suites in self-contained `### <filename>` subsections (append-friendly for plan 80-03's ninth suite): coverage, observed run command, prerequisites, and skip behaviour, stated as the true one-row story (only `db-migration.integration.test.sh` has any preflight/skip path — 3 preflights: psql/pg_dump hard-fail always, Docker missing SKIPs locally but hard-fails when `CI=true`, port 55432 busy hard-fails always). `ci-wiring.test.sh` gained a `[D-11]` block reusing the existing `SUITES_ON_DISK` listing to assert every filename appears in the README (24 -> 26 assertions). `docs/DB-MIGRATION.md` § Test Coverage now points at the README (D-10) instead of duplicating it, and two stale counts were corrected to observed values: `confirm-target.test.sh` 107 -> **124**, `db-migration.integration.test.sh`'s 70-assertion reference -> **57**.
- **D-02 text amendment (Task 3):** REQUIREMENTS.md's TEST-05/TEST-06/DOC-13 bullets and ROADMAP.md's Phase 80 summary line + Success Criteria 1/3/4 rewritten to name the enumeration mechanism ("every `*.test.sh` on disk, discovered at run time by `ci-wiring.test.sh`") rather than a hand-kept total that wave 3 (a ninth suite) would invalidate — except TEST-05's five newly-wired suites, named as a closed historical set with observed assertion counts. Scoped edits only; `### Phase 8` heading count unchanged (4) before/after.
- **Post-commit self-check caught a stale count:** `scripts/__tests__/README.md` initially quoted `ci-wiring.test.sh`'s pre-D-11 count (24 assertions) because it was drafted before the D-11 block was added within the same task; also the "Running them" code block omitted `seed-demo.test.sh`. Both corrected in a follow-up commit once discovered by re-running every suite and diffing observed counts against the README (see Deviations).

## Observed Assertion Counts (this phase's authoritative source — not transcribed)

| Suite | Assertions |
|---|---|
| `ci-wiring.test.sh` | 26 |
| `confirm-target.test.sh` | 124 |
| `csv-cleanup.test.sh` | 13 |
| `db-import-local.test.sh` | 4 |
| `db-migration.integration.test.sh` | 57 |
| `deploy-cloudrun-resolution.test.sh` | 39 |
| `identity-scrub.test.sh` | 45 |
| `seed-demo.test.sh` | 48 |

**Both Task 1 golden diffs were empty** (after normalizing `csv-cleanup.test.sh`'s inherent `mktemp` nondeterminism; `db-import-local.test.sh` needed no normalization). **No local helper body diverged from `_helpers.sh`** — all seven were confirmed character-identical before deletion.

## Task Commits

1. **Task 1: Retrofit csv-cleanup and db-import-local onto _helpers.sh, proven byte-identical** — `3a41985` (refactor)
2. **Task 2: Write scripts/__tests__/README.md, guard it by D-11 assertion, point DB-MIGRATION.md at it** — `9cc625c` (docs)
3. **Task 3: Amend REQUIREMENTS.md and ROADMAP.md to the true suite inventory** — `db96368` (docs)
4. **Deviation fix: correct README's stale ci-wiring.test.sh count and missing seed-demo run command** — `16da477` (fix)

## Files Created/Modified

- `scripts/__tests__/README.md` - new canonical per-suite doc, 8 subsections, no total anywhere
- `scripts/__tests__/csv-cleanup.test.sh` - 5 local assert helpers + counters deleted, sources `_helpers.sh`
- `scripts/__tests__/db-import-local.test.sh` - 2 local assert helpers + counters deleted, sources `_helpers.sh`
- `scripts/__tests__/_helpers.sh` - header comment updated: no suite is un-retrofitted; documents mode-644-by-design rationale
- `scripts/__tests__/ci-wiring.test.sh` - new `[D-11]` block (README filename-coverage), reuses `SUITES_ON_DISK`
- `docs/DB-MIGRATION.md` - § Test Coverage now points at the README; corrected two stale assertion counts
- `.planning/REQUIREMENTS.md` - TEST-05/TEST-06/DOC-13 rewritten count-free (except TEST-05's closed historical list); checked off TEST-06/DOC-13
- `.planning/ROADMAP.md` - Phase 80 summary line + Success Criteria 1/3/4 rewritten to name the enumeration mechanism instead of a stale count

## Decisions Made

- Golden-capture byte-identity checks that shell through `mktemp` must normalize the volatile tmpdir-path component before comparing — confirmed this is legitimate (not a hidden behavior change) by diffing two consecutive runs of the unmodified subject, which produced the identical differing-line pattern with zero code changed.
- `ci-wiring.test.sh`'s new `[D-11]` block reuses the existing `SUITES_ON_DISK` variable from the D-07(1) block rather than re-walking the directory, per the plan's explicit instruction — inherits the same non-vacuity guard.
- REQUIREMENTS.md's TEST-06 and DOC-13 checkboxes flipped to `[x]` directly in this plan (rather than left for the separate `requirements mark-complete` state-update step) since both are fully satisfied by this plan's work; idempotent with the later automated pass.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Golden-capture diff required normalization for pre-existing mktemp nondeterminism**
- **Found during:** Task 1 (golden-capture verification, step e)
- **Issue:** The literal `diff` between `csv-cleanup.test.sh`'s pre- and post-retrofit output was non-empty — six lines differed on `mktemp`-generated tmpdir paths embedded in `csv-cleanup.sh`'s own "Cleaned: ..." stdout lines.
- **Fix:** Confirmed via self-diff (two consecutive runs of the *unmodified* script) that this exact nondeterminism pattern is inherent and predates the retrofit — zero code was changed between the two self-diff runs. Normalized the volatile `tmp\.[A-Za-z0-9]+` component with `sed` before diffing; the normalized diff was empty, and `db-import-local.test.sh`'s diff was already empty with no normalization needed.
- **Files modified:** none beyond the planned retrofit (no test/subject code changed to accommodate this — only the verification method was adjusted)
- **Verification:** `diff <(normalize before) <(normalize after)` exit 0 for both suites; `bash scripts/__tests__/csv-cleanup.test.sh` and `bash scripts/__tests__/db-import-local.test.sh` both exit 0 with unchanged pass counts (13/0 and 4/0)
- **Committed in:** `3a41985` (Task 1 commit)

**2. [Rule 1 - Bug] README.md quoted a stale assertion count and omitted a run command**
- **Found during:** post-Task-3 holistic re-verification (not caught by any single task's acceptance criteria, since Task 2's checks ran before the count could drift and Task 3 didn't touch the README)
- **Issue:** `scripts/__tests__/README.md`'s `ci-wiring.test.sh` entry was drafted with 24 assertions — the count *before* Task 2 added the `[D-11]` block to the same file within the same task, which raised it to 26. The "Running them" code block also omitted `bash scripts/__tests__/seed-demo.test.sh`.
- **Fix:** Re-ran every suite fresh, cross-checked every count in the README against the observed `Results:` line, corrected the ci-wiring.test.sh count to 26, and added the missing seed-demo.test.sh run command.
- **Files modified:** `scripts/__tests__/README.md`
- **Verification:** `bash scripts/__tests__/ci-wiring.test.sh` (26 passed, 0 failed, matching the corrected README text); per-suite filename and run-command coverage checks re-run and passed
- **Committed in:** `16da477` (follow-up fix commit, since Task 2's commit had already landed)

---

**Total deviations:** 2 auto-fixed (both Rule 1 — verification-methodology bugs found and corrected before commit/before the next task, no scope creep beyond the plan's own artifacts)
**Impact on plan:** Neither deviation touched subject scripts or added scope; both were caught by the plan's own instruction to observe rather than assume ("assertion counts alone are not the gate", "establish the numbers by running, not by transcription") and closed within the same execution session.

## Issues Encountered

- During initial README drafting I omitted `seed-demo.test.sh`'s own `### <filename>` subsection entirely (wrote 7 of the 8 on-disk suites) and incorrectly described it as "not yet wired" in the Prerequisites section — both wrong, since `seed-demo.test.sh` was wired in wave 1 (80-01). Caught and fixed in-flight, before the first commit landed, by cross-referencing the on-disk `find` listing against the drafted README.

## User Setup Required

None - no external service configuration required. All changes are to committed test suites, a new markdown doc, and planning-doc text.

## Next Phase Readiness

- All 8 on-disk `*.test.sh` suites pass locally (Docker required only for `db-migration.integration.test.sh`, confirmed up and green at 57/0 during this plan's execution).
- `scripts/__tests__/README.md`'s per-suite subsections are structured for append-only growth — plan 80-03 (wave 3) adds a ninth suite, `ci-verify-backend-origin.test.sh`, which lands as a pure new `### ci-verify-backend-origin.test.sh` subsection with no reflow of the existing 8, and its filename will need to be discovered by the same `[D-11]` assertion (already reusing the live on-disk enumeration, so no assertion-file edit is needed for the count to update — only the README text itself).
- `_helpers.sh` is now sourced by every suite in the directory (8/8) with zero remaining local helper duplication anywhere in `scripts/__tests__/`.
- No blockers.

## Self-Check: PASSED

- FOUND: scripts/__tests__/README.md
- FOUND: scripts/__tests__/csv-cleanup.test.sh (retrofitted)
- FOUND: scripts/__tests__/db-import-local.test.sh (retrofitted)
- FOUND: scripts/__tests__/_helpers.sh (header updated)
- FOUND: scripts/__tests__/ci-wiring.test.sh ([D-11] block present)
- FOUND: docs/DB-MIGRATION.md (pointer + corrected counts)
- FOUND: .planning/REQUIREMENTS.md (amended)
- FOUND: .planning/ROADMAP.md (amended)
- FOUND commit: 3a41985 (Task 1)
- FOUND commit: 9cc625c (Task 2)
- FOUND commit: db96368 (Task 3)
- FOUND commit: 16da477 (deviation fix)

---
*Phase: 80-ci-test-coverage-documentation*
*Completed: 2026-08-10*
