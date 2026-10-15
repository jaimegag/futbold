---
phase: 120
review: 120-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "Guard skips `minutes <= 0`, but translation only skips `== 0`, so a negative LF/RF cell gets past the guard and is stored as LCM/RCM"
  - id: IN-01
    severity: info
    disposition: deferred
    title: "The refusal message's remedy (\"pick a 9v9 tournament\") does not fit attach mode"
  - id: IN-02
    severity: info
    disposition: deferred
    title: "Confirm-level coverage that a NULL squad size translates as 7 was removed rather than kept with a payload that has no LF/RF"
open: 0
total: 3
recorded: 2026-10-15T13:17:05.272Z
---

# Phase 120: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | 120-REVIEW-FIX.md |
| IN-01 | info | deferred | Wording locked by D-120-06 (operator choice); change only if the operator asks |
| IN-02 | info | deferred | Consequence of D-120-04 (NULL squad size is a non-case, no NULL test) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
