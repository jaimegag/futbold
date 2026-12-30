# Phase 156: Settings, First Public Deploy & Live Checks - Context

**Gathered:** 2026-12-27
**Status:** Ready for planning

<domain>
## Phase Boundary

The repository settings are read back, one operator-approved `Cloud Run CI/CD` run takes Phases 154 and
155 live, its public log is audited by counts only, and the live site is checked: passwords, player
links, session cookie, CORS and the login lock (OPS-36, OPS-37, OPS-38, SEC-09, SEC-10, SEC-11).

This is the last phase of v7.1 and is mostly operator steps. No code change is planned. A defect that a
live check finds is fixed under CLAUDE.md rule 2(b), and its deploy needs a new approval (D-08). No new
guard, suite or workflow edit.

</domain>

<decisions>
## Implementation Decisions

### Repository settings
- **D-01:** Log and artifact retention (7 days), secret scanning and push protection are read back again
  right before the first dispatch, together with the open-alert count and the run count. They already
  read correctly on 2026-12-27 (see code_context), so nothing needs setting unless the read-back differs.
  Any alert is triaged before the dispatch.

### Live passwords (SEC-09)
- **D-02:** The operator checks both live passwords by hand and answers pass or rotate for each. Claude
  never reads them and no script does. The passwords are the `MANAGER_PASSWORD` and `VIEWER_PASSWORD`
  entries in Google Cloud Secret Manager. The checkpoint says that in plain words, gives the console path
  (Google Cloud console → Security → Secret Manager), and says it is not Google Password Manager: the
  operator did not recognise the name.
- **D-03:** The question at that checkpoint is whether each password is long, was generated or is a strong
  passphrase, and appears nowhere in the repository, its docs or `.env.example`. The record says "pass
  (operator check)" or "rotated", never a value or a length, and does not claim a search of the history.
  Accepted cost: no tool has searched the git history for either value.
- **D-04:** This happens before the deploy. If a password is rotated, the operator adds the new version
  and the same deploy picks it up through `:latest`. The command given must not put the password in the
  shell history or on screen (a hidden prompt piped to `gcloud secrets versions add`). Rotating the viewer
  password means telling everyone who uses that login.

### The deploy (OPS-38)
- **D-05:** One approval checkpoint, showing a single-screen checklist: the commit to deploy, the D-01
  read-backs, both passwords done, the local gates green (backend `verify`, the frontend gate,
  `bash scripts/security-scan.sh`), and that everyone will be signed out of the live app.
- **D-06:** That one yes covers three things: pushing `main`, dispatching `Cloud Run CI/CD` once, and
  deleting that run at once if its log audit counts any private value. — **Reversibility:** one-way — the
  log is public from the moment the run starts, and a deleted run cannot be restored
- **D-07:** Push first, then dispatch, and confirm the run's commit is the pushed one. If push protection
  blocks the push, that is a finding to triage, never bypassed.
- **D-08:** If the run fails, its log is audited first, then the cause is found and fixed if it is a real
  defect, then the operator is asked before any further run. No automatic retry, even when the banner says
  INFRASTRUCTURE. Every later run in this phase gets the same audit before the next one.
- **D-09:** No fixed deploy window. The operator's answer to the approval question is the timing control.
  The question says the live checks follow at once and need them for about four steps.

### The log audit (OPS-38)
- **D-10:** The audit runs as soon as the run finishes, before any other run. The log is downloaded to
  `local/` and never printed, and the output is counts per label only. It covers the player names, team
  forms and ten GCP values, plus the `VITE_*` values and the live service and domain hosts. Every private
  count must be 0. The four `GCP_*` repository variables print in clear by design (Phase 153 D-04) and do
  not count.
- **D-11:** A non-zero private count means: delete the run at once (covered by D-06), keep the counts for
  the record, fix the workflow, and ask before the next dispatch.
- **D-12:** The record also says whether `test-backend` was green on a commit containing `bab25d2a`, which
  closes the open point carried from Phase 151.

### Player link (SEC-10)
- **D-13:** The operator picks a player whose link was never shared. The sequence is: create a link, open
  it, regenerate it, confirm the first link is refused at once and the second works. Nobody loses access.
  Accepted cost: one unshared link stays valid for a year, because the app has no way to remove one.
- **D-14:** The replies to the regenerated-away token, a random unknown token and a malformed one are
  compared for status and body: all three must be the same 401 INVALID_TOKEN. The record never holds a
  token, a link or the player's name.

### Cookie and CORS (SEC-11)
- **D-15:** The operator logs in on the Mac and reads the session cookie's `Secure`, `HttpOnly` and
  `SameSite=None` in the browser's developer tools. Claude never needs the password. The step names the
  exact panel and never asks for the cookie value.
- **D-16:** CORS is checked with unauthenticated requests: the frontend origin is allowed with
  credentials, and a foreign origin gets no allow header. The configured origin list is also confirmed to
  hold only the frontend's own origin or origins. Hosts are never written to the record.

### Login lock (SEC-11, live confirmation of SEC-07)
- **D-17:** Claude sends the wrong logins from this Mac on the operator's wifi: a made-up username, 5
  failures answering 401 and a 6th answering 429. Some carry a different faked `X-Forwarded-For` each time,
  to show that a forged address does not dodge the lock.
- **D-18:** While the Mac is refused, the operator logs in as manager on a phone with wifi off, and it must
  work. The step warns first that everyone on that wifi is locked out of logging in for 15 minutes.
