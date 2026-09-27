---
phase: 110
review: 110-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "At `md` and wider the dropdown menu is still narrower than its own content (preserved from Phase 109 by `md:w-auto`)"
  - id: IN-01
    severity: info
    disposition: deferred
    title: "`useIsPhoneViewport` still subscribes to `matchMedia` when `sizing=\"fluid\"` makes its result irrelevant"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "F1 pins class strings, not the property that failed"
open: 0
total: 3
recorded: 2026-09-27T20:22:48.801Z
---

# Phase 110: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | 9f2774e9: md:w-auto dropped from the filter row; live-confirmed at desktop (was: Season menu 101px, Clear 47px past edge) |
| IN-01 | info | deferred | Named residual (CLAUDE.md calibration rule 2): one idle matchMedia listener and one extra render, no visible effect; developer chose not to fix |
| IN-02 | info | fixed | 9f2774e9: F1 now pins the absence of md:w-auto, the class behind WR-01; red-checked |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
