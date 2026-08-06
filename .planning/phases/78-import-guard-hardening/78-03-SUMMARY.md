---
phase: 78-import-guard-hardening
plan: 03
subsystem: docs
tags: [bash, ci, security-hardening, db-migration, guard, documentation]

# Dependency graph
requires:
  - phase: 78-import-guard-hardening (plan 01)
    provides: CONFIRM_TARGET_DB_OK runtime sentinel and danger-site checks in both importers, confirm-target.test.sh grown to 90 assertions
  - phase: 78-import-guard-hardening (plan 02)
    provides: shared _parse_db_url fail-closed URL decomposition fixing all four OPS-13 shapes, confirm-target.test.sh grown to 105 assertions
provides:
  - Rewritten docs/DB-MIGRATION.md guard-behavior, calling-convention, and test-coverage sections matching the guard's actual v4.2 behavior
  - Recorded AR-01 enforcement-route decision (runtime sentinel over BASHPID subshell detection and shfmt/AST parsing) with its evidence, in the operator-facing doc
  - D-14 gate proof: db-migration.integration.test.sh byte-identical (SHA-256 pinned) and green at 70/0, unmodified across the whole phase
  - Human-verify checkpoint approved — operator/auditor read-through of the four flipped cases and the rewritten runbook
affects: []

# Actuals (#2632)
actuals:
  tokens: 2100
  tasks: 3
  commits: 1

tech-stack:
  added: []
  patterns:
    - "Docs rewritten to describe current behavior plus a short dated 'was' note (D-13), rather than either silently dropping the history or leaving stale KNOWN LIMITATION text in place — keeps the operator-facing record accurate while preserving the trail back to what changed and why."
    - "Enforcement-route decisions and their rejected alternatives recorded where an operator or auditor will actually find them (the runbook itself), not only in planning artifacts — satisfies ROADMAP criterion 4 without requiring a second read of CONTEXT.md/RESEARCH.md."

key-files:
  created:
    - .planning/phases/78-import-guard-hardening/78-03-SUMMARY.md
  modified:
    - docs/DB-MIGRATION.md

key-decisions:
  - "The residual is stated in docs/DB-MIGRATION.md itself, not only in 77-SECURITY.md: the sentinel does not stop a caller who deliberately sets CONFIRM_TARGET_DB_OK=1, and does not defend against an edit to scripts/lib/confirm-target.sh itself. Stated without softening per the plan's explicit prohibition, because three prior versions of this guard's enforcement were each shipped as complete and each then defeated (CR-01, F-1, F-2)."
  - "AR-01's residual reframed in the doc's 'Known limits' section from a static-regex detection gap (pre-v4.2 framing) to the sentinel's own residual (deliberate self-set / library edit) — the old framing is now stale since the sentinel, not the regex, is the primary defense."
  - "Fixed a stale '67-assertion integration suite' cross-reference (in the D-05 discussion under Manually Verified Only) to the current 70-assertion count while in the area for the D-14 rewrite — in scope per the Test Coverage section boundary, a Rule 1 accuracy fix rather than scope creep."
  - "The stale 77-db-import-guard-extraction/77-SECURITY.md path (pre-milestone-archival) was corrected to its current archived location (.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-SECURITY.md) since it sits inside the same Known-limits paragraph being rewritten for accuracy."

patterns-established: []

requirements-completed: [OPS-13, OPS-14]

