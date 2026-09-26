# Phase 105: Top Performers Podium Cleanup - Pattern Map

**Mapped:** 2026-09-24
**Files analyzed:** 2 (1 component, 1 test — no new files; both already exist and are modified in place)
**Analogs found:** 2 / 2 (both are cross-cutting idiom lookups within the same repo, since the file
being edited already contains the primary pattern to extend)

**Scope note:** This phase is a small, contained edit to two existing files
(`frontend/src/features/stats/TopPerformersTable.tsx` and its test). There is no new
role/data-flow surface to classify — both files stay `component` / `request-response` (client-side
render, no network call) exactly as they are today. Because the target file already contains
95% of the pattern it needs (an existing `aria-expanded` button, an existing `PerformerRank`
interface, an existing test suite with 14 `getByRole` queries), this map's job is narrower than
usual: it points at (1) how the rest of the codebase writes dynamic `aria-label` strings, since
`TopPerformersTable.tsx` has none today, and (2) how the rest of the codebase writes an
N-based singular/plural string, since none of the three new labels can hardcode "goals"/"more".

## File Classification

| File to Modify | Role | Data Flow | Closest Analog(s) | Match Quality |
|-----------------|------|-----------|--------------------|---------------|
| `frontend/src/features/stats/TopPerformersTable.tsx` | component | request-response (pure render of a data prop, no fetch) | itself (existing `aria-expanded` button, `:130-137`); `frontend/src/features/roster/PlayerRowActions.tsx` (dynamic `aria-label` idiom); `frontend/src/features/import/ImportDialog.tsx:443` (inline plural helper) | exact (self) for structure; role-match for the two idioms it lacks |
| `frontend/src/features/stats/TopPerformersTable.test.tsx` | test | request-response (RTL render + `getByRole` queries) | itself (existing 14 `getByRole('button', { name: ... })` queries, `:368` etc.); `frontend/src/features/player-detail/PlayerTradingCard.test.tsx:439` (name-query pattern with dynamic label) | exact (self) |

Both files are git-tracked source under `frontend/src/features/stats/` — verified below.

```
$ git ls-files -- frontend/src/features/stats/TopPerformersTable.tsx frontend/src/features/stats/TopPerformersTable.test.tsx
frontend/src/features/stats/TopPerformersTable.tsx
frontend/src/features/stats/TopPerformersTable.test.tsx
```

No gitignored mirror is involved anywhere in this phase.

## Pattern Assignments

### `frontend/src/features/stats/TopPerformersTable.tsx` (component, request-response)

**Primary analog: itself.** The file already has the exact skeleton STAT-20/STAT-21 extend —
don't reach outside it for the button/interface shape, only for the two idioms below.

**Existing button to extend** (`TopPerformersTable.tsx:129-138`):
```typescript
{hiddenCount > 0 && (
  <button
    type="button"
    aria-expanded={isExpanded}
    onClick={() => toggleRank(rankKey)}
    className="col-start-3 justify-self-start text-xs text-muted-foreground hover:text-foreground"
  >
    {isExpanded ? 'Show less' : `+${hiddenCount} more`}
  </button>
)}
```
Add `aria-label={...}` alongside the untouched `aria-expanded={isExpanded}` — do not remove or
rename that attribute (D-01 in 105-CONTEXT.md). Visible `children` text (`Show less` / `+N more`)
stays byte-identical (D-01: "Visible text stays `+{N} more`").

**`cards` array — natural place for noun/unit** (`TopPerformersTable.tsx:69-72`):
```typescript
const cards = [
  { title: 'Top Scorers', stat: 'goals' as const, ranks: rankPlayers(data, 'goals') },
  { title: 'Top Assisters', stat: 'assists' as const, ranks: rankPlayers(data, 'assists') },
].filter(card => card.ranks.length > 0);
```
CONTEXT.md's Claude's Discretion section suggests extending each object with a noun/unit pair
(e.g. `noun: 'top scorers'`, `unit: 'goals'`) rather than string-munging `card.title`. This keeps
the pattern local to the array literal already established here — no new shared type needed.

