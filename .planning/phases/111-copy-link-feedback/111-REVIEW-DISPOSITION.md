---
phase: 111
review: 111-REVIEW.md
titles: json
findings:
  - id: IN-02
    severity: info
    disposition: fixed
    title: "`title=\"Copy link\"` is redundant with the visible label (carried forward, open)"
  - id: IN-03
    severity: info
    disposition: skipped
    title: "`aria-live` on the button also announces the silent revert to \"Copy\" (carried forward, open)"
  - id: IN-04
    severity: info
    disposition: fixed
    title: "A superseded clipboard failure is dropped before `console.error` (carried forward, open)"
  - id: IN-05
    severity: info
    disposition: fixed
    title: "A player name with one very long unbroken word brings back the G-111-4 overflow through the header grid item (new, 111-02)"
  - id: IN-06
    severity: info
    disposition: fixed
    title: "A blanket `eslint-disable` covers a dependency that is actually stable (new, WR-02 fix)"
  - id: IN-07
    severity: info
    disposition: deferred
    title: "`generateMutation.reset()` on close re-enables Generate for the same player while the first POST is still in flight (new, WR-02 fix)"
  - id: IN-08
    severity: info
    disposition: fixed
    title: "With `pr-8`, the centered mobile title sits 16px left of the description (new, 111-02)"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "A Regenerate that settles after close writes the old player's token into the next dialog (pre-existing, same class as WR-01)"
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "A copy that settles after close, player switch or Regenerate writes stale feedback past the D-09 reset"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "The copy-feedback reset is duplicated at three sites"
open: 0
total: 10
recorded: 2026-09-30T03:31:44.042Z
---

# Phase 111: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| IN-02 | info | fixed | 9264ed54 |
| IN-03 | info | skipped | UI-SPEC deliberately put aria-live on the Button to mirror Download QR; announcing the revert is accepted |
| IN-04 | info | fixed | 9264ed54 |
| IN-05 | info | fixed | 9264ed54 (real-browser check at 360px: rowOver 85 -> 0) |
| IN-06 | info | fixed | 9264ed54 |
| IN-07 | info | deferred | Needs an in-flight player-id ref; transient error only, needs close+reopen+click inside POST latency; the displayed link self-corrects |
| IN-08 | info | fixed | 9264ed54 |
| WR-02 | warning | fixed | 111-REVIEW-FIX.md (not in the current review) |
| WR-01 | warning | fixed | 111-REVIEW-FIX.md (not in the current review) |
| IN-01 | info | fixed | 72406cc2 (confirmed resolved by the prior review; not in the current review) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
