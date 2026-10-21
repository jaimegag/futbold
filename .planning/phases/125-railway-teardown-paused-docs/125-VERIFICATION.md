---
phase: 125-railway-teardown-paused-docs
verified: 2026-10-21T03:27:48Z
status: passed
score: 12/12 must-haves verified
covered_files:
  - .github/workflows/ci-railway.yml
  - .planning/phases/125-railway-teardown-paused-docs/125-01-PLAN.md
  - .planning/phases/125-railway-teardown-paused-docs/125-01-SUMMARY.md
  - .planning/phases/125-railway-teardown-paused-docs/125-02-PLAN.md
  - .planning/phases/125-railway-teardown-paused-docs/125-02-SUMMARY.md
  - CLAUDE.md
  - README.md
  - backend/README.md
  - docs/CLOUDFLARE-R2-SETUP.md
  - docs/DB-MIGRATION.md
  - docs/RAILWAY-SETUP.md
  - docs/RAILWAY-TEARDOWN.md
  - frontend/README.md
covered_digest: "v3:sha256:eaaeab5b216f1630db002abef7113eb846aa9d3989aca3411e6aba3e2f13f29f"
covered_files_note: "REQUIREMENTS.md, ROADMAP.md and STATE.md deliberately not listed (CLAUDE.md, Verification fingerprints). Recomputed with verification.fingerprint after 1a6f7a82, the verifier-advised one-line grep fix in docs/RAILWAY-TEARDOWN.md:78 (prose only)"
behavior_unverified: 0
overrides_applied: 0
residuals:
  - item: "SC4 '$0 plan': Railway plan is cancelled and paid through 2026-10-28; billing reads $0 only after that date"
    owner: operator
    action: "On or after 2026-10-28, open Railway billing and confirm no plan is listed and nothing accrues. If a plan still shows, cancel again (runbook step 3, Troubleshooting row 3)"
    source: "125-02-SUMMARY.md, Notes item 1"
advisory:
  - finding: "Runbook step 5's `git log --oneline --grep='125-01'` hint misses the 12 fix(125) commits that later reworded the same paused text, so `git show` on the listed commits shows pre-review wording"
    category: other
    reason: "Prose only; the file-by-file revert list above the hint is still correct. Cheap prose fix (CLAUDE.md rule 2 exemption): widen the grep to `--grep='(125'`"
    evidence_status: "observed by git log; no behavior impact"
---

# Phase 125: Railway Teardown & Paused Docs Verification Report

