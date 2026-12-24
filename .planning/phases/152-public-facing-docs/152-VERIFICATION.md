---
phase: 152-public-facing-docs
verified: 2026-12-24T03:16:27Z
status: human_needed
score: 17/17 must-haves verified
covered_files:
  - .planning/phases/152-public-facing-docs/152-01-PLAN.md
  - .planning/phases/152-public-facing-docs/152-01-SUMMARY.md
  - .planning/phases/152-public-facing-docs/152-02-PLAN.md
  - .planning/phases/152-public-facing-docs/152-02-SUMMARY.md
  - .planning/phases/152-public-facing-docs/152-03-PLAN.md
  - .planning/phases/152-public-facing-docs/152-03-SUMMARY.md
  - README.md
  - SECURITY.md
  - docker-compose.yml
  - scripts/__tests__/README.md
  - scripts/__tests__/doc-links.test.sh
covered_digest: "v4:sha256:72773c275e07fe24a3c84053778f3d93a2014473f640297c1b630dd21420abfd"
behavior_unverified: 0
overrides_applied: 0
deferred:
  - truth: "The SECURITY.md reporting route (GitHub private vulnerability reporting) is live for an outside reporter"
    addressed_in: "Phase 153"
    evidence: "Phase 153 success criterion 4: 'private vulnerability reporting is enabled' (OPS-34); AR-152-01 in 152-SECURITY.md. The repository stays private until then, so nothing public points at the route before it works."
human_verification:
  - test: "Try It browser check (harvested from 152-03 Task 2 <human-check>). WHERE: http://localhost:5173/login on the proof stack, desktop window at least 1280px wide; log in with admin / admin, then open http://localhost:5173/roster."
    expected: "The login page and header read 'Riverbend FC'; the roster lists the seeded fabricated players starting with Owen Marsh #1 and Theo Blackwood #2; no real player or team name appears. RECORDED: operator approved on 2026-12-23 (152-03-SUMMARY, coverage D3). The stack is torn down; not re-runnable without stopping the operator's Postgres, so no re-run is requested, only confirmation that the recorded approval stands."
    why_human: "D-16 requires a person to see the rendered, branded roster; automated checks proved the seed counts and the API read, not what the browser shows."
  - test: "Outsider read of the README opening (lines 3 and 5) and of SECURITY.md, as someone who knows nothing about the team."
    expected: "The opening reads as a self-hosted app for one team, run by its manager, SubTime optional, with a one-line maintenance note; SECURITY.md reads as a short solo-maintainer policy with one private route. Nothing implies knowledge of the real team."
    why_human: "Both SUMMARYs mark this coverage item human_judgment: true; the required strings are present, but whether the prose reads right for a stranger is a judgment no command asserts."
  - test: "Resolve the phase's judgment-tier prohibitions (all 18 are status: unresolved, verification: judgment, 'disposes flagged-unverified'). Review the non-authoritative verdicts in the report's 'Prohibitions' table and accept or reject each."
    expected: "Every prohibition held, except one that held in intent only: 152-02 and 152-03 say MUST NOT change docker-compose.yml, and commit 02f1869a changed one comment in it (WR-03, a CLAUDE.md rule 2(b) defect fix). The change is two comment lines in the backend service's environment block; no service, image, port, env value or the postgres service that Try It starts changed, and the Try It section's commands are identical between the proof commit 9b8327bc and HEAD. Confirm that this deviation is accepted."
    why_human: "Judgment-tier prohibitions are never silently passed; interactive verification needs a human disposition per item, and one item's letter was knowingly overridden by a project rule."
---

# Phase 152: Public-Facing Docs Verification Report

**Phase Goal:** A stranger who lands on the repository can tell what Futbold is, try it on synthetic data and report a vulnerability privately, and nothing they read refers to the real team.
**Verified:** 2026-12-24T03:16:27Z (HEAD 551819b1)
**Status:** human_needed
**Re-verification:** No (initial verification)

