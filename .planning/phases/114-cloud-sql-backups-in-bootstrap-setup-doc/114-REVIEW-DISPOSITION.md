---
phase: 114
review: 114-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "Edited troubleshooting row says \"re-run it\", but a re-run of `bootstrap-gcp.sh` aborts before it reaches the Cloud SQL step"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "\"Up to about 24 hours\" may understate the wait for the first backup"
open: 0
total: 2
recorded: 2026-10-04T13:09:27.083Z
---

# Phase 114: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | 624ed061 |
| IN-01 | info | fixed | 624ed061 |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
