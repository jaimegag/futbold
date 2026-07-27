---
phase: 74-db-migration-ephemeral-postgres-test
plan: 05
subsystem: ci
tags: [github-actions, ci-cd, postgres, integration-test]

# Dependency graph
requires:
  - phase: 74-04
    provides: "scripts/__tests__/db-migration.integration.test.sh — the completed 53-assertion integration test (data fidelity, idempotency, guard-abort-with-surviving-row-evidence, cross-database portability), every prompt fed via stdin"
provides:
  - "test-scripts CI job in .github/workflows/ci-railway.yml — gates the Railway deploy alongside test-backend/test-frontend"
  - "test-scripts CI job in .github/workflows/ci-cloudrun.yml — the first-ever test gate on this workflow, which previously shipped straight to production with zero test jobs"
  - "D-13/SC-1 hard evidence: empty git log v3.6..HEAD over all five scripts/db-*.sh files under test"
affects: []

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "test-scripts job body is byte-identical across both workflows (verified by diff in Task 2's automated check) so the two files never drift on what the gate actually runs"
    - "Credential-free test job: permissions: contents: read only, no environment:, no secrets.* reference — the job can never obtain RAILWAY_TOKEN or GCP OIDC identity, closing T-74-06"

key-files:
  created: []
  modified:
    - .github/workflows/ci-railway.yml
    - .github/workflows/ci-cloudrun.yml
    - .planning/todos/completed/2026-07-16-integration-test-db-migration-scripts-ephemeral-postgres.md (git mv from pending/)
    - .planning/REQUIREMENTS.md
    - .planning/phases/74-db-migration-ephemeral-postgres-test/deferred-items.md (new)

key-decisions:
  - "Kept the two workflows' test-scripts job bodies byte-identical (same checkout action, same version-check step, same test invocation) rather than letting them drift, per the plan's explicit instruction — enforced by a diff in the Task 2 automated verify."
  - "Did not delete two pre-existing, out-of-scope repo-root anomalies found during the residue check (a stray scratchpad/ dir and two old railway-export-*.sql dumps, both predating this phase and gitignored) — logged to deferred-items.md instead, per the scope-boundary rule and CLAUDE.md's 'never rm a path you did not create in this session' guidance."

requirements-completed: [TEST-03]

# Metrics
duration: ~25min
completed: 2026-07-26
---

# Phase 74 Plan 05: CI Wiring & Closing Gate Summary

**Wired the Phase 74 integration test into CI as a dedicated `test-scripts` job in both `ci-railway.yml` and `ci-cloudrun.yml` — the latter's first-ever test gate on the primary Cloud Run deploy path — then closed the phase with two consecutive green 53/0 runs, confirmed D-09 skip-vs-hard-fail semantics, produced empty-log proof that none of the five scripts under test were touched all phase (D-13/SC-1), and closed the originating todo.**

## Performance

- **Duration:** ~25 min
- **Started:** 2026-07-26 (continuing directly from 74-04)
- **Completed:** 2026-07-26
- **Tasks:** 3/3 completed
- **Files modified:** 5 (2 workflow files, 1 todo moved+edited, REQUIREMENTS.md, 1 new deferred-items.md)

## Accomplishments

- **Task 1 (D-08, ci-railway.yml):** Added a dedicated `test-scripts` job — `runs-on: ubuntu-latest`, `permissions: contents: read` only, no `environment:`, no `secrets.*` — that checks out the repo, asserts `psql --version` and `pg_dump --version` (D-10/SC-3), then runs `bash scripts/__tests__/db-migration.integration.test.sh`. Extended the `deploy` job's `needs:` from `[test-backend, test-frontend]` to `[test-backend, test-frontend, test-scripts]`. Trigger stays `workflow_dispatch:`-only; every automated grep/awk check in the plan (job presence, step content, gate location, credential-free assertion, job ordering) passed.
- **Task 2 (D-08, ci-cloudrun.yml — the primary deploy target):** Added a byte-identical `test-scripts` job before the `deploy` job (verified via `diff` against the ci-railway.yml copy in the automated check) and added `needs: [test-scripts]` to `deploy` — the first `needs:` gate this file has ever had. `environment: production`, the `id-token: write` OIDC permission, and the frontend's `--port=80` deploy flag were all left untouched; trigger stays `workflow_dispatch: {}`.
- **Task 3 (closing gate):** Ran the full integration test twice back-to-back from a clean tree — both runs: `Results: 53 passed, 0 failed`, exit 0 — proving the harness is re-runnable (no leaked container/port). Confirmed D-09's skip-vs-fail semantics directly: with `docker` hidden from `PATH` and no `CI=true`, the test prints a `SKIPPED` banner and exits 0; with `CI=true` added, it hard-fails with a non-zero exit. Produced the D-13/SC-1 evidence (below) and confirmed `scripts/lib/confirm-target.sh` does not exist. Marked `TEST-03` complete in `REQUIREMENTS.md`. Closed the originating todo via `git mv` to `.planning/todos/completed/`, with a closing note recording what Phase 74 delivered and that the `confirm-target.sh` extraction stays deliberately deferred (D-13).

## D-13 / SC-1 Evidence (verbatim)

Command run:
```
git log --oneline v3.6..HEAD -- scripts/db-export-railway.sh scripts/db-export-cloudsql.sh scripts/db-import-railway.sh scripts/db-import-cloudsql.sh scripts/db-import-local.sh
```
Output: *(empty)*

No commit across the entire Phase 74 range touched any of the five scripts under test. `scripts/lib/confirm-target.sh` was also confirmed absent — the guard extraction remains deferred.

