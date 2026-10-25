---
phase: 129-security-baseline-review-policy
verified: 2026-10-25T17:31:32Z
status: human_needed
score: 5/5 must-haves verified
covered_files:
  - .planning/milestones/v4.3-phases/84-failsafe-binding-it-quarantine/84-REVIEW.md
  - .planning/phases/129-security-baseline-review-policy/129-01-PLAN.md
  - .planning/phases/129-security-baseline-review-policy/129-01-SUMMARY.md
  - .planning/phases/129-security-baseline-review-policy/129-02-PLAN.md
  - .planning/phases/129-security-baseline-review-policy/129-02-SUMMARY.md
  - .planning/phases/129-security-baseline-review-policy/129-03-PLAN.md
  - .planning/phases/129-security-baseline-review-policy/129-03-SUMMARY.md
  - .planning/phases/129-security-baseline-review-policy/129-04-PLAN.md
  - .planning/phases/129-security-baseline-review-policy/129-04-SUMMARY.md
  - .planning/phases/129-security-baseline-review-policy/129-05-PLAN.md
  - .planning/phases/129-security-baseline-review-policy/129-05-SUMMARY.md
  - .planning/phases/129-security-baseline-review-policy/129-CONTEXT.md
  - .planning/phases/129-security-baseline-review-policy/129-REVIEW-DISPOSITION.md
  - .planning/phases/129-security-baseline-review-policy/129-REVIEW-FIX.md
  - .planning/phases/129-security-baseline-review-policy/129-REVIEW.md
  - .planning/phases/129-security-baseline-review-policy/129-SCAN-BASELINE.md
  - .planning/phases/129-security-baseline-review-policy/129-SEED-001-ASSESSMENT.md
  - .planning/phases/129-security-baseline-review-policy/129-trivy-backend-deps.json
  - .planning/phases/129-security-baseline-review-policy/129-trivy-backend-image.json
  - .planning/phases/129-security-baseline-review-policy/129-trivy-frontend-image.json
  - .planning/phases/129-security-baseline-review-policy/129-trivy-frontend-lockfile.json
  - .planning/seeds/SEED-001-gcp-identity-history-scrub.md
  - CLAUDE.md
covered_digest: "v3:sha256:8342d8b52bf9308f3e69c04a829c193d7fb1c94a84a56a3041903a8db67b4acc"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 4/5
  gaps_closed:
    - "ROADMAP SC5 (DOC-32): CLAUDE.md rule 2 now states where (a) ends and (b) begins; the one-round limit still bounds new guards and hardening, and the phase's own review findings (round 1: 8, round 2: 7) are all fixed"
  gaps_remaining: []
  regressions: []
behavior_unverified_items: []
human_verification:
  - test: "Read CLAUDE.md rule 2(b) as it stands at HEAD (lines 39-61). Round 2 review fixes (59556ca3..6f5de602) rewrote it after the 129-05 Task 3 checkpoint where you approved the routing table"
    expected: "The text says what you intend. In particular: test-side guard misses go to (a); application-control gaps (Spring Security matchers, ProtectedRoute, confirm(), the prod-import confirmation) go to (b) and rule 1 does not screen them; a post-close defect goes to a /gsd-quick task or a new phase"
    why_human: "Plan 01 marks DOC-32 wording intent human_judgment: true. The routing table was re-checked by the verifier against the current text and every row holds, but the final wording itself was never shown at a checkpoint"
  - test: "Spot-check a sample of the not-affected rows in 129-SCAN-BASELINE.md against each advisory's own scope, for example the react-router RSC and Framework Mode rows and the Tomcat HTTP/2, Realm and RewriteValve rows"
    expected: "Each advisory really is limited to the feature the row says is unused"
    why_human: "The verifier confirmed the repo side of each sampled sketch (no HTTP/2, TLS, Valve or method-security config; sync S3Client on UrlConnectionHttpClient; declarative BrowserRouter). Whether the advisory is really limited to that feature needs the advisory text, which is outside the repo"
  - test: "Confirm no gh run/issue/pr/release/api read was made during Plan 04 (judgment-tier prohibition: MUST NOT measure GitHub-side surfaces)"
    expected: "None was made; the assessment only lists those surfaces"
    why_human: "unverified-prohibition, human review recommended. The executor's shell history is not visible to the verifier, and the doc's own statement is the only evidence"
