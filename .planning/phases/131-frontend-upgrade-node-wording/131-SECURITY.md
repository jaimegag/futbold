---
phase: "131"
slug: "frontend-upgrade-node-wording"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-29"
---

# Phase 131 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Phase 131 takes no untrusted external input (D-18, calibration rule 4). The register below is the
plan-time list of realistic failure modes for a dependency upgrade, a rescan, browser captures and
one deploy. Each threat is verified from SUMMARY evidence, the tree, and the operator's UAT
attestation.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| local dev database → record | Player tokens and minors' names visible in the app during browser captures | player tokens, names (sensitive) |
| local servers → browser | Which bundle and which backend a capture actually measured | build identity (integrity) |
| npm registry → lockfile | Tarballs resolved for already-declared package names at new versions | build inputs (integrity) |
| trivy DB → rescan record | Vulnerability data every disposition rests on | vulnerability metadata (integrity) |
| local Docker → registry | Neutral local rescan tag that must never be pushed | frontend image (low) |
| local main → origin → Cloud Run | Push and dispatch that replace the live frontend | release artifact (integrity) |
| production site → this repo | Live check of the deployed app with the operator's login and a real token link | password, token, host (sensitive) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-131-01 | Information disclosure | player token and screenshots in the baseline record | medium | mitigate | `131-BROWSER-CHECK.md` Path cells read `<redacted>`; the token in `local/131/token-view.txt` matches no tracked file (`git grep`, 2026-10-29); the only UUID-shaped strings in tracked 131 files are trivy `ReportID`s in the JSON | closed |
| T-131-02 | Tampering (local data) | capture writing data (confirm() action, form submit) | low | mitigate | URL navigation only (131-01-SUMMARY); operator attested no confirm() click and no local DB write (131-UAT test 2, pass) | closed |
| T-131-03 | Tampering (consistency) | measuring the wrong bundle or database | low | mitigate | 131-01-SUMMARY: `vite preview --strictPort` on :5173, backend bound to the local DB with no `SPRING_DATASOURCE_URL` override, no exported `VITE_` name | closed |
| T-131-04 | Tampering (supply chain) | tampered tarball or typo'd package name | medium | mitigate | 131-02-SUMMARY: `670 packages have verified registry signatures`, no invalid or missing line; direct-dependency name set equal to `54fdb9a1` | closed |
| T-131-05 | Tampering (test integrity) | green by deleting, skipping or loosening tests | medium | mitigate | 131-02-SUMMARY: passed counts equal baseline, no weakening; 675 tests pass on HEAD (131-VALIDATION re-run) | closed |
| T-131-06 | Denial of service (build) | lockfile losing Linux optional native packages | medium | mitigate | 131-02-SUMMARY: the 14 platform packages present, lockfile refreshed in place; CI `npm ci` and the alpine build stage succeeded in runs 40697017846 and 40876143719 | closed |
| T-131-07 | Tampering (record integrity) | a fixable HIGH/CRITICAL marked not-affected | medium | mitigate | 131-03-SUMMARY: the curl family was fixed on the user's decision (`frontend/Dockerfile:20` `RUN apk upgrade --no-cache brotli-libs curl libcurl`), so no image row relies on a not-affected reason; the one lockfile HIGH (dev-only nested zod) is triaged with evidence in `131-RESCAN.md` | closed |
| T-131-08 | Information disclosure | rescan image reaching a registry | low | mitigate | 131-03-SUMMARY: neutral `futbold-frontend:rescan` tag, RepoDigests local only, never pushed | closed |
| T-131-09 | Tampering (consistency) | scans measured against different DB data | low | mitigate | 131-03-SUMMARY: trivy DB `UpdatedAt` asserted equal to `local/131/trivy-db.json` before each scan | closed |
| T-131-10 | Information disclosure | player token and screenshots in the post-upgrade record | medium | mitigate | Same controls as T-131-01; VERIFICATION leak scan of the addenda found no `token=<value>` | closed |
| T-131-11 | Tampering (doc accuracy) | README Node range not matching what `npm ci` accepts | low | mitigate | 131-04-SUMMARY: floors derived from every `engines.node` in the lockfile by `local/131/node-ranges.cjs` (optional platform entries skipped, user-confirmed) | closed |
| T-131-12 | Denial of service | new revision failing on Cloud Run | medium | mitigate | 131-05-SUMMARY: both runs `deploy=success,test-backend=success,test-frontend=success,test-scripts=success` | closed |
| T-131-13 | Spoofing (provenance) | a verified run that is not the pushed tree | low | mitigate | 131-05-SUMMARY: `pushed_sha` / `pushed_sha_2` read from origin/main after each push; runs selected by that sha | closed |
| T-131-14 | Denial of service | accidental Railway dispatch | low | mitigate | 131-05-SUMMARY: only `ci-cloudrun.yml` dispatched; no `ci-railway.yml` run for either sha | closed |
| T-131-15 | Information disclosure | password, live token link, production host or GCP identity in a tracked file | high | mitigate | The user logged in; surfaces recorded by path only; no `run.app` or `gserviceaccount` match in tracked 131 files (2026-10-29) beyond the VERIFICATION leak-scan description; `bash local/129-value-gate.sh` exits 0 | closed |
| T-131-16 | Tampering (production data) | live check changing data | low | mitigate | Read-only check (131-05-SUMMARY); operator attested no confirm() click and no form submit beyond login (131-UAT test 2, pass) | closed |
| T-131-SC | Tampering | package installs | medium | accept | See Accepted Risks Log, AR-131-01 | closed |

*Status: open · closed*
*Severity: low · medium · high (only high and above block, per `workflow.security_block_on`)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-131-01 | T-131-SC | No new package name is installed. Versions change only for names already in the committed manifest, with registry signatures verified (T-131-04). Plans 01, 03, 04 and 05 install nothing on the host; CI and the image build run `npm ci` from the committed lockfile | plan-time disposition (131-01..05 PLAN) | 2026-10-29 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-29 | 17 | 17 | 0 | /gsd-secure-phase orchestrator (L1 short-circuit, no auditor spawn) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-29
