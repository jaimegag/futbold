---
phase: "98"
slug: "player-card-mobile-polish"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-19"
---

# Phase 98 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Register origin: **authored at plan time** — all three plans (98-01, 98-02, 98-03) shipped a
parseable `<threat_model>` block, so this audit verifies the mitigations named there rather than
building a register retroactively. ASVS level 1, `block_on: high`; L1 grep-depth verification is
sufficient at this level and the auditor subagent was correctly short-circuited.

Register size is deliberately small, per this project's calibration rule that threat registers
scale to the app. Two of the three plans introduce **no trust boundary at all** — they change CSS
sizing constants, extract a pure function, and add cache-invalidation calls over data the page has
already fetched. Saying so explicitly is the correct output rather than manufacturing rows for
completeness.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| anonymous internet → Spring Security filter chain | The one boundary this phase moves (98-01): a new route added to the authenticated side of a config whose neighbouring prefix is `permitAll`. | A named player's tournament participation history |
| authenticated session → manager read endpoints | Pre-existing and unchanged; any authenticated MANAGER or VIEWER may already read tournament data in full via `GET /api/tournaments`. | Tournament rows, a strict subset of what the session can already read |
| none introduced (98-02, 98-03) | Client-side presentation only — no endpoint, no fetch, no parser, no package, no dependency. | — |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-98-01 | Information Disclosure | `GET /api/players/{playerId}/view/tournaments` route registration | high | mitigate | Route registered under the **plural** `/api/players/**` prefix (`PlayerViewController.java:48`), caught by `.requestMatchers("/api/**").authenticated()` (`SecurityConfig.java:74`). The adjacent `permitAll` prefix is the **singular** `/api/player/**` (`SecurityConfig.java:64`), which cannot match `players`. Pinned by `ViewerAuthorizationTest.java:253-256` (unauthenticated GET → 401) against the real `SecurityConfig`. | closed |
| T-98-02 | Information Disclosure | manager route returns a different player's tournaments | low | accept | Returns a strictly narrower slice of data every authenticated user can already read in full via `GET /api/tournaments`. Scoping is a relevance choice, not a secrecy boundary — same reasoning as D-08 of Phase 93. | closed — accepted, below `high` threshold (non-blocking) |
| T-98-03 | Denial of Service | `findByPlayerSquadMembership` invoked per card render | low | accept | Indexed-join-bounded by one player id; already serves the token route on the public internet at the same rate. Manager route sits behind a session and is reachable only from a page the user already loaded. | closed — accepted, below `high` threshold (non-blocking) |
| T-98-04 | Denial of Service | `PitchView` MediaQueryList `change` subscription | low | mitigate | Effect returns a cleanup removing the listener — `addEventListener` at `PositionBreakdownTable.tsx:170`, matching `removeEventListener` in the returned cleanup at `:171`. No per-mount subscription leak. | closed |
| T-98-05 | Tampering | position code rendered into the pitch dot label | low | accept | Label is a position code from a fixed, drift-guarded vocabulary, rendered as React text content (escaped by default); an unmapped code is skipped before render. 98-02 widens nothing. | closed — accepted, below `high` threshold (non-blocking) |
| T-98-06 | Repudiation | phone value-print threshold in `PositionBreakdownTable.tsx` | low | mitigate | Threshold re-derived to 22.1 alongside the dot-base rise (`PositionBreakdownTable.tsx:121-124`), so the cut point stays at roughly half the row maximum. `PositionBreakdownTable.test.tsx:311` pins it as a **share** (hidden at 0.50, shown at 0.52), not as the constant — a future tune that forgets the derivation fails loudly. | closed |
| T-98-07 | Information Disclosure | position code rendered into the pitch dot label | low | accept | Same fixed sixteen-code vocabulary, escaped as React text content, unmapped codes skipped. 98-03 changes the code's font size only. | closed — accepted, below `high` threshold (non-blocking) |
| T-98-08 | Denial of Service | `useUpdateSquad` cache invalidation fan-out | low | mitigate | Invalidation targets one key per player actually in the saved squad — `queryKeys.players.viewTournamentsManager(playerId)` (`useMatchMutations.ts:95-96`) — bounding the refetch to squad size. The comment at `:93` records the rejection of the broad `player-view` prefix. | closed |
| T-98-09 | Denial of Service | MediaQueryList `change` subscription in `useIsPhoneViewport` | low | accept | Already mitigated by the 98-02 effect cleanup (see T-98-04) and unchanged by 98-03. Re-stated so a reader can see it was checked rather than missed. | closed — accepted, below `high` threshold (non-blocking) |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-98-01 | T-98-02 | Route exposes a strict subset of data the authenticated session can already read in full via `GET /api/tournaments`; scoping is relevance, not secrecy. Consistent with Phase 93 D-08. | Phase 98 plan author (98-01 threat model) | 2026-09-19 |
| AR-98-02 | T-98-03 | Query is indexed-join-bounded by one player id and already serves the public token route at the same rate; manager route is session-gated. | Phase 98 plan author (98-01 threat model) | 2026-09-19 |
| AR-98-03 | T-98-05 | Position codes come from a fixed drift-guarded vocabulary and render as escaped React text content; unmapped codes skipped before render. | Phase 98 plan author (98-02 threat model) | 2026-09-19 |
| AR-98-04 | T-98-07 | Same as AR-98-03; 98-03 alters font size only and widens no surface. | Phase 98 plan author (98-03 threat model) | 2026-09-19 |
| AR-98-05 | T-98-09 | Subscription already mitigated by the 98-02 effect cleanup and untouched by 98-03. | Phase 98 plan author (98-03 threat model) | 2026-09-19 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-19 | 9 | 9 | 0 | /gsd-secure-phase (orchestrator, L1 short-circuit — no auditor spawn) |

### Audit 2026-09-19 — method

State B (no prior SECURITY.md; PLAN and SUMMARY artifacts present). Register built from the three
plan-time `<threat_model>` blocks; the phase's SUMMARY files carry no `## Threat Flags` section, so
none were folded in. Classification per the workflow's short-circuit rule:
`threats_open: 0 AND register_authored_at_plan_time: true AND asvs_level == 1` → Step 6 directly,
auditor subagent correctly not spawned.

Four `mitigate` threats were each verified against the implementation at L1 grep depth; the file and
line evidence is recorded inline in the Mitigation column above rather than restated here. The one
`high`-severity row (T-98-01) is the only threat that could reach the `block_on: high` gate, and it
is closed with a test that runs in the fast `mvn -B test` subset against the real `SecurityConfig`
— not only under the `@Profile("it")` permit-all `TestSecurityConfig`, which provably could not
close it.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-19
