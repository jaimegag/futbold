---
phase: 138
review: 138-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "The dialog runs edge to edge on phones because `max-w-4xl` replaces the shared `max-w-[calc(100%-2rem)]` gutter"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "Impossible-state guard — the `mode === 'create'` ternary on `selectedTournament`"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "The phone-card player dropdown has no accessible name tying it to its CSV row"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "The `@EntityGraph` fix ties a shared finder's fetch plan to one caller, and the warning names have no order"
open: 0
total: 4
recorded: 2026-11-17T18:30:00.000Z
---

# Phase 138: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | 9b6f7fa6 — `sm:max-w-[min(56rem,calc(100%-2rem))]`, gutter class survives the merge; red-checked class-list test; phone rows re-measured in 138-BROWSER-CHECK.md |
| WR-02 | warning | fixed | 9b6f7fa6 — ternary removed, create-only block reads `formatTournament` |
| IN-01 | info | fixed | 9b6f7fa6 — `aria-label="Roster player for <CSV name>"` on each row trigger; red-checked test |
| IN-02 | info | fixed | 9b6f7fa6 — names-only JPQL query `ORDER BY p.name` replaces the entity finder and `@EntityGraph`; IT pins the order (red-checked) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
REVIEW.md's `status: issues_found` is not the record after fixes; this file is (CLAUDE.md, "REVIEW.md `status:` is not the record after `--fix`").
