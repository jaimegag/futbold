---
phase: 156-settings-first-public-deploy-live-checks
verified: 2026-12-30T01:52:42Z
status: passed
score: 20/20 must-haves verified
covered_files:
  - .planning/milestones/v7.1-phases/156-settings-first-public-deploy-live-checks/156-01-PLAN.md
  - .planning/milestones/v7.1-phases/156-settings-first-public-deploy-live-checks/156-01-SUMMARY.md
  - .planning/milestones/v7.1-phases/156-settings-first-public-deploy-live-checks/156-02-PLAN.md
  - .planning/milestones/v7.1-phases/156-settings-first-public-deploy-live-checks/156-02-SUMMARY.md
  - .planning/milestones/v7.1-phases/156-settings-first-public-deploy-live-checks/156-03-PLAN.md
  - .planning/milestones/v7.1-phases/156-settings-first-public-deploy-live-checks/156-03-SUMMARY.md
  - .planning/milestones/v7.1-phases/156-settings-first-public-deploy-live-checks/156-CONTEXT.md
  - .planning/milestones/v7.1-phases/156-settings-first-public-deploy-live-checks/156-REVIEW-DISPOSITION.md
  - .planning/todos/completed/2026-12-24-app-hardening-after-public-source.md
  - .planning/todos/completed/2026-12-24-audit-first-public-deploy-log-and-short-retention.md
  - docs/CLOUD-RUN-SETUP.md
covered_digest: "v4:sha256:1539d0069ddb915e4166b86899fd4429c32b9364d15723be2dcb6169a9c05b4a"
covered_files_note: "PROJECT.md, REQUIREMENTS.md, ROADMAP.md and STATE.md are left out on purpose; evidence from them is in the body. Later, paths repointed after the v7.1 archive move and re-fingerprinted; every covered file is byte-identical to 859492b0, the commit that wrote the previous digest."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 20/20
  previous_verified: 2026-12-30T01:33:00Z
  reason: "docs/CLOUD-RUN-SETUP.md changed in c28a66df and 161a208e (quick task 261229-sv3), so the report read stale"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 156: Settings, First Public Deploy & Live Checks Verification Report

**Phase Goal:** The hardened code is live, its first public run log is known to leak nothing, run logs expire
in 7 days, a pushed secret is caught, and the live passwords, player links, session cookie and CORS are
confirmed.
**Verified:** 2026-12-30T01:52:42Z, at `d7101847`
**Status:** passed
**Re-verification:** Yes. The first verification was at 2026-12-30T01:33:00Z, at `23f04191`: passed, 20/20

**What changed since:** of the 11 covered files, only `docs/CLOUD-RUN-SETUP.md` differs from `331b07ba`, the commit
that wrote the first digest. Both commits belong to quick task 261229-sv3 and touch only A-4. `c28a66df` says that
all eleven secrets must exist and adds a note on deploying without R2; `161a208e` corrects that note. Outside
`.planning/`, only `README.md` and `backend/README.md` changed besides, also in `161a208e`. Truths 8, 9 and 20,
prohibitions 1 and 6, the runbook artifact and its key link were verified again in full. The other rows got a
regression check at `1d7e4b3f`, and their evidence is kept: no code, script or workflow changed after it.

