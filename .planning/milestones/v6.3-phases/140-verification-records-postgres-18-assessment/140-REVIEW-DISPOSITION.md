---
phase: 140
review: 140-REVIEW.md
titles: json
findings:
  - id: IN-01
    severity: info
    disposition: skipped
    title: "No frontend test sends an OUT-only substitution through ImportDialog's confirm payload"
open: 0
total: 1
recorded: 2026-11-20T09:53:21.499Z
---

# Phase 140: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| IN-01 | info | skipped | Optional hardening, not built (CLAUDE.md rule 2(a)): dfc04c64 is a type-only fix with no runtime behaviour, so rule 2(b) needs no regression test and the build's type-check is the guard. Named residual in 140-01-SUMMARY. |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
