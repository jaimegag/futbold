---
phase: 138
review: 138-REVIEW.md
titles: json
findings:
  - id: IN-01
    severity: info
    disposition: fixed
    title: "The Match cell can still push the table past the 560px shell and re-arm the clip"
open: 0
total: 1
recorded: 2026-11-18T00:00:00.000Z
---

# Phase 138: Code Review Disposition

The frontmatter covers the current `138-REVIEW.md`, the incremental review of gap-closure plan
138-03 (G-138-4, report commit `075a0d79`, diff base `2c182dd8`).

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| IN-01 | info | fixed | b3a95101 — `wrap-anywhere` on the Match cell and the shell comment corrected; one assertion added to the existing G-138-4 test, red-checked (failed at `ImportHistoryTable.test.tsx:53` before the fix); frontend gate green (686 tests) |

## Earlier review (report at commit `2c182dd8`, plans 138-01/138-02)

That report was replaced by the 138-03 review; its ids are reused there, so they are listed here
rather than in the frontmatter. All four were fixed.

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | 9b6f7fa6 — `sm:max-w-[min(56rem,calc(100%-2rem))]`, gutter class survives the merge; red-checked class-list test; phone rows re-measured in 138-BROWSER-CHECK.md |
| WR-02 | warning | fixed | 9b6f7fa6 — ternary removed, create-only block reads `formatTournament` |
| IN-01 | info | fixed | 9b6f7fa6 — `aria-label="Roster player for <CSV name>"` on each row trigger; red-checked test |
| IN-02 | info | fixed | 9b6f7fa6 — names-only JPQL query `ORDER BY p.name` replaces the entity finder and `@EntityGraph`; IT pins the order (red-checked) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
REVIEW.md's `status: issues_found` is not the record after fixes; this file is (CLAUDE.md, "REVIEW.md `status:` is not the record after `--fix`").
