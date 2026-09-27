# Phase 110: Player Page Responsive Layout - Pattern Map

**Mapped:** 2026-09-27
**Files analyzed:** 6 (2 modified components, 1 modified shared component (conditional), 3 test files)
**Analogs found:** 5 / 6 (all files have a direct in-repo analog; `multi-select-dropdown.tsx` is the "don't touch unless D-04" file, no new pattern needed)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `frontend/src/features/player-detail/PlayerDetailPage.tsx` (`filterRow`) | component (page section) | request-response (client-side filter UI) | `frontend/src/features/match/MatchesPage.tsx` (filter row, ~line 176-206) | exact — same "stack below `md`" responsive filter-row shape |
| `frontend/src/features/player-detail/PlayerPitchView.tsx` | component (wrapper) | transform (render prop passthrough) | `frontend/src/features/stats/PositionBreakdownTable.tsx` (`PositionPitchCard` caller in `PitchView`, ~line 316) | exact — already the established caller/callee pair from Phase 109 |
| `frontend/src/features/stats/PositionBreakdownTable.tsx` (`PositionPitchCard`, only if D-04-analog opt-in needed) | component | transform | itself (existing `showName` optional-prop precedent, ~line 182-193) | exact — same file, same optional-prop-with-safe-default technique |
| `frontend/src/components/ui/multi-select-dropdown.tsx` (only if 320px real-browser check still crops) | component | request-response | itself (existing `triggerClassName`/`fieldLabel` optional-prop shape) | exact — do not modify unless D-04 escape hatch triggers |
| `frontend/src/features/player-detail/PlayerDetailPage.test.tsx` | test | — | `frontend/src/features/stats/PositionBreakdownTable.test.tsx` (`mockMatchMedia` helper, lines 1-22) for any viewport-dependent assertions; existing file's own filter-row tests for class-list assertions | role-match |
| `frontend/src/features/player-detail/PlayerPitchView.test.tsx` | test | — | `frontend/src/features/stats/PositionBreakdownTable.test.tsx` describe block "phone pitch dot sizing" (lines 233-290) | exact — same cqw-vs-px assertion shape, new prop instead of viewport mock |
| `frontend/src/features/stats/PositionBreakdownTable.test.tsx` (extend, don't rewrite) | test | — | itself | exact |

## Pattern Assignments

### `frontend/src/features/player-detail/PlayerDetailPage.tsx` — `filterRow` (component, request-response)

**Analog:** `frontend/src/features/match/MatchesPage.tsx`

**Stacking wrapper pattern** (`MatchesPage.tsx` lines 176-178):
```tsx
{filtersAvailable && (
  <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-end md:gap-4">
```
D-01 says the player page must reuse exactly this `flex flex-col gap-3 md:flex-row` convention (not the 640px breakpoint originally floated).

**Full-width-until-md child pattern** (`MatchesPage.tsx` lines 179, 194):
```tsx
<div className="w-full md:w-48">
  ...
  <MultiSelectDropdown ... triggerClassName="w-full" />
</div>
```
D-02 maps directly: the `Select` gets `w-full md:w-40` (its current `w-40` moves behind an `md:` prefix) and the dropdown wrapper keeps `w-full` unconditionally with `triggerClassName="w-full"` (already present today).

**Current code to modify** (`PlayerDetailPage.tsx` lines 189-217, `filterRow`):
```tsx
const filterRow = (
  <div className="flex flex-col items-center">
    <div className="flex items-center gap-2 mb-4 max-w-[357px] mx-auto">
      <Select value={filter.tab} onValueChange={(v) => filter.setTab(v as StatsFilterTab)}>
        <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
        ...
      </Select>
      {filter.tab === 'by-season' && ... && (
        <div className="flex-1 min-w-0">
          <MultiSelectDropdown ... triggerClassName="w-full" maxHeight={200} />
        </div>
      )}
      {filter.tab === 'by-tournament' && ... && (
        <div className="flex-1 min-w-0">
          <MultiSelectDropdown ... triggerClassName="w-full" maxHeight={200} />
        </div>
      )}
    </div>
  </div>
);
```
Per D-01/D-02/D-03: change the inner row's `flex items-center gap-2` to `flex flex-col items-center gap-2 md:flex-row` (mirroring `MatchesPage`'s `flex-col ... md:flex-row`), change `SelectTrigger`'s `w-40` to `w-full md:w-40`, and change the two dropdown wrappers' `flex-1 min-w-0` to `w-full md:flex-1 md:min-w-0` (D-03: same rule for both Season and Tournament slots, and for the lone `Select` when All Time is selected — no wrapper needed there since it's not conditionally paired). Keep `max-w-[357px] mx-auto` on the outer container unchanged (357px cap predates this phase).

---

### `frontend/src/features/player-detail/PlayerPitchView.tsx` (component, transform)

**Analog:** `frontend/src/features/stats/PositionBreakdownTable.tsx` (`PositionPitchCard` and its `showName` optional-prop precedent)

**Current call site to modify** (`PlayerPitchView.tsx`, in the returned JSX):
```tsx
<PositionPitchCard
  player={{
    playerId: stats.player.id,
    playerName: stats.player.name,
    positionMinutes: stats.positionBreakdown,
  }}
  valueMode={valueMode}
  showName={false}
/>
```
D-06: add the new opt-in prop here, e.g. `sizing="fluid"`, alongside `showName={false}`.

**Optional-prop-with-safe-default precedent to copy** (`PositionBreakdownTable.tsx` lines 182-193):
```ts
interface PositionPitchCardProps {
  player: PlayerPositionBreakdown;
  valueMode: ValueMode;
  /** Defaults to true (this file's own PitchView). 109 D-07 sets it false on the player page. */
  showName?: boolean;
}

export function PositionPitchCard({ player, valueMode, showName = true }: PositionPitchCardProps) {
```
Follow this exact shape for the new prop: add it to the interface with a JSDoc comment naming which caller sets it and why, default it to the byte-unchanged behavior (`sizing?: 'fluid'` with `sizing === 'fluid'` short-circuiting to the phone branch, undefined/omitted preserving `isPhone` gating).

**Sizing branch to gate on the new prop** (`PositionBreakdownTable.tsx` lines 193-242, key lines):
```ts
export function PositionPitchCard({ player, valueMode, showName = true }: PositionPitchCardProps) {
  const isPhone = useIsPhoneViewport();
  ...
  const size = 21 + (entry.pct / denom) * 26;                    // desktop px formula
  const fontSize = size < 30 ? 7 : 8.5;
  const phone = phonePitchSizing(entry.pct / denom);              // phone cqw formula (D-07: reuse whole branch)

  const dotDimension = isPhone ? `${phone.dotCqw}cqw` : `${size}px`;
  const labelFontSize = isPhone ? `${phone.labelCqw}cqw` : `${fontSize}px`;
  const valueFontSize = isPhone ? `${phone.valueCqw}cqw` : `${fontSize - 1}px`;
  const showValue = isPhone ? phone.showValue : size >= 34;
```
D-06/D-07: introduce a single `forcePhoneSizing = sizing === 'fluid' || isPhone` (or equivalent) and replace every `isPhone ?` ternary above with `forcePhoneSizing ?` — this is a minimal, surgical change that keeps the `/stats` `PitchView` caller (which never passes the new prop) byte-identical, since `forcePhoneSizing` reduces to `isPhone` there. D-07 explicitly requires ALL four (`dotDimension`, `labelFontSize`, `valueFontSize`, `showValue`) to switch together — do not gate only the dot size.

**Media-query / phone-detection hook, unchanged, for reference** (`PositionBreakdownTable.tsx` lines 167-180):
```ts
const PHONE_MEDIA_QUERY = '(max-width: 639.98px)';

function useIsPhoneViewport(): boolean {
  const [isPhone, setIsPhone] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia(PHONE_MEDIA_QUERY);
    setIsPhone(mql.matches);
    const handleChange = (event: MediaQueryListEvent) => setIsPhone(event.matches);
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);
  return isPhone;
}
```
No change needed here — `sizing="fluid"` should skip/override this hook's result rather than replace the hook itself (per Claude's Discretion note in CONTEXT.md, either approach is acceptable, but overriding is lower-risk since it changes zero lines in the hook).

