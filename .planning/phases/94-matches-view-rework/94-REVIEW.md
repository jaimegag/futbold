---
phase: 94-matches-view-rework
reviewed: 2026-09-14T03:14:06Z
depth: standard
scope: gap-closure diff 0f5d6d0..HEAD (G-94-4 only) — the pre-0f5d6d0 review is at commit 92143ba
files_reviewed: 8
files_reviewed_list:
  - frontend/src/components/ui/multi-select-dropdown.tsx
  - frontend/src/features/match/MatchesPage.tsx
  - frontend/src/features/match/MatchesPage.test.tsx
  - frontend/src/features/stats/StatsPage.tsx
  - frontend/src/features/cards/CardsPage.tsx
  - frontend/src/features/cards/CardsPage.test.tsx
  - frontend/src/features/player-detail/PlayerTradingCard.tsx
  - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
findings:
  critical: 0
  warning: 4
  info: 6
  total: 10
status: issues_found
---

# Phase 94: Code Review Report (gap-closure round — G-94-4)

**Reviewed:** 2026-09-14T03:14:06Z
**Depth:** standard
**Files Reviewed:** 8
**Status:** issues_found (0 blockers)

## Summary

This reviews only the `0f5d6d0..HEAD` gap-closure diff: `labelledBy` → required `fieldLabel`,
an `sr-only` field-identity span inside the trigger, and `htmlFor` removed from the two
`/matches` captions.

**The fix itself is correct and I could not break it.** Specifically verified, not assumed:

- **All eight call sites are covered and no other consumer exists.** `grep -rn MultiSelectDropdown src`
  returns exactly four consumer files with two instances each (MatchesPage, StatsPage, CardsPage,
  PlayerTradingCard); `grep -rn 'fieldLabel=' src` returns exactly 8. `npm run build` (tsc) is green,
  so the required-prop change breaks nothing.
- **The `sr-only` span cannot leak into the card export.** `cardRef` (PlayerTradingCard.tsx:303) is
  attached to the 357×476 shell div; the filter row holding the dropdown is a *preceding sibling*
  (lines 264–299), structurally outside the `toBlob` capture. There are no snapshot tests, no
  `toHaveTextContent` assertions, and no non-test `textContent`/`innerText`/clipboard read path
  anywhere in `frontend/src` — the only clipboard write is `GetLinkDialog.tsx:81` on a URL string.
- **The new assertions genuinely go red on the pre-fix tree.** I reverted the five source files to
  `0f5d6d0` in a throwaway worktree and ran the three touched suites: **7 of the 8 new assertions
  failed** (the 8th, MatchesPage Test 4, is a declared non-regression truth that correctly passes
  both ways). Test 3 failed with `expected <label data-slot="label" …> to be null`, i.e. it really
  does catch the surviving `label[for]`.
- **Full suite green**: 42 files / 437 tests, plus `npm run lint` and `npm run build` (CLAUDE.md
  frontend gate). Worktree removed; `git status` clean.

The four warnings are all about the *durability* of the fix rather than its correctness — a stale
docstring that instructs the exact regression, a separator that the surface the gap was filed
against does not actually pin, two orphan `<label>` elements left one attribute away from the trap,
and a duplicated identity string. None of the proposed fixes adds a guard; three of them *remove*
something, which keeps this inside CLAUDE.md's calibration rules.

**On the StatsPage residual:** I am not flagging it. `StatsPage.test.tsx` is untouched by this diff
and remains a 72-line pure-function suite; the shared component's naming behaviour is pinned three
times over by the other suites, so a fourth render harness would outgrow what it guards
(Calibration rule 3). The only genuinely uncovered thing is StatsPage's two string literals, and
changing those is an owner-deliberate act — Calibration rule 1 says do not build for that. See
IN-05 for one wording correction in how that residual is described.

---

## Warnings

### WR-01: The `id` prop's docstring still documents the exact trap that reverts this fix

**File:** `frontend/src/components/ui/multi-select-dropdown.tsx:16`

**Issue:** The surviving docstring reads:

