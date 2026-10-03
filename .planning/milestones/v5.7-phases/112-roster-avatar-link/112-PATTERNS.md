# Phase 112: Roster Avatar Link - Pattern Map

**Mapped:** 2026-09-30
**Files analyzed:** 4 (1 new, 3 modified)
**Analogs found:** 4 / 4

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `frontend/src/features/roster/PlayerAvatarLink.tsx` (new) | component (thin wrapper) | request-response (route nav) | `frontend/src/features/roster/PlayerAvatar.tsx` + name `<Link>` in `columns.tsx:47-57` | role-match |
| `frontend/src/features/roster/columns.tsx` (modify, photo cell L34-36) | component (table cell) | transform | itself (name cell L46-57, active/inactive branch) | exact |
| `frontend/src/features/roster/PlayerTable.tsx` (modify, L128) | component (card row) | transform | itself (name Link L130-139) | exact |
| `frontend/src/features/roster/PlayerTable.test.tsx` (modify) | test | request-response | itself: `renderTable` helper + `mobile card-stack` describe | exact |

## Pattern Assignments

### `PlayerAvatarLink.tsx` (new)

**Analogs:** `PlayerAvatar.tsx` (props shape, L37-57) and the name Link in `columns.tsx`.

**Imports pattern** (columns.tsx L2-3):
```tsx
import { Link } from 'react-router-dom';
import { PlayerAvatar } from './PlayerAvatar';
```

**Props to reuse** (PlayerAvatar.tsx L37-47). Take the same props as `PlayerAvatar` (name, photoUrl, id, size) and pass them straight through. The link target needs only `id`:
```tsx
export function PlayerAvatar({ name, photoUrl, id, size = 'md' }: {
  name: string; photoUrl: string | null; id: number; size?: 'sm' | 'md';
})
```
Note the avatar root has `data-slot="avatar"` (shadcn Avatar) and carries `ring-2 ring-[#b8b8c8]` (L50). Do not modify this file.

**Core pattern.** Build the wrapper from UI-SPEC lines 101-113. It is not copied from code:
```tsx
<Link
  to={`/players/${id}`}
  aria-hidden="true"
  tabIndex={-1}
  className="inline-flex shrink-0 rounded-full cursor-pointer
    hover:[&_[data-slot=avatar]]:ring-[#8b1c1c]
    [&_[data-slot=avatar]]:transition-[box-shadow] [&_[data-slot=avatar]]:duration-150
    [&_[data-slot=avatar]]:ease-out motion-reduce:[&_[data-slot=avatar]]:transition-none"
>
  <PlayerAvatar name={name} photoUrl={photoUrl} id={id} size={size} />
</Link>
```
- No `aria-label`, no `title`, no `focus-visible` classes, no `group`.
- Verify the descendant-variant utilities actually emit CSS under Tailwind v4. jsdom cannot prove it, so check in a real browser.
- Do not add `truncate` to the wrapper.

**Convention:** React-refresh lint. A component-only file exports no non-components, so no `eslint-disable` is needed.

---

### `columns.tsx` photo cell (L31-37)

**Current code:**
```tsx
{
  id: 'photo',
  header: '',
  cell: ({ row }) => (
    <PlayerAvatar name={row.original.name} photoUrl={row.original.photoUrl} id={row.original.id} />
  ),
},
```
**Pattern to copy:** the active/inactive branch on `row.original.active` used by the name cell (L49-53).
- Active: render `<PlayerAvatarLink ... />`.
- Inactive: render the bare `<PlayerAvatar ... />` with no anchor (D-03).
- Add the import next to `./PlayerAvatar` (L3). Keep the `PlayerAvatar` import because the inactive branch still uses it.

---

### `PlayerTable.tsx` card row (L127-141)