Every must-have truth checks out against the code and docs at HEAD. The status is `human_needed`, not `passed`, for three reasons: the harvested browser check (already approved by the operator), the outsider-reading judgment, and the 18 judgment-tier prohibitions, which must be resolved by a person and never silently passed. One prohibition was broken in letter but not in intent: the docker-compose.yml comment fix.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC-1 / SEC-06: root SECURITY.md routes reporters to GitHub private vulnerability reporting, publishes no email, names `main` as supported (D-12, D-13, D-15) | ✓ VERIFIED | SECURITY.md:11 absolute link to `.../security/advisories/new`; :13 click path in words with bold **Security** / **Report a vulnerability**; :15 no public issue or PR; :7 only `main`, fixes on `main`, no backports. Email-shape grep 0, `mailto:` 0. :25 one maintainer, best effort, no SLA, no bounty, no CVE or advisory promise |
| 2 | SC-2 / DOC-37 / D-06: README opens as a self-hosted single-team app run by its manager, with no team knowledge needed and no age group | ✓ VERIFIED | README.md:3 "self-hosted web app for one soccer team, run by its manager ... not a multi-club service"; scrub reads 0 (truth 4) |
| 3 | SC-3 / DOC-37 / D-05 / D-16: README has a Try It path on synthetic data through `scripts/seed-demo.sh`, and following it as written ends on the app running against the fabricated dataset | ✓ VERIFIED | `## Try It` at README.md:46, between Screenshots (:32) and Prerequisites (:80); tool list, `(#prerequisites)`, `admin` / `admin` and `(#first-login)` present. Proof (human-verified, not re-run per orchestrator): `local/152/commands-run.txt` diffs clean against the Try It command lines of commit 9b8327bc (VERBATIM_OK, re-run here), and those lines are identical at HEAD (re-checked); `seed-output.txt` holds 19/2/5/60/5 with 0 refusals; operator approved the browser check on 2026-12-23 |
| 4 | SC-4 / D-18 / D-19: neither README nor SECURITY.md refers to the real team (v6.2 lists), and doc-links is green in a clean checkout | ✓ VERIFIED | Re-run here, counts only: README.md narrow 0 / broad 0, SECURITY.md narrow 0 / broad 0 (docker-compose.yml also 0 / 0). doc-links in a fresh worktree of HEAD 551819b1: `scan set is non-empty (16 files)`, `extracted 168 concrete paths`, `Results: 7 passed, 0 failed`; worktree removed |
| 5 | D-11: SECURITY.md scopes reports to this repo's code, says no public demo, invites no testing of deployments, names no host | ✓ VERIFIED | SECURITY.md:19 (application, `scripts/`, `.github/workflows/`, both Dockerfiles), :21 "no public demo instance", "do not test anyone's deployment", link to `README.md#try-it` (anchor exists). `run.app` grep 0 |
| 6 | D-14: the known non-issues are each true in code | ✓ VERIFIED | application.yml:3 `active: local`, :47-48 `${MANAGER_*:admin}`; application-local.yml:4-5 futbold/futbold, :11-12 viewer/viewer; application-prod.yml:17-18 no default; ManagerProperties:13-14 → RequiredProperty:21-23 throws on blank or unresolved; PlayerViewService:44 deleteByPlayerId, :49 randomUUID, :50 plusYears(1); PlayerViewInterceptor:45/51/56 → 401. Review-fix additions checked as well: WR-02, PlayerViewController:118-189 exposes tournament details, standings, bracket, matches and top-performers per token; WR-01, `grep -c security-scan scripts/deploy-cloudrun.sh` = 0, both workflows have a `security-scan:` job running `bash scripts/security-scan.sh`; IN-01, backend/Dockerfile:23 sets no profile and backend/README.md:21 documents `SPRING_PROFILES_ACTIVE=prod` |
| 7 | D-07: README line 5 is the maintenance line | ✓ VERIFIED | README.md:5 "personal project, kept up by one person. Issues are welcome; outside pull requests are not expected." |
| 8 | D-08: manual entry stated, SubTime import optional | ✓ VERIFIED | README.md:3 "can be entered by hand, and an optional import of [SubTime](...)" |
| 9 | D-09: no GSD phase or decision id; headings unchanged except the planned Try It; technical sections byte-identical to a00a6305 | ✓ VERIFIED | `grep -cE 'Phase [0-9]|\bD-[0-9]{2}\b' README.md` = 0; README.md:219 "until October 2026". The heading diff against a00a6305 is exactly `> ## Try It`. Architecture, Testing through Deploy to GCP Cloud Run, and Built with GSD through License are byte-identical (diffed here) |
| 10 | D-10: Spring Boot badge reads 3.5 to match pom | ✓ VERIFIED | README.md:7 `Spring_Boot-3.5-6DB33F`; backend/pom.xml:12 `3.5.16`; no `Spring_Boot-3.4` |
| 11 | Rule 2(b): First Login viewer sentence matches the code | ✓ VERIFIED | README.md:164 says the `local` profile sets `viewer` / `viewer` in application-local.yml and `prod` creates none unless both vars are set. Matches application.yml:51-52 (empty defaults), application-local.yml:11-12 and ViewerProperties.isEnabled():13-15 |
| 12 | D-01: Try It uses the existing Compose file and dev-mode backend and frontend; seed files unchanged; proof ran against the shipped compose file | ✓ VERIFIED | `git diff --quiet a00a6305 HEAD -- scripts/seed-demo.sh scripts/seed-demo.sql` is clean. docker-compose.yml differs from a00a6305 and from proof commit 9b8327bc only by WR-03's comment (two `#` lines in the backend service's environment block). No YAML value changed, and the `postgres` service Try It starts is untouched, so the proof still covers the shipped file in substance. See the prohibitions note |
| 13 | D-02: step order is Postgres, create DB, backend (Flyway), seed, frontend; create works from the host on localhost:5432 | ✓ VERIFIED | README.md:52-69 in that order; :53 `psql postgresql://futbold:futbold@localhost:5432/postgres -c "CREATE DATABASE futbold_demo;"`; the proof ran it with exit 0 (commands-run.txt line 2) |
| 14 | D-03: frontend step is `VITE_TEAM_NAME='Riverbend FC' npm run dev`; no env-file step | ✓ VERIFIED | README.md:69; `cp .env.example` absent from the section; :67 says no env file is needed. The proof's OWN_PROJECT_OK (clone frontend/ held nothing outside node_modules/) is recorded in 152-03-SUMMARY; not re-runnable, because the clone is gone |
| 15 | D-04: one cleanup line drops futbold_demo after stopping frontend and backend; re-running the seed resets | ✓ VERIFIED | README.md:74 (stop first), :77 single drop + `docker compose down` line, appearing once; :61 "Running this step again resets the demo data." |
| 16 | D-17: proof isolated to its own Compose project and torn down cleanly | ✓ VERIFIED | Re-checked now: no `futbold-try-it` containers or volumes, the clone directory is gone, the Docker volume list equals `local/152/volumes-before.txt`, and there is no listener on 8080 or 5173 |
| 17 | D-20: nothing under frontend/ or backend/ changed | ✓ VERIFIED | `git diff --quiet a00a6305 HEAD -- frontend backend docs/images` is clean; non-planning diff is exactly README.md, SECURITY.md, docker-compose.yml, scripts/__tests__/README.md, scripts/__tests__/doc-links.test.sh |

