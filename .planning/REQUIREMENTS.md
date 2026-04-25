# Requirements — v2.3 Mobile UX & Cards Grid

**Milestone:** v2.3
**Status:** Active
**Created:** 2026-04-23

---

## Mobile Navigation

- [x] **MOB-01
**: Manager can tap a hamburger icon in the top bar on mobile to open a slide-in navigation drawer
- [x] **MOB-02**: Navigation drawer contains links to Roster, Tournaments, and Stats, plus a Logout action
- [x] **MOB-03**: Navigation drawer closes when a nav link is selected or the background overlay is tapped
- [x] **MOB-04**: Desktop top navigation bar is unchanged — hamburger pattern applies to mobile screens only

## Mobile Layout Fixes

- [ ] **MOB-05**: Roster player list is readable and actionable on a phone screen (no horizontal overflow or clipped buttons)
- [ ] **MOB-06**: Tournament detail page (league standings table and cup bracket) is usable on a phone screen
- [ ] **MOB-07**: Stats page (tabs, player stats table) is usable on a phone screen
- [ ] **MOB-08**: Match detail page (squad picker and event entry table) is usable on a phone screen

## Cards Grid Page

- [ ] **GRID-01**: Manager can navigate to a dedicated Cards page that displays all active players' trading cards
- [ ] **GRID-02**: Cards grid is responsive — 1 column on mobile, 2 columns on medium screens, 3 columns on large screens
- [ ] **GRID-03**: A top-level filter (All Time / By Season / By Tournament) controls the stats period shown on all cards simultaneously

---

## Future Requirements

- Player-facing public cards grid (shareable link without login)
- Individual card download / share action
- Inactive player toggle on the cards grid

## Out of Scope

- Player-facing public cards grid — manager-only for this milestone; sharing complexity deferred
- Per-card stats filter override — top-level filter applies to all cards; individual overrides add UI complexity without clear value
- Native mobile app — responsive web is sufficient

---

## Traceability

| REQ-ID  | Phase    | Plan |
|---------|----------|------|
| MOB-01  | Phase 30 | —    |
| MOB-02  | Phase 30 | —    |
| MOB-03  | Phase 30 | —    |
| MOB-04  | Phase 30 | —    |
| MOB-05  | Phase 31 | —    |
| MOB-06  | Phase 31 | —    |
| MOB-07  | Phase 31 | —    |
| MOB-08  | Phase 31 | —    |
| GRID-01 | Phase 32 | —    |
| GRID-02 | Phase 32 | —    |
| GRID-03 | Phase 32 | —    |
