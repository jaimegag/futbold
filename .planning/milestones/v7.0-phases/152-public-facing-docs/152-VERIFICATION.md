---
phase: 152-public-facing-docs
verified: 2026-12-24T22:00:52Z
status: passed
score: 18/18 must-haves verified
covered_files:
  - .planning/milestones/v7.0-phases/152-public-facing-docs/152-01-PLAN.md
  - .planning/milestones/v7.0-phases/152-public-facing-docs/152-01-SUMMARY.md
  - .planning/milestones/v7.0-phases/152-public-facing-docs/152-02-PLAN.md
  - .planning/milestones/v7.0-phases/152-public-facing-docs/152-02-SUMMARY.md
  - .planning/milestones/v7.0-phases/152-public-facing-docs/152-03-PLAN.md
  - .planning/milestones/v7.0-phases/152-public-facing-docs/152-03-SUMMARY.md
  - README.md
  - SECURITY.md
  - docker-compose.yml
  - scripts/__tests__/README.md
  - scripts/__tests__/doc-links.test.sh
covered_digest: "v4:sha256:df43386544cc1d348e40fa01be8772ae040d0fe5e6f3d25967340cb286915c6a"
covered_files_note: "Paths repointed to .planning/milestones/v7.0-phases/ after the v7.0 archive move and re-fingerprinted; every covered file is byte-identical to its state at commit a39ee0c7, which wrote the previous digest. No .planning/REQUIREMENTS.md, ROADMAP.md or STATE.md."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 17/17
  reason: "report read stale: commit 8398f99d (Phase 153 gap fix) changed SECURITY.md line 13 from **Security** to **Security and quality**"
  gaps_closed:
    - "Previously deferred to Phase 153: the private vulnerability reporting route is live. The repository is public and `gh api repos/jaimegag/futbold/private-vulnerability-reporting` returns {\"enabled\":true}"
  gaps_remaining: []
  regressions: []
---

# Phase 152: Public-Facing Docs Verification Report

**Phase Goal:** A stranger who lands on the repository can tell what Futbold is, try it on synthetic data and report a vulnerability privately, and nothing they read refers to the real team.
**Verified:** 2026-12-24T22:00:52Z (HEAD 8398f99d)
**Status:** passed
**Re-verification:** Yes. The previous report (passed after UAT 3/3, HEAD 551819b1) read `stale` because a covered file changed.

## What changed since the previous verification

Since 551819b1, two non-planning files changed. Inside this phase's directory, only `152-CONTEXT.md` (a todo path repoint), `152-UAT.md` and the report itself changed.

- **SECURITY.md line 13** (8398f99d): "open the repository's **Security** tab" became "open the repository's **Security and quality** tab". This is the only change to a covered file.
- **CLAUDE.md** (16a0698e and c067637c, Phase 153): the "Git history" section only. CLAUDE.md is not one of this phase's artifacts and is not covered. It still reads 0 / 0 on the scrub (below).
- `git diff --quiet 551819b1 HEAD -- README.md docker-compose.yml scripts frontend backend docs/images` is clean, so every README, compose and suite truth below holds byte-for-byte from the previous verification. Each was spot-checked again.

**Is the new wording correct?** Yes. It was checked against the live public repository, read-only:
- `https://github.com/jaimegag/futbold` serves the tab as `data-tab-item="security-and-quality"`, and the nav JSON on `/security` carries `"label":"Security and quality","href":"/jaimegag/futbold/security"`. The old literal `**Security**` would now name a tab that does not exist under that label.
- The `/security` page has a **Report a vulnerability** button and renders SECURITY.md as the repository's policy.
- `gh api repos/jaimegag/futbold` returns `visibility: public`. `gh api repos/jaimegag/futbold/private-vulnerability-reporting` returns `{"enabled":true}`.
- The direct link `.../security/advisories/new` sends a signed-out visitor to a GitHub sign-in that returns to the form (HTTP 200 after the redirect). That is GitHub's normal behavior: reporting requires an account.

So the private-reporting instructions are correct and complete at HEAD: a direct link, the click path in words matching the live UI, and a "no public issue" line.

**The plan-time check SEC_CORE_OK no longer matches. This is expected, not a regression.** It greps for the literal `**Security**`, which was written for the file as it was. Re-run as written, everything passes except that one grep (`grep -cF '**Security**'` = 0). Re-run with `**Security and quality**` substituted, with every other condition unchanged (advisories link, bold `**Report a vulnerability**`, public-issue sentence, `` `main` ``, zero email-shaped strings, all three scan-set edits), it prints `SEC_CORE_ADAPTED_OK`. SEC_FULL_OK passes as written.

