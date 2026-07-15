# Requirements: Futbold

**Milestone:** v3.6 Cloud-Primary Transition & Architecture Docs
**Defined:** 2026-07-12
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v3.6 Requirements

### Deploy Repositioning

- [x] **CD-01**: The Railway deploy workflow is renamed to align with the Cloud Run one — the file `.github/workflows/ci.yml` becomes `.github/workflows/ci-railway.yml` and its `name:` becomes `Railway CI/CD` (parallel to `ci-cloudrun.yml` / `Cloud Run CI/CD`). Any references to the old filename/name (docs, README, deploy instructions) are updated so nothing points at the stale path.
- [x] **CD-02**: The Railway workflow deploys **manually only** — the `on.push` (branches: main) trigger is removed so it runs on `workflow_dispatch` alone, matching the Cloud Run workflow. A merge to `main` no longer auto-deploys to Railway.
- [x] **CD-03**: The README repositions Google Cloud Run as the **primary** deploy target and Railway as a maintained **secondary** — the top "Deployed on Railway" badge and the Deploy section ordering/wording reflect Cloud Run first, Railway second. No factual deploy detail is lost; both remain documented.

### Data Migration (reverse direction)

- [x] **OPS-09**: A manager can copy data in the **Cloud SQL → Railway** direction (the reverse of the existing Railway → Cloud SQL path) — export data-only from Cloud SQL (via the Cloud SQL proxy, excluding `flyway_schema_history`) and import it into the Railway Postgres DB with the same TRUNCATE-and-reload safety (confirmation prompt, `ON_ERROR_STOP`, overwrite/atomic-write guards) as the existing scripts. `docs/DB-MIGRATION.md` documents the new direction alongside the existing ones.

### Architecture Docs

- [x] **DIAG-01**: The README embeds a redesigned **platform-agnostic** logical architecture diagram (Excalidraw source + rendered PNG) — the app's components and data flow (React/Nginx frontend → Spring Boot backend → Postgres, SubTime CSV import, R2 photo storage, session/token auth, player view) without deploy-platform specifics.
- [x] **DIAG-02**: The README embeds a **Google Cloud** deployment diagram — Cloud Run frontend + backend (backend always-warm `min-instances=1`, frontend scale-to-zero), Cloud SQL (Postgres), Cloudflare R2, Artifact Registry, Secret Manager, and GitHub Actions → WIF deploy path.
- [x] **DIAG-03**: The README embeds a **Railway** deployment diagram — Railway frontend + backend services, Railway Postgres, Cloudflare R2, and the (now manual) GitHub Actions → Railway deploy path.

### Tech Debt

- [x] **DEBT-01**: The two deferred Phase 58 null-date UAT items (Test 3 — `/matches` null-date rows sort last; Test 5 — detail pages tolerate a missing date) are **formally resolved as test-covered** — documented as closed with reference to the covering automated tests (`MatchTable.test.tsx` synthetic null-date rows; type-check + build for the WR-01 null guards). Documentation/verification only; no new UI or API surface is added, and a dateless match remains non-creatable via the manual UI. — Closed in Phase 69 (2026-07-15); see `.planning/phases/69-uat-debt-closure/69-DEBT-CLOSURE.md`.

## Future Requirements

Deferred to a later milestone. Tracked but not in this roadmap.

### Cost / Ops

- **CI min-instances enforcement**: The deploy files pin the **backend** to `--min-instances=1` (v3.5) but there is no *configurable/enforced* mechanism — values are hardcoded per service, and the frontend relies on its `--min-instances=0` literal. Revisit if a general enforced/parameterized min-instances mechanism is wanted.

### Tournament UI

- **Global Matches view rework**: The `/matches` cross-tournament list is somewhat redundant with per-tournament lists and grows unbounded. Removal was considered and declined in v3.5 (it would strand the only general "Add match" entry point). If revisited: relocate "Add match" onto the tournament detail page, then remove or scope the global list.

## Out of Scope

Explicitly excluded for this milestone.

| Feature | Reason |
|---------|--------|
| Building a UI/API path to create a dateless match | DEBT-01 closes the UAT gap by accepting the existing test coverage; adding a dateless-match creation surface was explicitly declined |
| Removing / reworking the global `/matches` view | Still deferred (see Future Requirements); unchanged this milestone |
| Parameterized / enforced CI min-instances mechanism | Still deferred (see Future Requirements); the hardcoded backend `--min-instances=1` from v3.5 stays as-is |
| Changing Railway or Cloud Run runtime/scaling behavior | v3.6 is a repositioning + docs milestone; no scaling, region, or resource changes to either platform |
| Retiring / removing the Railway deployment | Railway stays a fully maintained secondary target — only its "primary" positioning and auto-deploy trigger change |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| CD-01 | Phase 66 — Deploy Repositioning | Complete |
| CD-02 | Phase 66 — Deploy Repositioning | Complete |
| CD-03 | Phase 66 — Deploy Repositioning | Complete |
| OPS-09 | Phase 67 — Reverse Data Migration (Cloud SQL → Railway) | Complete |
| DIAG-01 | Phase 68 — Architecture Diagram Set | Complete |
| DIAG-02 | Phase 68 — Architecture Diagram Set | Complete |
| DIAG-03 | Phase 68 — Architecture Diagram Set | Complete |
| DEBT-01 | Phase 69 — UAT Debt Closure | Complete |

**Coverage:** 8/8 v3.6 requirements mapped to exactly one phase — no orphans, no duplicates.
