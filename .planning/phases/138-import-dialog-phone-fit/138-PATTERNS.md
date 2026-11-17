# Phase 138: Import Dialog Phone Fit - Pattern Map

**Mapped:** 2026-11-17
**Files analyzed:** 5 (+1 optional new component, +1 browser-check record)
**Analogs found:** 6 / 6

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `frontend/src/features/import/ImportPreviewTable.tsx` (modify: add phone card stack, share badge maps + option list + onOverrideChange) | component | request-response (controlled select) | `frontend/src/features/match/MatchTable.tsx` lines 177-233 | exact (card split) |
| `frontend/src/features/import/ImportPreviewCards.tsx` (optional new, or inline in the table file) | component | request-response | `MatchTable.tsx` card stack | exact |
| `frontend/src/features/import/ImportDialog.tsx` (modify: DialogContent height cap at ~253; check grid at ~369) | component | request-response | itself (line 253, 369) | self |
| `frontend/src/features/import/ImportPreviewTable.test.tsx` (modify: scope queries, add negative-truncate test) | test | n/a | `features/match/MatchTable.test.tsx` (`within(getByTestId('match-cards'))`) | exact |
| `frontend/src/features/import/ImportDialog.test.tsx` (modify: scope duplicated queries) | test | n/a | `MatchTable.test.tsx` | exact |
| `.planning/phases/138-.../138-0N-PLAN.md` browser-check task and record | verification | n/a | `.planning/phases/137-top-5-performers/137-02-PLAN.md` | exact |

All analog paths were checked as tracked source (`git ls-files` lists the import files and MatchTable.tsx; none is a mirror).

## Pattern Assignments

### Phone card stack in `ImportPreviewTable.tsx` (component)

**Analog:** `frontend/src/features/match/MatchTable.tsx:184-233`

**Split pattern** (cards `md:hidden` with a `data-testid`; the desktop table stays as is, wrapped `hidden md:block`):
```tsx
<div className="md:hidden space-y-2" data-testid="match-cards">
  ...
  <div key={row.id} className="bg-white rounded-md border p-3">
    <div className="flex items-center gap-2.5">
      <div className="flex-1 min-w-0">
        <span className="font-medium text-sm truncate block">{match.opponent}</span>
      </div>
      <Badge variant="outline" className={...}>{match.result}</Badge>
    </div>
    <div className="mt-1.5 text-xs text-muted-foreground ...">...</div>
```

**Adapt for D-01..D-05:**
- Line 1: `flex items-start gap-2`; name in `flex-1 min-w-0 break-words` (WRAP, no `truncate`, D-04); status `<Badge className={\`shrink-0 ${STATUS_BADGE[status]}\`}>` on the right.
- Line 2: `text-xs text-muted-foreground`, `{minutesPlayed} min · {isStarter ? 'Starter' : 'Sub'}` (D-02).
- Line 3: the Select at `w-full` (desktop keeps `w-48`).
- Phone list has NO `max-h-72` / inner scroll (D-07). Wrap the existing desktop box (current line 141, `max-h-72 overflow-y-auto border rounded`) in `hidden md:block`. Note the existing test at `ImportPreviewTable.test.tsx` lines ~58-67 asserts `document.querySelector('.hidden')` is null and no `md:block` anywhere, and `closest('[class*="max-h-72"]')`. Those must be updated, not loosened. Put `hidden md:block` on a NEW outer wrapper only if the assertions are rewritten to say the same thing about the table container. Otherwise apply `hidden md:block` directly to that max-h-72 div and rewrite the "stays visible below md" assertion to match the new, intentional split. Do not delete the test.

