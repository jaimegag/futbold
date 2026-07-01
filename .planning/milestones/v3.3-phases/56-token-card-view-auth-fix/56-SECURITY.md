# SECURITY.md — Phase 56: Token Card-View Auth Fix

**Phase:** 56 — token-card-view-auth-fix
**Audit Date:** 2026-06-29
**ASVS Level:** 1
**Threats Closed:** 8/8
**Threats Open:** 0/8

---

## Threat Verification

| Threat ID | Category | Disposition | Status | Evidence |
|-----------|----------|-------------|--------|----------|
| T-56-01 | Spoofing | mitigate | CLOSED | See detail below |
| T-56-02 | Elevation of Privilege | mitigate | CLOSED | See detail below |
| T-56-03 | Information Disclosure | accept | CLOSED | Logged in Accepted Risks |
| T-56-04 | Elevation of Privilege / Bypass | mitigate | CLOSED | See detail below |
| T-56-05 | Information Disclosure | accept | CLOSED | Logged in Accepted Risks |
| T-56-06 | Information Disclosure | mitigate | CLOSED | See detail below |
| T-56-07 | Spoofing (UX) | accept | CLOSED | Logged in Accepted Risks |
| T-56-SC | Tampering | mitigate | CLOSED | See detail below |

---

## Detailed Verification

### T-56-01 — Spoofing: Interceptor validates new endpoints

**Mitigation claimed:** Routes match `/api/player/{token}/**`; `PlayerViewInterceptor` validates the UUID token (401 INVALID_TOKEN/EXPIRED) before the controller runs. WR-02: defensive `resolvedPlayer == null → 404` guard inside both new endpoint bodies.

**Evidence found:**

- `PlayerViewInterceptor.java:27` — pattern `"/api/player/{token}/**"` confirmed covering `/seasons` and `/tournaments` via Ant wildcard.
- `PlayerViewInterceptor.java:45,51` — writes `{"error":"INVALID_TOKEN","message":"Invalid or missing token"}` on 401 before the controller body executes.
- `PlayerViewInterceptor.java:56` — writes `{"error":"EXPIRED","message":"Token has expired"}` on expired token.
- `PlayerViewController.java:97-99` — `getSeasons`: `if (request.getAttribute("resolvedPlayer") == null) { throw new ResponseStatusException(HttpStatus.NOT_FOUND, ...); }` — WR-02 guard confirmed present.
- `PlayerViewController.java:106-108` — `getTournaments`: same WR-02 guard confirmed present.
- `PlayerViewControllerIT.java:241-248` — `getSeasons_invalidToken_returns401`: asserts 401 + `containsEntry("error", "INVALID_TOKEN")`.
- `PlayerViewControllerIT.java:251-258` — `getTournaments_invalidToken_returns401`: asserts 401 + `containsEntry("error", "INVALID_TOKEN")`.

**Status: CLOSED**

---

### T-56-02 — Elevation of Privilege: Read-only delegation only

**Mitigation claimed:** Bodies delegate ONLY to read-only `getDistinctSeasons()`/`findAll()`; no write paths, no `resolvedPlayer`-derived filtering, no manager-only data.

**Evidence found:**

- `PlayerViewController.java:101` — `getSeasons` body: `return statsService.getDistinctSeasons();` — single delegating call, no player filtering.
- `PlayerViewController.java:110` — `getTournaments` body: `return tournamentService.findAll();` — single delegating call, no player filtering.
- Neither method uses `resolvedPlayer` for data retrieval (only for the null guard); no write path exists in either body.

**Status: CLOSED**

---

### T-56-04 — Elevation of Privilege / Bypass: shouldRedirectOn401 exemption anchored to non-numeric tokens

**Mitigation claimed:** Exemption anchored to NON-numeric `/api/player/{token}/…` only; numeric `/api/player/{id}/token` and plural `/api/players/{id}/view/*` still redirect; guard tests lock this.

**Evidence found:**

