---
phase: 122
review: 122-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "`<format>` is listed as two values, but the code produces four, and the doc's own 11v11 note contradicts it"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "The pass-through rule has no scope, and it is false for 11v11, which the doc otherwise leaves undocumented"
  - id: WR-03
    severity: warning
    disposition: fixed
    title: "The same sentence under both 9v9 headings reads as a claim that each formation is what the picker shows"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "\"A real export has these columns\" is followed by a row the real export never has"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "\"7v7 has no formation\" leaves out 11v11"
  - id: IN-03
    severity: info
    disposition: fixed
    title: "\"or is empty\" names a state the manager cannot see"
  - id: IN-04
    severity: info
    disposition: fixed
    title: "The \"Source of truth\" pointer says where a change is made, but not where a refused row changes"
open: 0
total: 7
recorded: 2026-10-16T00:00:00.000Z
---

# Phase 122: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | 200dadc6 — wording fix (CLAUDE.md rule 2, cheap prose fix) |
| WR-02 | warning | fixed | 200dadc6 |
| WR-03 | warning | fixed | 200dadc6 |
| IN-01 | info | fixed | 200dadc6 |
| IN-02 | info | fixed | 200dadc6 |
| IN-03 | info | fixed | 200dadc6 |
| IN-04 | info | fixed | 200dadc6 |

All seven were fixed by the orchestrator in one commit, and no table row changed. Afterwards, all six of the plan's `<automated>` checks were re-run green against `200dadc6`: TRACER_ROWS_OK, TABLES_OK, MESSAGES_OK, CONTENT_OK, SCOPE_OK, and DOCLINKS_OK in a clean worktree.

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
