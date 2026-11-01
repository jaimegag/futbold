---
phase: 131-frontend-upgrade-node-wording
plan: 05
subsystem: deploy
tags: [cloud-run, deploy, live-check, todo-close, doc-links]

requires:
  - phase: 131-04
    provides: upgraded frontend, README Node bullet, the /matches/:id phone-width header fix
provides:
  - "Cloud Run CI/CD run on the pushed main, every job success"
  - "Live check of six manager and player surfaces at desktop, user-approved"
  - "Folded todo 2026-10-24-readme-node-24-primary-prerequisite closed into completed/"
affects: [132]
requirements-completed: [DEP-03]  # closed by the live deploy check (ROADMAP criterion 5); DOC-31 closed in 131-04

actuals:
  tasks: 3
  commits: 2
---

# Phase 131 Plan 05: Deploy and Live Check Summary

**What happened:** the upgraded frontend shipped to Cloud Run through one dispatched run with every job green. The user approved a read-only live check of the six surfaces in their own Chrome.

## Deploy (Task 1)

pushed_sha: 0c5909a49b2384b54e7f968075f53b9550037c96

- Push: `main` `f468e8a5..0c5909a4` (35 commits), not forced.
- Run: `ci-cloudrun.yml` via `workflow_dispatch`, id 40697017846, https://github.com/jaimegag/futbold/actions/runs/40697017846
- Conclusions line, verbatim:
  `Cloud Run CI/CD|workflow_dispatch|success|deploy=success,test-backend=success,test-frontend=success,test-scripts=success`
- DEPLOY_RUN_OK printed. No `ci-railway.yml` run exists for the pushed SHA (Railway paused).
- D-15: this deploy also replaced the backend revision. The push carried Phase 130's post-deploy commits, including the WR-01 backend change (a209f9fc), so the backend now runs that code as well as the frontend upgrade.

## Live check (Task 2)

Desktop window, innerWidth 1728. Every surface loaded the same deployed bundle, `index-<hash>.js`. Console cells exclude the Claude-in-Chrome extension's own content-script logs, the same as 131-BROWSER-CHECK.md. The user logged in themselves, then logged out and opened an existing player link themselves. Claude typed no password, clicked no Get Link, Generate or confirm() button, and recorded no link.

| Surface | Width | Console errors | Console warnings | Renders |
|---|---|---|---|---|
| login | desktop | none | none | yes, /login sign-in card |
| roster | desktop | none | none | yes, /roster table, no horizontal scroll |
| matches | desktop | none | none | yes, /matches list, /matches/:id scoreboard with Match Info, Update result, Squad, Match Events, Player Stats |
| stats | desktop | none | none | yes, /stats tables |
| cards | desktop | none | none | yes, /cards Squad Cards grid, no broken images |
| token-view | desktop | none | none | yes, /players/:id?token=&lt;redacted&gt; public view with Stats, Card and Pitch tabs, no manager nav |

The user's approval: "approved" (2026-10-28).

## Todo close (Task 3, D-19)

`.planning/todos/pending/2026-10-24-readme-node-24-primary-prerequisite.md` was moved by `git mv` into `completed/` in the commit `docs(phase-131): close 1 resolved todo(s)`. `git show --stat HEAD` confirmed it is a rename.

## Deviations

- Task 2's first instructions asked the user to log out and then paste a token link. That order was impossible, because a link can only be copied while logged in. When the user flagged it, Claude tried to fetch an existing token in the page instead. The permission classifier denied it, and Claude then gave the correct order: copy the link while logged in, log out, then paste. The check itself is unaffected.
- The todo-close commit, made by `gsd_run query commit`, carries no Co-Authored-By trailer.

## Self-Check: PASSED

## Addendum: second deploy for the 320px matches fix

Phase verification found that `/matches/:id` still overflowed at 320px (scrollWidth 336), and the
user chose to fix it in Phase 131 (CLAUDE.md rule 2(b)). The fix (49676be8: the score form and the
status row `flex-wrap`, with a red-checked regression test) passed the frontend gate (53 files,
675 tests, lint and build green) and a local `vite preview` check. It then shipped through a second
push and dispatch from the interactive session:

pushed_sha_2: b70ddfb866b41749a718b47688ccf22a61128e6b

- Push: `main` `0c5909a4..b70ddfb8`, not forced. It also carried the code-review fixes (IN-01 README, IN-02/IN-03 test comments) and the planning records.
- Run: `ci-cloudrun.yml` via `workflow_dispatch`, id 40876143719, https://github.com/jaimegag/futbold/actions/runs/40876143719
- Conclusions line, verbatim: `Cloud Run CI/CD|workflow_dispatch|success|deploy=success,test-backend=success,test-frontend=success,test-scripts=success`. No `ci-railway.yml` run for this SHA.
- Live re-check: the user logged in themselves; the check was read-only. It used same-origin iframes on `/matches/:id` with a new bundle hash.

| Surface | Width | Console errors | Horizontal scroll | Renders |
|---|---|---|---|---|
| matches /matches/:id | 320 | none | no (scrollWidth 320) | yes, the score form wraps to two lines |
| matches /matches/:id | 390 | none | no (scrollWidth 390) | yes, the score form on one line |
| matches /matches/:id | desktop | none | no (scrollWidth 1728) | yes, unchanged |
