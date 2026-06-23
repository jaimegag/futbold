# Requirements: Futbold v3.0 Viewer Access & Cup Penalties

**Milestone:** v3.0 Viewer Access & Cup Penalties
**Defined:** 2026-06-19

---

## Milestone Requirements

### Read-Only Viewer (VIEW)

- [x] **VIEW-01**: A viewer can log in with separate read-only credentials configured via environment variables (distinct from the manager account).
- [x] **VIEW-02**: A logged-in viewer can browse all manager data screens (roster, tournaments, matches, stats, cards) and sees the same data the manager sees. (The Import workflow is excluded from viewer scope — see Phase 50 CONTEXT D-01.)
- [x] **VIEW-03**: A viewer sees no write controls — add/edit/delete/deactivate/reactivate/import buttons and forms are hidden in the UI.
- [x] **VIEW-04**: Any write API call made as a viewer is rejected with 403, independent of the UI (role-enforced in Spring Security).
- [x] **VIEW-05**: A viewer sees a clear indication they are in read-only mode.

### Cup Penalty Shootouts (CUP)

- [x] **CUP-01**: Manager can record a penalty-shootout score (home/away) on a tied cup **knockout** match; entry is not offered for league/group-stage matches.
- [x] **CUP-02**: When regulation is tied, the match winner is derived from the penalty score.
- [x] **CUP-03**: The cup bracket shows the shootout result and advances/marks the penalty winner.
- [x] **CUP-04**: Match views and lists display the penalty score alongside the regulation score for shootout-decided matches.

### Cards & Player Card Access (CARD)

- [x] **CARD-01**: The `/cards` grid shows a card for every **active** roster player.
- [x] **CARD-02**: A player with no stats for the current selection still appears, rendered as a zero/empty-state card.
- [x] **CARD-03**: Deactivated players are excluded from the `/cards` grid.
- [x] **CARD-04**: A logged-in manager can open the standalone player view `/players/:id` for any player, including deactivated ones.
- [x] **CARD-05**: The `/players/:id?token=...` external player link resolves for deactivated players — a previously shared link keeps working after deactivation.

---

## Future Requirements (deferred)

- Multi-role access beyond a single shared viewer account (per-user accounts, granular permissions) — single shared viewer credential is sufficient for v3.0.
- Penalty shootouts feeding standings/tiebreakers automatically — out of scope; knockout winner display only.

---

## Out of Scope

- OAuth / social login for the viewer — env-var credentials match the existing single-manager auth model.
- Penalty shootouts on league/group-stage matches — penalties only decide knockout ties.
- Editing a deactivated player from the direct card route — view-only access; reactivate via roster to edit.

---

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| VIEW-01 | Phase 50 | Complete |
| VIEW-02 | Phase 50 | Complete |
| VIEW-03 | Phase 50 | Complete |
| VIEW-04 | Phase 50 | Complete |
| VIEW-05 | Phase 50 | Complete |
| CUP-01 | Phase 51 | Complete |
| CUP-02 | Phase 51 | Complete |
| CUP-03 | Phase 51 | Complete |
| CUP-04 | Phase 51 | Complete |
| CARD-01 | Phase 52 | Complete |
| CARD-02 | Phase 52 | Complete |
| CARD-03 | Phase 52 | Complete |
| CARD-04 | Phase 52 | Complete |
| CARD-05 | Phase 52 | Complete |
