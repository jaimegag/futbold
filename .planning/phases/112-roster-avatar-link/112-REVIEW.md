---
phase: 112-roster-avatar-link
reviewed: 2026-10-01T02:20:00Z
depth: standard
files_reviewed: 4
files_reviewed_list:
  - frontend/src/features/roster/PlayerAvatarLink.tsx
  - frontend/src/features/roster/PlayerTable.test.tsx
  - frontend/src/features/roster/PlayerTable.tsx
  - frontend/src/features/roster/columns.tsx
findings:
  critical: 0
  warning: 0
  info: 2
  total: 2
status: issues_found
---

# Phase 112: Code Review Report

**Reviewed:** 2026-10-01T02:20:00Z
**Depth:** standard
**Files Reviewed:** 4
**Status:** issues_found (info only)

## Narrative Findings (AI reviewer)

## Summary

I reviewed the diff `c9f79c3b..HEAD` for the four roster files. The change adds `PlayerAvatarLink`,
uses it in the desktop photo cell and the phone card row, and adds tests A1 to A6. I found no
blockers and no warnings. Two info items follow.

Checked and found correct:

- **Hover CSS (Tailwind v4 variant order).** `hover:[&_[data-slot=avatar]]:ring-[#8b1c1c]` compiles
  to `@media(hover:hover){.…:hover [data-slot=avatar]{--tw-ring-color:#8b1c1c}}` in
  `frontend/dist/assets/index-BD5tNuEO.css`. That selector has specificity (0,3,0), which beats the
  avatar's own `.ring-[#b8b8c8]` at (0,1,0) in the same layer. `--tw-ring-shadow` is declared by
  `ring-2` on the same element, and its registered syntax is `"*"`, so the colour change reaches the
  computed `box-shadow` and the 150ms transition fires. Because the rule sits inside
  `(hover:hover)`, touch devices get no sticky hover. The `motion-reduce` rule is emitted too.
- **Layout.** The desktop `<td>` now holds an `inline-flex` box with `align-middle`. A 40px box
  aligned to the middle contains the strut of a 14px/20px line, so the line box stays 40px and the
  row does not grow. In the phone card the link is a flex item and inherits `shrink-0`. The name's
  `flex-1 min-w-0` box can still shrink, so the Phase 82 truncation shape is intact.
- **Click handling.** `BrandTable` gets no `onRowClick` from `PlayerTable`, so no row handler
  competes with the avatar click.
- **href.** It is built from the numeric `id` and is the same as the name link's. There is no
  injection surface.
- **Spec match.** The `className` string matches the UI-SPEC Interaction Contract (lines 102–110)
  exactly. The only addition is `align-middle`, the planner refinement recorded in the SUMMARY.
- **Accessibility.** `aria-hidden="true"` with `tabIndex={-1}` follows the axe
  `aria-hidden-focus` rule, which exempts `tabindex=-1`. Role queries skip the avatar link, so the
  name-order tests stay correct.
- **Tests.** `npx vitest run src/features/roster/PlayerTable.test.tsx` passed 31/31, and ESLint is
  clean on all four files. A5's click assertion catches a regression: jsdom ignores
  `pointer-events`, so a `pointer-events-none` anchor around a deactivated avatar would still
  navigate and fail the test.
- **Named residuals.** The 36px phone tap target and the focusable deactivated name link were
  re-checked against the code. Both are as the SUMMARY describes. They are not raised.

## Info

### IN-01: Screen readers now read active and deactivated rows' avatars differently

**File:** `frontend/src/features/roster/columns.tsx:37-42`, `frontend/src/features/roster/PlayerTable.tsx:130-134`
**Issue:** The `aria-hidden` link hides an active row's avatar from assistive tech: the initials
text, or the photo `alt={name}`. A deactivated row renders the bare `PlayerAvatar`, which is still
exposed. On desktop, moving through the table puts the photo column as blank for active players and
as "BC" for deactivated ones. On the phone card, a deactivated player reads as "BC Dorian Wells #6"
while an active one reads as "Alex Ruiz #11". This follows from D-02 and D-03 together and is
harmless, since the name is always present. It is an AT asymmetry that nobody documented, not a
defect.
**Fix:** Optional. If the asymmetry matters, hide the deactivated avatar from AT too, for example by
wrapping it in `<span aria-hidden="true" className="contents">`. That needs no anchor, so D-03 still
holds. Otherwise, note it as accepted in the UAT record.

### IN-02: The `photoUrl` fixtures in A4/A5 never render an `<img>` under jsdom

**File:** `frontend/src/features/roster/PlayerTable.test.tsx:665`, `:690`
**Issue:** Radix `AvatarImage` renders only after the image's `load` event fires. jsdom does not
load images, so with `photoUrl: 'https://example.test/…'` the DOM shows the initials fallback, the
same as for players without a photo. The fixtures suggest the photo-avatar path is covered, but it
is not exercised. The assertions themselves are still valid, because they key on the
`[data-slot="avatar"]` root, which exists in both cases.
**Fix:** Either drop the `photoUrl` overrides, or add a comment saying they are cosmetic under jsdom.
The photo-avatar case (the `align-middle` baseline concern) is a layout check for the browser UAT
anyway.

---

_Reviewed: 2026-10-01T02:20:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
