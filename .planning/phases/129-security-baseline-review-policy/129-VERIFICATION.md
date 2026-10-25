---
phase: 129-security-baseline-review-policy
verified: 2026-10-25T03:19:01Z
status: gaps_found
score: 4/5 must-haves verified
covered_files:
  - .planning/phases/129-security-baseline-review-policy/129-01-PLAN.md
  - .planning/phases/129-security-baseline-review-policy/129-01-SUMMARY.md
  - .planning/phases/129-security-baseline-review-policy/129-02-PLAN.md
  - .planning/phases/129-security-baseline-review-policy/129-02-SUMMARY.md
  - .planning/phases/129-security-baseline-review-policy/129-03-PLAN.md
  - .planning/phases/129-security-baseline-review-policy/129-03-SUMMARY.md
  - .planning/phases/129-security-baseline-review-policy/129-04-PLAN.md
  - .planning/phases/129-security-baseline-review-policy/129-04-SUMMARY.md
  - .planning/phases/129-security-baseline-review-policy/129-CONTEXT.md
  - .planning/phases/129-security-baseline-review-policy/129-REVIEW-DISPOSITION.md
  - .planning/phases/129-security-baseline-review-policy/129-REVIEW.md
  - .planning/phases/129-security-baseline-review-policy/129-SCAN-BASELINE.md
  - .planning/phases/129-security-baseline-review-policy/129-SEED-001-ASSESSMENT.md
  - .planning/phases/129-security-baseline-review-policy/129-trivy-backend-deps.json
  - .planning/phases/129-security-baseline-review-policy/129-trivy-backend-image.json
  - .planning/phases/129-security-baseline-review-policy/129-trivy-frontend-image.json
  - .planning/phases/129-security-baseline-review-policy/129-trivy-frontend-lockfile.json
  - .planning/seeds/SEED-001-gcp-identity-history-scrub.md
  - CLAUDE.md
covered_digest: "v3:sha256:7cefdecc35a4148e0b156ec6de9dd66806ea33acbe73bc86ad83de22ceaf3602"
behavior_unverified: 0
overrides_applied: 0
gaps:
  - truth: "ROADMAP SC5 (DOC-32): CLAUDE.md calibration rule 2 reads in two parts. The one-round limit still bounds new guards and hardening, and found defects (WR/IN review findings, UAT issues) are fixed in the current plan by default, with carrying one requiring a written reason. The cheap-prose-fix exemption and the named-residuals wording do not contradict it."
    status: partial
    reason: >-
      The two parts exist and the prose-fix and NAMED RESIDUALS wording agree with (b), but the first clause of SC5
      ("the one-round limit still bounds new guards and hardening") does not reliably hold as written. Clause (b)
      defines a found defect as "a WR/IN code-review finding" and exempts it from (a) "whatever round it surfaces in".
      In this repo, hardening proposals reach the operator as WR/IN/CR code-review findings against a guard (checked:
      84-REVIEW.md WR-03, 84-REVIEW-GAPS.md WR-01/WR-04/IN-02, 84-REVIEW-GAPS2.md WR-01..WR-04 are all
      "guard misses another spelling" findings). The pre-phase sentence that bounded them ("A finding that needs code,
      a test or a guard still falls under the one-round limit") was removed and nothing replaced it, so no text says
      which clause a guard-miss finding falls under. Rule 1 still screens the sabotage-only cases, but accidental-path
      spelling misses, which the old text bounded, are now unbounded. That is the plan-01 prohibition "MUST NOT loosen
      the guard side of rule 2", and its only enforcement was a phrase-presence check (RULE2-OK). The code review's
      CR-01 is upheld on the evidence. Separately, the policy is meant to govern this phase's own review (129-CONTEXT.md,
      DOC-32 lands first "so it governs this phase's own review"). All 8 findings in 129-REVIEW-DISPOSITION.md are still
      `open`, and every in-repo one is a wording edit to CLAUDE.md, the cheap-prose case the new rule says is fixed in any round.
    artifacts:
      - path: "CLAUDE.md"
        issue: "Rule 2(b), lines 39-46: the trigger list takes in every WR/IN finding, guard-miss findings included, and no sentence routes 'guard misses another spelling/route/shape' findings to (a) or to rule 1 first"
      - path: ".planning/phases/129-security-baseline-review-policy/129-REVIEW-DISPOSITION.md"
        issue: "CR-01, WR-01..WR-04, IN-01..IN-03 all `open`: none fixed, none carried with a written reason, as rule 2(b) requires"
    missing:
      - "One or two sentences in rule 2(b) that state the dividing line: a finding that an existing guard, test script or CI check misses another spelling, route or shape is hardening under (a), checked against rule 1 first; a guard that is wrong on its own documented accidental-path input is a defect under (b) (CR-01's proposed wording, or equivalent)"
      - "Fix or disposition-with-reason for WR-02 (trigger list: add CR/BL, verification, security audit, milestone audit), WR-03 (route for defects found after the phase closes), WR-04 (REVIEW-FIX/SECURITY as valid carry records), IN-01 (lead-in names 2(b) as the one mandate), IN-02 (antecedent of 'it'), IN-03 (bold title states the rule). All are cheap prose fixes under rule 2's own exemption"
      - "WR-01 (outside the repo): update the 'Amended' paragraph, description and MEMORY.md index line of feedback-test-guard-calibration.md, which still says the one-round limit bounds anything that needs code or a test, or carry it with a written reason"
      - "Re-record 129-REVIEW-DISPOSITION.md so each finding reads fixed, or skipped/deferred with its reason"
