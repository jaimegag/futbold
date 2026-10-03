# Phase 112 — UI Review

**Audited:** 2026-09-30
**Baseline:** 112-UI-SPEC.md (approved)
**Screenshots:** not captured (code-only audit; live roster holds minors' names, and browser UAT already passed by hand, see 112-UAT.md)
**Interaction captures:** off (workflow.ui_interaction_capture is false)

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | No copy added; link is aria-hidden with no label/title, as contracted |
| 2. Visuals | 3/4 | Matches contract; one unverified-by-test risk: maroon hover cue is mouse-only, no keyboard cue on avatar (by design) |
| 3. Color | 3/4 | Hover ring `#8b1c1c` hardcoded as an arbitrary hex (contract-mandated), duplicates brand maroon literal |
| 4. Typography | 4/4 | No type changes |
| 5. Spacing | 3/4 | Wrapper adds `align-middle`, a deviation from the spec class string (`inline-flex shrink-0 rounded-full`); justified and UAT-passed |
| 6. Experience Design | 3/4 | Active/deactivated branching correct; 36px phone target and focusable deactivated name link remain (named residuals) |

**Overall: 20/24**

---

## Top 3 Priority Fixes

No blockers. Warnings only:

1. **Hardcoded `#8b1c1c` and `#b8b8c8` literals split across `PlayerAvatar.tsx:50` and `PlayerAvatarLink.tsx:16`** — a future palette change must hit both files or the hover ring silently drifts — hoist both to a shared constant or CSS variable (e.g. `--avatar-ring`, `--brand-maroon`).
2. **Spec drift: `align-middle` is not in the UI-SPEC wrapper class string** — contract and code disagree; the next auditor will flag it — amend UI-SPEC "Wrapper classes" to include `align-middle` (rationale: avoids photo baseline growing table cell).
3. **Phone avatar tap target stays 36px (below 44px guideline)** and deactivated name links remain keyboard-focusable while pointer-disabled — accessibility debt, accepted as out-of-scope — track as a todo rather than leave only in SUMMARY residuals.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)
No user-visible strings added. `PlayerAvatarLink.tsx:13-14` uses `aria-hidden="true"` and `tabIndex={-1}`, no `aria-label`/`title`, exactly as the Copywriting Contract requires. Nothing to deviate from.

### Pillar 2: Visuals (3/4)
- Wrapper is a react-router `Link` to `/players/${props.id}` (`PlayerAvatarLink.tsx:12`), same destination as the name link; `rounded-full` keeps the circle (spec "Shape").
- Call sites branch on active at `columns.tsx:37-42` and `PlayerTable.tsx:130-134`; deactivated render bare `PlayerAvatar` (D-03). Phone call site keeps the avatar as a sibling of `flex-1 min-w-0` and the name `Link` retains `truncate block`; no truncate on the wrapper.
- Hover cue is pointer-only by design; keyboard users have no avatar affordance, acceptable because the name link is the tab stop. Score 3, not 4, because layout/overflow correctness rests entirely on manual UAT (jsdom cannot assert it) and the only automated proof is a built-CSS grep.

### Pillar 3: Color (3/4)
- Hover `ring-[#8b1c1c]` via `hover:[&_[data-slot=avatar]]:ring-[#8b1c1c]` (`PlayerAvatarLink.tsx:16`), as specified; maroon used only on the active-avatar hover. Resting ring `#b8b8c8` unchanged (`PlayerAvatar.tsx:50`).
- Two hardcoded hex literals in separate files, neither tied to a token. Spec-compliant but fragile (fix 1). No inactive-row color change; 60/30/10 unaffected.

### Pillar 4: Typography (4/4)
No font size/weight classes added in the phase's diff. Initials styling untouched.

### Pillar 5: Spacing (3/4)
- No padding, margin, border, or gap on wrapper; `shrink-0` preserves the 36/40px box; `gap-2.5` row unchanged.
- Added `align-middle` is an unspecified class (fix 2). Benign and recorded in SUMMARY key-decisions; no arbitrary spacing values introduced.

### Pillar 6: Experience Design (3/4)
- State coverage: active link, deactivated bare avatar, photo vs initials fallback all handled by one wrapper; tests A1-A6 cover link, one-link-per-player, deactivated negative (red-checked via mutation M1), and empty edges.
- Transition is `box-shadow` 150ms ease-out with `motion-reduce:` override, as contracted. No scale/transform/ring-width change, so no layout shift.
- Residuals (named, unchanged): 36px phone tap target; deactivated name link still focusable. No new loading/error paths needed.
- Per task constraints, hover ring, Tab order, 1280/390/360 layout, deactivated avatar, and reduced motion were verified by hand 2026-09-30 (112-UAT.md); not re-driven here.

---

## Files Audited
- /Users/jaime/workspace/futbold/frontend/src/features/roster/PlayerAvatarLink.tsx
- /Users/jaime/workspace/futbold/frontend/src/features/roster/PlayerAvatar.tsx (ring classes only)
- /Users/jaime/workspace/futbold/frontend/src/features/roster/columns.tsx
- /Users/jaime/workspace/futbold/frontend/src/features/roster/PlayerTable.tsx
- 112-UI-SPEC.md, 112-01-SUMMARY.md
