---
phase: 129
review: 129-REVIEW.md
titles: json
findings:
  - id: CR-01
    severity: critical
    disposition: fixed
    title: "The dividing line's unqualified \"guard ... misses another ... route\" sends application access-control gaps to the bounded clause (a)"
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "The \"shipped behavior\" list leaves out CI workflows, build/deploy config and tests, so defects there fall into neither clause"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "Adding \"docs\" to (b) makes its mandatory regression test contradict the cheap-prose bullet and rule 5"
  - id: WR-03
    severity: warning
    disposition: fixed
    title: "The post-close route requires a new phase. It drops the `/gsd-quick` route the repo actually uses and has no route when no milestone is active"
  - id: WR-04
    severity: warning
    disposition: fixed
    title: "Milestone audit is now a trigger, but its record is not an accepted carry record"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "(b)'s bold lead still says \"the current plan\", and its body now routes the fix to the current phase or a later phase"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "\"the current phase\" / \"the phase\" has two possible referents when a later phase finds a defect in an earlier phase's code"
open: 0
total: 7
recorded: 2026-10-25T17:00:00.000Z
---

# Phase 129: Code Review Disposition

Round 2: the re-review of plan 129-05's rule 2 rewrite (`129-REVIEW.md` at commit `7ac42608`).
It reuses the ids CR-01 to IN-02 for different findings, so the round 1 rows could not be kept
by id. Round 1 (the review at commit `acff1d77`, 8 findings) is fully recorded `fixed` in the
"Round 1" part of `129-REVIEW-FIX.md`, and its disposition record survives at commit `aadc09d5`.

Operator decision (2026-10-25): fix all 7 round 2 findings in one pass, with no further
re-review round. Any finding after this pass is a NAMED RESIDUAL (rule 2(a): one gap-closure round).

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| CR-01 | critical | fixed | 129-REVIEW-FIX.md |
| WR-01 | warning | fixed | 129-REVIEW-FIX.md |
| WR-02 | warning | fixed | 129-REVIEW-FIX.md |
| WR-03 | warning | fixed | 129-REVIEW-FIX.md |
| WR-04 | warning | fixed | 129-REVIEW-FIX.md |
| IN-01 | info | fixed | 129-REVIEW-FIX.md |
| IN-02 | info | fixed | 129-REVIEW-FIX.md |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
