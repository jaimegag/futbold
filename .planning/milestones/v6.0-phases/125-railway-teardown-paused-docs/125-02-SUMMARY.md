---
phase: 125-railway-teardown-paused-docs
plan: 02
subsystem: infra
tags: [railway, cloud-run, teardown, github-secrets, dns]
requires:
  - phase: 125-railway-teardown-paused-docs
    provides: "Plan 01: docs/RAILWAY-TEARDOWN.md runbook and the paused docs, committed before anything was deleted"
provides:
  - "Live Railway teardown executed by the operator and proven with read-only checks (SC4; OPS-21, OPS-22)"
  - "Pre-flight and post-teardown evidence lines (status codes, counts and secret names only)"
affects: [125 phase verification, /gsd-verify-work 125]
status: complete
commits: 0
plan_head_before: d443de46117c6f2d46942c74d4db7150764abd99
plan_head_after: d443de46117c6f2d46942c74d4db7150764abd99
actuals:
  tokens: 1500
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: ["same read-only probe run before and after a one-way operator step, so the change is observed and nothing else moves"]
key-files:
  created: []
  modified: []
key-decisions:
  - "SC4's $0 plan is recorded as cancelled-and-lapsing, with $0 effective 2026-10-28, not as already $0 (operator reply, item b)"
requirements-completed: [OPS-21, OPS-22]
duration: operator-gated
completed: 2026-10-20
---

# Phase 125 Plan 02: Operator Railway Teardown Summary

**The operator deleted the Railway project, the `RAILWAY_TOKEN` secret, the GitHub App access and the Railway DNS records. Read-only probes show the token gone at both scopes, the five `GCP_*` secrets and the `production` environment intact, and Cloud Run still answering backend `401` and frontend `200`. The Railway plan is cancelled but still billed until 2026-10-28.**

No repo file changed in this plan, so it made no per-task commits. The only commit is the metadata commit for this SUMMARY and the state files.

## Pre-flight

Task 1 (tracer), run before the one-way step, verbatim:

```
PREFLIGHT railway_token_repo=present railway_token_env=absent gcp_secrets=5/5 production_env=yes backend=401 frontend=200
PREFLIGHT_OK
```

Non-vacuity holds: the token was present before the teardown, so its later absence is a real change.

## Operator teardown

Task 2 verify, verbatim:

```
SECRETS: GCP_DEPLOYER_SA GCP_PROJECT_ID GCP_PROJECT_NUMBER GCP_RUNTIME_SA GCP_SQL_INSTANCE_CONN
TOKEN_GONE_OK
```

The `SECRETS:` line lists exactly the five `GCP_*` names. Claude ran no teardown step; the operator ran runbook steps 0 to 4. Teardown confirmed by the operator reply on 2026-10-20.

Operator confirmations, as counts and yes/no answers (no hostnames, no project name):

| Item | Answer |
|------|--------|
| (a) Project gone from the Railway dashboard | yes |
| (b) Billing | plan cancelled; paid subscription stays active until the end of the current period, 2026-10-28; lapses to $0 on that date with no further action |
| (c) Railway domains recorded in step 0 | 2 |
| (c) DNS records deleted (CNAME plus TXT) | 4 |
| (c) Deleted records ending `.googlehosted.com` | none |
| (d) Railway GitHub App no longer lists the repository | yes |

(c) is consistent: 2 domains, each with one CNAME and one TXT record, is 4 records (T-125-05). Because no deleted record was a Cloud Run record, T-125-06 is held by the health check below.

**SC4 status, stated honestly.** The "$0 plan" clause holds as cancelled-and-lapsing. The Railway project is gone and nothing new accrues, but billing is not at $0 today: it reads $0 effective 2026-10-28. This is carried as a named residual in Notes.

## Post-teardown health

Task 3 verify, run by the orchestrator and re-run fresh by this executor on 2026-10-20 (same output both times), verbatim:

```
TEARDOWN_HEALTH railway_token_repo=absent railway_token_env=absent gcp_secrets=5/5 production_env=yes backend=401 frontend=200
TEARDOWN_HEALTH_OK
```

The line matches the pre-flight baseline except for the token, which went from present to absent. Backend `401` and frontend `200` show that no live Cloud Run DNS record went with the Railway ones (D-04), and the assertion that no repo file outside `.planning/` is modified or untracked passed.

## Notes

1. **Residual (named): confirm the Railway billing page shows no plan after 2026-10-28.** The cancellation is in place, but the subscription is paid through 2026-10-28, so SC4's "$0 plan" cannot be observed before then. No action is needed on that date other than looking. If the page still shows a plan or usage after it, cancel again.
2. **The Railway-created ` / production` environment is gone.** At planning time the repository had two environments; the GitHub environments API now returns exactly one, `production`, which both deploy jobs use. Whether the project delete removed it or the operator did was not asked, and it does not matter: the outcome is the one the runbook allows.
3. **Nothing pushed, nothing dispatched.** Neither `ci-railway.yml` nor `ci-cloudrun.yml` was run, and `phase.complete` was not run; the orchestrator closes the phase after verification.
4. **T-125-09 stays accepted.** The Railway Postgres was deleted without an export, per the operator decision of 2026-10-17. Cloud SQL holds the real data, and runbook step 5 plus `docs/DB-MIGRATION.md` rebuild Railway if it is ever restarted.

## Deviations from Plan

None - plan executed exactly as written. The one wording point is item (b): the plan's must-have says "$0", and the operator reported cancelled-and-lapsing to $0 on 2026-10-28. It is recorded as that, with the residual in Notes, rather than rounded up to "$0 now".

## Known Stubs

None.

## Threat Flags

None. Read-only probes and an operator checkpoint; no new endpoint, auth path, file access or schema change.

## Issues Encountered

None.

## User Setup Required

None remaining. The operator's dashboard, DNS and GitHub actions (the plan's `user_setup`) are done.

## Next Phase Readiness

Phase 125 has both plans executed. Ready for phase verification. SC4 reads fully green on the live account from 2026-10-28; until then it is "cancelled, lapsing" (Notes item 1).

---
*Phase: 125-railway-teardown-paused-docs*
*Completed: 2026-10-20*

## Self-Check: PASSED

- FOUND: the three evidence lines above match the orchestrator's captured output and the fresh re-run
- No per-task commits exist for this plan by design (`commits: 0`, no repo file changed outside `.planning/`)
