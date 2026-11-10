---
phase: 79-cloud-identity-de-hardcoding
plan: 01
subsystem: infra
tags: [bash, gcp, cloud-run, deploy-script, config-resolution]

# Dependency graph
requires:
  - phase: 78-import-guard-hardening
    provides: "${VAR:?...} required-value preflight idiom, scripts/__tests__/_helpers.sh assert library, confirm-target.test.sh's isolated-copy suite pattern"
provides:
  - "scripts/deploy-cloudrun.sh resolves PROJECT_ID/RUNTIME_SA/SQL_INSTANCE_CONN/BACKEND_URL/FRONTEND_URL from local/deploy.env or the shell, hard-failing when a required value is missing"
  - "The naming contract (required vs defaulted vs derived variable names) that plans 79-02..79-05 must reuse rather than invent alternatives"
  - "scripts/__tests__/deploy-cloudrun-resolution.test.sh — a committed, CI-unwired regression suite pinning the resolution contract"
affects: [79-02, 79-03, 79-04, 79-05, 80]

# Actuals (#2632)
actuals:
  tokens: 5701
  tasks: 2
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "MANAGED_VARS save/restore around an optional `source` — gives shell-exported values precedence over a gitignored config file without special-casing the file's assignment form"
    - "Stub-capture harness (gcloud/docker replaced with printf-%q-logging executables on PATH) to prove byte-identical command-line emission without a real gcloud/docker/network dependency"

key-files:
  created:
    - scripts/__tests__/deploy-cloudrun-resolution.test.sh
  modified:
    - scripts/deploy-cloudrun.sh

key-decisions:
  - "Config-file lookup anchored to SCRIPT_DIR (not the caller's cwd), copying the idiom already used by db-import-cloudsql.sh, so local/deploy.env resolves the same way regardless of the operator's working directory (D-02/T-79-06)"
  - "Shell-wins precedence implemented via an explicit MANAGED_VARS capture/restore loop around `source`, not a plain source — a plain source would let the config file clobber an already-exported value, the opposite of D-03's contract"
  - "REPO derived from REGION+PROJECT_ID+AR_REPO_NAME at use time, never stored — removes the last hardcoded Artifact Registry path literal (D-06)"
  - "D-03 precedence test exercises an isolated copy of the subject script (copied into a mktemp -d tree mirroring <root>/scripts + <root>/local), not this repo's own local/deploy.env — mirrors confirm-target.test.sh's D-12 lone-copy pattern and avoids ever writing test fixtures into the real local/ directory"

patterns-established:
  - "Byte-identical baseline capture (stub gcloud/docker on PATH, printf %q per argument, diffed against a pre-edit baseline) — the mechanism plans 79-02+ should reuse whenever a script's emitted command line must be proven unchanged"

requirements-completed: [OPS-16]

coverage:
  - id: D1
    description: "scripts/deploy-cloudrun.sh resolves every identity value from local/deploy.env or the shell (shell wins), hard-fails before any gcloud/docker call when a required value is missing, echoes the resolved target first, and emits gcloud/docker command lines byte-identical to HEAD's hardcoded output — including --port=80 on the frontend deploy"
    requirement: "OPS-16"
    verification:
      - kind: unit
        ref: "scripts/__tests__/deploy-cloudrun-resolution.test.sh (golden-capture + flag/derivation + preflight + precedence assertions, 39/39 pass)"
        status: pass
    human_judgment: false
  - id: D2
    description: "A committed, DB-free/network-free/gcloud-free regression suite pins the resolution contract (golden command lines, required-var aborts, D-03 precedence) using only synthetic identity values, with zero real GCP identifiers in either changed file"
    requirement: "OPS-16"
    verification:
      - kind: unit
        ref: "bash scripts/__tests__/deploy-cloudrun-resolution.test.sh"
        status: pass
    human_judgment: false

# Metrics
duration: ~35min
completed: 2026-08-07
status: complete
---

# Phase 79 Plan 01: Cloud Identity Resolution Tracer Summary

