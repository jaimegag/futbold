---
phase: 156-settings-first-public-deploy-live-checks
verified: 2026-12-30T01:33:00Z
status: passed
score: 20/20 must-haves verified
covered_files:
  - .planning/phases/156-settings-first-public-deploy-live-checks/156-01-PLAN.md
  - .planning/phases/156-settings-first-public-deploy-live-checks/156-01-SUMMARY.md
  - .planning/phases/156-settings-first-public-deploy-live-checks/156-02-PLAN.md
  - .planning/phases/156-settings-first-public-deploy-live-checks/156-02-SUMMARY.md
  - .planning/phases/156-settings-first-public-deploy-live-checks/156-03-PLAN.md
  - .planning/phases/156-settings-first-public-deploy-live-checks/156-03-SUMMARY.md
  - .planning/phases/156-settings-first-public-deploy-live-checks/156-CONTEXT.md
  - .planning/phases/156-settings-first-public-deploy-live-checks/156-REVIEW-DISPOSITION.md
  - .planning/todos/completed/2026-12-24-app-hardening-after-public-source.md
  - .planning/todos/completed/2026-12-24-audit-first-public-deploy-log-and-short-retention.md
  - docs/CLOUD-RUN-SETUP.md
covered_digest: "v4:sha256:85260424c7058ab8c435eae031972c9ea16b2d40af1da388b30f6543ab00ce50"
covered_files_note: "PROJECT.md, REQUIREMENTS.md, ROADMAP.md and STATE.md are left out on purpose; evidence from them is in the body."
behavior_unverified: 0
overrides_applied: 0
---

# Phase 156: Settings, First Public Deploy & Live Checks Verification Report

**Phase Goal:** The hardened code is live, its first public run log is known to leak nothing, run logs expire
in 7 days, a pushed secret is caught, and the live passwords, player links, session cookie and CORS are
confirmed.
**Verified:** 2026-12-30T01:33:00Z, at `23f04191`
**Status:** passed, with one non-blocking defect to fix before the phase closes (see Anti-Patterns)
**Re-verification:** No, initial verification