"Re-read" and "Re-run" mean this re-verification did it. "Read now" and "Run now" are the first verifier's own
commands, kept and not repeated unless the row says so. "Backend request log" means the live backend's
own request log, read as method, route class, status and time, with addresses reduced to labels. No login was
attempted in either verification, and nothing was pushed, dispatched or changed.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 (OPS-36, OPS-37, D-01): retention reads 7 days, scanning and push protection read enabled, every alert triaged | VERIFIED | Read now: 7, enabled, enabled, 0 open and 0 resolved alerts. Two runs exist since the flip, both from this phase. The 7 days before the first dispatch are from the records of 156-01, 156-02 and the ROADMAP note. Re-read: the same settings, 0 alerts and two runs |
| 2 | SC2 (OPS-38): an approved run on a commit with `bab25d2a` and Phases 154 and 155 is green in all five jobs, deploys, and its log reads 0 | VERIFIED | Read now: run 2 on `f5abb712`, five jobs `success`. Both services serve 100% of traffic from their latest revision, created during that run's deploy job. A fresh download of the log is byte-identical to the audited copy and reads `AUDIT: CLEAN`, 0 private values. Re-read: the job results and 100% of backend traffic on the latest revision. The log was not downloaded again |
| 3 | SC3 (SEC-09, D-02, D-03): both live passwords confirmed or rotated, and the record says only that | VERIFIED | The operator rotated both. Read now, metadata only: the newest version of each is enabled, was created after the recorded start of the check and before the live backend revision, which mounts both at `latest`. The records say `rotated` and no more. Re-read, metadata only: the same versions and mounts |
| 4 | SC4 (SEC-10, D-13): regenerating stops the first link at once and the second works, on a player with no earlier link | VERIFIED | `live.txt`, and the backend request log in order: 404 for the player's existing link, link created, token request 200, link regenerated, first token 401, new token 200 |
| 5 | SC5 (SEC-11, D-15): the live cookie is Secure, HttpOnly and SameSite=None | VERIFIED | Read by the operator in the browser. `application-prod.yml` sets `secure: true` and `same-site: none` |
| 6 | D-10: one command audits by counts only, covers every private value and live host, and must count a planted copy of each | VERIFIED | Helper read in full: hosts come from gcloud on every use, and a missed label ends in COULD NOT RUN. Five audits now each read `expected=41 counted=41` |
| 7 | D-10: it reads CLEAN on a clean log and LEAK on a known leaking one | VERIFIED | Run now on the leaking Phase 150 log: LEAK, total 27. The clean Phase 150 result is from `proof-clean.txt` |
| 8 | D-04: passwords go through a hidden prompt, in the runbook too, before the deploy | VERIFIED | `docs/CLOUD-RUN-SETUP.md` lines 164, 213 and 614, untouched by `c28a66df` and `161a208e`. Re-run: `PROMPT_OK` in bash and zsh, and the old forms count 0. The deploy order is kept evidence |
| 9 | D-05: 19 gates green on one commit, and no shipped file changed before the deploy | VERIFIED | `gates.txt`: 19 of 19 `exit=0` on `f00c80c6`, not re-run. Outside `.planning/`, `f00c80c6` and the deployed `f5abb712` are identical, and CI ran the same four gate jobs green. Re-run: from `f5abb712` to `d7101847` only the runbook and two READMEs differ outside `.planning/`, all changed after the deploy |
| 10 | D-05, D-06, D-09: one yes on the checklist came before the push and the dispatch | VERIFIED | The session record and 156-02-SUMMARY give both answers. GitHub dates the push 03:04:42 UTC and run 1 03:05:12 UTC |
| 11 | D-07: `main` was pushed first, as a fast-forward, and the run's commit is the pushed one | VERIFIED | Read now: an ordinary push of 45 commits, origin/main equals `f5abb712`, and both runs have it as `headSha`. Re-read: origin/main and both runs are still at that commit |
| 12 | D-01: the settings were read again after the push and before each dispatch | VERIFIED | From 156-02-SUMMARY and the run 2 checklist, written 03:12 UTC, before run 2 at 03:16. Nothing now contradicts it: no alert in any state |
| 13 | D-08, D-10: every run was audited when it ended and before the next one | VERIFIED | Two runs. Run 1 ended 03:10, its audit file dates from 03:12, run 2 started 03:16:30. Fresh downloads of both logs are identical to the audited copies, hold every job that ran, and read CLEAN |
| 14 | D-12: `test-backend` is green on a commit containing `bab25d2a` | VERIFIED | Read now: `success` in both runs, and `bab25d2a` is an ancestor. Run 2 shows 224 unit and 130 integration tests, 0 failures, 0 skipped |
| 15 | D-08, D-11: no run without its own yes, and a leaking run would be deleted | VERIFIED | Exactly two runs, both attempt 1, so no "Re-run jobs". Two answers on record. Neither log leaked, so no deletion was due |
| 16 | D-14: a replaced, an unknown and a malformed token get the same 401 INVALID_TOKEN | VERIFIED | Unknown and malformed compared now: same status and body. The replaced token's match is from `live.txt`, and the request log shows its 401. Not repeated |
| 17 | D-16: CORS allows the frontend with credentials and nothing foreign, and the list holds only the frontend | VERIFIED | Run now: preflight and plain request for both origins. Own origin allowed with credentials; foreign one 403 with no allow-origin header. One configured entry, a frontend host. Re-run for the plain request only: same result for both origins |
| 18 | D-17: from the Mac over IPv4, five wrong logins answered 401 and the sixth 429 despite a fresh forged address | VERIFIED | Backend request log: 401 five times, then 429, from one IPv4 client. The script gives requests three to six four different forged addresses |
| 19 | D-18, D-19: the manager logged in on a phone while the Mac was refused, and this check came last | VERIFIED | Backend request log: a phone client on another address got 200, and seven seconds later the Mac still got 429. All link checks came earlier |
| 20 | D-22: both todos hold results and are in `completed/`, live citations point there, doc-links is green | VERIFIED | `TODOS_MOVED` holds, no live citation of the old paths. Re-run in a clean checkout of `d7101847`: doc-links 7 passed, archive-policy 11, identity-scrub 45, ci-wiring 41, 0 failed |

