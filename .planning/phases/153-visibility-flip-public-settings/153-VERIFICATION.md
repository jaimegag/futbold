---
phase: 153-visibility-flip-public-settings
verified: 2026-12-24T17:30:00Z
status: gaps_found
score: 10/13 must-haves verified
covered_files:
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml
  - .planning/phases/153-visibility-flip-public-settings/153-01-PLAN.md
  - .planning/phases/153-visibility-flip-public-settings/153-01-SUMMARY.md
  - .planning/phases/153-visibility-flip-public-settings/153-02-PLAN.md
  - .planning/phases/153-visibility-flip-public-settings/153-02-SUMMARY.md
  - .planning/phases/153-visibility-flip-public-settings/153-03-PLAN.md
  - .planning/phases/153-visibility-flip-public-settings/153-03-SUMMARY.md
  - .planning/phases/153-visibility-flip-public-settings/153-04-PLAN.md
  - .planning/phases/153-visibility-flip-public-settings/153-04-SUMMARY.md
  - .planning/phases/153-visibility-flip-public-settings/153-CONTEXT.md
  - .planning/phases/153-visibility-flip-public-settings/153-PATTERNS.md
  - .planning/phases/153-visibility-flip-public-settings/153-REVIEW-DISPOSITION.md
  - .planning/phases/153-visibility-flip-public-settings/153-REVIEW.md
  - .planning/phases/153-visibility-flip-public-settings/153-SECURITY.md
  - .planning/phases/153-visibility-flip-public-settings/153-VALIDATION.md
  - .planning/todos/completed/2026-11-05-make-repo-public-with-license.md
  - CLAUDE.md
  - SECURITY.md
covered_digest: "v4:sha256:9cabcec0c2c5b9e7a5bcd5ebc5d6b6316abeeb11ed4d9a5c521d839b041659cc"
covered_files_note: "Computed with verification.fingerprint. REQUIREMENTS.md, ROADMAP.md, STATE.md and PROJECT.md are left out per CLAUDE.md § Verification fingerprints. 150-VERIFICATION.md and 151-VERIFICATION.md were passed to the command, which dropped them (VERIFICATION reports are not digest inputs)."
behavior_unverified: 0
overrides_applied: 0
gaps:
  - truth: "D-18 (153-03 must-have): SECURITY.md's reporting link and click path match what the public repository shows, or SECURITY.md is corrected as cheap prose"
    status: failed
    reason: "Logged out, the public repository's tab is labeled 'Security and quality' (server-rendered nav item data-tab-item=\"security-and-quality\", <span data-content=\"Security and quality\">). SECURITY.md line 13 sends readers to the repository's **Security** tab. 153-03 counted only the button label (3 hits) and recorded a match without checking the tab name. Its own fetched page, local/153/security.html, contains 'Security and quality' twice. The button label 'Report a vulnerability' and the advisories link (302 to sign-in) do match."
    artifacts:
      - path: "SECURITY.md"
        issue: "line 13 names the **Security** tab; GitHub shows logged-out visitors a tab named **Security and quality**"
    missing:
      - "Cheap prose fix (rule 2(b)) to SECURITY.md line 13 so the click path names the tab as GitHub shows it, keeping the absolute advisories link and the bold button label"
      - "Update Phase 152's SECURITY.md check, which pins the substring '**Security**' (152-01-PLAN.md line 162), only where the fix changes it; then the scrub check and the clean-checkout doc-link gate"
      - "Re-verify Phase 152, whose covered_files include SECURITY.md"
  - truth: "ROADMAP SC5 / DOC-38: CLAUDE.md and the other live docs no longer describe the GitHub Support purge as pending (153-CONTEXT D-09: 'PROJECT.md current-state lines' are live and corrected)"
    status: partial
    reason: "CLAUDE.md, STATE.md, ROADMAP.md, README.md, SECURITY.md, docs/*.md and todos/pending/*.md are clean, and PROJECT.md's Key Decisions row and Active section were updated. But PROJECT.md line 7, the 'What This Is' → '**Current state (v6.6 shipped 2026-12-16):**' paragraph, still ends 'The repo stays private until the GitHub Support purge completes'. Today the repository is public and the purge is confirmed. The planner's inventory of PROJECT.md purge lines (157, 253, 1133, 1175, 1180, 1183, 1587) never listed line 7, because its wording ('purge completes') matches none of the plan's regexes, so it was missed rather than classed as history. The file is now publicly readable."
    artifacts:
      - path: ".planning/PROJECT.md"
        issue: "line 7, the current-state paragraph, says the repo stays private until the purge completes"
    missing:
      - "Cheap prose fix (rule 2(b)) to PROJECT.md line 7's last sentence, saying the purge was confirmed 2026-12-17 and the repo went public 2026-12-24 (Phase 153), or a recorded operator call that the v6.6-dated current-state paragraph is history until the v7.0 close rewrites it (override below)"
  - truth: "D-07 / 153-04 must-have: verification.status reads passed for Phase 150 and Phase 151"
    status: partial
    reason: "Both read passed at the re-verification commit 240cdd7f (re-checked in a worktree at that commit). The review fix 16a0698e then changed CLAUDE.md, which both reports cover, so both read stale at HEAD (moved_files: CLAUDE.md). 153-04's assumptions expected this and left it for the milestone audit. It is grouped here because the SECURITY.md fix above also requires a Phase 152 re-verify, so one re-verification pass after the prose fixes covers 150, 151 and 152."
    artifacts:
      - path: ".planning/phases/150-pre-flip-sweep-exposure-review/150-VERIFICATION.md"
        issue: "stale: CLAUDE.md changed after its digest (16a0698e)"
      - path: ".planning/phases/151-skip-flag-ci-check/151-VERIFICATION.md"
        issue: "stale: CLAUDE.md changed after its digest (16a0698e)"
    missing:
      - "After the two prose fixes land, re-verify Phases 150, 151 and 152 (gsd-verifier, digests from verification.fingerprint), then re-verify Phase 153"
