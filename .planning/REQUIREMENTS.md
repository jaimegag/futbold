# Requirements: Futbold v1.6 Auth & Stats

**Milestone:** v1.6
**Status:** Active
**Created:** 2026-03-27

---

## v1.6 Requirements

### Auth (Manager Authentication)

- [x] **AUTH-01**: Manager can log in with username + password via a dedicated /login page; credentials configured via environment variables
- [x] **AUTH-02**: Authenticated session persists across browser refresh
- [x] **AUTH-03**: All manager routes redirect to /login when session is absent or expired
- [x] **AUTH-04**: Manager can log out and session is invalidated

### Stats (Enhancements)

- [x] **STAT-10**: Stats page shows a top performers section — top scorer, top assister, most minutes — filterable by tournament (using existing tab filter)

### Card (Player Detail Page)

- [x] **CARD-01**: /players/:id is the unified player detail page — manager accesses via session, external users (parents/players) via ?token=uuid query param
- [x] **CARD-02**: "Get Link" generates /players/:id?token=uuid (replaces /p/:token); existing token records remain valid, served at the new URL
- [x] **CARD-03**: External users see read-only content — stats and match history (no manager actions)
- [ ] **CARD-04**: Manager sees a toggle between table view (existing stats/match history) and card view
- [ ] **CARD-05**: Card view shows a trading card (portrait ratio) with player photo, name, jersey number, total goals, assists, minutes played, and % time per position
- [x] **CARD-06**: A dropdown above the card switches displayed stats between season and per-tournament breakdown
- [ ] **CARD-07**: Card uses a visually distinctive design (trading card style)

---

## Future Requirements

- Top performers trends over time (playing time / goal contributions per match over the season)
- Player comparison — side-by-side stat comparison between two players

---

## Out of Scope (v1.6)

- Player availability / RSVP — adds write-access complexity
- In-app communication — view-only sharing is sufficient
- Deep analytics (passing accuracy, heatmaps) — SubTime doesn't export this
- Mobile native app — responsive web is sufficient
- Multi-team support — single-team model simplifies all data relationships
- Financial tracking — different product category
- OAuth / social login — username+password via env vars sufficient for single manager

---

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| AUTH-01 | Phase 18 | Complete |
| AUTH-02 | Phase 18 | Complete |
| AUTH-03 | Phase 18 | Complete |
| AUTH-04 | Phase 18 | Complete |
| STAT-10 | Phase 19 | Pending |
| CARD-01 | Phase 19 | Complete |
| CARD-02 | Phase 19 | Complete |
| CARD-03 | Phase 19 | Complete |

| CARD-01 | Phase 19 | Pending |
| CARD-02 | Phase 19 | Pending |
| CARD-03 | Phase 19 | Pending |
| CARD-04 | Phase 20 | Pending |
| CARD-05 | Phase 20 | Pending |
| CARD-06 | Phase 20 | Complete |
| CARD-07 | Phase 20 | Pending |