coverage:
  - id: D1
    description: "docs/DB-MIGRATION.md describes what the guard does now for all four previously-degenerate shapes (trailing slash, no path segment, ?query-embedded slash, raw unencoded '/' in the password), naming for each whether it derives correctly or aborts, quoting the exact abort message, plus a short dated note that these were known limitations closed in v4.2, citing OPS-13."
    requirement: "OPS-13"
    verification:
      - kind: unit
        ref: "grep -c 'KNOWN LIMITATION' docs/DB-MIGRATION.md == 0; grep -c 'KNOWN BEHAVIOR' docs/DB-MIGRATION.md == 0; grep -c 'v4.2' >= 1; grep -c 'OPS-13' >= 1; grep -c 'Aborted: connection URL' == 3"
        status: pass
    human_judgment: true
  - id: D2
    description: "The calling-convention section describes the runtime sentinel and the danger-site check (not AR-01's static-regex gap) as the state of the art, without claiming complete closure — the residual (deliberate self-set sentinel, library edit) is stated plainly."
    requirement: "OPS-14"
    verification:
      - kind: unit
        ref: "grep -c 'CONFIRM_TARGET_DB_OK' docs/DB-MIGRATION.md >= 1; manual read confirms residual language present and unsoftened"
        status: pass
    human_judgment: true
  - id: D3
    description: "The chosen AR-01 enforcement route (runtime sentinel) and the evidence behind rejecting BASHPID subshell detection (bash 3.2.57, no Homebrew bash) and shfmt/AST parsing (not installed, binary-dependency cost) are recorded in docs/DB-MIGRATION.md, satisfying ROADMAP criterion 4."
    requirement: "OPS-14"
    verification:
      - kind: unit
        ref: "grep -c 'BASHPID' docs/DB-MIGRATION.md >= 1; grep -c 'shfmt' docs/DB-MIGRATION.md >= 1"
        status: pass
    human_judgment: false
  - id: D4
    description: "The Directly exercised / Covered indirectly / Manually verified only test-coverage split stays accurate, including the new assertion count (105, up from the stale 77) and the two new proof classes (dynamic subshell-wrap regression proof, positive presence-and-ordering assertion)."
    requirement: "OPS-13"
    verification:
      - kind: unit
        ref: "grep -c '77 assertions' docs/DB-MIGRATION.md == 0; stated count (105) matches 'bash scripts/__tests__/confirm-target.test.sh' Results line"
        status: pass
    human_judgment: false
  - id: D5
    description: "scripts/__tests__/db-migration.integration.test.sh is byte-identical to its pre-phase state (SHA-256 pinned) and passes 70/70 under Docker, proving the hardening did not leak into the well-formed-URL happy path; no .github/ file was modified anywhere in the phase."
    requirement: "OPS-13"
    verification:
      - kind: integration
        ref: "shasum -a 256 scripts/__tests__/db-migration.integration.test.sh == 504216b0a665c2b0503a01d490d09cf78d4704eec3db12ec3cc03c8d27b531d1; git log --oneline 0805619..HEAD -- that path == empty; suite output 'Results: 70 passed, 0 failed', no SKIPPED banner; git diff --exit-code .github/ clean"
        status: pass
    human_judgment: false
  - id: D6
    description: "Human checkpoint: operator/auditor read-through of the four flipped golden-matrix cases, the D-12 sanction block, and the rewritten runbook prose, plus a hand-exercised abort path."
    requirement: "OPS-13"
    verification:
      - kind: manual_procedural
        ref: "Checkpoint approved by operator with no issues raised; pre-verified abort path (derive_target_db against a no-path URL) printed the expected single actionable stderr line, exit 1, no credential leaked"
        status: pass
    human_judgment: true

duration: ~20min
completed: 2026-08-06
status: complete
---

# Phase 78 Plan 03: Operator-Facing Doc Rewrite & D-14 Gate Summary

**`docs/DB-MIGRATION.md`'s guard-behavior, calling-convention, and test-coverage sections rewritten to describe the v4.2 runtime sentinel and shared URL decomposition as current behavior — replacing four stale `KNOWN LIMITATION`/`KNOWN BEHAVIOR` entries and the static-regex-as-state-of-the-art framing — with the AR-01 enforcement-route decision and its residual recorded plainly, and the D-14 gate proving `db-migration.integration.test.sh` stayed byte-identical and green at 70/0 throughout the phase.**

## Performance

- **Duration:** ~20 min
- **Started:** 2026-08-05 (session start)
- **Completed:** 2026-08-06T02:34:38Z
- **Tasks:** 3
- **Files modified:** 1

## Accomplishments

