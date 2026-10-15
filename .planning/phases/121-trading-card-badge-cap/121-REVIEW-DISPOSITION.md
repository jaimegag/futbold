---
phase: 121
review: 121-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: open
    title: "The one-row guarantee was measured with 5px of headroom, on one platform only"
  - id: IN-01
    severity: info
    disposition: open
    title: "The docstring's \"always inside the top 6\" invariant is false under rounded pct"
  - id: IN-02
    severity: info
    disposition: open
    title: "Tier primary ranks by rounded pct while the cap ranks by raw minutes (pre-existing, locked)"
  - id: IN-03
    severity: info
    disposition: open
    title: "The WORST_CASE fixture is duplicated across both test files"
open: 4
total: 4
recorded: 2026-10-15T17:16:59.004Z
---

# Phase 121: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | open | - |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