---

# Phase 129: Security Baseline & Review Policy Verification Report

**Phase Goal:** The app's exposure is measured before anything is changed. What trivy finds in the backend and frontend dependencies and in both runtime images, and where real GCP identity values sit in HEAD and in history, are recorded and triaged into a worklist and a decision. The review policy that governs the rest of v6.1, found defects are fixed by default, is in place before the next phase's review findings arrive.
**Verified:** 2026-10-25T17:31:32Z
**Status:** human_needed
**Re-verification:** Yes. This follows gap-closure plan 129-05 and two code-review fix rounds.

## Goal Achievement

The prior report's one gap is closed. CLAUDE.md rule 2(b) at HEAD names the dividing line between hardening, bounded by (a), and found defects, which (b) fixes by default. Applied to Phase 84's 84-REVIEW.md WR-03, that line routes the finding to (a), and no sentence of rule 2 routes it to (b). Every row of the operator-approved routing table still holds under the round 2 wording. All 15 review findings across the two rounds are recorded fixed. The measurement half (SEC-01, SEC-04) did not regress: every artifact behind it is byte-identical to the previously verified commit `69414c26`, and the spot checks re-run green. The status is `human_needed`, not `passed`, for three reasons. A judgment-tier prohibition stays flagged. Advisory-scope correctness needs text from outside the repo. And the final rule 2 wording postdates the operator checkpoint.

### Observable Truths (ROADMAP success criteria)

| # | Truth | Status | Evidence |
|---|---|---|---|
| 1 | Scan record covers all four targets, names tool version and scan date, and gives severity, package, installed and fixed-in version per finding (SEC-01) | VERIFIED (regression check) | `git diff --quiet 69414c26 HEAD` over 129-SCAN-BASELINE.md, the four trivy JSONs and the 129-01..04 PLAN/SUMMARYs: identical. Re-read: 4 `## Target:` sections. JSON: trivy 0.76.1, ArtifactNames `backend/pom.xml`, `frontend/package-lock.json`, `futbold-backend:baseline`, `futbold-frontend:baseline`. Unique (ID, pkg, version) counts are 125/163/126/1, equal to the record's Findings lines (lines 76, 177, 283, 385). The full row-by-row recompute in the prior report still applies to the unchanged bytes |
| 2 | Every finding triaged (fix naming DEP-0N, not-affected with a reason, or no-fix-upstream) into a worklist for Phases 130/131 (SEC-01) | VERIFIED (regression check) | Bytes unchanged since the prior verification. I re-spot-checked repo-side reachability: no `http2`, `server.ssl`, Valve, rewrite or accesslog config under `backend/src/main` and the deploy files; no method-security annotations; no `S3AsyncClient` or `io.netty` use; `StorageConfig` builds a sync `S3Client` on `UrlConnectionHttpClient` (line 80); `SecurityConfig.java:88-89` disables formLogin and httpBasic; no web.xml/context.xml/server.xml; `App.tsx` uses declarative `<BrowserRouter>` with no `unstable_`/RSC import. Advisory scope is a human item |
| 3 | Every SEED-001 GCP identity value inventoried in HEAD and history, per value and per path, with reproducible commands (SEC-04) | VERIFIED (regression check) | 129-SEED-001-ASSESSMENT.md and the seed file are unchanged since `69414c26`, where the doc's own re-run block reproduced all 13 labels. Labels-only check repeated: 0 hits for any of the 13 values in the `29b83c80..HEAD` added lines or in any phase-dir file. `bash local/129-value-gate.sh`: `VALUE-GATE: clean (13 values checked)` |
| 4 | Scrub options compared on cost and reversibility, written go/no-go, no history rewritten (SEC-04) | VERIFIED (regression check) | One `**Decision:** NO-GO` line. No-rewrite re-run at HEAD `36550438`: 0 pre-phase revs missing from `git rev-list --all`; `git show-ref --tags` is byte-identical to `local/129-pre-phase/tags.txt`; pre-phase HEAD is an ancestor of HEAD |
| 5 | CLAUDE.md rule 2 reads in two parts: the one-round limit still bounds new guards and hardening, found defects are fixed by default with a written reason to carry one, and the prose-fix and named-residuals wording do not contradict it (DOC-32) | VERIFIED | See "SC5 in detail" below. Two parts: present. (a) is byte-identical to `2e1285f5` and to pre-phase `29b83c80`. The dividing line routes test-side guard misses to (a) ("hardening under (a), not a defect under (b)"). "fixed in the current plan by default" and the written-reason carry clause are present. The cheap-prose bullet is "the simplest case of (b)", and (b) now says "A docs-only fix needs no test", so the two agree. NAMED RESIDUALS is used for (a)'s leftover proposals and for (b)'s carried defects, and the two uses are consistent. Across the phase, the CLAUDE.md diff touches only the lead-in and rule 2; rules 1, 3, 4 and 5 are unchanged |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### SC5 in detail: routing 84-REVIEW.md WR-03 under the HEAD text