behavior_unverified_items: []
---

# Phase 129: Security Baseline & Review Policy Verification Report

**Phase Goal:** The app's exposure is measured before anything is changed. What trivy finds in the backend and frontend dependencies and in both runtime images, and where real GCP identity values sit in HEAD and in history, are recorded and triaged into a worklist and a decision. The review policy that governs the rest of v6.1, found defects are fixed by default, is in place before the next phase's review findings arrive.
**Verified:** 2026-10-25T03:19:01Z
**Status:** gaps_found
**Re-verification:** No. This is the initial verification.

## Goal Achievement

The measurement half of the goal (SEC-01, SEC-04) is achieved. I checked it independently against the committed trivy JSON, the local Docker store and git, not against the SUMMARY claims. The policy half (DOC-32) is only partly achieved. The rule-2 text has its two parts, but it does not keep its own first clause (guard and hardening rounds stay bounded). The phase's own review findings against that text are also still open, although the text says they must be fixed.

### Observable Truths (ROADMAP success criteria)

| # | Truth | Status | Evidence |
|---|---|---|---|
| 1 | The scan record covers all four targets (backend Maven deps, frontend lockfile, both runtime images as the Dockerfiles build them), names tool version and scan date, and gives severity, package, installed and fixed-in version per finding (SEC-01) | VERIFIED | `129-SCAN-BASELINE.md` header: trivy 0.76.1, vuln DB and Java DB timestamps, scan date 2026-10-24, scanners vuln only. The four `## Target:` sections are in the D-06 order. Every JSON reports `Trivy.Version` 0.76.1, with ArtifactName `backend/pom.xml`, `frontend/package-lock.json`, `futbold-backend:baseline` and `futbold-frontend:baseline`. I recomputed everything with an independent script: 125/163/126/1 unique (ID, pkg, version) findings, equal to each Findings line. Every row's severity and fixed-in cell match the JSON, and no JSON finding is missing from its section. In the local Docker store, both base image IDs equal the recorded digests, and each runtime base's RootFS layers are a prefix of the built image's (5 of 7 and 8 of 10) |
| 2 | Every finding has a disposition (fix naming DEP-01/02/03, or not-affected with a reason) and Phases 130/131 start from a worklist; nothing untriaged (SEC-01) | VERIFIED | Independent check: 0 invalid dispositions, 0 empty reasons, and Fixed in reads `none` exactly where the disposition is no-fix-upstream (there are none in this baseline). CRITICAL+HIGH rows equal the JSON's CRITICAL+HIGH findings, one ID per row: 59, 64, 60 and 1. Severity, package, version and ID ordering has 0 inversions. Every `fix (DEP-0N)` package appears in its `### DEP-0N` worklist table: DEP-01 has 17 rows, DEP-02 1, DEP-03 3. I spot-checked the reachability sketches. No `S3AsyncClient` or `io.netty` appears under `backend/src`, and StorageConfig builds a sync `S3Client` on `UrlConnectionHttpClient`. The lockfile marks hono, undici and vite `dev: true` and react-router and zod as runtime, which matches how they are triaged |
| 3 | Every SEED-001 GCP identity value is inventoried in HEAD and in history, per value and per path, with commands that reproduce the counts (SEC-04) | VERIFIED | I re-ran the doc's own re-run block against the untracked `local/seed-001-values.txt` and printed labels and counts only. All 13 labels' HEAD-file and history-commit counts match the Inventory table exactly, and the counts at HEAD equal those at the measured commit. Each label's HEAD path list equals the `git grep -lF` output at the measured commit and is C-locale sorted (13/13). All five SEED-001 classes have rows, the 2026-08-22 baseline (97 and 23) sits beside the new figures (104 and 27), and the overlap note and the Discovery table are present |
| 4 | Scrub options compared on cost and reversibility, ending in a written go/no-go; no history rewritten (SEC-04) | VERIFIED | The Options table covers four single options and three combinations, scored on effect, operator hours, breakage and reversibility. The doc has exactly one `**Decision:** NO-GO — ...` line plus 7 preconditions. My no-rewrite check found 0 pre-phase revs missing from `git rev-list --all`. `git show-ref --tags` is byte-identical to `local/129-pre-phase/tags.txt`, and pre-phase HEAD `29b83c80` is an ancestor of HEAD. The snapshot sha256 values match the ones the doc records |
| 5 | CLAUDE.md rule 2 reads in two parts: the one-round limit still bounds new guards and hardening, found defects are fixed by default with a written reason to carry one, and the prose-fix and named-residuals wording do not contradict it (DOC-32) | FAILED (partial) | Present: (a) and (b) bullets, "fixed in the current plan by default", the written-reason clause, and the prose exemption restated as the simplest case of (b). The diff against `29b83c80` is one hunk, and rules 1, 3, 4 and 5 are unchanged. Not held: "still bounds new guards and hardening". (b)'s definition ("a WR/IN code-review finding ... whatever round it surfaces in: the round limit in (a) does not apply") takes in guard-miss review findings, which is how hardening has arrived here (Phase 84 review files, checked). The removed sentence that bounded "a finding that needs code, a test or a guard" was not replaced by any dividing line. CR-01 is upheld. See Gaps |

