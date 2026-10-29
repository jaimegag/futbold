---
phase: 132-pre-deploy-scan-gate-close-step
verified: 2026-10-29T20:50:30Z
status: human_needed
score: 26/30 must-haves verified
covered_files:
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml
  - .planning/phases/132-pre-deploy-scan-gate-close-step/132-01-PLAN.md
  - .planning/phases/132-pre-deploy-scan-gate-close-step/132-01-SUMMARY.md
  - .planning/phases/132-pre-deploy-scan-gate-close-step/132-02-PLAN.md
  - .planning/phases/132-pre-deploy-scan-gate-close-step/132-02-SUMMARY.md
  - .planning/phases/132-pre-deploy-scan-gate-close-step/132-03-PLAN.md
  - .planning/phases/132-pre-deploy-scan-gate-close-step/132-03-SUMMARY.md
  - .planning/phases/132-pre-deploy-scan-gate-close-step/132-REVIEW-FIX.md
  - .planning/phases/132-pre-deploy-scan-gate-close-step/132-REVIEW.md
  - .trivyignore.yaml
  - CLAUDE.md
  - README.md
  - docs/RAILWAY-SETUP.md
  - scripts/__tests__/failsafe-binding.test.sh
  - scripts/security-scan.sh
covered_digest: "v3:sha256:7f2e0b7c070c298fe1e39a13d364908a27ac1822dbc96dbb2b00dfea0f653a6d"
covered_files_note: ".planning/MILESTONES.md (edited by 132-02) is deliberately not listed: it is a milestone-wide planning-root doc that the v6.1 close edits (CLAUDE.md, Verification fingerprints). Its content is checked in the report body."
behavior_unverified: 0
insufficient_spec: 4
overrides_applied: 0
human_verification:
  - test: "Accept, or reject, that four planner-tagged backstop edges rest on trivy's flag semantics plus code reading, with no live sample: (a) a fixable LOW/MEDIUM finding never reds the gate, (b) a fixable HIGH reds it exactly as a fixable CRITICAL does, (c) a HIGH/CRITICAL with no fix never reds it, (d) a scanner error on any target beats a FOUND on another (COULD NOT RUN wins), including the WR-01 remap where a trivy crash (exit 1 or 2) now reads as a scanner error and only exit 10 reads as FOUND"
    expected: "Operator accepts these as covered by `--severity HIGH,CRITICAL`, `--ignore-unfixed`, the `case \"${rc}\"` arms at scripts/security-scan.sh:190-204 and the verdict block at :218-231, or asks for a one-time live sample"
    why_human: "Backstop-tier truths need observed behavior, and none exists: the 2026-10-29 DB has 0 fixable LOW/MEDIUM in either dependency target, no live fixable HIGH, 0 unfixed HIGH/CRITICAL, and no scan-time trivy error was ever provoked (only the DB-download COULD NOT RUN path was run live)"
  - test: "Confirm the ten judgment-tier prohibitions (132-01: 4, 132-02: 3, 132-03: 3) against the non-authoritative verdicts in the Prohibitions table of this report"
    expected: "All ten hold; the verifier found no violation of any of them"
    why_human: "Judgment-tier prohibitions are never silently passed; the verifier's verdict on each is evidence-backed but non-authoritative"
---

# Phase 132: Pre-Deploy Scan Gate & Close Step Verification Report

**Phase Goal:** A Cloud Run deploy cannot start while the tree carries a fixable finding at the threshold, and every future milestone close records where the security posture stands. The gate starts green because the upgrades landed first.
**Verified:** 2026-10-29T20:50:30Z
**Status:** human_needed
**Re-verification:** No. This is the first verification.