**Push state (information only, not a gap).** Local `main` is 7 commits ahead of `origin/main` (f127fad6), and 8398f99d is one of them. The SECURITY.md that GitHub serves publicly today still reads "**Security** tab". The direct link works and is the primary route, so a reporter can still report privately. The corrected click-path wording reaches strangers on the operator's next push. Push is manual by policy, so this verifier did not push.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC-1 / SEC-06 / D-15: root SECURITY.md routes reporters to GitHub private vulnerability reporting through a direct link, gives the click path in words, and says not to use a public issue | ✓ VERIFIED | SECURITY.md:11 absolute link to `https://github.com/jaimegag/futbold/security/advisories/new`; :13 "**Security and quality** tab, then click **Report a vulnerability**", both labels confirmed against the live UI; :15 no public issue or PR. SEC_CORE_ADAPTED_OK |
| 2 | SEC-06 / D-12: only `main` is supported, and fixes land on `main` | ✓ VERIFIED | SECURITY.md:7 |
| 3 | SEC-06 / D-13: no email address or mail link; one maintainer, best effort, no SLA, no bounty, no CVE or advisory promise | ✓ VERIFIED | email-shape grep 0, `mailto:` 0; :25 |
| 4 | D-11: scope is this repo's code, there is no public demo, the file invites no testing of deployments and names no host | ✓ VERIFIED | :19, :21 (links `README.md#try-it`, and the anchor exists at README.md:46); `run.app` 0 |
| 5 | D-14: the known non-issues are each true in code | ✓ VERIFIED | Unchanged since the previous verification, which checked every claim against the source (application.yml, application-local.yml, application-prod.yml, ManagerProperties/RequiredProperty, PlayerViewService/Interceptor/Controller, security-scan jobs, backend/Dockerfile). `git diff --quiet 551819b1 HEAD -- backend scripts .github` shows nothing those claims rest on has changed. SEC_FULL_OK |
| 6 | D-19: SECURITY.md is in doc-links' SCAN_FILES, and the suite is green in a clean checkout | ✓ VERIFIED | doc-links.test.sh:135 loop line present. Fresh worktree of 8398f99d: `scan set is non-empty (17 files)`, `extracted 168 concrete paths`, `Results: 7 passed, 0 failed`; worktree removed. It was 16 files at 551819b1; the extra file is a pending todo filed by Phase 153 |
| 7 | SC-2 / DOC-37 / D-06: README opens as a self-hosted single-team app run by its manager, with no team knowledge needed and no age group | ✓ VERIFIED | README.md:3 |
| 8 | D-07: README line 5 is the maintenance line | ✓ VERIFIED | README.md:5 |
| 9 | D-08: manual entry is stated and SubTime import is optional | ✓ VERIFIED | README.md:3 (unchanged since 551819b1) |
| 10 | D-09: no GSD phase or decision id; headings and technical sections unchanged except the planned Try It | ✓ VERIFIED | `grep -cE 'Phase [0-9]|\bD-[0-9]{2}\b' README.md` = 0; README unchanged since the previous verification, which diffed it against a00a6305 |
| 11 | D-10: the Spring Boot badge reads 3.5, matching the pom | ✓ VERIFIED | README.md:7 `Spring_Boot-3.5-`; backend/pom.xml parent 3.5.16 |
| 12 | Rule 2(b): the First Login viewer sentence matches the code | ✓ VERIFIED | README unchanged since 551819b1; application-local.yml unchanged |
| 13 | SC-3 / DOC-37 / D-05 / D-16: README has a Try It path on synthetic data via `scripts/seed-demo.sh`, proven end to end | ✓ VERIFIED | `## Try It` at :46, between Screenshots :32 and Prerequisites :80. The behavioral proof is the recorded run (`local/152/commands-run.txt`, `seed-output.txt` present), operator-approved on 2026-12-23 and re-confirmed in UAT test 1 (152-UAT.md, pass). README, the seed script and the compose file are unchanged since then, so the proof still covers HEAD |
| 14 | D-01: the existing Compose file and dev-mode backend/frontend are used; the seed files are unchanged | ✓ VERIFIED | `git diff --quiet a00a6305 HEAD -- scripts/seed-demo.sh scripts/seed-demo.sql` clean; the compose comment-only deviation (WR-03) was accepted in UAT test 3 |
| 15 | D-02 / D-03 / D-04: step order, `VITE_TEAM_NAME='Riverbend FC' npm run dev` with no env file, one cleanup line, and a re-seed resets | ✓ VERIFIED | README unchanged since 551819b1, where :52-77 were verified |
| 16 | D-17: the proof was isolated and torn down cleanly | ✓ VERIFIED | carried from the previous verification; nothing has changed it since |
| 17 | SC-4 / D-18: neither README nor SECURITY.md refers to the real team | ✓ VERIFIED | Re-run at HEAD, counts only: README.md narrow 0 / broad 0, SECURITY.md 0 / 0, docker-compose.yml 0 / 0, and CLAUDE.md (changed by Phase 153) 0 / 0 |
| 18 | D-20: nothing under frontend/, backend/ or docs/images/ changed | ✓ VERIFIED | `git diff --quiet a00a6305 HEAD -- frontend backend docs/images` clean |

**Score:** 18/18 truths verified (0 present, behavior-unverified)