The finding (archived `84-REVIEW.md:150`): `DISABLE_SHAPE` in `scripts/__tests__/failsafe-binding.test.sh` misses `@Test @Disabled("flaky")` on one line.

What the guard claimed to cover when the finding was raised (`git show a8fefdbd:...`):
- The guard's comment: "requires `@` to be the first non-whitespace character on the line".
- CLAUDE.md at that commit: "the short form and the fully-qualified `@org.junit.jupiter.api.Disabled` form both count as a candidate".
- The test corpus: Bare, FullyQualified, Conditional and Commented fixtures. 84-REVIEW.md itself says none covers the same-line case.
- So the same-line style was neither claimed, documented nor tested.

How each sentence of rule 2 at HEAD treats it:

| Sentence | Applies? | Result |
|---|---|---|
| Dividing line: "a finding that an existing test-side guard (a script under `scripts/__tests__/` ...) misses another spelling, route or shape it does not already claim to cover is hardening under (a), not a defect under (b), and rule 1 screens it first" | Yes. The guard is a script under `scripts/__tests__/`, and the same-line shape is unclaimed | (a). Rule 1 passes it, since the style could be written by accident, so it gets one gap-closure round and then a NAMED RESIDUAL |
| (b) opening: "A defect in anything the repo ships or runs (... scripts and tests ...)" | No. Its predicate is "a defect", and the dividing line says this is "not a defect under (b)" | — |
| "Application controls ... a gap in one is a defect under (b)" | No. The guard is a test-side script, not an application control | — |
| "A test-side guard that is wrong on an input it already documents or tests (it reds a healthy build, or passes a case its own comments, docs or test corpus say it catches)" | No. The same-line case is in none of the guard's comments, docs or corpus | — |
| Cheap-prose bullet | No. The fix is a regex change | — |

No sentence routes it to (b). This is time-relative by design: today's CLAUDE.md does document same-line `@Test @Disabled(...)` as covered, so a regression on it now would correctly be a (b) defect.

**Operator-approved routing table (129-05 Task 3), re-checked against HEAD:**

| Finding | Clause at HEAD | Deciding sentence at HEAD | Holds |
|---|---|---|---|
| 84-REVIEW.md WR-03 (same-line `@Test @Disabled`) | (a) | Dividing line, as above | Yes |
| 84-REVIEW-GAPS.md IN-02 (`-Dit.test=` / `MAVEN_ARGS` route) | (a) | Same sentence. The skip-flag rule lives in the same `scripts/__tests__/` script, and the finding itself calls it "a latent route, not a live hole" | Yes |
| 84-REVIEW-GAPS.md WR-04, second half (`@DisabledOnOs` and a `//` comment false-flagged as offenders) | (b) | "A test-side guard that is wrong on an input it already documents or tests (it reds a healthy build ...)". A healthy class carrying `@DisabledOnOs` reds the build | Yes |
| A CLAUDE.md wording gap | (b), cheap-prose case | Cheap-prose bullet, plus "A docs-only fix needs no test" | Yes |
| A defect `/gsd-audit-milestone` finds after its phase closed | (b) | "If no phase is under way, it is fixed in a `/gsd-quick` task, or in a phase added to the current milestone when the fix needs planning; between milestones, in a `/gsd-quick` task" (if another phase is under way: "fixed in the phase under way when it is found") | Yes. The route sentence changed in round 2, and the clause did not |