---

# Phase 153: Visibility Flip & Public Settings Verification Report

**Phase Goal:** The repository is public with the operator's explicit approval, an outside pull request cannot run a workflow or reach a secret, `main` cannot be force-pushed or deleted, issues and private vulnerability reporting are on as chosen, and no live doc still says the GitHub purge is pending.
**Verified:** 2026-12-24T17:30:00Z
**Status:** gaps_found
**Re-verification:** No (initial verification)

The outward-facing goal is met. Every live GitHub setting was read back during this verification: the repository is public, fork-PR approval covers all outside contributors, `main` has its ruleset, and issues and private vulnerability reporting are on. Two small prose defects remain, both found during verification and both cheap fixes under rule 2(b). The re-verification of Phases 150 and 151 went stale after the review fix.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / PUB-04: public with the operator's explicit approval, after Phase 150 recorded the sweep at 0, and a logged-out request returns 200 | ✓ VERIFIED | Live now: owner API `visibility` public; unauthenticated `curl` of the repo URL 200; unauthenticated REST `visibility` public. The approval ("yes", 2026-12-24) is recorded in 153-02-SUMMARY Task 2. `150-SWEEP.md` carries `SWEEP: probed=3600 ok200=0 gone=3600 errors=0 controls=ok` (committed `64f5ae57`, 2026-12-19). `local/153/flip.txt` holds FLIP-HEAD `90234628`, which is an ancestor of HEAD. |
| 2 | SC2 / OPS-32: fork PRs need approval for all outside contributors, no secret or variable reaches a fork run, and both workflows are `workflow_dispatch` only | ✓ VERIFIED | `fork-pr-contributor-approval .approval_policy` = `all_external_contributors`. `yq '.on \| keys'` gives `["workflow_dispatch"]` for both `.github/workflows/*.yml`, and those are the only two files. `git diff 14092b00 HEAD -- .github/workflows` is empty. Live workflow run count is 0. |
| 3 | SC3 / OPS-33: a `main` ruleset blocks force-push and deletion, while an ordinary push to `main` and a milestone-close tag push still work | ✓ VERIFIED | The only ruleset (`includes_parents=true` too) is `main`: `branch\|active\|0 bypass\|refs/heads/main\|no exclude\|deletion,non_fast_forward`. `rules/branches/main` enforces `deletion,non_fast_forward`. Ordinary pushes were accepted after the ruleset existed: the repo activity API lists pushes to `refs/heads/main` at 16:33:54Z and 16:37:01Z with `activity_type: push`, not force_push, and `240cdd7f` and `f127fad6` are on origin/main. The tag half holds by configuration: no ruleset targets tags, and the legacy tag-protection endpoint is 404. The force-push block is shown by read-back only, by the D-12 choice. |
| 4 | SC4 / OPS-34 + OPS-35: issues on, discussions off, private vulnerability reporting on so SECURITY.md's instruction works, description and topics set, homepage blank | ✓ VERIFIED | Repo object: `public true false false false true true` (visibility, has_issues, has_discussions, has_projects, has_wiki, allow_forking, homepage blank). The description is exactly the D-16 text. The 15 topics equal the D-17 sorted set. `private-vulnerability-reporting .enabled` = true. Logged out, `/security` gives 200 and `/security/advisories/new` gives 302 to `github.com/login?return_to=…/security/advisories/new`, so SECURITY.md's primary instruction (the link) works. The page renders a server-side `Report a vulnerability` button to that URL. |
| 5 | SC5 / DOC-38: CLAUDE.md and the other live docs no longer call the purge pending; the todo sits in `todos/completed/` with every live citation repointed | ✗ FAILED (partial) | The todo move and citation repoints hold (truths 9 and 10). The scan-set docs are clean: 0 hits for the pending wording, and CLAUDE.md lines 922–927 state the outcome. **But PROJECT.md line 7, "Current state (v6.6 shipped 2026-12-16)", still says "The repo stays private until the GitHub Support purge completes".** See Gaps. |
| 6 | D-18 (153-03): SECURITY.md's link and click path match what the public repo shows, or SECURITY.md is corrected | ✗ FAILED | The logged-out tab is **"Security and quality"** (nav `data-tab-item="security-and-quality"`). SECURITY.md line 13 says the **Security** tab. The link and button label match. 153-03-SUMMARY's "matches" claim rests on the button-label count alone. |
| 7 | D-01 / D-02 (153-01): measured 0 in 42 of 42 SCOPE rows with a firing control before any deletion; runs deleted only after approval; 0 runs after | ✓ VERIFIED | `local/153/preflip.txt`: MEASURED-HEAD `d020efae`, `D01 SCOPE rows=42 nonzero=0`, `D01-CONTROL gcp_obj_blobs=519`, `RUNS-AFTER total=0`. The "approve" answer is recorded in 153-01-SUMMARY. The live `actions/runs total_count` reads 0 now. |
| 8 | D-03 (153-02): checklist built at the flipped sha, with D-01 re-measured there | ✓ VERIFIED | `local/153/flip-checklist.txt`: FLIP-HEAD = ORIGIN-MAIN = D01-HEAD = `90234628`, `D02 runs=0`. Recounted from `objects-ten-flip.tsv`: `42 0`, with an empty stderr file. Recounted control from `objects-kept-flip.tsv`: 519. |
| 9 | D-06 / D-10: todo moved byte-identical with `git mv`, pending path gone from disk and index | ✓ VERIFIED | `HEAD:.planning/todos/completed/2026-11-05-make-repo-public-with-license.md` = `86e8207ba9b1c98bc9622ae52b581488f2aeaaa8`. The pending path is absent and `git ls-files` returns 0 for it. Move commit `c067637c` is an ancestor of the pushed sha. |
| 10 | D-08: no live file outside the historical records and this phase's directory cites the old path; doc-link gate green in a clean checkout | ✓ VERIFIED | `git grep` for the old path, excluding milestones, STATE-ARCHIVE, MILESTONES and the 153 directory, returns nothing. Inside 153, only CONTEXT (1, the D-06 sentence), 04-PLAN and PATTERNS keep it. Clean worktree at HEAD: `scan set is non-empty (17 files)`, `Results: 7 passed, 0 failed`. `archive-policy.test.sh` PASSED. |
| 11 | D-07 (153-04): Phases 150 and 151 read passed after re-verification; 150's covered_files lists the completed/ path | ✗ FAILED (partial) | At `240cdd7f`, both read `passed`, re-checked in a throwaway worktree, so the digests match recomputation and were not hand-written. At HEAD both read **stale**: `moved_files: CLAUDE.md`, from the review fix `16a0698e` (+4/−2 lines). This was anticipated in 153-04's assumptions. |
| 12 | Scrub 0 (T-153-11): edited live docs carry no scrubbed value outside the three kept labels | ✓ VERIFIED | `local/134-measure.py --scope head` over CLAUDE.md, ROADMAP.md, STATE.md, REQUIREMENTS.md, PROJECT.md and SECURITY.md, narrow and `--broad`: 0 hits for all 12 runs. |
| 13 | D-13 / D-15: Actions enabled with allowed_actions all and read default token; forking true, recorded as decisions | ✓ VERIFIED | `actions/permissions` = `true all`; `default_workflow_permissions` = read; `allow_forking` true. All are recorded as decisions in 153-03-SUMMARY. |

