---
phase: 51-cup-penalty-shootouts
audited: 2026-06-23
baseline: 51-UI-SPEC.md
method: code-only (no Playwright-MCP in session; dev server hit login wall)
overall_score: 21/24
blockers: 0
warnings: 3
warnings_resolved: 3
resolved_in: ea27c6e
scores:
  copywriting: 4
  visuals: 3
  color: 4
  typography: 4
  spacing: 3
  experience_design: 3
---

> **Update 2026-06-23 (commit `ea27c6e`):** All 3 priority warnings fixed — penalty error `<p>`s moved inside their `space-y-1` input wrappers (Pillar 5/6), bracket inline-edit Save now shows `{isPending ? 'Saving...' : 'Save'}` (Pillar 6), and the Pencil edit button gained `aria-label="Edit match"` (Pillar 2). Frontend gate green (lint + 41 tests + build). Effective scores now 4/4 across all pillars.

# Phase 51 — UI Review (6-Pillar Audit)

Retroactive visual audit of the Cup Penalty Shootouts UI against `51-UI-SPEC.md`. This phase added penalty-shootout UI to existing surfaces (not a redesign); judged against the spec's stated contracts plus the UAT-driven gap fixes (51-05/51-06).

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | All declared labels, CTAs, errors, placeholders match spec exactly across 4 surfaces |
| 2. Visuals | 3/4 | Score displays + winner highlight correct; icon-only Pencil button has no aria-label |
| 3. Color | 4/4 | No hardcoded colors; destructive / muted-foreground / foreground tokens correct |
| 4. Typography | 4/4 | Standard scale steps only; font-bold/semibold/medium; tabular-nums on all score spans |
| 5. Spacing | 3/4 | Penalty error `<p>`s render outside their `space-y-1` wrappers (anchoring inconsistency) |
| 6. Experience Design | 3/4 | Penalty errors render after the Save button, not below their inputs; bracket Save has no "Saving..." pending text |

**Overall: 21/24**

## Top 3 Priority Fixes (all WARNING, none blocking)

1. **Penalty error messages detached from inputs** — `MatchDetailPage.tsx` ~335–343. `errors.penaltyFor`/`errors.penaltyAgainst` + helper text render as siblings of `</form>`, after the Save button on the wrapped row. Goals For/Against errors render inline below their inputs (inside `space-y-1` divs). Fix: move each penalty error `<p>` inside the corresponding `<div className="space-y-1">` that holds its `<Input>`.

2. **Bracket inline-edit Save button shows no pending text** — `CupBracketSection.tsx:113`. Spec interaction table requires "Saving..." + disabled during pending. Button disables (`updateMutation.isPending`) but text stays "Save". Fix: `{updateMutation.isPending ? 'Saving...' : 'Save'}` (mirror MatchDetailPage). Add forms (Add) have no spec pending requirement — only the inline-edit Save is a clear violation.

3. **Icon-only Pencil edit button lacks `aria-label`** — `CupBracketSection.tsx:122–125`. Bare `<button>` with only `<Pencil>` → no accessible name (WCAG 2.1 SC 4.1.2). Pre-existing control the phase modified around without remediation. Fix: add `aria-label="Edit match"`.

## Detailed Findings

### Pillar 1 — Copywriting (4/4)
All spec-declared strings verified exact: "Pen For"/"Pen Against" labels; "Penalty scores must differ — a shootout always has a winner." (path `['penaltyFor']`); "Enter both penalty scores or neither."; "HP"/"AP" placeholders (all 6 bracket inputs); "Pen scores must differ" (3 forms); "Save score" + "Saving..."; "Tied — add penalties to advance a winner, or save as a draw." (G6 hint, non-blocking). No generic CTAs. Note: the UI-SPEC's Component 3 code block has an internal inconsistency (example builds `2 : 1 (4) : (3)` while its text says `2 (4) : 2 (3)`); the implementation correctly follows the text/interaction-table form — a spec authoring error, not an impl error.

### Pillar 2 — Visuals (3/4)
Pass: `text-4xl font-bold tabular-nums` score; penalty parenthetical at same size/weight; bracket winner highlight `font-bold text-foreground` vs `text-muted-foreground`; penalty-aware `homeWins`/`awayWins`; `? : ?` placeholder. WARNING: icon-only Pencil edit button (`CupBracketSection.tsx:122–125`) has no accessible name (the adjacent Delete button has text and is fine).

### Pillar 3 — Color (4/4)
No hardcoded hex/rgb. Semantic tokens throughout: `text-destructive` (errors/delete), `text-muted-foreground` (helper/separators/loser/placeholder), `bg-muted/50` (OUR_MATCH card), `font-bold text-foreground` (winner). Result badges unchanged (green/amber/red). No accent applied to penalty inputs/notation/reveal. No new colors.

### Pillar 4 — Typography (4/4)
Sizes in use: text-xs/sm/base/lg/4xl (+ pre-existing 2xl h1) — all standard steps. Penalty-specific elements use only the 2 spec-declared weights (400 body/label, 700 score). font-medium/semibold appear only on pre-existing/inherited elements. `tabular-nums` on all 4 score spans.

### Pillar 5 — Spacing (3/4)
No arbitrary values. Pass: score form `flex items-end gap-4`; bracket add `flex flex-wrap gap-2 items-end`; bracket penalty inputs widened `w-14`→`w-16` (G5-cosmetic fix); H/A score inputs stay `w-14` (intentional). WARNING: penalty inputs sit in `space-y-1` divs but their error `<p>`s render outside `</form>` (lines ~335–343), unlike Goals For/Against whose errors are inside the same `space-y-1` div — visual anchoring inconsistency.

### Pillar 6 — Experience Design (3/4)
Pass: loading + query-error + mutation-error states; "Saving..." on the match-detail Save; disabled states (isPending, penTied, penHalfFilled); equal-penalty + half-filled guards; G6 non-blocking tied hint; `showPenalty` live-on-tie reveal via `watch()` + `Number.isInteger()`; form reset on match load (`[match, reset]`). WARNING ×2: bracket inline-edit Save lacks "Saving..." pending text; penalty errors detached from inputs (see Pillar 5). NOTED (not a defect): `isCupKnockout = round != null` only (no `format === 'CUP'`) — documented accepted decision in 51-CONTEXT.md gate note; `Match` type has no `format` field; theoretical risk only.

## Files Audited
- frontend/src/features/match/MatchDetailPage.tsx
- frontend/src/features/match/MatchTable.tsx
- frontend/src/features/player-view/MatchHistoryTab.tsx
- frontend/src/features/tournament/CupBracketSection.tsx
- frontend/src/types/match.ts, frontend/src/types/tournament.ts (type verification)
- 51-UI-SPEC.md, 51-CONTEXT.md, plans 51-01…06 SUMMARY.md

## Recommendation Count
- Blockers: 0
- Priority fixes (WARNING): 3
- Minor: 0