```ts
/** Applied to the trigger button so a caller's <Label htmlFor> can point at it. */
id?: string;
```

Fourteen lines below it, the new `fieldLabel` docstring names that same pattern as trap #1:
"A host-language `<label htmlFor>` still pointing at this trigger's id overrides
name-from-content and reverts the accessible name to the caption alone."

The interface therefore tells a contributor, as the documented *purpose* of `id`, to do the one
thing the file two paragraphs later calls a silent revert. This is not hypothetical: `htmlFor` on
those captions is precisely what commit `bd35f1b` had and what this diff removed. Nothing else in
the codebase uses `id` for labelling any more — its only remaining consumers are `MatchesPage.tsx`
(stable DOM handles) and `MatchesPage.test.tsx`'s `filterTrigger()` lookup.

**Fix:**
```ts
/**
 * Applied to the trigger button as a stable DOM handle (MatchesPage uses it so tests can
 * address each of the two side-by-side triggers unambiguously).
 *
 * Do NOT point a `<label htmlFor>` at this id — a host-language label overrides
 * name-from-content and reverts the `fieldLabel` fix below (G-94-4, trap #1).
 */
id?: string;
```

---

### WR-02: The `{' '}` separator is load-bearing, undocumented, and NOT pinned by the `/matches` tests

**File:** `frontend/src/components/ui/multi-select-dropdown.tsx:86`, `frontend/src/features/match/MatchesPage.test.tsx:822,834`

**Issue:** Two related problems, both proven by experiment.

`multi-select-dropdown.tsx:86` is:

```tsx
<span className="sr-only">{fieldLabel}</span>{' '}
```

That `{' '}` is a bare JSX whitespace expression with no comment. I deleted it in a scratch worktree
and re-ran the three suites: **CardsPage and PlayerTradingCard go red (4 tests), MatchesPage stays
fully green (3/3).** So:

1. It *is* load-bearing — `dom-accessibility-api` does **not** insert its own separator, and without
   it the computed name is `"Season2025"`, not `"Season 2025"`.
2. It reads as incidental formatting. A prettier/auto-format pass, or extracting the span into a
   helper, drops it with no local signal that anything was lost.
3. **The surface the gap was actually filed against does not catch its loss.** MatchesPage Test 1
   and Test 2 use `\s*` (zero-or-more):
   `/^Season\s*2025$/` matches `"Season2025"`. Only CardsPage/PlayerTradingCard's `/^Season\s/`
   (one-or-more) go red. The `/matches` filter row — the origin of G-94-4 — is protected only by
   two test files for two other pages.

This also falsifies one clause of the `fieldLabel` docstring, which asserts the name is "computed
identically by dom-accessibility-api and real browsers, since there is no self-reference edge case
to disagree about." There *is* a disagreement (separator handling); the `{' '}` masks it rather than
removing it. That clause is what a future maintainer will trust when deciding whether the space
matters.

**Fix:** three one-line edits.

```tsx
// The literal space is REQUIRED, not formatting: dom-accessibility-api concatenates
// name-from-content with no separator, so without it the accessible name computes as
// "Season2025". Deleting it keeps MatchesPage's own assertions green (G-94-4).
<span className="sr-only">{fieldLabel}</span>{' '}
```

```tsx
// MatchesPage.test.tsx:822 and :834 — \s+ pins the separator on the surface G-94-4 was filed against
expect(screen.getByRole('button', { name: /^Season\s+2025$/ })).toBe(filterTrigger('season'));
expect(screen.getByRole('button', { name: /^Tournament\s+All tournaments$/ })).toBe(
  filterTrigger('tournament')
);
```

And soften the docstring clause to say the two agree *on the composition order*, while noting the
separator must be supplied explicitly because they disagree about it.

---

### WR-03: The two `/matches` captions are still `<label>` elements, leaving trap #1 one attribute away

**File:** `frontend/src/features/match/MatchesPage.tsx:179-181,193-195`

**Issue:** `htmlFor` was removed but the element was not. Both captions still render as shadcn
`<Label>` — a real `<label>` element — with their `id`s intact, sitting directly above the trigger
whose `id` they used to target:

