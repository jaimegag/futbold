---
phase: 153-visibility-flip-public-settings
plan: 03
subsystem: infra
tags: [github-settings, ruleset, fork-pr-approval, private-vulnerability-reporting, topics, read-back]
requires:
  - phase: 153-visibility-flip-public-settings
    provides: Plan 02 visibility flip (repository public, FLIP-DATE 2026-12-24)
provides:
  - fork-PR workflow approval for all outside contributors, with both workflows still workflow_dispatch only (OPS-32)
  - one `main` ruleset (deletion and non_fast_forward, empty bypass list), read back by id and through the rules GitHub enforces on main (OPS-33 configuration half)
  - issues on, discussions and Projects off, private vulnerability reporting on (OPS-34)
  - the D-16 description, the 15 D-17 topics and a blank homepage (OPS-35)
  - the D-18 check that SECURITY.md's reporting route is live on the public repository
affects: [153-04]
actuals:
  tokens: 2500
  tasks: 3
  commits: 1
plan_head_before: 803201fa1136e4caff2cfd8ebffb8105fd70188f
plan_head_after: 20cab0fbafbd0555a3510ea81fd6e15a76f4f5ea
tech-stack:
  added: []
  patterns:
    - "Public-only settings set through gh and judged by the read-back, never the set call's exit status"
key-files:
  created: []
  modified: []
key-decisions:
  - "D-12: the force-push and deletion block is evidenced by the ruleset read-back only; nothing was force-pushed or deleted, on main or on a scratch branch"
  - "D-13: Actions stays enabled with allowed_actions all, recorded as a decision (only the owner can dispatch), not a residual"
  - "D-15: allow_forking reads true and cannot be changed for a public repository owned by a personal account"
  - "D-18: SECURITY.md's reporting route matches the public repository, so SECURITY.md is unchanged and Phase 152's report is not made stale"
requirements-completed: [OPS-32, OPS-34, OPS-35]
coverage:
  - id: D1
    description: "Fork-PR workflow approval reads all_external_contributors and both workflows have exactly one trigger, workflow_dispatch, unedited since 14092b00"
    requirement: "OPS-32"
    verification:
      - kind: other
        ref: "gh api repos/{owner}/{repo}/actions/permissions/fork-pr-contributor-approval --jq .approval_policy; yq '.on | keys' on both workflows; DISPATCH_ONLY_OK"
        status: pass
    human_judgment: false
  - id: D2
    description: "One ruleset named main (branch, active, empty bypass, include refs/heads/main, deletion and non_fast_forward) and GitHub enforces exactly those two rules on main"
    requirement: "OPS-33"
    verification:
      - kind: other
        ref: "RULESET_OK (rulesets/{id} and rules/branches/main read-backs)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Issues on, discussions and Projects off, private vulnerability reporting on, description exact, 15 topics, homepage blank"
    requirement: "OPS-34, OPS-35"
    verification:
      - kind: other
        ref: "SETTINGS_OK (repository object, private-vulnerability-reporting, actions permissions read-backs)"
        status: pass
    human_judgment: false
  - id: D4
    description: "The logged-out Security tab and Report a vulnerability button carry the words SECURITY.md puts in bold"
    verification:
      - kind: other
        ref: "D18_ROUTE_OK (curl: security=200, advisories_new=302; fetched page carries the button label 3 times)"
        status: pass
    human_judgment: true
    rationale: "The Security tab may render client-side, so whether GitHub's rendered labels match SECURITY.md is a visual check the fetched HTML cannot settle reliably; the plan's human-check carries it to the end-of-phase verification"
duration: 2 min
completed: 2026-12-24
status: complete
---

# Phase 153 Plan 03: Public-only settings Summary

**Fork-PR approval for all outside contributors, a `main` ruleset blocking force-push and deletion with no bypass, issues on with discussions and Projects off, private vulnerability reporting on, and the D-16 description with 15 topics and a blank homepage are all set on the public repository and each read back from it; SECURITY.md's route matches the public Security tab and is unchanged.**

## Performance