**Score:** 10/13 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `153-01-SUMMARY.md` | counts-only pre-flip record containing `D01 SCOPE rows=42 nonzero=0` | ✓ VERIFIED | Present. The record matches `local/153/preflip.txt`. No deleted run id appears in any phase-153 file. |
| `153-02-SUMMARY.md` | checklist, answer and read-backs, containing `LOGGED-OUT-HTML 200` | ✓ VERIFIED | Present; matches `local/153/flip.txt`. |
| `153-03-SUMMARY.md` | read-back record containing `approval_policy=all_external_contributors` | ⚠️ PARTIAL | The read-backs are accurate, re-observed live. The D-18 "SECURITY.md matches" conclusion is wrong (truth 6). |
| `SECURITY.md` | reporting route matching the public Security tab | ✗ STALE WORDING | Link and button are correct; the tab name is not. |
| `.planning/todos/completed/2026-11-05-make-repo-public-with-license.md` | closed todo, byte-identical | ✓ VERIFIED | blob `86e8207b…` |
| `CLAUDE.md` | exposure bullet with the outcome; `0 of 3,600` phrase; ruleset sentence | ✓ VERIFIED | Lines 919–927. Since the IN-01 fix the phrase reads "0 of its 3,600 rewritten old ids fetchable (2026-12-19)", with the 105-of-107 fact kept. |
| `153-04-SUMMARY.md` | D07-PROOF, commits, re-verification statuses, pushed sha | ✓ VERIFIED | `pushed_sha: 240cdd7f…` matches `local/153/pushed_sha.txt`. `D07-PROOF base=4522e61d covered=26 identical=22 differ=4 route=re-verify` is in `local/153/d07-proof.txt`. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| SEED-001 record style | 153-01-SUMMARY | `D01 SCOPE rows=42 nonzero=0` | ✓ WIRED | present |
| 150-SWEEP.md | 153-01-SUMMARY | cited sweep line | ✓ WIRED | present verbatim in both |
| 153-01-SUMMARY | 153-02-SUMMARY | D01-HEAD = FLIP-HEAD | ✓ WIRED | both `90234628` |
| 153-02 FLIP-DATE | 153-04 docs | 2026-12-24 written into CLAUDE.md, STATE.md, PROJECT.md | ✓ WIRED | all three carry 2026-12-24 |
| SECURITY.md | public Security tab | advisories link + click path | ⚠️ PARTIAL | link works (302 to sign-in, then the form); tab name differs |
| ci-cloudrun.yml | 153-03-SUMMARY | `workflow_dispatch` only | ✓ WIRED | yq read-back |
| CLAUDE.md | completed todo | exposure bullet citation | ✓ WIRED | doc-links resolves it in a clean checkout |
| 150-VERIFICATION.md | completed todo | covered_files entry | ✓ WIRED | `grep -cxF` → 1 |
| STATE.md | completed todo | `Closed in Phase 153 (DOC-38)` | ✓ WIRED | line 52 |