**Score:** 20/20 truths verified (0 present, behavior-unverified)

Truth 2 against the wording "one run": there were two. Run 1 failed in `security-scan` with COULD NOT RUN and
deployed nothing. It was audited first, nothing was changed, and run 2 had its own yes. That is the D-08 path.

### Prohibitions

All eight are judgment-tier and `unresolved` in the plans. The verdicts are the verifier's own and are not a
human sign-off. Each rests on something observed, so none was sent to a human; the reports of Phases 154 and
155 did the same.

| # | Must not | Verdict | Based on |
|---|----------|---------|----------|
| 1 | Ask for, print or record a live password, its length or a hint | Holds | The records hold one word for each. The new runbook text asks for no password and shows no value |
| 2 | Claim that the git history was searched | Holds | Both records say that no tool searched it |
| 3 | Start a second run without a new yes | Holds | Two runs, two answers, no second attempt |
| 4 | Call a log clean when the audit could not run or a job is missing | Holds | Every job that ran is in both logs, 41 of 41 labels counted |
| 5 | Use a push-protection bypass | Holds | The push went through without a block, and there is no alert in any state |
| 6 | Print or record a token, link, player's name, cookie value or live host | Holds for the records | The audit of all phase files, both todos and all unpushed commits reads 0. Re-run over the same set at `d7101847`, plus this report, the quick task and milestone audit files and both READMEs: 0 again, with 41 of 41 planted labels counted, using the host list the first verification had saved. The terminal output of the session was not re-read |
| 7 | Choose the player, or regenerate a link in use | Holds | The chosen player had no link before (404) |
| 8 | Start the wrong logins before the warning and the go | Holds | The session record has the operator's yes before the first wrong login |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `docs/CLOUD-RUN-SETUP.md` | Hidden prompt in A-4 and C-2, database password in a variable in C-1 | VERIFIED | Substantive, and the A-4 change was checked against the code (see New Runbook Text). The C-1 Step 3 command, unchanged since, was run with a stub in bash and zsh: kept after a failure, cleared after a success, nothing added when empty |
| `156-02-SUMMARY.md` | Checklist, answers, one line per run | VERIFIED | Matches GitHub on both runs |
| Both todos in `completed/` | Results as pass or fail | VERIFIED | Moved as renames in `f502cdab` |

### Key Link Verification

| From | To | Status | Details |
|------|----|--------|---------|
| Runbook | `ci-cloudrun.yml` | WIRED | The live revision mounts both passwords at `latest`. Re-run: the A-4 table and the table in `backend/README.md` name exactly the eleven secrets that `--set-secrets` references, in the workflow and in `deploy-cloudrun.sh` alike, and the live revision mounts the same eleven |
| `ci-cloudrun.yml` | `scripts/security-scan.sh` | WIRED | `deploy` was skipped in run 1 when the scan was red |
| `ci-cloudrun.yml` | `LoginThrottle.java` | WIRED | The lock answers live |
| `AuthController.java` | `LoginThrottle.java` | WIRED | `tryAcquire(getRemoteAddr())`, proven behind Cloud Run by truths 18 and 19 |
| `ROADMAP.md` | the completed todo | WIRED | Cited at the new path |

Data-flow trace: not applicable, the phase adds no rendered data. Probes: none declared.

### New Runbook Text (A-4, `c28a66df` and `161a208e`)

