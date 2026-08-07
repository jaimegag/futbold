---
phase: 79-cloud-identity-de-hardcoding
plan: 03
subsystem: infra
tags: [bash, gcp, cloud-sql, workload-identity-federation, deploy-script]

# Dependency graph
requires:
  - phase: 79-cloud-identity-de-hardcoding
    provides: "plan 79-01's naming contract (PROJECT_ID/SQL_INSTANCE_CONN required-var style, ${VAR:?...} preflight idiom) and plan 79-02's re-verified guard suite baseline (124 passed, 0 failed)"
provides:
  - "scripts/db-import-cloudsql.sh and scripts/db-export-cloudsql.sh resolve SQL_INSTANCE_CONN from required configuration, hard-failing when unset, with the importer's preflight ordered after the existing pinned input-validation checks"
  - "scripts/bootstrap-gcp.sh resolves PROJECT_ID, GITHUB_REPO, and APEX_DOMAIN from required configuration and defaults every shape value (region, AR repo name, Cloud SQL instance/database/user, WIF pool/provider names)"
  - "bootstrap-gcp.sh's two service-account variables renamed RUNTIME_SA_NAME/DEPLOYER_SA_NAME, removing the name collision with deploy-cloudrun.sh's full-address RUNTIME_SA variable"
affects: [79-04, 79-05]

# Actuals (#2632)
actuals:
  tokens: 3100
  tasks: 2
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Ordering-constrained preflight placement — a new required-var check placed at the END of an existing input-validation block (with a load-bearing comment explaining why) rather than at the top, to avoid repointing pinned test assertions that depend on earlier checks failing first"

key-files:
  created: []
  modified:
    - scripts/db-import-cloudsql.sh
    - scripts/db-export-cloudsql.sh
    - scripts/bootstrap-gcp.sh

key-decisions:
  - "Importer's SQL_INSTANCE_CONN preflight placed after the SQL_FILE existence check (not at the top of the Variables block) per the plan's <ordering_constraint> — confirm-target.test.sh's four pinned pre-proxy assertions (CLOUDSQL_DATABASE_URL unset/empty, missing SQL file arg, missing SQL file) still fail first, unchanged"
  - "bootstrap-gcp.sh's RUNTIME_SA/DEPLOYER_SA renamed to RUNTIME_SA_NAME/DEPLOYER_SA_NAME (T-79-15) rather than converted to full addresses — preserves this file's own bare-name + per-call-site composition convention while removing the collision risk with deploy-cloudrun.sh's same-named full-address variable"
  - "GITHUB_REPO and the apex domain (new APEX_DOMAIN variable) required alongside PROJECT_ID in bootstrap-gcp.sh, per the plan's explicit scope_note: GITHUB_REPO gates the WIF attribute condition and principalSet member (T-79-13), and the apex domain is a committed identity hit under OPS-16's zero-hit criterion"
  - "Section comment numbering in bootstrap-gcp.sh renumbered 1-8 sequentially (was two independent '1.'-starting blocks) for readability — no gcloud invocation body, flag, or ordering touched; confirmed via git diff"

patterns-established: []

requirements-completed: []

coverage:
  - id: D1
    description: "scripts/db-import-cloudsql.sh and scripts/db-export-cloudsql.sh resolve SQL_INSTANCE_CONN from required configuration instead of a hardcoded literal, hard-failing with this file's existing message style when unset"
    requirement: "OPS-15"
    verification:
      - kind: unit
        ref: "bash scripts/__tests__/confirm-target.test.sh (124 passed, 0 failed, unchanged from plan 79-02 baseline)"
        status: pass
      - kind: manual
        ref: "env -u SQL_INSTANCE_CONN CLOUDSQL_DATABASE_URL=... bash scripts/db-export-cloudsql.sh -> exit 1, and the equivalent import-script check with an existing SQL file argument -> exit 1"
        status: pass
    human_judgment: false
  - id: D2
    description: "The importer's new preflight is ordered after the existing pinned input-validation checks (CLOUDSQL_DATABASE_URL, SQL_FILE argument, SQL_FILE existence) so no pinned assertion is repointed"
    requirement: "OPS-15"
    verification:
      - kind: unit
        ref: "scripts/__tests__/confirm-target.test.sh lines ~510-538 (four pre-proxy validation assertions still pass, unedited)"
        status: pass
    human_judgment: false
  - id: D3
    description: "scripts/bootstrap-gcp.sh requires PROJECT_ID, GITHUB_REPO, and the apex domain (identity/trust-boundary values); defaults region, AR repo name, Cloud SQL instance/database/user, and WIF pool/provider names (shape values)"
    requirement: "OPS-16"
    verification:
      - kind: manual
        ref: "env -u PROJECT_ID -u GITHUB_REPO bash scripts/bootstrap-gcp.sh -> aborts on PROJECT_ID before any gcloud call; env -u APEX_DOMAIN PROJECT_ID=test-proj GITHUB_REPO=test/repo bash scripts/bootstrap-gcp.sh -> aborts on APEX_DOMAIN before any gcloud call"
        status: pass
    human_judgment: false
  - id: D4
    description: "bootstrap-gcp.sh's two service-account variables renamed to RUNTIME_SA_NAME/DEPLOYER_SA_NAME across all 9 composition sites, removing the name collision with deploy-cloudrun.sh's full-address RUNTIME_SA"
    requirement: "OPS-16"
    verification:
      - kind: unit
        ref: "grep -cE '^[[:space:]]*(RUNTIME_SA|DEPLOYER_SA)=' scripts/bootstrap-gcp.sh == 0"
        status: pass
    human_judgment: false
  - id: D5
    description: "Zero occurrences of the retired project id, project number, hostname, or GitHub owner path in any of the three modified files, comments included"
    requirement: "OPS-16"
    verification:
      - kind: unit
        ref: "grep -rcE 'example-project-000000|000000000000|riverbendfc|jaimegag/' scripts/db-import-cloudsql.sh scripts/db-export-cloudsql.sh scripts/bootstrap-gcp.sh -> 0 for each file"
        status: pass
    human_judgment: false
  - id: D6
    description: "Guard suite integrity carried forward from Phase 78/D-10: no pinned assertion moved, db-migration.integration.test.sh stays byte-identical, no bypass lever introduced"
    requirement: "OPS-15"
    verification:
      - kind: unit
        ref: "shasum -a 256 scripts/__tests__/db-migration.integration.test.sh == 504216b0a665c2b0503a01d490d09cf78d4704eec3db12ec3cc03c8d27b531d1 (unchanged); file absent from git diff"
        status: pass
      - kind: integration
        ref: "bash scripts/__tests__/db-migration.integration.test.sh against a live ephemeral postgres:16 container (Docker confirmed up via docker info) -> 70 passed, 0 failed"
        status: pass
    human_judgment: false

