---
phase: 127
review: 127-REVIEW.md
titles: json
findings:
  - id: IN-01
    severity: info
    disposition: fixed
    title: "`findAll` comment miscounts its queries and claims a single snapshot that Postgres READ COMMITTED does not give"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "`Player.lastSeasonPositionMinutes` is typed as always present, but `RosterPage` defends against it being absent"
open: 0
total: 2
recorded: 2026-10-22T00:00:00.000Z
---

# Phase 127: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| IN-01 | info | fixed | orchestrator: comment reworded (CLAUDE.md cheap-prose exemption) |
| IN-02 | info | fixed | orchestrator: comment reworded to name the real runtime case (pre-127 backend during a deploy race); `?? []` kept, type unchanged |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
