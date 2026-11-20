---
phase: 138-import-dialog-phone-fit
reviewed: 2026-11-18T11:05:00Z
depth: standard
files_reviewed: 3
files_reviewed_list:
  - frontend/src/features/import/ImportHistoryTable.tsx
  - frontend/src/features/import/ImportHistoryTable.test.tsx
  - .planning/phases/138-import-dialog-phone-fit/138-BROWSER-CHECK.md
findings:
  critical: 0
  warning: 0
  info: 1
  total: 1
  necessity: 0
status: issues_found
---

# Phase 138: Code Review Report (incremental, Plan 03 / G-138-4)

**Reviewed:** 2026-11-18T11:05:00Z
**Depth:** standard
**Files Reviewed:** 3
**Status:** issues_found

## Summary

This is an incremental review of the changes since `2c182dd8`, limited to gap-closure plan 138-03
(G-138-4). It covers the `ImportHistoryTable.tsx` change, its regression test, and only the appended
`## G-138-4: Import history table (Plan 03)` section of `138-BROWSER-CHECK.md`. The earlier review of
this phase (WR-01, WR-02, IN-01, IN-02) is in git at `2c182dd8`, and `138-REVIEW-DISPOSITION.md`
records its outcome. This file replaces that report as the orchestrator instructed.

What was checked, and holds:

- **The fix matches the documented precedent.** `min-w-[560px]` sits on the `overflow-hidden` shell,
  not the `<table>`, in the same class order as `LeagueStandingsTable.tsx:91-97`. The File cell drops
  `max-w-[200px] truncate` and `title` for `wrap-anywhere`.
- **Tailwind emits both classes.** Tailwind 4.3.3 is installed, and the built CSS contains
  `.wrap-anywhere{overflow-wrap:anywhere}` and `.min-w-\[560px\]{min-width:560px}`. `overflow-wrap:
  anywhere`, unlike `break-word`, lowers the cell's min-content contribution, which is what keeps the
  File column from widening the table past the shell.
- **The regression test checks the right elements.** It asserts the shell is `table.parentElement`
  and carries the min width. It asserts the negative on the table itself and checks the
  `overflow-x-auto` grandparent. On the name it asserts the negative form, `closest('.truncate')`
  null, as CLAUDE.md § UI Components asks. Three tests, none skipped or focused. The file runs
  green (3/3), and eslint is clean on both files.
- **The browser record is internally consistent.** At 390 and 360, `scroll` is 202 and 232. These
  equal 560 minus the 358px and 328px PageShell columns that the plan's key_links name.
  `tableOver` 0 matches a 558px table inside a 560px shell with 1px borders (`shell.clientWidth`
  excludes the border). `lastColOut` -1 is that same border inset. `nameDisplay` records the
  computed display `table-cell`, as CLAUDE.md requires, not the tag. The section holds counts,
  pixels and computed keywords only, with no file name, opponent or image reference. The teardown
  records `futbold_demo` dropped and :8080 back on the default database.

One Info finding: the 560px floor rests on an assumption about content that one cell does not
enforce.

## Narrative Findings (AI reviewer)

## Info

### IN-01: The Match cell can still push the table past the 560px shell and re-arm the clip

**File:** `frontend/src/features/import/ImportHistoryTable.tsx:15-19, 48-50`
**Issue:** G-138-4's fix holds only while the table's min-content stays at or below the shell's
560px. The plan says that once the shell is wider than that min-content, "the shell cannot clip
anything at any width, whatever the content". That is true for the File cell, which now wraps
anywhere, but not for the Match cell. Match has no `wrap-anywhere`, so its min-content is its longest
unbroken word. That word comes from `"vs " + m.getOpponent() + " — " + dateStr`
(`ImportLogController.java:32`). `opponent` is manager-entered free text, `VARCHAR(200)`
(`V1__create_schema.sql:33`). The other columns already take about 280px: Date is `whitespace-nowrap`
at about 190px, and its width depends on the locale (`toLocaleString(undefined, …)`), Rows is about
45px, and the File cell plus padding is about 30px. So an opponent token of about 38 or more
characters with no space or hyphen would make the auto-layout `w-full` table wider than the shell,
and the shell's `overflow-hidden` would clip the Rows column at every width. That is the same trap
G-138-4 closed. The JSX comment's "room for File and Match to wrap" also says Match wraps freely,
which it does only at spaces and hyphens. Real team names make this unlikely, so this is Info, not
a Warning.
**Fix:** Give the Match cell the same class as File. The class has no visible effect on normal
labels and makes the floor hold for any content:
```tsx
<td className="py-2 pr-4 text-muted-foreground wrap-anywhere">
  {entry.matchLabel ?? '—'}
</td>
```
Under rule 2(b), add one assertion to the existing G-138-4 test instead of a new test, and red-check
it:
`expect(within(table).getByText(BASE.matchLabel!).classList.contains('wrap-anywhere')).toBeTruthy()`.
If the cell is left as it is, correct the comment on lines 15-18 so it says only File wraps anywhere.

---

_Reviewed: 2026-11-18T11:05:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