All four roadmap success criteria are verified against the code and against two real-runner runs. Status is `human_needed` only because two kinds of item need a human: four backstop-tier edge truths that have no live sample on the current DB, and the ten judgment-tier prohibitions. No gap was found and nothing blocks.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | **SC1:** A trivy job in `ci-cloudrun.yml` runs on every deploy run and scans backend deps, frontend deps and both runtime images. `deploy` needs it, so a red scan means no deploy | ✓ VERIFIED | `yq '.jobs.deploy.needs'` = `[test-backend, test-frontend, test-scripts, security-scan]`; `deploy` has no `if:` (`has("if")` = false); `on:` is `workflow_dispatch` only, so every deploy run includes the job. The job runs `bash scripts/security-scan.sh`, which scans `backend/pom.xml`, `frontend/package-lock.json --include-dev-deps`, and the images `futbold-scan-backend:scan` and `futbold-scan-frontend:scan` (security-scan.sh:207-210). In run 40950956351, deploy started at 20:42:37Z, after security-scan completed at 20:42:35Z |
| 2 | **SC2:** The threshold bites once: red against a target with a finding at the threshold, green on the current tree, with the evidence in the SUMMARY | ✓ VERIFIED | `local/132/132-01-redcheck-found.log` (pre-fix) and `local/132/found.log` (post-WR-01 fix): pom FOUND, backend image FOUND, `SECURITY SCAN: FOUND`, `exit=1`. `132-01-redcheck-green.log` and `pass.log`: four clean lines, PASSED, `exit=0`. Quoted in 132-01-SUMMARY.md |
| 3 | **SC3:** After a push and a dispatch on a real runner, the scan job is green and deploy proceeds. failsafe-binding and ci-wiring still pass. Railway parity is decided and written down | ✓ VERIFIED | `gh run view`: 40947481551 (6f66c5f5) and 40950956351 (b797a5ea = origin/main) both report `Cloud Run CI/CD\|workflow_dispatch\|success\|deploy=success,security-scan=success,test-backend=success,test-frontend=success,test-scripts=success`. No Railway run exists for either sha. Local re-runs: failsafe-binding `31 passed, 0 failed`, ci-wiring `41 passed, 0 failed`. ci-railway.yml carries a byte-identical job (yq JSON diff empty) and the same needs; its header comment names the scan |
| 4 | **SC4:** CLAUDE.md's close procedure has a scan step with the command, the pass condition and the record location. MILESTONES.md states the posture line, with v6.1 the first entry to carry one | ✓ VERIFIED | CLAUDE.md:247 item `0.` sits directly above step `1.` and names `bash scripts/security-scan.sh --posture`, PASSED/exit 0, FOUND blocks, COULD NOT RUN is never a pass, the ignore-entry re-review, and the record in `.planning/MILESTONES.md`. MILESTONES.md:3 has the blockquote rule between `# Milestones` and `## v6.0`, with D-12's example verbatim. No v6.1 entry was written |
| 5 | Goal clause: the gate starts green because the upgrades landed first | ✓ VERIFIED | The first real-runner run (40947481551) was security-scan=success, with no FOUND |
| 6 | D-08: exactly one banner (PASSED/FOUND/COULD NOT RUN, exit 0/1/2), and a scanner, DB, Maven or build failure never ends PASSED | ✓ VERIFIED | Run by the verifier on the current tree: `--bogus` gives one COULD NOT RUN banner and exit 2. `TRIVY_DB_REPOSITORY=localhost:1/none/trivy-db:2` gives exactly one `SECURITY SCAN:` line ("the vulnerability DB download failed") and exit 2. Maven, docker and build failures use explicit `if ! …; then could_not_run` guards (:144-167). ERR/EXIT/signal traps set `VERDICT` (:55-85). 132-REVIEW reproduced the trap behavior on bash 3.2 |
| 7 | D-08: a fresh DB on every run, with no stale fallback | ✓ VERIFIED | `CACHE="${WORK}/cache"` under `mktemp -d`; every trivy call passes `--cache-dir "${CACHE}"`; the bogus-repo run failed rather than reusing a cache |
| 8 | D-07: pinned trivy 0.76.1 tarball, sha256 checked before extraction, Linux x86_64 and macOS arm64, pin in the script only, no trivy Action | ✓ VERIFIED | security-scan.sh:47-49 readonly pin. The digest compare at :126 precedes `tar` at :129. No PATH trivy is used. `grep aquasecurity/trivy-action\|setup-trivy .github/` finds nothing |
| 9 | D-02/D-03: `.trivyignore.yaml` holds exactly three entries, each CVE plus version-pinned purl plus statement, with no paths and no expiry | ✓ VERIFIED | File read: CVE-2026-47884 and CVE-2026-47890 on `pkg:maven/org.springframework/spring-webmvc@6.2.19`, and CVE-2023-54404 on `pkg:npm/zod@3.25.76`. Each has a `statement`. No `paths` or `expired_at` |
| 10 | Edge adjacency: one entry per webmvc CVE covers both the pom target and the image-jar target | ✓ VERIFIED | found.log: both targets FOUND when the entries are removed. Real tree: both clean |
| 11 | Edge empty target: a target with no finding prints `-- <label>: clean` and does not red the gate | ✓ VERIFIED | The frontend image and lockfile are `clean` in every log, including the FOUND run |
| 12 | Edge: an ignore entry matching nothing is reported by `--posture` | ✓ VERIFIED | pass.log: `ignore entry CVE-2023-54404: matched nothing on this database`. The other two report `matched a live finding` |
| 13 | Edge precision: no numeric threshold to round | ✓ VERIFIED | Resolved as not applicable: severity is a label set and the verdict is an integer exit code |
| 14 | D-12: `--posture` prints the posture line only after a PASSED gate | ✓ VERIFIED | pass.log: `**Security posture:** trivy 0.76.1, DB 2026-10-29 — 0 fixable HIGH/CRITICAL; 3 accepted not-affected (.trivyignore.yaml); 0 unfixed HIGH/CRITICAL`. The posture block (:234) is reached only after the ERRORED and FOUND exits |
| 15 | D-09: byte-identical job in both workflows; `deploy.needs` exactly the four jobs in both | ✓ VERIFIED | yq JSON diff of `.jobs["security-scan"]` is empty, and both needs lines are identical |
| 16 | The two failsafe-binding corpus records are re-anchored, with no new id | ✓ VERIFIED | failsafe-binding.test.sh:1808 and :1848 carry the new needs text. The suite reports 31/0. There is no `scripts/__tests__/*secur*` suite |
| 17 | SEC-03 ordering: the scan step precedes step 1, steps 1-7 are unchanged, archive-policy is green | ✓ VERIFIED | Line 247 is `0.` and line 248 is `1. **Extend \`ALLOW_ABSENT\``. archive-policy reports `11 passed, 0 failed` |
| 18 | SEC-03 adjacency and empty: the MILESTONES rule is position-independent, zero is written as 0, and pre-v6.1 entries carry no line | ✓ VERIFIED | The blockquote text says "wherever it sits", "A count of zero is written as 0, never left out" and "Entries before v6.1 predate this rule" |
| 19 | D-12: no new top-level `.planning/` entry and no classification row | ✓ VERIFIED | The record lives in MILESTONES.md. archive-policy's closed-enumeration group is green |
| 20 | D-09/SC3 docs: CLAUDE.md, README.md and docs/RAILWAY-SETUP.md name the four-job set and the gate | ✓ VERIFIED | CLAUDE.md:101 has the four-job sentence and CLAUDE.md:210 the gate bullet (WR-02 wording fixed). README.md:157 says "deploy only when all four jobs pass". RAILWAY-SETUP §8 lists five ✓ items, including `test-scripts` and `security-scan` |
| 21 | doc-links is green in a clean checkout of HEAD | ✓ VERIFIED | The verifier ran it in a throwaway worktree of d4bd0a95: `Results: 6 passed, 0 failed`. The worktree was removed |
| 22 | 132-03: the run is selected by the pushed sha, the sha is on origin/main, nothing gated has changed since, and there is no Railway run | ✓ VERIFIED | origin/main = b797a5ea. `git diff --name-only b797a5ea HEAD` lists only 132-03-SUMMARY.md. The Railway run count for both shas is 0 |
| 23 | 132-03: the scan-job log on the runner shows PASSED, four clean lines and fresh DB dates | ✓ VERIFIED | `local/132/132-03-scan-job.run2.log`: four `clean` lines, `UpdatedAt` 2026-10-29 19:18:50 and 01:08:14, and `SECURITY SCAN: PASSED`. The log has no trivy WARN, ERROR or 429 |
| 24 | Edge interrupted run: a red security-scan means deploy does not run | ✓ VERIFIED | `deploy.needs` includes security-scan, and deploy has no `if:`. failsafe-binding pins that `deploy` has no `if:`, so GitHub skips deploy when a needed job fails. Run timing shows deploy starting only after the scan |
| 25 | Backstop: a fixable MEDIUM/LOW never reds the gate | ? insufficient_spec | 132-01 boundary evidence: `FIXABLE_LOW_MEDIUM_POM=0 FIXABLE_LOW_MEDIUM_LOCKFILE=0`, so no live sample exists. The truth rests on `--severity HIGH,CRITICAL` alone. See Human Verification 1 |
| 26 | Backstop: a fixable HIGH reds the gate exactly as CRITICAL does | ? insufficient_spec | CRITICAL was proven live. No live fixable HIGH exists on the 2026-10-29 DB. See Human Verification 1 |
| 27 | Backstop: an unfixed HIGH/CRITICAL never reds the gate, and `--posture` counts it | ? insufficient_spec | The posture count was 0 unfixed, so there was no live sample. The truth rests on `--ignore-unfixed` and the jq count at :238-239. See Human Verification 1 |
| 28 | Backstop: a webmvc@6.2.19-pinned entry does not suppress the CVE on another version | ✓ VERIFIED | Directly observed with the same trivy 0.76.1: 132-RESEARCH.md:233, `[VERIFIED]`, "with `@6.2.18` on 47884 the pom scan still reported CVE-2026-47884 (exit 2)" |
| 29 | Backstop: the verdict is independent of target order, and a scanner error beats FOUND | ? insufficient_spec | Code at :218-231 shows the right precedence. No scan-time trivy error was provoked live, either before or after the WR-01 remap. See Human Verification 1 |
| 30 | Backstop: the pom resolves fully after the Maven warm-up | ✓ VERIFIED | `POM_PACKAGES=180` (local/132/132-01-boundary.txt), against 11 for the fail-open partial scan |