- `queryClient.ts:27-28` — predicate:
  ```
  const tokenSeg = error.url.match(/\/api\/player\/([^/]+)\//);
  if (tokenSeg && !/^\d+$/.test(tokenSeg[1])) return false;
  ```
  UUID tokens (never all-digits) are exempt; numeric manager ids (`42`) are not exempt.
- `queryClient.ts` uses singular `/api/player/` (not plural), so `/api/players/` paths fall through to `return true`.
- Guard tests in `queryClient.test.ts`:
  - Line 43-44: `/api/player/abc123/seasons` → `false` (exempt). NEW endpoint. CONFIRMED.
  - Line 47-49: `/api/player/abc123/tournaments` → `false` (exempt). NEW endpoint. CONFIRMED.
  - Line 52-55: digit-leading UUID `123e4567-…/seasons` → `false` (exempt). CONFIRMED (all-digits test correctly rejects pure numeric only).
  - Line 58-62: `/api/player/42/token` → `true` (still redirects). CONFIRMED.
  - Line 64-66: `/api/players/42/view/stats` → `true` (still redirects). CONFIRMED.

**Status: CLOSED**

---

### T-56-06 — Information Disclosure: Generic error messages

**Mitigation claimed:** Messages are generic (invalid/expired/not-found); no token value or player identity echoed; no existence oracle beyond coarse category.

**Evidence found:**

- `PlayerDetailPage.tsx:86` — `const errCode = statsQuery.error instanceof ApiError ? statsQuery.error.message : '';` — uses `instanceof ApiError` guard (IN-01 fix); plain `Error` (network failure) resolves to empty string, falling to "Player not found." with no leaked detail.
- `PlayerDetailPage.tsx:87-99` — Three rendered messages:
  - EXPIRED: "This link has expired. Ask your manager for a new one."
  - INVALID_TOKEN: "This player link is invalid. Ask your manager for a new one."
  - fallback: "Player not found."
  - No token value, no player identity, no internal field echoed in any branch.
- `PlayerViewInterceptor.java:64-71` — `writeError` writes only `{"error":"<code>","message":"<generic prose>"}` — the token value itself is never included in the response body.

**Status: CLOSED**

---

### T-56-SC — Tampering: No new packages

**Mitigation claimed:** No new packages added; reuses existing services and types.

**Evidence found:**

- `PlayerViewController.java:4-6` — imports `StatsService`, `TournamentDto`, `TournamentService` — all pre-existing on the backend classpath. No new Maven dependencies.
- `playerView.ts:3` — imports `Tournament` from `@/types/tournament` — pre-existing frontend type. No new npm packages.
- 56-01-SUMMARY.md `tech_stack.added: []`; 56-02-SUMMARY.md `tech_stack.added: []`; 56-03-SUMMARY.md `tech_stack.added: []`.

**Status: CLOSED**

---

## Accepted Risks Log

| Threat ID | Category | Accepted Risk Description | Decision Basis |
|-----------|----------|--------------------------|----------------|
| T-56-03 | Information Disclosure | Anonymous token viewers receive the global season and tournament reference lists (competition names and season strings) — same data shown on the manager card. These are non-PII reference data with no player identity association. | D-02 explicit product decision: global lists chosen for manager-card consistency over player-scoped filtering. Risk accepted by product owner. |
| T-56-05 | Information Disclosure | Token viewer filter dropdowns display the same global season/tournament lists as T-56-03. Shares the identical accepted risk — same data, same justification. | Same as T-56-03 (D-02). No additional surface beyond what T-56-03 covers. |
| T-56-07 | Spoofing (UX) | The error-branch in `PlayerDetailPage` keys on the backend-controlled `ApiError.message` string to select display copy. A client-side message manipulation can only change which generic string renders — no authentication or authorization decision is made in the frontend branch. The backend interceptor remains the real control. | Low risk; product UX decision. Accepted. |

---

## Unregistered Threat Flags

None. The `## Threat Flags` section in 56-03-SUMMARY.md explicitly states no new security surface was introduced. All threat flags map to the registered threat register.

---

## Summary

All 8 threats in the Phase 56 register are **CLOSED**. The three `accept` threats are logged above. No unregistered flags require mapping. Phase may ship.