- Rewrote the calling-convention paragraphs (`docs/DB-MIGRATION.md`) to state the guard's actual current mechanism: `confirm_target_db` sets a plain global `CONFIRM_TARGET_DB_OK` sentinel in the caller's shell on success; each importer checks it immediately before `TRUNCATE`; any subshell wrapping (command substitution, backticks, explicit subshell, pipeline segment, process substitution, backgrounding) leaves it unset and aborts at runtime with the exact message printed. The prior static negative regex is described as retained alongside the new positive presence-and-ordering assertion, not replaced.
- Stated the residual without softening, in the doc itself rather than only in `77-SECURITY.md`: the sentinel does not stop a caller who deliberately sets it, nor an edit to the library itself. Named the two narrowings that do apply (ambient-value clearing at source time; CI asserting neither importer self-assigns) without claiming they close the gap.
- Recorded the AR-01 enforcement-route decision — runtime sentinel chosen over bash 4+ `BASHPID` subshell detection (this box runs bash 3.2.57, no Homebrew bash, new runtime requirement + shebang changes) and over `shfmt`/AST parsing (not installed, adds a binary dependency to the `test-scripts` job of both workflows, the same cost that got shellcheck rejected in Phase 77 D-09) — satisfying ROADMAP criterion 4.
- Replaced the four `KNOWN LIMITATION`/`KNOWN BEHAVIOR` entries (trailing slash, no path segment, `?query`-slash hijack, raw unencoded `/` in password) with a description of what the guard does now for each — deriving correctly or aborting, with the exact quoted abort message — plus a dated "was" note tying them back to their v4.1 history and citing OPS-13, per D-13. Also documented the missing-scheme abort as new coverage (not one of the original four).
- Updated the Test Coverage section's assertion count (77 → 105) and added the two new proof classes under "Directly exercised": the dynamic subshell-wrap regression proof (including the exact F-2 shape) and the static positive presence-and-ordering assertion (with its four-body synthetic teeth proof). Reframed "Known limits" from three items to one (the sentinel's own residual), since two of the original three were closed this phase.
- Fixed two stale cross-references discovered in scope while rewriting this section: a "67-assertion integration suite" mention (now 70) and the pre-milestone-archival path to `77-SECURITY.md` (now pointing at its archived location under `.planning/milestones/v4.1-phases/`).
- Ran the D-14 gate: confirmed `scripts/__tests__/db-migration.integration.test.sh`'s SHA-256 matches the pinned value from commit `0805619`, confirmed no commit in the phase touched it (`git log --oneline 0805619..HEAD` empty for that path), then ran it against a real Docker `postgres:16` container — `70 passed, 0 failed`, no SKIPPED banner. `bash scripts/__tests__/confirm-target.test.sh` stayed green at `105 passed, 0 failed`. `git diff --exit-code .github/` confirmed no workflow file was touched anywhere in the phase.
- Human checkpoint (Task 3) approved: operator/auditor read-through of the four flipped golden-matrix cases, the `[D-12]` sanction block, and the rewritten runbook prose raised no issues. Pre-verified the hand-exercised abort path (`derive_target_db` against a URL with no path segment) printed the single expected actionable stderr line, exited non-zero, and leaked no credential.

## Task Commits

Each task was committed atomically:

1. **Task 1: Rewrite the operator-facing guard contract to current behavior with a dated "was" note** - `f45d767` (docs)
2. **Task 2: Run the D-14 gate — the integration suite green at 70/70 and byte-identical** - no commit (verification-only, no files modified; confirmed unmodified via SHA-256 + `git log`)
3. **Task 3: Operator and auditor read-through (checkpoint)** - no commit (human-verify checkpoint; approved with no issues, no fix required)

**Plan metadata:** commit pending (docs: complete plan) — see final commit hash in `PLAN COMPLETE` return.

## Files Created/Modified

- `docs/DB-MIGRATION.md` — rewrote the calling-convention paragraphs, the guard-behavior section (four previously-degenerate shapes plus the new missing-scheme coverage), the AR-01 enforcement-route decision, and the Test Coverage section's assertion counts and Known-limits framing