---

## Shared Patterns

### Responsive stacking convention ("stack below `md`")
**Source:** `frontend/src/features/match/MatchesPage.tsx` lines 176-206
**Apply to:** `PlayerDetailPage.tsx`'s `filterRow` only (D-01). Do not touch `/cards`, `/stats`, `/matches` — those are the reference, not modification targets.
```tsx
<div className="... flex flex-col gap-3 md:flex-row md:items-end md:gap-4">
  <div className="w-full md:w-48"> ... <MultiSelectDropdown triggerClassName="w-full" .../> </div>
</div>
```

### Optional-prop-with-safe-default for shared rendering
**Source:** `frontend/src/features/stats/PositionBreakdownTable.tsx` lines 182-193 (`showName`, established in Phase 109 D-07)
**Apply to:** the new `sizing` prop on `PositionPitchCard` (D-06), and — only if the D-04 escape hatch is exercised — a new opt-in prop on `MultiSelectDropdown`. In both cases: prop is optional, defaults reproduce current behavior exactly, and a code comment names which caller sets it non-default and why (cite the phase/decision number, e.g. "110 D-06").

### Real-browser verification only — jsdom cannot see layout
**Source:** CLAUDE.md "UI Components" section + `PositionBreakdownTable.test.tsx` comment block (lines 115-137)
**Apply to:** every claim in this phase about stacking or cropping. Per D-09, any regression test must assert *which branch/prop is taken* (cqw vs px units, class presence on the correct element), never just that a class string exists — see the truncate/Badge lesson already codified in CLAUDE.md and the `dotDimension`/`labelFontSize` cqw-vs-px test pattern below.