**Parameterized `scripts/deploy-cloudrun.sh`'s seven hardcoded GCP identity values into a
gitignored-config + shell-precedence resolution chain, proved byte-identical to HEAD's emitted
`gcloud`/`docker` command lines, and pinned the contract with a new 39-assertion regression suite.**

## Performance

- **Duration:** ~35 min
- **Started:** 2026-08-07T21:27:00Z
- **Completed:** 2026-08-07T21:35:05Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- `scripts/deploy-cloudrun.sh` no longer contains any real GCP project id, service account
  address, Cloud SQL instance name, Artifact Registry path, or production hostname — all seven
  now resolve from `local/deploy.env` (gitignored, optional, silent when absent) or the shell,
  with the shell always winning (D-03).
- Five previously-hardcoded values (`PROJECT_ID`, `RUNTIME_SA`, `SQL_INSTANCE_CONN`,
  `BACKEND_URL`, `FRONTEND_URL`) are now required via `: "${VAR:?...}"`, joining the two that
  were already required (`VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL`) — a missing value aborts before
  any `gcloud`/`docker` call, naming the variable (D-02).
- A D-04 resolved-target echo (project id, region, both service names, Cloud SQL instance) now
  prints before the first mutating call, mitigating a stale config file silently retargeting the
  deploy.
- The Artifact Registry path is now derived (`${REGION}-docker.pkg.dev/${PROJECT_ID}/${AR_REPO_NAME}`)
  instead of stored as a literal (D-06); `VITE_API_URL` defaults to `BACKEND_URL` instead of
  duplicating the same literal twice.
- Proved via a stubbed `gcloud`/`docker` capture harness that the rewritten script emits
  **byte-identical** command lines to unmodified HEAD — same 9 invocations, same order, same
  arguments, `--port=80` intact on the frontend deploy (D-08).
- New `scripts/__tests__/deploy-cloudrun-resolution.test.sh` (253 lines, 39 assertions, 0
  failures) pins this contract permanently: the golden command-line block, `--port=80`,
  `--min-instances=1`, `--set-cloudsql-instances`, the derived AR path, the `VITE_API_URL`
  default, all 7 required-var abort paths, and the D-03 shell-vs-config-file precedence
  guarantee — using only synthetic identity values (`synth-project`, `*.example.com`).

## Task Commits

1. **Task 1: One identity path, end to end — config file to emitted gcloud command line, proven
   byte-identical** - `68e76f2` (feat)
2. **Task 2: Pin the resolution contract as a committed regression test using synthetic identity
   values** - `0f91cfd` (test)

## Baseline Capture (redacted)

Captured from unmodified HEAD before any edit (Task 1, step 1), with real identity values
replaced by placeholders. This is the exact 9-line sequence the rewritten script was diffed
against and found byte-identical to:

```
gcloud config set project <PROJECT_ID>
docker build --platform linux/amd64 -t us-central1-docker.pkg.dev/<PROJECT_ID>/futbold/backend:latest backend/
docker push us-central1-docker.pkg.dev/<PROJECT_ID>/futbold/backend:latest
docker build --platform linux/amd64 --build-arg VITE_API_URL=<BACKEND_URL> --build-arg VITE_TEAM_NAME=placeholder-team --build-arg VITE_TEAM_LOGO_URL=https://example.com/logo.png --build-arg VITE_CARD_TEMPLATE_URL= -t us-central1-docker.pkg.dev/<PROJECT_ID>/futbold/frontend:latest frontend/
docker push us-central1-docker.pkg.dev/<PROJECT_ID>/futbold/frontend:latest
gcloud run deploy futbold-backend --image=us-central1-docker.pkg.dev/<PROJECT_ID>/futbold/backend:latest --region=us-central1 --platform=managed --service-account=<RUNTIME_SA> --set-cloudsql-instances=<SQL_INSTANCE_CONN> --set-secrets=DATABASE_JDBC_URL=DATABASE_JDBC_URL:1,ALLOWED_ORIGIN=ALLOWED_ORIGIN:latest,MANAGER_USERNAME=MANAGER_USERNAME:latest,MANAGER_PASSWORD=MANAGER_PASSWORD:latest,VIEWER_USERNAME=VIEWER_USERNAME:latest,VIEWER_PASSWORD=VIEWER_PASSWORD:latest,R2_ACCOUNT_ID=R2_ACCOUNT_ID:latest,R2_ACCESS_KEY_ID=R2_ACCESS_KEY_ID:latest,R2_SECRET_ACCESS_KEY=R2_SECRET_ACCESS_KEY:latest,R2_BUCKET_NAME=R2_BUCKET_NAME:latest,R2_PUBLIC_URL=R2_PUBLIC_URL:latest --set-env-vars=SPRING_PROFILES_ACTIVE=prod --min-instances=1 --max-instances=1 --memory=512Mi --cpu-boost --allow-unauthenticated --project=<PROJECT_ID>
gcloud run deploy futbold-frontend --image=us-central1-docker.pkg.dev/<PROJECT_ID>/futbold/frontend:latest --region=us-central1 --platform=managed --service-account=<RUNTIME_SA> --port=80 --min-instances=0 --max-instances=1 --memory=128Mi --allow-unauthenticated --project=<PROJECT_ID>
gcloud run services describe futbold-backend --region=us-central1 --format=value(status.url) --project=<PROJECT_ID>
gcloud run services describe futbold-frontend --region=us-central1 --format=value(status.url) --project=<PROJECT_ID>
```

The rewritten script, run with the same real values supplied via one-shot environment prefixes
instead of hardcoded literals, produced a byte-for-byte identical capture (`diff` exit 0).

## Naming Contract Adopted (binding for plans 79-02..79-05)

**Required (hard-fail via `: "${VAR:?...}"`, D-02):** `PROJECT_ID`, `RUNTIME_SA`,
`SQL_INSTANCE_CONN`, `BACKEND_URL`, `FRONTEND_URL`, `VITE_TEAM_NAME` (already required),
`VITE_TEAM_LOGO_URL` (already required).

**Defaulted (`${VAR:-default}`):** `REGION` (`us-central1`), `BACKEND_SERVICE`
(`futbold-backend`), `FRONTEND_SERVICE` (`futbold-frontend`), `AR_REPO_NAME` (`futbold`),
`VITE_API_URL` (defaults to `${BACKEND_URL}`), `VITE_CARD_TEMPLATE_URL` (empty, unchanged).

**Derived, never stored:** `REPO="${REGION}-docker.pkg.dev/${PROJECT_ID}/${AR_REPO_NAME}"`.

**New file:** `local/deploy.env` (gitignored via the existing `local/` entry) — operator-created,
documented in plan 79-05. Not created by this plan.

## Files Created/Modified

- `scripts/deploy-cloudrun.sh` — rewrote the Variables block into a config-resolution chain
  (SCRIPT_DIR-anchored optional config load, MANAGED_VARS save/restore for shell precedence,
  required-value preflight, defaulted-shape values, derived REPO, D-04 resolved-target echo);
  every `gcloud`/`docker` invocation body left byte-for-byte untouched.
- `scripts/__tests__/deploy-cloudrun-resolution.test.sh` — new suite (253 lines). Golden capture
  of the full resolved command-line set; explicit `--port=80` / `--min-instances=1` /
  `--set-cloudsql-instances` / derived-AR-path / `VITE_API_URL`-default assertions; a loop over
  all 7 required vars proving each aborts alone with a message naming it and an empty capture
  log; a D-03 precedence pair (config-file-only vs. shell-override) run against an isolated copy
  of the subject script. **Not wired into either CI workflow** — Phase 80 / TEST-05 owns
  orphaned-bash-suite CI wiring; noted here for that phase to pick up.

## Decisions Made

- SCRIPT_DIR/REPO_ROOT resolution copied verbatim from `db-import-cloudsql.sh`'s idiom rather
  than reinvented, so `local/deploy.env` lookup works from any working directory (T-79-06
  mitigation).
