---
phase: 112
review: 112-REVIEW.md
titles: json
findings:
  - id: IN-01
    severity: info
    disposition: skipped
    title: "Screen readers now read active and deactivated rows' avatars differently"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "The `photoUrl` fixtures in A4/A5 never render an `<img>` under jsdom"
open: 0
total: 2
recorded: 2026-10-01T02:18:38.000Z
---

# Phase 112: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| IN-01 | info | skipped | Accepted, not a defect (the review's own verdict): the name is always exposed, so the AT asymmetry is harmless. Recorded by Phase 140. |
| IN-02 | info | fixed | Phase 140: comment in PlayerTable.test.tsx marks the A4/A5 photoUrl fixtures as cosmetic under jsdom. |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
