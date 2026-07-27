---
phase: 70
slug: position-model
status: verified
threats_open: 0
asvs_level: 1
created: 2026-07-19
---

# Phase 70 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|----------------|
| client → TournamentController → TournamentService | `squadSize` arrives as untrusted request input crossing into persistence | integer, request body |
| (none new) | Frontend vocabulary/config + test changes only | static config |
| form → API | `squadSize` chosen in the tournament UI is sent to the tournament endpoints | integer, request body |
| stats API → roster read | already-authenticated GET of aggregate position minutes; read-only display | aggregate minutes |
| player-view API → detail page | already-authenticated (manager or token) read of player info; positions are non-sensitive display data | position codes |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-70-01 | Tampering | `squad_size` on Create/UpdateTournamentRequest | mitigate | `TournamentService.validateSquadSize` enforces {7,9,11} server-side; null/out-of-set → 400 | closed |
| T-70-02 | Denial of Service | V13 backfill `UPDATE tournaments SET squad_size = 7` | accept | One-time migration, small manager-owned table, no user-controlled scope | closed |
| T-70-03 | Tampering | backend `Position` enum drift | mitigate | `PositionTest` asserts `Position.values()` equals canonical 14-code set; fails CI on drift | closed |
| T-70-04 | Tampering | frontend position vocabulary drift (4 copies) | mitigate | Single `POSITIONS` source + vitest guard asserting the same canonical 14-code list as the backend guard | closed |
| T-70-05 | Information Disclosure | new LWB/RWB codes in UI | accept | Public position labels, no sensitive data, no auth surface | closed |
| T-70-06 | Tampering | `squadSize` form input | mitigate | Zod union restricts client to {7,9,11}; server-side `validateSquadSize` is the trust anchor (defense-in-depth) | closed |
| T-70-07 | Spoofing | tournament create/edit endpoints | accept | Existing session auth + `useCanWrite` gating; no new surface | closed |
| T-70-08 | Information Disclosure | roster Actual Positions column | accept | Reuses existing position-breakdown endpoint already exposed to managers/viewers | closed |
| T-70-09 | Denial of Service | second position-breakdown query | accept | Same query StatsPage already runs; TanStack Query cached; small dataset | closed |
| T-70-10 | Tampering | `deriveActualRoles` math | mitigate | Pure function with div-by-zero guard + unit test; shares from raw minutes, never summed pre-rounded percentages | closed |
| T-70-11 | Information Disclosure | `PlayerInfo.positions` on token/player endpoint | accept | Non-sensitive preferred positions; endpoint already returns player's own name/number/photo/stats | closed |
| T-70-12 | Tampering | new required `PlayerInfo` record component at two call sites | mitigate | Compiler enforces both sites updated; backend tests exercise `/stats` and `/matches` responses | closed |

*Status: open · closed*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Verification Evidence

| Threat ID | Evidence |
|-----------|----------|
| T-70-01 | `backend/src/main/java/com/futbold/tournament/TournamentService.java:386-394` `validateSquadSize` throws `ResponseStatusException(BAD_REQUEST, "Squad size is required")` on null and `"Must be 7, 9, or 11"` on out-of-set values; called at line 50 (`create`) and line 65 (`update`) — the only two write paths. `grep -rn "Tournament.builder()" backend/src/main/java/` returns exactly one hit (`TournamentService.java:43`), confirming no alternate construction path bypasses validation. `TournamentController.java` delegates every mutating call to `tournamentService.create`/`.update` with no direct repository access. |
| T-70-03 | `backend/src/test/java/com/futbold/player/PositionTest.java` — `EXPECTED` list is `["GK","CB","LCB","RCB","LB","RB","LWB","RWB","CDM","CM","CAM","LM","RM","ST"]`; test asserts `Position.values()` mapped to names equals `EXPECTED` exactly (order-sensitive), plus a regression-anchor assertion for LWB/RWB. Non-vacuous — removing/reordering a code fails the equality assertion. |
| T-70-04 | `frontend/src/types/position.test.ts` — local `EXPECTED` array is byte-for-byte identical to the backend `PositionTest.EXPECTED` (`GK, CB, LCB, RCB, LB, RB, LWB, RWB, CDM, CM, CAM, LM, RM, ST`); asserts `[...POSITIONS]` deep-equals `EXPECTED`, plus `POSITION_GROUP` coverage for every `POSITIONS` code. Both guards independently confirmed to share the identical 14-code, identically-ordered list — cannot silently disagree. |
| T-70-06 | `frontend/src/features/tournament/TournamentForm.tsx:42` `squadSize: z.union([z.literal(7), z.literal(9), z.literal(11)], { error: 'Squad size is required' })`; UI is explicitly defense-in-depth per plan, server-side T-70-01 is the trust anchor (independently verified above). |
| T-70-10 | `frontend/src/features/roster/actualRole.ts` — `deriveActualRoles` guards `if (total === 0) return [];` before any division, computes `p.minutes / total` (raw minutes, never pre-rounded %). `actualRole.test.ts` is non-vacuous: includes an explicit regression test (`GK 82/91`, `CB 9/91`) that would pass under a buggy round-then-sum implementation but correctly excludes CB under the raw-ratio rule — proving the test exercises real division-order semantics, not just structure. |
| T-70-12 | `backend/src/main/java/com/futbold/playerview/PlayerViewDto.java:7` — `PlayerInfo` record's trailing component is `List<String> positions`. `PlayerViewService.java:88-90` (`getPlayerStats`) and `:138-140` (`getMatchHistory`) both construct `PlayerInfo` with `player.getPositions().stream().map(Enum::name).collect(Collectors.toList())` as the 5th positional argument — both of the two call sites in the codebase are updated (Java positional records make a stale call site a compile error, not a runtime gap). |

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|--------------|------|
| AR-70-01 | T-70-02 | V13 backfill (`UPDATE tournaments SET squad_size = 7`) is a one-time migration over a small manager-owned table with no user-controlled scope — not a repeatable or attacker-influenced DoS vector | Plan 70-01 threat register | 2026-07-19 |
| AR-70-02 | T-70-05 | LWB/RWB are public position labels; no sensitive data, no new auth surface | Plan 70-02 threat register | 2026-07-19 |
| AR-70-03 | T-70-07 | Tournament create/edit endpoints already sit behind existing session auth + `useCanWrite` gating; no new surface introduced by adding `squadSize` | Plan 70-03 threat register | 2026-07-19 |
| AR-70-04 | T-70-08 | Roster "Actual Role" column reuses the position-breakdown endpoint already exposed to managers/viewers via StatsPage — no new data surfaced | Plan 70-04 threat register | 2026-07-19 |
| AR-70-05 | T-70-09 | Second position-breakdown query is identical to the one StatsPage already runs, cached by TanStack Query, over a small roster-sized dataset | Plan 70-04 threat register | 2026-07-19 |
| AR-70-06 | T-70-11 | `PlayerInfo.positions` on the token/player endpoint exposes non-sensitive preferred positions; the same endpoint already returns the player's own name/number/photo/stats | Plan 70-05 threat register | 2026-07-19 |

*Accepted risks do not resurface in future audit runs.*

---

## Unregistered Flags (New Attack Surface)

None. All five phase-70 `SUMMARY.md` files were checked for a `## Threat Flags` section — none present. No unmapped new attack surface was flagged by the executors during implementation.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|----------------|--------|------|--------|
| 2026-07-19 | 12 | 12 | 0 | gsd-security-auditor |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-07-19