- Shell-precedence implemented as an explicit `MANAGED_VARS` capture-before/restore-after loop
  around `source`, not a plain `source` — required because a plain source would let the config
  file clobber a value already exported in the shell, the opposite of D-03.
- Verified empirically that bash's `${!name:-default}` indirect-expansion-with-default form does
  not trip `set -u` when the indirectly-referenced variable is unset, which is what makes the
  capture/restore loop safe to write without per-variable existence checks.
- D-03's precedence test copies the subject script into an isolated `mktemp -d` tree
  (`<tmp>/scripts/deploy-cloudrun.sh` + `<tmp>/local/deploy.env`) rather than writing a fixture
  into this repo's real `local/deploy.env` — mirrors `confirm-target.test.sh`'s D-12 lone-copy
  pattern and keeps the suite from ever touching (or depending on the absence of) an operator's
  real config file.

## Deviations from Plan

None — plan executed exactly as written. Two implementation-detail adjustments surfaced during
verification, both within Task 2's own scope (not scope creep):

1. `_helpers.sh`'s `assert_contains` calls `grep -qF "${needle}"` unquoted-as-option-vulnerable
   when `needle` starts with `--` (e.g. `--set-cloudsql-instances=...`). Two assertions were
   written with a leading space in the needle (`" --set-cloudsql-instances=..."`,
   `" --build-arg VITE_API_URL=..."`) to avoid `grep` interpreting the needle as a flag. No
   change to `_helpers.sh` itself — the existing helper's behavior with a `--`-prefixed needle
   is a known limitation worth flagging for a future suite author, not a bug to fix here.
2. The first draft of the D-03 "config file's project id does not leak through" assertion was
   too broad — it checked the substring never appeared anywhere in stdout, but the config file's
   `SQL_INSTANCE_CONN` value legitimately still contains that substring in case (b) (only
   `PROJECT_ID` was overridden by the shell, not `SQL_INSTANCE_CONN`). Narrowed to check the
   specific `Project ID` echo line instead, which is what D-03 actually claims.

## Issues Encountered

None blocking. Spot-checked the suite's teeth per the plan's acceptance criteria before
finalizing: temporarily reverted `REPO`'s derivation to a stored literal (suite dropped to
37/39) and temporarily changed `--port=80` to `--port=8080` (suite dropped to 38/39), then
restored `scripts/deploy-cloudrun.sh` to the committed state in both cases (confirmed via `diff`
against the pre-edit backup) — neither edit was committed.

## User Setup Required

None yet — `local/deploy.env` creation and documentation is plan 79-05's scope, not this plan's.
An operator running `scripts/deploy-cloudrun.sh` today must still export all 5 newly-required
identity variables (or write `local/deploy.env`) before deploying; the script's abort messages
name each one.

## Next Phase Readiness

- The naming contract above is now binding for plans 79-02 (`db-import-cloudsql.sh`), 79-03/04
  (CI workflow `secrets.*`/`vars.*` split, per the amended D-05), and 79-05 (runbook docs) —
  they must reuse these exact variable names, not invent alternatives.
- The byte-identical stub-capture technique (Task 1 step 1-3) is reusable for any later plan in
  this phase that needs to prove a script's emitted command line is unchanged.
- No blockers. `scripts/deploy-cloudrun.sh` and its new test suite are both committed and green;
  the plan's own verification block (parse, diff-empty, suite exit 0, zero-hit scrub grep,
  exactly the two files touched) all pass as re-checked at the end of this plan.

## Self-Check: PASSED

- FOUND: scripts/deploy-cloudrun.sh
- FOUND: scripts/__tests__/deploy-cloudrun-resolution.test.sh
- FOUND: commit 68e76f2 (Task 1)
- FOUND: commit 0f91cfd (Task 2)

---
*Phase: 79-cloud-identity-de-hardcoding*
*Completed: 2026-08-07*
