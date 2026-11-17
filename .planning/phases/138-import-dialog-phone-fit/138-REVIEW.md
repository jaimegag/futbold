---
phase: 138-import-dialog-phone-fit
reviewed: 2026-11-17T17:45:00Z
depth: standard
files_reviewed: 6
files_reviewed_list:
  - backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java
  - backend/src/test/java/com/futbold/csvimport/CsvImportReimportParseIT.java
  - frontend/src/features/import/ImportDialog.test.tsx
  - frontend/src/features/import/ImportDialog.tsx
  - frontend/src/features/import/ImportPreviewTable.test.tsx
  - frontend/src/features/import/ImportPreviewTable.tsx
findings:
  critical: 0
  warning: 2
  info: 2
  total: 4
  necessity: 1
status: issues_found
---

# Phase 138: Code Review Report

**Reviewed:** 2026-11-17T17:45:00Z
**Depth:** standard
**Files Reviewed:** 6
**Status:** issues_found

## Summary

Reviewed the phase diff (`987f8f7d..HEAD`) for the six listed files, plus the code they call: the
shadcn `dialog.tsx`, `select.tsx`, `badge.tsx` and `table.tsx` primitives, `cn`/`twMerge`,
`CsvImportService.parse`, the `PlayerMatchStat` mappings and `application.yml`.

The functional changes hold up:

- `PlayerSelect` and `rowOptions` keep the old option semantics for every row status. They also
  fix the earlier defect where a MATCHED row set to Skip or Guest lost its matched player
  (test D covers it).
- The inner-span truncation follows the CLAUDE.md shape: the label is on a block span inside the
  flex `select-value` span, never on the `<button>`. When `selected` is undefined, the children
  evaluate to `undefined`, so Radix falls back to its own ItemText or placeholder rendering as
  intended.
- `wrap-anywhere` (Tailwind 4.3.3) is the right choice for the auto-layout table cell, because it
  lowers the column's min-content width, which `break-words` would not.
- `npx vitest run src/features/import` passes (4 files, 33 tests).

**Other callers of `findByMatchIdAndSource`:** there are none. The only call site is
`CsvImportService.java:69` (attach-mode re-import detection inside `parse`, which has no
`@Transactional`; `confirm` at line 324 does). The method of the same name on
`MatchEventRepository.java:24` is a separate repository and the annotation does not touch it.
`deleteByMatchIdAndSource` (line 140, called at `CsvImportService.java:378`) is a separate derived
method without the graph. No unit test stubs the finder. The graph is Spring's default FETCH type
and names only `player`, and `match` is already LAZY (`PlayerMatchStat.java:21`, `:25`), so no
other fetch behavior changes. `application.yml:11` has `open-in-view: false`, and nothing enables
`hibernate.enable_lazy_load_no_trans`, so the IT really runs outside a session. That matches the
SUMMARY's red-check claim.

The two warnings are a dialog width fault that the phase's own context note misdescribes, and an
impossible-state guard.

## Narrative Findings (AI reviewer)

## Warnings

### WR-01: The dialog runs edge to edge on phones because `max-w-4xl` replaces the shared `max-w-[calc(100%-2rem)]` gutter

