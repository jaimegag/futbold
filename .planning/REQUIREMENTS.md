# Requirements: Futbold

**Milestone:** v3.3 Player View Fixes & Polish
**Updated:** 2026-06-28

## v3.3 Requirements

### Player View — Token Card Fix

- [ ] **AUTH-06**: A token (non-authenticated) viewer can switch to the trading-card view and use its season/tournament filters without being redirected to `/login`. The card's filter-option data is served by token-scoped endpoints (`/api/player/{token}/seasons`, `/api/player/{token}/tournaments`) that go through the existing `PlayerViewInterceptor` and reuse the same underlying service logic as the manager filter endpoints (no duplicated business logic).
- [ ] **AUTH-07**: When a player link's token is invalid (malformed or unknown, but not expired), the player view shows a message that clearly conveys the link is invalid — distinct from the "expired link" message and from a genuinely missing player.

### Player View — Toggle UX

- [x] **UX-07**: The player detail/view page presents an explicit, labeled toggle to switch between Stats and Card views (not an icon-only button), and the view defaults to Card. Match History is reachable from its own separate control rather than sharing the Stats/Card tab strip. Applies to both the manager and token (public) layouts.

### Penalty Display Consistency

- [x] **CUP-07**: `MatchHistoryTab` renders penalty scores using the shared `formatMatchScore` notation (`2 (4) : 2 (3)`), consistent with `MatchTable` and the tournament detail matches table; non-penalty matches are unchanged.

### Accessibility & Sorting

- [x] **A11Y-01**: Sortable table headers (stats, matches, tournaments) are keyboard-operable — focusable via Tab, toggle sort on Enter/Space — and expose `aria-sort` reflecting the current sort state. (Tracked backlog: WR-01.)
- [x] **SORT-01**: The `/matches` and `/tournaments` tables order rows with a missing/null date deterministically — null-date rows always sort last regardless of ascending/descending direction. (Tracked backlog: WR-03.)

## Future Requirements

Deferred to a later milestone. Tracked but not in this roadmap.

### Cost / Ops

- **RUN-04**: Fill the `Measured — TBD` row in `docs/CLOUD-RUN-COST.md` §7 with a real always-warm cost experiment.

### Docs

- **DOC-09**: Collapse the README → backend/README → CLOUD-RUN-SETUP two-hop runbook indirection (v3.1 audit WARNING, pre-existing).

## Out of Scope

Explicitly excluded for this milestone. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Duplicating manager filter logic into a parallel token codepath | AUTH-06 explicitly reuses the existing seasons/tournaments service via thin token-auth entry points — no second implementation |
| Exempting `/api/stats` or `/api/tournaments` from the 401 redirect | Wrong fix for AUTH-06 — would leak manager data shape to anon users and the queries would still 401/fail; token-scoped endpoints are the chosen path |
| Backend session-timeout / token-refresh changes | Out of scope; token validity semantics are unchanged |
| New trading-card visual redesign | UX-07 changes the Stats/Card/Match-History navigation only, not the card's visual design |
| Always-warm Cloud Run cost experiment (RUN-04) | Deferred per milestone decision |

## Traceability

Which phases cover which requirements. Filled during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| AUTH-06 | Phase 56 | Pending |
| AUTH-07 | Phase 56 | Pending |
| UX-07 | Phase 57 | Complete |
| CUP-07 | Phase 57 | Complete |
| A11Y-01 | Phase 58 | Complete |
| SORT-01 | Phase 58 | Complete |

**Coverage:**
- v3.3 requirements: 6 total
- Mapped to phases: 6/6 (100%) ✓