- **Duration:** 2 min (the operator's flip had already happened; every call here ran from the headless executor with no denial)
- **Started:** 2026-12-24T16:17:47Z
- **Completed:** 2026-12-24T16:19:09Z
- **Tasks:** 3 (Task 1 tracer, Task 2 auto, Task 3 auto)
- **Files modified:** 0 tracked application files; the settings are GitHub-side and the read-back record is gitignored

## Read-back record

Copied verbatim from the gitignored `local/153/settings-readback.txt`, taken from the public repository after each setting was applied. Keys and values only; no secret, token or identifier.

```
OPS-32 approval_policy=all_external_contributors
OPS-32 triggers ci-cloudrun.yml=workflow_dispatch ci-railway.yml=workflow_dispatch
OPS-32 fork-runs-possible=no
OPS-33 ruleset-count=1
OPS-33 rulesets-non-branch-target=0
OPS-33 name=main
OPS-33 target=branch
OPS-33 enforcement=active
OPS-33 bypass-actors=0
OPS-33 include=refs/heads/main
OPS-33 exclude-count=0
OPS-33 rule-types=deletion,non_fast_forward
OPS-33 enforced-on-main=deletion,non_fast_forward
OPS-34 has_issues=true
OPS-34 has_discussions=false
OPS-34 has_projects=false
OPS-34 has_wiki=false
OPS-35 homepage-blank=true
OPS-35 topics-count=15
OPS-35 topics-sorted=flyway,football,google-cloud-run,java,postgresql,react,self-hosted,shadcn-ui,soccer,sports-stats,spring-boot,tanstack-query,team-management,typescript,vite
D15 allow_forking=true
VISIBILITY public
OPS-35 description-exact=yes
OPS-34 private-vulnerability-reporting enabled=true
D13 actions enabled=true allowed_actions=all
D13 default_workflow_permissions=read
D18 security=200 advisories_new=302
D18 page-label-hits=3
D18 SECURITY.md changed=no
```

## Task 1: tracer, fork-PR approval (OPS-32)

- The PUT returned with no output; the GET read back exactly `all_external_contributors` (whole-string match, so the neighbouring values would fail).
- `yq -o=json -I=0 '.on | keys'` printed `["workflow_dispatch"]` for both workflow files, there are exactly two workflow files, and `git diff --name-only 14092b00 HEAD -- .github/workflows` is empty. `DISPATCH_ONLY_OK` printed.
- **Why no fork pull request can start a run or reach a secret:** neither workflow has a `pull_request` or `pull_request_target` trigger, so a fork pull request starts no run at all; GitHub also withholds secrets and variables from `pull_request` runs triggered from forks. The approval policy is the second layer, should a trigger ever be added.
- Re-running the PUT is idempotent and leaves the same read-back.

## Task 2: ruleset, issues, vulnerability reporting, description, topics (OPS-33 to OPS-35)

- **Ruleset:** listed first (0 existed), created one with the exact body in the gitignored `local/153/ruleset-main.json` (name `main`, target branch, enforcement active, empty `bypass_actors`, include `refs/heads/main`, empty exclude, rules `deletion` and `non_fast_forward` and nothing else). Read back by id, and through `rules/branches/main` (what GitHub enforces on main). The total is 1 and none targets anything but a branch, so no ruleset touches tags and a moved version tag can still be forced at a milestone close. `RULESET_OK` printed.
- **Repository flags:** `gh repo edit --enable-issues --enable-discussions=false --enable-projects=false`. Projects was true before this task and now reads false; the wiki was already false and was not touched.
- **Private vulnerability reporting:** the PUT returns 204 with no body, so only the GET is evidence; it reads `enabled` true.
- **Description and topics:** the D-16 description reads back exactly; the 15 D-17 topics read back as the sorted set above. No `--homepage` flag was used anywhere; the homepage reads blank (T-153-09).
- `SETTINGS_OK` printed; the acceptance greps read 19 `OPS-3[345]` lines (needed 5), 15 topics, and `has_projects` false.

### Decisions recorded

- **D-12 (read-back only):** the read-back is the evidence for the force-push and deletion block. A scratch-branch test would exercise GitHub's enforcement rather than this configuration, and would add a second temporary ruleset and a public scratch branch to clean up (calibration rules 1 and 5). The ordinary-push half of OPS-33 is proved by Plan 04's push, so OPS-33 is not marked complete here.
- **D-13:** Actions stays enabled with `allowed_actions` all and default workflow permissions `read`. Only the owner can dispatch either workflow, so outside code cannot add an action to a run. A decision, not a residual (T-153-10 accepted).
- **D-15:** `allow_forking` reads true and stays. A public repository owned by a personal account cannot disable forking, recorded so nobody tries.

## Task 3: SECURITY.md route against the public repository (D-18)

- Logged out (plain curl, no token): `/security` returned 200 and `/security/advisories/new` returned 302 (the sign-in redirect the plan expects once private vulnerability reporting is on). No retry was needed.
- The fetched Security page carries the label `Report a vulnerability` 3 times (`page-label-hits=3`), which agrees with SECURITY.md line 11's link text and line 13's click path (the **Security** tab, then **Report a vulnerability**).
- SECURITY.md was **not changed** (`D18 SECURITY.md changed=no`): it still links `https://github.com/jaimegag/futbold/security/advisories/new` and keeps the bold button label. So no commit, the scrub check read `SECURITY.md unchanged`, and Phase 152's verification report is not made stale. The clean-checkout doc-link gate printed `Results: 7 passed, 0 failed` (`DOC_LINKS_CLEAN_OK`).
- **Pending human check (carried to end-of-phase verification, per the plan's `<human-check>`):** in a logged-out private browser window at desktop width, open the repository, click the Security tab, then Report a vulnerability, and confirm the words match SECURITY.md line 13 and that the button leads to sign-in and then to the private report form. The page-label count is supportive, not conclusive, because the tab may render client-side.

## Task commits

1. **Task 1: tracer, fork-PR approval** - no commit (a GitHub-side change plus gitignored `local/153/settings-readback.txt`).
2. **Task 2: ruleset and repository settings** - no commit (GitHub-side changes plus gitignored files).
3. **Task 3: SECURITY.md route check** - no commit (SECURITY.md unchanged).

**Plan metadata:** this SUMMARY's commit. `actuals.commits: 1` is measured from the persisted ledger (`plan_head_before` to the commit that records this SUMMARY); `plan_head_after` is set to that commit's hash in the close commit that follows.

## Deviations from Plan

None - plan executed exactly as written. Every gh call ran from the executor and none was denied.

## Authentication gates

None.

## Issues Encountered

None.

## Known stubs and threat flags

None. No application file changed. The settings are the planned mitigations for T-153-06 (fork PR approval, dispatch-only workflows), T-153-07 (ruleset), T-153-08 (private vulnerability reporting plus the D-18 route check) and T-153-09 (homepage never set); T-153-10 is accepted under D-13.

## Next Phase Readiness

- Plan 04 reads FLIP-DATE `2026-12-24` from `local/153/flip.txt`, and its push proves the ordinary-push half of OPS-33 (the ruleset blocks only deletion and non-fast-forward).
- OPS-33 completes in Plan 04. `requirements-completed` here carries OPS-32, OPS-34 and OPS-35.
- If Plan 04 or the end-of-phase verifier finds the logged-out Security tab wording differs from SECURITY.md, it is a cheap-prose fix to lines 11-13, and it makes Phase 152's report stale (re-verify 152).

## Self-Check: PASSED

- FOUND: `local/153/settings-readback.txt`, `local/153/ruleset-main.json` (gitignored).
- PASS: `RULESET_OK`, `SETTINGS_OK`, `DISPATCH_ONLY_OK` and `D18_ROUTE_OK` all printed; `DOC_LINKS_CLEAN_OK` in a clean checkout.
- PASS: no file under `.github/workflows/` changed since 14092b00; SECURITY.md unchanged since plan start.

---
*Phase: 153-visibility-flip-public-settings*
*Completed: 2026-12-24*
