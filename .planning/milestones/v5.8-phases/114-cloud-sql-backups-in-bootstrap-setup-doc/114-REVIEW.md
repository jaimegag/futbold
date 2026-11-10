---
phase: 114-cloud-sql-backups-in-bootstrap-setup-doc
reviewed: 2026-10-04T00:00:00Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - docs/CLOUD-RUN-SETUP.md
  - scripts/bootstrap-gcp.sh
findings:
  critical: 0
  warning: 1
  info: 1
  total: 2
status: issues_found
---

# Phase 114: Code Review Report

**Reviewed:** 2026-10-04
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Narrative Findings (AI reviewer)

## Summary

Reviewed the phase diff (`5a59519e^..HEAD`) for `scripts/bootstrap-gcp.sh` (one flag plus a
three-line comment in §7) and `docs/CLOUD-RUN-SETUP.md` (A-2 table row, the verify block, the
edited "edition not supported" troubleshooting row, and the new `enabled: false` row). I checked
the result against the locked decisions D-01..D-09 and did not flag anything they make deliberate,
such as the verify block's placement in A-2, the lack of a dollar figure, the lack of a restore
section, and the lack of a guard over the script.

What I checked and found correct:

- **The script comment's central claim is true.** It says the flag is "NOT redundant", because
  `--help` says backups are on by default but a create with no backup flag sends no backup
  config. I checked this against the installed Google Cloud SDK 569.0.0 source. `--help` really
  does say "Enables daily backup. Enabled by default". But
  `api_lib/sql/instance_prop_reducers.py:181-192` (`BackupConfiguration`) returns `None` when no
  backup argument is given and `backup_enabled` is truthy, so the create request carries no
  `backupConfiguration`. Lines 216-218 set `enabled = True` whenever `--backup-start-time` is
  passed, on both the create path and the patch path (`command_lib/sql/instances.py:656-667` and
  `:880-891`). That means both `--backup-start-time=10:00` alone in `create` and the documented
  `patch` command turn backups on.
- **Retention.** "Default 7 retained" matches `--retained-backups-count` help for the Enterprise
  edition (Enterprise Plus defaults to 15). The script pins `--edition=ENTERPRISE`, so 7 is right.
- **Flag spelling** (`--backup-start-time=10:00`) is the same in the script, the A-2 table, the
  manual-create fallback and the patch row. `bash -n scripts/bootstrap-gcp.sh` exits 0.
- **Links.** The `[Troubleshooting](#troubleshooting)` anchor resolves to `## Troubleshooting`
  (line 579). The cited `scripts/db-export-cloudsql.sh` and `docs/DB-MIGRATION.md` both exist.
  `bash scripts/__tests__/doc-links.test.sh` prints "Results: 6 passed, 0 failed" on a clean
  working tree. This is not the D-09 throwaway-worktree run; that one is still the executor's job.
- **No stale claims elsewhere.** No other doc in `docs/` or `README.md` mentions backups, so
  nothing says otherwise.

There are no critical issues. One warning: the troubleshooting cell this phase edited still tells
the operator to "re-run" a script that cannot be re-run. One info item, about the stated wait
time.

## Warnings

### WR-01: Edited troubleshooting row says "re-run it", but a re-run of `bootstrap-gcp.sh` aborts before it reaches the Cloud SQL step

**File:** `docs/CLOUD-RUN-SETUP.md:584` (same root: `docs/CLOUD-RUN-SETUP.md:69`; `scripts/bootstrap-gcp.sh:2,40-46`)

**Issue:** This phase edited the Fix cell of the "edition not supported" row. That cell still
opens with "`bootstrap-gcp.sh` already includes `--edition=ENTERPRISE` — re-run it."

The script runs under `set -euo pipefail` (line 2). Its first non-idempotent call is
`gcloud iam service-accounts create` (lines 40-46). If an earlier run failed at §7 (Cloud SQL),
steps 4-6 had already succeeded. A re-run then exits non-zero at line 40 with "Service account …
already exists", long before line 122 is reached. Following "re-run it" therefore never creates
the instance. Line 69 ("idempotent re-runs are safe for most steps") rests on the same mistaken
assumption: only steps 1-3 are safe to repeat.

The defect predates this phase. I'm flagging it because this phase rewrote the cell, and because
the new backups row and the verify block both point the operator into this table. The manual
`create` command later in the same cell does work and now carries the backup flag, so the
operator does have a path. The leading instruction just sends them down a dead end first.

**Fix:** Make the manual command the primary fix and correct the idempotency claim:

```markdown
| ... | ... | A re-run of `bootstrap-gcp.sh` stops at step 4 (the service accounts already exist), so create the instance manually: `gcloud sql instances create futbold-db --database-version=POSTGRES_16 --tier=db-f1-micro --edition=ENTERPRISE --region=us-central1 --backup-start-time=10:00 --project="${PROJECT_ID}"` |
```

and at line 69: "The script performs all infrastructure provisioning in a single run. It is
**not** re-runnable: under `set -e` it stops at the first resource that already exists."

## Info

### IN-01: "Up to about 24 hours" may understate the wait for the first backup

**File:** `docs/CLOUD-RUN-SETUP.md:101`

**Issue:** D-03 locks the "up to ~24h" wording, so this is a precision note, not a defect. In
Cloud SQL, `startTime` is the start of a backup *window*. The documented window for automated
backups is about four hours, and the backup can start anywhere inside it. An instance created just
after 10:00 UTC can therefore go about 24 to 28 hours before `gcloud sql backups list` shows
anything. An operator checking at hour 25 could read "no backups" as a fault, even though the doc
says an empty list is expected until the first run. The authoritative signal is still the
`describe` check (`enabled: true`), so the impact is low.

**Fix (optional):** "The first backup runs in the next backup window, which opens at 10:00 UTC and
lasts a few hours, so allow up to about a day and a few hours after the instance is created."

---

_Reviewed: 2026-10-04_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