## Pattern Assignments — Tests

### `frontend/src/features/stats/PositionBreakdownTable.test.tsx` (existing — extend for `sizing="fluid"`)

**matchMedia mock helper to reuse or adapt** (lines 1-22):
```ts
function mockMatchMedia(matches: boolean) {
  const mql = {
    matches,
    media: '(max-width: 639.98px)',
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  } as unknown as MediaQueryList;
  window.matchMedia = vi.fn().mockReturnValue(mql) as unknown as typeof window.matchMedia;
  return mql;
}
```
For the new `sizing="fluid"` prop, the new test in `PlayerPitchView.test.tsx` should NOT need this mock at all (that's the point of D-06 — force the phone branch without depending on viewport). Instead, assert directly that cqw units appear when `sizing="fluid"` is passed regardless of `matchMedia` state (or with `matchMedia` deleted entirely, mirroring the `delete window.matchMedia` pattern at line 236/250 below, to prove the prop — not environment — drives the branch).

**Existing cqw-vs-px assertion shape to copy** (lines 233-256):
```ts
describe('phone pitch dot sizing (STAT-17)', () => {
  afterEach(() => {
    // @ts-expect-error jsdom does not implement matchMedia by default — restore that absence.
    delete window.matchMedia;
  });

  it('renders the phone-branch dot width in cqw units and the desktop branch in px', () => {
    mockMatchMedia(true);
    // render, find dot, ...
    expect(phoneDot?.style.width).toContain('cqw');

    // @ts-expect-error jsdom does not implement matchMedia by default
    delete window.matchMedia;
    // re-render desktop
    expect(desktopDot?.style.width).not.toContain('cqw');
  });
});
```
For `PositionBreakdownTable.test.tsx`'s own regression coverage (proving `/stats` `PitchView` stays byte-unchanged, D-06/SC-4): add a test that renders `PositionPitchCard` WITHOUT the new `sizing` prop at desktop viewport (`matchMedia` deleted or mocked `matches: false`) and asserts px units — pinning that the default path is untouched.

**Pure-function arithmetic pinning to copy** (lines 291-325, `phonePitchSizing`):
```ts
it('keeps the maximum dot at 27cqw, unchanged from the browser-verified value', () => {
  expect(phonePitchSizing(1).dotCqw).toBe(27);
});
```
No changes to `phonePitchSizing` itself are expected (D-06: "No new sizing constants"), so this block should stay green untouched — a good sanity check to re-run, not modify.

### `frontend/src/features/player-detail/PlayerDetailPage.test.tsx` (existing — extend for filterRow stacking)

No `matchMedia` mock is needed for the filter-row stacking change, since it's pure Tailwind responsive classes (no JS viewport branching) — D-09 says this must be proven in a real browser at 320/360/390/768px, not jsdom. The jsdom-side regression test should assert the *classes* are present on the correct elements (per D-09's "assert which branch/prop is taken, not class presence alone" — here there's no branch, so asserting the responsive class list itself, e.g. `toHaveClass('md:flex-row')`, is the correct level of proof for a CSS-only change). Look at existing `PlayerDetailPage.test.tsx` filter-row tests (search for `filterRow`, `SelectTrigger`, `MultiSelectDropdown` in that file) for the existing render/query setup to extend rather than duplicate.

### `frontend/src/features/player-detail/PlayerPitchView.test.tsx` (existing — extend for `sizing="fluid"`)

Mirror the `PositionBreakdownTable.test.tsx` "phone pitch dot sizing" describe block shape (see above): render `PlayerPitchView` with fixture data, assert the rendered `PositionPitchCard` internals carry cqw units (query the same dot/label/value DOM elements) even when no `matchMedia` phone match is mocked — proving the prop alone drives the branch, not viewport. Red-check per D-09: temporarily revert the `sizing` prop threading and confirm the new assertion fails (catches a no-op prop).

## No Analog Found

None — every file in scope has a direct, exact-match analog already established by Phase 98 (`phonePitchSizing`) and Phase 109 (`showName`, `filterRow`, `PositionPitchCard` extraction) in this same codebase.

## Metadata

**Analog search scope:** `frontend/src/features/player-detail/`, `frontend/src/features/stats/`, `frontend/src/features/match/`, `frontend/src/components/ui/multi-select-dropdown.tsx`
**Files scanned:** 6 (2 components read in full/relevant excerpt, 1 shared component read for the D-04 escape hatch, 2 test files read for existing mock/assertion patterns)
**Pattern extraction date:** 2026-09-27