### Data-Flow Trace (Level 4)

Not applicable: no application code, and nothing renders dynamic data. Nothing changed under `frontend/`, `backend/`, `.github/` or `docker-compose.yml` since `14092b00`; `git diff --name-only` returns 0 files.

### Behavioral Spot-Checks (live read-backs, run by this verifier)

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Public, logged out | `curl -s -o /dev/null -w '%{http_code}' https://github.com/jaimegag/futbold` | 200 | ✓ PASS |
| Public, unauth API | `curl -s https://api.github.com/repos/jaimegag/futbold \| jq -r .visibility` | public | ✓ PASS |
| Fork-PR approval | `gh api …/fork-pr-contributor-approval --jq .approval_policy` | all_external_contributors | ✓ PASS |
| Ruleset shape | `gh api …/rulesets/30437147` (shape string) | `branch\|active\|0\|refs/heads/main\|\|deletion,non_fast_forward` | ✓ PASS |
| Rules enforced on main | `gh api …/rules/branches/main` | deletion,non_fast_forward | ✓ PASS |
| Repo flags, description, topics | `gh api repos/{owner}/{repo}` | `public true false false false true true`; D-16 exact; 15 topics, D-17 set | ✓ PASS |
| PVR | `gh api …/private-vulnerability-reporting --jq .enabled` | true | ✓ PASS |
| Advisory form, logged out | `curl -w '%{http_code} %{redirect_url}' …/security/advisories/new` | 302 → login?return_to=…/advisories/new | ✓ PASS |
| Security tab label, logged out | fetched `/security`, nav item `security-and-quality` | "Security and quality" | ✗ FAIL vs SECURITY.md line 13 |
| Run count | `gh api …/actions/runs?per_page=1 --jq .total_count` | 0 | ✓ PASS |
| No force push | `gh api …/activity` since 2026-12-24 | 4 × `push` to refs/heads/main, 0 `force_push` | ✓ PASS |
| Doc-link gate, clean checkout | worktree at HEAD, `doc-links.test.sh` | 7 passed, 0 failed | ✓ PASS |
| Verification status 150 / 151 / 152 | `verification.status --pick status` | stale / stale / passed | ✗ 150, 151 stale |