**Phase Goal:** Railway costs nothing and the repo says so plainly. Cloud Run is the only live deploy target, Railway is paused, and a runbook says how to bring it back. The Railway artifacts stay in the repo so a restart needs no rebuild.
**Verified:** 2026-10-21T03:27:48Z
**Status:** passed (with one named residual, SC4's billing lapse on 2026-10-28)
**Re-verification:** No, initial verification

## Goal Achievement

### Observable Truths

ROADMAP success criteria (SC1 to SC4) are the contract. Plan must-haves that restate an SC are merged into it. Exact-text must-haves from 125-01 (E1 to E24) are judged on intent: each drift was traced to a 125-REVIEW-FIX entry.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / OPS-21: `docs/RAILWAY-TEARDOWN.md` walks through deleting the project with its services and Postgres (no export), removing `RAILWAY_TOKEN`, taking the plan to $0, and a restart | VERIFIED | File tracked at HEAD, 90 lines. `grep '^## '` is exactly the seven headings in plan order (diff empty). Step 1.3 deletes the services, Postgres and volume with no export. Step 2.1 deletes the secret. Step 3 cancels the plan. Step 5 covers the restart. Every numbered step ends with a `Check:`. |
| 2 | SC2 / OPS-22: the project is deleted in the dashboard behind its type-the-name prompt, the secret goes with one `gh secret delete`, and no script or Railway CLI is involved | VERIFIED | Step 1.2 names the type-the-name prompt as the guard. Step 2.1 has `gh secret delete RAILWAY_TOKEN`, checked with `gh secret list` and `gh secret list --env production`. Zero matches for `railway-teardown.sh` or `railway (login\|down\|link\|unlink\|delete\|up)`. `git diff --name-status 0b5a7ac6 HEAD` outside `.planning/` lists 8 `M` doc files and 1 `A` (the runbook). No script, test or workflow file was added. |
| 3 | D-04: step 0 records the domains, step 4 runs `dig` on each record, keeps Cloud Run records and gives the takeover reason, and step 5 adds the records back | VERIFIED | Step 0.2 records each domain, its CNAME and TXT before deletion. Step 4.1 has `dig +short CNAME` and keeps `.googlehosted.com` CNAMEs and apex A/AAAA records (the apex part was added by IN-02). Step 4.2 says "subdomain takeover". Step 5.2 says to re-add them per RAILWAY-SETUP §4 step 4 and §5 step 4. |
| 4 | D-03 step 5: the restart cites RAILWAY-SETUP §2–§8 and DB-MIGRATION, and lists all eight paused-wording files | VERIFIED | The restart block contains §2 through §8, `docs/DB-MIGRATION.md` ("Cloud SQL → Railway / Local") and all eight file paths. A re-subscribe item was added by WR-04, and the CORS item was reworded to "check" by WR-06. |
| 5 | SC3 / OPS-23 / D-05: `ci-railway.yml` gets only a header comment, and everything from `name: Railway CI/CD` down is byte-identical to 0b5a7ac6 | VERIFIED | `tail -n +10` diffed against `git show 0b5a7ac6:...ci-railway.yml` is empty (BODY_IDENTICAL). `yq '.name'` returns `Railway CI/CD`. Numstat is `9 0`, not the plan's `7 0`, because the header is 8 comment lines plus 1 blank instead of E1's 6 plus 1. The longer header comes from WR-01 (1ee6fef3, the "no repo change beyond reverting" wording, with the separate restart line folded in) and IN-06 (5ed1e9b1, cancelled-and-lapsing instead of "costs nothing"). The header still says paused, names Cloud Run as the only live target, says a dispatch fails at deploy, and points at the runbook. |
| 6 | SC3 / D-05: `ci-cloudrun.yml` is untouched | VERIFIED | `git diff --stat 0b5a7ac6 HEAD -- .github/workflows/ci-cloudrun.yml` is empty. |
| 7 | SC3 / D-06: the README has no Railway badge, its section is `## Railway (paused)` linking both runbooks, the diagram embed is gone while the diagram files stay, and the "two platforms" and "maintained secondary" claims are corrected | VERIFIED | 5 shields.io badges remain, including Cloud Run's; `logo=railway` count is 0. The `## ` heading list equals the base with one heading renamed. E3, E5 and E7 match verbatim. Drift from E2, E4 and E6 is explained: "Everything in the repo that a restart needs" (WR-01), "lived in the Railway dashboard" (IN-04), "and cancelling its plan" plus "costs $0 once its cancelled plan lapses" (IN-06). The DB-MIGRATION and R2 bullets got restart qualifiers (IN-04). The only `arch-railway` mention left is the prose in the paused section; there is no `![...]` embed. |
| 8 | SC3 / D-07: `docs/RAILWAY-SETUP.md` carries a paused banner, and every step below it is unchanged | VERIFIED | `sed '3,9d'` diffed against 0b5a7ac6 is empty, so the only change is the 7-line banner. The plan's E8 banner was 5 lines. WR-02 (e8b9ef30) limited the restart to §2–§8, skips §1 and calls §9 optional. Headings are unchanged. |
| 9 | SC3 / D-08: CLAUDE.md says Railway is paused and Cloud Run is the only live deploy, keeps the "both workflows ... both gate `deploy`" sentence, and changes nothing else | VERIFIED | Numstat is `3 2`. The three hunks are the `**Deploy:**` Stack bullet, the test-frontend gating clause and the `Railway (paused since Phase 125; true again on a restart)` line. The job-set sentence appears exactly once, verbatim. The `**Deploy:**` bullet's wording differs from E9 only by WR-01's clause. No other "both deploys" phrasing changed. |
| 10 | D-07: DB-MIGRATION, CLOUDFLARE-R2-SETUP, frontend/README and backend/README no longer claim Railway is live or primary, carry paused notes, and keep their procedures and headings | VERIFIED | All `#`–`####` headings are unchanged in all five D-07/D-08 docs. DB-MIGRATION (`6 2`) and backend/README (`4 2`) match the plan exactly. frontend/README is `4 2` instead of `3 1` because IN-03 corrected the Cloud Run `VITE_API_URL` source row. CLOUDFLARE-R2-SETUP is `20 9` instead of `8 4` because WR-05 (Cloud Run §8 paragraph and both-platform Troubleshooting fixes) and WR-06 (the "Omit `<railway-app-domain>`" line and the "Why" prose) added lines. The Railway procedures and tables are intact. Outside `.planning/`, no file still calls Railway "primary" or "maintained secondary". |
| 11 | SC3: the script guards are green (failsafe-binding, ci-wiring, doc-links in a clean checkout), and so is the frontend gate | VERIFIED | Re-run by the verifier at HEAD 3eb72aec. failsafe-binding: `Results: 31 passed, 0 failed`, `=== FAILSAFE-BINDING PASSED ===`. ci-wiring: `Results: 41 passed, 0 failed`. doc-links in a throwaway worktree: `PASS: all 128 checkable cited paths resolve`, `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`. Frontend: lint exit 0, build exit 0, `vitest --no-file-parallelism` 50/50 files, 652/652 tests. |
| 12 | SC4: the operator ran the teardown: no project in the dashboard, a $0 plan, and `RAILWAY_TOKEN` gone from GitHub secrets, with no collateral damage | VERIFIED (named residual) | Token: the verifier's own `gh secret list` (names only) shows exactly `GCP_DEPLOYER_SA GCP_PROJECT_ID GCP_PROJECT_NUMBER GCP_RUNTIME_SA GCP_SQL_INSTANCE_CONN`. The `--env production` list is empty, and the only environment is `production`. Pre-flight showed `railway_token_repo=present`, so the change is real. Project gone, 2 domains / 4 records deleted with none ending `.googlehosted.com`, and GitHub App access removed are operator-attested in 125-02-SUMMARY. The post-teardown health line read backend `401`, frontend `200`. **$0 plan:** cancelled and paid through 2026-10-28, lapsing with no further action. See "SC4 rating" below. |

**Score:** 12/12 truths verified (0 present, behavior-unverified). Truth 12 carries one named residual.

### SC4 rating: passed with a named residual, not human_needed

- **Every action the SC requires has been taken and confirmed.** The project is deleted, the plan is cancelled, the secret is gone (verified independently here), and the DNS and GitHub App cleanup is done. The SC's checkpoint, an operator running the runbook against the live account, has happened.
- **What is left is a timed lapse on Railway's side.** No one has to do anything. "Railway costs nothing" already holds in the sense the goal cares about: no project exists, nothing new accrues, and the last period was prepaid before this phase.
- **A `human_needed` item would add no evidence.** Today is 2026-10-20, and the check cannot pass before 2026-10-28. The item would either hold the phase open for 8 days or get approved without anything to look at. CLAUDE.md calibration rule 2 covers exactly this: record a named residual and close the phase.
- **Not deferred under Step 9b.** No later phase covers it. It is a calendar check, not roadmap work.
- **Recommendation to the orchestrator:** file a pending todo dated 2026-10-28, "confirm Railway billing shows no plan". 125-02-SUMMARY is otherwise the only record of this, and nothing will raise it on that date.

### Exact-text drift ledger (125-01 must-haves vs HEAD)

Every drift traced to a REVIEW-FIX entry. **No drift was found that no REVIEW-FIX entry explains.**

| File | Plan pin | HEAD | Explained by |
|------|----------|------|--------------|
| `.github/workflows/ci-railway.yml` | E1, 7 lines, `7 0` | 9 lines, `9 0`; body byte-identical | WR-01 (1ee6fef3), IN-06 (5ed1e9b1) |
| `README.md` | E2, E4, E6 verbatim, `9 15` | `11 17` | WR-01, IN-04 (11225629), IN-06 |
| `docs/RAILWAY-SETUP.md` | E8, 5 lines | 7-line banner; body byte-identical | WR-02 (e8b9ef30) |
| `CLAUDE.md` | E9 verbatim, `3 2` | `3 2`; E9 clause reworded | WR-01 |
| `docs/RAILWAY-TEARDOWN.md` | 89 lines, plan prose | 90 lines; headings exact | WR-01, WR-03, WR-04, WR-06, IN-01, IN-02, IN-05 |
| `docs/CLOUDFLARE-R2-SETUP.md` | `8 4` | `20 9`; E17–E20 verbatim, E21 parenthetical kept | WR-05 (18b3f3ee), WR-06 (65af2082) |
| `frontend/README.md` | `3 1` | `4 2`; E22 and E23 verbatim | IN-03 (21a5f6d3) |

IN-05 was marked "requires human verification" in REVIEW-FIX because it departs from the reviewer's suggested fix. I checked it. Commit 599ae647's PROJECT.md hunk replaces "a confirm-guarded script" with "a teardown runbook with no script". That records a decision, not paused wording, so leaving it out of the revert list is correct. Adding it would have the restart restore a false claim. The adapted fix stands.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `docs/RAILWAY-TEARDOWN.md` | Runbook with `gh secret delete RAILWAY_TOKEN` | VERIFIED | Exists, tracked, substantive (90 lines, 7 sections, troubleshooting table with 7 rows). Linked from README, CLAUDE.md, the ci-railway.yml header, RAILWAY-SETUP, DB-MIGRATION, R2, frontend/README and backend/README. |
| `.github/workflows/ci-railway.yml` | `# PAUSED since Phase 125 (October 2026)` header | VERIFIED | Line 1 starts with that prefix, and the body is byte-identical. |
| `README.md` | `## Railway (paused)` | VERIFIED | Present, and links both runbooks. |
| `docs/RAILWAY-SETUP.md` | `> **Paused (Phase 125, October 2026).**` | VERIFIED | Line 3. |
| `CLAUDE.md` | `- **Deploy:** Google Cloud Run is the only live deploy target` | VERIFIED | Line 8. |
| `125-02-SUMMARY.md` | `TOKEN_GONE_OK` | VERIFIED | Present, and confirmed independently by the verifier's `gh secret list`. |
| Kept Railway artifacts | `ci-railway.yml`, `RAILWAY-SETUP.md`, `db-export-railway.sh`, `db-import-railway.sh`, `arch-railway.png`, `arch-railway.excalidraw` | VERIFIED | `git ls-files --error-unmatch` succeeds for all six. Nothing was deleted or moved. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| README `## Railway (paused)` and CLAUDE.md `**Deploy:**` | `docs/RAILWAY-TEARDOWN.md` | doc-links scan | WIRED | 128 checkable paths resolve in a clean worktree. |
| ci-railway.yml header | failsafe-binding and ci-wiring anchors | the header contains no corpus anchor | WIRED | 31/0 and 41/0 at HEAD, after the two header rewordings. |
| Runbook step 5 | RAILWAY-SETUP §2–§8, DB-MIGRATION "Cloud SQL → Railway / Local" | restart path | WIRED | Both targets exist. The RAILWAY-SETUP steps are byte-identical below the banner, and the banner now names the same §2–§8 list. |
| 125-02 PREFLIGHT | TEARDOWN_HEALTH | same probes | WIRED | Only `railway_token_repo` changed (present to absent). The verifier's own secret list matches. |

### Data-Flow Trace (Level 4)

Not applicable. This phase changes docs and a comment only, with no rendered dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| The workflow is still parsed the same | `yq '.name' .github/workflows/ci-railway.yml` | `Railway CI/CD` | PASS |
| The workflow body is unchanged | `diff <(tail -n +10 ci-railway.yml) <(git show 0b5a7ac6:...)` | empty | PASS |
| The token is gone and the GCP secrets are kept | `gh secret list --json name` | 5 `GCP_*` names, no `RAILWAY_TOKEN` | PASS |
| The `production` environment is kept | `gh api .../environments` | `production` | PASS |
| The restart hint finds the commits | `git log --oneline --grep='125-01'` | f15e59de, 599ae647, 1dc4d48d, plus 2112bd03 and 52e8254f | PASS (see the advisory) |

### Probe Execution

No `scripts/*/tests/probe-*.sh` is declared or implied. The phase's guards ran as suites (truth 11).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| OPS-21 | 125-01, 125-02 | A teardown runbook covers the project, services and Postgres delete, `RAILWAY_TOKEN` removal, the plan to $0, and the restart | SATISFIED | Truths 1, 3, 4, 12 |
| OPS-22 (amended) | 125-01, 125-02 | Dashboard delete with the name prompt, one `gh secret delete`, no script | SATISFIED | Truth 2, plus the verifier's secret list |
| OPS-23 | 125-01 | ci-railway.yml, RAILWAY-SETUP, README and CLAUDE.md describe Railway as paused, with Cloud Run as the only live target | SATISFIED | Truths 5 to 11 |

No orphans. REQUIREMENTS.md maps only OPS-21, OPS-22 and OPS-23 to Phase 125, and all three are claimed by the plans. The Status cells read `Complete` (enum-safe).

### Strict Properties (checked byte-for-byte or by set)

| Property | Result |
|----------|--------|
| ci-railway.yml is identical from `name: Railway CI/CD` down to 0b5a7ac6 | HOLDS (empty diff) |
| ci-cloudrun.yml is untouched | HOLDS (empty diff) |
| No script, test, guard or CI step was added | HOLDS (the non-planning diff is 8 modified docs plus 1 added runbook) |
| No Railway artifact was deleted | HOLDS (all six tracked) |
| The runbook headings are exact and in order | HOLDS (empty diff) |
| No real hostname or project name was committed | HOLDS. The live root domain (derived from `gh variable get VITE_API_URL`, never printed) appears in 0 added lines across the whole phase diff, `.planning/` included. The only domain-like strings added are the generic suffixes `.up.railway.app` and `.googlehosted.com`. The one match for the Railway project name is in 125-PATTERNS.md, quoting `docs/RAILWAY-SETUP.md` §2, which has carried that name since 2026-04-05 (6e8c003f). Not new disclosure, and the project no longer exists. |
| No `.planning/` path and no `#anchor` path in the runbook | HOLDS (0 and 0) |
| CLAUDE.md keeps the "both workflows ... both gate `deploy`" sentence | HOLDS (1 verbatim match) |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (all phase-modified files, added lines) | n/a | TBD/FIXME/XXX/TODO/HACK/placeholder | none found | n/a |
| `docs/RAILWAY-TEARDOWN.md` | 78 | `--grep='125-01'` misses the fix(125) rewording commits | Info | A restart operator using `git show` sees pre-review wording. The file list above the hint is still correct. Cheap prose fix: `--grep='(125'`. |

### Human Verification Required

None. The operator's live-account confirmations are already recorded in 125-02-SUMMARY. The one remaining observation, billing on or after 2026-10-28, is a named residual (see "SC4 rating"), not a verification item.

### Gaps Summary

No gaps. Every ROADMAP success criterion and plan must-have holds in the codebase or on the live account. The verifier re-ran every guard on HEAD 3eb72aec and checked the secret list independently. All exact-text drift from the 125-01 E-texts traces to a REVIEW-FIX entry, and every strict property holds byte-for-byte. Open items:

1. **Named residual:** confirm Railway billing shows no plan on or after 2026-10-28. A todo is recommended.
2. **Advisory, a cheap prose fix:** widen the runbook's `git log --grep='125-01'` hint to `--grep='(125'`.

---

_Verified: 2026-10-21T03:27:48Z_
_Verifier: Claude (gsd-verifier)_