### Plan-level must-haves (129-05, gap closure)

| Truth | Status | Evidence |
|---|---|---|
| Rule 2(b) states where (a) ends and (b) begins | VERIFIED | `**Where (a) ends and (b) begins:**` is present. Round 2 (CR-01) narrowed "guard, test script or CI check" to "test-side guard (a script under `scripts/__tests__/`, a unit or integration test, or a CI check)" and added the application-controls sentence. This tightens the plan's truth and keeps its intent |
| The Phase 84 WR-03 example routes to (a), and no sentence routes it to (b) | VERIFIED | See SC5 in detail. The operator confirmed it at the Task 3 checkpoint (129-05-SUMMARY: "approved") |
| (a) byte-identical to `2e1285f5`; hunks only in the lead-in and item 2; rules 1, 3, 4, 5 unchanged | VERIFIED | `git diff 2e1285f5 HEAD -- CLAUDE.md` touches only the lead-in sentence, rule 2's title and bullet (b). (a), the cheap-prose bullet, the "Why this exists" paragraph and rules 1/3/4/5 are untouched |
| WR-02..WR-04 and IN-01..IN-03 (round 1) fixed | VERIFIED (some later superseded) | The trigger list names any CR/BL/WR/IN finding, verification, security audit, milestone audit or UAT. The lead-in names 2(b) as "the one mandate". The tie-break reads "any check beyond that single regression test falls under (a)". The title is "Bound rounds of new guards; fix found defects by default." Round 2 deliberately replaced the post-close route ("a phase added to the current milestone" became a quick task or a new phase) and extended the carry records (+MILESTONE-AUDIT). Both changes answer review findings and keep (b)'s intent |
| WR-01: memory mirror agrees; `feedback-milestone-clean-slate.md` untouched | VERIFIED (out of repo) | The final amendment paragraph of `/Users/jaime/.claude/projects/-Users-jaime-workspace-futbold/memory/feedback-test-guard-calibration.md` restates the test-side scope, the application-control sentence and the quick-task route, and names CLAUDE.md as the authority. The MEMORY.md index line reads "(test-guard-miss findings included)". `feedback-milestone-clean-slate.md` mtime is 2026-10-24 18:45, before the phase |
| Disposition all fixed; REVIEW-FIX headings reconcile | VERIFIED (round 2 reshaped) | Round 1: the disposition at `aadc09d5` reads 8× `fixed`, `open: 0`, `total: 8`, and REVIEW-FIX.md keeps the round 1 entries. Round 2 (HEAD): 7× `fixed`, `open: 0`, `total: 7`. The `## Fixed Issues` `###` headings are byte-identical to 129-REVIEW.md's 7 finding headings (diff empty) |
| doc-links 0 failed; no code changed | VERIFIED | `bash scripts/__tests__/doc-links.test.sh`: `Results: 6 passed, 0 failed` (working tree, `git status --porcelain` empty; REVIEW-FIX records a clean-worktree run at `6f5de602`, the last CLAUDE.md commit). `archive-policy.test.sh`: PASSED. `git diff --stat 29b83c80 HEAD -- backend frontend scripts .github docs` is empty, so the frontend and backend suites are not required |
| REQUIREMENTS.md not hand-edited; DOC-32 Complete through tooling | VERIFIED | DOC-32 reads `[x]` / `Complete`. SEC-01 and SEC-04 read `[ ]` / `Gaps Found` by design until `phase.complete 129`, after `46bae000` reverted them. That is not a gap |

### Prohibitions

