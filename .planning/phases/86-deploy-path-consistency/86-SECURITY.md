---
phase: 86
slug: deploy-path-consistency
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: 2026-08-30
---

# Phase 86 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Register authored at plan time (all three PLAN.md files carried a `<threat_model>` block), so this
audit **verified declared mitigations** rather than scanning for new threats. Every closure below
carries `path:line` evidence gathered by opening the file; suite results are from live runs, not
quoted from the SUMMARYs.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Operator shell → prod importer | `db-import-railway.sh` / `db-import-cloudsql.sh` accept a connection URL that decides which database gets `TRUNCATE`d | Postgres connection URL incl. credentials |
| Connection URL → libpq | Query-string parameters can override host/port/dbname independently of the URL path | libpq connection parameters |
| Operator shell → Cloud Run deploy | `deploy-cloudrun.sh` bakes `VITE_API_URL` into the frontend image at build time | Public API origin (no secrets) |
| Deploy script → gcloud | Read-only `domain-mappings list` / `services describe` lookups resolve the real backend origin | GCP resource metadata; needs `run.domainmappings.list` |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-86-01 | Spoofing | `?host=`/`?hostaddr=` reaching psql | critical | mitigate | `confirm-target.sh:82-107` rejects both; hoist verified live — `db-import-railway.sh:19` derive precedes `:23` first psql, `db-import-cloudsql.sh:49` precedes `:53`. `confirm-target.test.sh` 141/141 live | closed |
| T-86-02 | Tampering | `?dbname=`/`?port=` redirecting the truncate | critical | mitigate | Same branch, keywords at `confirm-target.sh:92-93`; same hoist evidence | closed |
| T-86-03 | Elevation of Privilege | `?service=` pulling config from `pg_service.conf` | high | mitigate | `confirm-target.sh:94`; rationale comment `:70-71` | closed |
| T-86-04 | Tampering | Percent-encoded keyword (`%68ost=`) slipping past a literal match | high | mitigate | `confirm-target.sh:95` `*%*` branch refuses any percent-containing key without decoding; `%68ost=` entry passes live | closed |
| T-86-05 | Information Disclosure | Abort message echoing password, host, or full URL | medium | mitigate | `confirm-target.sh:98` interpolates only `${ops18_canon}`, a literal assigned per `case` branch (`:90-95`); never `${ops18_key}` or the URL | closed |
| T-86-05b | Tampering | Terminal escape bytes carried in a crafted raw key | medium | mitigate | Same mechanism — the raw key reaches no `echo` or message | closed |
| T-86-06 | Denial of Service | Legitimate prod import blocked by rejecting `?sslmode=require` | medium | mitigate | Passthrough list (`sslmode=require`, `application_name`, `connect_timeout`, `a=1&b=2`, empty) all re-run and pass | closed |
| T-86-07 | Repudiation | Case 10's moved expectation reading as undisclosed drift | low | mitigate | `[D-12]` sanction block `confirm-target.test.sh:77-91`; `docs/DB-MIGRATION.md:196-217` | closed |
| T-86-08 | Tampering | Operator adding a bypass env var | low | accept | Calibration rule 1 — repo-owner sabotage out of scope. `confirm-target.sh:18-19` states the no-bypass rule; no env lever found by grep | closed |
| T-86-09 | Tampering | Stale `VITE_API_URL` baked into the frontend image locally | high | mitigate | Gate `deploy-cloudrun.sh:121` precedes frontend `docker build` `:126`; golden capture pins the two emitted lines between backend push and frontend build. `deploy-cloudrun-resolution.test.sh` 41/41 live | closed |
| T-86-10 | Denial of Service | Swallowed gcloud failure leaving an empty candidate set that certifies anyway | medium | transfer | Pre-existing, unchanged `ci-verify-backend-origin.sh:77-83`: no `\|\| true`, no `2>/dev/null`; stderr captured to `LOOKUP_ERR`, both lookups gate on non-zero exit | closed |
| T-86-11 | Elevation of Privilege | IAM-denied `domain-mappings list` read as "no mapping exists" | medium | transfer | `ci-verify-backend-origin.sh:54-75` classifies `PERMISSION_DENIED` and prints the `roles/run.viewer` remedy; local path documented `docs/CLOUD-RUN-SETUP.md:240-244` | closed |
| T-86-12 | Repudiation | Gate appearing to run while skipped after a future refactor | low | mitigate | Byte-identical golden diff `deploy-cloudrun-resolution.test.sh:159` pins gate position; re-run live | closed |
| T-86-13 | Tampering | Operator adding a skip flag | low | accept | Calibration rule 1. `deploy-cloudrun.sh:121` is a bare unchained statement — no flag or toggle exists | closed |
| T-86-20 | Denial of Service | Gate blocking a first deploy / DR rebuild where the backend service does not exist | medium | mitigate | `docs/CLOUD-RUN-SETUP.md:246-256` documents the one-time bootstrap procedure and explicitly warns against repointing `BACKEND_URL` at the run.app URL. Accurate against real ordering — backend service created `deploy-cloudrun.sh:136`, after the gate at `:121` | closed |
| T-86-21 | Repudiation | `[D-03]` assertions going red for an unrelated-looking reason and being "fixed" by relaxing them | low | mitigate | `deploy-cloudrun-resolution.test.sh:215` copies the gate into `PRECEDENCE_ROOT`; both `[D-03]` assertions pass live | closed |
| T-86-14 | Tampering | Vacuous parity check agreeing with itself on two empty extractions | high | mitigate | `ci-wiring.test.sh:316-318` `min_all` + composite `"1:1"`/`"0:0"`; empty extraction independently reproduced → `:`, matching neither pair | closed |
| T-86-22 | Tampering | Duplicated `--min-instances` in one block letting a wrong value pass | medium | mitigate | Independently reproduced: duplicated flag yields `01`, matching neither `0` nor `1` | closed |
| T-86-16 | Repudiation | Phase closing against criteria it does not literally satisfy | medium | mitigate | `.planning/ROADMAP.md:210-212` restate criteria 2/3/4 in place, original sentence preserved plus rationale and evidence; criterion 1 (`:209`) untouched | closed |
| T-86-19 | Tampering | Free text in a REQUIREMENTS.md Status cell stranding the row permanently | medium | mitigate | `.planning/REQUIREMENTS.md:151-153` cells read exactly `Complete`, bare enum, no parenthetical | closed |
| T-86-23 | Repudiation | Broken repo-relative path in an amended requirement description (ungated by doc-links) | low | mitigate | `.planning/REQUIREMENTS.md:48-61` descriptions cite zero repo-relative paths — nothing for the gap to miss | closed |
| T-86-17 | Denial of Service | `test-scripts` going RED from a new external tool dependency | low | mitigate | `grep -c yq scripts/__tests__/ci-wiring.test.sh` → 0 (Phase 86 D-13) | closed |
| T-86-18 | Tampering | Adversarial mutation fixture committed by accident | low | mitigate | `git status --porcelain` empty; no fixture files in repo | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above `workflow.security_block_on` (high) count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-86-01 | T-86-08 | An operator adding a bypass env var to the importer guard requires a deliberate edit by the one person holding commit rights. CLAUDE.md calibration rule 1: guard against accidents and regressions, never against sabotage by the repo owner. | jaimegag | 2026-08-30 |
| AR-86-02 | T-86-13 | An operator adding a skip flag to the origin gate — same rationale as AR-86-01. The gate call is a bare unchained statement, so no such lever exists today; adding one would be a decision, not an accident. | jaimegag | 2026-08-30 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-08-30 | 22 | 22 | 0 | gsd-security-auditor (ASVS L1, block_on: high) |

### Notes

- **No unregistered threat flags.** None of the three SUMMARY.md files carried a `## Threat Flags`
  section; all new attack surface (the OPS-18 rejection branch, the OPS-17 gate call site, the
  RUN-06 parity block) is covered by the declared register above.
- **No new tests were recommended as mitigations.** `scripts/__tests__/` sits at exactly 6,019 lines
  against CLAUDE.md's hard 6,019 ceiling (zero headroom), so any new assertion would have to displace
  an existing one. None was needed — every mitigation is closed by shipped code, shipped docs, or an
  existing assertion.
- **Two `accept` dispositions are correct for this project, not gaps.** See the Accepted Risks Log.
