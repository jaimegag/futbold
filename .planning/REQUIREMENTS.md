# Requirements: Futbold — v4.4 Stats Product Pass & Guard Right-Sizing

**Defined:** 2026-09-01
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

**Scoping basis:** No research pass (`research_enabled: false`) — same posture as v4.1, v4.2 and
v4.3. The debt half is entirely this repo's own tooling, and the visualization form is a design
question that `/gsd-sketch` + `/gsd-ui-phase` answer better than project-level domain research.
Scope came from the operator's answer at `/gsd-new-milestone` ("everything except the SEEDs"),
applied to the carried-forward list in `PROJECT.md § Active` and the two `do_at: v4.4` pending
todos.

## v4.4 Requirements

### Stats Page — Product Pass

The product work v4.3 deliberately held back. `AggregateStatsTable` is a raw `<table>` (not
shadcn), so this is materially more work than the roster and import table rollouts that preceded
it.

- [ ] **STAT-11**: Manager can see at a glance where each player actually plays — the per-player
      distribution of minutes across positions is presented in a form selected by comparing
      throwaway sketches against real data, replacing the bare matrix of red-gradient cells.
      Deliberately outcome-shaped: pitch diagram, stacked bars and a properly-redesigned matrix all
      enter as candidates, none pre-selected. The encoded quantity is **percentage of that player's
      own minutes**, and the winning form must show it in a view a manager can read at phone width
      as well as on a desktop.[^stat11]
- [ ] **STAT-12**: Top Performers reads as a designed element rather than an unstyled three-column
      `<table>` with no card and no visual weight.
- [ ] **STAT-13**: The three stats tables (`AggregateStatsTable`, `TopPerformersTable`,
      `PositionBreakdownTable`) read as the roster treatment — the maroon header and row values
      still have exactly one definition — and every section is usable at phone width, matching
      roster, tournaments, matches and the import tables.[^stat13]
- [ ] **STAT-14**: The Stats page is legible and usable on a phone at the narrow widths the card
      stacks exist for, verified in a real browser rather than by a jsdom class assertion.

[^stat11]: **Amended 2026-09-04 — the per-row opacity scaling was never the reported defect.**
    STAT-11 previously read "whatever form wins must not repeat the current chart's per-row opacity
    scaling … no value is comparable to the row above it", and ROADMAP Phase 90 criterion 2 called
    that scaling "the defect". Both inherited a misreading of the original report: the operator's
    words, recorded verbatim in `90-CONTEXT.md` D-01, were *"I didn't intend to change the data and
    compare between rows, only the visualization"* — cross-row comparability was introduced by the
    analysis, not asked for. The comparison was sketched against real data
    (`.planning/sketches/006-stats-position-minutes/`, `009-stats-position-view-refined/`) and
    per-row was confirmed on 2026-09-04. The shipped encoding is percentage of that player's own
    minutes, coloured relative to that player's own maximum — both layers within-player, so the
    view answers the question actually asked, and the printed value keeps players comparable
    numerically. Approved forms: a heat matrix and a pitch diagram behind a view toggle, with a
    `%` / `% + minutes` toggle for the cell value. Restated in-phase on the Phase 87 D-05 precedent.

[^stat13]: **Restated 2026-09-05 — the shared mobile card-stack mechanism was never built for two
    of the three tables.** STAT-13 previously required all three tables to carry the app-wide
    roster treatment together with mobile card stacks under the `md` breakpoint, matching roster,
    tournaments, matches and the import tables. Per D-07/D-08 (`90-CONTEXT.md`), each table is
    routed on its own merits rather than by one shared mechanism: `BrandTable` is `hidden md:block`
    (`brand-table.tsx:45`), so any component that adopts it always obligates a matching
    `md:hidden` card stack — the opposite case from Phase 87's import tables, which D-03/D-04
    turned down `BrandTable` for precisely because they had no `useReactTable` instance to reuse.
    `AggregateStatsTable` already owned a `useReactTable` instance and hand-rolled its own sortable
    header duplicating `SortableHeader`, so it adopts `BrandTable` in full plus an `md:hidden` card
    stack. A 14-column `PositionBreakdownTable` matrix cannot card-stack meaningfully, and
    `TopPerformersTable`'s stat-card row already reflows natively at phone width with no
    `md:hidden` variant needed — so both instead carry the app-light chrome tokens (surface,
    border, radius) directly. The restated property is what all three actually deliver: they read
    as the roster treatment, the maroon header and row values keep exactly one definition, and
    every section is usable at phone width. Evidence:
    `.planning/phases/90-stats-page-product-pass/90-01-SUMMARY.md`,
    `.planning/phases/90-stats-page-product-pass/90-02-SUMMARY.md`,
    `.planning/phases/90-stats-page-product-pass/90-03-SUMMARY.md`.

### Guard Right-Sizing

Shrinking guards, not growing them. Every item is bounded by CLAUDE.md's calibration rules; the
corpus may not grow except for an accident-class regression.

- [x] **TEST-15**: The guard suite survives a `yq` major-version bump — `require_parser()` no longer
      hard-pins `version v4.` with no escape hatch, so a `brew upgrade` or a runner-image refresh
      cannot turn `failsafe-binding.test.sh` into `exit 1` in every environment and block both
      deploy workflows before a single assertion runs. **Sequenced first.**
- [x] **TEST-16**: Each bypass-corpus id declares the specific rule it must trip, and the driver
      asserts that rule fired — replacing `offenders >= 1`, under which an id can pass by tripping
      an unrelated rule while the rule it targets has a hole.
- [x] **TEST-17**: The redundant corpus ids are retired with no rule-signature coverage lost, the
      reduction proven by TEST-16's per-id assertion rather than argued from the measurement.
      **Strictly after TEST-16** — this ordering is the requirement, not an implementation note.