# Metrics
duration: ~15min
completed: 2026-08-07
status: complete
---

# Phase 79 Plan 03: Cloud SQL Helpers and Provisioning Script Configuration Summary

**Parameterized `SQL_INSTANCE_CONN` in both Cloud SQL helper scripts (with the importer's preflight deliberately ordered after four pinned guard assertions) and rewrote `bootstrap-gcp.sh`'s Variables block into a required-identity/defaulted-shape split, renaming its two service-account variables to remove a cross-script naming collision.**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-08-07T21:44:00Z (approx)
- **Completed:** 2026-08-07T21:48:47Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments

- **OPS-15 (Task 1):** Verified rather than rebuilt the already-complete half of OPS-15 — `db-import-cloudsql.sh`'s closing `Import complete:` line already interpolates the guard-derived `TARGET_DB`, and the comment recording why `SQL_DATABASE` was removed is intact. Then removed the hardcoded `SQL_INSTANCE_CONN="example-project-000000:us-central1:futbold-db"` literal from both `db-import-cloudsql.sh` and `db-export-cloudsql.sh`, replacing it with a required `: "${SQL_INSTANCE_CONN:?...}"` preflight using each file's existing `Error: X is not set. Export it before running.` message style.
- The importer's new preflight is placed at the end of the input-validation section — after the `CLOUDSQL_DATABASE_URL` and `SQL_FILE` checks — with a load-bearing comment explaining why, per the plan's `<ordering_constraint>`. Verified directly: an unset `SQL_INSTANCE_CONN` with a missing SQL file still aborts on the file-not-found message first; only with a valid file argument does the new `SQL_INSTANCE_CONN` check fire.
- **OPS-16 (Task 2):** Rewrote `bootstrap-gcp.sh`'s Variables block into a required-versus-defaulted split matching D-02: `PROJECT_ID`, `GITHUB_REPO` (gates the Workload Identity Federation trust boundary — T-79-13), and a new `APEX_DOMAIN` variable (the domain named twice in the closing manual-step message) are hard-fail required; `REGION`, `REPO_NAME`, `SQL_INSTANCE`, `SQL_DATABASE`, `SQL_USER`, `WIF_POOL`, `WIF_PROVIDER` default via `${VAR:-default}`.
- Renamed the two service-account variables `RUNTIME_SA`/`DEPLOYER_SA` to `RUNTIME_SA_NAME`/`DEPLOYER_SA_NAME` across all 9 composition sites (2 `service-accounts create` calls, 4 `add-iam-policy-binding --member=` calls, 2 self-impersonation/runtime-user bindings, 1 WIF principalSet binding) — removes the collision with `deploy-cloudrun.sh`'s same-named `RUNTIME_SA`, which stores a full address rather than a bare short name.
- The closing manual-step message now interpolates `${APEX_DOMAIN}` once per line instead of typing the literal domain twice.
- Left the `PROJECT_NUMBER` derivation (`gcloud projects describe`) and every `gcloud` invocation's flags/ordering untouched — confirmed by reading `git diff`: only variable-name substitution and comment renumbering (two independent "1."-starting section header blocks were sequential-renumbered 1-8 for readability).

## Task Commits

1. **Task 1: Cloud SQL instance connection name from required configuration in both helpers (OPS-15)** - `3cf5665` (feat)
2. **Task 2: Provisioning script resolves project, repository, and domain from configuration** - `a99e20a` (feat)

## Files Created/Modified

- `scripts/db-import-cloudsql.sh` - Removed hardcoded `SQL_INSTANCE_CONN`; added required preflight at the end of input validation, after the pinned `CLOUDSQL_DATABASE_URL`/`SQL_FILE` checks, with a comment recording the ordering constraint.
- `scripts/db-export-cloudsql.sh` - Same change, placed alongside the existing `CLOUDSQL_DATABASE_URL` check (no ordering constraint in this file).
- `scripts/bootstrap-gcp.sh` - Variables block rewritten into required (`PROJECT_ID`, `GITHUB_REPO`, `APEX_DOMAIN`) vs. defaulted (region, AR repo name, SQL instance/database/user, WIF pool/provider) sections; `RUNTIME_SA`/`DEPLOYER_SA` renamed to `RUNTIME_SA_NAME`/`DEPLOYER_SA_NAME`; closing message parameterized on `${APEX_DOMAIN}`.

## Decisions Made

- Followed the plan's `<ordering_constraint>` exactly: the importer's `SQL_INSTANCE_CONN` preflight sits after, not before, the four assertions `confirm-target.test.sh` pins on the earlier checks.
- Chose `RUNTIME_SA_NAME`/`DEPLOYER_SA_NAME` (bare-name-preserving rename) over converting `bootstrap-gcp.sh` to full-address variables, per the plan's explicit instruction to preserve this file's own per-call-site composition convention.
- Treated `GITHUB_REPO` and the apex domain as required identity per the plan's `<scope_note>`, even though `GITHUB_REPO` doesn't appear in `79-CONTEXT.md`'s 26-hit GCP-identifier table — it gates who may impersonate the deployer service account (T-79-13), so D-02's "nothing that identifies a GCP account may be silently wrong" reasoning applies to it directly.
- Renumbered `bootstrap-gcp.sh`'s section-header comments (1-8, sequential) since the pre-existing file had two independent blocks both starting at "1." — a readability-only change verified not to touch any `gcloud` invocation.

## Deviations from Plan

None — plan executed exactly as written. Both tasks matched their `<action>` and `<verify>` blocks; all acceptance criteria and the plan-level `<verification>` block passed on the first attempt.

## Issues Encountered

None blocking.

## Guard suite pass count

- **Before this plan (carried from 79-02):** 124 passed, 0 failed.
- **After Task 1:** 124 passed, 0 failed (unchanged — new coverage was existing-behavior verification, not new assertions).
- **After Task 2:** 124 passed, 0 failed (`bootstrap-gcp.sh` is outside `confirm-target.test.sh`'s scope; count unaffected as expected).

## SHA-256 re-verification

`scripts/__tests__/db-migration.integration.test.sh` — re-checked after both commits: `504216b0a665c2b0503a01d490d09cf78d4704eec3db12ec3cc03c8d27b531d1` (matches the pinned value; file absent from both commits' diffs).

## Integration suite: ran, not skipped

Docker confirmed up via `docker info` before running `bash scripts/__tests__/db-migration.integration.test.sh`. Ran the real end-to-end suite against an ephemeral `postgres:16` container — **70 passed, 0 failed**, a genuine pass, not the SKIPPED banner.

## User Setup Required

None yet. An operator running `scripts/bootstrap-gcp.sh` or either Cloud SQL helper today must export the newly-required variables (`SQL_INSTANCE_CONN` for the helpers; `PROJECT_ID`, `GITHUB_REPO`, `APEX_DOMAIN` for `bootstrap-gcp.sh`) before running — each script's abort message names the missing variable. Documenting this setup contract in the runbooks is plan 79-05's scope, not this plan's.

## Next Phase Readiness

- Both requirements this plan touches (OPS-15, OPS-16) are **not** marked complete in `REQUIREMENTS.md` by this plan — per the orchestrator's explicit instruction, they span plans 79-01 through 79-05 and are left to the phase's final plan.
- `GITHUB_REPO`, `APEX_DOMAIN`, and the renamed `RUNTIME_SA_NAME`/`DEPLOYER_SA_NAME` are new/changed names plan 79-04 (CI workflow `secrets.*`/`vars.*` split) and plan 79-05 (runbook docs) should be aware of, though `bootstrap-gcp.sh` is a one-time provisioning script not consumed by CI.
- No blockers. All three modified scripts parse, hard-fail correctly on missing required values before any `gcloud`/proxy call, and the guard suite plus the Docker-backed integration suite are both green.

## Self-Check: PASSED

- FOUND: scripts/db-import-cloudsql.sh
- FOUND: scripts/db-export-cloudsql.sh
- FOUND: scripts/bootstrap-gcp.sh
- FOUND: commit 3cf5665 (Task 1)
- FOUND: commit a99e20a (Task 2)

---
*Phase: 79-cloud-identity-de-hardcoding*
*Completed: 2026-08-07*
