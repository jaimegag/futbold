---
phase: 140-verification-records-postgres-18-assessment
plan: 02
subsystem: infrastructure
tags: [postgres, cloud-sql, assessment, ops-29]

requires: []
provides:
  - 140-PG18-ASSESSMENT.md, the OPS-29 Postgres 16 to 18 assessment ending in NO-GO
  - Revisit-trigger todo 2026-11-20-revisit-postgres-18-upgrade.md (resolves_phase null)
  - Folded todo 2026-11-12-explore-coordinated-postgres-18-upgrade.md closed
affects: [future Postgres upgrade milestone (backstop 2028-03-01)]

actuals:
  tasks: 2
  commits: 3

plan_head_before: cdf92ed6
plan_head_after: cc055caf
commits: 3

tech-stack:
  added: []
  patterns: []

key-files:
  created:
    - .planning/phases/140-verification-records-postgres-18-assessment/140-PG18-ASSESSMENT.md
    - .planning/todos/pending/2026-11-20-revisit-postgres-18-upgrade.md
  modified: []

key-decisions:
  - "NO-GO under D-11: no 17/18 feature this app uses, no tier price change, 16 community-supported to 2028-11-09 and outside Cloud SQL charged extended support until 2029-02-01"
  - "Revisit trigger, whichever first: a Cloud SQL 16 support date/charge change, a 2028-03-01 backstop, a needed feature, or a dependency dropping 16"

requirements-completed: [OPS-29]

status: complete
---

# Phase 140 Plan 02: Postgres 18 Assessment Summary

The OPS-29 assessment inventories the six places that must move together, probes Cloud SQL read-only, checks tooling against desk sources, and ends in NO-GO. Nothing was upgraded.

**Decision line (verbatim):** `**Decision:** NO-GO — no feature, cost or support pressure this app feels today outweighs the downtime and the six-place change.`

**Follow-up file:** `.planning/todos/pending/2026-11-20-revisit-postgres-18-upgrade.md`. The plan named `2026-11-19-…`; execution ran on 2026-11-20, so the plan's own execution-date rule set the prefix.

## gcloud commands run (all read-only, all allowed, all exit 0)

1. `gcloud sql instances describe futbold-db --format="json(databaseVersion,databaseInstalledVersion,upgradableDatabaseVersions,settings.tier,settings.edition,region,settings.backupConfiguration.enabled,settings.backupConfiguration.startTime,settings.backupConfiguration.backupRetentionSettings,settings.availabilityType)"`
2. `gcloud sql flags list --database-version=POSTGRES_18 --format="value(name)"` (317 flags)
3. `gcloud sql tiers list --format="value(tier)"` (db-f1-micro listed)

No other gcloud verb was run.

## Key findings

- Cloud SQL offers POSTGRES_18 as an in-place target for this db-f1-micro ENTERPRISE us-central1 instance. 18 is Cloud SQL's default version.
- Cloud SQL dates for 16: extended support (charged) from 2029-02-01, deprecation 2032-02-01. Community final release for 16: 2028-11-09. PostgreSQL 19 was released on 2026-11-19.
- An in-place upgrade makes the instance unavailable for "several minutes", with automatic pre- and post-upgrade backups. A ZONAL instance has no failover.
- Flyway 11.7.2 does not refuse 18. It logs a recommend-upgrade warning above 17.
- The `postgres:18` Docker image moves PGDATA and VOLUME, so compose's mount and 16-era volume need a deliberate migration.

## Deviations

- **The pause.** Execution paused mid Task 1 at the operator's request (connection loss) and resumed in the same session. The evidence gathered before the pause sat in `local/140-02-findings.md`, which was deleted after this SUMMARY was written.
- **Fetching the Cloud SQL docs.** The pages moved to `docs.cloud.google.com`. `cloud.google.com` hung under curl, and a WebFetch subagent was permission-denied. A bounded curl to the new host read all three pages (2026-11-20).
- **The Cloud SQL pricing page was not read.** The assessment says so. The decision does not depend on the price, because the charge starts only on 2029-02-01.
- **A claim corrected before commit.** The uuidv7 row first said "no UUIDs". It was corrected to cite `player_access_tokens.token` (`gen_random_uuid()`, a secret, where random v4 is correct).
- **The D-08 trial did not run**, because the evidence leaned NO-GO. No container was started and no package was installed.

## Verification

DOC_SHAPE_OK, DOC_CLEAN, LEAVE_BEHIND_OK (decision=NO-GO), PG18_TODO_CLOSED, NO_UPGRADE_SHIPPED and FOLLOWUP_CLEAN all printed. In a clean worktree at cc055caf, doc-links printed `Results: 6 passed, 0 failed` and `=== DOC-LINKS PASSED ===`. The working tree is clean, and only the main worktree exists.

## Self-Check: PASSED
