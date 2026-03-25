# Phase 12: CSV Starter/Sub Detection - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-23
**Phase:** 12-csv-starter-sub-detection
**Areas discussed:** Fallback behavior, Preview visibility

---

## Fallback Behavior

| Option | Description | Selected |
|--------|-------------|----------|
| All STARTER (current behavior) | Keeps existing behavior — no regression if the section is missing | ✓ |
| All SUB | Conservative — manager can manually fix squads after import | |
| Leave squad roles unchanged | Don't touch existing squad entries if section is absent | |

**User's choice:** All STARTER (current behavior)
**Notes:** Preserves existing behavior for older/different SubTime export formats. No regression risk.

---

## Preview Visibility

| Option | Description | Selected |
|--------|-------------|----------|
| Yes — show a badge/label | Add a Starter/Sub indicator to each row in the preview table | ✓ |
| No — silent | Assignment happens under the hood, visible in match squad after import | |

**User's choice:** Yes — show a badge/label
**Notes:** Manager should be able to verify the Starter/Sub assignment before confirming the import.

---

## Claude's Discretion

- Technical implementation details: where exactly to add `isStarter` in the parser and DTO chain
- Badge styling in the preview table (consistent with existing position badges)

## Deferred Ideas

None.