**Score:** 4/5 truths verified (0 present, behavior-unverified)

### Plan-level must-haves (merged; they add detail to the SCs above)

| Plan | Truth | Status | Evidence |
|---|---|---|---|
| 01 | Pre-phase snapshot `local/129-pre-phase/{head,revs,tags}.txt` exists and is used by Plan 04 | VERIFIED | Files present and gitignored. head.txt holds `29b83c80...`, revs.txt has 3488 lines, tags.txt 42. The sha256 values match 129-01-SUMMARY and the assessment |
| 01 | Value gate `local/129-value-gate.sh` reads `local/seed-001-values.txt` (13 labels) | VERIFIED | Both files are present and untracked, and `git check-ignore` confirms `local/` is ignored. The gate is run after this report is written (see Probe Execution) |
| 01 | Gate red-checked 0,1,1,2,2 in a throwaway worktree | VERIFIED (SUMMARY evidence only) | Not re-run here: that would mean creating a worktree, which mutates `.git`. My own deterministic value scan below gives an independent result for the property the gate protects |
| 01 | doc-links 0 failed | VERIFIED | `bash scripts/__tests__/doc-links.test.sh`: `Results: 6 passed, 0 failed` (working tree, `git status` clean; the phase dir is not in SCAN_FILES and the seed pointer is a bare filename). `archive-policy.test.sh`: 11 passed, 0 failed |
| 01 | DOC-32 tie-break (backstop): the fix plus its regression test count under (b), and only checks beyond that test fall under (a) | VERIFIED (direct observation of the text) | The sentence is present in CLAUDE.md:42-43. IN-02 notes its antecedent ("beyond it") is ambiguous |
| 02 | D-03: no Secrets/Misconfigurations keys in any Result | VERIFIED | 0 in all four JSON files |
| 02 | D-02: SEC-01 text names the three dispositions, and the Status cell stays an enum | VERIFIED | REQUIREMENTS.md SEC-01 line names fix (with carrier), not-affected with a reason, and no-fix-upstream. The traceability row reads `Complete` |
| 02 | Ordering tie-break (backstop): within a severity, rows sort by package (C locale), then installed version, then ID | VERIFIED (direct observation) | 0 violations across the four sections, sorted on a (severity rank, package, installed, ID) byte-order key |
| 03 | D-07: base digests recorded, images built locally under neutral tags, never pushed | VERIFIED | The base IDs in the local store equal the recorded digests. Each image's RepoDigests has a single entry, `futbold-<svc>@sha256:<image id>`, with no registry host. That is containerd's local bookkeeping, and the record explains it. The plan expected "zero RepoDigests", so read this as the record's documented deviation, not as a push |
| 04 | Labels only: no real value in any added line or phase-dir file | VERIFIED | I scanned `git diff -U0 29b83c80 HEAD` added lines and every file in the phase dir case-insensitively for all 13 values: 0 hits each |
| 04 | Seed pointer: one line added, status dormant | VERIFIED | The diff adds one line under `## Related` with the bare filename and removes nothing, and `status: dormant` is unchanged |
| 04 | Inventory row order (backstop) | VERIFIED (direct observation) | PROJECT_ID, PROJECT_NUMBER, SA_* in alphabetical order, SQL_INSTANCE, SQL_CONNECTION, AR_PATH, then the discovered labels in alphabetical order |