### Probe Execution

Step 7c: no `scripts/*/tests/probe-*.sh` is declared by this phase's plans. The plans' `<automated>` read-backs stand in for probes and were re-run above. Four of them pin earlier HEADs by design (D01_OK, CHECKLIST_OK, REPOINT_OK, TODO_MOVED_OK; see the 153-VALIDATION footnote). Their recorded inputs were re-checked instead: the flip TSVs recount to `42 0` and 519.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| PUB-04 | 153-01, 153-02 | Public, flipped with explicit approval, logged-out 200 | ✓ SATISFIED | Truths 1, 7, 8 |
| OPS-32 | 153-03 | Fork-PR approval for all outside contributors, no secret to a fork run, both workflows dispatch-only | ✓ SATISFIED | Truth 2 |
| OPS-33 | 153-03, 153-04 | `main` ruleset blocks force-push and deletion; ordinary push and tag push still work | ✓ SATISFIED | Truth 3 (the tag half by configuration; the first real tag push is at the v7.0 close) |
| OPS-34 | 153-03 | Issues on, discussions off, PVR on | ✓ SATISFIED | Truth 4 |
| OPS-35 | 153-03 | Description and topics set, homepage blank | ✓ SATISFIED | Truth 4 |
| DOC-38 | 153-04 | Live docs no longer call the purge pending; todo in `todos/completed/` | ✗ PARTIAL | Truth 5: PROJECT.md line 7 |

Every ID in the phase (PUB-04, OPS-32..35, DOC-38) is claimed by at least one plan. REQUIREMENTS.md maps no other ID to Phase 153, so none is orphaned. REQUIREMENTS.md already marks DOC-38 `Complete`. That mark should stand only once the PROJECT.md gap is closed or overridden.

### Prohibitions (all judgment-tier, LLM-judge verdicts are non-authoritative, flagged for human review)

