# Phase 108: Token View Header - Pattern Map

**Mapped:** 2026-09-26
**Files analyzed:** 7 (1 reworked component, 3 call sites, 3 test files) + 1 new test file to create
**Analogs found:** 7 / 7 (this is a single-component rework — the "analog" for the new player-row
layout is a sibling block in the same call-site file, not a different feature)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|--------------------|------|-----------|-----------------|----------------|
| `frontend/src/features/player-view/PlayerViewHeader.tsx` | component | request-response (props-driven render) | `PlayerDetailPage.tsx` manager-layout heading block (lines 171-208) | exact (same visual contract, different element tree) |
| `frontend/src/features/player-detail/PlayerDetailPage.tsx` (token branch, ~line 243) | component (call site) | request-response | itself, manager branch (same file) | exact |
| `frontend/src/features/tournament/TournamentPage.tsx` (~line 187) | component (call site) | request-response | `PlayerDetailPage.tsx` token branch (same prop shape, `navLink` button emphasis) | role-match |
| `frontend/src/features/tournament/TournamentDetailPage.tsx` (~line 165) | component (call site) | request-response | `TournamentPage.tsx` token branch (identical `navLink` link-emphasis usage) | exact |
| `frontend/src/features/player-detail/PlayerDetailPage.test.tsx` | test | request-response | itself (pre-existing token-layout `describe` block, line 110) | exact — no new file needed |
| `frontend/src/features/tournament/TournamentPage.test.tsx` | test | request-response | itself (existing `vi.mock('@/features/player-view/PlayerViewHeader', ...)` stub, line 33) | exact — mock shields internals |
| `frontend/src/features/tournament/TournamentDetailPage.test.tsx` | test | request-response | itself (existing `vi.mock('@/features/player-view/PlayerViewHeader', ...)` stub, line 53) | exact — mock shields internals |
| `frontend/src/features/player-view/PlayerViewHeader.test.tsx` (NEW — does not exist yet) | test | request-response | none in this feature dir; nearest test-shape analog is `PlayerDetailPage.test.tsx`'s manager-layout heading assertions style (`getByRole('heading', ...)`) | no direct analog — first dedicated test for this component |

## Pattern Assignments

### `frontend/src/features/player-view/PlayerViewHeader.tsx` (component being reworked)

**Current full source** (`frontend/src/features/player-view/PlayerViewHeader.tsx:1-60`):
```typescript
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

interface PlayerViewHeaderProps {
  playerName: string;
  jerseyNumber: number;
  photoUrl: string | null;
  navLink?: { label: string; href: string; emphasis?: 'button' | 'link' };
}

const teamName = import.meta.env.VITE_TEAM_NAME ?? 'My Team';
const logoUrl = import.meta.env.VITE_TEAM_LOGO_URL as string | undefined;

export function PlayerViewHeader({ playerName, jerseyNumber, photoUrl, navLink }: PlayerViewHeaderProps) {
  return (
    <header className="border-b bg-background">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3 justify-between">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {logoUrl && (
            <img src={logoUrl} alt={teamName} className="h-8 w-8 object-contain shrink-0" />
          )}
          <span className="font-semibold text-lg truncate block min-w-0">{teamName}</span>
        </div>
        {navLink && (
          navLink.emphasis === 'button' ? (
            <Button asChild variant="outline" size="sm" className="shrink-0">
              <Link to={navLink.href}>{navLink.label}</Link>
            </Button>
          ) : (
            <Link to={navLink.href} className="text-sm text-muted-foreground hover:underline shrink-0">
              {navLink.label}
            </Link>
          )
        )}
      </div>
      <div className="max-w-2xl mx-auto px-4 pb-4 flex items-center gap-3">
        {photoUrl && (
          <img src={photoUrl} alt={playerName} className="h-12 w-12 rounded-full object-cover" />
        )}
        <p className="text-sm text-muted-foreground">
          #{jerseyNumber} — {playerName}
        </p>
      </div>
    </header>
  );
}
```

**What changes (per CONTEXT D-01 through D-09), row by row:**

1. **Team-name row** (lines 22-34): remove `truncate block min-w-0` from the `<span>` (D-08) —
   keep `font-semibold text-lg`, drop only the three truncation/flex-shrink classes so it wraps.
   Remove the `navLink` block from this row entirely (D-03) — it moves to the player row.
   Keep `items-center` on the row wrapper (D-09).