- **D-19:** This check runs last, after every live check that needs a login on the Mac. A failure means the
  app does not see the real client address behind Cloud Run, which is a real defect: fix it here under
  rule 2(b), and deploy again only after a new approval.

### Process steps
- **D-20 [informational]:** Order: settings read-back, password check, approval, push and dispatch, log
  audit, then live checks (cookie and CORS, player link, login lock).
- **D-21 [informational]:** Before a live checkpoint, Claude dry-runs whatever needs no login. Each step
  starts with where to go. The full live URL is given in the chat only, never in a tracked file.
- **D-22 [informational]:** At the close, both folded todos are updated with the results (counts and
  pass/fail) and moved to `completed/` by hand, with live citations repointed in the same commit.

### Claude's Discretion
- How the work splits into plans, the exact `gh`, `curl` and audit commands, and whether the audit reuses
  `local/150-logcheck.py` as it is or feeds it more values.
- The wording of the checkpoints, within D-02, D-05 and D-18.

### Folded Todos
- `2026-12-24-app-hardening-after-public-source.md`: items 1, 3, 4 and 5 (passwords, player link, cookie and
  CORS, secret scanning) finish here. Item 2 was Phase 154.
- `2026-12-24-audit-first-public-deploy-log-and-short-retention.md`: retention and the log audit.

Both were already mapped here by `resolves_phase: 156`, so they were folded without asking.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope
- `.planning/ROADMAP.md` § "Phase 156: Settings, First Public Deploy & Live Checks": goal, SC1–SC5, order note
- `.planning/REQUIREMENTS.md`: OPS-36, OPS-37, OPS-38, SEC-09, SEC-10, SEC-11
- `.planning/todos/pending/2026-12-24-app-hardening-after-public-source.md`: the live checks
- `.planning/todos/pending/2026-12-24-audit-first-public-deploy-log-and-short-retention.md`: the audit method

### Earlier decisions that bind this phase
- `.planning/phases/154-login-hardening/154-CONTEXT.md`: D-01 to D-08, the lock's exact rules
- `.planning/phases/154-login-hardening/154-VERIFICATION.md`: what was left for the live check
- `.planning/milestones/v7.0-phases/153-visibility-flip-public-settings/153-CONTEXT.md`: D-02 (run deletion), D-04 (the four clear-text variables)
- `.planning/milestones/v7.0-phases/151-skip-flag-ci-check/151-VERIFICATION.md`: the `bab25d2a` open point

### Rules and runbook
- `CLAUDE.md` § "Testing & Verification", § "Phase completion", § "Authentication"
- `docs/CLOUD-RUN-SETUP.md` § A-4 (the secrets) and § C-2 (password rotation)

### Code and tooling
- `.github/workflows/ci-cloudrun.yml`
- `backend/src/main/resources/application-prod.yml`
- `backend/src/main/java/com/futbold/auth/LoginThrottle.java`
- `backend/src/main/java/com/futbold/config/SecurityConfig.java`
- `backend/src/main/java/com/futbold/playerview/PlayerViewInterceptor.java`
- `backend/src/main/java/com/futbold/playerview/PlayerViewService.java`
- `local/150-logcheck.py`, `local/135-values-ten.txt`, `local/135-measure-cfg` (untracked, this machine only)

No external specs.

</canonical_refs>

<code_context>
## Existing Code Insights

### Read on 2026-12-27 (read-only)
- Retention 7 days; secret scanning and push protection `enabled`; 0 open alerts; 0 workflow runs; the
  repository is public. GitHub's scan-history endpoint answers 404 here, so it cannot show whether the
  first full scan finished.
- The `production` environment has no reviewers, so GitHub does not pause the deploy. The approval in D-05
  is the only gate.
- `main` is 40 commits ahead of origin and contains `bab25d2a`.
- The live backend takes its login names, passwords and allowed origin from Secret Manager at `:latest`.
  An older `MANAGER_PASSWORD` version is still enabled but unused.

### Reusable Assets
- `local/150-logcheck.py <log>` already prints counts only, for names, team forms, the ten GCP values and the
  `VITE_*` values, plus a trivy secret scan and a control count that shows the engine is matching. Not
  confirmed: that its lists include the current frontend and custom-domain hosts D-10 asks for.
- `PlayerViewControllerIT` already proves locally that regenerating kills the old token and that an unknown
  token gets 401. The live check confirms it.

### Established Patterns
- The workflow masks the service and domain hosts before any later step prints them.
- The login counts and the sessions live in memory, so a deploy clears both.
- The lock keys an IPv4 address whole and an IPv6 address by its /64. `curl` and a browser on the same Mac
  can pick different IP versions and so be counted separately: pin one version in the scripted check.

### Integration Points
- The app-hardening todo speaks of a 404 for an unknown token. The code answers 401 INVALID_TOKEN, and the
  roadmap already says so.
- `docs/CLOUD-RUN-SETUP.md` § C-2 shows the password typed inside the `echo` command, which leaves it in the
  shell history. D-04 needs a safer form; correcting the runbook to match is a cheap prose fix.

</code_context>

<specifics>
## Specific Ideas

- The operator wants one approval for push, deploy and deletion on a leak, and a fresh one for every
  further run.

</specifics>

<deferred>
## Deferred Ideas

- A way to remove a player link without creating a new one. It would be a new capability; D-13 accepts the
  leftover link instead.

### Reviewed Todos (not folded)
- Spring Boot 4 upgrade, Postgres 18 revisit, gsd-core `milestone_name` monitor: out of scope for v7.1.

</deferred>

---

*Phase: 156-Settings, First Public Deploy & Live Checks*
*Context gathered: 2026-12-27*
