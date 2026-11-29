---
phase: "144"
slug: "token-tournament-scope-pom-project-info"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-11-28"
---

# Phase 144 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail. The register was calibrated per CLAUDE.md
> rule 4: the only untrusted input is the player token URL (144-01), and 144-02 edits build metadata only, so it lists
> the realistic failure modes only. AR-142-02..04 stay accepted in `142-SECURITY.md` and are not re-registered here.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| browser (token holder) → `/api/player/{token}/tournaments/{id}/**` | Untrusted token and tournament id, no session; the interceptor resolves the player, the handlers decide scope | Minors' names, match results, standings, goals and assists |
| browser (manager session) → `/api/tournaments/**`, `/api/matches`, `/api/stats` | Session-gated by the unchanged `SecurityConfig`; must keep reading every tournament | Same data, every tournament |
| repo contents → the public (at the make-public flip) | Everything `backend/pom.xml` names becomes public history | Developer id and name, repo URL |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-144-01 | Information disclosure | Five token tournament handlers in `PlayerViewController` | medium | mitigate | `tournamentService.requirePlayerInTournament(player.getId(), tournamentId)` is the first call after the player null-check in all five handlers (`PlayerViewController.java:146,157,168,182,196`, grep count 5), backed by `TournamentRepository.existsPlayerSquadMembership`; pinned by `PlayerViewControllerIT.tokenTournamentReads_playerHasNoSquadRow_return404LikeAnUnknownId`. Closes AR-142-01. | closed |
| T-144-02 | Information disclosure | Out-of-scope refusal (existence and format oracle) | low | mitigate | `requirePlayerInTournament` throws the same `NOT_FOUND` with the shared `TOURNAMENT_NOT_FOUND` message as an unknown id (`TournamentService.java:59-63`), and runs before the delegated service call, so format validation never answers 400 first; the IT compares against the `MISSING_TOURNAMENT_ID` body via `assertAllFiveTokenReadsNotFound`. | closed |
| T-144-03 | Denial of service | Manager tournament reads | low | mitigate | The check lives only in the five token handlers; `SecurityConfig`, `TournamentController`, `MatchController` and `AggregateStatsController` have no diff since 144-01's first commit (`8d7a6d6a`); pinned by `managerTournamentReads_playerHasNoSquadRow_stillReturn200`. | closed |
| T-144-04 | Information disclosure | `backend/pom.xml` `<developers>` | low | mitigate | The one `<developer>` carries `<id>` and `<name>` only: no email, organization, url or roles (D-05). | closed |
| T-144-05 | Tampering (accidental) | Failsafe binding in `backend/pom.xml` | low | mitigate | Commit `db480766` is 14 additions, 0 deletions, and no later commit touches the pom; `failsafe-binding.test.sh` 31 passed, 0 failed; full `mvn -B verify` ran all 11 ITs green (144-VERIFICATION.md rows 5, 21). | closed |
| T-144-SC | Tampering | npm/pip/cargo installs | low | accept | See the Accepted Risks Log | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-144-01 | T-144-SC | No install task and no new dependency in either plan; the added POM elements are metadata Maven does not resolve. | plans 144-01, 144-02 | 2026-11-28 |

*Accepted risks do not resurface in future audit runs.*

**Closed elsewhere:** AR-142-01 (unscoped token tournament read) is marked closed in
`.planning/milestones/v6.4-phases/142-tournament-top-performers/142-SECURITY.md`, citing T-144-01.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-28 | 6 | 6 | 0 | /gsd-secure-phase (orchestrator, ASVS L1 short-circuit: register authored at plan time, 0 open) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-28