**Current code (L127-129):**
```tsx
<div className="flex items-center gap-2.5">
  <PlayerAvatar name={player.name} photoUrl={player.photoUrl} id={player.id} size="sm" />
  <div className="flex-1 min-w-0">
```
**Change:** swap L128 for `player.active ? <PlayerAvatarLink ... size="sm" /> : <PlayerAvatar ... size="sm" />`.
- The wrapper's `shrink-0` keeps it a sibling of the `flex-1 min-w-0` name box.
- Leave the `truncate block` name Link (L130-139) untouched.
- Update the comment at L103-108 only if it becomes misleading.
- Add the import beside the existing `PlayerAvatar` import.

---

### `PlayerTable.test.tsx` (modify)

**Helpers to reuse** (L9-34): `makePlayer`, and `renderTable` (wraps `PlayerTable` in `MemoryRouter` and returns the handlers).

**Scoping pattern** (L141, L231). Both renderers stay in the DOM under jsdom, so scope each query:
```tsx
const cards = screen.getByTestId('roster-cards');
const table = screen.getByRole('table');
within(cards).getBy...
```
**Matcher style:** no jest-dom. Use `toBeTruthy()`, `toBeNull()` and `getAttribute(...)` (L143, L428).

**New tests (D-07).** Put them in a new `describe('avatar link (ROST-13..16)')`.
- For each renderer (`table` and `cards`), query the avatar anchor with `container.querySelector('a[aria-hidden="true"]')`. `getByRole('link')` skips aria-hidden nodes, so it cannot find the avatar link.
- Assert `getAttribute('href') === '/players/1'`.
- Assert `getAttribute('aria-hidden') === 'true'`.
- Assert `tabIndex === -1` (or `getAttribute('tabindex') === '-1'`).
- Negative: an inactive player has `querySelector('a[aria-hidden="true"]') === null` in both renderers.
- Negative: `within(container).getAllByRole('link')` still has exactly one link per player.
- Do not assert layout class names (Phase 82/87 lesson).
- Red-check: stash the columns.tsx and PlayerTable.tsx changes and confirm the new tests fail.

**Existing tests that break or go stale (flag for the planner):**
1. **L575-577** (`opening a Radix dialog...`) uses `tableEl.querySelectorAll('tbody a')`. This selector is NOT filtered by aria-hidden, so it will now also match the empty-text avatar anchors for active rows. The `toEqual(['Dana Kim','Alex Ruiz','Dorian Wells'])` assertion will fail. Narrow it, for example to `tbody a:not([aria-hidden="true"])`.
2. **L277-279:** the stale comment "The Name column's Link is the only `<a>` in either renderer" must be updated (D-02). The `namesInOrder` helper uses `getAllByRole('link')`, which excludes aria-hidden anchors, so the helper itself stays green. The same holds for L507-509.
3. L178 `.opacity-60.bg-muted\\/30` is unaffected.

## Shared Patterns

### Active/inactive branch
**Source:** `columns.tsx` L49-53 and `PlayerTable.tsx` L132-136. Active rows get interactive styling, and inactive rows get non-interactive styling plus `pointer-events-none`. For the avatar, inactive rows get no anchor at all.

### Avatar color and ring ownership
**Source:** `PlayerAvatar.tsx` L33-35 and L50. The ring lives on `PlayerAvatar`'s `Avatar` root. The wrapper recolors it through the `[data-slot=avatar]` descendant selector and never edits `PlayerAvatar`.

### Verification gate
**Source:** CLAUDE.md. Run `cd frontend && npm run lint && npm run test && npm run build`. Full-suite vitest is flaky under parallelism on this machine, so use `--no-file-parallelism` or run `PlayerTable.test.tsx` alone for a true result. Check layout in a real browser at 1280px, 360px and 390px with a long name.

## No Analog Found

| File | Role | Reason |
|---|---|---|
| Hover-ring descendant-variant classes | styling | No other component recolors a child's ring from a wrapper. Use the UI-SPEC string and verify in a browser. |

## Metadata

**Analog search scope:** `frontend/src/features/roster/`
**Files read:** PlayerAvatar.tsx, columns.tsx, PlayerTable.tsx (L100-169), PlayerTable.test.tsx, plus CONTEXT and UI-SPEC
**Tracked-source check:** all paths are under `frontend/src/` (tracked, not capability mirrors)
**Pattern extraction date:** 2026-09-30
