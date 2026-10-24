---
phase: 124-roster-rework
reviewed: 2026-10-19T02:50:17Z
depth: standard
files_reviewed: 17
files_reviewed_list:
  - CLAUDE.md
  - backend/src/main/java/com/futbold/player/PlayerDto.java
  - backend/src/main/java/com/futbold/player/PlayerRepository.java
  - backend/src/main/java/com/futbold/player/PlayerService.java
  - backend/src/test/java/com/futbold/player/PlayerControllerIT.java
  - frontend/src/features/cards/CardsPage.test.tsx
  - frontend/src/features/match/MatchRowActions.tsx
  - frontend/src/features/roster/GetLinkDialog.test.tsx
  - frontend/src/features/roster/PlayerForm.test.tsx
  - frontend/src/features/roster/PlayerRowActions.tsx
  - frontend/src/features/roster/PlayerTable.test.tsx
  - frontend/src/features/roster/PlayerTable.tsx
  - frontend/src/features/roster/PositionBadge.tsx
  - frontend/src/features/roster/RosterPage.test.tsx
  - frontend/src/features/roster/columns.tsx
  - frontend/src/features/tournament/TournamentRowActions.tsx
  - frontend/src/types/player.ts
findings:
  critical: 0
  warning: 0
  info: 4
  total: 4
status: issues_found
---

# Phase 124: Code Review Report

**Reviewed:** 2026-10-19T02:50:17Z
**Depth:** standard
**Files Reviewed:** 17
**Status:** issues_found (Info only)

## Summary

I reviewed the phase-124 diff (`1ae6e3bc..HEAD`) for every listed file, plus the code it calls:
TanStack table-core 8.21.3's `getSortedRowModel` / `RowSorting`, shadcn `Button` / `TableCell`,
`SortableHeader`, `PageShell`, `TournamentForm`'s season schema, `SecurityConfig`, and the
`Match` / `Player` entity id and date types.

**No blocker and no warning.** What I checked and found correct:

- **Backend (ROST-22/23).** The JPQL aggregates match D-01/D-02 (`minutesPlayed > 0`, latest
  `matchDate`, any tournament) and D-09/D-10/D-11 (lowest non-null season, any squad including
  SCHEDULED, absent means null). The `(Long)` / `(LocalDate)` / `(String)` casts match the entity
  types (`Player.id` and `Match.id` are `Long`, `Match.matchDate` is `LocalDate`). No other
  constructor of `PlayerResponse` exists. `/api/players` is still `authenticated()`.
- **Sorting (D-05, D-11).** The pinned `ACTIVE_GROUP_SORT` entry is evaluated before the user's
  column, so `sortUndefined: 'last'`'s early return can never lift a deactivated row above an
  active one. `'last'` returns before the `isDesc` inversion, so nulls really do sort last in both
  directions. Mapping null to undefined in the accessor is required and is done in both columns.
  The explicit `sortDescFirst` on Joined is correct: `getAutoSortDir` keys off the first row, and
  an undefined first row gives `'desc'`.
- **Deploy window.** An old API that omits the fields gives `undefined`. Every render path guards
  it before `parseISO` (`?? undefined` in the accessors, a truthy check on mobile).
- **ROST-24.** Deactivated names are plain `<span>`s with no tabindex or aria-hidden. Active names
  keep the `block truncate` `<Link>`. No `truncate` sits on a `<button>` or a flex `Badge`
  (CLAUDE.md § UI Components).
- **Pills.** `cn()` is twMerge-backed, so `h-7` / `rounded-full` / `px-3` / `shadow-none` and the
  hover colours correctly override the `outline` + `xs` variant classes. Each visible label is
  contained in its aria-label (WCAG 2.5.3 label-in-name holds).
- **ActualRoleBadge deletion.** `git grep` outside `.planning/` finds no remaining reference to
  `ActualRoleBadge` or to `PositionBadge`'s removed `selected` prop. The "Mirrors
  PlayerRowActions" comments in `MatchRowActions` / `TournamentRowActions` were correctly
  rewritten. The CLAUDE.md Position badges bullet is accurate.
- **Gates re-run here.** `vitest run src/features/roster src/features/cards --no-file-parallelism`:
  111/111 passed. `npm run lint`: clean. I did not re-run `mvn verify`; 124-01-SUMMARY records
  Failsafe 106/106 green with all nine ITs.

The four Info items below are robustness and maintainability notes. Per CLAUDE.md calibration
(one developer, one manager), none of them justifies a new guard or test round. Two I considered
and rejected:

- **Backend accepts any `season` string, and `MIN` is lexical.** Only the manager's form writes
  this column, and its regex has been in place since Phase 2. Live data is all `YYYY-YY`.
  Reaching this needs a deliberate direct API call (calibration rule 1).