```tsx
<Label id="matches-season-label" className="text-xs mb-1 block">Season</Label>
<MultiSelectDropdown id="matches-season-filter" fieldLabel="Season" … />
```

Two consequences. Semantically, a `<label>` associated with no control is the wrong element for
what is now purely decorative caption text. Practically, this is the maximally inviting shape for
the regression the component's own docstring calls fatal: typing `htmlFor="matches-season-filter"`
back onto line 179 silently reverts the fix, and the only thing standing between the repo and that
is a test assertion (Test 3). A caption that is not a `<label>` makes the trap *structurally
unreachable* instead of test-caught — which removes a failure mode rather than adding a guard, so it
sits on the right side of CLAUDE.md's calibration rules.

**Fix:** render the caption as a non-label element carrying the same visual classes. Note the
shadcn `Label` base classes (`text-sm font-medium leading-none …`) must be ported so the sub-`md`
stacked layout UAT test 3 observed is unchanged, and `MatchesPage.test.tsx`'s four
`{ selector: 'label' }` queries (lines 528, 529, 660, 661, 721) plus Test 4 need the selector
updated to match.

```tsx
<span id="matches-season-label" className="text-xs font-medium leading-none mb-1 block">
  Season
</span>
```

Test 3 stays exactly as written — it asserts `label[for=…]` is null anywhere in the tree, which is
still the right durable negative.

---

### WR-04: The field identity is duplicated from the visible caption, and the drift is uncaught

**File:** `frontend/src/features/match/MatchesPage.tsx:180 vs 184`, `193 vs 197`

**Issue:** `"Season"` appears twice, two lines apart, as two independent literals — once as the
visible caption's JSX child, once as `fieldLabel`. Same for `"Tournament"`. Reword one and the
sighted user and the screen-reader user read different field names for the same control, which is
exactly the class of defect G-94-4 was.

I checked whether the tests catch it: they do not. A rename of the visible caption alone to, say,
`"Season(s)"` leaves **Test 4 green** (it asserts `textContent).toContain('Season')`, and
`"Season(s)"` contains `"Season"`) and **Test 1 green** (it pins `fieldLabel`, not the caption).
Nothing goes red.

**Fix:** one local constant per axis, consumed by both.

```tsx
const SEASON_FIELD_LABEL = 'Season';
const TOURNAMENT_FIELD_LABEL = 'Tournament';
…
<Label id="matches-season-label" className="text-xs mb-1 block">{SEASON_FIELD_LABEL}</Label>
<MultiSelectDropdown id="matches-season-filter" fieldLabel={SEASON_FIELD_LABEL} … />
```

Combines cleanly with WR-03's element change. Note this makes `fieldLabel` a non-literal expression
at two call sites — see IN-05 for why that interacts with the type-gate claim.

---

## Info

### IN-01: `matches-season-label` / `matches-tournament-label` ids are now dead in production code

**File:** `frontend/src/features/match/MatchesPage.tsx:179,193`

**Issue:** Their only production consumer was `labelledBy`, which this diff deleted. They now exist
solely so `MatchesPage.test.tsx` Test 4 can call `document.getElementById(...)`. Every other caption
query in the same file already uses `getByText('Season', { selector: 'label' })`.

**Fix:** either drop both ids and have Test 4 locate the captions the same way the rest of the file
does, or keep them and add a short comment saying they are deliberately test-only handles (WR-01's
rewritten `id` docstring is the model).

---

### IN-02: Test 4 asserts Tailwind class strings, which CLAUDE.md names as a proves-nothing shape

**File:** `frontend/src/features/match/MatchesPage.test.tsx:868-870,873-875`

**Issue:** Test 4 asserts `className` contains `text-xs`, `mb-1`, `block` on each caption. jsdom has
no layout engine, so this proves the strings are present, not that the caption renders as it did.
CLAUDE.md's UI Components section records two live defects where exactly this assertion shape stayed
green for the whole life of the bug. The `textContent` assertions in the same test already cover the
stated purpose ("both visible captions still render unchanged"); the class strings only add
brittleness — and they will need editing as part of WR-03.

