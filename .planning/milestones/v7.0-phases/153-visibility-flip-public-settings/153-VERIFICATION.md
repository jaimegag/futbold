---
phase: 153-visibility-flip-public-settings
verified: 2026-12-24T18:10:00Z
status: passed
score: 13/13 must-haves verified
covered_files:
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml
  - .planning/milestones/v7.0-phases/153-visibility-flip-public-settings/153-01-PLAN.md
  - .planning/milestones/v7.0-phases/153-visibility-flip-public-settings/153-01-SUMMARY.md
  - .planning/milestones/v7.0-phases/153-visibility-flip-public-settings/153-02-PLAN.md
  - .planning/milestones/v7.0-phases/153-visibility-flip-public-settings/153-02-SUMMARY.md
  - .planning/milestones/v7.0-phases/153-visibility-flip-public-settings/153-03-PLAN.md
  - .planning/milestones/v7.0-phases/153-visibility-flip-public-settings/153-03-SUMMARY.md
  - .planning/milestones/v7.0-phases/153-visibility-flip-public-settings/153-04-PLAN.md
  - .planning/milestones/v7.0-phases/153-visibility-flip-public-settings/153-04-SUMMARY.md
  - .planning/milestones/v7.0-phases/153-visibility-flip-public-settings/153-CONTEXT.md
  - .planning/milestones/v7.0-phases/153-visibility-flip-public-settings/153-PATTERNS.md
  - .planning/milestones/v7.0-phases/153-visibility-flip-public-settings/153-REVIEW-DISPOSITION.md
  - .planning/milestones/v7.0-phases/153-visibility-flip-public-settings/153-REVIEW.md
  - .planning/milestones/v7.0-phases/153-visibility-flip-public-settings/153-SECURITY.md
  - .planning/milestones/v7.0-phases/153-visibility-flip-public-settings/153-VALIDATION.md
  - .planning/todos/completed/2026-11-05-make-repo-public-with-license.md
  - CLAUDE.md
  - SECURITY.md
covered_digest: "v4:sha256:b9283449220cb2f4dc4890f9416e0120e6d7058e954e2660e37d4bd95773d9d8"
covered_files_note: "Computed with verification.fingerprint at HEAD a39ee0c7. REQUIREMENTS.md, ROADMAP.md, STATE.md and PROJECT.md are left out per CLAUDE.md § Verification fingerprints; the PROJECT.md line 7 evidence is in the report body. Paths repointed to .planning/milestones/v7.0-phases/ after the v7.0 archive move and re-fingerprinted; every covered file is byte-identical to its state at commit 46667318, which wrote the previous digest. No .planning/REQUIREMENTS.md, ROADMAP.md or STATE.md."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 10/13
  gaps_closed:
    - "D-18 (153-03): SECURITY.md line 13 now names the tab GitHub shows logged out, **Security and quality** (8398f99d)"
    - "ROADMAP SC5 / DOC-38: PROJECT.md line 7, the current-state paragraph, now says the repo stayed private until GitHub Support confirmed the purge (2026-12-17) and went public on 2026-12-24 (8398f99d)"
    - "D-07 / 153-04: verification.status reads passed for Phases 150, 151 and 152 at HEAD (311b5a2a, f413e731, a39ee0c7)"
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "WHERE: after the operator's next ordinary push of main (local main is 10 commits ahead of origin/main f127fad6, among them 8398f99d), in a private (logged-out) browser window at desktop width, open https://github.com/jaimegag/futbold/blob/main/SECURITY.md and then https://github.com/jaimegag/futbold. Click the Security and quality tab, then the Report a vulnerability button."
    expected: "The tab and the button carry exactly the words SECURITY.md line 13 puts in bold; the button leads to sign-in and then to the private report form at /security/advisories/new; no step offers a public issue for a vulnerability."
    why_human: "Harvested from 153-03-PLAN Task 3 <human-check>. Whether GitHub's rendered labels match SECURITY.md is a visual check: the Security tab may render client-side. This verifier's logged-out fetch already shows the server-rendered tab as 'Security and quality' (data-tab-item=\"security-and-quality\") and the button as 'Report a vulnerability', which matches local SECURITY.md. Doing the check after the push also confirms the corrected line 13 is what strangers read: GitHub serves the pre-fix wording until then."
---

