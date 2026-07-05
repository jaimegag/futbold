# Requirements: Futbold

**Milestone:** v3.4 Tech Debt & Sharing Explorations
**Updated:** 2026-07-01

## v3.4 Requirements

### Backend Robustness — CSV Import

- [x] **IMPT-11**: A malformed or hand-edited CSV that breaks the score parse (missing/garbled `Score:` field) or the substitution parse (a `Sub:` line without the expected ` IN ` separator) returns a descriptive HTTP **400** with a clear message — never a raw 500. Closes the remaining uncaught-`ArrayIndexOutOfBoundsException` paths left after v3.3 hardened only the date parse. (Backlog 999.1.)
- [x] **IMPT-12**: A non-numeric value in a numeric CSV cell (minutes, score digit) yields a friendly, user-facing error message identifying the problem, rather than the raw Java `For input string: "x"` text. (Backlog 999.3 — rides with IMPT-11, same file.)

### Frontend Maintainability

- [x] **DX-01**: All TanStack Query cache keys derive from a single shared source of truth (a `queryKeys` factory). No query or invalidation addresses a keyed cache entry via a raw string-array literal, so changing a key can't silently desync invalidations (the class of drift that broke CI once). (Backlog 999.2.)

### Sharing & Export

- [x] **SHARE-01**: A user (manager or token viewer) can download a player's trading card as an image file containing all the card's data, capturing only the card itself (no surrounding nav/filter chrome). On supported mobile browsers the native share sheet is offered; download is the fallback. Client-side render (`html-to-image`); the frosted stats panel exports as a flat tinted strip (accepted); requires a Cloudflare R2 bucket CORS policy so cross-origin card images don't taint the canvas.
- [x] **SHARE-02**: The player-link ("Get Link") surface displays a QR code encoding the existing `/players/:id?token=` URL, so the link can be shared or printed (e.g. on a team sheet) without manually copying the long URL. Client-side QR of the existing URL — no shortener, no backend, token never leaves the app.

## Future Requirements

Deferred to a later milestone. Tracked but not in this roadmap.

### Sharing

- **Short player URLs (in-app shortener)**: deferred. Research found shortening solves a non-problem (links are tapped, not typed) and adds a stateful redirect subsystem; the QR code (SHARE-02) serves the real need. If ever revisited, the short code must preserve token entropy — `SecureRandom` Base62 + unique constraint, **no** reversible/guessable encoding.
- **Pixel-perfect / server-side card render** (headless Chromium): deferred — disproportionate cost; re-opens the rejected `min-instances=0` decision.

### Cost / Ops / Docs (carried forward)

- **RUN-04**: Fill the `Measured — TBD` always-warm cost experiment row in `docs/CLOUD-RUN-COST.md` §7.
- **DOC-09**: Collapse the README → backend/README → CLOUD-RUN-SETUP two-hop runbook indirection.

## Out of Scope

Explicitly excluded for this milestone.

| Feature | Reason |
|---------|--------|
| External URL shortener (Bitly/TinyURL/T.LY) for token links | Routes a live, non-revocable bearer token (Phase 52 decision) through a third party that stores/logs it — a confidentiality regression, not just added complexity |
| In-app short-code shortener (`/s/:code`, V13 column + endpoint) | Buildable but solves a non-problem; QR (SHARE-02) covers the actual share/print need with zero backend surface |
| Solid-panel export card variant / bespoke Canvas re-render | Accepted the flat-panel export (SHARE-01); not worth a second render path for a one-strip blur delta |
| Headless-Chromium / server-side card rendering | Disproportionate infra cost for an exploratory feature; contradicts `min-instances=0` |
| New trading-card visual redesign | v3.4 adds export/share around the existing card; no visual redesign |

## Traceability

Which phases cover which requirements. Filled during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| IMPT-11 | Phase 59 | Complete |
| IMPT-12 | Phase 59 | Complete |
| DX-01 | Phase 60 | Complete |
| SHARE-01 | Phase 61 | Complete |
| SHARE-02 | Phase 62 | Complete |

**Coverage:**
- v3.4 requirements: 5 total
- Mapped to phases: 5/5 (100%) ✓