"Read now" means the verifier ran the read-only command itself. "Backend request log" means the live backend's
own request log, read as method, route class, status and time, with addresses reduced to labels. No login was
attempted, and nothing was pushed, dispatched or changed.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 (OPS-36, OPS-37, D-01): retention reads 7 days, scanning and push protection read enabled, every alert triaged | VERIFIED | Read now: 7, enabled, enabled, 0 open and 0 resolved alerts. Two runs exist since the flip, both from this phase. The 7 days before the first dispatch are from the records of 156-01, 156-02 and the ROADMAP note |
| 2 | SC2 (OPS-38): an approved run on a commit with `bab25d2a` and Phases 154 and 155 is green in all five jobs, deploys, and its log reads 0 | VERIFIED | Read now: run 2 on `f5abb712`, five jobs `success`. Both services serve 100% of traffic from their latest revision, created during that run's deploy job. A fresh download of the log is byte-identical to the audited copy and reads `AUDIT: CLEAN`, 0 private values |
| 3 | SC3 (SEC-09, D-02, D-03): both live passwords confirmed or rotated, and the record says only that | VERIFIED | The operator rotated both. Read now, metadata only: the newest version of each is enabled, was created after the recorded start of the check and before the live backend revision, which mounts both at `latest`. The records say `rotated` and no more |
| 4 | SC4 (SEC-10, D-13): regenerating stops the first link at once and the second works, on a player with no earlier link | VERIFIED | `live.txt`, and the backend request log in order: 404 for the player's existing link, link created, token request 200, link regenerated, first token 401, new token 200 |
| 5 | SC5 (SEC-11, D-15): the live cookie is Secure, HttpOnly and SameSite=None | VERIFIED | Read by the operator in the browser. `application-prod.yml` sets `secure: true` and `same-site: none` |
| 6 | D-10: one command audits by counts only, covers every private value and live host, and must count a planted copy of each | VERIFIED | Helper read in full: hosts come from gcloud on every use, and a missed label ends in COULD NOT RUN. Five audits now each read `expected=41 counted=41` |
| 7 | D-10: it reads CLEAN on a clean log and LEAK on a known leaking one | VERIFIED | Run now on the leaking Phase 150 log: LEAK, total 27. The clean Phase 150 result is from `proof-clean.txt` |
| 8 | D-04: passwords go through a hidden prompt, in the runbook too, before the deploy | VERIFIED | `docs/CLOUD-RUN-SETUP.md` lines 164, 206 and 607. `PROMPT_OK` in bash and zsh. The old forms count 0 |
| 9 | D-05: 19 gates green on one commit, and no shipped file changed before the deploy | VERIFIED | `gates.txt`: 19 of 19 `exit=0` on `f00c80c6`, not re-run. Outside `.planning/`, `f00c80c6` and the deployed `f5abb712` are identical, and CI ran the same four gate jobs green. Only the runbook changed afterwards (`7e3c4cfc`) |
| 10 | D-05, D-06, D-09: one yes on the checklist came before the push and the dispatch | VERIFIED | The session record and 156-02-SUMMARY give both answers. GitHub dates the push 03:04:42 UTC and run 1 03:05:12 UTC |
| 11 | D-07: `main` was pushed first, as a fast-forward, and the run's commit is the pushed one | VERIFIED | Read now: an ordinary push of 45 commits, origin/main equals `f5abb712`, and both runs have it as `headSha` |
| 12 | D-01: the settings were read again after the push and before each dispatch | VERIFIED | From 156-02-SUMMARY and the run 2 checklist, written 03:12 UTC, before run 2 at 03:16. Nothing now contradicts it: no alert in any state |
| 13 | D-08, D-10: every run was audited when it ended and before the next one | VERIFIED | Two runs. Run 1 ended 03:10, its audit file dates from 03:12, run 2 started 03:16:30. Fresh downloads of both logs are identical to the audited copies, hold every job that ran, and read CLEAN |
| 14 | D-12: `test-backend` is green on a commit containing `bab25d2a` | VERIFIED | Read now: `success` in both runs, and `bab25d2a` is an ancestor. Run 2 shows 224 unit and 130 integration tests, 0 failures, 0 skipped |
| 15 | D-08, D-11: no run without its own yes, and a leaking run would be deleted | VERIFIED | Exactly two runs, both attempt 1, so no "Re-run jobs". Two answers on record. Neither log leaked, so no deletion was due |
| 16 | D-14: a replaced, an unknown and a malformed token get the same 401 INVALID_TOKEN | VERIFIED | Unknown and malformed compared now: same status and body. The replaced token's match is from `live.txt`, and the request log shows its 401 |
| 17 | D-16: CORS allows the frontend with credentials and nothing foreign, and the list holds only the frontend | VERIFIED | Run now: preflight and plain request for both origins. Own origin allowed with credentials; foreign one 403 with no allow-origin header. One configured entry, a frontend host |
| 18 | D-17: from the Mac over IPv4, five wrong logins answered 401 and the sixth 429 despite a fresh forged address | VERIFIED | Backend request log: 401 five times, then 429, from one IPv4 client. The script gives requests three to six four different forged addresses |
| 19 | D-18, D-19: the manager logged in on a phone while the Mac was refused, and this check came last | VERIFIED | Backend request log: a phone client on another address got 200, and seven seconds later the Mac still got 429. All link checks came earlier |
| 20 | D-22: both todos hold results and are in `completed/`, live citations point there, doc-links is green | VERIFIED | `TODOS_MOVED` holds, no live citation of the old paths. In a clean checkout of `23f04191`: doc-links 7 passed, archive-policy 11, identity-scrub 45, 0 failed |

**Score:** 20/20 truths verified (0 present, behavior-unverified)

Truth 2 against the wording "one run": there were two. Run 1 failed in `security-scan` with COULD NOT RUN and
deployed nothing. It was audited first, nothing was changed, and run 2 had its own yes. That is the D-08 path.

### Prohibitions

All eight are judgment-tier and `unresolved` in the plans. The verdicts are the verifier's own and are not a
human sign-off. Each rests on something observed, so none was sent to a human; the reports of Phases 154 and
155 did the same.

| # | Must not | Verdict | Based on |
|---|----------|---------|----------|
| 1 | Ask for, print or record a live password, its length or a hint | Holds | The records hold one word for each |
| 2 | Claim that the git history was searched | Holds | Both records say that no tool searched it |
| 3 | Start a second run without a new yes | Holds | Two runs, two answers, no second attempt |
| 4 | Call a log clean when the audit could not run or a job is missing | Holds | Every job that ran is in both logs, 41 of 41 labels counted |
| 5 | Use a push-protection bypass | Holds | The push went through without a block, and there is no alert in any state |
| 6 | Print or record a token, link, player's name, cookie value or live host | Holds for the records | The audit of all phase files, both todos and all unpushed commits reads 0. The terminal output of the session was not re-read |
| 7 | Choose the player, or regenerate a link in use | Holds | The chosen player had no link before (404) |
| 8 | Start the wrong logins before the warning and the go | Holds | The session record has the operator's yes before the first wrong login |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `docs/CLOUD-RUN-SETUP.md` | Hidden prompt in A-4 and C-2, database password in a variable in C-1 | VERIFIED | Substantive. The C-1 Step 3 command was run with a stub in bash and zsh: kept after a failure, cleared after a success, nothing added when empty |
| `156-02-SUMMARY.md` | Checklist, answers, one line per run | VERIFIED | Matches GitHub on both runs |
| Both todos in `completed/` | Results as pass or fail | VERIFIED | Moved as renames in `f502cdab` |

