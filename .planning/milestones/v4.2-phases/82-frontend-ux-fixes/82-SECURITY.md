---
phase: 82
slug: frontend-ux-fixes
status: secured
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: 2026-08-18
---

# Phase 82 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

**Framing (mandatory, carried from `82-CONTEXT.md` § Security framing and both PLAN threat models):**
Phase 82 is a **UX consistency phase, not a security phase**. VIEW-06 in particular must NOT be
reported as closing a privilege-escalation hole. The only authorization boundary is server-side
(`SecurityConfig.java:69-72`) and this phase changed **zero** server code — verified:
`git diff 67f0361..HEAD --stat` touches only `frontend/src/features/**`.

Register origin: `register_authored_at_plan_time: true` — both plans shipped a parseable
`<threat_model>`, so this run verified planned mitigations rather than building a retroactive
STRIDE register.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| browser → Spring Security | The ONLY authorization boundary. Rejects standings writes from a `ROLE_VIEWER` session. Unchanged by this phase. | Authenticated session (JSESSIONID); standings mutations |
| `useCanWrite()` → component tree | Client-side **presentation** boundary. Decides what is rendered, never what is permitted. | Role string from `GET /api/auth/me` |
| in-app router state (`location.state`) | Same-origin, script-set only. Never in a URL, never persisted, never sent to the server. D-03 chose it over `?from=` precisely to keep an attacker-influenceable path out of a shareable URL. | In-app pathname string |
| user-supplied tournament name → DOM text | React escapes text children; the UX-09 fix is a CSS class change and adds no HTML injection surface. | Tournament name (user-supplied text) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-82-01-01 | Elevation of Privilege | `LeagueStandingsTable` write controls (client) | low | accept | Client gating is not an authorization boundary and this phase does not make it one. A viewer reconstructing the request by hand still receives 403 from `SecurityConfig.java:69-72`. | closed |
| T-82-01-02 | Information Disclosure | standings read path (`tournamentsApi.getStandings`) | low | accept | No change to what is fetched or rendered. Viewer-read assertion guards against hiding read data along with write controls. | closed |
| T-82-01-03 | Spoofing | role source behind `useCanWrite()` | low | mitigate | **Verified.** `useCanWrite()` is `user?.role === 'MANAGER'` (`hooks/useCanWrite.ts`) — optional chaining makes an absent/unknown/malformed role degrade to `false` (read-only), never to write. Fail-safe case asserted at `LeagueStandingsTable.test.tsx:277`. | closed |
| T-82-01-SC | Tampering | npm/pip/cargo installs | low | accept | No package-manager install task in this plan; no dependency added, removed, or version-changed. Nothing to audit for package legitimacy. | closed |
| T-82-02-01 | Tampering | `resolveBackTarget` destination (`<Link to>`) | low | mitigate | **Verified, and STRONGER than planned** — see Deviation note below. Guard admits only an in-app absolute path (`from[0] === '/'` AND `from[1] !== '/'` AND `from[1] !== '\\'`); everything else falls back to `/matches`. 9 degenerate-input resolver cases in `MatchDetailPage.test.tsx:234-272`. | closed |
| T-82-02-02 | Information Disclosure | recorded origin path | low | accept | Origin is used only as a router destination — never rendered as visible text (label resolves to the fixed words `Matches`/`Back`), never placed in a URL, never persisted, never transmitted. | closed |
| T-82-02-03 | Denial of Service | back link on a deep-linked or refreshed match detail | low | accept | `location.state` is lost on refresh/deep entry; the link falls back to `/matches`, which IS today's behaviour. Unsupported case degrades to the current dead-end, not to something newly broken. **Confirmed live in UAT test 4.** | closed |
| T-82-02-04 | Information Disclosure | UX-09 truncation | low | accept | Truncation is CSS-only; full text remains in the DOM and accessibility tree. Re-confirmed after the G-82-B fix: `TournamentTable.test.tsx` still asserts full `textContent`, and the browser measurement showed `scrollWidth 376 / clientWidth 307` — clipped visually, intact in the DOM. | closed |
| T-82-02-SC | Tampering | npm/pip/cargo installs | low | accept | No package-manager install task; `useLocation` is already exported by the installed `react-router-dom`. No dependency changed. | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above `workflow.security_block_on` (high) count toward `threats_open`*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

**All 9 threats are severity `low`; the block threshold is `high`. No threat in this phase was ever capable of blocking the gate — recorded so a future reader does not mistake `threats_open: 0` for a stronger claim than it is.**

### Deviation: T-82-02-01 implementation exceeds its planned mitigation

The PLAN described the guard as "first character a forward slash, second character not". Code review
finding **WR-01** showed that admits `/\evil.example` — browsers normalize a leading backslash to a
forward slash for special schemes (WHATWG URL Standard), so the backslash form resolves off-site
exactly as `//evil.example` would. Closed in commit `063a407` with a regression test proven RED
first. Not exploitable through any call site — every producer feeds `useLocation().pathname`, already
browser-normalized — so this was hardening, not a live exposure. **The PLAN's mitigation text is now
out of date (weaker than the code); the code is authoritative.**

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| R-82-01 | T-82-01-01 | UI hiding is cosmetic; real enforcement is server-side and independent of the client (PROJECT.md Key Decisions). Phase changes zero server code. | Operator (discuss-phase, 82-CONTEXT.md) | 2026-08-17 |
| R-82-02 | T-82-01-02, T-82-02-02, T-82-02-04 | No secret data crosses these paths; standings are viewer-readable by design and the origin path carries no secret. | Operator (discuss-phase, 82-CONTEXT.md) | 2026-08-17 |
| R-82-03 | T-82-02-03 | D-03's accepted degradation: refresh/deep-link falls back to `/matches`, which is today's behaviour. | Operator (discuss-phase, D-03) | 2026-08-17 |
| R-82-04 | T-82-01-SC, T-82-02-SC | No dependency added, removed, or version-changed in either plan. | Orchestrator (verified against both plans) | 2026-08-18 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-08-18 | 9 | 9 | 0 | /gsd-secure-phase (orchestrator, ASVS L1 short-circuit: register authored at plan time, threats_open 0) |

Related artifacts: `82-VERIFICATION.md` (20/20 must-haves), `82-REVIEW.md` (WR-01 → fixed in `063a407`),
`82-UAT.md` (4/4 pass).

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