**Score:** 26/30 truths verified (4 insufficient_spec, routed to human; 0 present-but-behavior-unverified)

Rows 25, 26, 27 and 29 are the four unverified rows. The 132-01 SC3 guard-count truth and the 132-03 guards-on-runner truth are folded into rows 3 and 16.

### Prohibitions (judgment tier; the verifier's verdict is non-authoritative)

| Plan | Prohibition | Verdict | Evidence |
|------|-------------|---------|----------|
| 01 | No PASSED/exit 0 after a scanner/DB/Maven/build failure; no retry | holds | Every failure path calls `could_not_run`. The DB-failure path was run live (exit 2). `grep -i retry` finds only the header's "NOT a retry" |
| 01 | No CVE-only, path-only, versionless or expiring ignore entry | holds | All three entries have `id` plus `@<version>` purl plus statement, with no paths and no expiry |
| 01 | No trivy Action, unpinned download or PATH binary | holds | The tarball is pinned and sha-checked; there is no Action and no `command -v trivy` |
| 01 | No new test suite, corpus id or static guard over the scan | holds | No `scripts/__tests__/*secur*` exists. The two existing records were re-anchored in place |
| 02 | Steps 1-7 not renumbered or reworded | holds | The step 1-7 openings match the 132-02 verify patterns, and archive-policy is 11/0 |
| 02 | No citation of the phase's own planning dir in CLAUDE.md, README or docs | holds | `grep -rn 132-pre-deploy CLAUDE.md README.md docs/` returns nothing |
| 02 | No hand-written v6.1 MILESTONES entry or posture line | holds | MILESTONES.md has no v6.1 heading. The only posture string is the example in the rule |
| 03 | No push or dispatch from the headless executor | holds (per SUMMARY) | 132-03-SUMMARY records that the interactive session ran both. This is not independently checkable from the repo |
| 03 | No Railway dispatch; no workflow, threshold or ignore edit to turn a run green | holds | Zero Railway runs exist for either sha. The only post-run-1 script change is the WR-01/IN-02 review fix, which made the gate stricter, not looser |
| 03 | No real GCP identity value in a tracked file, SUMMARY, commit or chat | holds (spot) | Only the scan-job log was fetched, to gitignored `local/132/`. The SUMMARY quotes only scan lines |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/security-scan.sh` | The gate script (pin, fresh DBs, warm-up, builds, 4 scans, verdict, posture) | ✓ VERIFIED | 261 lines, mode 100755 in git, called by both workflows and by CLAUDE.md step 0 |
| `.trivyignore.yaml` | Three scoped entries | ✓ VERIFIED | Passed to every trivy call through `--ignorefile` |
| `.github/workflows/ci-cloudrun.yml` | security-scan job; deploy needs it | ✓ VERIFIED | Run green twice on a real runner |
| `.github/workflows/ci-railway.yml` | Same job and needs | ✓ VERIFIED | Byte-identical job |
| `scripts/__tests__/failsafe-binding.test.sh` | Two re-anchored records | ✓ VERIFIED | 31/0 |
| `CLAUDE.md` | Step 0, four-job sentence, gate bullet | ✓ VERIFIED | Lines 101, 210, 247 |
| `.planning/MILESTONES.md` | Posture-line rule | ✓ VERIFIED | Line 3 |
| `README.md` | Deploy-gate sentence | ✓ VERIFIED | Line 157 |
| `docs/RAILWAY-SETUP.md` | §8 lists four gate jobs | ✓ VERIFIED | Five ✓ items |
| `132-03-SUMMARY.md` | pushed_sha line, run evidence | ✓ VERIFIED | `pushed_sha: b797a5ea…`, which matches origin/main |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| ci-cloudrun.yml | scripts/security-scan.sh | `run: bash scripts/security-scan.sh`; `deploy.needs` | WIRED | Proven on the runner: deploy started 2 s after the scan ended |
| scripts/security-scan.sh | .trivyignore.yaml | `--ignorefile "${IGNOREFILE}"` in `COMMON` and in the posture pass | WIRED | Removing entries reds the gate (found.log) |
| failsafe-binding.test.sh | ci-cloudrun.yml | corpus `replace-in-line` on the needs line | WIRED | 31/0. Stale anchors would give 29/2 |
| CLAUDE.md | scripts/security-scan.sh | step 0 command | WIRED | doc-links resolves it in a clean checkout |
| CLAUDE.md | .planning/MILESTONES.md | step 0 names the record location | WIRED | The MILESTONES rule cites step 0 back |
| local/132/pushed_sha.txt | 132-03-SUMMARY.md | `pushed_sha:` line | WIRED | b797a5ea in both |

### Data-Flow Trace (Level 4)

| Artifact | Data | Source | Real data | Status |
|----------|------|--------|-----------|--------|
| posture line | DB date, unfixed count, matched ids | `trivy version --format json`, `--show-suppressed --format json` per clean target, jq | Yes: the DB date matches the `UpdatedAt` lines, and matched ids line up with the ignore file | ✓ FLOWING |
| `N_ENTRIES` | accepted count | `sed` over `.trivyignore.yaml` `  - id:` lines | Yes: 3 | ✓ FLOWING |

### Behavioral Spot-Checks (run by the verifier)

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Unknown argument ends COULD NOT RUN | `bash scripts/security-scan.sh --bogus` | One banner, exit 2 | ✓ PASS |
| A DB-download failure ends COULD NOT RUN with no stale fallback (post-WR-01 tree) | `TRIVY_DB_REPOSITORY=localhost:1/none/trivy-db:2 bash scripts/security-scan.sh` | `COULD NOT RUN - the vulnerability DB download failed`, exactly 1 banner, exit 2, 6 s | ✓ PASS |
| Guard suites | failsafe-binding, ci-wiring, archive-policy | 31/0, 41/0, 11/0 | ✓ PASS |
| doc-links in a clean worktree | throwaway `git worktree add --detach … HEAD` | 6/0 | ✓ PASS |
| Real-runner conclusions | `gh run view 40947481551 / 40950956351 --json …` | All five jobs success on both | ✓ PASS |
| Full gate PASSED / `--posture` | `bash scripts/security-scan.sh --posture` | Not re-run (about 3 min, optional). Run 2 on the runner covers the identical tree, and pass.log covers the post-fix posture output | ? SKIP (evidence elsewhere) |

### Probe Execution

Step 7c: not applicable. The phase declares no `scripts/*/tests/probe-*.sh`. Its one-time red-check is SUMMARY evidence by design (SC2, calibration rule 5), and the verifier re-ran its COULD NOT RUN leg itself.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| SEC-02 | 132-01, 132-02, 132-03 | trivy job in ci-cloudrun.yml on every deploy run, deploy needs it, threshold settled, Railway parity decided | ✓ SATISFIED | Truths 1-3, 5-16, 20-24 |
| SEC-03 | 132-02 | Close procedure scan step; each MILESTONES entry records security posture | ✓ SATISFIED | Truths 4, 17-19 |

No orphaned requirements: REQUIREMENTS.md maps only SEC-02 and SEC-03 to Phase 132, and both are claimed by plans.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (all phase-modified files) | — | TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER | none found | — |
| `scripts/deploy-cloudrun.sh` | — | A documented local Cloud Run deploy path (README:177, CLOUD-RUN-SETUP.md:250, :550) that does not run the scan | ℹ️ Info (scope note) | The roadmap contract (SC1, SEC-02) scopes the gate to `ci-cloudrun.yml`, and CONTEXT never put the local script in scope. Running it is a deliberate operator act (calibration rule 1). The goal sentence "a Cloud Run deploy cannot start" holds for the CI path only. If the operator wants the local path gated too, that is new scope (a one-line `bash scripts/security-scan.sh \|\| exit` at its top), not a defect in this phase |
| `132-VALIDATION.md` | frontmatter | `status: draft`, `nyquist_compliant: false` | ℹ️ Info | Normal before `/gsd-validate-phase`, and it does not affect the goal |

All four 132-REVIEW findings (WR-01, WR-02, IN-01, IN-02) were checked as fixed in the code. `--exit-code 10` and the `10)` arm are at :175/:202. CLAUDE.md:210 has the corrected "ends with one `SECURITY SCAN:` banner line (on the two red paths followed by one line of advice)". Step 0 lists `mvn`, `jq`, `curl` and the hosts. The `sed -E` id extraction is at :244. Run 2 (b797a5ea) covers the fixed script on a real runner.

### Human Verification Required

#### 1. Backstop edges with no live sample

**Test:** Decide whether four edge behaviors may rest on trivy flag semantics and code reading:
- (a) A fixable LOW/MEDIUM finding never reds the gate.
- (b) A fixable HIGH reds the gate like a fixable CRITICAL.
- (c) An unfixed HIGH/CRITICAL never reds the gate, and `--posture` counts it.
- (d) A scan-time trivy error (exit 1, or a crash's exit 2 after WR-01) reads COULD NOT RUN and beats a FOUND on another target.

**Expected:** Accepted as covered by `--severity HIGH,CRITICAL`, `--ignore-unfixed`, the `case` arms at security-scan.sh:190-204 and the verdict precedence at :218-231. Otherwise, request a one-time live sample.
**Why human:** These are planner-tagged backstop truths, and the 2026-10-29 DB offers no live sample for any of them. Only the DB-download COULD NOT RUN path and the CRITICAL FOUND path were exercised.

#### 2. Judgment-tier prohibitions

**Test:** Review the ten prohibitions in the Prohibitions table above.
**Expected:** All hold, as the verifier found.
**Why human:** Judgment-tier prohibitions need human resolution. The verifier's verdict is evidence-backed but non-authoritative.

### Gaps Summary

None. The gate exists, is substantive and wired, and ran green twice on a real runner, with deploy ordered after it. The threshold bit live (FOUND, exit 1) with the webmvc entries removed. A database failure reads COULD NOT RUN on the post-fix tree. The milestone-close step and the MILESTONES.md posture rule are in place, and every guard suite is green. The remaining items are human acceptance of four backstop edges and of the judgment-tier prohibitions. There is also one scope note: the local `scripts/deploy-cloudrun.sh` path is not gated, which is consistent with SEC-02's `ci-cloudrun.yml` scope.

---

_Verified: 2026-10-29T20:50:30Z_
_Verifier: Claude (gsd-verifier)_