## Decisions Made

- The residual (deliberate self-set sentinel, library edit) is stated in the operator-facing doc itself, not only in `77-SECURITY.md`, per the plan's explicit prohibition against presenting any mitigation in this phase's history as total.
- AR-01's "Known limits" framing was rewritten rather than merely trimmed: the old framing (static regex not exhaustive) is stale now that the sentinel is the primary defense, so the residual item was restated around the sentinel's own limits instead of leaving the pre-v4.2 framing in place beside new text.
- Two stale cross-references (67-assertion count, pre-archival `77-SECURITY.md` path) were fixed as in-scope accuracy corrections (Rule 1) since both live inside the Test Coverage section this task was already rewriting for accuracy — not treated as scope creep.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Stale "67-assertion integration suite" cross-reference corrected to 70**
- **Found during:** Task 1, verifying the Test Coverage section for accuracy after the main rewrite
- **Issue:** The Manually Verified Only subsection (D-05 discussion) still referenced "the 67-assertion integration suite" — a v4.0-era count. The actual current count, confirmed by plans 78-01/78-02 and re-verified by this plan's own D-14 gate, is 70.
- **Fix:** Updated the reference to "70-assertion integration suite."
- **Files modified:** `docs/DB-MIGRATION.md`
- **Verification:** `bash scripts/__tests__/db-migration.integration.test.sh` confirms 70 passed, 0 failed, matching the corrected text.
- **Committed in:** `f45d767` (Task 1 commit)

**2. [Rule 1 - Bug] Corrected pre-archival path reference to `77-SECURITY.md`**
- **Found during:** Task 1, rewriting the Known-limits AR-01 paragraph
- **Issue:** The doc cited `.planning/phases/77-db-import-guard-extraction/77-SECURITY.md`, a path that no longer exists — Phase 77 was archived to `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/` at the v4.1 milestone close (2026-08-03), before this phase started.
- **Fix:** Updated the citation to the archived path.
- **Files modified:** `docs/DB-MIGRATION.md`
- **Verification:** `ls .planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-SECURITY.md` confirms the file exists at the corrected path.
- **Committed in:** `f45d767` (Task 1 commit)

---

**Total deviations:** 2 auto-fixed (2 bugs, both in-scope accuracy corrections)
**Impact on plan:** Both fixes are documentation accuracy corrections within the section already being rewritten for the same reason (D-13); no code, test, or scope change resulted. No scope creep.

## Issues Encountered

None.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- Phase 78 (Import Guard Hardening) is functionally complete: OPS-13 (all four degenerate-URL shapes fixed) and OPS-14 (AR-01 closed via runtime sentinel) are both implemented, tested, and now accurately documented for operators.
- `scripts/__tests__/confirm-target.test.sh` stands at 105 assertions, all green; `scripts/__tests__/db-migration.integration.test.sh` stands at 70 assertions, unmodified and byte-identical to its pre-phase SHA-256 throughout all three plans.
- No `.github/` file was touched anywhere in this phase — confirmed via `git diff --exit-code .github/` at the end of this plan. Phase 80 (CI Test Coverage & Documentation) still owns widening the `test-scripts` job.
- Phase 79 (Cloud Identity De-hardcoding) depends on this phase per STATE.md — `scripts/db-import-cloudsql.sh`'s guard-call region (lines 42-49, per 78-01's summary) is the only region this phase touched in that file; lines 1-36 remain untouched for Phase 79 to parameterize without merge risk.
- Human checkpoint approved with no issues — no follow-up fix required before phase-level verification.
- Phase-level completion (ROADMAP checkbox flip, STATE.md `last_activity`) is owned by the orchestrator per this plan's explicit instruction, not by this executor.

---
*Phase: 78-import-guard-hardening*
*Completed: 2026-08-06*

## Self-Check: PASSED

All modified files verified present on disk; commit hash `f45d767` verified present in git log; SHA-256 of `scripts/__tests__/db-migration.integration.test.sh` reverified against the pinned value at summary-write time.
