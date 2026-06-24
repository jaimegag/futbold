---
phase: 52-full-roster-cards-direct-player-route
audit_date: 2026-06-23
asvs_level: 1
auditor: gsd-security-auditor (claude-sonnet-4-6)
result: SECURED
threats_open: 0
threats_total: 9
---

# SECURITY.md — Phase 52: Full-Roster Cards & Direct Player Route

## Audit Result: SECURED

All 9 declared threats verified. Threats closed: 9/9. No blockers.

---

## Threat Verification

| Threat ID | Category | Disposition | Status | Evidence |
|-----------|----------|-------------|--------|----------|
| T-52-01 | Information Disclosure | mitigate | CLOSED | `showDeactivated?: boolean` declared at `PlayerTradingCard.tsx:31`; destructured at line 46; badge gated on `{showDeactivated && ...}` at line 314. Prop absent from external/token call site (verified below). Default is `undefined` (falsy) — gate never fires unless caller explicitly passes `true`. |
| T-52-02 | Tampering | mitigate | CLOSED | No package.json changes in plan 01 scope. Badge uses inline rgba styles (no new shadcn import). `PlayerTradingCard.tsx` imports unchanged from pre-existing set (lines 1–16). |
| T-52-03 | Information Disclosure | mitigate | CLOSED | `showDeactivated` is only set inside the `if (isManager)` branch (lines 123–200 of `PlayerDetailPage.tsx`). The token/external branch (lines 203–235) renders `<PlayerTradingCard playerId=... player=... token=...>` — no `showDeactivated` prop present. Grep on `showDeactivated` in `PlayerDetailPage.tsx` returns exactly one line: `179: showDeactivated={isManager && playerQuery.data != null && !playerQuery.data.active}`. `playerQuery` is `enabled: isManager` (line 58), so non-manager sessions never fetch `active`. |
| T-52-04 | Information Disclosure | mitigate | CLOSED | `isManager = !!user` (line 26). A logged-in viewer has no manager session → `user` is null → `isManager === false` → code falls through to the external layout branch (line 203+) → no `showDeactivated` prop passed. The `isManager &&` prefix on the gate expression (line 179) is confirmed defense-in-depth. |
| T-52-05 | Information Disclosure | mitigate | CLOSED | `CardsPage.tsx` line 66: `.filter(p => p.active)` applied before sort and render. Grep for `showDeactivated` in `CardsPage.tsx` returns no matches. Grid cards never receive the prop; deactivated players are excluded client-side before the `.map()`. |
| T-52-06 | Tampering | mitigate | CLOSED | No package installs in plan 02 scope. `Badge` component was pre-existing (`frontend/src/components/ui/badge.tsx`); only an import was added to `PlayerDetailPage.tsx`. No new dependencies introduced. |
| T-52-07 | Spoofing | accept | CLOSED | Accepted risk. Token resolution for deactivated players is by-design (CARD-05/D-04/D-05). Interceptor enforcement confirmed: `PlayerViewInterceptor.preHandle` checks (1) token UUID validity (line 43–47), (2) token existence in DB (lines 49–52), (3) token expiry (lines 55–58). No active-status gate — deactivation is not a revocation mechanism in this milestone. Previously shared links are intentionally preserved. See accepted risk log below. |
| T-52-08 | Information Disclosure | mitigate | CLOSED | `PlayerViewDto.PlayerInfo` (line 7): `record PlayerInfo(Long id, String name, Integer jerseyNumber, String photoUrl)` — 4 fields, no `active`. Grep for `active` in `PlayerViewDto.java` returns no matches. The `PlayerViewService.getPlayerStats` method constructs `PlayerInfo` at lines 88–89 without any `active` field. Token path cannot leak deactivated status because the field is absent from the DTO. IT (`PlayerViewDeactivatedResolutionIT.java`) asserts 200 resolution via both paths. |
| T-52-09 | Tampering | mitigate | CLOSED | No new Maven dependencies in plan 03 scope. IT uses existing `@SpringBootTest` + `@Testcontainers` + `TestRestTemplate` harness already on classpath (same pattern as `PlayerViewControllerIT`). `pom.xml` unchanged. |

---

## Accepted Risk Log

| Threat ID | Risk | Rationale | Owner |
|-----------|------|-----------|-------|
| T-52-07 | A previously issued token continues to resolve after the player is deactivated | By-design (CARD-05/D-05). Token existence + expiry are the only auth gates for the public path. Deactivation is not a token-revocation signal in this milestone. The interceptor still enforces token existence and expiry — an expired or missing token is still rejected (401). Link holders who received a valid link before deactivation retain access, which is the stated least-surprise behavior. | Phase 52 / product decision |

---

## Unregistered Flags

None. No threat flags from SUMMARY.md `## Threat Flags` sections were unregistered (all plans' threat surface scans mapped to T-52-01 through T-52-09).

---

## Verification Evidence Summary

**T-52-01 / T-52-02 (Plan 01 — PlayerTradingCard.tsx):**
- `showDeactivated?: boolean` at line 31 (prop interface)
- `showDeactivated` destructured at line 46
- Badge gate `{showDeactivated && (...)}` at lines 313–335; renders `aria-label="Player status: deactivated"`
- No new npm package installs; badge uses inline rgba styles

**T-52-03 / T-52-04 / T-52-05 / T-52-06 (Plan 02 — PlayerDetailPage.tsx, CardsPage.tsx):**
- `isManager = !!user` at `PlayerDetailPage.tsx:26`
- `playerQuery` enabled only when `isManager` at line 58
- `showDeactivated={isManager && playerQuery.data != null && !playerQuery.data.active}` at line 179 (inside `if (isManager)` block starting line 123)
- Token/external branch `<PlayerTradingCard>` (lines 223–228): props are `playerId`, `player`, `token` only — no `showDeactivated`
- `statsQuery.data.player.active` absent from `PlayerDetailPage.tsx` (grep: no matches)
- `CardsPage.tsx:66`: `.filter(p => p.active)` confirmed
- `showDeactivated` absent from `CardsPage.tsx` (grep: no matches)

**T-52-07 / T-52-08 / T-52-09 (Plan 03 — backend):**
- `PlayerViewInterceptor.preHandle`: token UUID parse → DB lookup → expiry check → `resolvedPlayer` set; no `active` check anywhere in the method
- `PlayerViewService.getPlayerById` (line 33–36): plain `findById`, throws NOT_FOUND on missing id only
- `PlayerViewDto.PlayerInfo` (line 7): 4-field record, no `active` field; grep for `active` in file returns no matches
- `PlayerViewDeactivatedResolutionIT.java` exists; 2 tests (`managerResolvesDeactivatedPlayerById`, `validTokenResolvesDeactivatedPlayer`) both assert HTTP 200 against a seeded deactivated player; seeds via API + direct repo for token