**Dynamic `aria-label` idiom — copy the template-literal shape, not any shared helper**
(`frontend/src/features/roster/PlayerRowActions.tsx:39,50,61,72,83`):
```typescript
aria-label={`Edit ${player.name}`}
aria-label={`Deactivate ${player.name}`}
aria-label={`Get Link for ${player.name}`}
aria-label={`Delete ${player.name}`}
```
And the multi-value form at `frontend/src/features/player-detail/PlayerTradingCard.tsx:547`:
```typescript
role="group" aria-label={`${stat.label}: ${stat.value}`}
```
Pattern: a plain template literal built inline at the JSX call site from values already in scope
(`player.name`, `stat.label`/`stat.value`) — no i18n layer, no `useMemo`, no extracted formatter
component. Apply the same shape for STAT-20's two label forms:
```typescript
// collapsed (D-01): `Show ${hiddenCount} more ${card.noun} tied at ${rank.value} ${card.unit}`
// expanded  (D-03): `Show less, ${card.noun} tied at ${rank.value} ${card.unit}`
```
`hiddenCount`, `isExpanded`, `rank.value` are already in scope at the button per CONTEXT.md's
"Integration Points" note (`TopPerformersTable.tsx:95-100`).

**Singular/plural idiom — copy the inline ternary shape, not any shared utility**
(`frontend/src/features/import/ImportDialog.tsx:443`):
```typescript
<p>{confirmResult.statsWritten} player stat{confirmResult.statsWritten !== 1 ? 's' : ''} imported, {confirmResult.eventsWritten} event{confirmResult.eventsWritten !== 1 ? 's' : ''} recorded.</p>
```
Pattern: `` `${n !== 1 ? 'plural' : 'singular'}` `` (or the suffix-only `${n !== 1 ? 's' : ''}`
form) computed inline, no `Intl.PluralRules`, no shared `pluralize()` helper. CONTEXT.md's
Claude's Discretion explicitly rules out a shared i18n/pluralize utility — this ImportDialog line
is the precedent for keeping it local and inline. Two axes need it here: the noun count
(`hiddenCount`, already `>0` so N could still be 1) and the stat-value unit (`rank.value`, e.g.
"1 goal" vs "5 goals") — apply the same `!== 1 ? 's' : ''` idiom to both independently, matching
card noun ("top scorer" vs "top scorers") and unit ("goal" vs "goals" / "assist" vs "assists").

**`place` field removal** (`TopPerformersTable.tsx:18-23` interface, `:40-47` return):
```typescript
export interface PerformerRank {
  place: number;      // DELETE this line (D-06)
  ordinal: string;
  value: number;
  players: AggregateStat[];
}
...
return topValues.map((value, index) => ({
  place: index + 1,   // DELETE this line (D-06)
  ordinal: RANK_ORDINALS[index],
  value,
  players: eligible...
}));
```
No analog needed elsewhere — this is a pure deletion of a dead field local to this file, confirmed
unused by `StatsPage.tsx:147` (the only consumer, per CONTEXT.md).

---

### `frontend/src/features/stats/TopPerformersTable.test.tsx` (test, request-response)

**Primary analog: itself.** 14 existing `getByRole('button', { name: '+N more' | 'Show less' })`
queries already establish the accessible-name query idiom this phase must update, e.g.:
```typescript
// :368
expect(within(card).getByRole('button', { name: '+1 more' })).toBeDefined();
// :401
const toggle = within(card).getByRole('button', { name: '+2 more' });
// :407
const collapseButton = within(card).getByRole('button', { name: 'Show less' });
// :431
const scorerToggles = within(scorerCard).getAllByRole('button', { name: '+1 more' });
```
Update each occurrence's `name:` to the new `aria-label` string (e.g.
`{ name: 'Show 1 more top scorers tied at 5 goals' }` — exact plural form depends on N and value).
Per CONTEXT.md's Integration Points note, occurrences are at lines
`:368, 387, 401, 407, 413, 431, 433, 437, 438, 453, 454, 464, 465, 475` — all in the `describe`
block covering Behavior Tests 1–6 (`:340-488` roughly).

**Keep at least one visible-text assertion** to prove "no visible change" — the existing
`toMatchObject`/`textContent` idiom already used elsewhere in this file for visible strings (e.g.
`card.querySelectorAll('span.truncate')` mapped to `.textContent`, `:383,405,411,462`) is the
right shape; add an equivalent `toggle.textContent` check (`+1 more` / `Show less`) alongside the
updated `getByRole` name query, rather than relying on the `name:` match alone to prove the
visible copy didn't change.

