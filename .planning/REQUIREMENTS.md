# Requirements: Futbold

**Defined:** 2026-12-09
**Milestone:** v6.6 Backend Hygiene
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

Source: the backend-hygiene todo `.planning/todos/completed/2026-12-09-bind-backend-config-to-configurationproperties-and-add-the-m.md` (parts 1–4) plus named residual R-143-01 (`.planning/milestones/v6.5-MILESTONE-AUDIT.md`). No new features.

## v1 Requirements

### Configuration

- [x] **CONF-04**: R2 storage config is bound through an `app.r2` properties record; env var names are unchanged, the all-five-or-none fail-fast keeps its exact message, and `StorageConfigTest` binds through the record
- [x] **CONF-05**: Manager/viewer credentials and the allowed origin are bound through a properties record consumed by `SecurityConfig`; `ViewerAuthorizationTest`'s property keys keep working unchanged, and manager login still works on Cloud Run
- [x] **CONF-06**: `app.upload.dir` is bound through a properties record used by `WebConfig` and `StorageConfig`; `WebConfig` uses constructor injection; no `@Value` is left in any config class
- [x] **CONF-07**: Every key in `application.yml` and `application-prod.yml` is read by code; `app.team.*` is deleted, together with any doc mentions of it

### Build

- [x] **BLD-01**: A committed Maven wrapper (`mvnw` executable in git, `mvnw.cmd`, `.mvn/wrapper/maven-wrapper.properties`) pins the current Maven 3.9.x patch
- [x] **BLD-02**: Both deploy workflows run `./mvnw --batch-mode verify`; `scripts/__tests__/failsafe-binding.test.sh`'s pinned command text is updated in the same commit and the suite stays green
- [x] **BLD-03**: The backend Docker image builds with `./mvnw` from the wrapper, not a floating `maven:3-…` image
- [x] **DOC-36**: Docs, scripts, runbooks, READMEs and CLAUDE.md (test commands, and `Bash(./mvnw:*)` in the executor allowlist) say `./mvnw`; `scripts/__tests__/doc-links.test.sh` is green in a clean checkout

### Transactions

- [x] **BE-01**: `StatsService.getStats` runs in a read-only transaction
- [x] **BE-02**: The import-log list goes through a new `ImportLogService` that owns its read-only transaction; no controller carries `@Transactional`

### Performance

- [x] **PERF-01**: The statement count of one player-view match-history request is measured and recorded; if it grows materially with match count, events load in one query per request with `PlayerViewControllerIT` green unchanged and before/after counts recorded, otherwise the drop decision is recorded

### Accessibility

- [x] **A11Y-02**: The "+N more" / "Show less" toggle has a tap area at least 24px tall, verified in a browser at 390 and 360, with its accessible name unchanged (closes R-143-01)

## Future Requirements

None deferred from this milestone.

## Out of Scope

| Feature | Reason |
|---------|--------|
| `@ServiceConnection` for the ITs | Saves ~3 lines per IT and adds a dependency; changes neither isolation nor context caching (todo, decided against) |
| Jakarta constraints + `@Valid` on the five `@RequestBody` records | Services already validate; both paths return the same `{"error"}` body (audit C3, decided against) |
| `FetchType.EAGER` on `PlayerAccessToken.player` | One row per token lookup; costs nothing (audit P2, decided against) |
| Per-row queries in the bulk write paths (`MatchService`, `StatsService`) | Bounded by squad size (todo) |
| Maven 4 | Wrapper pins 3.9.x; a major bump is its own decision |
| Make-public steps 3–5 | Blocked on the GitHub Support purge; add a phase if it lands mid-milestone |
| Postgres 18 upgrade | No revisit trigger has fired |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| CONF-04 | Phase 147 | Complete |
| CONF-05 | Phase 147 | Complete |
| CONF-06 | Phase 147 | Complete |
| CONF-07 | Phase 147 | Complete |
| BLD-01 | Phase 146 | Complete |
| BLD-02 | Phase 146 | Complete |
| BLD-03 | Phase 146 | Complete |
| DOC-36 | Phase 146 | Complete |
| BE-01 | Phase 148 | Complete |
| BE-02 | Phase 148 | Complete |
| PERF-01 | Phase 148 | Complete |
| A11Y-02 | Phase 149 | Complete |

**Coverage:**
- v1 requirements: 12 total
- Mapped to phases: 12 (Phase 146: 4, Phase 147: 4, Phase 148: 3, Phase 149: 1)
- Unmapped: 0

---
*Requirements defined: 2026-12-09*
*Last updated: 2026-12-09 after roadmap creation (traceability mapped to Phases 146–149)*
