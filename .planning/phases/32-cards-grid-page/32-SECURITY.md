---
phase: 32
slug: cards-grid-page
status: verified
threats_open: 0
asvs_level: 1
created: 2026-04-27
---

# Phase 32 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| `PlayerTradingCard` ⇄ external prop callers | Controlled props originate from CardsPage (React in-memory); all inputs are TypeScript-typed; no user-supplied strings reach the DOM via `dangerouslySetInnerHTML`. | Typed props: `number \| null`, `string \| null`, `Tab` |
| `PlayerTradingCard` → `playerViewApi.getManagerStats` | Session-authenticated API call. Controlled props change query parameters but not the endpoint or auth model. | Filter params (tournamentId: number, season: string) |
| Browser ⇄ `/cards` route | Client-side React route; no new server endpoints. Auth enforced by `ProtectedRoute` wrapping `ManagerLayout`. | Player stats data (session-authenticated) |
| `playersApi.getAll()` ⇄ `GET /api/players` | Existing session-authenticated endpoint. No new auth surface. | Player list (authenticated) |
| Filter state in `CardsPage` ⇄ React props on `PlayerTradingCard` | Internal in-memory only; no persistence, no URL serialisation, no localStorage. | Tab, season string, tournament id |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-32-01 | Tampering | `controlledTournamentId` → `effectiveTournamentId` API query param | mitigate | TypeScript `number \| null` type enforced at compile time; `filterParams.tournamentId` is numeric; `getManagerStats` serializes as typed query param — no string concatenation into URLs | closed |
| T-32-02 | Information Disclosure | Hidden Select row in controlled mode | accept | JSX `{!isControlled && (...)}` — components not mounted, no DOM leakage | closed |
| T-32-03 | XSS | `player.name`, `player.jerseyNumber`, `player.photoUrl` rendering in card | accept | All values via React JSX text nodes or `<img src>` — React escapes by default; no `dangerouslySetInnerHTML` introduced | closed |
| T-32-04 | Denial of Service | TanStack Query cache key explosion (controlled + self-managed cards) | mitigate | queryKey: `['player-detail', 'card-stats', playerId, activeTab, effectiveTournamentId, effectiveSeason]` — all 4 scoping dimensions present; no `staleTime: 0` or dedup-disabling flags | closed |
| T-32-05 | Authn Bypass | `/cards` route accessible without login | mitigate | Route nested inside `<Route element={<ProtectedRoute><ManagerLayout />…}>` block in App.tsx (line 43); same gate as `/roster`, `/stats`, etc. | closed |
| T-32-06 | XSS | Player names, photos, jersey numbers rendered in grid cards | accept | All values via React JSX text nodes or `<img src>`; no `dangerouslySetInnerHTML`, no `eval`, no DOM string concatenation | closed |
| T-32-07 | Information Disclosure | TanStack Query browser cache (`['players']`, `['player-detail', 'card-stats', ...]`) | accept | Cache in browser memory only; no persistence to disk/localStorage/IndexedDB; cleared on logout via AuthContext | closed |
| T-32-08 | Denial of Service | N parallel `getManagerStats` requests on filter change (~12–15 per active roster) | mitigate | Each card has distinct `playerId` in queryKey; TanStack Query dedup applies per identical keys; 12–15 parallel requests within browser per-origin limits and Spring Boot connection pool | closed |
| T-32-09 | Tampering | `controlledSeason` / `controlledTournamentId` props origin | mitigate | Values from `statsApi.getSeasons` and `tournamentsApi.getAll` API responses — never user-typed strings; TypeScript enforces `string \| null` and `number \| null` shapes at compile time | closed |

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-32-01 | T-32-02 | Select row hidden via React JSX conditional — not mounted in DOM; no leakage vector | plan author | 2026-04-26 |
| AR-32-02 | T-32-03 | React default JSX escaping for all player data fields; no new sinks introduced vs. existing PlayerDetailPage | plan author | 2026-04-26 |
| AR-32-03 | T-32-06 | Same JSX escape posture as existing PlayerDetailPage trading card; no new attack surface | plan author | 2026-04-26 |
| AR-32-04 | T-32-07 | TanStack Query cache is browser-memory-only; session-gated population; cleared on logout | plan author | 2026-04-26 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-04-27 | 9 | 9 | 0 | Claude (gsd-security-auditor) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-04-27