### Prohibitions

| Prohibition | Tier | Disposition | Evidence |
|---|---|---|---|
| MUST NOT commit a real value, the values file or snapshots (01, 02, 03, 04) | test | verified | Value scan: 0 hits. `git ls-files local` lists nothing |
| MUST NOT loosen the guard side of rule 2 (01) | test | **unverified, flagged** | The only enforcement was a phrase-presence check (RULE2-OK). Semantically, the removed bounding sentence plus (b)'s definition loosen the bound for accidental-path guard-miss findings. This is gap 1 |
| MUST NOT edit `feedback-milestone-clean-slate.md` (01) | test | verified | mtime is 2026-10-24 18:45 local, before CONTEXT (19:53) and before execution (22:40) |
| MUST NOT fix any finding; backend/ and frontend/ byte-identical (02, 03) | test | verified | `git diff --stat 29b83c80 HEAD -- backend frontend .github scripts` is empty |
| MUST NOT run the secret/misconfig scanners (02, 03) | test | verified | 0 Secrets/Misconfigurations keys |
| MUST NOT create files under .planning/ outside the phase dir (02) | test | verified | The phase diff touches only the phase dir plus REQUIREMENTS, ROADMAP, STATE and the seed file, all of which are planned edits |
| MUST NOT add a CI scan job or touch .github/ (02, 03) | test | verified | The .github diff is empty |
| MUST NOT push the images or tag them with a registry path (03) | test | verified | See plan-03 row above |
| MUST NOT rewrite history or execute a remedy (04) | test | verified | No-rewrite check: 0 missing, tags identical, ancestor yes |
| MUST NOT measure GitHub-side surfaces (04) | judgment | non-authoritative pass, **unverified-prohibition: human review recommended** | The doc says no `gh` read was made, and the section only lists the surfaces. A verifier cannot see the executor's shell history |
| MUST NOT change SEED-001's status or remove lines (04) | test | verified | See the seed row above |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `CLAUDE.md` | Rule 2 in two parts, containing "fixed in the current plan by default" | PARTIAL | Present and wired (read every session). The content gap is under SC5 |
| `129-SCAN-BASELINE.md` | Header, four target sections, base images, worklist | VERIFIED | 472 lines. The recompute against the JSON passes |
| `129-trivy-{backend-deps,frontend-lockfile,backend-image,frontend-image}.json` | Full trivy JSON per target | VERIFIED | The ArtifactNames are as planned, and `--list-all-pkgs` output is present |
| `.planning/REQUIREMENTS.md` | SEC-01 names `no-fix-upstream` | VERIFIED | Present |
| `129-SEED-001-ASSESSMENT.md` | Labels-only inventory, commands, discovery, options, decision, no-rewrite proof | VERIFIED | 685 lines, with `Measured at commit: 26bf1b0b...`. The re-run reproduces it exactly |
| `.planning/seeds/SEED-001-gcp-identity-history-scrub.md` | One pointer line, still dormant | VERIFIED | Confirmed |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `local/129-value-gate.sh` | `local/seed-001-values.txt` | reads LABEL=value lines | WIRED | The gate runs against it (Probe Execution) |
| `local/129-pre-phase/revs.txt` | `129-SEED-001-ASSESSMENT.md` | no-rewrite proof plus sha256 | WIRED | The sha256 values match, and the proof command reproduces |
| `129-SCAN-BASELINE.md` | `129-trivy-*.json` | Findings line and ID set recomputed | WIRED | Recomputed independently: exact match |
| `129-SCAN-BASELINE.md` | Phases 130/131/132 | `## Worklist` with `### DEP-01/02/03` | WIRED | All fix rows are present under their carrier |
| `backend/Dockerfile` | `129-trivy-backend-image.json` | local build plus trivy image | WIRED | Image ID fc2eb025 equals the recorded ID, and the layer prefix holds |
| `129-SEED-001-ASSESSMENT.md` | `local/seed-001-values.txt` | re-run commands | WIRED | Executed, and the output matches |
| `129-SEED-001-ASSESSMENT.md` | Phase 133 | `**Decision:**` line plus preconditions | WIRED | One decision line and seven preconditions |

