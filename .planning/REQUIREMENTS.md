# Requirements: Futbold

**Milestone:** v3.5 Cloud Cost Finalize & Tournament Polish
**Defined:** 2026-07-07
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v3.5 Requirements

### Cost / Ops

- [ ] **RUN-04**: The `Measured — TBD` always-warm cost row in `docs/CLOUD-RUN-COST.md` §7 is filled with a real measurement — backend + frontend Cloud Run services held at `min-instances=1` for ~3–4 days (set 2026-07-07 22:30 ET), then GCP billing read (~2026-07-10–11) and extrapolated to a monthly figure. The prior "botched" measurements are explained (every CI deploy silently reset `min-instances` to 0), and the §Decision revisit note is reconciled against the measured number.

### Docs

- [x] **DOC-09**: The Cloud Run runbook no longer requires a two-hop chase (root README → `backend/README` → `docs/CLOUD-RUN-SETUP.md`). A reader can reach the operational runbook via a single clear path — the redundant middle hop is collapsed so there is one canonical pointer, not a pointer-to-a-pointer.

### Tournament UI

- [x] **UX-08**: On the tournament detail page for a **LEAGUE**-format tournament, the League Standings table renders **above** the Matches section (standings-first at-a-glance). CUP-format tournaments keep their current order (Matches, then Cup Bracket) — unchanged.

## Future Requirements

Deferred to a later milestone. Tracked but not in this roadmap.

### Tournament UI

- **Global Matches view rework**: The `/matches` cross-tournament list is somewhat redundant with per-tournament match lists and grows unbounded as tournaments accumulate. Removal was considered for v3.5 and **declined** (it would strand the only general "Add match" entry point unless relocated into the tournament page). If revisited: relocate "Add match" onto the tournament detail page (pre-filling the tournament), then either remove the global list or scope it to recent/current-season with filters. Note the Phase 58 `SortableHeader` a11y work on `MatchTable` would be affected.

### Cost / Ops

- **CI min-instances enforcement**: The Cloud Run deploy pipeline (`scripts/deploy-cloudrun.sh` + `ci-cloudrun.yml`) does not pass `--min-instances`, so every deploy resets it to 0. Enforcing a configurable `--min-instances` in the pipeline was **skipped** for v3.5 (measurement-only milestone). Revisit if the RUN-04 measurement leads to an always-warm decision that must survive future deploys.

## Out of Scope

Explicitly excluded for this milestone.

| Feature | Reason |
|---------|--------|
| Removing / reworking the global `/matches` view | Considered and declined this milestone (see Future Requirements); `/matches` and `/matches/:id` stay as-is |
| Adding `--min-instances` to the deploy pipeline | Skipped by decision — this is a measurement window, not a config change; a stray deploy during the window is an operational caveat, not a code fix |
| Changing the actual `min-instances` production default | v3.5 only measures always-warm cost; the keep-`min-instances=0` decision (Phase 45) is not being reversed here |
| Cup tournament section reordering | UX-08 is League-only by decision; cup keeps Matches-then-Bracket order |

## Traceability

Which phases cover which requirements. Filled during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| UX-08 | Phase 63 | Complete |
| DOC-09 | Phase 64 | Complete |
| RUN-04 | Phase 65 | Pending |

**Coverage:**
- v3.5 requirements: 3 total