| Prohibition | Tier | Disposition | Evidence |
|---|---|---|---|
| MUST NOT loosen the guard side of rule 2 (01, 05) | test | verified | Previously flagged as gap 1. (a) is unchanged, and the dividing line puts test-side guard misses back under (a). I checked this by applying the text to the cases, not by checking that a phrase is present |
| MUST NOT add a guard, test, CI check or doc-shape check for rule 2 (05) | test | verified | `scripts/`, `.github/`, `backend/`, `frontend/` diff is empty |
| MUST NOT edit (a), the cheap-prose bullet, "Why this exists" or rules 1/3/4/5 (05) | test | verified | The diff against `2e1285f5` shows none |
| MUST NOT edit `feedback-milestone-clean-slate.md` (01, 05) | test | verified | mtime predates the phase |
| MUST NOT hand-edit REQUIREMENTS.md, ROADMAP SCs, 129-REVIEW.md (05) | test | verified | The DOC-32 flip is the only REQUIREMENTS change since `69414c26` (4 lines: checkbox plus traceability cell), consistent with `requirements.mark-complete` |
| MUST NOT commit a real GCP identity value (01-05) | test | verified | Value scan: 0 hits. Value gate: clean |
| MUST NOT fix a finding / touch backend, frontend, .github (02, 03) | test | verified | Diff is empty |
| MUST NOT run secret/misconfig scanners (02, 03) | test | verified | 0 Secrets/Misconfigurations keys in all four JSONs |
| MUST NOT rewrite history (04) | test | verified | No-rewrite re-run: 0 missing, tags identical, ancestor |
| MUST NOT change SEED-001's status (04) | test | verified | Seed file unchanged since `69414c26` |
| MUST NOT measure GitHub-side surfaces (04) | judgment | non-authoritative pass, **unverified-prohibition: human review recommended** | Human item 3 |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `CLAUDE.md` | Rule 2 in two parts with the dividing line; contains "fixed in the current plan by default" and "Where (a) ends and (b) begins:" | VERIFIED | Both phrases present. Read verbatim every session (wired) |
| `129-REVIEW-FIX.md` | Per-finding fix records, `## Fixed Issues` | VERIFIED | Round 1 (8) and round 2 (7), each with a commit hash. All 6 round 2 fix commits are ancestors of HEAD |
| `129-REVIEW-DISPOSITION.md` | `open: 0` | VERIFIED | `open: 0`, `total: 7` (round 2). The round 1 record is at `aadc09d5` |
| `129-SCAN-BASELINE.md`, 4× `129-trivy-*.json` | Baseline and worklist | VERIFIED | Unchanged since the prior pass |
| `129-SEED-001-ASSESSMENT.md`, SEED-001 pointer | Inventory, options, decision | VERIFIED | Unchanged since the prior pass |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| CLAUDE.md rule 2(b) | memory `feedback-test-guard-calibration.md` | restated dividing line | WIRED | The phrase "misses another spelling, route or shape" is present in both, and the scope (test-side) matches |
| 129-REVIEW-FIX.md | 129-REVIEW-DISPOSITION.md | `## Fixed Issues` headings matching 129-REVIEW.md | WIRED | Heading diff is empty, and all 7 rows read `fixed` |
| 129-05 `requirements: [DOC-32]` | REQUIREMENTS.md | `requirements.mark-complete` | WIRED | DOC-32 `Complete` |
| 129-SCAN-BASELINE.md | Phases 130/131/132 | `## Worklist` DEP-01/02/03 | WIRED | Unchanged |
| 129-SEED-001-ASSESSMENT.md | Phase 133 | `**Decision:**` line | WIRED | Unchanged |

### Data-Flow Trace (Level 4)