### Data-Flow Trace (Level 4)

Not applicable. The phase delivers documents and committed tool output, and nothing in it renders dynamic data. The equivalent check is the record-to-JSON recompute above, and it passed.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| The record matches the JSON across 4 targets | independent python recompute (scratchpad) | 0 errors; counts 125/163/126/1 | PASS |
| Inventory re-run reproduces the doc | the doc's own re-run block | 13/13 labels match (HEAD, history, paths) | PASS |
| No-rewrite invariant | `comm`, `cmp` on show-ref, `merge-base --is-ancestor` | 0 missing; tags identical; ancestor | PASS |
| Images sit on the recorded bases | `docker image inspect` RootFS prefix | PREFIX for both | PASS |
| Doc-links gate | `bash scripts/__tests__/doc-links.test.sh` | 6 passed, 0 failed | PASS |
| Archive policy | `bash scripts/__tests__/archive-policy.test.sh` | 11 passed, 0 failed | PASS |

### Probe Execution

No `scripts/*/tests/probe-*.sh` is declared or implied by this phase. The one phase-specific runnable check is the untracked value gate, `bash local/129-value-gate.sh`, run after this report was written. Its result is in the hand-off report: it must print `VALUE-GATE: clean`.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| SEC-01 | 129-02, 129-03 | Baseline trivy scan of four targets, every finding triaged (fix with carrier, not-affected with reason, no-fix-upstream) | SATISFIED | SC1 and SC2 |
| SEC-04 | 129-01, 129-04 | SEED-001 inventory per value and path in HEAD and history, options, go/no-go, no rewrite | SATISFIED | SC3 and SC4 |
| DOC-32 | 129-01 | Rule 2 split: the round limit still bounds new guards and hardening; found defects fixed by default with a written reason to carry | BLOCKED (partial) | SC5 gap. REQUIREMENTS.md already marks it `[x]` / `Complete`; that is premature until the gap closes |

