---
phase: "123"
slug: "preferred-positions-removal"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-18"
---

# Phase 123 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

The phase takes no new untrusted input. Per CLAUDE.md calibration rule 4 the register lists
realistic rollout and data-handling failure modes only, as authored in the four plans.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Cloud SQL → operator terminal | The preferred-positions export through `cloud-sql-proxy` | Minors' names and positions (sensitive); stays in the gitignored `local/` |
| Repo → prod (Cloud Run deploy) | One-way V18 schema change via the dispatched workflow | Schema change; no data in transit |
| Cloud Run old revision → V18 schema | The still-serving revision maps a dropped table during the rollout | None |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-123-01 | Denial of service | Player.java and V18 under ddl-auto=validate | high | mitigate | Mapping removed in the same commit as V18 (c895aade). All nine ITs boot on V18 under full `mvn -B verify` (local and CI run 39093237727) | closed |
| T-123-02 | Denial of service | db-migration fixture, suite and seed-demo.sql | medium | mitigate | Suite asserts 11 application tables (`db-migration.integration.test.sh:241-246`). 56/56 locally, test-scripts green in CI | closed |
| T-123-03 | Tampering | V1-V17 applied migrations | high | mitigate | `git diff --quiet df5ce0e9 HEAD` over the migration directory, excluding V18, is clean. Prod Flyway booted (deploy=success) | closed |
| T-123-04 | Tampering | create/update request body | low | mitigate | `PlayerControllerIT.updatePlayer_ignoresStalePositionsField` (line 148) | closed |
| T-123-05 | Tampering | shared `positions`/`PositionBadge` names (actual positions, card, import) | medium | mitigate | PositionBadge.tsx, PlayerTradingCard.tsx, cardBadges.ts, PositionBars.tsx and features/stats unchanged since df5ce0e9; `POSITIONS` line intact in `types/player.ts`; full vitest + build green | closed |
| T-123-06 | Denial of service | old bundle reading the removed field | low | accept | See AR-01 | closed |
| T-123-07 | Denial of service | PositionBadge.tsx deleted as dead code | low | mitigate | `frontend/src/features/roster/PositionBadge.tsx` present and byte-identical | closed |
| T-123-08 | Denial of service (data loss) | V18 reaching Cloud SQL before the export | high | mitigate | Export read `flyway max=17` and preceded the push; the push and dispatch happened only after the operator's `approve` (123-03-SUMMARY) | closed |
| T-123-09 | Information disclosure | the CSV holding minors' names | high | mitigate | `git check-ignore -q` passes and `git ls-files -- local` is empty; SUMMARYs and chat carry counts and the file name only | closed |
| T-123-10 | Tampering (integrity) | incomplete or mis-ordered export | medium | mitigate | `CSV_OK rows=18 entries=65 bad=0`, equal to players=18, position rows=65, `COPY 18` | closed |
| T-123-11 | Tampering (integrity) | prod roster edit between export and deploy | low | accept | See AR-02 | closed |
| T-123-12 | Denial of service (data loss) | accidental Railway dispatch | low | mitigate | Only ci-cloudrun.yml dispatched; zero Railway runs for sha 4866bac3 (123-04 Task 1) | closed |
| T-123-13 | Information disclosure | the prod DB password | low | mitigate | Every credentialed command ran in the operator's terminal via `"$CLOUDSQL_DATABASE_URL"`; never shown to Claude | closed |
| T-123-14 | Denial of service | old backend revision during the rollout | low | accept | See AR-03 | closed |
| T-123-15 | Denial of service | new revision failing to start after V18 | medium | mitigate | Deploy gated on test-backend; deploy=success in run 39093237727; operator read `v18=1 table_gone=true players=18` | closed |
| T-123-16 | Spoofing (provenance) | verified run not the pushed tree | low | mitigate | 123-04 Task 1 selected the run by the `pushed_sha:` line; ancestor and no-code-diff checks passed; `DEPLOY_RUN_OK` | closed |
| T-123-SC | Tampering | package installs | low | accept | See AR-04 | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-01 | T-123-06 | One manager; a reload loads the new bundle, which never reads the field. The operator hard-reloaded before the prod check | plan 123-02 threat model | 2026-10-17 |
| AR-02 | T-123-11 | One manager, who is the operator, approved the export and the deploy | operator (123-03 Task 2 approve) | 2026-10-17 |
| AR-03 | T-123-14 | Seconds-to-minutes window, single manager told to leave /roster alone during the run | plan 123-04 threat model | 2026-10-17 |
| AR-04 | T-123-SC | No package added: `package.json`, `frontend/package.json`, `frontend/package-lock.json` and `backend/pom.xml` are unchanged since df5ce0e9 | plan threat models | 2026-10-17 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-18 | 17 | 17 | 0 | secure-phase orchestrator (L1 grep depth, short-circuit: register authored at plan time, asvs_level 1) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-18