Not applicable. The phase delivers documents and committed tool output, and nothing in it renders dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Scan artifacts unchanged since prior verification | `git diff --quiet 69414c26 HEAD -- <baseline, assessment, JSONs, seed, 01-04 plans>` | identical | PASS |
| JSON counts match record | python over the four JSONs | 125/163/126/1, 0 secret/misconf keys, trivy 0.76.1 | PASS |
| No-rewrite invariant | `comm` on revs, `cmp` on show-ref, `merge-base --is-ancestor` | 0 missing; identical; ancestor | PASS |
| Value gate | `bash local/129-value-gate.sh` | `VALUE-GATE: clean (13 values checked)` | PASS |
| Labels-only | python scan of added lines plus phase dir | 0 hits | PASS |
| Doc-links | `bash scripts/__tests__/doc-links.test.sh` | 6 passed, 0 failed | PASS |
| Archive policy | `bash scripts/__tests__/archive-policy.test.sh` | PASSED | PASS |
| Reachability repo-side sample | grep over backend/src, deploy files, frontend/src | All sampled sketches hold | PASS |

### Probe Execution

No `scripts/*/tests/probe-*.sh` is declared or implied. The phase-specific runnable check is the untracked value gate. It was run above and printed `VALUE-GATE: clean (13 values checked)`.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| SEC-01 | 129-02, 129-03 | Baseline trivy scan of four targets, every finding triaged | SATISFIED | SC1, SC2. The Status cell reads `Gaps Found` by design until `phase.complete 129` |
| SEC-04 | 129-01, 129-04 | SEED-001 inventory, options, go/no-go, no rewrite | SATISFIED | SC3, SC4. The Status cell reads `Gaps Found` by design until `phase.complete 129` |
| DOC-32 | 129-01, 129-05 | Rule 2 split; round limit bounds guards and hardening; found defects fixed by default, with a written reason to carry | SATISFIED | SC5. REQUIREMENTS.md reads `Complete` |

No orphaned requirements. REQUIREMENTS.md maps exactly SEC-01, SEC-04 and DOC-32 to Phase 129, and plan frontmatter claims all three.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| — | — | No TBD/FIXME/XXX in CLAUDE.md or the phase's authored docs | — | — |
| 129-05-PLAN.md | Tasks 1-2 verify blocks | One-shot phrase checks now miss three phrases that round 2 replaced on purpose | Info | They were landing checks for 129-05, not standing suites. 129-REVIEW-FIX.md records this. No action |
| CLAUDE.md rule 2(b) | "already claim to cover" | Whether a guard "claims" a shape depends on its comments, docs and corpus at the time a finding is raised. For 84 WR-03 the comment's explicit first-token anchor settles it, but a broadly worded doc ("matches by SHAPE, not one literal spelling") could be read as a wider claim | Info | No action under calibration rule 2(a): round 2 was the operator's final pass, and anything further is a NAMED RESIDUAL. Recorded here as a reading note only |

### Human Verification Required

1. **Rule 2 final wording (post-checkpoint).** Test: read CLAUDE.md rule 2(b) at HEAD. Expected: it says what you intend for test-side guard misses (a), application-control gaps (b, not screened by rule 1), and post-close defects (`/gsd-quick` or a new phase). Why human: the wording changed in round 2 after your 129-05 approval. The verifier re-checked every routing-table row and they hold, but intent is a judgment call (plan 01 `human_judgment: true`).
2. **Advisory scope of not-affected rows.** Test: sample the react-router RSC/Framework-Mode rows and the Tomcat HTTP/2, Realm and RewriteValve rows against each advisory's text. Expected: each advisory is limited to the feature the row says is unused. Why human: the repo side was spot-checked and holds; the advisory text is outside the repo.
3. **GitHub-side surfaces not measured (judgment-tier prohibition).** Test: confirm no `gh` reads were made during Plan 04. Expected: none. Why human: the executor's shell history is not visible.

### Gaps Summary

None. The prior gap (SC5, DOC-32) is closed. Rule 2(b) now draws the line between test-side guard hardening, bounded by (a), and found defects, fixed by default under (b). It also routes application-control gaps to (b), so a security finding cannot be carried as a hardening residual. Applied to 84-REVIEW.md WR-03, the text routes it to (a), and no sentence routes it to (b). All eight round 1 and seven round 2 review findings are fixed, so the rule has now governed its own phase's review. SEC-01 and SEC-04 did not regress. The status is `human_needed` because of the three items above, not because of any gap.

---

_Verified: 2026-10-25T17:31:32Z_
_Verifier: Claude (gsd-verifier)_
