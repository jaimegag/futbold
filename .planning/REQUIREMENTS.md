# Requirements: Futbold — v5.5 Player View Polish & Pitch

**Defined:** 2026-09-26
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v5.5 Requirements

### Token View Header

- [x] **VIEW-10**: A token viewer (`/players/{id}?token=`) sees the player's name as the page heading — an `<h1>` at the same weight as the manager/viewer layout — with the jersey number beneath, replacing the small muted `#N — Name` line in `PlayerViewHeader`
- [x] **VIEW-11**: A token viewer's Tournaments button sits on the player row (right side), so the team-name row spans the full header width; the configured team name is shown in full at 360px and 390px — wrapping to a second line if needed, never clipped with "…" — verified in a real browser, not jsdom

### Pitch View

- [x] **VIEW-12**: Every player page (manager, viewer and token layouts) offers a Stats / Card / Pitch toggle; Pitch renders that player's position minutes on the same pitch graphic `/stats` uses
- [x] **VIEW-13**: The Pitch view has a By Tournament / By Season / All Time filter that opens on the same default as the Card (manager-flagged active tournament preselected, All Time fallback when the player's tournament list is empty) and works for token viewers without a login bounce
- [x] **VIEW-14**: When the player has no position minutes for the selected filter, Pitch shows an explicit empty state rather than a blank pitch
- [x] **VIEW-15**: The Stats view on every player page is driven by the same By Tournament / By Season / All Time filter as Card and Pitch — one shared selection across all three views (added at Phase 109 discussion)

## Future Requirements

None deferred from this milestone's scoping.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Backend / schema changes | The filtered stats endpoints (`getStats(token, params)`, `getManagerStats(id, params)`) already return `positionBreakdown`; V16 stays free |
| gsd-core defect 2 (`milestone_name` read path) fix | Re-checked at scoping: still present on 1.14.0, the latest release; operator kept it monitor-only (no local patch, no upstream issue) |
| SEED-001 GCP identity history scrub | Dormant — fires only if the repo leaves private |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| VIEW-10 | Phase 108 | Complete |
| VIEW-11 | Phase 108 | Complete |
| VIEW-12 | Phase 109 | Complete |
| VIEW-13 | Phase 109 | Complete |
| VIEW-14 | Phase 109 | Complete |
| VIEW-15 | Phase 109 | Complete |

**Coverage:**

- v5.5 requirements: 6 total
- Mapped to phases: 6
- Unmapped: 0

---
*Requirements defined: 2026-09-26*
*Last updated: 2026-09-26 — VIEW-15 added at Phase 109 discussion*
