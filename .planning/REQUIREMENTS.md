# Requirements: Futbold

**Defined:** 2026-09-30
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v5.7 Requirements

Milestone v5.7 Roster Photo Link & Docs Refresh. Each maps to exactly one roadmap phase.

### Roster

- [x] **ROST-13**: Manager/viewer can click a player's avatar on `/roster` to open `/players/{id}` — in both the desktop table and the phone card stack
- [x] **ROST-14**: Keyboard and screen-reader users still get exactly one link per player (the name); the avatar link is hidden from assistive tech and skipped by Tab
- [x] **ROST-15**: A deactivated player's avatar is not a link, matching their name
- [x] **ROST-16**: The avatar shows a hover cue, stays a circle, and does not change row layout at desktop and 360–390px widths (verified in a real browser)

### Docs

- [x] **DOC-19**: README roster, stats and match-view screenshots are retaken on the synthetic Riverbend FC dataset (same filenames; `player-card.png` only if the card changed), and `futbold_demo` is dropped afterwards
- [x] **DOC-20**: README gains two new screenshots — the match events timeline and the player-page Pitch view — from the same synthetic data
- [x] **DOC-21**: README Features list reflects what shipped through v5.6 (private player link with Stats/Card/Pitch, share link + QR, match timeline, penalty shootouts, viewer role, `/cards`, 16 positions)
- [x] **DOC-22**: README prerequisites say Node 20.19+, the GSD link points to gsd-core, `docs/DB-MIGRATION.md` and `docs/CLOUDFLARE-R2-SETUP.md` are linked, and a short Testing section lists the frontend, backend and script-suite commands
- [x] **DOC-23**: CLAUDE.md public-routes note names `/players/:id?token=` instead of `/p/:token`, and the Database note keeps "12 tables" while adding that V10–V15 only alter tables and V16 is next

## Future Requirements

None deferred from this milestone.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Player names linked app-wide (`/stats`, match pages, squad list) | Operator declined at v5.7 scoping |
| Whole-row / whole-card click target on `/roster` | Collides with the row action buttons |
| Refactoring `PlayerTradingCard.tsx` / `MatchEventTable.tsx` | Operator declined at v5.7 scoping; only worth doing when touched anyway |
| Phone-width README screenshots | Not needed; desktop set is the README convention |
| Get Link / QR screenshot | Would expose a real share link (PII) |
| Docs-freshness guard or test | CLAUDE.md calibration rules 1 and 5 — a checker for docs is not earned here |
| Enlarging the 36px phone avatar hit area | Named residual; the adjacent name link reaches the same URL |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| ROST-13 | Phase 112 | Complete |
| ROST-14 | Phase 112 | Complete |
| ROST-15 | Phase 112 | Complete |
| ROST-16 | Phase 112 | Complete |
| DOC-19 | Phase 113 | Complete |
| DOC-20 | Phase 113 | Complete |
| DOC-21 | Phase 113 | Complete |
| DOC-22 | Phase 113 | Complete |
| DOC-23 | Phase 113 | Complete |

**Coverage:**
- v5.7 requirements: 9 total
- Mapped to phases: 9
- Unmapped: 0

---
*Requirements defined: 2026-09-30*
*Last updated: 2026-09-30 after roadmap creation (9/9 requirements mapped to phases 112-113)*
