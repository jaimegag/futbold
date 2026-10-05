# Phase 114: Cloud SQL Backups in Bootstrap & Setup Doc - Context

**Gathered:** 2026-10-04
**Status:** Ready for planning

<domain>
## Phase Boundary

A GCP project rebuilt from `scripts/bootstrap-gcp.sh` comes up with Cloud SQL daily automated
backups on (`--backup-start-time=10:00`, default 7 retained), and `docs/CLOUD-RUN-SETUP.md` says
bootstrap does this, shows how to verify it, carries the same flag in its manual `create` fallback,
and gives the `patch` command for an instance that already exists with backups off.

Two files change: one shell script line and one live doc. No backend, frontend, schema or workflow
change. No test or guard over the script (CLAUDE.md calibration rule 1 — the flag can only drop via
a deliberate edit to the script itself).

Threat register: this phase takes no untrusted input. A short register of realistic failure modes
is sufficient (CLAUDE.md calibration rule 4) — e.g. a typo in the flag (caught by `bash -n` only
for syntax, so the plan should eyeball the flag spelling against the todo), or a doc citation that
breaks the doc-link gate.

</domain>

<decisions>
## Implementation Decisions

### Script (OPS-19) — locked by ROADMAP/REQUIREMENTS, not re-discussed
- **D-01:** Add `--backup-start-time=10:00` to the `gcloud sql instances create` command in
  `scripts/bootstrap-gcp.sh` (§7, ~line 119). All other flags unchanged. `bash -n` must still exit 0.
  No retention flag — the default 7 is the intent.

### Verify step placement (DOC-24)
- **D-02:** The backups note and verify block live in **A-2**, not A-3. Update the A-2
  "What it does" table's Cloud SQL row to list `--backup-start-time=10:00` (daily automated backups,
  7 retained), then add a short "Verify automated backups" block after the existing ENTERPRISE note.
- **D-03:** The verify block gives: `gcloud sql instances describe futbold-db --format="yaml(settings.backupConfiguration)"`
  with expected output showing `enabled: true` (and `startTime: '10:00'`, `retainedBackups: 7`);
  then a line saying the first backup appears only after the next 10:00 UTC run (up to ~24h), after
  which `gcloud sql backups list --instance=futbold-db` lists a backup. Include `--project="${PROJECT_ID}"`
  consistent with the rest of the doc.
- **D-04:** The verify block says that if `describe` reads `enabled: false`, see Troubleshooting
  (pointer to the D-05 row).

### Existing-instance patch
- **D-05:** Add a **new Troubleshooting table row**: symptom — `describe` shows backups
  `enabled: false` (e.g. an instance created before this phase or by hand); fix —
  `gcloud sql instances patch futbold-db --backup-start-time=10:00 --project="${PROJECT_ID}"`.
  Part A stays about fresh builds only. Taking a `bash scripts/db-export-cloudsql.sh` copy first is
  a reasonable one-clause precaution (it's what the operator did live), at Claude's discretion.
- **D-06:** The existing "edition not supported" troubleshooting row's manual
  `gcloud sql instances create` command gains the same `--backup-start-time=10:00` flag (ROADMAP SC 3).

### Cost note
- **D-07:** One line in the setup doc next to the verify step saying backup storage for a database
  this size is negligible — **no dollar figure** (nothing measured). Do NOT edit
  `docs/CLOUD-RUN-COST.md` (it is a measured-cost document).

### Restore
- **D-08:** Say nothing about restore in this phase. Restore runbook is deferred (see below).

### Verification
- **D-09:** `bash scripts/__tests__/doc-links.test.sh` must print "Results: N passed, 0 failed" in a
  **clean throwaway worktree** (`git worktree add --detach "$(mktemp -d)/check" HEAD`), not the
  working tree (ROADMAP SC 4; CLAUDE.md close-procedure step 4 rationale).

### Claude's Discretion
- Exact prose and heading wording of the verify block, cost line and troubleshooting row.
- Whether the expected-output block shows the full `backupConfiguration` YAML or just the key lines.
- Whether to add a one-line comment above the flag in the script (match surrounding comment density).

### Folded Todos
- **`.planning/todos/pending/2026-10-03-enable-cloud-sql-automated-backups-in-bootstrap-and-setup-do.md`**
  (`resolves_phase: 114`) — the origin of this phase. Live instance was found with
  `enabled: false`; live remediation was done by the operator 2026-10-04 (out of scope here). This
  phase delivers its Solution items 1 and 2, including the "optional" existing-instance patch entry
  (D-05). Close it when the phase completes — this phase goes through UAT, so `close_phase_todos`
  will NOT fire automatically (CLAUDE.md); move it to `completed/` by hand.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements & scope
- `.planning/ROADMAP.md` §"Phase 114" — goal and 4 success criteria
- `.planning/REQUIREMENTS.md` — OPS-19, DOC-24, and the Out of Scope table (PITR, Backup and DR vaults, guard over the script, live remediation)
- `.planning/todos/pending/2026-10-03-enable-cloud-sql-automated-backups-in-bootstrap-and-setup-do.md` — origin todo with the observed `describe` output and defaults

### Files changed
- `scripts/bootstrap-gcp.sh` §7 "Cloud SQL instance" — the `gcloud sql instances create` command
- `docs/CLOUD-RUN-SETUP.md` §A-2 (bootstrap table + ENTERPRISE note) and §Troubleshooting (the "edition not supported" row)

### Project rules
- `CLAUDE.md` §"Calibration" rules 1 and 4 — no guard over the script; short failure-mode register
- `CLAUDE.md` §"Doc-link gate" and close-procedure step 4 — run `doc-links.test.sh` in a clean worktree
- `scripts/__tests__/doc-links.test.sh` — the gate itself

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/db-export-cloudsql.sh` — logical export; the existing restore-adjacent path (with `db-import-cloudsql.sh`), referenced only as an optional precaution in D-05.

### Established Patterns
- `bootstrap-gcp.sh` uses one flag per line with `\` continuations; `--project="${PROJECT_ID}"` last.
- `CLOUD-RUN-SETUP.md` gcloud examples pass `--project="${PROJECT_ID}"` explicitly; troubleshooting
  rows are `| Symptom | Cause | Fix |` with inline commands in backticks.
- The A-2 table describes each bootstrap step in one row; the ENTERPRISE requirement is a bold
  "**Important:**" paragraph right after it.

### Integration Points
- None in application code. Doc-link gate scans `docs/CLOUD-RUN-SETUP.md`; adding no new file
  citations keeps it trivially green, but the clean-worktree run is still required.

</code_context>

<specifics>
## Specific Ideas

- Values observed on the live instance after the operator's 2026-10-04 patch: `enabled: true`,
  `retainedBackups: 7` (`retentionUnit: COUNT`), `startTime: 10:00` (UTC) — use these for the
  expected-output block.

</specifics>

<deferred>
## Deferred Ideas

- **Cloud SQL restore runbook** — documenting `gcloud sql backups restore` (it overwrites the target
  instance, so it needs care). Not in this phase; the existing `db-export-cloudsql.sh` /
  `db-import-cloudsql.sh` cover a logical restore today.

### Reviewed Todos (not folded)
- `2026-10-02-frontend-test-files-never-type-checked.md` — belongs to Phase 115 (`resolves_phase: 115`).
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — deliberately unmapped, monitor-only.

</deferred>

---

*Phase: 114-cloud-sql-backups-in-bootstrap-setup-doc*
*Context gathered: 2026-10-04*
