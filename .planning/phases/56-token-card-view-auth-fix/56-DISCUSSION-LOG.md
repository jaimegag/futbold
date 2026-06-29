# Phase 56: Token Card-View Auth Fix - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-28
**Phase:** 56-token-card-view-auth-fix
**Areas discussed:** Token filter-option scope, 401-redirect exemption, invalid-token copy

---

## Token filter-option scope (AUTH-06)

| Option | Description | Selected |
|--------|-------------|----------|
| Player-scoped lists | Only seasons/tournaments this player appeared in — more relevant filters, no anon exposure of full tournament catalog (Claude's recommendation) | |
| Global lists (match manager card) | Same full seasons/tournaments lists the manager card uses — simplest, consistent; anon viewers see full tournament list | ✓ |

**User's choice:** Global lists (match manager card).
**Notes:** Token endpoints are thin wrappers over the existing seasons/tournaments service methods — no duplicated logic, no player filtering. Consistency with the manager card preferred over player-scoping/privacy.

---

## 401-redirect exemption (AUTH-06)

| Option | Description | Selected |
|--------|-------------|----------|
| Generalize to `/api/player/{token}/*` | Exempt any GET under the public token path (the whole boundary governed by PlayerViewInterceptor); future token verbs auto-exempt | ✓ |
| Add `seasons\|tournaments` to the regex | Extend the explicit verb list; narrower but must be edited per new verb | |

**User's choice:** Generalize to `/api/player/{token}/*`.
**Notes:** Manager paths (`/api/player/{id}/token`, plural `/api/players/{id}/view/*`) must still redirect — preserve guard tests.

---

## Invalid-token copy (AUTH-07)

| Option | Description | Selected |
|--------|-------------|----------|
| Distinct invalid-link message | Key on `INVALID_TOKEN` code (mirrors EXPIRED handling); reserve "Player not found." for a genuinely missing player | ✓ |
| Single reworded catch-all | One clearer line covering invalid-or-missing; less code, no distinction | |

**User's choice:** Distinct invalid-link message keyed on `INVALID_TOKEN`.
**Notes:** Keep the EXPIRED message as-is.

## Claude's Discretion

- Exact invalid-link wording (consistent tone with the expired message).
- Generalized exemption expressed as a tightened regex vs a small URL-parsing helper.
- Backend test placement (extend `ViewerAuthorizationTest` / existing PlayerView IT vs new IT).

## Deferred Ideas

None — discussion stayed within phase scope.
