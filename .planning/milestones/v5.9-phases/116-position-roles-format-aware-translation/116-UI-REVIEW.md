# Phase 116 — UI Review

**Audited:** 2026-10-06
**Baseline:** 116-UI-SPEC.md (approved)
**Screenshots:** not captured. The dev server responds at :5173, but the audited routes sit behind ProtectedRoute and the operator already passed browser UAT 6/6. This is a code audit plus the UAT record.
**Interaction captures:** off (workflow.ui_interaction_capture is false). Interaction findings are code-derived.

Scope: only the four changes the phase made to the UI. Everything else is out of scope.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | No new copy. The collision message reaches the existing `<p>` verbatim, but the contract wording is "planner's discretion" and is not asserted in the frontend. |
| 2. Visuals | 3/4 | LW/RW move to y=18 and ST stays at y=14. The literal bounding-rectangle clause of the E3 overflow row does not hold, and the operator overrode it. |
| 3. Color | 4/4 | `POSITION_GROUP` has LW/RW as `'fwd'` and LM/RM still `'mid'`. The map is still single-sourced, and no new colours or groups were added. |
| 4. Typography | 4/4 | No typography change, and none was needed. |
| 5. Spacing | 4/4 | No spacing change. Only percentage pitch coordinates changed. |
| 6. Experience Design | 3/4 | Order is derived from `POSITIONS` everywhere. The error paragraph is reused, but long-text wrapping is verified only by UAT, with no automated check. |

**Overall: 21/24**

---

## Top 3 Priority Fixes

No BLOCKERs. All items below are WARNINGs and are optional.

1. **E3 overflow wording vs geometry (WARNING)** — The UI-SPEC says no LW/RW dot overlaps an LM/RM/LCM/RCM dot. The plan's literal bounding-rectangle test fails, and no 1-2 point y nudge can satisfy it. UAT test 3 records the operator's decision: the visible circles do not collide, and the wording is overridden. Fix: amend the UI-SPEC E3 row to say "visible circles" so the contract matches what was accepted. Do not change the geometry.
2. **Collision message wording is not pinned on the frontend (WARNING)** — `ImportDialog.tsx:390` and `:422` render `confirmMutation.error?.message` as-is. A backend rewording would silently lose the three required parts (both labels, the fix, the format). UAT test 4 confirmed the wording once. Fix: if the solo-project calibration allows it, rely on the backend test that asserts the message. Do not add a frontend guard.
3. **Stale `D-13` comment (WARNING, minor)** — `PositionBreakdownTable.tsx` still says "wingers flanking the striker". That is still true after the change. The wording about banding the back line is only partly updated, so the comment reads as documenting a judgment call that has since been extended to the forward band. It does no harm, so fix it only when the file is next touched.

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)
- The phase adds no UI strings. Headings, toggles and CTAs are unchanged, as the contract requires.
- The collision error is rendered from the backend message in the existing `<p className="text-sm text-destructive">` (`ImportDialog.tsx:390`, `:422`). The UAT-observed text is "Position labels LB and LCB both map to LCB for Bartholomew ... in this 7v7 match — remove one column from the CSV and re-import." It names the problem, both source labels and the fix.
- The UI-SPEC example reads "in a {N}v{N} match" and the shipped text reads "in this 7v7 match". That is allowed, because the contract leaves exact wording to the planner. The score loses a point because nothing on the frontend ties the copy to the contract.

### Pillar 2: Visuals (3/4)
- `PITCH` in `PositionBreakdownTable.tsx` has LW `[16, 18]`, RW `[84, 18]` and ST `[50, 14]`. That matches the spec: wingers sit just behind the striker, mirrored, and above LCM/RCM (y=31) and LM/RM (y=47).
- The visible circles do not collide on the demo data (UAT tests 2 and 3). The literal rectangle reading of the spec fails. That is a recorded operator override, not an unreported defect. It is still a contract deviation, so it is scored here.
- LW/RW dots turn red in the pitch view. The UI-SPEC lists this as an expected side effect, and UAT confirmed it.

### Pillar 3: Color (4/4)
- `PositionBadge.tsx:8` maps `LM: 'mid', RM: 'mid', LW: 'fwd', ST: 'fwd', RW: 'fwd'`.
- `GROUP_RGB.fwd` is still `220, 38, 38`, so LW/RW inherit the passing 7.85:1 contrast value.
- No fifth group and no hand-copied map. UAT test 1 confirmed the colours on all four badge surfaces.

### Pillar 4: Typography (4/4)
- No change, and the contract expected none. Out-of-scope note: the inherited three-weight set was flagged non-blocking by the checker.

### Pillar 5: Spacing (4/4)
- No change. Only the percentage pitch coordinates moved.

### Pillar 6: Experience Design (3/4)
- `POSITIONS` in `types/player.ts:7` reads `... LCM, CAM, RCM, LW, ST, RW`, as the contract requires. The picker and the matrix both derive from it (`columnRank = POSITIONS.indexOf`), so the two cannot drift apart.
- The comment above `POSITIONS` is updated to describe the forward band, as the contract asked.
- The error state reuses the existing slot, so no new state was added. Wrapping and no-sideways-scroll were verified by operator UAT test 4 only. jsdom cannot observe layout, so no automated check exists. That is acceptable for this project, but it is weaker evidence than the other pillars have.
- Not exercised: interaction capture was off, so these findings come from code reading plus the UAT record.

---

## Files Audited
- /Users/jaime/workspace/futbold/frontend/src/features/roster/PositionBadge.tsx
- /Users/jaime/workspace/futbold/frontend/src/features/stats/PositionBreakdownTable.tsx
- /Users/jaime/workspace/futbold/frontend/src/types/player.ts
- /Users/jaime/workspace/futbold/frontend/src/features/import/ImportDialog.tsx
- 116-UI-SPEC.md, 116-UAT.md (baseline and operator evidence)

Registry audit: skipped, no third-party registries.
