---
phase: 129
review: 129-REVIEW.md
titles: json
findings:
  - id: CR-01
    severity: critical
    disposition: fixed
    title: "Clause (b) swallows clause (a): a guard-bypass review finding is a \"found defect\", so Phase 84's unbounded rounds are now mandated"
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "The mirrored user memory `feedback-test-guard-calibration.md` now contradicts rule 2(b)"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "(b)'s trigger list leaves out CR/BLOCKER findings, verifier gaps and security findings"
  - id: WR-03
    severity: warning
    disposition: fixed
    title: "(b)'s routing has no destination for defects found after the phase closes, and \"the plan that found it\" is not how this workflow finds defects"
  - id: WR-04
    severity: warning
    disposition: fixed
    title: "The carry-forward record list leaves out REVIEW-FIX.md, the artifact that actually records skipped review findings"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "The section lead-in still says these rules only *bound* meta-work, and (b) is now a mandate"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "\"Only checks beyond it fall under (a)\" has an ambiguous antecedent"
  - id: IN-03
    severity: info
    disposition: fixed
    title: "Rule 2's bold title is self-referential and contradicts its own body"
open: 0
total: 8
recorded: 2026-10-25T03:14:29.858Z
---

# Phase 129: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| CR-01 | critical | fixed | 129-REVIEW-FIX.md |
| WR-01 | warning | fixed | 129-REVIEW-FIX.md |
| WR-02 | warning | fixed | 129-REVIEW-FIX.md |
| WR-03 | warning | fixed | 129-REVIEW-FIX.md |
| WR-04 | warning | fixed | 129-REVIEW-FIX.md |
| IN-01 | info | fixed | 129-REVIEW-FIX.md |
| IN-02 | info | fixed | 129-REVIEW-FIX.md |
| IN-03 | info | fixed | 129-REVIEW-FIX.md |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
