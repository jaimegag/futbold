---
phase: 128
review: 128-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "Squad save leaves the match stats table stale, and the next stats save re-creates a removed player's stat row"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "`nullsLastSortingFn` doc claims an undefined value \"would never reach this comparator\", which is wrong for a pair"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "Tiebreak comments say it orders only \"two missing values\"; it also orders every tie on equal present values"
  - id: IN-03
    severity: info
    disposition: fixed
    title: "`buildColumns`'s `sorting = []` default silently puts missing rows first when a sort is descending"
  - id: IN-04
    severity: info
    disposition: fixed
    title: "`useUpdateSquad` comment names only Joined, but a squad save also changes Last appeared and Actual Positions"
  - id: IN-05
    severity: info
    disposition: fixed
    title: "Sibling of 124 IN-01 left in `TournamentTable` (outside this phase's file list)"
open: 0
total: 6
recorded: 2026-10-24T01:18:44.107Z
---

# Phase 128: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | 128-REVIEW-FIX.md (commit `145c0099`) |
| IN-01 | info | fixed | orchestrator: commit `3d1ce9a9`, comment reworded (cheap-prose exemption); reconciled by hand, fix-report title differs |
| IN-02 | info | fixed | orchestrator: commit `bf5ad6ca`, comments reworded (cheap-prose exemption); reconciled by hand, fix-report title differs |
| IN-03 | info | fixed | 128-REVIEW-FIX.md (commit `785875d1`) |
| IN-04 | info | fixed | orchestrator: commit `bf12d84e`, comment reworded (cheap-prose exemption); reconciled by hand, fix-report title differs |
| IN-05 | info | fixed | orchestrator: commit `5d7c7cfd`, operator-approved in the gap-closure round; red-checked test; reconciled by hand, fix-report title differs |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