- **360px pill fit.** Already handed to UAT in 124-03-SUMMARY, with a pre-authorized `px-2`
  remedy.

## Info

### IN-01: `sortUndefined: 'last'` makes the comparator inconsistent for two never-played/never-squadded rows

**File:** `frontend/src/features/roster/columns.tsx:95-96,117-118`
**Issue:** In table-core 8.21.3 (`getSortedRowModel.js:59-61`), when either value is undefined,
`'last'` returns `aUndefined ? 1 : -1` immediately. So for two undefined rows, the comparator
returns `1` for (a,b) and also `1` for (b,a). That breaks the `Array.prototype.sort` contract. It
also returns before TanStack's row-index stable fallback and before any later multi-sort entry
(shift-click), so a secondary sort never applies among null rows. In practice V8's
insertion/merge paths keep input order (jersey ascending from the API), so nothing is visibly
wrong today. Tests S3/S4 deliberately leave the null pair unordered for this reason
(`PlayerTable.test.tsx:514,529`).
**Fix:** No action needed under current data sizes. If deterministic tie-breaking among nulls
ever matters, replace `sortUndefined` with an explicit comparator that returns `0` for two nulls.
A custom `sortingFn` still sees the `desc` inversion, though, so the D-05 "last in both
directions" rule then has to come from a pinned trailing key rather than from `sortUndefined`.
Leaving it alone and keeping the existing comment is acceptable.

### IN-02: Every single-player endpoint computes whole-team activity to fill one response

**File:** `backend/src/main/java/com/futbold/player/PlayerService.java:28-32,52,64,74,81,117,128-138`
**Issue:** `findById`, `create`, `update`, `deactivate`, `reactivate` and `uploadPhoto` each call
`loadActivity()`. That runs both GROUP BY aggregates over every stats row and every squad row, and
builds two whole-team maps only to read one key. For `create` the result is always null for both
fields, since a freshly inserted player has no stats or squads. Correctness is unaffected, and
performance is out of v1 scope. It is still misleading code: a reader would assume the activity
call matters on create.
**Fix:** For `create`, pass an empty snapshot, e.g.
`private static final PlayerActivity NO_ACTIVITY = new PlayerActivity(Map.of(), Map.of());` and
`return toResponse(playerRepository.save(player), NO_ACTIVITY);`. Optionally add per-player
variants of the two queries (`WHERE pms.player.id = :id`) for the other single-row paths. Not
required.

### IN-03: IT seeds hard-coded primary keys that the sequences never learn about

**File:** `backend/src/test/java/com/futbold/player/PlayerControllerIT.java:72-83`
**Issue:** `seedActivity()` inserts `tournaments` ids 1–3 and `matches` ids 1–5 explicitly.
`TRUNCATE` leaves both sequences untouched (and `RESTART IDENTITY` would only reset them to 1).
A future test in this class that seeds activity and then creates a tournament or match through
the API would hit a primary-key collision on id 1 and fail confusingly. No current test does
this, so this is fragility, not a live failure.
**Fix:** Let the database assign ids and capture them. For example, use
`Long t1 = jdbcTemplate.queryForObject("INSERT INTO tournaments (name, format, season) VALUES ('Spring League','LEAGUE','2025-26') RETURNING id", Long.class);`
and use the returned ids in the `matches` / `match_squads` / `player_match_stats` inserts.

### IN-04: The divider before Delete can end a wrapped pill row on its own

**File:** `frontend/src/features/roster/PlayerRowActions.tsx:35,75`
**Issue:** The container is `flex flex-wrap`, and the divider `<span className="w-px h-4 mx-1 …">`
is a separate flex item. Wrapping is expected at 768px desktop (per 124-03), and possibly at
360px. My estimate there is about 293px of pills against about 302px of card content width
(`PageShell px-4` + card `p-3` + border), roughly 9px of margin. When the row wraps right before
Delete, the divider stays at the end of the first line and Delete starts the next line alone.
That is cosmetic, but it is exactly the layout UAT is checking, and jsdom cannot show it.
**Fix:** Check this at the UAT widths already listed in 124-03-SUMMARY. If it shows, wrap the
divider and Delete in one non-wrapping group so they move together:
`<span className="inline-flex items-center"><span className="w-px h-4 mx-1 bg-border" aria-hidden="true" /><Button …>Delete</Button></span>`.
The existing P3 test reads `del.previousElementSibling`, which still finds the divider in that
shape.

---

_Reviewed: 2026-10-19T02:50:17Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_

---

## Incremental review: 2026-10-19 (c75d53ca..f254eb66, depth standard)