Truth 1 now also covers the item the previous report deferred to Phase 153: the reporting route is live (public repo, private vulnerability reporting enabled). That deferral is closed.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `SECURITY.md` | solo-maintainer policy, `## Reporting a vulnerability` | ✓ VERIFIED | 31 lines; five `##` headings in plan order |
| `scripts/__tests__/doc-links.test.sh` | SECURITY.md in SCAN_FILES | ✓ VERIFIED | loop line and header-comment line present |
| `scripts/__tests__/README.md` | scan-set list names SECURITY.md | ✓ VERIFIED | `` `README.md`, `SECURITY.md` `` present; ci-wiring 41 == README |
| `README.md` | outsider opening, badge, First Login fix, `## Try It` | ✓ VERIFIED | truths 7–15 |
| `local/152/commands-run.txt`, `local/152/seed-output.txt` | untracked proof evidence | ✓ VERIFIED | present |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| doc-links.test.sh | SECURITY.md | first SCAN_FILES loop | ✓ WIRED | clean-worktree run green; scan set 17 files |
| SECURITY.md | GitHub private vulnerability reporting | advisories link and click path | ✓ WIRED | `enabled: true`; the tab label and button match the live UI |
| SECURITY.md | scripts/security-scan.sh, application-local.yml | cited paths | ✓ WIRED | they resolve in a clean checkout |
| SECURITY.md | README.md#try-it | Scope link | ✓ WIRED | heading at README.md:46 |
| README.md | backend/pom.xml | badge version | ✓ WIRED | 3.5 ↔ 3.5.16 |
| README.md | scripts/seed-demo.sh | `/tmp/scripts/seed-demo.sh` | ✓ WIRED | unchanged since the proof |
| README.md | frontend/vite.config.ts | /api proxy, so no env file is needed | ✓ WIRED | unchanged since the proof |

### Data-Flow Trace (Level 4)

Not applicable. This is a docs-only phase. The Try It data flow is covered by the recorded proof (truth 13).

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| SECURITY.md plan-time core check, as written | SEC_CORE_OK chain | only `grep -F '**Security**'` misses (0), because the label changed | expected miss (point-in-time literal) |
| SECURITY.md core check with the live label | same chain, `**Security and quality**` | SEC_CORE_ADAPTED_OK | ✓ PASS |
| SECURITY.md full check | SEC_FULL_OK chain | SEC_FULL_OK | ✓ PASS |
| Scrub, counts only | `python3 -I local/134-measure.py --scope head --where <f> [--broad]` | README, SECURITY, docker-compose and CLAUDE.md: all 0 | ✓ PASS |
| doc-links in a clean checkout | throwaway worktree of 8398f99d | 17 files, 168 paths, 7 passed / 0 failed | ✓ PASS |
| README screenshot wiring | `bash scripts/__tests__/seed-demo.test.sh` (same worktree) | 61 passed, 61 == README | ✓ PASS |
| Suite filenames documented | `bash scripts/__tests__/ci-wiring.test.sh` (same worktree) | 41 passed, 41 == README | ✓ PASS |
| Reporting route live | `gh api repos/jaimegag/futbold/private-vulnerability-reporting` | `{"enabled":true}`; repo `visibility: public` | ✓ PASS |
| Live tab label | read-only fetch of the repo and `/security` pages | `security-and-quality` / "Security and quality"; **Report a vulnerability** button present | ✓ PASS |

The worktree was removed afterwards, and `git worktree list` shows only the main worktree.

### Probe Execution

Not applicable. The phase declares no `scripts/*/tests/probe-*.sh` probe.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| SEC-06 | 152-01 | Root SECURITY.md directs reporters to GitHub private vulnerability reporting, no email, `main` supported | ✓ SATISFIED | truths 1–6; the route is now live |
| DOC-37 | 152-02, 152-03 | README reads right for an outsider: what the app is, a try-it path on synthetic data, no real-team reference | ✓ SATISFIED | truths 7–17 |

REQUIREMENTS.md maps only SEC-06 and DOC-37 to Phase 152, and both are claimed. No requirement is orphaned.

### Prohibitions

All 18 judgment-tier prohibitions were resolved by a human in UAT test 3 (152-UAT.md, pass), including acceptance of the WR-03 docker-compose.yml comment change. The one post-UAT change, SECURITY.md line 13, breaks none of them. It adds no email or mail link, no host, and no real-team reference (scrub 0 / 0), and touches nothing under frontend/ or backend/.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| scripts/__tests__/doc-links.test.sh | 194, 213, 238-240 | `MOVED_TODOS` (TODO match) | ℹ️ Info | a variable name that predates this phase, not a debt marker |

There are no TBD, FIXME or XXX markers in any covered file.

### Human Verification Required

None outstanding. The three items from the previous report passed UAT on 2026-12-24 (152-UAT.md, 3/3). The only new judgment, whether "Security and quality" is the right label, was settled against the live GitHub UI.

### Gaps Summary

There are no gaps. The staleness came from one deliberate wording fix to SECURITY.md that makes the click path match GitHub's renamed tab. The fix is correct against the live public repository, where private vulnerability reporting is enabled. Every other covered file is byte-identical to the previous verification, and the phase's suites are green in a clean checkout. One operator note: the fix is not yet pushed (origin/main is f127fad6), so the public copy of SECURITY.md shows the old tab label until the next push.

---

_Verified: 2026-12-24T22:00:52Z_
_Verifier: Claude (gsd-verifier)_
