# Phase 149: Toggle Tap Area - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md. This log keeps the alternatives that were considered.

**Date:** 2026-12-15
**Phase:** 149-toggle-tap-area
**Areas discussed:** Layout shift, Tap width, Look & size, UI-SPEC gate

---

## Layout shift

| Option | Description | Selected |
|--------|-------------|----------|
| Keep layout | Padding plus a cancelling negative margin (e.g. py-1 -my-1); the card is pixel-identical and only the hit area grows | ✓ |
| Let it grow | min-h-6 or py-1 with no offset; rows under the toggle move down about 8px | |
| You decide | Claude picks whichever passes 24px with the least visual change | |

**User's choice:** Keep layout

## Tap width

| Option | Description | Selected |
|--------|-------------|----------|
| Text width | Keep justify-self-start; the target is as wide as the text | ✓ |
| Full name column | Stretch across col-start-3; a stray tap anywhere in that strip expands the list | |
| Add side padding | Text width plus px-1 -mx-1 | |

**User's choice:** Text width

## Look & size

| Option | Description | Selected |
|--------|-------------|----------|
| 24px, plain text | WCAG 2.5.8 floor; look unchanged | ✓ |
| 24px, hover/focus bg | Same height plus a subtle rounded background and a focus ring | |
| 44px, plain text | AAA / Apple size; would overlap neighbouring rows with the negative-margin trick | |

**User's choice:** 24px, plain text

## UI-SPEC gate

| Option | Description | Selected |
|--------|-------------|----------|
| Waive it | CONTEXT.md locks every visual choice; next step is /gsd-plan-phase 149 --skip-ui | ✓ |
| Run ui-phase | Produce 149-UI-SPEC.md anyway | |

**User's choice:** Waive it

## Todo cross-reference

Three pending todos matched only on generic keywords. **User's choice:** Fold none.

## Claude's Discretion

- The exact Tailwind utilities that meet the no-layout-shift decision, and the regression test's assertion form.
- How the demo data gets a rank with 4 or more tied players for the browser check.

## Deferred Ideas

None.
