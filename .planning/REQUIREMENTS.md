# Requirements: Futbold

**Defined:** 2026-09-24
**Milestone:** v5.4 v5.3 Residuals & GSD Notes Refresh
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v5.4 Requirements

### Stats — Top Performers

- [x] **STAT-20**: A screen-reader user on `/stats` can tell each podium "+N more"/"Show less" button apart. The accessible name gives the card and the rank (e.g. "Show 4 more top scorers tied at 5 goals"), and the button reports `aria-expanded`.
- [x] **STAT-21**: `PerformerRank` has no `place` field. `rankPlayers` stops computing it, and the tests that read it assert on rendered output instead, with no visible change.
- [x] **TEST-23**: The `TopPerformersTable` name-sort test's title describes what the test actually proves and no longer claims "case-insensitive". The comparator is unchanged.

### Match Events

- [x] **MATCH-13**: When "Show substitutions" is unchecked on `/matches/:id`, a visually hidden `aria-live="polite"` region announces how many substitutions are hidden ("N substitutions hidden"). The region is silent while substitutions are shown.
- [x] **MATCH-14**: The substitutions-only timeline state (a match with only substitution events and the toggle off) is checked in a real browser at 1280px and 390px. The message reads correctly next to the checkbox row, and the throwaway events are removed afterwards.
- [x] **MATCH-15**: `MatchEventTimeline`'s empty-state and substitutions-hidden messages come from one state-to-message map or sub-component instead of separate early returns. Nothing visible changes, and the existing tests stay green without edits to their assertions.

### Docs / Tooling

- [ ] **DOC-18**: Each of the five CLAUDE.md gsd-core claims marked *"Not re-checked against the installed 1.14.0"* (D-101-14) is re-checked against the installed tree, located by content. Each one is updated if it holds or deleted if it doesn't, and no "not re-checked" marker remains. The `2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0` todo is closed.

## Future Requirements

None deferred from this milestone's scoping.

## Out of Scope

| Feature | Reason |
|---------|--------|
| SEED-001 GCP identity history scrub | Dormant — fires only if the repo leaves private |
| gsd-core defect-2 and REVIEW.md-frontmatter monitors | Watch-only by the 2026-08-22 operator decision |
| Rewriting `87-01-PLAN.md` (Phase 87 CR-01 drift) | A shipped plan is a historical record |
| TEST-F1 enforcement mechanism | A habit enforced at phase close, not a gate |
| Truly case-insensitive name comparator | Operator call: rename the test title only |
| Rendering 1st/2nd/3rd place labels | Operator call: drop `place`; the podium carries no place labels by v5.3 design |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| STAT-20 | Phase 105 | Complete |
| STAT-21 | Phase 105 | Complete |
| TEST-23 | Phase 105 | Complete |
| MATCH-13 | Phase 106 | Complete |
| MATCH-14 | Phase 106 | Complete |
| MATCH-15 | Phase 106 | Complete |
| DOC-18 | Phase 107 | Gaps Found |

**Coverage:** 7/7 v5.4 requirements mapped to a phase. No orphans, no duplicates.

---
*Requirements defined: 2026-09-24*
*Last updated: 2026-09-24 — roadmap created (Phases 105–107), traceability filled*
