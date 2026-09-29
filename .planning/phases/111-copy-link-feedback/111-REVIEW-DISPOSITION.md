---
phase: 111
review: 111-REVIEW.md
titles: json
findings:
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "A Regenerate that settles after close writes the old player's token into the next dialog (pre-existing, same class as WR-01)"
  - id: IN-02
    severity: info
    disposition: open
    title: "`title=\"Copy link\"` is now redundant with the visible label (carried forward, open)"
  - id: IN-03
    severity: info
    disposition: open
    title: "`aria-live` on the button also announces the silent revert to \"Copy\" (carried forward, open)"
  - id: IN-04
    severity: info
    disposition: open
    title: "A superseded clipboard failure is now dropped before `console.error` (new, introduced by the WR-01 fix)"
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "A copy that settles after close, player switch or Regenerate writes stale feedback past the D-09 reset"
  - id: IN-01
    severity: info
    disposition: open
    title: "The copy-feedback reset is duplicated at three sites"
open: 4
total: 6
recorded: 2026-09-29T01:49:11.946Z
---

# Phase 111: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-02 | warning | fixed | 111-REVIEW-FIX.md |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |
| WR-01 | warning | fixed | 111-REVIEW-FIX.md (not in the current review) |
| IN-01 | info | open | - (not in the current review) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
