---
phase: 124
review: 124-REVIEW.md
titles: json
findings:
  - id: IN-01
    severity: info
    disposition: fixed
    title: "`sortUndefined: 'last'` makes the comparator inconsistent for two never-played/never-squadded rows"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "Every single-player endpoint computes whole-team activity to fill one response"
  - id: IN-03
    severity: info
    disposition: fixed
    title: "IT seeds hard-coded primary keys that the sequences never learn about"
  - id: IN-04
    severity: info
    disposition: fixed
    title: "The divider before Delete can end a wrapped pill row on its own"
  - id: WR-05
    severity: warning
    disposition: fixed
    title: "Decline tests check for no PATCH/DELETE before any mutation could have sent one"
  - id: IN-05
    severity: info
    disposition: fixed
    title: "getAllByRole(...)[0] tests only one of the two rendered action surfaces"
open: 0
total: 6
recorded: 2026-10-19T02:51:21.567Z
---

# Phase 124: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| IN-01 | info | fixed | commit `5c06c0ff` |
| IN-02 | info | fixed | commit `14382de5` |
| IN-03 | info | fixed | commit `b11b2c90` |
| IN-04 | info | fixed | commit `248d231e` |
| WR-05 | warning | fixed | incremental review 2026-10-19; await before the negative assertions, red-checked |
| IN-05 | info | fixed | incremental review 2026-10-19; commit `248d231e` |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