2. **Player row** (lines 50-57): replace the single `<p>#{jerseyNumber} — {playerName}</p>` with
   a two-line block copied from the manager-layout analog below: name at `text-lg font-semibold`
   (D-04) in a name/jersey wrapper carrying `min-w-0 flex-1` (D-05), jersey beneath at
   `text-sm text-muted-foreground` reading `#{jerseyNumber}` alone (D-06, no em dash, no name).
   Add the `navLink` block (moved from the team row) after the name/jersey block, `shrink-0`
   (D-05, D-07). Keep `items-center` on the row (D-07).
3. **Heading element per D-02:** add a prop (planner's call — e.g. `headingLevel?: 'h1' | 'p'` or
   `asH1?: boolean`, default should keep call sites simplest per Claude's Discretion) so
   `PlayerDetailPage`'s call renders `<h1 className="text-lg font-semibold">` and the two
   tournament pages render a non-heading element (`<p>`/`<div>`) with the **identical class
   string**, so the two render exactly the same visually per D-02.

**Visual analog for the new player-row markup** — `frontend/src/features/player-detail/PlayerDetailPage.tsx:171-186` (manager layout, this exact file, the reference D-04/D-06/D-07 cite by line number):
```tsx
<div className="flex items-center gap-3 mb-6">
  {player.photoUrl && (
    <img
      src={player.photoUrl}
      alt={player.name}
      className="h-12 w-12 rounded-full object-cover"
    />
  )}
  <div className="flex-1">
    <h1 className="text-lg font-semibold">{player.name}</h1>
    <p className="text-sm text-muted-foreground">#{player.jerseyNumber}</p>
    {playerQuery.data && !playerQuery.data.active && (
      <Badge variant="outline" className="mt-1">Deactivated</Badge>
    )}
  </div>
  <div className="flex gap-2">
    {/* Edit / Get Link buttons — analog for where navLink now sits on the player row */}
  </div>
</div>
```
Map: `<img>` photo → unchanged (D-07 "photo (if present) → name/jersey block → nav control").
`<h1 className="text-lg font-semibold">` → the new player-row heading (D-04), but wrapped in
`min-w-0 flex-1` instead of bare `flex-1` (D-05 requires wrap-not-truncate + name block takes the
available space while `navLink` stays `shrink-0`, which this manager block doesn't need since its
buttons are always short). `<p className="text-sm text-muted-foreground">#{player.jerseyNumber}</p>`
→ copy verbatim for the jersey line (D-06 says "identical to `PlayerDetailPage.tsx:181`").
Trailing button div → analog position for `navLink`, but `PlayerViewHeader` has exactly one slot,
not two.

**Truncation-removal precedent** (CLAUDE.md §"UI Components", inline comment already in the file at
`PlayerViewHeader.tsx:27-31`) — this is the comment to update/remove since the truncation it
describes is being deleted, not relocated:
```typescript
/*
  93-01 E1/overflow: the CLAUDE.md flex trap — truncation classes live on this
  inner span, never on the flex row itself, so the trailing navLink control stays
  fully visible and tappable at 360px and the team name yields. jsdom cannot
  observe this; the real proof is the phase's browser pass.
*/
```
Do not leave this comment describing behavior that no longer exists — either delete it or replace
with a comment noting D-08 (team name now wraps instead of truncating, since `navLink` no longer
shares this row).

---

### `frontend/src/features/player-detail/PlayerDetailPage.tsx` (token call site, ~line 243)

**Current call** (`PlayerDetailPage.tsx:243-248`):
```tsx
<PlayerViewHeader
  playerName={player.name}
  jerseyNumber={player.jerseyNumber}
  photoUrl={player.photoUrl}
  navLink={{ label: 'Tournaments', href: buildTokenHref('/tournaments', token), emphasis: 'button' }}
/>
```
**Change:** add whatever prop the planner picks for D-02's h1 semantics, set to render `<h1>` on
this page only (this is the ONE call site that gets the h1 variant — `/players/{id}?token=`).
`navLink`, `playerName`, `jerseyNumber`, `photoUrl` props are unchanged.

---

### `frontend/src/features/tournament/TournamentPage.tsx` (token call site, ~line 187)

**Current call** (`TournamentPage.tsx:187-192`):
```tsx
<PlayerViewHeader
  playerName={tokenPlayer!.name}
  jerseyNumber={tokenPlayer!.jerseyNumber}
  photoUrl={tokenPlayer!.photoUrl}
  navLink={{ label: '← My Card', href: buildTokenHref(`/players/${tokenPlayer!.id}`, token) }}
/>
```
**Change:** do NOT set the h1 prop (or explicitly set it to the non-h1 variant) — this page's own
`<h1>` is rendered by `PageShell` (`title="Tournaments"`, `PageShell.tsx:37`, using
`PAGE_TITLE_CLASS`). Confirms D-02's "exactly one `<h1>` per page" — PlayerViewHeader's player-row
name must render as `<p>`/`<div>` here, styled identically to the h1 case.

---

### `frontend/src/features/tournament/TournamentDetailPage.tsx` (token call site, ~line 165)

**Current call** (`TournamentDetailPage.tsx:165-170`), byte-identical shape to `TournamentPage.tsx`'s:
```tsx
<PlayerViewHeader
  playerName={tokenPlayer!.name}
  jerseyNumber={tokenPlayer!.jerseyNumber}
  photoUrl={tokenPlayer!.photoUrl}
  navLink={{ label: '← My Card', href: buildTokenHref(`/players/${tokenPlayer!.id}`, token) }}
/>
```
**Change:** same as `TournamentPage.tsx` — no h1 variant. This page's own `<h1>` is
`<h1 className={PAGE_TITLE_CLASS}>{tournament.name}</h1>` at `TournamentDetailPage.tsx:181`.

---

## Test Assignments

### `frontend/src/features/player-detail/PlayerDetailPage.test.tsx` — NO update required

This file does **not** mock `PlayerViewHeader` (confirmed: no `vi.mock('@/features/player-view/PlayerViewHeader'...)` present), so the real component renders inside the existing
`describe('PlayerDetailPage view navigation (UX-07)')` block's token-layout tests
(`mockSearch = new URLSearchParams('token=abc123')`, line 115). Searched every `it()` in this
block (lines 123-178+) for `#N —`/`jerseyNumber`/header-text assertions: **none exist.** The
existing tests assert on tab roles (`getByRole('tab', ...)`) and Match History content only, so
none of them touch the header's internal markup. **No red-check needed on this file** — nothing in
it currently asserts the old `#N — Name` shape.

If the planner adds a header-specific assertion to this file (rather than to the new
`PlayerViewHeader.test.tsx` below), the assertion should follow D-11(b): `screen.getByRole('heading', { level: 1, name: 'Test Player' })` for this page's token layout.

### `frontend/src/features/tournament/TournamentPage.test.tsx` — NO update required

Mocks `PlayerViewHeader` entirely (`TournamentPage.test.tsx:33-37`):
```typescript
vi.mock('@/features/player-view/PlayerViewHeader', () => ({
  PlayerViewHeader: ({ playerName }: { playerName: string }) => (
    <div data-testid="player-view-header-stub">{playerName}</div>
  ),
}));
```
This stub destructures only `playerName` and ignores every other prop — adding a new heading-level
prop on the real component call site does not break this mock or require a test change. No
assertion in this file reads `#N` or an em dash. Leave as-is.

### `frontend/src/features/tournament/TournamentDetailPage.test.tsx` — NO update required

Same shape, mocks `PlayerViewHeader` with `playerName` + `navLink` (`TournamentDetailPage.test.tsx:53-66`):
```typescript
vi.mock('@/features/player-view/PlayerViewHeader', () => ({
  PlayerViewHeader: ({
    playerName,
    navLink,
  }: {
    playerName: string;
    navLink?: { label: string; href: string };
  }) => (
    <div data-testid="player-view-header-stub">
      {playerName}
      {navLink && <a href={navLink.href}>{navLink.label}</a>}
    </div>
  ),
}));
```
Same reasoning as `TournamentPage.test.tsx` — extra props are ignored by the stub. No change
required.

### `frontend/src/features/player-view/PlayerViewHeader.test.tsx` — NEW FILE, no existing analog

No dedicated test for this component exists today (confirmed via `find` — only the `.tsx` itself).
This is where D-11's three jsdom assertions belong, since they test the component's own internals
directly (the two call-site test files mock it away and can't see inside it):

```typescript
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PlayerViewHeader } from './PlayerViewHeader';

// D-11(a): no element in the team row carries truncate/text-ellipsis
it('team name row has no truncation classes', () => {
  render(<MemoryRouter><PlayerViewHeader playerName="Test Player" jerseyNumber={7} photoUrl={null} /></MemoryRouter>);
  const teamNameEl = screen.getByText(/My Team|VITE_TEAM_NAME value/);
  expect(teamNameEl.className).not.toMatch(/truncate|text-ellipsis/);
});

// D-11(b): h1 on /players token view, NOT h1 on tournament pages
it('renders player name as h1 when asH1/headingLevel is set', () => {
  render(<MemoryRouter><PlayerViewHeader playerName="Test Player" jerseyNumber={7} photoUrl={null} /* h1 prop */ /></MemoryRouter>);
  expect(screen.getByRole('heading', { level: 1, name: 'Test Player' })).toBeDefined();
});
it('does not render an h1 when the h1 prop is omitted/false', () => {
  render(<MemoryRouter><PlayerViewHeader playerName="Test Player" jerseyNumber={7} photoUrl={null} /></MemoryRouter>);
  expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
});

// D-11(c): navLink is in the player row, not the team row
it('places navLink next to the player name, not the team name', () => {
  render(
    <MemoryRouter>
      <PlayerViewHeader playerName="Test Player" jerseyNumber={7} photoUrl={null}
        navLink={{ label: 'Tournaments', href: '/tournaments?token=abc', emphasis: 'button' }} />
    </MemoryRouter>
  );
  const link = screen.getByRole('link', { name: 'Tournaments' });
  const playerNameEl = screen.getByText('Test Player');
  // both share a nearer common ancestor than either shares with the team-name span
  expect(link.closest('div')?.contains(playerNameEl) || playerNameEl.closest('div')?.contains(link)).toBeTruthy();
});
```
Per CONTEXT D-11 and the CLAUDE.md memory rule "Red-check every regression test": **write each of
these against the pre-change `PlayerViewHeader.tsx` first and confirm they fail** (the h1 assertion
fails because no h1 exists yet; the navLink-placement assertion fails because it's on the team row
today; the negative truncation assertion is the only one that currently PASSES against the old
code in its team-row-only form — assert it again post-change to prove no regression, not to prove
the fix).

## Shared Patterns

### Truncation / flex-trap avoidance (CLAUDE.md §"UI Components")
**Source:** `CLAUDE.md` — "Never put `truncate` on a `<button>`", "The same trap fires on any flex
container", "To prove a truncation fix, render the real class list in a browser."
**Apply to:** `PlayerViewHeader.tsx`'s team-name row change (D-08). This phase is the mirror image
of the usual case — CLAUDE.md's rule is almost always "add an inner truncating span"; here it's
"remove truncation and let it wrap," so the fix is the row `<span>` losing `truncate block min-w-0`
rather than gaining an inner span. The browser-proof discipline still applies: D-10 requires the
two real-browser passes (configured team name + 40+ char stress name) at 360px/390px before
trusting the wrap behavior — jsdom cannot observe wrapping/overflow (CLAUDE.md, same section).

### Heading hierarchy — one `<h1>` per page
**Source:** `frontend/src/components/layout/PageShell.tsx:37` (`<h1 className={PAGE_TITLE_CLASS}>{title}</h1>`, only rendered when `title` prop is passed) and `TournamentDetailPage.tsx:181`
(`<h1 className={PAGE_TITLE_CLASS}>{tournament.name}</h1>`).
**Apply to:** `PlayerViewHeader.tsx`'s new heading-level prop (D-02) and all three call sites — the
`/players/{id}?token=` call site is the only one that should request the h1 variant; the two
tournament call sites already have a page-level h1 from `PageShell`/`TournamentDetailPage` and must
not add a second one.

### `navLink` discriminated slot — unchanged contract, only its position moves
**Source:** `PlayerViewHeader.tsx:13` (`navLink?: { label: string; href: string; emphasis?: 'button' | 'link' }`) plus its render branch at lines 35-48 in the current file.
**Apply to:** all three call sites — none change their `navLink` object shape or the `buildTokenHref` calls that build `href`. Only the JSX position of the render branch inside `PlayerViewHeader.tsx` moves (team row → player row).

## No Analog Found

None — this is a single-component rework where every call site and every touched test already
exists and was read directly above. The only genuinely new file is
`frontend/src/features/player-view/PlayerViewHeader.test.tsx`, whose starting shape is drafted
inline in the Test Assignments section rather than copied from an unrelated analog, since no other
component in this feature directory has a dedicated `.test.tsx` to pattern-match against.

## Metadata

**Analog search scope:** `frontend/src/features/player-view/`, `frontend/src/features/player-detail/`, `frontend/src/features/tournament/`, `frontend/src/components/layout/`
**Files scanned:** 8 (7 existing files read in full or by targeted range, 1 confirmed absent via `find`)
**Pattern extraction date:** 2026-09-26
