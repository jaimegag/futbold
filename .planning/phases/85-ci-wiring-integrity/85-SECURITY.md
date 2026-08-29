---
phase: 85
slug: ci-wiring-integrity
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: 2026-08-29
---

# Phase 85 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

**Register origin:** authored at plan time (`register_authored_at_plan_time: true`) — all six
PLAN.md files carry a `<threat_model>` block. This audit verifies those mitigations exist; it does
not scan for new threats.

**Short-circuit applied.** Per `secure-phase.md` Step 3: `threats_open: 0` **and**
`register_authored_at_plan_time: true` **and** `asvs_level == 1` → proceed directly to the file
write without spawning `gsd-security-auditor`. L1 grep-depth is sufficient at this level, and every
mitigation below was verified by direct execution or direct file inspection during the phase run
rather than inferred. This is also the calibrated choice under CLAUDE.md rule 5 ("don't build a
checker for the checker") — an auditor re-deriving verdicts already established by running the code
would add a layer that does not earn itself.

---

## Trust Boundaries

Phase 85 edits bash and markdown inside a repository whose sole writer is the repo owner. It takes
no untrusted external input: no network call, no user-supplied data, no package install, no
deserialisation. Per CLAUDE.md § Testing & Verification calibration rule 4, a full STRIDE
enumeration for a README-count checker would be theatre; the register below is a short list of
realistic failure modes, which is the correct shape at this scale.

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| test harness → ephemeral container | `db-migration.integration.test.sh`'s own throwaway `postgres:16` on host port 55432, which it creates and destroys itself — never a real dev or prod database | Synthetic fixture rows only; no real credential and no real data |
| (all other plans) | No untrusted input crosses any boundary | n/a |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-85-01 | Spoofing (false green) | `verify_own_assertion_count` with no README figure | high | mitigate | `[[ ! "${readme_count}" =~ ^[0-9]+$ ]]` guard → `SELF-COUNT DRIFT` + `SELF_CHECK_FAILED=1` (`_helpers.sh:184-190`) | closed |
| T-85-02 | Spoofing (false green) | `verify_own_assertion_count` with `PASS_COUNT + FAIL_COUNT == 0` | high | mitigate | Explicit zero-observed guard (`_helpers.sh:192-196`) — a run that asserted nothing cannot confirm a count | closed |
| T-85-03 | Denial of service (gate unavailable) | Helper aborting its sourcing suite under `set -euo pipefail` | medium | mitigate | Extractor pipeline absorbed by `|| true`; helper `return 0` on all four branches (`_helpers.sh:182,189,195,204`) | closed |
| T-85-04 | Tampering | Repo owner deleting a call site or the helper | low | accept | Sole-committer deliberate edit — a decision, not a threat (CLAUDE.md calibration rule 1). See Accepted Risks. | closed |
| T-85-05 | Information disclosure | Helper stdout | low | accept | Emits one suite filename and two integers; no secret, path or credential reachable. See Accepted Risks. | closed |
| T-85-06 | Tampering (over-deletion) | 98-line span abutting the `[D-13]` block | high | mitigate | `[D-07(1)]` guards, `[D-07(2)]`, `[D-11]` and `[D-13]` all confirmed present post-deletion; `ci-wiring.test.sh` 40/40 green | closed |
| T-85-07 | Spoofing (false green) | Writing a predicted README figure instead of an observed one | high | mitigate | Figure set from a real run; observed 40 matches the corrected arithmetic (52 − 12), not CONTEXT.md's stale 42 | closed |
| T-85-08 | Repudiation (silent capability loss) | Deleting the loop without replacing the property | medium | mitigate | All 12 suites self-check (verified by grep of every call site + folded exit condition); `test-scripts` runs all 12 | closed |
| T-85-09 | Tampering | Repo owner re-adding a pinned literal later | low | accept | Sole-committer deliberate edit; recorded as a plan prohibition, not guarded. See Accepted Risks. | closed |
| T-85-10 | Spoofing (false green) | Three fallthrough suites with no explicit `exit 0` | high | mitigate | Flag folded into the single `if` gating each PASSED banner; all three confirmed by grep | closed |
| T-85-11 | Tampering (collateral breakage) | `failsafe-binding.test.sh`'s `[self] D-08` self-discipline assertion | medium | mitigate | Added line contains no `grep`/`awk`/`sed` and none of the four guarded path variables; suite re-run green 33/33 | closed |
| T-85-12 | Tampering (wrong shape applied) | Two suites that inline their own `Results:` echo | medium | mitigate | Single-bracket `[ ] \|\| [ ]` form preserved in `ci-classify-backend-failure.test.sh:274` and `failsafe-binding.test.sh:2259`; neither converted onto `print_results` | closed |
| T-85-13 | Repudiation (silent count change) | Any of the nine reporting a different `Results:` line | medium | mitigate | All 12 counts observed unchanged (23/29/40/124/13/4/57/39/6/33/45/48) | closed |
| T-85-14 | Spoofing (false green) | Wedged/absent Docker making the suite SKIP yet appear self-checked | high | mitigate | Call site at line 540, after `print_results` (539); preflight exits at line 73. **Observed live:** Docker-down run printed `SKIPPED`, exited 0, emitted zero `self-count` lines of either kind | closed |
| T-85-15 | Spoofing (false green) | Self-check running with a zero total after a future refactor | medium | mitigate | Covered by T-85-02's zero-observed guard, which is independent of placement | closed |
| T-85-16 | Repudiation (unstated assumption) | Recording a Docker-down green run as proof of the Docker-up leg | high | mitigate | `85-04-SUMMARY.md` names both legs separately; **both independently observed this session** — Docker-up 57/57, Docker-down silent | closed |
| T-85-17 | Tampering | Pointing the suite at a real database via env override | low | accept | Suite creates/tears down its own container on a distinct port; a real-DB run requires a deliberate sole-committer override. See Accepted Risks. | closed |
| T-85-18 | Tampering (residue) | Probe file surviving into a commit as a permanently unwired suite | high | mitigate | `git status --porcelain scripts/__tests__/` shows no `??` entry; no probe file on disk | closed |
| T-85-19 | Tampering (residue) | Mutation-2 exec bit left off | high | mitigate | All 12 `*.test.sh` confirmed mode 755; git tracks the exec bit so a lingering change cannot hide | closed |
| T-85-20 | Spoofing (false confidence) | Reading a green run as proof the guards have teeth | high | mitigate | Both mutations recorded with verbatim FAIL labels in `85-05-SUMMARY.md`; **independently reproduced by the verifier** in this session | closed |
| T-85-21 | Tampering | `chmod`ing `_helpers.sh` while testing the exec-bit property | medium | mitigate | `test ! -x scripts/__tests__/_helpers.sh` passes — mode 644, separately asserted by `[D-07(3)]` | closed |
| T-85-22 | Tampering (collateral loss) | Whole-file ROADMAP write destroying other phase entries | high | mitigate | Phase headings byte-identical to phase start `bf19e94` (84/85/86/87); diff is two scoped hunks — the Phase 85 block and its progress-table row | closed |
| T-85-23 | Repudiation (link rot) | Todo moves + ROADMAP edit breaking a live repo-relative citation | high | mitigate | `doc-links.test.sh` run after both edits — 6/6 green, `=== DOC-LINKS PASSED ===` | closed |
| T-85-24 | Spoofing (false green) | Declaring completion over a failed D-09 gate | medium | mitigate | Gates run as real commands with recorded numbers: `ci-wiring.test.sh` 355 (< 453), directory 5,997 (≤ 6,019) | closed |
| T-85-25 | Repudiation (scope creep) | An unbounded second adversarial round | medium | mitigate | No `*-REVIEW-GAPS*.md` or corpus artifact exists; the one review finding (WR-01) was fixed inline, not escalated to a round | closed |
| T-85-26 | Spoofing (false green) | Reading a Docker-down SKIPPED run as proof the Docker-up leg passed | high | mitigate | Sweep states the twelfth suite's leg separately from the other eleven; both legs observed independently | closed |
| T-85-SC | Tampering (supply chain) | npm/pip/cargo installs | n/a | n/a | No dependency added. Confirmed: no `package*.json`, lockfile, `pom.xml`, `requirements.txt`, `Cargo.*` or `go.mod` appears in the phase diff. No Package Legitimacy Audit required. | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above `workflow.security_block_on` (high) count toward threats_open*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-85-01 | T-85-04 | Deleting a call site or the shared helper requires a deliberate edit by the repo's sole committer. Per CLAUDE.md calibration rule 1, guarding against sabotage by the repo owner is out of this project's threat model — that is a decision, not a threat. | Plan-time disposition (85-01) | 2026-08-29 |
| AR-85-02 | T-85-05 | `verify_own_assertion_count` writes one suite filename and two integers to stdout. No path, credential or secret is reachable from its output. | Plan-time disposition (85-01) | 2026-08-29 |
| AR-85-03 | T-85-09 | Re-introducing a hand-pinned assertion-count literal is recorded as an explicit plan prohibition rather than enforced by a new check. Adding a guard here would be a checker for the checker (CLAUDE.md calibration rule 5) and would grow a directory already past its proportionality ceiling (rule 3). | Plan-time disposition (85-02) | 2026-08-29 |
| AR-85-04 | T-85-17 | `db-migration.integration.test.sh` creates and destroys its own `postgres:16` container on port 55432. Pointing it at a real database requires a deliberate `SPRING_DATASOURCE_URL`-style override by the sole committer. | Plan-time disposition (85-04) | 2026-08-29 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-08-29 | 27 (26 + T-85-SC) | 27 | 0 | /gsd-secure-phase orchestrator (short-circuit, ASVS L1) |

**Evidence basis.** No mitigation below was accepted on a SUMMARY.md claim alone. Every one was
confirmed by direct file inspection or by executing the code in this session: all 12 suites run
green with `self-count OK`; `db-migration.integration.test.sh` exercised on **both** Docker legs
(up: 57/57 with `self-count OK`; down: `SKIPPED`, exit 0, zero self-count output); both D-07
adversarial mutations reproduced and reverted; ROADMAP phase headings diffed against phase start.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-08-29
