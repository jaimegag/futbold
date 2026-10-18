---
phase: 123
review: 123-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: open
    title: "Pre-V18 logical exports now fail mid-restore after the target was already truncated"
  - id: IN-01
    severity: info
    disposition: open
    title: "CLAUDE.md \"Position badges\" rule now describes a code path that no longer exists"
  - id: IN-02
    severity: info
    disposition: open
    title: "StatsTab JSDoc says `data.player` is read in placeholder mode, but StatsTab no longer reads it at all"
  - id: IN-03
    severity: info
    disposition: open
    title: "ActualRoleBadge's design comment still argues against a \"preferred\" badge that no longer renders"
  - id: IN-04
    severity: info
    disposition: open
    title: "V18's D-05 comment (\"dropping it at boot races nothing\") was not true for the rollout window. Record the lesson elsewhere."
open: 5
total: 5
recorded: 2026-10-18T04:06:28.902Z
---

# Phase 123: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | open | - |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
