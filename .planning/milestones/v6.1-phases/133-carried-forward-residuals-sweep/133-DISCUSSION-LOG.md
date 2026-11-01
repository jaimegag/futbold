# Phase 133: Carried-Forward Residuals Sweep - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md. This log preserves the alternatives considered.

**Date:** 2026-10-30
**Phase:** 133-carried-forward-residuals-sweep
**Areas discussed:** Phase 111 Get Link items, TEST-F1 VALIDATION habit, REVIEW.md stale after --fix, gsd-core defect 2 + Open Gaps

Proposed without discussion and not objected to: SEED-001 closed against Phase 129's NO-GO; the
three v5.8 residuals closed (upstream, rules 1/5, earlier operator decision); "V16 is next" closed
as already current (V19); Phase 87 CR-01 drift closed as a historical record.

---

## Phase 111: IN-03

| Option | Description | Selected |
|--------|-------------|----------|
| Close as accepted | Matches the Download QR pattern the UI-SPEC chose on purpose; no UI change | ✓ |
| Fix: announce success only | sr-only live span, both buttons; adds a UI hint and a screen-reader check | |

## Phase 111: step-4 360px

| Option | Description | Selected |
|--------|-------------|----------|
| Re-measure both in a browser | Separate contentOver for confirm-regenerate and Generate views at 360px | ✓ |
| Close by construction | Same min-w-0 grid item; reasoning only | |

## Phase 111: C8

| Option | Description | Selected |
|--------|-------------|----------|
| Fix: reset mocks in beforeEach | resetAllMocks / mockReset, re-set defaults; test-only | ✓ |
| Check first, close if moot | Fix only if a leak is real | |
| Close as accepted | Info-level, green for months | |

## TEST-F1

| Option | Description | Selected |
|--------|-------------|----------|
| Close as an observed, held habit | 4/4 v6.1 phases; no new rule (rule 5) | ✓ |
| Add a one-line CLAUDE.md close rule | Prose rule, no checker | |

## REVIEW.md stale after --fix

| Option | Description | Selected |
|--------|-------------|----------|
| Close as upstream + note the reading rule | One CLAUDE.md line: REVIEW-FIX/DISPOSITION is authoritative | ✓ |
| Close as upstream, no note | Reason only | |
| Also hand-reconcile v6.1's four files | Edit 129–132 REVIEW.md status fields | |

## gsd-core defect 2

First ask offered "re-probe on 1.17.0, then close" and "close now, no probe".

**User's response (free text):** "I don't follow. This was meant to be something to keep testing until the defect is fixed upstream. I don't want to eliminate it."

Clarified: the monitor lives in the pending todo and in CLAUDE.md's version record. Only the PROJECT.md bullet is in DEBT-01's scope. Re-asked:

| Option | Description | Selected |
|--------|-------------|----------|
| Reclassify it, monitor continues | Strike the PROJECT.md bullet as "standing upstream monitor, not a residual"; re-probe on 1.17.0 now; todo + CLAUDE.md keep tracking | ✓ |
| Keep the bullet open as a carve-out | Explicit DEBT-01 exception | |
| Reclassify, no probe now | Next probe at the next upgrade | |

## STATE.md Open Gaps

| Option | Description | Selected |
|--------|-------------|----------|
| Only the two out-of-scope todos stay | Remove closed + already-settled bullets | ✓ |
| Strike through, don't delete | Inline history; longer section | |

---

## Claude's Discretion

- Disposition record format (inline strike-through, optional 133-DISPOSITIONS.md), plan split,
  browser method for the step-4 re-measure, exact wording of the CLAUDE.md additions.

## Deferred Ideas

None.