This covers the two test files the Nyquist commit f254eb66 changed. The new findings are numbered WR-05 and IN-05 so they don't reuse the ids above. **WR-05 was fixed in this session:** both decline tests now let the mutation chain run before checking for requests. The fix was red-checked: with handlers that call confirm() and then ignore the answer, the 2 decline tests fail; against the real file, 4/4 pass.

### Summary

This review covers only what commit f254eb66 changed since the last review (c75d53ca): the new
`destructive actions stay confirm()-guarded (ROST-20)` describe block and its setup changes in
`RosterPage.test.tsx`, and two `doesNotContainKey` assertions added to `PlayerViewControllerIT`.

The suite is green as committed: 4/4 in `npx vitest run src/features/roster/RosterPage.test.tsx`.
To check whether the tests can fail, I ran them in a throwaway detached worktree, since removed,
against a broken version of `RosterPage.tsx` that calls `confirm()` and then always calls `mutate`,
ignoring the answer. **All 4 tests still passed.** The "declining sends no PATCH/DELETE" half of
the two decline tests passes no matter what the code does (WR-05).

Things I checked that are fine:
- **Mock cleanup between tests:** `vi.restoreAllMocks()` restores the `window.confirm` spy,
  `vi.unstubAllGlobals()` restores `fetch`, `canWriteMock.value` is reset in `afterEach`, and each
  render gets a fresh `QueryClient`. R1 still runs with `canWrite=false`.
- **Accept test:** it waits for the requests properly with `waitFor`, so it is not affected by the
  bare-`act()` problem from the memory note.
- **No act() warnings or stderr noise** on a real run.
- **IT assertions are meaningful:** the backend has no `NON_NULL`/`NON_EMPTY` Jackson inclusion
  rule, so a `lastAppeared`/`joinedSeason` field on `PlayerViewDto.PlayerInfo` would appear as a
  key even when its value is null. If `player` were null, `doesNotContainKey` would fail on the null
  map. Nothing to fix in the IT file.

### Warnings

#### WR-05: Decline tests check for "no PATCH/DELETE" before any mutation could have sent one

**File:** `frontend/src/features/roster/RosterPage.test.tsx:91-92, 98-99`

**Issue:** The negative assertion
`expect(requests(fetchMock).some((r) => r.startsWith('PATCH'))).toBe(false)` runs synchronously,
right after `fireEvent.click`. TanStack Query 5.90's `Mutation.execute` (`query-core/build/modern/mutation.js`)
always awaits `this.options.onMutate?.(...)`, even when it is undefined, before
`this.#retryer.start()` calls `mutationFn`. So `mutate()` returns before `fetch` is called, and at
the moment the assertion runs the fetch log is empty whether or not the code honoured the confirm.

Red-check reproduction (scratch worktree): change both handlers to
`confirm(`...`); deactivate.mutate(player.id);` / `confirm(`...`); deletePlayer.mutate(player.id);`.
Result: **4 passed (4)**. The `toHaveBeenCalledWith(message)` half still catches a removed
`confirm()` call. It does not catch a handler that asks and then ignores the answer, which is what
"declining sends no PATCH" is meant to prove. This is the same false-green pattern as the
React Query `act()` memory note: the test passes against broken code.

**Fix:** let the mutation chain run before checking that nothing was sent. Verified in the scratch
worktree: with this change both decline tests fail against the broken handlers and all 4 pass
against the real `RosterPage.tsx`.
```tsx
fireEvent.click(screen.getAllByRole('button', { name: 'Deactivate Alex Ruiz' })[0]);
expect(confirmSpy).toHaveBeenCalledWith('Deactivate Alex Ruiz? They will remain in the roster history.');
await new Promise((r) => setTimeout(r, 0)); // let a (wrongly) started mutation reach fetch
expect(requests(fetchMock).some((r) => r.startsWith('PATCH'))).toBe(false);
```
Make the same change in the Delete decline test before its `DELETE` assertion.

### Info

#### IN-05: `getAllByRole(...)[0]` tests only one of the two rendered action surfaces

**File:** `frontend/src/features/roster/RosterPage.test.tsx:90, 97, 104, 106`

**Issue:** jsdom does not apply `md:hidden`, so both the desktop Actions cell and the mobile card
render `PlayerRowActions`, and `[0]` always clicks the first one in DOM order. Both receive the
same `onDeactivate`/`onDelete` props from `PlayerTable`, and `PlayerTable` cannot reach the
mutations directly, so today there is no way for the two surfaces to behave differently. This is a
coverage note, not a defect.

**Fix (optional):** loop over every match, e.g.
`for (const btn of screen.getAllByRole('button', { name: 'Delete Alex Ruiz' })) fireEvent.click(btn)`,
and assert `confirmSpy` was called once per button (`toHaveBeenCalledTimes(n)`). Leave it as is if
the one-round calibration rule applies.