### Key Link Verification

| From | To | Status | Details |
|------|----|--------|---------|
| Runbook | `ci-cloudrun.yml` | WIRED | The live revision mounts both passwords at `latest` |
| `ci-cloudrun.yml` | `scripts/security-scan.sh` | WIRED | `deploy` was skipped in run 1 when the scan was red |
| `ci-cloudrun.yml` | `LoginThrottle.java` | WIRED | The lock answers live |
| `AuthController.java` | `LoginThrottle.java` | WIRED | `tryAcquire(getRemoteAddr())`, proven behind Cloud Run by truths 18 and 19 |
| `ROADMAP.md` | the completed todo | WIRED | Cited at the new path |

Data-flow trace: not applicable, the phase adds no rendered data. Probes: none declared.

### Behavioral Spot-Checks

| Behavior | Result | Status |
|----------|--------|--------|
| Frontend login page and `/api/auth/me` | 200 and 401 | PASS |
| `CORS_OK`, `ORIGINS_OK`, `TOKENS_OK`, `PROMPT_OK` | all printed | PASS |
| Audit of both runs' annotations and check output, which are public too | 0 private values | PASS |
| Workflow artifacts | 0 exist | PASS |

### Requirements Coverage

All six IDs are claimed by exactly one plan, are mapped to Phase 156 in REQUIREMENTS.md, and read Complete
there. None is orphaned.

| Requirement | Source Plan | Status | Evidence |
|-------------|-------------|--------|----------|
| OPS-36 | 156-01 | SATISFIED | Truths 1, 12 |
| OPS-37 | 156-01 | SATISFIED | Truths 1, 12 |
| OPS-38 | 156-02 | SATISFIED | Truths 2, 10, 11, 13, 14, 15 |
| SEC-09 | 156-01 | SATISFIED | Truths 3, 8 |
| SEC-10 | 156-03 | SATISFIED | Truths 4, 16 |
| SEC-11 | 156-03 | SATISFIED | Truths 5, 17, 18, 19 |

### Anti-Patterns Found

| File | Pattern | Severity | Impact |
|------|---------|----------|--------|
| `156-01-SUMMARY.md.masked`, `156-02-SUMMARY.md.masked` (phase directory) | Scratch output of the audit helper, committed by accident in `f5abb712` and `d2c5ef61` | Warning, not blocking | No leak: each is byte-identical to its SUMMARY, and the audit of the directory reads 0. The first is already on GitHub. The plans call the helper's output untracked. CLAUDE.md rule 2(b) says to fix it in this phase: `git rm` both. They are not covered files, so removing them does not make this report stale |

No debt marker is in the runbook. Both review findings (WR-01, WR-02) are fixed in `7e3c4cfc`, which is local
and not pushed.

**Notes, no action required by a must-have:**

- The replaced password versions are still enabled in Secret Manager, two for the manager and one for the
  viewer. The live revision does not use them. CONTEXT accepts the older manager version; disabling the
  others is the operator's choice.
- The phone's first login attempt answered 401 and the second 200. 156-03-SUMMARY does not mention the first.
  The plan treats it as a typo, and it does not change the result.
- The three Active items in PROJECT.md move to Validated at the phase close, as planned.

### Decision Coverage

All trackable CONTEXT.md decisions are honored by shipped artifacts (19 of 19).

### Test Quality Audit

The phase adds no test. The integration tests behind SEC-10 and SEC-11 ran in CI with 0 skipped.

### Human Verification Required

None. The checks that need a person were done by the operator during the phase, and the backend request log
agrees with those it can show (link, lock, phone login).

### Gaps Summary

None. The goal is achieved. Remove the two `.masked` files before the phase closes.

---

_Verified: 2026-12-30T01:33:00Z_
_Verifier: Claude (gsd-verifier)_