Each claim was checked against the code. The R2 startup rows ran in a throwaway checkout of `1d7e4b3f`, whose backend
code is the same as now, and started the real `StorageConfig` and
`application.yml` with real `R2_*` environment variables. No deploy without R2 was made.

| Claim | Checked by | Result |
|-------|------------|--------|
| All eleven secrets must exist before a deploy | Both `--set-secrets` lists are identical and hold the same eleven names as the table | Correct |
| One space can be entered at the prompt | A-4 command with a stub, bash and zsh: exactly one byte, `20`, is handed over; an empty line adds nothing | Correct |
| Five blank values count as unset | Five single spaces: `LocalStorageService` | Correct |
| With five non-blank placeholders R2 is on and uploads fail, or the backend does not start | A plain word: `R2StorageService`. A value with a space: startup fails with `Illegal character in authority` | Correct |
| A mix stops the backend | One blank, four set: startup fails with `Partial R2 configuration` | Correct |
| Without R2, the frontend cannot show photos on Cloud Run | `LocalStorageService` returns the relative path `/api/files/photos/...`, which the frontend uses as the image address on its own host. `nginx.conf` has no `/api` proxy, and the live frontend answers such a path with 200 `text/html` | Correct |
| The viewer secrets must exist even without a viewer | Both deploy files, `ViewerProperties.isEnabled()` | Correct, and it agrees with the opt-out paragraph |

### Behavioral Spot-Checks

| Behavior | Result | Status |
|----------|--------|--------|
| Frontend login page and `/api/auth/me` | 200 and 401, re-run with the same result | PASS |
| `CORS_OK`, `ORIGINS_OK`, `TOKENS_OK`, `PROMPT_OK` | all printed; only `PROMPT_OK` re-run | PASS |
| `StorageConfigTest` | Re-run at `1d7e4b3f`: 4 passed, 0 failed | PASS |
| Audit of both runs' annotations and check output, which are public too | 0 private values | PASS |
| Workflow artifacts | 0 exist, re-read | PASS |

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

None open.

**Fixed in `161a208e`, checked against the code:**

- The "Without R2" note said photos are lost on a restart, as if they showed until then. It now says that they do
  not work without R2 on Cloud Run. `README.md` says the same.
- The same note now names both results of a non-blank placeholder.
- `backend/README.md` no longer marks the `R2_*` and `VIEWER_*` secrets as not required on Cloud Run. Its fallback
  paragraph covers blank values and the photos that cannot be shown.

**Closed since the first verification:** the two scratch copies `156-01-SUMMARY.md.masked` and
`156-02-SUMMARY.md.masked` were removed in `96fe0e49`. No `.masked` file is tracked or left under `.planning/`. The
first one is still in the public history at `f5abb712`; it was byte-identical to its SUMMARY and leaks nothing.

No debt marker is in the runbook. Both review findings (WR-01, WR-02) are fixed in `7e3c4cfc`. That
commit, `c28a66df` and `161a208e` are local and not pushed, so the public copies still have the old text.

**Notes, no action required by a must-have:**

- The replaced password versions are still enabled in Secret Manager, two for the manager and one for the
  viewer. The live revision does not use them. CONTEXT accepts the older manager version; disabling the
  others is the operator's choice.
- The phone's first login attempt answered 401 and the second 200. 156-03-SUMMARY does not mention the first.
  The plan treats it as a typo, and it does not change the result.
- Read from the code, not run: the full `docker-compose.yml` stack has the same photo limit, because its frontend on
  port 80 has no `/api` proxy either. Photos uploaded there are stored but not shown. This is older than the phase
  and does not touch a must-have; the Vite dev server is not affected.
- The three Active items in PROJECT.md moved to Validated at the phase close, as planned.

### Decision Coverage

All trackable CONTEXT.md decisions are honored by shipped artifacts (19 of 19).

### Test Quality Audit

The phase adds no test. The integration tests behind SEC-10 and SEC-11 ran in CI with 0 skipped.

### Human Verification Required

None. The checks that need a person were done by the operator during the phase, and the backend request log
agrees with those it can show (link, lock, phone login).

### Gaps Summary

None. The goal is achieved, and the runbook change does not weaken any must-have.

---

_Verified: 2026-12-30T01:52:42Z (re-verification; first verified 2026-12-30T01:33:00Z)_
_Verifier: Claude (gsd-verifier)_
