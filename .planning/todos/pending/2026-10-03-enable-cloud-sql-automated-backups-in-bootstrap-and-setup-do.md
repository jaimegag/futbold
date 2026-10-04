---
created: 2026-10-04T02:09:17.358Z
title: Enable Cloud SQL automated backups in bootstrap and setup doc
area: tooling
severity: major
resolves_phase: 114
files:
  - scripts/bootstrap-gcp.sh:119-124
  - docs/CLOUD-RUN-SETUP.md:57-114
  - docs/CLOUD-RUN-SETUP.md:556
---

## Problem

The live Cloud SQL instance `futbold-db` had **no automated backups** (fixed live 2026-10-04 —
see the end of Solution). Found 2026-10-03 with
`gcloud sql instances describe futbold-db --format="yaml(settings.backupConfiguration)"`, which
returned `enabled: false`. The defaults are present but unused: `retainedBackups: 7`
(`retentionUnit: COUNT`), `startTime: 10:00` (UTC), `transactionLogRetentionDays: 7`.

This came up while reviewing Google's notice that the Backup and DR Service API will be
auto-enabled from 2026-10-21 in every project with Cloud SQL active. **The notice itself needs no
action.** Enabling the API costs nothing until a backup vault or plan is created. Backup and DR is
also separate from Cloud SQL's own automated backups, and is out of proportion for this app.

Root cause: `scripts/bootstrap-gcp.sh:119` runs `gcloud sql instances create` with no backup
flags. Rebuilding the project from that script would leave backups off again. The manual
`gcloud sql instances create` fallback in the troubleshooting table (`docs/CLOUD-RUN-SETUP.md:556`)
is missing the flag too.

## Solution

1. In `scripts/bootstrap-gcp.sh`, add `--backup-start-time=10:00` to the
   `gcloud sql instances create` command. This turns on daily backups and keeps the default 7
   retained.
2. In `docs/CLOUD-RUN-SETUP.md`:
   - Add a note at A-2 or A-3 saying that bootstrap turns on automated backups, plus a verify step
     with expected output. Run `gcloud sql instances describe futbold-db --format="yaml(settings.backupConfiguration)"`
     and expect `enabled: true`. After the first 10:00 UTC run,
     `gcloud sql backups list --instance=futbold-db` should list a backup.
   - Add the same flag to the manual `create` command in the troubleshooting row at line 556.
   - Optionally, add a short "turn on backups for an existing instance" entry. That's the
     operator command below.

**Out of scope:**

- **Point-in-time recovery (PITR):** turning it on may restart a Postgres instance, and it adds
  log storage. A daily backup is proportionate for this app.
- **Backup and DR vaults.**
- **Any test or guard over the script:** see CLAUDE.md calibration rule 1.

**Live remediation is run by the operator and is not part of this todo.** First take a current
copy with `bash scripts/db-export-cloudsql.sh`, then run
`gcloud sql instances patch futbold-db --backup-start-time=10:00`.

**Live remediation DONE 2026-10-04 (operator-run).** Pre-patch export:
`local/cloudsql-export-20261004.sql` (12 tables, complete). After the patch, `describe` reads
`enabled: true`, `retainedBackups: 7`, `startTime: 10:00`. Only the script and doc fix remain.

Verification: `bash scripts/__tests__/doc-links.test.sh` should stay green if any cited paths
change.
