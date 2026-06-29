# Phase 57: Player View UX & Penalty Notation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-29
**Phase:** 57-player-view-ux-penalty-notation
**Areas discussed:** Navigation model, Toggle visual style, Control placement, CUP-07 separator

---

## Navigation model

| Option | Description | Selected |
|--------|-------------|----------|
| Stats/Card toggle + separate MH | Two-option labeled toggle (Stats \| Card, Card default) controls the main area; Match History a distinct control | ✓ |
| 3-way segmented switch | One segmented control: Card \| Stats \| Match History | |
| Toggle + MH always below | Stats/Card toggle on top; Match History always rendered underneath | |

**User's choice:** Stats/Card toggle + separate Match History control.

### Follow-up — Match History behavior when activated

| Option | Description | Selected |
|--------|-------------|----------|
| Replaces main area | MH takes over the content area (third mutually-exclusive state) | |
| Expands below inline | MH toggles open as a collapsible section beneath the current view | ✓ |
| Always visible below | No toggle; MH always rendered below | |

**User's choice:** Expands below inline (Card/Stats stays visible).

### Follow-up — Match History default state on load

| Option | Description | Selected |
|--------|-------------|----------|
| Collapsed | Page opens on Card with MH closed | ✓ |
| Expanded | MH open by default below the card | |

**User's choice:** Collapsed.

---

## Toggle visual style

| Option | Description | Selected |
|--------|-------------|----------|
| Reuse Tabs as segmented strip | Use existing shadcn Tabs as the labeled Stats \| Card control | ✓ |
| Two text buttons | Two Button components with active/outline variants | |
| Install shadcn ToggleGroup | Add a new ToggleGroup component | |

**User's choice:** Reuse the existing shadcn Tabs component.

### Follow-up — Match History control appearance

| Option | Description | Selected |
|--------|-------------|----------|
| Full-width disclosure row | Full-width header row with rotating chevron | |
| Outline button | Standalone outline 'Match History' button | ✓ |
| You decide | Leave styling to UI-phase/planner | |

**User's choice:** Outline button.

---

## Control placement

| Option | Description | Selected |
|--------|-------------|----------|
| Identical view controls, both layouts | Shared view-controls cluster rendered identically in manager + token; Edit/Get Link stay separate | ✓ |
| Toggle inline with manager actions | Manager places toggle in the Edit/Get Link row; layouts diverge | |
| You decide | Lock parity goal; let planner choose positioning | |

**User's choice:** Identical view-controls cluster in both layouts.

---

## CUP-07 separator

| Option | Description | Selected |
|--------|-------------|----------|
| Use formatMatchScore for all | Replace hand-rolled formatting everywhere; non-penalty becomes '2 : 3' | ✓ |
| formatMatchScore for penalty only | Keep '2–3' en-dash for non-penalty matches | |

**User's choice:** Use formatMatchScore wholesale for full consistency; "non-penalty unchanged" read loosely (no scoring regression, separator intentionally normalized).

---

## Claude's Discretion

- Exact collapse/expand affordance on the Match History button (chevron, etc.).
- Whether the shared view-controls cluster is extracted into a dedicated component or inlined in both layout branches.

## Deferred Ideas

None — discussion stayed within phase scope.