**Fix:** drop the six `className` assertions, keep the `textContent` ones.

---

### IN-03: The new `PlayerTradingCard` describe does not inherit `vi.clearAllMocks()`

**File:** `frontend/src/features/player-detail/PlayerTradingCard.test.tsx:507-512`

**Issue:** The new block is a top-level sibling of `describe('PlayerTradingCard')` (line 107), so
that describe's `beforeEach(() => { vi.clearAllMocks(); … })` does not apply to it. `vitest.config.ts`
sets no `clearMocks`/`restoreMocks`, so these two tests run against accumulated mock state from the
preceding ~500 lines. Benign today — both tests set every mock they read via `mockResolvedValue`
(which overrides the outer block's `mockReturnValue(new Promise(() => {}))`) and neither asserts a
call count — but it is the only describe in the file without the clear.

The `Element.prototype.* = vi.fn()` assignments are consistent with the house pattern
(`MatchDetailPage.test.tsx:139`, `TournamentForm.test.tsx:31`, `PlayerDetailPage.test.tsx:114`), so
no finding there.

**Fix:** add `vi.clearAllMocks();` as the first line of the new `beforeEach`.

---

### IN-04: The two new CardsPage tests duplicate the file's existing render helper

**File:** `frontend/src/features/cards/CardsPage.test.tsx:112-131,133-155`

**Issue:** Each new test hand-rolls a `QueryClient` plus the same three `setQueryData` calls that
`renderWithQueryClient` (lines 37-51) already performs, and repeats the same three-line
`staleTime: Infinity` comment verbatim. The only real difference is the `staleTime` default and the
seeded payloads — both parameterisable. (The `staleTime: Infinity` itself is correct and the comment
justifying it is accurate: without it the seeded data is stale on mount, the unmocked
`playersApi.getAll` fires, and `retry: false` flips the page into its error branch before the
`await findBy*` resolves.)

**Fix:** give `renderWithQueryClient` an options bag — `renderWithQueryClient(players, { seasons,
tournaments, staleTime })` — and call it from both new tests.

---

### IN-05: "tsc blocks any trigger without a field identity" is true for omission only

**File:** `frontend/src/components/ui/multi-select-dropdown.tsx:31`

**Issue:** `fieldLabel: string` makes *omitting* the prop a compile error, which is the guarantee
that carries StatsPage's residual (see `94-04-SUMMARY.md:44,103`). It does not reject `fieldLabel=""`,
nor a variable that happens to be empty at runtime. That nuance is currently harmless — all eight
call sites pass string literals — but it stops being harmless the moment WR-04 is applied, since two
of them become expressions.

Recording it so the claim is not carried forward as stronger than it is. I am explicitly **not**
recommending a runtime assertion or a lint rule: an empty `fieldLabel` requires a deliberate edit by
the repo owner, which Calibration rule 1 says is a decision, not a threat.

**Fix:** narrow the wording to "tsc rejects any call site that omits `fieldLabel`."

---

### IN-06 (pre-existing, unchanged by this diff): `role="option"` wraps a real checkbox

**File:** `frontend/src/components/ui/multi-select-dropdown.tsx:136-156`

**Issue:** Each `role="option"` div contains a Radix `Checkbox` (`role="checkbox"`) and a `<label>`.
`option` is a children-presentational role, so the nested checkbox's role and checked state are
stripped from the accessibility tree; selection reaches AT only through the option's own
`aria-selected`, which *is* set correctly (line 139). The trigger also declares
`aria-haspopup="listbox"` with no `aria-controls` pointing at the popover listbox.

Not introduced or touched by this diff, and `aria-selected` means the state is conveyed — so this is
not a live defect. Noted only because the phase's stated goal is AT correctness on this exact
control, and a future a11y pass over the popover (as opposed to the trigger) would land here.

**Fix:** none required this phase. If revisited, add `aria-controls` on the trigger and confirm
option state announcement in a real screen reader — not in jsdom.

---

_Reviewed: 2026-09-14T03:14:06Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
