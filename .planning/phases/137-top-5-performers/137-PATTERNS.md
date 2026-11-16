# Phase 137: Top 5 Performers - Pattern Map

**Mapped:** 2026-11-15
**Files analyzed:** 2 modified (both tracked)
**Analogs found:** 2 / 2 (each file is its own analog; this is an in-place edit)

## File Classification

| Modified File | Role | Data Flow | Analog | Match |
|---|---|---|---|---|
| `frontend/src/features/stats/TopPerformersTable.tsx` | component + co-located pure helper | transform (rank) + render | itself | exact |
| `frontend/src/features/stats/TopPerformersTable.test.tsx` | test (vitest + RTL) | request-response (render asserts) | itself | exact |

Read-only context: `StatsPage.tsx:147` (`<TopPerformersTable data={aggregateStats} />`, no change), `scripts/seed-demo.sql`.

## Pattern Assignments

### `TopPerformersTable.tsx`

The only cap is `RANK_ORDINALS` (lines 29-30, 37, 40). Everything else (per-place grid, `${stat}:${value}` toggle key, aria-label builder, `VISIBLE_NAMES_PER_RANK = 3`) is count-agnostic.

```typescript
const RANK_ORDINALS = ['1st', '2nd', '3rd'] as const;   // :29  -> add '4th', '5th'
const VISIBLE_NAMES_PER_RANK = 3;                        // :30  unchanged

export function rankPlayers(data, stat) {
  const eligible = data.filter(d => d[stat] > 0);
  const distinctValues = Array.from(new Set(eligible.map(d => d[stat]))).sort((a, b) => b - a);
  const topValues = distinctValues.slice(0, RANK_ORDINALS.length);   // :37 cap follows the array length
  return topValues.map((value, index) => ({ ordinal: RANK_ORDINALS[index], value, players: ... }));
}
```

Per-place row markup (lines 118-161), to be left untouched. All places share these classes (Phase 102 D-01, extended by D-02):

```tsx
<div key={rank.value} className="grid grid-cols-[2rem_2rem_1fr] items-center gap-x-2 gap-y-1">
  ... <span className="text-sm text-muted-foreground">{rank.ordinal}</span>
      <span className="text-lg font-bold tabular-nums">{rank.value}</span>
      <span className="truncate block min-w-0 text-sm">{player.playerName}</span>
  ... <button ... className="col-start-3 justify-self-start text-xs text-muted-foreground hover:text-foreground">
```

Notes for the planner:
- Minimal edit is one line (literal `['1st','2nd','3rd','4th','5th']`). No layout change (D-03). No new code needed for "+N more" below 3rd.
- Update the stale comments that say "three": the line 24-28 helper comment is fine, but none says "three" explicitly. The file header has no cap prose.
- The 2rem ordinal column holds "4th"/"5th" at text-sm like "1st"/"2nd". Eyeball it at 360px in the browser check (STAT-24).

### `TopPerformersTable.test.tsx`

Fixture helpers to reuse (lines 6-32): `makeStat({playerId, playerName, goals, ...})`, `cardFor(title)`, `rankGroupsIn(card)`.

**Test 1, D-06 (`:70-75`), restate for five:**
```typescript
it('caps at the top three distinct values when five distinct values exist (9, 7, 5, 3, 1 -> only 9, 7, 5)', () => {
  const data = [9, 7, 5, 3, 1].map((goals, i) => makeStat({ playerId: i + 1, playerName: `P${i}`, goals }));
  expect(rankPlayers(data, 'goals').map(r => r.value)).toEqual([9, 7, 5]);
});
```
-> use 6+ distinct values (e.g. `[9, 7, 5, 3, 2, 1]`) and expect `[9, 7, 5, 3, 2]`. Retitle.

**Test 2, D-06 (`:258-278`), restate for five:** currently 8/5/5/3 asserting 1st-3rd, `queryByText('4th')` null, and name order `['Alice','Bob','Carol','Dan']`.
```typescript
expect(within(card).getByText('3rd')).toBeDefined();
expect(within(card).queryByText('4th')).toBeNull();
const nameSpans = Array.from(card.querySelectorAll('span.truncate')).map(el => el.textContent);
```
-> add a 4th and 5th distinct value plus a sixth distinct value, then assert `getByText` for 1st-5th, `queryByText('6th')` null, and the kept values. Extend the name-order array to match.

**Enumerating tests that need five places (D-06):**
- `:232` avatar test: its `[playerId, playerName]` loop has 4 entries across 3 ranks. Extend the fixture and loop to 5 places and retitle "all three ranks".
- `:304` D-01 shared-class test: `['1st','2nd','3rd']` markers and `['8','5','3']` values. Extend both lists to five, keeping the `Set(...).size === 1` and `not.toContain(BRAND_ACCENT_TEXT_CLASS)` assertions. Value strings must be distinct text in the card, so pick values such as 9, 7, 5, 3, 2.
- `rankPlayers` test at `:35` (8, 5, 5, 3 -> 1st-3rd) stays valid as is (it asserts only the first three ordinals).

**Optional one new regression test (Claude's discretion):** tie of 4+ at 4th or 5th shows "+N more". Copy the shape of `:373` ("renders the first 3 alphabetically plus the exact hidden count for 5 tied players") in the `"+N more" expansion` describe, with the tied group placed as the 5th distinct value. Also assert the aria-label. See `:510` for the label forms (`Show N more top scorers tied at V goals`).

Unchanged: tie/expand/reset/aria tests (`:352-560`). Keep them as they are. Gate: `cd frontend && npm run lint && npm run test && npm run build`. Known vitest parallel flakiness: use `--no-file-parallelism` for the true result.

## Demo seed shape (D-04), counts only

Totals in `scripts/seed-demo.sql` (12 players, 5 matches), summed from `player_match_stats` (lines 73-130+):
- Goals: Nico (player 9) = 6, Otto (player 12) = 3. That is **2 distinct non-zero totals**, no ties.
- Assists: Jasper (player 10) = 6, Felix (player 11) = 1. That is **2 distinct non-zero totals**, no ties.

Neither card gets near five places and neither has a 4+ tie. **A scratch SQL top-up is required.** Needed shape per card: at least 5 distinct non-zero totals, with 4+ players tied at 4th or 5th (so one place shows 3 names plus "+N more" and can be expanded). The other ten players have 0 goals and 0 assists, so a top-up is just `UPDATE player_match_stats SET goals=..., assists=...` on existing rows (ids 1-60, one per match x player, `source='MANUAL'`). It is a scratch file in `/private/tmp/claude-501/-Users-jaime-workspace-futbold/8a9a2fbf-717c-43f0-95f9-ce346f7bd4d7/scratchpad` or `local/`, never committed, with `seed-demo.sql` unchanged. Run after `bash scripts/seed-demo.sh` (it refuses any DB but `futbold_demo`), then drop `futbold_demo` afterwards. The aggregate view sums per player, so adjusting several rows per player is enough. The top-up should not push inconsistent match scores into anything the check reads; for a layout check this is acceptable.

## Shared Patterns

- Truncation: name stays on the inner `<span className="truncate block min-w-0 text-sm">`; never on the button or flex row (test at `:202` asserts the negative).
- Places are visually identical (Phase 102 D-01 / Phase 137 D-02): do not add per-place classes.
- `rankPlayers` never sorts `data` in place.

## No Analog Found

None.

## Metadata

**Analog search scope:** `frontend/src/features/stats/`, `scripts/seed-demo.sql`
**Files scanned:** 3 read in full or in part
**Pattern extraction date:** 2026-11-15
