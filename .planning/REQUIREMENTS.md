# Requirements: Futbold

**Defined:** 2026-06-02
**Milestone:** v2.6 — Documentation & Card Redesign
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v2.6 Requirements

### Documentation

README split:
- **Root README** — local dev guide (with and without Docker) + env files overview
- **backend/README** — backend env vars, GCP Cloud Run manual setup steps
- **frontend/README** — frontend env vars, Railway frontend config, GCR frontend config

- [x] **DOC-01**: Developer can follow root README to set up local dev without Docker — covers Homebrew Postgres prerequisites, running the backend and frontend dev servers
- [x] **DOC-02**: Developer can follow root README to set up local dev with Docker — covers docker-compose usage, what to bring up and how to verify it's working
- [x] **DOC-03**: Root README documents all required local config files (`.env` at root, `frontend/.env.local`) — their purpose, where they live, and example values
- [x] **DOC-04**: Root README references `.env.example` explicitly as the onboarding template — it's clear what to copy and fill in
- [x] **DOC-05**: `frontend/README` documents all frontend env vars for Railway prod deployment — what each controls and where to set it in the Railway dashboard
- [x] **DOC-06**: `frontend/README` documents all frontend env vars for GCP Cloud Run deployment — what each controls and where to set it
- [x] **DOC-07**: `backend/README` documents all backend env vars for both Railway and GCP Cloud Run — what each controls, which platform it's relevant to
- [x] **DOC-08**: `backend/README` documents the GCP Cloud Run manual setup steps done outside CI/CD — bootstrap script usage, Secret Manager secret creation, domain verification, and what the GitHub Actions workflow handles automatically

### Card Redesign

- [ ] **CARD-11**: Player trading card uses a configurable background image template via `VITE_CARD_TEMPLATE_URL` env var — graceful fallback to gradient when unset, no visual regression in environments without the image
- [ ] **CARD-12**: Card color palette updated to a curated dark-base + accent scheme — moves away from the flat red gradient; palette drives border, panel background, and accent colors consistently
- [ ] **CARD-13**: SVG wave divider removed; stats section replaced with a frosted-glass treatment (backdrop-blur + semi-transparent dark panel) that works against any background image
- [ ] **CARD-14**: Player name and jersey number render with text shadow for legibility on any background image content
- [x] **CARD-15**: Card design direction validated via throwaway HTML mockup before React implementation — design is human-approved before any component code is changed

## Future Requirements

### Card Effects (Post-MVP)

- **CARD-16**: Card has gradient or metallic border that pairs with the new palette
- **CARD-17**: Card has CSS 3D hover tilt effect (physical card pickup illusion) — disabled on touch devices gracefully
- **CARD-18**: Nameplate zone between photo and stats for player name + position badges (Panini-style)
- **CARD-19**: Foil shimmer effect on single-card view only (`isControlled = false`) — not on CardsPage grid

## Out of Scope

| Feature | Reason |
|---------|--------|
| Holographic shimmer on `/cards` grid | Performance risk: 12+ simultaneous `mousemove` listeners + `conic-gradient` repaints cause frame rate drop on mid-range hardware |
| Player OVR rating number | No data model; jersey number fills the same visual slot |
| Player photo bleeding outside card boundary | Breaks `aspect-[3/4]` grid layout; high risk for modest gain |
| New npm packages for card effects | All required effects are Tailwind v4 + native CSS; no new dependencies justified |
| Multi-team card template variants | Single template per palette is sufficient; seasonal swaps via env var |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| DOC-01 | Phase 39 | Complete |
| DOC-02 | Phase 39 | Complete |
| DOC-03 | Phase 39 | Complete |
| DOC-04 | Phase 39 | Complete |
| DOC-05 | Phase 39 | Complete |
| DOC-06 | Phase 39 | Complete |
| DOC-07 | Phase 39 | Complete |
| DOC-08 | Phase 39 | Complete |
| CARD-15 | Phase 40 | Complete |
| CARD-11 | Phase 41 | Pending |
| CARD-12 | Phase 41 | Pending |
| CARD-13 | Phase 41 | Pending |
| CARD-14 | Phase 41 | Pending |

**Coverage:**
- v2.6 requirements: 13 total
- Mapped to phases: 13 (100%)
- Unmapped: 0

---
*Requirements defined: 2026-06-02*
*Last updated: 2026-06-03 after roadmap creation (phases 39-41 assigned)*