**`place` field removal in test** (`TopPerformersTable.test.tsx:44,46,48`):
```typescript
expect(ranks[0]).toMatchObject({ place: 1, ordinal: '1st', value: 8 });   // drop `place: 1,`
expect(ranks[1]).toMatchObject({ place: 2, ordinal: '2nd', value: 5 });   // drop `place: 2,`
expect(ranks[2]).toMatchObject({ place: 3, ordinal: '3rd', value: 3 });   // drop `place: 3,`
```
`toMatchObject` already only asserts the keys present in the expected object, so dropping the
`place: N` key from each call is sufficient — no other assertion shape change needed (D-06).

**Test title rename** (`TopPerformersTable.test.tsx:77`):
```typescript
it('sorts tied players alphabetically (locale-aware, case-insensitive) with ascending playerId as the tiebreak for identical names', () => {
```
Per D-07, rename only the string literal; the test body (`:78-89`) and the `localeCompare` +
`playerId` tiebreak comparator it exercises (`TopPerformersTable.tsx:46`) stay byte-identical.
New title must describe what the test actually proves (locale-aware `localeCompare` ordering +
ascending `playerId` tiebreak on identical names), not claim general case-insensitivity — the
comparator here is `localeCompare` default sensitivity, not a deliberately case-folding scheme.

**Secondary analog for dynamic-label query style**
(`frontend/src/features/player-detail/PlayerTradingCard.test.tsx:439,448`):
```typescript
const button = screen.getByRole('button', { name: /save card|share card/i }) as HTMLButtonElement;
```
Only relevant if a regex/partial match is ever preferred over an exact string for one of the new
queries; CONTEXT.md's specifics section gives exact verbatim label strings to test against, so
prefer exact string `name:` matches (matching this test file's existing exact-string idiom, not
PlayerTradingCard's regex idiom) unless a test needs to match across a varying N/value.

**Red-check reminder (project memory, not code to copy):** after writing the new `aria-label`
assertions, revert the component change and confirm the updated tests fail for the right reason
before trusting green — per `regression-test-red-check-rq-act-flush.md` and CLAUDE.md's testing
calibration.

---

## Shared Patterns

### Dynamic `aria-label` string construction
**Source:** `frontend/src/features/roster/PlayerRowActions.tsx:39-83`,
`frontend/src/features/player-detail/PlayerTradingCard.tsx:547`
**Apply to:** the two new `aria-label` attributes on the podium "+N more"/"Show less" button in
`TopPerformersTable.tsx`
```typescript
aria-label={`Edit ${player.name}`}
role="group" aria-label={`${stat.label}: ${stat.value}`}
```
Both are plain inline template literals at the JSX call site — no formatter function, no i18n
library, no memoization. Follow this exact shape for the two new labels.

### Inline singular/plural suffix
**Source:** `frontend/src/features/import/ImportDialog.tsx:443`
**Apply to:** the noun ("top scorer"/"top scorers") and unit ("goal"/"goals",
"assist"/"assists") portions of both new labels
```typescript
{confirmResult.statsWritten} player stat{confirmResult.statsWritten !== 1 ? 's' : ''} imported
```
CONTEXT.md explicitly forbids introducing a shared pluralize/i18n utility for this — the fix stays
local to `TopPerformersTable.tsx`, either as an inline ternary at each label's template literal or
a tiny local function co-located in the file (planner's choice per Claude's Discretion), matching
this ImportDialog precedent's "no shared utility" shape rather than its exact syntax.

### Accessible-name test queries (`getByRole`/`getAllByRole` with `name:`)
**Source:** `TopPerformersTable.test.tsx` itself (14 existing occurrences, e.g. `:368, 401, 407, 431`)
**Apply to:** every one of the 14 listed occurrences in the same file — all must move from the old
`name: '+N more'`/`name: 'Show less'` values to the new label strings, while a parallel
`textContent` check (see "Core Pattern" above) proves the visible copy is unchanged.

## No Analog Found

None. All three changes (STAT-20 label, STAT-21 field removal, TEST-23 title rename) are either
self-contained within the target file/test or covered by an in-repo idiom found above. No new
role or data-flow surface is introduced by this phase.

## Metadata

**Analog search scope:** `frontend/src/features/**/*.tsx` and `**/*.test.tsx` (`aria-label=`
grep across all features + components/layout; plural/`=== 1` grep across all `.tsx` non-test
files); `frontend/src/features/stats/TopPerformersTable.tsx` and its test read in full (149 and
~488 lines respectively — both under the 2,000-line single-read threshold).
**Files scanned:** 2 target files (read in full) + ~9 grep-located analog files (read via targeted
`grep`/line excerpts, no full reads).
**Pattern extraction date:** 2026-09-24