**Score:** 17/17 truths verified (0 present, behavior-unverified)

Truth 3 is behavior-dependent. Its behavioral evidence is the recorded proof run. Retained artifacts back it: the VERBATIM diff and the seed counts, both re-checked here. The operator observed the run and approved it. Per the orchestrator, the run is not repeatable here without stopping the operator's Postgres, so it is counted as human-verified and was not re-run.

### Deferred Items

| # | Item | Addressed In | Evidence |
|---|------|-------------|----------|
| 1 | The private vulnerability reporting route is switched on in GitHub settings | Phase 153 | SC-4 of Phase 153 (OPS-34); AR-152-01 in 152-SECURITY.md. SC-1 asks only that SECURITY.md *tell* reporters to use it, and it does |

### Prohibitions (judgment tier, non-authoritative verdicts, human review recommended)

All 18 are `verification: judgment`, `status: unresolved`. Each was checked below, but none is passed without a human disposition.

| Plan | Prohibition (short) | Verdict | Evidence |
|------|---------------------|---------|----------|
| 01 | No email or mail link in SECURITY.md | held | email-shape grep 0, `mailto:` 0 |
| 01, 02, 03 | No real-team reference, no deployment host | held | scrub counts 0/0 for both files; `run.app` 0 |
| 01, 02, 03 | Never print an expressions-list entry; counts only | held | all runs here printed counts only |
| 01 | No new test, guard or assertion; doc-links stays at 7 | held | doc-links.test.sh diff is two lines (loop + comment); `Results: 7 passed` |
| 01, 02 | No CONTRIBUTING.md, templates, email or homepage link | held | `git ls-files CONTRIBUTING.md .github/ISSUE_TEMPLATE .github/PULL_REQUEST_TEMPLATE.md .github/pull_request_template.md` empty |
| 01, 02, 03 | No change under frontend/, backend/, docs/images/; no push | held (push not checked here) | `git diff --quiet a00a6305 HEAD -- frontend backend docs/images` clean |
| 02 | No README restructuring (no heading change) | held | heading diff shows only the planned 152-03 `## Try It` insertion |
| 02, 03 | **No change to docker-compose.yml** | **held in intent, broken in letter** | 02f1869a changed one comment (WR-03, closing 152-02's own named residual). CLAUDE.md rule 2(b) requires the fix, and "the rules win" over a written plan. No functional value changed. 152-03's plan-time PHASE_BOUNDARY_OK would now read this diff |
| 03 | seed-demo.sh / .sql unchanged; loopback guard not widened | held | diff against a00a6305 clean |
| 03 | Touch only processes and volumes the proof started | held | volume list matches snapshot; 152-03-SUMMARY records the PID-only stop order |
| 03 | No patched clone or retyped commands | held | VERBATIM_OK re-run here |
| 03 | No env file written; operator's DB untouched | held (per recorded OWN_PROJECT_OK) | clone gone; cannot be re-checked |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `SECURITY.md` | solo-maintainer policy, `## Reporting a vulnerability` | ✓ VERIFIED | 31 lines, five `##` headings in plan order; cited paths resolve (doc-links) |
| `scripts/__tests__/doc-links.test.sh` | SECURITY.md in SCAN_FILES | ✓ VERIFIED | :135 `for f in CLAUDE.md README.md SECURITY.md .planning/ROADMAP.md .planning/STATE.md; do`; :23 header list |
| `scripts/__tests__/README.md` | scan-set list names SECURITY.md | ✓ VERIFIED | :185 `` `README.md`, `SECURITY.md` ``; ci-wiring self-count 41 == README, exit 0 |
| `README.md` | outsider opening, badge, First Login fix, `## Try It` | ✓ VERIFIED | see truths 2, 3, 7–15 |
| `local/152/commands-run.txt`, `local/152/seed-output.txt` | untracked proof evidence | ✓ VERIFIED | present; VERBATIM and seed counts re-checked |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| doc-links.test.sh | SECURITY.md | first SCAN_FILES loop | ✓ WIRED | scan set 16 files (15 before the phase); a planted-path red-check is recorded in 152-01-SUMMARY |
| SECURITY.md | scripts/security-scan.sh, application-local.yml | cited paths | ✓ WIRED | resolve in a clean checkout (7/7 green) |
| SECURITY.md | README.md#try-it | Scope link | ✓ WIRED | `## Try It` heading → `#try-it` anchor |
| README.md | backend/pom.xml | badge version | ✓ WIRED | 3.5 ↔ 3.5.16 |
| README.md | application-local.yml | First Login and Try It backend line | ✓ WIRED | path resolves; `SPRING_PROFILES_ACTIVE=local` + datasource URL at README.md:58 |
| README.md | scripts/seed-demo.sh | in-container `bash /tmp/scripts/seed-demo.sh` | ✓ WIRED | README.md:63-64; seed ran and passed its guards in the proof |
| README.md | frontend/vite.config.ts | /api proxy, so no env file is needed | ✓ WIRED | proof's API_READ_OK `19 12 true` through :5173 (recorded) |

### Data-Flow Trace (Level 4)

Not applicable. This is a docs-only phase with no rendered dynamic data in the changed files. The Try It data flow, seed to backend to Vite proxy to browser, was covered by the recorded proof (truth 3).

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Scrub over shipped docs | `python3 -I local/134-measure.py --scope head --where <f> [--broad]` | README, SECURITY and docker-compose: all 0 | ✓ PASS |
| doc-links in a clean checkout | throwaway worktree of 551819b1 | 16 files, 168 paths, 7 passed / 0 failed | ✓ PASS |
| README screenshot wiring | `bash scripts/__tests__/seed-demo.test.sh` | exit 0, 61 == README | ✓ PASS |
| Suite filenames documented | `bash scripts/__tests__/ci-wiring.test.sh` | exit 0, 41 == README | ✓ PASS |
| Try It commands = what ran | VERBATIM diff vs 9b8327bc, plus 9b8327bc vs HEAD | both identical | ✓ PASS |
| Live Try It run | — | not re-run (would stop the operator's Postgres) | ? SKIP → human-verified 2026-12-23 |

### Probe Execution

Not applicable. The phase declares no `scripts/*/tests/probe-*.sh` probe, and it is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| SEC-06 | 152-01 | Root SECURITY.md directs reporters to GitHub private vulnerability reporting, no email, `main` supported | ✓ SATISFIED | truth 1; the route goes live in Phase 153 (deferred row) |
| DOC-37 | 152-02, 152-03 | README reads right for an outsider: what the app is, a try-it path on synthetic data, no real-team reference | ✓ SATISFIED | truths 2–4, 7–15 |

REQUIREMENTS.md maps only SEC-06 and DOC-37 to Phase 152, and both are claimed, so no requirement is orphaned. `summary-extract` returns `requirements_completed` on all three SUMMARYs.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| scripts/__tests__/doc-links.test.sh | 194, 213, 238-240 | `MOVED_TODOS` variable (TODO match) | ℹ️ Info | pre-existing variable name, not a debt marker; untouched by this phase |

There are no TBD, FIXME or XXX markers in any modified file, and no placeholder text in README.md or SECURITY.md.

### Human Verification Required

### 1. Try It browser check (recorded approval)

**Test:** http://localhost:5173/login on the proof stack, desktop width; log in with `admin` / `admin`, then open `/roster`.
**Expected:** The page reads "Riverbend FC", the roster starts with Owen Marsh #1 and Theo Blackwood #2, and no real names appear. The operator approved this on 2026-12-23; confirm the approval stands. No re-run is needed.
**Why human:** A person has to see the rendered, branded page.

### 2. Outsider reading of README opening and SECURITY.md

**Test:** Read README.md lines 1-5 and SECURITY.md as a stranger would.
**Expected:** It is clear what the app is and how to report privately, with no implied knowledge of the team.
**Why human:** Prose quality; the SUMMARYs flag this as human judgment.

### 3. Prohibition dispositions, including the docker-compose.yml comment

**Test:** Review the Prohibitions table above.
**Expected:** Accept the verdicts. In particular, accept 02f1869a's comment-only docker-compose.yml change as a rule 2(b) defect fix that keeps D-01's intent.
**Why human:** Judgment-tier prohibitions need explicit resolution.

### Gaps Summary

There are no gaps. Every roadmap success criterion and plan truth is supported by evidence in the codebase at HEAD 551819b1. The one deviation from a written plan is the docker-compose.yml comment fix (WR-03). It follows CLAUDE.md rule 2(b), changes no runtime value, and leaves the Try It proof valid: the postgres service and every Try It command are unchanged since proof commit 9b8327bc. It is raised for human acceptance as a prohibition item, not a gap. The GitHub private-vulnerability-reporting toggle is Phase 153's (OPS-34).

---

_Verified: 2026-12-24T03:16:27Z_
_Verifier: Claude (gsd-verifier)_
