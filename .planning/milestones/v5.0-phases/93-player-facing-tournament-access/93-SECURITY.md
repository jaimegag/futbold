---
phase: "93"
slug: "player-facing-tournament-access"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-12"
---

# Phase 93 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

This phase ships **the project's first surface built for unauthenticated token holders**, which is
why the register is larger than this project's norm. It is still sized to the app per CLAUDE.md
calibration rule 4 — 14 real entries drawn from four plan-time threat models, not a STRIDE
enumeration for completeness.

Register origin: `register_authored_at_plan_time: true` — all four PLAN.md files carried a
`<threat_model>` block, so the auditor verified mitigations rather than building a retroactive
register.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Unauthenticated token holder → `/api/player/{token}/**` | The only unauthenticated read surface. `PlayerViewInterceptor` resolves the token to a `Player` and enforces expiry; every handler additionally re-checks `resolvedPlayer` and 404s on null (defense in depth). | Tournament metadata, league standings, cup bracket, match fixtures and results. No per-player private data. |
| Token in the URL query string | `?token=<uuid>` is carried in every internal href by `buildTokenHref`, never stored in `sessionStorage`, `localStorage`, or a React context (D-12). | The access token itself — reaches browser history and outbound `Referer`. Accepted risk R-01. |
| Manager session ↔ token world on one route | `/tournaments` and `/tournaments/:id` left `ProtectedRoute` in this phase and now serve both auth worlds from one component. | Decides which endpoint is read and which chrome renders. |
| Verification session → a database | Whichever database the demo backend points at is what appears inside a committed screenshot. | Fabricated `futbold_demo` data only — never the real dev database. |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-93-01 | Elevation of Privilege | `PlayerViewController.getTournaments` | medium | mitigate | Handler casts `resolvedPlayer` and 404s on null even though the interceptor already ran — `PlayerViewController.java:111-115`. Live-run `PlayerViewControllerIT` 34/34, incl. invalid- and expired-token cases. | closed |
| T-93-02 | Information Disclosure | `?token=` in every internal href (D-12) | medium | accept | See R-01. Bound verified real: `PlayerViewInterceptor.java:55-58` enforces expiry → 401 `EXPIRED`. Zero `sessionStorage`/`localStorage` matches across the token-carrying components. | closed |
| T-93-03 | Tampering | `buildTokenHref` | low | mitigate | `encodeURIComponent(token)` applied before interpolation — `playerViewLinks.ts:11`. | closed |
| T-93-04 | Information Disclosure | `/tournaments` outside `ProtectedRoute` | low | mitigate | `enabled: !authLoading && (isManager \|\| !!token)` on both queries (`TournamentPage.tsx:45`, `TournamentDetailPage.tsx:55,72`); anonymous visitor redirects to `/login` before any request is issued (`TournamentPage.tsx:112-114`). Confirmed live in the browser pass. | closed |
| T-93-05 | Information Disclosure | Phase artifacts and screenshots | medium | mitigate | Discharged by Plan 04's actual capture — all three screenshots verified to contain fabricated data only; `futbold_demo` confirmed dropped. | closed |
| T-93-06 | Elevation of Privilege | The four new handlers on `PlayerViewController` | medium | mitigate | All four repeat the cast + 404 check — `PlayerViewController.java:125-166`. Valid/invalid/expired ITs present for each of the four endpoints. | closed |
| T-93-07 | Information Disclosure | Unscoped detail read by tournament id (D-08) | low | accept | See R-02. Code matches the decision: `PlayerViewController.java:125-133` calls unscoped `findById`. Bounded by token expiry. | closed |
| T-93-08 | Information Disclosure | Full tournament fixture list to a token user (D-09) | low | accept | See R-03. `MatchDto.MatchResponse` fields re-checked field-by-field by the auditor (`MatchDto.java:12-26`) — nothing manager-only. | closed |
| T-93-09 | Elevation of Privilege | `SecurityConfig` matcher ordering | medium | mitigate | `git log 28d6039..342dff4 -- backend/src/main/java/com/futbold/config/` is **empty** — no commit touched security config for the entire phase. `permitAll` ordering unchanged. | closed |
| T-93-10 | Elevation of Privilege | A future token-reachable call site that forgets `disableNavigation` | low | mitigate | `/matches/:id` stays inside `ProtectedRoute` with the coupling comment intact (`App.tsx:51-57`), so a missed call site degrades to a login redirect, not a leak. | closed |
| T-93-11 | Denial of Service | Regression of the session VIEWER role's match-detail access | medium | mitigate | Gate is an explicit prop, never `useCanWrite()` — neither `MatchTable.tsx` nor `CupBracketSection.tsx` imports `useCanWrite`/`useAuth`. 64 live vitest cases across the three files pass. | closed |
| T-93-12 | Information Disclosure | Screenshots and the SUMMARY | high | mitigate | One-shot env prefixes only (no committed file edited, no `export`); live process env inspected before capture; subjects recorded by demo player id. All three PNGs independently viewed: fabricated names only, no address bar, no token value. **The only `high` row, and `block_on` is `high`.** | closed |
| T-93-13 | Information Disclosure | A lingering `futbold_demo` database | medium | mitigate | Live query `SELECT count(*) FROM pg_database WHERE datname='futbold_demo'` → `0`. | closed |
| T-93-SC | Tampering | npm / pip / cargo installs | low | accept | See R-04. No phase-93 commit touches `frontend/package.json` or `backend/pom.xml`. | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above `workflow.security_block_on` (high) count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| R-01 | T-93-02 | The token rides in the URL query string, so browser history and outbound `Referer` can carry it. Inherent to the share-link design shipped in Phase 50. The alternatives weighed in **D-12** — a React context or `sessionStorage` — break refresh and bookmarking, which is the whole point of a share link. Bounded by token expiry, which the interceptor enforces server-side. | Operator (93-CONTEXT.md D-12) | 2026-09-12 |
| R-02 | T-93-07 | A token holder can enumerate tournament ids and read standings, fixtures and results for a tournament they did not play in. Accepted knowingly per **D-08**: scoping the *list* is a relevance choice, not a secrecy boundary; the same data is one shared link away for any token holder. The alternative — a squad-membership check on every detail read — would break a link shared between two teammates, which is the expected use. Bounded by token expiry. | Operator (93-CONTEXT.md D-08) | 2026-09-12 |
| R-03 | T-93-08 | A player sees matches they were not on the team sheet for. Accepted per **D-09**: the fixture list belongs to the team, and scoping it would contradict the standings rendered beside it. `MatchResponse` carries no per-player or manager-only field. | Operator (93-CONTEXT.md D-09) | 2026-09-12 |
| R-04 | T-93-SC | Not applicable rather than accepted-with-risk — this phase installs no package and adds no dependency to `package.json` or `pom.xml`. Recorded so a future audit does not re-open it looking for a Package Legitimacy Audit that was never required. | Operator (93-UI-SPEC.md § Registry Safety) | 2026-09-12 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-12 | 14 | 14 | 0 | gsd-security-auditor (ASVS L1, block_on high) |

**Audit depth note.** ASVS level 1 requires grep-depth presence checks. This audit exceeded that
minimum on several rows by running the code rather than reading it: `mvn -B verify -Dit.test=PlayerViewControllerIT`
(34/34), the three frontend test files (64 cases), a live `pg_database` query for T-93-13, and direct
viewing of all three screenshots for T-93-12. Recorded so a later reader does not assume L1 meant
"read-only inspection" here.

**Post-plan changes audited.** Three fixes landed after the plans completed and were verified in
scope, not merely cited:
- `ec04962` — bracket write-invitation copy gated on `canWrite`; confirmed in source and visually
  absent from `93-view09-inert-360.png`.
- `488b2be` — WR-01 `effectiveToken`; confirmed it does **not** weaken T-93-01/T-93-06. The
  `isManager`/`token` gating that selects query `enabled` and `queryKey` is untouched; `effectiveToken`
  only changes which data source the child components read from.
- `58a3487` — IN-01 404 on unknown tournament id; confirmed it changes the not-found response only
  and adds/removes no scoping, consistent with D-08/D-09.

**Unregistered flags.** None. No `## Threat Flags` section exists in any of the four SUMMARY files,
and no attack surface beyond the register was found in the implementation.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-12