# Phase 153: Visibility Flip & Public Settings Verification Report

**Phase Goal:** The repository is public with the operator's explicit approval, an outside pull request cannot run a workflow or reach a secret, `main` cannot be force-pushed or deleted, issues and private vulnerability reporting are on as chosen, and no live doc still says the GitHub purge is pending.
**Verified:** 2026-12-24T18:10:00Z
**Status:** human_needed
**Re-verification:** Yes, after gap closure (previous: gaps_found, 10/13)

All three previous gaps are closed in the repository, and every live GitHub setting was read back again for this report with no change. What is left is the logged-out browser check from Plan 03, which the plan deferred to the end of the phase. It is best run after the operator pushes main, so that GitHub serves the corrected SECURITY.md.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / PUB-04: public with the operator's explicit approval, after Phase 150 recorded the sweep at 0; a logged-out request returns 200 | ✓ VERIFIED (regression) | Re-read now: owner API `visibility` public; unauthenticated `curl` of the repo URL returns 200; unauthenticated REST `visibility` public. FLIP-HEAD `90234628` is an ancestor of HEAD. The approval record (153-02-SUMMARY) is unchanged. |
| 2 | SC2 / OPS-32: fork PRs need approval for all outside contributors, no secret reaches a fork run, both workflows `workflow_dispatch` only | ✓ VERIFIED (regression) | `approval_policy` = `all_external_contributors`. `yq '.on \| keys'` = `["workflow_dispatch"]` for both workflow files. `git diff --name-only 14092b00 HEAD -- frontend backend .github docker-compose.yml` lists 0 files. Run count is 0. |
| 3 | SC3 / OPS-33: a `main` ruleset blocks force-push and deletion; ordinary push and tag push still work | ✓ VERIFIED (regression) | Only ruleset (with `includes_parents=true`): `30437147\|main\|branch\|active`; shape `branch\|active\|0\|refs/heads/main\|\|deletion,non_fast_forward`. `rules/branches/main` = `deletion,non_fast_forward`. Activity API: the four pushes to `refs/heads/main` on 2026-12-24 are all `push`, with no `force_push`. No ruleset targets tags. |
| 4 | SC4 / OPS-34 + OPS-35: issues on, discussions off, PVR on so SECURITY.md works, description and topics set, homepage blank | ✓ VERIFIED (regression) | Repo object: `public \| true \| false \| false \| false \| true \| (blank)` and the exact D-16 description. The 15 topics equal the D-17 set. PVR `enabled` true. Logged out, `/security/advisories/new` returns 302 to the login page with `return_to=…/security/advisories/new`. |
| 5 | SC5 / DOC-38: no live doc calls the purge pending; the todo sits in `todos/completed/` with every live citation repointed | ✓ VERIFIED (gap closed) | **PROJECT.md line 7** (current state) now ends "The repo stayed private until GitHub Support confirmed the purge (2026-12-17) and went public on 2026-12-24 (Phase 153); Postgres stays on 16." A grep for the pending-purge wording over CLAUDE.md, README.md, SECURITY.md, docs/*.md, STATE.md, ROADMAP.md, todos/pending/*.md and PROJECT.md finds only ROADMAP lines 86 and 522 (the phase's own goal text) and dated PROJECT.md history: lines 9, 11 and 13 (Prior/Earlier/Older state), 253 and 1589 (v6.2 narrative), 1139 (v6.3 validated entry) and 2028 (v6.3 footer). CONTEXT D-09 keeps all of these, as historical records. The Key Decisions row (1509) and the Active section (1169) state the outcome. CLAUDE.md lines 924–928 do too. |
| 6 | D-18 (153-03): SECURITY.md's link and click path match what the public repo shows, or SECURITY.md is corrected | ✓ VERIFIED (gap closed) | SECURITY.md line 13 at HEAD: "open the repository's **Security and quality** tab, then click **Report a vulnerability**". A logged-out fetch of `/security` now: `data-tab-item="security-and-quality"`, "Security and quality" ×3, "Report a vulnerability" ×3. The link on line 11 is unchanged and works (302 to sign-in). The corrected file is committed. The rendered-label check is still a human item (see below). |
| 7 | D-01 / D-02 (153-01): 0 in 42 of 42 SCOPE rows with a firing control before any deletion; runs deleted only after approval; 0 runs after | ✓ VERIFIED (regression) | Point-in-time record unchanged (`local/153/preflip.txt` at MEASURED-HEAD `d020efae`). The live run count is still 0. D01_OK is red at HEAD by design (153-VALIDATION footnote 1) and was judged against its own time. |
| 8 | D-03 (153-02): checklist built at the flipped sha with D-01 re-measured there | ✓ VERIFIED (regression) | Unchanged point-in-time record: FLIP-HEAD = ORIGIN-MAIN = D01-HEAD = `90234628`. CHECKLIST_OK pins that sha by design. |
| 9 | D-06 / D-10: todo moved byte-identical with `git mv`; pending path gone | ✓ VERIFIED (regression) | `HEAD:` blob `86e8207ba9b1c98bc9622ae52b581488f2aeaaa8`; `git ls-files` for the pending path returns 0. |
| 10 | D-08: no live file cites the old path; doc-link gate green in a clean checkout | ✓ VERIFIED (regression) | `git grep` for the old pending path, excluding milestones, STATE-ARCHIVE, MILESTONES and the 153 directory, returns nothing. Clean worktree at `a39ee0c7`: `scan set is non-empty (17 files)`, `Results: 7 passed, 0 failed`; `archive-policy.test.sh`: `11 passed, 0 failed`, `=== ARCHIVE-POLICY PASSED ===`. Worktree removed. |
| 11 | D-07 (153-04): Phases 150 and 151 (and 152, since SECURITY.md changed) read passed; 150's covered_files lists the completed/ path | ✓ VERIFIED (gap closed) | `verification.status --pick status` at HEAD: 150 `passed`, 151 `passed`, 152 `passed`. Each re-verification commit (311b5a2a, f413e731, a39ee0c7) touches only that phase's VERIFICATION.md. `grep -cxF` for the completed/ path in 150-VERIFICATION.md returns 1. 152's report explains why SEC_CORE_OK's literal `**Security**` now misses, and it passes an adapted check (`SEC_CORE_ADAPTED_OK`). |
| 12 | Scrub 0 (T-153-11): edited live docs carry no scrubbed value outside the three kept labels | ✓ VERIFIED (re-run) | `local/134-measure.py --scope head --where <f>` narrow and `--broad` over CLAUDE.md, ROADMAP.md, STATE.md, REQUIREMENTS.md, PROJECT.md and SECURITY.md (now including the two gap-fix edits): 0 hits in all 12 runs, `SCRUB_ZERO_OK`. |
| 13 | D-13 / D-15: Actions enabled, allowed_actions all, read default token; forking true | ✓ VERIFIED (regression) | `actions/permissions` = `true all`; `default_workflow_permissions` = `read`; `allow_forking` true. |

**Score:** 13/13 truths verified (0 present, behavior-unverified)

None of these truths is behavior-dependent in the Step 3 sense: no state transition and no cleanup invariant. Each one is a setting read back from the live API, or file content.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `153-01-SUMMARY.md` | counts-only pre-flip record with `D01 SCOPE rows=42 nonzero=0` | ✓ VERIFIED | unchanged |
| `153-02-SUMMARY.md` | checklist, answer, read-backs, `LOGGED-OUT-HTML 200` | ✓ VERIFIED | unchanged |
| `153-03-SUMMARY.md` | read-back record with `approval_policy=all_external_contributors` | ✓ VERIFIED (record of its time) | Its D-18 line ("agrees with … the **Security** tab", `changed=no`) was true of what Task 3 measured, but it was an incomplete check. That record has been superseded by 8398f99d and by this report. |
| `SECURITY.md` | reporting route matching the public Security tab | ✓ VERIFIED | Line 13 names "Security and quality". 31 lines, headings unchanged. No TBD/FIXME/XXX. |
| `.planning/todos/completed/2026-11-05-make-repo-public-with-license.md` | closed todo, byte-identical | ✓ VERIFIED | blob `86e8207b…` |
| `CLAUDE.md` | exposure bullet with the outcome | ✓ VERIFIED | lines 919–928 |
| `153-04-SUMMARY.md` | D07-PROOF, statuses, pushed sha | ✓ VERIFIED | unchanged |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| SECURITY.md | public Security tab | advisories link + click path | ✓ WIRED | The link returns 302 to sign-in, then the form. The tab label now matches the server-rendered nav. |
| 150-VERIFICATION.md | completed todo | covered_files entry | ✓ WIRED | 1 exact-line hit |
| CLAUDE.md | completed todo | exposure bullet citation | ✓ WIRED | doc-links resolves it in a clean checkout |
| 153-01 → 153-02 | FLIP-HEAD | D01-HEAD = FLIP-HEAD | ✓ WIRED | both `90234628` |
| 153-02 FLIP-DATE | CLAUDE.md, STATE.md, PROJECT.md | 2026-12-24 | ✓ WIRED | PROJECT.md now carries it on line 7 too |
| ci-*.yml | OPS-32 | `workflow_dispatch` only | ✓ WIRED | yq read-back |

### Data-Flow Trace (Level 4)

Not applicable. There is no application code and no dynamic rendering. Nothing under `frontend/`, `backend/`, `.github/` or `docker-compose.yml` changed since `14092b00`.

### Behavioral Spot-Checks (live read-backs, read-only, re-run by this verifier)

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Public, logged out | `curl -s -o /dev/null -w '%{http_code}' https://github.com/jaimegag/futbold` | 200 | ✓ PASS |
| Public, unauth API | `curl -s https://api.github.com/repos/jaimegag/futbold \| jq -r .visibility` | public | ✓ PASS |
| Fork-PR approval | `gh api …/fork-pr-contributor-approval --jq .approval_policy` | all_external_contributors | ✓ PASS |
| Ruleset shape | `gh api …/rulesets/30437147` | `branch\|active\|0\|refs/heads/main\|\|deletion,non_fast_forward` | ✓ PASS |
| Rules on main | `gh api …/rules/branches/main` | deletion,non_fast_forward | ✓ PASS |
| Repo flags, description, topics | `gh api repos/jaimegag/futbold` | as SC4; 15 topics D-17 set | ✓ PASS |
| PVR | `gh api …/private-vulnerability-reporting --jq .enabled` | true | ✓ PASS |
| Advisory form, logged out | `curl -w '%{http_code} %{redirect_url}' …/security/advisories/new` | 302 → login?return_to=…/advisories/new | ✓ PASS |
| Security tab label, logged out | fetched `/security`, nav item | `security-and-quality`, "Security and quality" ×3 | ✓ PASS (matches HEAD SECURITY.md) |
| Public SECURITY.md line 13 | `curl raw.githubusercontent.com/…/main/SECURITY.md` | still "**Security** tab" (origin/main is f127fad6) | ℹ️ INFO, unpushed fix (see below) |
| Run count | `gh api …/actions/runs?per_page=1 --jq .total_count` | 0 | ✓ PASS |
| No force push | `gh api …/activity` | pushes only, no force_push | ✓ PASS |
| Doc-link gate, clean checkout | worktree at a39ee0c7 | 7 passed, 0 failed (17 files) | ✓ PASS |
| Archive policy, clean checkout | same worktree | 11 passed, 0 failed | ✓ PASS |
| Verification status 150 / 151 / 152 | `verification.status --pick status` | passed / passed / passed | ✓ PASS |
| Scrub 0 | `134-measure.py --scope head` ×12 | 0 hits | ✓ PASS |

### Probe Execution

Step 7c: this phase's plans declare no `scripts/*/tests/probe-*.sh`. The plans' `<automated>` read-backs stand in for probes and were re-run above. Four of them pin earlier HEADs by design (D01_OK, CHECKLIST_OK, REPOINT_OK, TODO_MOVED_OK; 153-VALIDATION footnote 1). They were judged against their recorded inputs, which are unchanged since the previous report.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| PUB-04 | 153-01, 153-02 | Public, flipped with explicit approval, logged-out 200 | ✓ SATISFIED | Truths 1, 7, 8 |
| OPS-32 | 153-03 | Fork-PR approval for all outside contributors; dispatch-only workflows | ✓ SATISFIED | Truth 2 |
| OPS-33 | 153-03, 153-04 | `main` ruleset blocks force-push and deletion; ordinary and tag pushes still work | ✓ SATISFIED | Truth 3. The tag half holds by configuration; the first real tag push is at the v7.0 close. |
| OPS-34 | 153-03 | Issues on, discussions off, PVR on | ✓ SATISFIED | Truths 4, 6 |
| OPS-35 | 153-03 | Description and topics set, homepage blank | ✓ SATISFIED | Truth 4 |
| DOC-38 | 153-04 | Live docs no longer call the purge pending; todo in completed/ | ✓ SATISFIED | Truths 5, 9, 10 |

All six IDs are claimed by plan frontmatter. REQUIREMENTS.md rows 59–63 and 66 map exactly these six to Phase 153, all marked `Complete`. No ID is orphaned, and the `Complete` mark on DOC-38 now stands on evidence.

### Prohibitions (judgment-tier; LLM-judge verdicts are non-authoritative)

All 18 verdicts from the previous report still hold. The gap-fix and re-verification commits since `d16054cd` touched only `.planning/PROJECT.md`, `SECURITY.md` and the three VERIFICATION.md files of 150–152. None of them touches the todo, historical records, `frontend/`, `backend/`, `.github/` or `docker-compose.yml`. There was no force-push, no setting change and no hand-written digest: 150–152 read `passed` under recomputation, and this report's digest comes from `verification.fingerprint`. The previous report set none of them as `human_needed`: each was either read back or recorded in a SUMMARY. This report keeps that disposition, and the prohibitions are left unflagged.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `153-03-SUMMARY.md` | 145–146 | D-18 record says the wording agrees, based on the button-label count alone | ℹ️ Info | Point-in-time execution record; superseded by 8398f99d and by this report. Editing it would rewrite the record of what Task 3 measured, so it stays as it is. |
| `.planning/PROJECT.md` | 7 | "stayed private until GitHub Support confirmed the purge (2026-12-17) and went public on 2026-12-24" can be misread as public from 2026-12-17 | ℹ️ Info | The sentence is accurate and names both dates. This is optional wording polish, not a defect. |

No TBD, FIXME or XXX markers in files changed since the previous report.

### Unpushed fix: why it is information, not a gap

Local `main` is 10 commits ahead of `origin/main` (`f127fad6`), and those commits include `8398f99d`. GitHub therefore still serves SECURITY.md line 13 with "**Security** tab". It is information, not a gap or a separate human item, for three reasons:

- The phase's repository deliverable, the corrected file, exists and is committed.
- Pushes are manual by the operator's push policy, and this verifier must not push. The next ordinary push publishes the fix, and the `main` ruleset allows it (fast-forward).
- No reporter is blocked meanwhile. The primary route, line 11's direct link, works logged out (302 to sign-in, then the form). On the live page, "Security and quality" is still visibly the tab whose name starts with "Security".

It is folded into the one harvested human check, which is to be run after that push. That single browser pass confirms both the rendered labels and the published wording.

### Human Verification Required

1. **Logged-out Security tab route (harvested from 153-03-PLAN Task 3 `<human-check>`)**
   - **Test:** WHERE: after the next ordinary push of main, a private (logged-out) browser window at desktop width. Open https://github.com/jaimegag/futbold/blob/main/SECURITY.md and confirm line 13 reads "**Security and quality** tab". Then open https://github.com/jaimegag/futbold, click the Security and quality tab, then Report a vulnerability.
   - **Expected:** The tab and the button carry exactly the words SECURITY.md line 13 puts in bold; the button leads to sign-in and then to the private report form at /security/advisories/new; no step offers a public issue for a vulnerability.
   - **Why human:** It is a visual check of GitHub-rendered labels, and the tab may render client-side. The verifier's fetched HTML already agrees: `security-and-quality` / "Security and quality" / "Report a vulnerability".

### Gaps Summary

There are no gaps. The three previous gaps are closed:

1. SECURITY.md line 13 names "Security and quality" (8398f99d). It matches the live server-rendered tab.
2. PROJECT.md line 7 states that the purge was confirmed and the repo went public (8398f99d). The remaining purge-pending sentences in PROJECT.md are dated history that D-09 keeps.
3. Phases 150, 151 and 152 read `passed` at HEAD, through real re-verifications (311b5a2a, f413e731, a39ee0c7).

Every live GitHub setting re-reads as before. Status is `human_needed` only because the Plan 03 browser check is still open, and Step 8 requires it to be harvested. Run it after the operator's push.

---

_Verified: 2026-12-24T18:10:00Z_
_Verifier: Claude (gsd-verifier)_
