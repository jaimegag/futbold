---
phase: "148"
slug: "read-transactions-player-view-query-count"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-14"
---

# Phase 148 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Calibration rule 4 applies: the phase adds no endpoint and takes no new untrusted input. Routes,
SecurityConfig rules and response bodies are unchanged (every PLAN says so), so the register lists
realistic failure modes, not a full STRIDE enumeration. Built from the three PLAN `<threat_model>`
blocks (authored at plan time); all three SUMMARYs report no Threat Flags. ASVS L1 with
`threats_open: 0` from a plan-time register, so the workflow's short-circuit applies and no auditor
subagent was spawned; evidence below is grep-depth, collected 2026-12-14 on `5f16dac9`.

T-148-SC appears in all three plans with one meaning (no install, no new dependency) and is listed once.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| browser → /api/player/{token}/matches | Public, token-gated; the phase changes how the response is assembled, not who may call it (PlayerViewInterceptor unchanged) | Player match history (minors' data, token-scoped) |
| dev DB → executor scratchpad | 148-01 measurement captures held real player names; they never cross into the repo | Player names (private) |
| operator workstation → prod Cloud SQL (cloud-sql-proxy) | One approved read-only SELECT (148-02 D-02), authenticated by the operator's ADC and the futbold user's password | Aggregate counts only; DB password (secret) |
| manager session → /api/import-log, /api/matches/{id}/stats | Unchanged routes, rules and bodies | Import history, match stats (not secret) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-148-01 | Information disclosure | measurement records and scratch captures | medium | mitigate | Ids and counts only in 148-01-SUMMARY (player 21 / player 4); verifier found 0 dev-DB player names in phase artifacts, new tests, commit messages and added diff lines (148-VERIFICATION Prohibitions, 148-01 privacy) | closed |
| T-148-02 | Tampering | getMatchHistory grouping (public token page) | medium | mitigate | `PlayerViewService.java:107-108` groups by `e.getMatch().getId()`; `PlayerViewServiceTest.getMatchHistory_keepsEachMatchsOwnEventsInvolvingThePlayer` green (red-checked by the fixer); UAT test 1 and an API cross-check matched 7/7 matches for player 4 | closed |
| T-148-03 | Denial of service | empty IN list for a player with no matches | low | mitigate | `PlayerViewService.java:103` `if (!stats.isEmpty())` guard, `Map.of()` fallback; PlayerViewControllerIT zero-match cases green, file unchanged since c30206d4 | closed |
| T-148-04 | Tampering | tracked configuration | low | mitigate | `git grep -q -e generate_statistics -e hibernate.stat -- backend` exits 1 (absent) | closed |
| T-148-05 | Tampering | prod Cloud SQL session (D-02) | high | mitigate | Operator-run with `PGOPTIONS='-c default_transaction_read_only=on'`, one approved SELECT (148-02-SUMMARY line 49); operator confirmed in 148-UAT.md test 4 | closed |
| T-148-06 | Information disclosure | CLOUDSQL_DATABASE_URL (prod password) | high | mitigate | Operator-runs kept it in the operator's terminal; the only `postgresql://` strings in the phase dir are the `<password>` placeholder and the local dev default `futbold:futbold@localhost:5432` (docker-compose credentials, not prod) | closed |
| T-148-07 | Denial of service | local Homebrew Postgres stopped for the proxy | low | mitigate | Verifier: `pg_isready -h localhost -p 5432` accepting connections (148-VERIFICATION truth 14); dev backend served UAT on 2026-12-14 | closed |
| T-148-08 | Tampering | lazy-init deletion against legacy prod data | medium | mitigate | D-02 count `0\|0` recorded in 148-02-SUMMARY before the deletion; commit order `69c413ac` (15:15:16) precedes `fb345bb7` (15:19:17) | closed |
| T-148-09 | Denial of service | ImportLogService.list reading the lazy match | medium | mitigate | `ImportLogService.java:26` `@Transactional(readOnly = true)`; `open-in-view: false` (`application.yml:11`); controllers carrying `@Transactional`: 0; UAT test 2 and live GET: 13 rows, 6 labels | closed |
| T-148-10 | Tampering | getStats read-only attribute versus callers that write first | low | mitigate | `StatsService.java:107` and `:206` self-invoke `getStats` inside their own writable transactions (no proxy hop); UAT test 3 saved a stat row on historic match 23 | closed |
| T-148-11 | Tampering | branch deletion against legacy prod rows | medium | mitigate | 148-03 Task 2 precondition on 148-02-SUMMARY; same commit-order evidence as T-148-08 | closed |
| T-148-12 | Information disclosure | import-log and stats responses | low | accept | Routes, authorization and response fields unchanged; SecurityConfig not touched — see AR-148-01 | closed |
| T-148-SC | Tampering | npm/pip/cargo installs | low | accept | No package install and no new Maven dependency in any plan — see AR-148-02 | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-148-01 | T-148-12 | No route, authorization rule or response field changed; the service extraction only moves where the transaction starts | plan-time disposition (148-03-PLAN) | 2026-12-14 |
| AR-148-02 | T-148-SC | No dependency added; Mockito, JUnit 5 and AssertJ already ship with spring-boot-starter-test, cloud-sql-proxy is an existing documented prerequisite | plan-time disposition (148-01/02/03-PLAN) | 2026-12-14 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-14 | 13 | 13 | 0 | /gsd-secure-phase orchestrator (ASVS L1 short-circuit, no auditor spawned) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-14
