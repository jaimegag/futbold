---
phase: 143
review: 143-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "The keepPreviousData comment and the 141 WR-01 test still say the loading line would drop the chosen sort, which STAT-28 made false"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "The toggle's label prefix and its visible text are two literals kept in step only by a comment"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "The aggregateRows parameter and STAT28_ROWS fixture are untyped, so a renamed AggregateStat field would go unnoticed"
open: 0
total: 3
recorded: 2026-11-26T00:00:00.000Z
---

# Phase 143: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | fixed in 06d1585d (comment and describe title, a cheap prose fix under rule 2(b); the test's assertions are unchanged) |
| IN-01 | info | fixed | fixed in f2ae339c (toggleText feeds both the visible text and the label; the existing STAT-29 label-in-name tests, 64 passed, prove behavior unchanged) |
| IN-02 | info | fixed | fixed in c9fd5f8f (typed as AggregateStat[]; `tsc -p tsconfig.test.json` reports 0 errors) |

After the fixes the full frontend gate passed: lint exit 0, 53 files and 726 tests, build exit 0.

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
