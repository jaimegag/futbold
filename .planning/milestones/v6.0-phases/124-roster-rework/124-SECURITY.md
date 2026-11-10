---
phase: "124"
slug: "roster-rework"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-19"
---

# Phase 124 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

The phase takes no new untrusted input. It adds two derived read-only fields to the authenticated
manager API, plus markup changes on an authenticated page. Per CLAUDE.md calibration rule 4, the
register lists only realistic failure modes, as authored in the three plans.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Player-view token link → API | Public `/api/player/{token}/**` routes reachable without a manager session | Player name, jersey, photo, own stats; must NOT gain roster-only activity fields |
| Manager session → `/api/players` | Authenticated roster API | `lastAppeared` date and `joinedSeason` string per player (low sensitivity) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-124-01 | Information disclosure | player-view API (token links) | medium | mitigate | `PlayerViewDto.PlayerInfo(id, name, jerseyNumber, photoUrl)` unchanged, `git diff 6bcfea3f HEAD -- backend/.../playerview` empty; `PlayerViewControllerIT.getStats_validToken_returns200WithAggregates` asserts no `lastAppeared`/`joinedSeason` key (commit `b3a9e6f5`) | closed |
| T-124-02 | Tampering (data integrity) | lastAppeared / joinedSeason semantics | low | mitigate | `PlayerControllerIT` fixture covers squad-only, 0-minute, SCHEDULED, null-season and never-played players on raw JSON (13/13 green) | closed |
| T-124-03 | Denial of service | GET /api/players query count | low | mitigate | `PlayerService.loadActivity` calls `findLastAppearedDates` and `findJoinedSeasons` once per request (`PlayerService.java:130,134`), mapped by id | closed |
| T-124-04 | Denial of service | Last appeared cell, mobile line | low | mitigate | Null/undefined takes the dash branch before `parseISO` (`columns.tsx:85-106`, `PlayerTable.tsx:167-171`); R1 renders a null value | closed |
| T-124-05 | Tampering (integrity) | roster sort grouping | low | mitigate | Pinned `ACTIVE_GROUP_SORT` unchanged; S1–S4 assert deactivated rows below active in both renderers | closed |
| T-124-06 | Tampering (accidental data loss) | Delete and Deactivate pills | medium | mitigate | `RosterPage.tsx`/`usePlayerMutations.ts` unchanged since `6bcfea3f`; `confirm(` at `RosterPage.tsx:66,76`; RosterPage.test.tsx "destructive actions stay confirm()-guarded" (red-checked, commit `b3a9e6f5`); UAT test 5 passed | closed |
| T-124-07 | Elevation of privilege (UI reachability) | deactivated player's name | low | mitigate | Rendered as a `<span>` with no link role or tabindex; N1 asserts the negative in both renderers; UAT test 4 passed | closed |
| T-124-08 | Denial of service (broken build) | deleted badge file, removed badge prop | low | mitigate | `git grep ActualRoleBadge -- frontend/src` empty; `npm run build` (tsc -b) green | closed |
| T-124-SC | Tampering | package installs | low | accept | No package added: `package.json`, `package-lock.json`, `pom.xml` unchanged since `6bcfea3f` | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-124-01 | T-124-SC | No dependency was added or changed in any of the three plans, so there is no supply-chain surface to mitigate | plan-time disposition (124-01/02/03) | 2026-10-19 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-19 | 9 | 9 | 0 | /gsd-secure-phase (L1 short-circuit, orchestrator grep evidence) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-19