| Plan | Prohibition | LLM-judge verdict | Evidence |
|------|-------------|-------------------|----------|
| 01 | No run deleted before "approve"; none created after it deleted without a fresh approval | held (unverified-prohibition, human review recommended) | SUMMARY records the order; delete list = approved count of 4 |
| 01 | No scrubbed value or name outside `local/` | held | scrub 0 on the edited live docs; no deleted run id in any phase-153 file (one id in STATE.md line 85 predates the phase, from quick task 261222-vnw, `7e96c828`) |
| 01 / 02 | No visibility or setting change before its own plan | held (unverified) | has_projects was true at Plan 03 start, so no setting moved early |
| 02 | No flip without "yes"; not when origin/main ≠ FLIP-HEAD | held (unverified) | checklist and answer recorded; FLIP-HEAD = ORIGIN-MAIN |
| 02 / 04 | No headless push, no force-push | held | activity API: 0 force_push events |
| 03 | No bypass actor, no tag target, no rule beyond deletion and non_fast_forward | held (verified by read-back) | ruleset shape above |
| 03 | No homepage, no discussions, no restricted actions | held (verified by read-back) | repo object and actions permissions |
| 03 | No force-push or deletion to test the ruleset | held | activity API |
| 03 | No workflow file edit | held (verified) | git diff empty |
| 04 | No todo content edit; not moved twice | held (verified) | blob `86e8207b` |
| 04 | No historical record edited | held (verified) | no diff in `.planning/milestones/**`, MILESTONES.md, STATE-ARCHIVE.md or other completed todos since `14092b00` |
| 04 | No hand-written digest | held (verified) | 150 and 151 read passed at `240cdd7f` under recomputation |
| 04 | No change under frontend/, backend/, .github/ or docker-compose.yml | held (verified) | git diff empty |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `SECURITY.md` | 13 | Click path names a tab label GitHub no longer shows logged out | 🛑 Blocker (found defect, rule 2(b)) | A stranger following the fallback path looks for a "Security" tab and finds "Security and quality". Small, but it is the route to the private report form. |
| `.planning/PROJECT.md` | 7 | Current-state text contradicts the live state ("stays private until the … purge completes") | 🛑 Blocker against SC5 as CONTEXT D-09 defines it | A publicly readable "current state" line that is false today |
| `153-03-SUMMARY.md` | 145 | Claims the tab and button wording agree, based on the button-label count only | ⚠️ Warning | The record overstates its evidence; fixed by the SECURITY.md correction and re-verification |

No TBD, FIXME or XXX markers in the phase-modified files.

### Human Verification Required

Harvested from 153-03-PLAN Task 3 `<human-check>`. Run it after the SECURITY.md fix:

1. **Logged-out Security tab route**
   - **Test:** WHERE: a private (logged-out) browser window, desktop width, at https://github.com/jaimegag/futbold. Click the Security tab, then the Report a vulnerability button.
   - **Expected:** The tab and the button carry exactly the words SECURITY.md line 13 puts in bold; the button leads to sign-in and then to the private report form at /security/advisories/new; no step offers a public issue for a vulnerability.
   - **Why human:** Whether GitHub's rendered labels match SECURITY.md is a visual check. This verifier's fetch already shows the server-rendered tab reads "Security and quality" and the button reads "Report a vulnerability", so the current wording fails the tab half.

### Gaps Summary

The goal's outward-facing half is achieved and was confirmed live: public, fork-PR approval, the `main` ruleset, issues and private vulnerability reporting, description, topics, blank homepage, 0 runs, and no force push. Three narrow items remain. All are wording or re-verification, none is a setting:

1. **SECURITY.md tab name (D-18).** GitHub labels the tab "Security and quality" for logged-out visitors. SECURITY.md says "**Security** tab". 153-03 counted only the button label. Fixing this cheap-prose defect means touching Phase 152's `'**Security**'` literal check only if the new wording drops it, and re-verifying Phase 152.
2. **PROJECT.md line 7 (DOC-38 / SC5).** The "Current state (v6.6 shipped …)" paragraph still ends "The repo stays private until the GitHub Support purge completes". CONTEXT D-09 names "PROJECT.md current-state lines" as live text to correct. The planner's regex missed this line. One sentence fixes it. If the operator instead treats this v6.6-dated paragraph as history that the v7.0 close will rewrite, accept it with the override below.
3. **150 and 151 stale since the review fix.** Both passed at `240cdd7f`. `16a0698e` (IN-01/IN-02 wording in CLAUDE.md) changed a covered file. Do one re-verification pass after fixes 1 and 2: 150, 151 and 152, then 153.

Root cause shared by 1 and 2: the plans' checks matched specific strings (a button-label count, a "purge pending" regex) rather than reading the whole surface they were meant to cover. Each fix is one line of prose; no new guard is warranted (calibration rules 1 and 5).

**If the operator classes PROJECT.md line 7 as history**, add to this file's frontmatter:

```yaml
overrides:
  - must_have: "ROADMAP SC5 / DOC-38: CLAUDE.md and the other live docs no longer describe the GitHub Support purge as pending"
    reason: "PROJECT.md line 7 is the v6.6-dated milestone snapshot; /gsd-complete-milestone rewrites it into 'Prior state' at the v7.0 close, and every other live doc is clean"
    accepted_by: "{name}"
    accepted_at: "{ISO timestamp}"
```

---

_Verified: 2026-12-24T17:30:00Z_
_Verifier: Claude (gsd-verifier)_
