---
phase: 130-backend-upgrade
plan: 04
subsystem: infra
tags: [cloud-run, deploy, spring-boot, flyway, r2, live-verification]
status: complete

requires:
  - phase: 130-backend-upgrade
    provides: Plans 01-03 (Spring Boot 3.5.16 parent, explicit bumps, netty-nio-client exclusion, rescan record, brotli-libs Dockerfile line)
provides:
  - One Cloud Run CI/CD workflow_dispatch run on the pushed commit, all four jobs green
  - Startup evidence that the live revision booted on Spring Boot 3.5.16 at Flyway V18
  - Operator approval of the live manager flows and an R2 photo re-upload
affects: [131, 132]

actuals:
  tokens: 1800   # chars/4 over the realized diff (this SUMMARY only; no code changed)
  tasks: 3
  commits: 0
plan_head_before: f468e8a55e9509d6b8d8ca1f85a79f6d47dfedf6
plan_head_after: f468e8a55e9509d6b8d8ca1f85a79f6d47dfedf6

key-files:
  created:
    - .planning/phases/130-backend-upgrade/130-04-SUMMARY.md
  modified: []

key-decisions:
  - "D-09 held: one push of main and one Cloud Run dispatch at the end of the phase; ci-railway.yml was not dispatched and no workflow file was edited"

requirements-completed: [DEP-01]  # DEP-02 was completed by Plan 03

duration: one interactive session plus operator check
completed: 2026-10-27
---

# Phase 130 Plan 04: Cloud Run deploy of the upgraded backend Summary

The upgraded backend (Spring Boot 3.5.16, explicit bumps, netty-nio-client excluded, brotli-libs patched) is live on Cloud Run from the pushed tree: all four CI jobs green, the new revision booted at Flyway V18, and the operator approved login, roster, tournament, match and an R2 photo re-upload on production.

## Provenance

pushed_sha: f468e8a55e9509d6b8d8ca1f85a79f6d47dfedf6

- Push: `git push origin main` moved `fd6251fe..f468e8a5`, main only, not forced. The sha was read from origin/main right after the push and saved to `local/130/pushed_sha.txt`.
- Run: `gh workflow run ci-cloudrun.yml --ref main`, Cloud Run only.
  - Run id: 40271157275
  - URL: https://github.com/jaimegag/futbold/actions/runs/40271157275
  - headSha: f468e8a55e9509d6b8d8ca1f85a79f6d47dfedf6 (equals the pushed sha)
  - Event: workflow_dispatch
- `ci-railway.yml` was not dispatched, and no Railway CI/CD run exists for the sha.

## What was done

### Task 1 (checkpoint:human-action, interactive session)
Pushed main and dispatched the Cloud Run workflow once, as above. The headless executor did neither.

### Task 2 (auto, run by the interactive session)
Run conclusions, verbatim:

```
Cloud Run CI/CD|workflow_dispatch|success|deploy=success,test-backend=success,test-frontend=success,test-scripts=success
DEPLOY_RUN_OK
```

Startup check of the newest ready revision, the only lines quoted from its log:

```
:: Spring Boot ::               (v3.5.16)
Successfully validated 18 migrations
Current version of schema "public": 18
Started FutboldApplication in 20.285 seconds
log lines: 43
STARTUP_V18_OK
```

deploy=success means the revision became ready, which Spring only reaches after Flyway validation and Hibernate's ddl-auto=validate succeed. The check found no Flyway, schema-validation or startup-failure error line. The raw log stayed in `local/130/` (gitignored) and was not opened or quoted here.

### Task 3 (checkpoint:human-verify, operator)
On 2026-10-27 the operator typed "approved" for steps 1 to 5 against production (the operator first asked whether the target was production; it was confirmed before approval):
1. Login, landing on `/roster`.
2. `/roster` rows and avatars render.
3. One tournament detail page loads.
4. One match detail page loads.
5. R2 photo re-upload of an existing player's photo (the D-07 check of the transport after the netty exclusion): the dialog saved without error and the photo rendered after a reload.

## Verification

- Task 2 verify output as quoted above: exact four-success conclusions line, `DEPLOY_RUN_OK`, `STARTUP_V18_OK`.
- Operator approval for the live steps (Task 3).
- `bash local/129-value-gate.sh` is run before the SUMMARY commit (see the commit).

## Deviations from Plan

None, apart from one note: the deployed image also carries Plan 03's user-authorized Dockerfile change (`RUN apk upgrade --no-cache brotli-libs`, CVE-2026-111497), which Plan 03's summary flagged for this deploy. It was built in the same run; no separate action was needed.

No auth gates. No tracked files changed besides this SUMMARY and the planning state files.

## Known Stubs

None.

## Threat Flags

None. The deploy added no endpoint, auth path or schema change; no GCP identity value is written in this record.

## Self-Check: PASSED

- `local/130/pushed_sha.txt` holds the pushed sha; the `pushed_sha:` line above matches it.
- The pushed sha is on origin/main and an ancestor of HEAD (verified before commit).
