---
phase: 79-cloud-identity-de-hardcoding
verified: 2026-08-08T00:00:00Z
status: passed
score: 4/4 must-haves verified
behavior_unverified: 0
overrides_applied: 0
---

# Phase 79: Cloud Identity De-hardcoding Verification Report

**Phase Goal:** No real GCP project id, project number, service account address, Cloud SQL
instance name, Artifact Registry path, or production hostname remains hardcoded anywhere in the
repo, and both deploy paths still succeed after every value moves to configuration.

**Verified:** 2026-08-08
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths (ROADMAP Success Criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `scripts/db-import-cloudsql.sh` reads Cloud SQL instance connection name from `${VAR:?...}`-required config, and the closing "Import complete:" line reports the guard-derived value | ✓ VERIFIED | Read the live file: `SQL_INSTANCE_CONN` hardcode removed, replaced with `: "${SQL_INSTANCE_CONN:?Error: SQL_INSTANCE_CONN is not set...}"` at line 28, positioned after the pinned `CLOUDSQL_DATABASE_URL`/`SQL_FILE` checks per the documented ordering constraint. Line 91: `echo "Import complete: loaded ${SQL_FILE} into ${TARGET_DB}."` where `TARGET_DB="$(derive_target_db "${CLOUDSQL_DATABASE_URL}")"` (line 74) — the same value the guard derived, not a separate literal. `db-export-cloudsql.sh` carries the symmetric change (line 13). |
| 2 | A repo-wide search for the real project id, project number, and production hostname across scripts, both CI workflows, and docs returns zero committed hits | ✓ VERIFIED | Independently re-ran (not trusting SUMMARY): `git grep -nE 'example-project-000000\|000000000000\|riverbendfc\|futbold-runtime@[a-z]\|futbold-deployer@[a-z]' -- . ':!.planning'` → 0 hits. Broader filesystem grep across the whole working tree (including untracked files) for the same three literal shapes found matches only under `.planning/` (deliberately excluded per D-01 — historical record, git history untouched) and nowhere else. |
| 3 | `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml` each complete a successful deploy, sourcing identity from env vars / GitHub repo variables instead of literals | ✓ VERIFIED | `deploy-cloudrun.sh`: read in full — every one of the 7 previously-hardcoded values now resolves from config (`PROJECT_ID`, `RUNTIME_SA`, `SQL_INSTANCE_CONN`, `BACKEND_URL`, `FRONTEND_URL` required; `REGION`, `BACKEND_SERVICE`, `FRONTEND_SERVICE`, `AR_REPO_NAME`, `VITE_API_URL` defaulted; `REPO` derived). Proven byte-identical to HEAD via `deploy-cloudrun-resolution.test.sh`, independently re-run: 39/39 pass. `ci-cloudrun.yml`: read in full — `env:` block resolves entirely from `secrets.*`/`vars.*` exactly matching plan 79-04's naming contract; the double Cloud SQL hardcode (env-block literal + independent inline `--set-cloudsql-instances` literal) collapsed to one source (`env.SQL_INSTANCE_CONN`, one occurrence in the file); preflight step blocks before build on any empty value. Live proof: GitHub Actions run `31260616734` on "Cloud Run CI/CD", conclusion `success` at `headSha ff927dd` (current HEAD) — all 4 jobs passed, preflight ran and passed, `--min-instances=1` and `--port=80` both present in the deploy log, post-deploy `curl` to both custom-domain URLs returned `200` (frontend) and `401` (backend, correct unauthenticated response). `deploy-cloudrun.sh` was deliberately *not* live-deployed a second time, per D-08's explicit "one production exposure" design — its byte-identical-capture proof is the accepted substitute. |
| 4 | Setup steps for every new required env var / repo variable are documented | ✓ VERIFIED | `docs/CLOUD-RUN-SETUP.md` § A-8 read in full: all 5 secrets and 5 variables from the naming contract are documented with one-line descriptions, correctly split into Secrets/Variables tables; `gh` CLI block covers every name (reading from the A-1 preamble, not restated literals); `gcloud` discovery commands given for project number, instance connection name, and service-account addresses; browser route names both tabs. A-1's preamble covers every local script's required variables. `docs/DB-MIGRATION.md` carries its own D-06 preamble. Both docs verified free of real identity literals. |

**Score:** 4/4 truths verified, 0 present-but-behavior-unverified.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/deploy-cloudrun.sh` | Parameterized, byte-identical emitted command line | ✓ VERIFIED | Read in full; matches 79-01 naming contract exactly |
| `scripts/db-import-cloudsql.sh` | Required `SQL_INSTANCE_CONN`, guard-derived report line | ✓ VERIFIED | Read in full |
| `scripts/db-export-cloudsql.sh` | Symmetric required `SQL_INSTANCE_CONN` | ✓ VERIFIED | Read in full |
| `scripts/bootstrap-gcp.sh` | Required PROJECT_ID/GITHUB_REPO/APEX_DOMAIN, renamed SA vars | ✓ VERIFIED | Read in full; `RUNTIME_SA_NAME`/`DEPLOYER_SA_NAME` used at all 9 composition sites, no collision with deploy script's `RUNTIME_SA` |
| `scripts/lib/confirm-target.sh` | AR-78-05 closed, accurate `%40` message, boundary rule unchanged | ✓ VERIFIED | Read the discriminator branch directly; matches D-09 exactly |
| `.github/workflows/ci-cloudrun.yml` | Full `secrets.*`/`vars.*` resolution, single SQL-instance source, preflight | ✓ VERIFIED | Read in full; matches 79-04 naming contract exactly, including the amended D-05 split (`GCP_AR_REPO_NAME` bare name, `GCP_SQL_INSTANCE_CONN` a secret) |
| `docs/CLOUD-RUN-SETUP.md` | Full config contract, CLI+browser, no real identity | ✓ VERIFIED | Read in full |
| `docs/DB-MIGRATION.md` | D-06 preamble, guard section untouched | ✓ VERIFIED | Confirmed `git diff` history shows guard section only touched by 79-02, not 79-05 |
| `scripts/__tests__/deploy-cloudrun-resolution.test.sh` | Committed regression suite, synthetic values only | ✓ VERIFIED | Ran directly: 39/39 pass; zero real-identity grep hits |
| `scripts/__tests__/identity-scrub.test.sh` | Pattern-based regression gate, proven teeth, disclosed gap | ✓ VERIFIED | Ran directly: 45/45 pass; each of 4 patterns independently confirmed to fire on synthetic strings and stay silent on real files and on this phase's own parameterized forms |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `local/deploy.env` | `deploy-cloudrun.sh` config resolution | `MANAGED_VARS` save/restore around `source` | ✓ WIRED | Read the resolution block directly (lines 19-45); shell-wins precedence confirmed by the D-03 test case in `deploy-cloudrun-resolution.test.sh` |
| `secrets.GCP_SQL_INSTANCE_CONN` | `--set-cloudsql-instances` | `env.SQL_INSTANCE_CONN`, single occurrence | ✓ WIRED | Confirmed exactly one consumption site (line 159 of `ci-cloudrun.yml`) — the double-hardcode trap named in the plan's threat model is closed |
| `secrets.GCP_DEPLOYER_SA` | `google-github-actions/auth` | direct `service_account:` reference | ✓ WIRED | Line 122; matches the existing `secrets.GCP_PROJECT_NUMBER` precedent pattern at line 121 |
| preflight step | build/deploy steps | ordering | ✓ WIRED | Confirmed via file read: "Verify required repository configuration" is the first step after checkout, before auth/build/deploy |
| documented setup steps | live deploy | operator-created repo config | ✓ WIRED | Live run `31260616734` succeeded at `headSha ff927dd`, proving the documented A-8 steps produced a working configuration |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| `confirm-target.test.sh` green, AR-78-05 closed | `bash scripts/__tests__/confirm-target.test.sh` | 124 passed, 0 failed | ✓ PASS |
| `deploy-cloudrun-resolution.test.sh` proves byte-identical resolution | `bash scripts/__tests__/deploy-cloudrun-resolution.test.sh` | 39 passed, 0 failed | ✓ PASS |
| `identity-scrub.test.sh` has genuine teeth | `bash scripts/__tests__/identity-scrub.test.sh` | 45 passed, 0 failed (each pattern independently confirmed to fire on synthetic offenders and stay silent on negative controls) | ✓ PASS |
| `db-migration.integration.test.sh` genuinely ran (Docker up, not skipped) | `bash scripts/__tests__/db-migration.integration.test.sh` | 70 passed, 0 failed — re-run independently in this verification, Docker confirmed up first | ✓ PASS |
| `docs/DB-MIGRATION.md` KNOWN LIMITATION claim removed | `grep -c "KNOWN LIMITATION" docs/DB-MIGRATION.md` | 0 hits; `%40` message present at line 234 | ✓ PASS |
| `docs/CLOUD-RUN-SETUP.md` false portability caveat removed | `grep -n "Project portability" docs/CLOUD-RUN-SETUP.md` | 0 hits | ✓ PASS |
| `backend/README.md` no real hostname | `grep -n "riverbendfc\|example-project-000000" backend/README.md` | 0 hits | ✓ PASS |

### Adversarial Checks (per orchestrator's explicit skepticism directive)

- **Scrub gate's disclosed hostname gap is honest.** `identity-scrub.test.sh` is pattern-based and its own header states plainly it does not cover production hostnames (they have no structural signature to pattern-match). Confirmed this disclosure is accurate — the gate's 4 patterns (service-account address, Cloud SQL instance connection shape, Artifact Registry path, numeric project number) genuinely cannot catch an arbitrary hostname string. Criterion 2 ("zero committed hits" including hostnames) is *not* proven by this gate — it is proven by the one-time repo-wide search recorded in 79-05-SUMMARY.md and independently re-verified in this report. That search is honest evidence: it is a real `grep`/`git grep` over the actual real hostname string, not a proxy. Both project id and hostname zero-hit claims hold on independent re-verification.
- **Gate teeth independently re-confirmed, not trusted from SUMMARY.** Re-ran `identity-scrub.test.sh` directly; its own negative-control and positive-fire assertions passed, and I independently traced each of the 4 regex patterns by hand against the synthetic strings in the suite to confirm they are not tautological.
- **`docs/CLOUD-RUN-SETUP.md` § A-8 checked against the three operator-found defects.** All three (hardcoded `us-central1` in the `gh` block, silent branding-variable overwrite risk, missing `gh` CLI prerequisite) are fixed in the current file: the `gh secret set`/`gh variable set` block now reads `${PROJECT_ID}`/`${REGION}`/`${SQL_INSTANCE_CONN}`/etc. from the A-1 preamble rather than hardcoded values; an explicit "⚠ Existing deployment: stop here" warning gates the branding-variable block; a `gh auth login`/`gh auth status` prerequisite section with the admin-scope trap is present before the CLI block. The A-1 "one place to edit" promise holds for every identity value (`PROJECT_ID`, `RUNTIME_SA`, `DEPLOYER_SA`, `SQL_INSTANCE_CONN`, `BACKEND_URL`, `FRONTEND_URL`) — verified by reading every command block in the document and confirming each references the preamble variable rather than restating a literal.
- **Minor, non-blocking doc-quality note (not a phase must-have, pre-dates this phase, not scrubbed by 79-05 because it isn't an identity value):** `docs/CLOUD-RUN-SETUP.md` line 224/502-ish states "Both services are deployed at `--min-instances=0` (scale-to-zero)," which is stale — the backend has run `--min-instances=1` (always-warm) since the Phase 63-65 "RUN-04" reconsideration, and both `deploy-cloudrun.sh` and `ci-cloudrun.yml` correctly emit `--min-instances=1` for the backend. Confirmed via `git log` that this line predates every phase-79 commit — it is not something this phase introduced or was asked to fix (region/instance-topology accuracy is out of OPS-15/OPS-16's scope), and `--min-instances=0`/`us-central1` are not identity values under D-02, so this does not affect the zero-hit criterion. Flagging for awareness only; does not block this verification.
- **Region literal convenience, not a violation.** Several ancillary command blocks (A-3, A-6, B-2, B-3, Troubleshooting) hardcode the region as `us-central1` rather than `${REGION}`, unlike the identity values which are consistently parameterized. `REGION` is explicitly classified as a *defaulted shape* value under D-02/the naming contract (not required identity), and `us-central1` is not a real, secret-bearing identifier — so this does not violate the OPS-16 zero-hit criterion. It is a minor "one place to edit" convenience gap for an operator who deliberately picks a non-default region, not a must-have failure.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| OPS-15 | 79-02, 79-03, 79-05 | Cloud SQL instance/database name from config | ✓ SATISFIED | Verified directly in `db-import-cloudsql.sh`/`db-export-cloudsql.sh`; `.planning/REQUIREMENTS.md` checkbox and traceability table both show Complete |
| OPS-16 | 79-01, 79-03, 79-04, 79-05 | Repo-wide identity scrub, both deploy paths still work | ✓ SATISFIED | Verified via zero-hit search, byte-identical local script proof, and live CI deploy; `.planning/REQUIREMENTS.md` shows Complete |

No orphaned requirements — `.planning/REQUIREMENTS.md`'s Phase 79 mapping (OPS-15, OPS-16) matches exactly what the five plans claim.

### Anti-Patterns Found

None blocking. No `TBD`/`FIXME`/`XXX` markers found in any file this phase modified. No stub implementations, no empty handlers, no hardcoded empty data flowing to output.

### Process Note (not a phase-goal gap)

`.planning/ROADMAP.md`'s Phase 79 checkbox is still `[ ]` at verification time — this is the well-documented "phase completion is not automatic" behavior (see CLAUDE.md), not a defect in this phase's work. `REQUIREMENTS.md` is correctly updated. The two folded todos (`2026-08-02-parameterize-cloudsql-instance-and-database.md`, `2026-08-06-db-name-at-sign-misleading-abort.md`) remain in `todos/pending/` awaiting the phase-completion housekeeping step, exactly as 79-05-SUMMARY.md states. This does not affect the pass verdict — it is process bookkeeping that occurs after verification, not part of the goal itself.

### Human Verification Required

None. D-08's live-deploy proof already occurred as part of plan 79-05's blocking human checkpoints (Task 4: repository secrets/variables created and independently re-verified via `gh variable list`/`gh secret list`; Task 5: live `workflow_dispatch` run `31260616734`, conclusion `success`, post-deploy traffic checks passed) — this is direct evidence, not a SUMMARY claim, and the orchestrator independently re-confirmed the GitHub Actions run status before this verification began.

### Gaps Summary

No gaps. All four ROADMAP success criteria are independently verified against the live codebase (not SUMMARY claims): the code artifacts exist, are substantive, are wired correctly, resolve real (non-hardcoded) values, and — for the deploy path — were proven both by a byte-identical local capture and by a real, successful, currently-HEAD-matching production CI/CD dispatch. All three regression suites this phase introduced or extended (`confirm-target.test.sh` 124/124, `deploy-cloudrun-resolution.test.sh` 39/39, `identity-scrub.test.sh` 45/45) were re-run directly in this verification session and pass. The Docker-backed `db-migration.integration.test.sh` (70/70) was also re-run directly, not assumed. The repo-wide zero-hit search was independently re-executed and confirms zero real identity literals remain outside `.planning/`'s deliberately-preserved historical record.

---

*Verified: 2026-08-08*
*Verifier: Claude (gsd-verifier)*
