---
phase: 121
review: 121-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: skipped
    title: "The one-row guarantee was measured with 5px of headroom, on one platform only"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "The docstring's \"always inside the top 6\" invariant is false under rounded pct"
  - id: IN-02
    severity: info
    disposition: deferred
    title: "Tier primary ranks by rounded pct while the cap ranks by raw minutes (pre-existing, locked)"
  - id: IN-03
    severity: info
    disposition: skipped
    title: "The WORST_CASE fixture is duplicated across both test files"
open: 0
total: 4
recorded: 2026-10-15T17:16:59.004Z
---

# Phase 121: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | skipped | No code change needed: review fix option (a) taken — 121-UAT.md test 3 confirmed one row on a non-macOS font (passed 2026-10-16) |
| IN-01 | info | fixed | ae86828a — docstring corrected (cheap prose fix, CLAUDE.md rule 2); JSX comment names CARD_BADGE_CAP |
| IN-02 | info | deferred | Pre-existing tier ranking frozen by D-03/CARD-26; not a phase 121 defect. If revisited, tie-break byPct on minutes (see 121-REVIEW.md) |
| IN-03 | info | skipped | Operator decision 2026-10-16: optional fixture dedup, not pursued |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