**File:** `frontend/src/features/import/ImportDialog.tsx:256-259`
**Issue:** `DialogContent` merges classes through `cn` → `twMerge`, and `max-w-4xl` conflicts with
the primitive's `max-w-[calc(100%-2rem)]` (`components/ui/dialog.tsx`), so the gutter class is
dropped. Probed with the repo's own `tailwind-merge`. The merged list has no
`max-w-[calc(100%-2rem)]`; it ends `... max-w-4xl sm:max-w-4xl w-full max-h-[calc(100dvh-2rem)] overflow-y-auto`.
At 390px and 360px, `w-full` is therefore 100% of the viewport. `138-BROWSER-CHECK.md` records
exactly this: `"dlg":{"w":360,...,"leftOut":0,"rightOut":0,...,"topOut":-16,"bottomOut":-16}`.
The phase capped the height with a 1rem margin top and bottom, but the dialog has no side margin
at all. Its border and rounded corners sit on the screen edges, and no overlay shows beside it to
mark it as a modal. The phase's premise was wrong. `138-CONTEXT.md:128` states that the shared
content keeps `max-w-[calc(100%-2rem)]`, and that is false for this dialog. The browser check
counted `leftOut: 0` as a pass, so it could not catch this.
**Fix:** Keep the primitive's base gutter and widen only from `sm` up, capped by the same gutter:
```tsx
<DialogContent
  className="sm:max-w-[min(56rem,calc(100%-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto"
  aria-describedby={undefined}
>
```
`w-full` is already in the base. The `sm:` class replaces the base `sm:max-w-lg`, and the base
`max-w-[calc(100%-2rem)]` stays in place below `sm`. Regression test (jsdom can read the class
list): extend the phone-card test's dialog assertions with
`expect(dialog.classList.contains('max-w-[calc(100%-2rem)]')).toBe(true)` and
`expect(dialog.classList.contains('max-w-4xl')).toBe(false)`. Then re-measure 360 and 1280 in a
browser. The expected result is a dialog 328px wide at 360 with `leftOut` of -16, and still 896px
at 1280.

### WR-02: Impossible-state guard — the `mode === 'create'` ternary on `selectedTournament`

**File:** `frontend/src/features/import/ImportDialog.tsx:64`
**Category:** necessity
**Issue:** `const selectedTournament = mode === 'create' ? formatTournament : undefined;` guards
against reading the attach-mode tournament. But `selectedTournament`'s only reader is the
Tournament `SelectValue` at line 298, which sits inside `{mode === 'create' && (...)}` (line 287).
That block never renders in attach mode, so the `undefined` branch is never used. The extra name
also suggests a second notion of "selected tournament" beside `formatTournament`, and none exists:
in create mode `formatTournament` is already `tournaments.find(t => t.id === tournamentId)`
(lines 60-63).
**Fix:** Drop line 64 and render `formatTournament` at line 298:
`{formatTournament ? <span className="truncate block min-w-0">{formatTournament.name}</span> : undefined}`.

## Info

### IN-01: The phone-card player dropdown has no accessible name tying it to its CSV row

**File:** `frontend/src/features/import/ImportPreviewTable.tsx:69-73` (rendered at 166-171 and 119-124)
**Issue:** The `SelectTrigger` has role `combobox`, and a combobox takes no name from its content.
The new card has no visible label either, so a screen reader announces each of the 14 card
dropdowns as an unnamed combobox, with only the CSV name above it as visual context. The tests have
to locate them with `within(cardFor(...))`, not `getByRole('combobox', { name })`, because of this.
The table half was already the same before this phase, but the card stack is new surface.
**Fix:** In `PlayerSelect`, add
`aria-label={`Roster player for ${m.csvName}`}` to `SelectTrigger`. That one change names the
dropdown in both halves.

### IN-02: The `@EntityGraph` fix ties a shared finder's fetch plan to one caller, and the warning names have no order

**File:** `backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java:135-138`
**Issue:** The fix is correct and, as shown above, changes no other caller's behavior. But the one
caller (`CsvImportService.java:69-72`) needs only player names. It loads whole `PlayerMatchStat`
and `Player` entities to map them to `getName()`, and the repository comment has to describe a
different class's session state to explain why. The derived query also has no `ORDER BY`, so
`manuallyEditedPlayerNames` (shown as the `<ul>` in `ImportDialog.tsx:481-485`) can come back in
a different order on each parse. The one-row IT (`containsExactly`) cannot see that.
**Fix:** Optional. Use a projection that needs no session and returns a stable order:
```java
@Query("SELECT pms.player.name FROM PlayerMatchStat pms " +
       "WHERE pms.match.id = :matchId AND pms.source = :source ORDER BY pms.player.name")
List<String> findPlayerNamesByMatchIdAndSource(@Param("matchId") Long matchId, @Param("source") String source);
```
Then call it from `parse` and drop the `.stream().map(...)`. `CsvImportReimportParseIT` still
covers it unchanged.

---

_Reviewed: 2026-11-17T17:45:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
