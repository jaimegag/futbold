---
phase: "142"
slug: "tournament-top-performers"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-11-24"
---

# Phase 142 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail. The register was calibrated per CLAUDE.md
> rule 4: one new read-only token endpoint and a local browser check, so it lists the realistic failure modes only.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| browser (token holder) → `GET /api/player/{token}/tournaments/{tournamentId}/top-performers` | Untrusted token segment and tournament id, reachable without a session | Minors' names with goal and assist counts |
| browser → API (`TournamentDetailPage`) | The manager reads the session `/api/stats`, and a token holder reads the token endpoint | The same four fields, rendered as text |
| browser check ↔ local databases | The check's backend could bind to the real `futbold` database or the throwaway `futbold_demo` | The real roster (minors) when misbound |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-142-01 | Spoofing | Token check on the new route | medium | mitigate | `WebConfig` binds `PlayerViewInterceptor` to `/api/player/**`, so the new route is covered. The handler repeats the `resolvedPlayer` null → 404 guard (`PlayerViewController.java:185-188`). The `getTournamentTopPerformers_invalidToken_returns401` and `_expiredToken_returns401WithExpiredCode` ITs pin both. | closed |
| T-142-02 | Information disclosure | `StatsDto.TopPerformerResponse` body | medium | mitigate | The record has exactly four fields (`StatsDto.java:44`), and the service drops 0/0 rows. `getTournamentTopPerformers_validToken_returnsOnlyScorersAndAssistersWithFourFields` pins the exact key set, and ENDPOINT_OK showed the same keys through the running stack. | closed |
| T-142-03 | Information disclosure | Unscoped tournament read | low | accept | See the Accepted Risks Log | closed |
| T-142-04 | Tampering | `tournamentId` path variable | low | accept | See the Accepted Risks Log | closed |
| T-142-05 | Information disclosure | `topPerformersQuery` branch | low | mitigate | The query key and source branch on `isManager` (`TournamentDetailPage.tsx:52`), never on the raw `?token=`. The red-checked WR-01 test pins it. | closed |
| T-142-06 | Tampering | Player names in the cards | low | mitigate | Names render as React text children. `TopPerformersTable.tsx` has no `dangerouslySetInnerHTML` and no `<a>`/`<Link>`, and the browser check measured `links: 0` in all 13 rows. | closed |
| T-142-07 | Information disclosure | `console.error` on failure | low | accept | See the Accepted Risks Log | closed |
| T-142-08 | Information disclosure | `:8080` datasource during the browser check | medium | mitigate | `ps eww` showed `SPRING_DATASOURCE_URL=…/futbold_demo` before any page opened (DATASOURCE_OK, and re-checked by the interactive session). M returns no names, and RECORD-OK rejects image references. | closed |
| T-142-09 | Tampering | `local/142/142-topup.sql` target | medium | mitigate | The top-up raised unless `current_database()` was `futbold_demo` and ran with `ON_ERROR_STOP` (142-03-SUMMARY). `seed-demo.sh` and `seed-demo.sql` are unchanged from base (TEARDOWN-OK). | closed |
| T-142-10 | Information disclosure | Stale `futbold_demo` / token after the check | low | mitigate | `dropdb futbold_demo` ran and `local/142` was removed. `:8080` was restarted with no futbold_demo binding, and TEARDOWN-OK passed. | closed |
| T-142-SC | Tampering | npm / Maven installs | low | accept | See the Accepted Risks Log | closed |
| T-142-11 | Elevation of privilege | `POST`/`GET /api/player/{id}/token`, existing since Phase 50 (code review CR-01) | high | mitigate | `SecurityConfig` now requires MANAGER on `/api/player/{playerId:\\d+}/token` ahead of the `/api/player/**` permitAll (325a454f). This reverses Phase 50's T-50-03 acceptance, with the user's approval on 2026-11-24. `ViewerAuthorizationTest` pins anonymous 401 and viewer 403, and checks that the UUID-token routes still reach the interceptor (red-checked). It is closed in the repo; the live Cloud Run deploy stays exposed until this commit is deployed. | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-142-01 | T-142-03 | Any valid token holder can read any existing tournament's top performers by id, the same as the four sibling token endpoints (93-02 D-08, locked again by 142 D-10). The database holds one team, the holder already sees that tournament's matches and standings, and teammates' goals and assists are the feature (VIEW-19). **CLOSED 2026-11-28 by Phase 144 (VIEW-21):** all five token tournament endpoints, this one included, now 404 a tournament the token's player has no `match_squads` row in; see T-144-01 in `.planning/phases/144-token-tournament-scope-pom-project-info/144-SECURITY.md`. | plan 142-01 (planning decision D-10) | 2026-11-24 |
| AR-142-02 | T-142-04 | Spring's `Long` conversion rejects a non-numeric id before the handler, the JPQL binds the id as a parameter, and the endpoint writes nothing. | plan 142-01 | 2026-11-24 |
| AR-142-03 | T-142-07 | The logged ApiError's URL holds the token, which is already in the same tab's address bar. The console is local to the viewer, which matches the existing WR-02 logging. | plan 142-02 | 2026-11-24 |
| AR-142-04 | T-142-SC | No install task and no new dependency in any plan. | plans 142-01..03 | 2026-11-24 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-24 | 11 | 11 | 0 | /gsd-secure-phase (orchestrator, ASVS L1 short-circuit: register authored at plan time, 0 open) |
| 2026-11-24 | 12 | 12 | 0 | orchestrator: added T-142-11 from code review CR-01, fixed in 325a454f |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-24
