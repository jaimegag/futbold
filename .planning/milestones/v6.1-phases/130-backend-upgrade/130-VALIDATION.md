---
phase: "130"
slug: "backend-upgrade"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-27"
---

# Phase 130 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

Reconstructed after execution (State B: no VALIDATION.md was seeded at plan time). Phase 130 is a
dependency-upgrade phase, so it adds no application behaviour. Its requirements are proven by the
existing backend suites running on the upgraded classpath (DEP-01), and by a point-in-time rescan
record checked against committed trivy JSON (DEP-02). No new test files were generated. Per CLAUDE.md
calibration rules 1 and 5, a durable test asserting "the rescan is clean" was deliberately not
built: trivy's DB changes daily, so such a test would go red on healthy builds as new CVEs are
published. The scan is the instrument and `130-RESCAN.md` is its record.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | JUnit 5 via Maven Surefire (unit) + Failsafe/Testcontainers (IT); bash suites under `scripts/__tests__/`; trivy 0.x for the rescan |
| **Config file** | `backend/pom.xml` (Failsafe binding, `failIfNoTests=true`) |
| **Quick run command** | `cd backend && mvn -B test` |
| **Full suite command** | `cd backend && mvn -B clean verify && bash scripts/__tests__/failsafe-binding.test.sh` |
| **Estimated runtime** | ~60 s quick; ~4 min full (Docker required) |

---

## Sampling Rate

- **After every task commit:** Run `cd backend && mvn -B test`
- **After every plan wave:** Run `mvn -B clean verify` + `failsafe-binding.test.sh`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** ~240 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 130-01-01 | 01 | 1 | DEP-01 | T-130-01 / T-130-02 | Ten ITs run, none skipped, after the parent bump | integration | `cd backend && mvn -B clean verify` (ten `TEST-*IT.xml`, 0 err/fail/skip) | ✅ | ✅ green |
| 130-01-02 | 01 | 1 | DEP-01 | T-130-14 | Workflow run bodies unchanged outside comments | guard | `bash scripts/__tests__/failsafe-binding.test.sh` (31 passed) | ✅ | ✅ green |
| 130-01-03 | 01 | 1 | DEP-02 | T-130-08 | One trivy DB snapshot for every scan | record-check | `jq -e '.VulnerabilityDB.UpdatedAt' local/130/trivy-db.json` (plan verify block) | ✅ | ✅ green |
| 130-02-01 | 02 | 2 | DEP-01 | T-130-03 | S3Client builds with R2 configured, netty excluded | smoke | packaged-jar boot with five dummy `R2_*` vars (plan verify block; re-run post-WR-01: V18, Started, http=401) | ✅ | ✅ green |
| 130-02-02 | 02 | 2 | DEP-01, DEP-02 | T-130-04 / T-130-05 | BOM overrides clear the CVEs; full gate green | integration | `cd backend && mvn -B clean verify` + `trivy fs` pre-record scan (plan verify block) | ✅ | ✅ green |
| 130-03-01 | 03 | 3 | DEP-02 | T-130-06 | No fixable HIGH/CRITICAL dispositioned away; D-01 reachability grep empty | record-check | `grep -rnE 'XsltView\|SseEmitter\|FragmentsRendering\|ServerSentEvent' backend/src` empty + RECORD-CHECK backend-deps (plan verify block) | ✅ | ✅ green |
| 130-03-02 | 03 | 3 | DEP-02 | T-130-07 | Rescan image never pushed | record-check | RECORD-CHECK backend-image + RepoDigests local-only (plan verify block) | ✅ | ✅ green |
| 130-03-03 | 03 | 3 | DEP-02 | T-130-06 | D-02 decision for the brotli-libs HIGH | manual | — (blocking-human checkpoint; user chose the apk fix) | n/a | ✅ green |
| 130-04-01 | 04 | 4 | DEP-01 | T-130-11 | Verified run is the pushed tree | provenance | `merge-base --is-ancestor $(cat local/130/pushed_sha.txt) origin/main` (plan verify block) | ✅ | ✅ green |
| 130-04-02 | 04 | 4 | DEP-01 | T-130-09 / T-130-10 / T-130-12 | Revision boots on 3.5.16 at V18; no identity value leaves `local/130/`; no Railway run | CI + log | run 40271157275 four-success line; `STARTUP_V18_OK`; `bash local/129-value-gate.sh` exit 0 | ✅ | ✅ green |
| 130-04-03 | 04 | 4 | DEP-01 | T-130-03 / T-130-13 | Live manager flows and R2 upload work on prod | manual | — (operator-approved 2026-10-27) | n/a | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Re-run for this audit (2026-10-27, current tree): `mvn -B test` gives 201 unit tests and 0 failures.
`failsafe-binding.test.sh` gives FAILSAFE-BINDING PASSED (31). `backend/`, `.github/` and `scripts/`
are unchanged since `5ba11a9b`, whose `mvn -B clean verify` (`local/130/130-wr01-verify.log`) ran
all ten ITs, 119 IT tests, BUILD SUCCESS. CI's `test-backend` re-runs the full gate on every deploy
dispatch.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Live R2 photo upload on the post-WR-01 tree | DEP-01 | Needs the production R2 bucket and a deployed revision; the `apache5-client` exclusion (`5ba11a9b`) shipped after the 130-04 deploy | After the next Cloud Run deploy, re-upload one existing player's photo on the roster edit dialog; confirm it saves and renders after reload |
| D-02 disposition of a finding fixable only in an excluded major | DEP-02 | Reachability judgement and scope decision belong to the user | Re-run on any future rescan per `130-RESCAN.md` triage rules |
| Rescan freshness | DEP-02 | trivy DB changes daily; a durable assertion would go red on healthy builds | Re-scan under one DB snapshot at the next dependency phase and diff against `130-RESCAN.md` |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies (the two checkpoint tasks are manual by design)
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing)
- [x] No watch-mode flags
- [x] Feedback latency < 240s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-10-27

## Validation Audit

| Field | Value |
|-------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
