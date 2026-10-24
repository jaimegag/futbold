# Phase 128: Address tech debt: v6.0 review residuals - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in 128-CONTEXT.md; this log preserves the alternatives considered.

**Date:** 2026-10-22
**Phase:** 128-address-tech-debt-v6-0-review-residuals
**Areas discussed:** Cache refresh scope, Info findings triage, Stale verifications

---

## Todos cross-reference

| Option | Selected |
|--------|----------|
| Fold neither (billing check dated; gsd-core defect monitor-only) | ✓ |
| Fold the billing check (phase would wait until 2026-10-28) | |

## Cache refresh scope

| Question | Options | Selected |
|----------|---------|----------|
| How far should the cache fix go? | WR-01 + players.all / WR-01 only | WR-01 + players.all |
| How should the fix be proven? | One spy test per hook file / Only the WR-01 delete case | One spy test per hook file |

Note: the orchestrator's audit summary had the WR-01 harmful direction backwards. Per 126-REVIEW the harmful direction is deleting the last match (select stays locked); creating fails safe via 409. Corrected before the questions.

## Info findings triage

| Question | Options | Selected |
|----------|---------|----------|
| Small code/comment fixes | 126 IN-02 pct comment / 126 IN-03 lock message / 124 IN-02 create activity | all three |
| Test/layout fixes | 124 IN-03 IT ids / 124 IN-04 Delete divider / 124 IN-05 both surfaces / 124 IN-01 null sort (Claude suggested defer) | all four |
| Null-row order (IN-01) | Jersey ascending / Name A-Z / You decide | Jersey ascending |
| Lock-message tie (IN-03) | Make identical + comments / Frontend shows 409 text | Make identical + comments |

## Stale verifications

| Question | Options | Selected |
|----------|---------|----------|
| How to refresh | Final plan in Phase 128 / After 128 by hand / Accept override closeout | Final plan in Phase 128 |
| Regression found on refresh | Fix inside 128 (one gap-closure round) / Stop and ask | Fix inside 128 |

## Claude's Discretion

- Mechanism for nulls-last in both directions with a deterministic comparator (D-128-04).
- Plan split and waves, with re-verification last.

## Deferred Ideas

None.
