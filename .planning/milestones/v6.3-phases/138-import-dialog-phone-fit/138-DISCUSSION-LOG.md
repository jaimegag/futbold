# Phase 138: Import Dialog Phone Fit - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-17
**Phase:** 138-import-dialog-phone-fit
**Areas discussed:** Name-matching row shape, Long names, Where vertical scroll lives, UI-SPEC and check data

---

## Name-matching row shape

| Option | Description | Selected |
|--------|-------------|----------|
| Card per row | Below md the table hides and each CSV name becomes a stacked card (md:hidden pattern); desktop table untouched | ✓ |
| One restacking list | Single markup reflowed by CSS; touches the desktop table | |
| You decide | Planner picks under the desktop-unchanged constraint | |

**User's choice:** Card per row

| Option | Description | Selected |
|--------|-------------|----------|
| Keep, as a small line | e.g. "34 min · Starter" under the CSV name | ✓ |
| Drop on phone | Only CSV name, status, dropdown | |

**User's choice:** Keep Minutes and Role as a small line

| Option | Description | Selected |
|--------|-------------|----------|
| Beside the CSV name | Name left, badge right on line one; dropdown full width below | ✓ |
| Own line under the name | Name gets the full first line | |
| You decide | Planner picks for 360px | |

**User's choice:** Status badge beside the CSV name

---

## Long names

| Option | Description | Selected |
|--------|-------------|----------|
| Wrap | Whole CSV name readable | ✓ |
| Ellipsis | One line, end hidden | |

**User's choice:** Wrap long CSV names

| Option | Description | Selected |
|--------|-------------|----------|
| Full card width | Bigger tap target, room for long names; desktop keeps w-48 | ✓ |
| Keep fixed w-48 | Same 192px as desktop | |

**User's choice:** Full-width dropdown on phone

| Option | Description | Selected |
|--------|-------------|----------|
| Ellipsis | One line, inner-span truncate (trigger is a button) | ✓ |
| Wrap | Trigger grows taller | |

**User's choice:** Ellipsis on the picked name in the closed dropdown

---

## Where vertical scroll lives

| Option | Description | Selected |
|--------|-------------|----------|
| Whole dialog scrolls | Cap dialog to screen height; phone card list drops the inner 288px box | ✓ |
| Keep the inner box too | Scroll inside a scroll on phone | |

**User's choice:** Whole dialog scrolls

| Option | Description | Selected |
|--------|-------------|----------|
| Scroll with content | As today, reached by scrolling | ✓ |
| Sticky footer | Always visible; covers part of the screen | |

**User's choice:** Footer scrolls with content

| Option | Description | Selected |
|--------|-------------|----------|
| All widths | No visible change on a normal desktop; fixes the short-window cut-off | ✓ |
| Phone only | Strictest "desktop as today" | |

**User's choice:** Screen-height cap at all widths

---

## UI-SPEC and check data

| Option | Description | Selected |
|--------|-------------|----------|
| Waive it | Decisions here are the contract; plan with --skip-ui | ✓ |
| Run /gsd-ui-phase 138 | Full design contract first | |

**User's choice:** Waive the UI-SPEC

| Option | Description | Selected |
|--------|-------------|----------|
| Demo DB + fabricated CSV | futbold_demo plus a fabricated CSV covering all three statuses and long names; drop afterwards | ✓ |
| Reuse a test fixture | test-game.csv against futbold_demo | |
| You decide | Planner picks; no real export or DB | |

**User's choice:** Demo DB + fabricated CSV

---

## Claude's Discretion

- Exact Tailwind classes, component split for the phone card, 360px fixes to the upload step and score-conflict buttons if the check finds them needed, and how existing tests are scoped once both halves render in jsdom.

## Deferred Ideas

None. Four pending todos were matched by keyword and reviewed, none folded (they belong to Phases 139/140 or are tooling monitors).
