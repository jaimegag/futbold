---
phase: "117"
slug: "formation-aware-9v9-import"
audited: "2026-10-07"
baseline: 117-UI-SPEC.md
overall_score: 23
screenshots: not captured (code-only audit; real-browser evidence cited from 117-04 / 117-06)
---

# Phase 117 — UI Review

**Overall: 23/24.** The audit covered code only, scored against 117-UI-SPEC.md. The phase changed one UI surface: the Formation picker in
`frontend/src/features/import/ImportDialog.tsx`, plus the D-117-14 400 shown in the dialog's existing
error paragraph.

## Pillar Scores

| Pillar | Score | Key finding |
|--------|-------|-------------|
| Copywriting | 4/4 | Label "Formation" and helper text match the contract verbatim (`ImportDialog.tsx:318, 329`). Item text comes from `FORMATION_LABELS` (`types/match.ts:24`): `1-2-1-2-2-1 (default)` and `1-3-2-3`, as specified. The 400 renders verbatim in the existing `text-sm text-destructive` paragraph. CTAs are unchanged. |
| Visuals | 4/4 | A sibling field after Tournament/Match, using the same Select parts. The `Label htmlFor` / `SelectTrigger id="import-formation"` pair is present. No icon-only controls. |
| Color | 4/4 | No new colors or hex. Helper uses `text-muted-foreground`, error uses `text-destructive`. |
| Typography | 4/4 | Only `text-xs` (helper) plus stock Label/Select sizes. |
| Spacing | 3/4 | `space-y-4` between fields and `mt-1` on trigger and helper match the contract. The 360/390px checks were done in plan 117-04 Task 3, at 360×640 and 390×640, in both modes. The dialog fits with no horizontal overflow (dialog sW = cW) and the footer bottom sits at 535 of 640, so no scroll fix was needed. Capped at 3 because `DialogContent` has no `max-h`/`overflow-y-auto` guard: a taller future step could push the footer off a short viewport. That predates this phase and is not a defect today. |
| Experience Design | 4/4 | Visibility is derived at render time (`showFormation = squadSize === 9`, `:62-69`), and the picker is hidden otherwise rather than disabled. The attach default is the stored formation, else `DEFAULT_FORMATION`. The choice resets on mode, tournament or match change and on close (`open` is in the deps). The payload is `formation: showFormation ? formation : undefined`, so no stale value is sent. The D-117-14 refusal was observed verbatim in the real app (117-06, UAT test 2). |

## Findings

No blockers, no warnings.

- **Info:** `DialogContent` has no vertical overflow guard. It is not needed at the measured 640px height. If a later phase grows the upload step, add `max-h-[calc(100dvh-2rem)] overflow-y-auto` to this dialog only.
- **Info:** The auditor's two open items are closed by existing evidence. The 360/390px checks are in 117-04-SUMMARY.md Task 3. The `FORMATION_LABELS` strings were checked against the contract.
- CLAUDE.md's truncate traps on `<button>` and flex `<Badge>` do not apply: no `truncate` was added, and the Select is a stock Radix trigger.

## Top Fixes

None required.

---

_Audited by gsd-ui-auditor (code-only), file written by the orchestrator, which corrected the
Spacing pillar from the auditor's 3/4-unverified to 3/4-verified and closed both of its open items
with the 117-04 Task 3 measurements and a `FORMATION_LABELS` read._
