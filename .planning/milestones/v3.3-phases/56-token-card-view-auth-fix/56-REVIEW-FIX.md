---
phase: 56-token-card-view-auth-fix
fixed: 2026-06-29
scope: "--fix --all (3 warnings + 2 info)"
status: all_fixed
applied_by: orchestrator-inline
---

# Phase 56 Code-Review Fix Report

All 5 findings from `56-REVIEW.md` resolved. Applied inline by the orchestrator
(the gsd-code-fixer subagent's Bash/Edit/Write were sandbox-denied this session).

| Finding | Sev | Commit | Fix |
|---------|-----|--------|-----|
| WR-01 | Warning | `5d70aa9` | `PlayerTradingCard` resets `seededTournaments`/`seededSeasons` refs on `[token, playerId]` change so filter defaults re-seed when the card re-mounts without a page reload (relevant to Phase 57's toggle). |
| WR-02 | Warning | `88f67fa` | `getSeasons`/`getTournaments` take `HttpServletRequest` and throw 404 when `resolvedPlayer` is absent — defense-in-depth matching the sibling token handlers. |
| WR-03 | Warning | `5d70aa9` | Added two tests: token mode calls `playerViewApi.getSeasons/getTournaments`; manager mode calls `statsApi.getSeasons`/`tournamentsApi.getAll` — neither cross-routes. |
| IN-01 | Info | `c8fc4af` | `PlayerDetailPage` reads the backend code via `instanceof ApiError` (not a blind `as Error` cast); network errors fall through to the generic message. |
| IN-02 | Info | `88f67fa` | `getTournaments` IT seeds a tournament and asserts the global list is non-empty (deterministic), instead of only `isNotNull`. |

## Verification

- Frontend: `npm run lint` clean, `npm run test` **66/66** (added 2 routing tests), `npm run build` clean.
- Backend: surefire **39/39**; `PlayerViewControllerIT` **11/11** (targeted — Failsafe `*IT` not in default `mvn test`).
