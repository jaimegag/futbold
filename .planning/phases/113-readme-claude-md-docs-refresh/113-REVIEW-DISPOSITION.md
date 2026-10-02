---
phase: 113
review: 113-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: open
    title: "\"These are the suites CI runs\" is false for the frontend — CI's type-check step checks zero files"
  - id: WR-02
    severity: warning
    disposition: open
    title: "The Backend code block fails when pasted — the second `cd backend` runs from inside `backend/`"
  - id: WR-03
    severity: warning
    disposition: open
    title: "The Scripts loop reports only the last suite's exit status — any earlier failure is hidden"
  - id: WR-04
    severity: warning
    disposition: open
    title: "The \"Node.js 20.19+\" floor is wrong for Node 22.0–22.12 and 23.x, and its floor is an EOL line"
  - id: WR-05
    severity: warning
    disposition: open
    title: "The R2 runbook link presents R2 as optional with no warning that container-local photos are lost on redeploy"
  - id: IN-01
    severity: info
    disposition: open
    title: "The Stats bullet understates the filter — it is multi-select, not \"a tournament, a season\""
  - id: IN-02
    severity: info
    disposition: open
    title: "\"export and import data between Railway, Cloud SQL, and a local Postgres\" implies local can be a source"
  - id: IN-03
    severity: info
    disposition: open
    title: "The CLAUDE.md migration sentence omits V13's backfill and hard-codes a figure that will go stale"
open: 8
total: 8
recorded: 2026-10-02T03:14:42.463Z
---

# Phase 113: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | open | - |
| WR-02 | warning | open | - |
| WR-03 | warning | open | - |
| WR-04 | warning | open | - |
| WR-05 | warning | open | - |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
