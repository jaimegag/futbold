---
gsd_state_version: 1.0
milestone: v1.1
milestone_name: Player Views
current_plan: 05 (complete)
status: phase-complete
last_updated: "2026-03-12T00:05:00Z"
progress:
  total_phases: 1
  completed_phases: 1
  total_plans: 5
  completed_plans: 5
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-08)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v1.1 Player Views — Phase 5 complete (all 5/5 plans done, pending /gsd:verify-work)

---

## Phase Status

| Phase | Name | Status | Plans |
|-------|------|--------|-------|
| 1 | Foundation | ✓ Shipped (v0.1) | 6/6 — archived |
| 2 | Tournament & Match Structure | ✓ Shipped (v1.0) | 9/9 — complete |
| 3 | Stats & Standings | ✓ Shipped (v1.0) | 8/8 — complete |
| 4 | CSV Import Pipeline | ✓ Shipped (v1.0) | 3/3 — complete |
| 5 | Player Views | ✓ Complete (v1.1) | 5/5 — all plans complete |

---

## Current Phase: 05 — Player Views

**Current Plan:** 05 (complete — phase done)
**Completed Plans:** 01, 02, 03, 04, 05

### Plan Progress

| Plan | Name | Status |
|------|------|--------|
| 01 | Test Scaffold (Wave 0) | ✓ Complete |
| 02 | Backend Core (Interceptor + Controller) | ✓ Complete |
| 03 | Frontend Token Management UI | ✓ Complete |
| 04 | Frontend Player View Pages | ✓ Complete |
| 05 | End-to-End Verification | ✓ Complete |

---

## Decisions

- (05-01) Used @Disabled stubs (not abstract methods) so tests compile and run green without any production code — enables Wave 0 verify commands for all subsequent plans.
- (05-01) PlayerViewControllerIT follows existing project IT pattern: @SpringBootTest(webEnvironment=RANDOM_PORT) + @Testcontainers(disabledWithoutDocker=true).
- (05-02) V5 migration (not V2) because V2-V4 already exist in codebase from earlier phases.
- (05-02) PlayerViewInterceptor uses AntPathMatcher.extractUriTemplateVariables with numeric pass-through for manager endpoints.
- (05-02) deleteByPlayerId + flush before save ensures one active token per player respecting UNIQUE(player_id).
- [Phase 05]: Separate playerViewApi module (not merged with players.ts) — player-facing routes have different auth semantics from manager routes
- [Phase 05]: GetLinkDialog uses useQuery for existing token — server is source of truth; pre-populates URL without manager needing to click Generate
- [Phase 05]: ManagerLayout layout route (not wrapper component) keeps AppNav for all manager routes while /p/:token renders standalone
- [Phase 05]: Vite env vars (VITE_TEAM_NAME/VITE_TEAM_LOGO_URL) for team identity — avoids backend config endpoint for v1

## Performance Metrics

| Phase | Plan | Duration | Tasks | Files |
|-------|------|----------|-------|-------|
| 05 | 01 | 5min | 2 | 2 |
| 05 | 02 | 4min | 3 | 10 |
| 05 | 03 | 12min | 2 | 7 |
| 05 | 04 | 2min | 2 | 7 |
| 05 | 05 | ~5min | 1 | 0 |

## Notes

- Phase 4 human verification (live end-to-end CSV import flow) not yet confirmed in running app — noted in MILESTONES.md
- Spring Security auth strategy decided: token-based interceptor (no Spring Security dependency) — UUID in header resolves to player server-side
