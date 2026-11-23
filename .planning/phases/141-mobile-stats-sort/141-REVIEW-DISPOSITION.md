---
phase: 141
review: 141-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: open
    title: "Sort state is lost on every uncached tab or filter change, because StatsPage unmounts the table while loading"
  - id: IN-01
    severity: info
    disposition: open
    title: "Already-defended-elsewhere: the re-select guard is unreachable, and the D-03 test cannot red-check it"
  - id: IN-02
    severity: info
    disposition: open
    title: "sortUndefined 'last' is a comparator that breaks the sort contract when two rows are null; the D-06 fixture has only one null row"
  - id: IN-03
    severity: info
    disposition: open
    title: "Sort validity depends on the header being a string, so a future non-string header would make its column silently unsortable"
  - id: IN-04
    severity: info
    disposition: open
    title: "Column ids and labels duplicated between getColumns and fourthTile"
open: 5
total: 5
recorded: 2026-11-23T22:50:00.000Z
---

# Phase 141: Code Review Disposition

The frontmatter covers `141-REVIEW.md` (report commit `a2fcdea8`, diff base `4b1037ea`).

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | open | Awaits the operator's choice of fix: keepPreviousData, lifting the sort into StatsPage, or accepting the behavior and correcting the D-05 wording |
| IN-01 | info | open | Recorded, not yet triaged |
| IN-02 | info | open | Recorded, not yet triaged |
| IN-03 | info | open | Recorded, not yet triaged |
| IN-04 | info | open | Recorded, not yet triaged |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
REVIEW.md's `status: issues_found` is not the record after fixes; this file is (CLAUDE.md, "REVIEW.md `status:` is not the record after `--fix`").
