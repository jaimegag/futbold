---
phase: "153"
slug: "visibility-flip-public-settings"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-24"
---

# Phase 153 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> Operations phase: the repository went public and its public-only settings were set. Before the
> flip it took no untrusted input. After the flip the only untrusted input is an outsider's fork pull
> request or vulnerability report, and this phase's settings are the controls for both. Per CLAUDE.md
> calibration rule 4, the register lists realistic failure modes only, carried over from the four
> plans' `<threat_model>` blocks. Evidence is from the re-run on 2026-12-24 at `f127fad6` (see
> `153-VALIDATION.md`) unless a row says otherwise.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| local history → public | At the flip, every object on origin and every Actions log became readable by anyone | scrubbed names, team forms and GCP values (must not cross) |
| outside contributor → Actions | A fork pull request could try to start a workflow run | workflow execution, repository secrets (must not cross) |
| outside reporter → maintainer | A vulnerability report must reach the owner privately | the report itself |
| anyone → `main` | Only the owner can push, and nobody should be able to rewrite or delete `main` | history of `main` |
| repo docs → public | Everything committed is public as soon as it is pushed | scrubbed values (must not cross) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-153-01 | Information disclosure | a scrubbed value reintroduced by a Phase 151–152 commit | high | mitigate | D-01 all-objects measurement at `d020efae`: `D01 SCOPE rows=42 nonzero=0`, control `gcp_obj_blobs=519` (`local/153/preflip.txt`); re-measured at flip HEAD `90234628` (T-153-03) | closed |
| T-153-02 | Information disclosure | pre-flip Actions logs | medium | mitigate | Operator approved deleting 4 runs (153-01-SUMMARY); `DELETION_RECORD_OK` re-run green; live run `total_count` reads 0 | closed |
| T-153-03 | Information disclosure | a flip at a HEAD other than the one measured | high | mitigate | `CHECKLIST_OK` green at the flip: FLIP-HEAD, ORIGIN-MAIN and D01-HEAD all `90234628`, 42 rows 0 nonzero, remote objects missing locally 0 (153-02-SUMMARY) | closed |
| T-153-04 | Elevation of privilege | the one-way flip without the operator's yes | high | mitigate | Blocking-human `checkpoint:decision` in 153-02 Task 2. The flip command ran once, after the operator's yes (153-02-SUMMARY) | closed |
| T-153-05 | Information disclosure | the four `GCP_*` variables printing in public run logs | low | accept | AR-153-01 | closed |
| T-153-06 | Elevation of privilege | a fork pull request running a workflow or reaching a secret | medium | mitigate | fork-PR `approval_policy` reads `all_external_contributors`; `DISPATCH_ONLY_OK` (both workflows `workflow_dispatch` only, unedited since `14092b00`) | closed |
| T-153-07 | Tampering | a force-push or deletion of `main`, by accident | medium | mitigate | `RULESET_OK` (one active branch ruleset on `refs/heads/main`, deletion and non_fast_forward, 0 bypass actors); `PUSH_AFTER_RULESET_OK` proves an ordinary push still lands | closed |
| T-153-08 | Information disclosure | a vulnerability reported in a public issue because the private route is missing | medium | mitigate | `SETTINGS_OK` (private vulnerability reporting enabled); `D18_ROUTE_OK` logged out: `/security` 200, `/security/advisories/new` 302 to sign-in, SECURITY.md links it | closed |
| T-153-09 | Information disclosure | a homepage link naming a scrubbed Cloud Run hostname | medium | mitigate | `SETTINGS_OK` asserts the homepage is blank | closed |
| T-153-10 | Tampering | an outside action added to a run | low | accept | AR-153-02 | closed |
| T-153-11 | Information disclosure | a scrubbed value pasted into an edited live doc | high | mitigate | `SCRUB_ZERO_OK` over the five edited live docs, narrow and broad, 0 outside the three kept labels; after the review fix `16a0698e`, `CLAUDE.md` re-scrubbed 0 and 0 | closed |
| T-153-12 | Repudiation | a verification digest laundered by a re-fingerprint over changed files | medium | mitigate | `D07_AND_ARCHIVE_POLICY_OK` (proof recorded: differ > 0, route re-verify); 150 and 151 were re-verified by `gsd-verifier` in `240cdd7f`, not re-fingerprinted; `REVERIFIED_OK` reads both `passed` | closed |
| T-153-13 | Denial of service | a dead live citation redding `test-scripts` and so both deploys | medium | mitigate | The move and its repoints landed in one commit (`c067637c`); doc-links green in a clean worktree, 17 files, 7 passed, 0 failed, re-run at `db08efde` | closed |
| T-153-SC | Tampering | npm/pip/cargo installs | high | accept | AR-153-03 | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-153-01 | T-153-05 | D-04: none of the four `GCP_*` repository variables holds a value on the v6.2 scrub list. The counts-only check read 0 on 2026-12-23, and none was updated after that (`PREFLIP_FACTS_OK`). The project id and number are secrets and print as `***`. | plan-time disposition (153-02-PLAN, D-04) | 2026-12-24 |
| AR-153-02 | T-153-10 | D-13: both workflows are `workflow_dispatch` only, so only the owner can start a run, and `allowed_actions` stays `all`. | plan-time disposition (153-03-PLAN, D-13) | 2026-12-24 |
| AR-153-03 | T-153-SC | No plan installs a package. | plan-time disposition (153-01/02/03/04-PLAN) | 2026-12-24 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-24 | 14 | 14 | 0 | /gsd-secure-phase (orchestrator, ASVS L1 short-circuit: register authored at plan time, threats_open 0) |
