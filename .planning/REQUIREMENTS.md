# Requirements: Futbold — Milestone v3.2

**Defined:** 2026-06-25
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

Milestone v3.2 fixes two defects: an expired/absent session should auto-redirect to login (no manual refresh), and the tournament matches table should display penalty scores. Primarily frontend; the auth fix also requires a minimal backend change — a Spring Security `authenticationEntryPoint` so unauthenticated requests return **401** instead of the current default **403** (see Phase 55 CONTEXT D-08/D-09). No Flyway migration. This is a status-code-only entry point, distinct from the out-of-scope "Backend session-timeout / token-refresh changes" below.

## v3.2 Requirements

### Authentication

- [x] **AUTH-05**: When any API call returns 401 (session expired or absent), the app auto-clears the auth session and redirects to `/login` without a manual browser refresh — applied globally across all protected screens, with public token routes (`/players/:id?token=`) exempt

### Cup / Penalty Display

- [x] **CUP-06**: The tournament detail matches table displays penalty scores in `2 (4) – 2 (3)` notation, consistent with the existing `MatchTable` rendering on the `/matches` page

## Future Requirements

Deferred to a later milestone. Tracked but not in this roadmap.

### Cost / Ops

- **RUN-04**: Fill the `Measured — TBD` row in `docs/CLOUD-RUN-COST.md` §7 with a real always-warm cost experiment

### Accessibility / Sorting

- **WR-01**: Sort-header keyboard/aria a11y on sortable tables
- **WR-03**: Null-date sort ordering on the matches/tournaments tables

### Docs

- **DOC-09**: Collapse the README → backend/README → CLOUD-RUN-SETUP two-hop runbook indirection (v3.1 audit WARNING, pre-existing)

## Out of Scope

Explicitly excluded for this milestone. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Backend session-timeout / token-refresh changes | The 401 fix is purely client-side handling of an existing 401 response; backend auth behavior is unchanged |
| Penalty entry/validation changes | Penalty data model and entry already shipped in v3.0 Phase 51; this milestone only fixes display in one more place |
| Redirect-after-login "return to intended page" | Out of scope for the defect fix; redirect targets `/login`, not the originating route |
| Toast/notification UX for session expiry | A silent redirect to login is sufficient; no new notification surface |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| AUTH-05 | Phase 55 | Complete |
| CUP-06 | Phase 55 | Complete |

**Coverage:**
- v3.2 requirements: 2 total
- Mapped to phases: 2 (both → Phase 55) ✓
- Unmapped: 0

---
*Requirements defined: 2026-06-25*
*Last updated: 2026-06-26 after roadmap creation (Phase 55 mapped)*