No orphaned requirements: REQUIREMENTS.md maps exactly SEC-01, SEC-04 and DOC-32 to Phase 129, and all three are claimed by plans.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| CLAUDE.md | 39-46 | (b)'s definition subsumes (a)'s input channel, and no dividing line is given (CR-01) | Blocker | The policy that governs v6.1 contradicts its own guard bound. Phases 130 to 133 will apply it to their reviews |
| 129-REVIEW-DISPOSITION.md | all | 8 findings `open` against a rule that requires fix-or-reason | Blocker (self-application) | The phase installs fix-by-default and leaves its own findings unfixed |

No TBD, FIXME or XXX markers appear in the phase's authored files. The `TODO` and `HACK` text inside the trivy JSON is advisory text from upstream, not debt.

### Human Verification Required (applies once the gap is closed)

1. **DOC-32 wording intent.** Test: read the revised rule 2 against the Phase 84 example (a WR finding saying a guard misses a legal spelling). Expected: the text plainly says whether that finding is bounded by (a) or fixed under (b). Why human: whether the prose says what the operator intends is a judgment call. Plan 01 marked this `human_judgment: true`.
2. **Not-affected reachability sketches.** Test: spot-check a sample of the 43 backend and 95 frontend `not-affected` rows, for example the Tomcat feature-not-configured rows and the React Router RSC and framework-mode rows. Expected: each named feature really is unused at the pre-phase HEAD. Why human: the record check proves completeness and shape, not whether each reachability judgment is correct.
3. **GitHub-side surfaces not measured (judgment-tier prohibition).** Test: confirm no `gh run/issue/pr/release/api` reads were made during Plan 04. Expected: none. Why human: the executor's shell history is not visible to the verifier.

### Gaps Summary

There is one gap, with one root cause. The DOC-32 rewrite of calibration rule 2 deleted the sentence that bounded "a finding that needs code, a test or a guard" and put no dividing line in its place. It then defined every WR/IN code-review finding as a found defect, exempt from the round limit in any round. In this repo, a guard-hardening proposal arrives as exactly such a finding, as the Phase 84 review files show. So the text does not deliver SC5's "the one-round limit still bounds new guards and hardening", and it breaks Plan 01's own prohibition against loosening the guard side. That prohibition was enforced only by a phrase-presence check.

The phase's own code review found this (CR-01), along with seven smaller wording gaps (WR-02 to WR-04, IN-01 to IN-03) and one out-of-repo memory contradiction (WR-01). All eight are still `open`. Every in-repo fix is a small wording edit to CLAUDE.md, which is the cheap-prose case the new rule says to fix whatever round it surfaces in. The phase's stated design is that DOC-32 lands first "so it governs this phase's own review", so leaving them open is itself a failure of the rule in its first application. This is the phase's first gap-closure round, so calibration rule 2 permits it. No later v6.1 phase (130 to 133) covers it, so nothing is deferred.

**If the operator decides the broad reading of (b) is intended** (accidental-path guard misses are defects, and rule 1 alone screens sabotage-only bypasses), SC5 can be accepted by override. The open findings still need fixing or a recorded reason under rule 2(b):

```yaml
overrides:
  - must_have: "CLAUDE.md's calibration rule 2 reads in two parts. The one-round limit still bounds new guards and hardening"
    reason: "Intended: a review finding that an existing guard mis-handles an accidental-path input is a defect under (b); rule 1 screens sabotage-only bypasses"
    accepted_by: "{name}"
    accepted_at: "{ISO timestamp}"
```

SEC-01 and SEC-04 are fully achieved and independently reproduced. Phases 130 and 131 can start from the worklist as recorded.

---

_Verified: 2026-10-25T03:19:01Z_
_Verifier: Claude (gsd-verifier)_