- [x] **TEST-18**: Guard proportionality is enforced per suite rather than as one global line
      number that couples unrelated suites, so a needed production-safety assertion can never again
      be funded only by deleting rules from an unrelated guard.
- [x] **TEST-19**: NR-87-01 is closed — `ImportHistoryTable.test.tsx` is smaller than the 54-line
      component it guards, satisfying `87-02-PLAN.md`'s own must_have.

### Planning Hygiene — Archive What's Finished

- [ ] **DOC-14**: The repo states which planning directories are "finished" and get archived at
      milestone close, and which stay live — so the next close is a decision already made rather
      than one re-litigated.
- [ ] **DOC-15**: The policy is executed against the current backlog: `.planning/quick/`'s two
      completed tasks and the stale `.planning/research/` copy of v4.0's docs are archived or
      removed, and the `.planning/ui-reviews/` screenshots are deleted per complete-milestone.md's
      own long-unexecuted instruction. `.planning/seeds/` is left untouched — a dormant seed is
      unstarted, and it is how `/gsd-new-milestone` surfaces deferred work.
- [ ] **DOC-16**: `doc-links.test.sh` is green in the same commit that moves the files — STATE.md's
      `./quick/*-SUMMARY.md` links are repointed as part of the archiving change, never as a
      follow-up. This is the exact failure mode that suite gates, and it broke 11 references across
      8 files at the v4.2 close.

## Future Requirements

Acknowledged, not in this roadmap.

### Stats

- **STAT-F1**: Deeper stats surface beyond aggregate + position + top performers — trends over a
  season, per-opponent splits. No SubTime data gap blocks it; simply not asked for.
- **STAT-F2**: A team-level rollup of how the squad's minutes distribute across positions, distinct
  from the per-player view. Drafted into v4.4 scope and **cut by the operator on 2026-09-01** to
  keep the visualization strictly per-player as originally framed ("% time per player & position").
  What was thought to be the motivating defect — per-row opacity scaling making every player's
  maximum look identical — turned out not to be a defect at all; see [^stat11]. Cutting STAT-F2
  therefore loses the squad-level rollup and nothing else.

### Planning Hygiene

- **DOC-F1**: Automate the archive policy in the close workflow rather than executing it by hand.
  Under the 2026-08-22 operator decision gsd-core defects are monitor-only and not filed upstream,
  so the realistic route is a local step in our close procedure — worth doing only once the manual
  policy from DOC-14/15 has survived a close or two.

## Out of Scope

| Feature | Reason |
|---------|--------|
| `SEED-002` — global `/matches` view rework | Explicitly excluded at v4.4 scoping, as at v4.3. Fires when the flat cross-tournament list actually becomes unusable as seasons accumulate; stays dormant in `.planning/seeds/` so `/gsd-new-milestone` keeps surfacing it |
| `SEED-001` — GCP identity history scrub | Explicitly excluded at v4.4 scoping. Fires only if the repo leaves private |
| Nyquist `VALIDATION.md` backfill for phases 79, 81, 82, 84, 85, 87 | Real automated coverage already exists; the missing artifact is traceability, not protection. Out of scope in v4.3 for the same reason — revisit only if a Nyquist audit demands it |
| Rewriting `87-01-PLAN.md`'s superseded pre-CR-01 badge prose | A shipped plan is a historical record. The drift is recorded in PROJECT.md rather than silently rewritten |
| Filing gsd-core defect 2 upstream | Standing monitor only, per the 2026-08-22 operator decision. Reconfirmed present on 1.12.0 |
| Growing the bypass corpus | This milestone shrinks it. Under calibration rule 1 a new id needs an accident-class regression, not another spelling of owner sabotage |
| A shared/singleton Testcontainers refactor (D-01/D-02) | The measured cold-runner delta is +78s against an agreed +180s bar. Not justified; re-check only if a future IT addition moves it |

## Traceability

Filled 2026-09-01 during roadmap creation — see ROADMAP.md for phase detail.

| Requirement | Phase | Status |
|-------------|-------|--------|
| STAT-11 | Phase 90 | Gaps Found |
| STAT-12 | Phase 90 | Gaps Found |
| STAT-13 | Phase 90 | Gaps Found |
| STAT-14 | Phase 90 | Gaps Found |
| TEST-15 | Phase 88 | Complete |
| TEST-16 | Phase 89 | Complete |
| TEST-17 | Phase 89 | Complete |
| TEST-18 | Phase 89 | Complete |
| TEST-19 | Phase 89 | Complete |
| DOC-14 | Phase 91 | Pending |
| DOC-15 | Phase 91 | Pending |
| DOC-16 | Phase 91 | Pending |

**Coverage:**

- v4.4 requirements: 12 total
- Mapped to phases: 12 (across Phases 88–91)
- Unmapped and unaccounted for: 0 ✓

> **Status column is a parsed enum** — `Pending`, `In Progress`, `Complete`, `Gaps Found`,
> `Blocked`. Free text ("Complete (adversarially proven)") matches neither the `mark-complete` nor
> the `revert-phase` gate and fails silently in both directions, leaving the row unmovable by
> tooling. Put nuance in a footnote here, never in the cell, and never add a fourth column —
> `markdown-table.cjs` matches this header exactly.
>
> **TEST-19 nuance:** the underlying behavior was already satisfied before this phase started —
> `ImportHistoryTable.test.tsx` was brought to 53 lines against its 54-line component by Phase 87's
> own 87-02 fix (`87-SECURITY.md`, NR-87-01, closed 2026-08-31, operator-approved). Phase 89
> reconciled the planning-document record to match, rather than changing behavior.

---
*Requirements defined: 2026-09-01*
*Last updated: 2026-09-01 after milestone v4.4 scoping*