## Task Commits

Each task was committed atomically:

1. **Task 1: Add the test-scripts job to ci-railway.yml** — `43378f2` (feat)
2. **Task 2: Add the test-scripts job and the first deploy gate to ci-cloudrun.yml** — `b60e2d5` (feat)
3. **Task 3: Closing gate — full green run, D-13 unmodified proof, todo closure** — `332495b` (test) + `e977c2c` (docs, folding in a content edit that was made after the first commit's `git add` had already run — see Deviations)

**Plan metadata:** (this commit, following SUMMARY.md write)

## Files Created/Modified

- `.github/workflows/ci-railway.yml` — new `test-scripts` job; `deploy.needs` extended.
- `.github/workflows/ci-cloudrun.yml` — new `test-scripts` job (byte-identical to the Railway copy); `deploy.needs: [test-scripts]` added — the file's first-ever test gate.
- `.planning/todos/completed/2026-07-16-integration-test-db-migration-scripts-ephemeral-postgres.md` — moved from `pending/` via `git mv`, with a closing note appended.
- `.planning/REQUIREMENTS.md` — `TEST-03` marked complete (checkbox + traceability table).
- `.planning/phases/74-db-migration-ephemeral-postgres-test/deferred-items.md` — new file logging two pre-existing, out-of-scope repo-root anomalies found during the residue check.

## Decisions Made

See `key-decisions` in frontmatter. Summary: kept the two workflows' `test-scripts` bodies byte-identical (enforced by an automated diff check); declined to delete pre-existing, out-of-scope repo-root debris discovered during the residue check, logging it instead.

## Deviations from Plan

### Auto-fixed Issues

None — no bugs, missing functionality, or blocking issues were encountered in the actual plan work (the two workflow edits and the CI-wiring logic all matched the plan exactly).

### Process note (not a deviation from the plan's substance)

Task 3's `git commit` for the todo-move ran before an in-place `Edit` to the just-moved file's content had been staged, so the first Task 3 commit (`332495b`) captured only the rename with no content change, and the closing note plus the `REQUIREMENTS.md`/`deferred-items.md` changes landed unstaged. Caught immediately by the post-commit clean-tree check; folded into a second commit (`e977c2c`) in the same task rather than amending, per the "always create NEW commits" rule. No content was lost and both commits are part of Task 3's atomic unit of work.

### Out-of-Scope Discovery (logged, not fixed)

**Two pre-existing repo-root anomalies found during the Task 3 residue check**, both predating this phase and unrelated to any script this plan touches:

1. **Stray `scratchpad/` directory** (3 plain-text ROADMAP-edit buffer files, timestamps 2026-07-25 18:22–18:50, before this plan's execution began). Correctly gitignored; not created by this plan. This is exactly the recurring stray-scratchpad problem CLAUDE.md documents (recurred Jul 2/8/13/22). Not deleted, per "never rm a path you did not create in this session" — logged to `deferred-items.md` with a recommendation for cleanup.
2. **Two stray `railway-export-*.sql` dump files** at the repo root (dated June 2026, well before this phase) — the same pre-existing debris already flagged in `74-04-SUMMARY.md`'s Deviations section. Confirmed gitignored, untracked, and unchanged in count/timestamp by this plan's two full test runs (which always run the exporter from a `mktemp -d` workdir, never the repo root). Left untouched; logged to `deferred-items.md`.

Both are out-of-scope, pre-existing artifacts — not created by this plan and not obviously safe for this executor to judge as discardable without explicit authorization.

---

**Total deviations:** 0 auto-fixed bugs. 1 process note (commit-ordering correction, folded into a same-task follow-up commit). 2 out-of-scope discoveries logged to `deferred-items.md`, not fixed.

## Issues Encountered

None blocking. The commit-ordering slip above was caught and corrected within Task 3 before moving on.

## User Setup Required

None — no external service configuration required. Note for a human maintainer: the two items logged in `deferred-items.md` (a stray `scratchpad/` dir and two old `railway-export-*.sql` dumps at the repo root) are safe to delete manually whenever convenient; this executor deliberately did not delete them.

## Next Phase Readiness

- **Phase 74 is now functionally complete**: all three plans (03, 04, 05 — with 01/02 from earlier waves) have landed. `TEST-02` and `TEST-03` are both marked complete in `REQUIREMENTS.md`. The originating todo is closed.
- Per this plan's explicit constraint (constraint 8), **the ROADMAP.md Phase 74 checkbox is left unchecked** — phase completion is gated on UAT plus a security review that happen after execution, owned by the orchestrator. Only plan-level progress was updated (`roadmap.update-plan-progress 74`).
- No blockers. The next step is the orchestrator-owned UAT + security-review gate for Phase 74 before the ROADMAP checkbox and `PROJECT.md` Validated entry are applied.

---
*Phase: 74-db-migration-ephemeral-postgres-test*
*Completed: 2026-07-26*

## Self-Check: PASSED

- FOUND: .github/workflows/ci-railway.yml
- FOUND: .github/workflows/ci-cloudrun.yml
- FOUND: .planning/todos/completed/2026-07-16-integration-test-db-migration-scripts-ephemeral-postgres.md
- FOUND: .planning/REQUIREMENTS.md
- FOUND: .planning/phases/74-db-migration-ephemeral-postgres-test/deferred-items.md
- FOUND commit: 43378f2
- FOUND commit: b60e2d5
- FOUND commit: 332495b
- FOUND commit: e977c2c
