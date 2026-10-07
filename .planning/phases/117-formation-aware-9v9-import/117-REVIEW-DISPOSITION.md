---
phase: 117
review: 117-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "Confirm never checks the chosen formation against the CSV's own position columns"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "Tournament squad-size edit away from 9 leaves stale stored formations on its matches"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "1-3-2-3 LM/RM+CM collision 400 advises editing the CSV instead of checking the Formation picker"
open: 0
total: 3
recorded: 2026-10-07T15:30:24Z
---

# Phase 117: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | 117-05 |
| IN-01 | info | fixed | 117-05 |
| IN-02 | info | fixed | by D-117-14 (CM next to LM/RM under 1-3-2-3 is refused first) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved.