**Sharing (Claude's discretion, but required):** hoist the two `<Select>` branches (auto-matched, override/unresolved; current lines 63-121) into one local `PlayerSelect` component or render function taking `(m, override, triggerClassName)`. Both the table cell and the card call it. That keeps one `onOverrideChange` and one option list (skip, guest, candidates). Reuse the module-level `STATUS_BADGE` / `ROLE_BADGE` (lines 22-31).

**Existing Select handler to preserve verbatim** (lines 68-70):
```tsx
onValueChange={val =>
  onOverrideChange(m.csvName, val === 'skip' ? null : val === 'guest' ? 'guest' : Number(val))
}
```

**Trigger truncation (D-06).** `SelectTrigger` (`components/ui/select.tsx:40`) is `flex w-fit items-center justify-between ... whitespace-nowrap` and carries `*:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex`. It is a `<button>` with `display:flex`, so `truncate` on it or on the flex `select-value` span is inert (CLAUDE.md § UI Components). Pattern:
```tsx
<SelectTrigger className="w-full min-w-0 md:w-48">
  <SelectValue>
    <span className="truncate block min-w-0">{m.matchedPlayerName}</span>
  </SelectValue>
</SelectTrigger>
```
Only the auto-matched branch renders a selected name via children. The override branch uses Radix's own value mirroring of the SelectItem, so the planner must check (in the browser) that a long overridden player name also ellipsizes, and if not, render the chosen name as `<SelectValue>` children there too. Check computed `display` in the browser, not tags. `components/ui/dialog.tsx` and `select.tsx` are read-only.

### `ImportDialog.tsx` (component)

**Line 253 now:** `<DialogContent className="max-w-4xl sm:max-w-4xl w-full" aria-describedby={undefined}>`

Add the height cap on this element only, for all widths (D-07, D-08):
`className="max-w-4xl sm:max-w-4xl w-full max-h-[calc(100dvh-2rem)] overflow-y-auto"`.
The shared content is centred with `top-[50%] translate-y-[-50%]`, so a capped, scrolling box stays on screen. The footer stays inside the scroll (no sticky, D-09).

**Line ~369:** `<div className="grid grid-cols-2 gap-3">` (opponent + date, with `col-span-2` score line). Fix only if the 360px browser check shows overflow, for example `grid-cols-1 sm:grid-cols-2`. The date `Input type="date"` has an intrinsic min width on iOS, so add `min-w-0` to the grid children if needed. Width and wrapping fixes only (Claude's discretion). Same for the upload-step fields and the score-conflict buttons (~line 400+, in `space-y-2`): add `flex-wrap` / `w-full sm:w-auto` only where the check shows a problem.

### Tests (`ImportPreviewTable.test.tsx`, `ImportDialog.test.tsx`)

**Analog:** `features/match/MatchTable.test.tsx` lines 177-181:
```tsx
const cards = screen.getByTestId('match-cards');
expect(within(cards).getByText('Card FC')).toBeTruthy();
```
jsdom renders both halves, so each of the 347 + 76 lines of existing assertions that use `getByRole('combobox')`, `getByRole('table')` or `getByText(csvName)` may now match twice. Give the card stack a `data-testid` (for example `import-preview-cards`) and the table a container test id, and scope existing queries with `within(...)`. The existing table tests already use `within(screen.getByRole('table'))` and stay valid, because the card stack has no `role=table`. Never delete, skip or loosen a test.

**New test (assert the negative, per CLAUDE.md and `MatchDetailPage.test.tsx` precedent):**
```tsx
const el = within(cards).getByText('Caspian Reeve');   // inner span in the trigger
expect(el.tagName).not.toBe('BUTTON');
expect(el.closest('button')).not.toBeNull();            // it lives inside the trigger
expect(el.classList.contains('truncate')).toBe(true);
expect(el.getAttribute('data-slot')).not.toBe('select-value'); // not the flex container
```
Add a test that the card's CSV name element has no `truncate` class (wraps, D-04), and one for the minutes/role line (`34 min · Starter`).

Fixture shape to copy: `ImportPreviewTable.test.tsx` lines 6-31 (`PlayerMapping` with MATCHED / AMBIGUOUS entries). Add a very long `csvName` and a long `matchedPlayerName`.

### Browser check (plan task)

**Analog:** `137-02-PLAN.md`
- Datasource proof (line 228): `P="$(lsof -nP -iTCP:8080 -sTCP:LISTEN -t | head -1)" && ps eww -p "$P" | tr ' ' '\n' | grep -qx "SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo" && echo DATASOURCE_OK`
- Teardown (line 361): `! psql -lqt | cut -d'|' -f1 | tr -d ' ' | grep -qx futbold_demo && test ! -e local/138 && ... echo TEARDOWN-OK` (swap `local/137` for `local/138`).
- Seed with `bash scripts/seed-demo.sh`; guarded scratch SQL renames one demo player to a long name. Fabricated CSV goes in gitignored `local/138/`. Record layout facts only (widths 390 / 360 / desktop, `scrollWidth` vs `clientWidth`, computed `display`), with no screenshots or names. Servers are one-shot env prefixed, never exported. Avoid `confirm()` paths.

## Shared Patterns

### Truncate vs wrap
Source: CLAUDE.md § UI Components. Never `truncate` on a `<button>` or flex/`inline-flex` container (Badge, SelectTrigger). Use the inner `<span className="truncate block min-w-0">` for the dropdown value, and wrapping (`min-w-0 break-words`) for the CSV name.

### Card stack split
Source: `MatchTable.tsx:184` (`md:hidden space-y-2` + `data-testid`), the same in `roster/PlayerTable.tsx` and `tournament/TournamentTable.tsx`. The table side is `hidden md:block`.

### Width discipline
390px and 360px only; never write 320 into plans or tests.

## No Analog Found

| File | Role | Reason |
|---|---|---|
| Dialog `max-h` cap with `overflow-y-auto` on a `DialogContent` | config | No other dialog caps its height. Use the Tailwind classes above on `ImportDialog.tsx:253` only. |

## Metadata

**Analog search scope:** `frontend/src/features/{import,match}`, `components/ui/select.tsx`, Phase 137 plan
**Files scanned:** about 8
**Pattern extraction date:** 2026-11-17
