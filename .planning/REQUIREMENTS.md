# Requirements: Futbold

**Defined:** 2026-09-22
**Milestone:** v5.3 Stats Podium, Timeline Filter & Card Cleanup
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v5.3 Requirements

### Stats — Top Performers

- [x] **STAT-18**: A manager on `/stats` sees the Top Scorer and Top Assister cards list up to three ranks (1st, 2nd, 3rd), each with its value and its players. Ranks are by distinct value (8, 5, 5, 3 → ranks 8, 5, 3); players on 0 are never ranked; a card with fewer than three non-zero values shows only the ranks that exist.
- [x] **STAT-19**: A rank with more than 3 tied players shows the first 3 names plus "+N more" instead of every name, and the cards render without horizontal overflow at 360px.

### Match Events

- [x] **MATCH-12**: A viewer of the match events timeline can toggle substitution events (including OUT-only substitutions) off and back on. Substitutions are shown by default, the toggle state is per page view only (not persisted), and goals and cards are never affected.

### Trading Card / Cards

- [x] **CARD-23**: The `/cards` tab bar and `PlayerTradingCard`'s filter `Select` source their three-way filter options and season seeding from one shared definition, with no user-visible behaviour change (CARD-F1).
- [x] **CARD-24**: Switching from one player's card to another whose data is already cached re-seeds the filter dropdowns to the new player's defaults rather than keeping the previous player's (WR-02).

### Roster

- [x] **ROST-12**: The PlayerForm dialog's observed still-mounted-after-close state (after a successful create and after Cancel) is diagnosed, then either fixed so no `[role="dialog"]` remains after close, or closed with evidence that it is documented, harmless Radix behaviour.

## Future Requirements

None deferred from this milestone's scoping.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Persisting the hide-subs toggle (localStorage) | Operator chose per-visit state, default shown |
| Podium ranks beyond 3rd | The ask is 1st–3rd; tie collapse keeps cards short |
| SEED-001 GCP identity history scrub | Dormant — fires only if the repo leaves private |
| gsd-core monitor todos (defect 2, CLAUDE.md 1.14.0 stamps) | Tooling monitors, not milestone work |
| D-101-14 re-verification | Named residual, not open work |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| STAT-18 | Phase 102 | Complete |
| STAT-19 | Phase 102 | Complete |
| MATCH-12 | Phase 104 | Complete |
| CARD-23 | Phase 103 | Complete |
| CARD-24 | Phase 103 | Complete |
| ROST-12 | Phase 104 | Complete |

**Coverage:**

- v5.3 requirements: 6 total
- Mapped to phases: 6/6
- Unmapped: 0

---
*Requirements defined: 2026-09-22*
*Last updated: 2026-09-22 after roadmap creation (Phases 102–104)*
