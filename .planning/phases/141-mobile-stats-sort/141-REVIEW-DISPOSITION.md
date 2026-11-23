---
phase: 141
review: 141-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "Sort state is lost on every uncached tab or filter change, because StatsPage unmounts the table while loading"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "Already-defended-elsewhere: the re-select guard is unreachable, and the D-03 test cannot red-check it"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "sortUndefined 'last' is a comparator that breaks the sort contract when two rows are null; the D-06 fixture has only one null row"
  - id: IN-03
    severity: info
    disposition: fixed
    title: "Sort validity depends on the header being a string, so a future non-string header would make its column silently unsortable"
  - id: IN-04
    severity: info
    disposition: fixed
    title: "Column ids and labels duplicated between getColumns and fourthTile"
open: 0
total: 5
recorded: 2026-11-24T00:00:00.000Z
---

# Phase 141: Code Review Disposition

The frontmatter covers `141-REVIEW.md` (report commit `a2fcdea8`, diff base `4b1037ea`).

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | a461813a — operator chose (a): `placeholderData: keepPreviousData` on the aggregate query in `StatsPage.tsx`; regression test in `StatsPage.test.tsx`, red-checked (without the fix the rows came back Goals-ordered, `['Abe','Bea']`); frontend gate green (703 tests). Re-verification found two side effects, fixed in c0c489e6: the placeholder rows are now dimmed with `aria-busy` (the PlayerDetailPage refreshing cue), and the position breakdown also keeps its previous data; the regression test asserts the dimming, red-checked. NAMED RESIDUAL: clearing every tournament or season still unmounts the table, so the sort returns to Goals descending. Reason: that state shows "No filter selected" with no rows to sort, and Goals descending is the documented default (STAT-27) when rows return |
| IN-01 | info | fixed | a461813a — unreachable guard removed, comment notes Radix suppresses same-value changes; the D-03 test is annotated as pinning Radix's behaviour |
| IN-02 | info | fixed | a461813a — new D-06 test with two null rows, asserting both sort last in input order in both directions (pins observed behaviour) |
| IN-03 | info | fixed | a461813a — `validIds` built from column ids; comment corrected. No regression test: no non-string header exists, so the behaviour is not observable today |
| IN-04 | info | fixed | a461813a — `MIN_PER_GAME` / `PCT_MINUTES` constants shared by `getColumns` and `fourthTile`; no behaviour change |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
REVIEW.md's `status: issues_found` is not the record after fixes; this file is (CLAUDE.md, "REVIEW.md `status:` is not the record after `--fix`").
