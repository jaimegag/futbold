---
phase: 125-railway-teardown-paused-docs
verified: 2026-10-24T03:12:25Z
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
covered_digest: "v3:sha256:eb181759b8a4b3f3a8535521367e6e7574e081ffb39bc62d937a690fe01fd685"
covered_files_note: "REQUIREMENTS.md, ROADMAP.md and STATE.md deliberately not listed (CLAUDE.md, Verification fingerprints). Re-verified 2026-10-24 after quick task 261023-tb3 (commit d684d47c) edited CLAUDE.md, a covered file and a phase deliverable, which made the prior v3 digest (eaaeab5b..., written at 47fec69e) read stale. `git diff --quiet 47fec69e HEAD` is clean for the other 12 covered files; the CLAUDE.md diff is only the IT count in Testing & Verification (nine -> ten ITs, PlayerLastSeasonTieBreakIT added to the list), outside every Phase 125 hunk. CLAUDE.md kept in the set, not dropped. Digest recomputed with verification.fingerprint, same covered_files list."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 12/12
  previous_verified: 2026-10-21T03:27:48Z
  cause: "stale digest: d684d47c (quick task 261023-tb3) edited CLAUDE.md"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
residuals:
  - item: "SC4 '$0 plan': Railway plan is cancelled and paid through 2026-10-28; billing reads $0 only after that date"
    owner: operator
    action: "On or after 2026-10-28, open Railway billing and confirm no plan is listed and nothing accrues. If a plan still shows, cancel again (runbook step 3, Troubleshooting row 3)"
    source: "125-02-SUMMARY.md, Notes item 1"
advisory:
  - finding: "Runbook step 5's `git log --oneline --grep='125-01'` hint misses the 12 fix(125) commits that later reworded the same paused text, so `git show` on the listed commits shows pre-review wording"
    category: other
    reason: "Prose only; the file-by-file revert list above the hint is still correct. Cheap prose fix (CLAUDE.md rule 2 exemption): widen the grep to `--grep='(125'`"
    evidence_status: "RESOLVED by 1a6f7a82 (before the prior report's commit 47fec69e). Re-checked at HEAD d684d47c: docs/RAILWAY-TEARDOWN.md:78 reads `git log --oneline --grep='(125' -- . ':(exclude).planning'`. Kept here for the record."
---

# Phase 125: Railway Teardown & Paused Docs Verification Report

**Phase Goal:** Railway costs nothing and the repo says so plainly. Cloud Run is the only live deploy target, Railway is paused, and a runbook says how to bring it back. The Railway artifacts stay in the repo so a restart needs no rebuild.
**Verified:** 2026-10-24T03:12:25Z
**Status:** passed (with one named residual, SC4's billing lapse on 2026-10-28)
**Re-verification:** Yes. The cause is a stale digest, not a gap. The prior report (passed, 12/12, 2026-10-21T03:27:48Z) read `stale` after d684d47c (quick task 261023-tb3) edited CLAUDE.md.

## Re-verification scope

- **What changed in the covered set since the prior report (47fec69e):** `git diff --quiet 47fec69e HEAD -- <file>` is clean for 12 of the 13 covered files. It is also clean for `.github/workflows/ci-cloudrun.yml`, which truth 6 depends on but which is not in the covered set. Only `CLAUDE.md` changed.
- **The CLAUDE.md change:** d684d47c has two hunks, both in Testing & Verification. Line 79 changes "the nine `*IT.java`" to "the ten `*IT.java`". Lines 89-90 change "The nine ITs" to "The ten ITs" and add `PlayerLastSeasonTieBreakIT` to the list. It touches none of Phase 125's three hunks: the `**Deploy:**` bullet (line 8), the test-frontend gating clause (line 76) and the `Railway (paused since Phase 125; true again on a restart)` line (line 740). It does not touch the job-set sentence either. **No Phase 125 must-have is affected.**
- **Other repo changes since 47fec69e** (114 files, Phases 126-128 and the quick task): backend and frontend source and tests, plus `docs/POSITION-MAPPING.md`. None of them is a covered file, none is a Railway or deploy artifact, and neither workflow file is among them. They matter only to truth 11's frontend and guard gates, which were re-run (see below).
- **Mode:** a full re-check of truth 9 (its evidence file changed) and truth 11 (gates re-run at HEAD). The other ten truths got a regression check: their evidence files are byte-identical to the prior report, plus the cheap spot-checks below.

## Goal Achievement

### Observable Truths

ROADMAP success criteria (SC1 to SC4) are the contract. Plan must-haves that restate an SC are merged into it. Exact-text must-haves from 125-01 (E1 to E24) are judged on intent: each drift was traced to a 125-REVIEW-FIX entry.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / OPS-21: `docs/RAILWAY-TEARDOWN.md` walks through deleting the project with its services and Postgres (no export), removing `RAILWAY_TOKEN`, taking the plan to $0, and a restart | VERIFIED (regression) | The file is unchanged since 47fec69e. Prior evidence holds: 90 lines, seven headings in plan order, step 1.3 deletes with no export, step 2.1 deletes the secret, step 3 cancels the plan, step 5 restarts, and every step ends with a `Check:`. |
| 2 | SC2 / OPS-22: the project is deleted in the dashboard behind its type-the-name prompt, the secret goes with one `gh secret delete`, and no script or Railway CLI is involved | VERIFIED (regression) | The runbook is unchanged. Phase 125's own non-planning diff (`0b5a7ac6..47fec69e`) is fixed history: 8 modified docs plus 1 added runbook. Nothing in `47fec69e..HEAD` adds a Railway script, test or workflow. |
| 3 | D-04: step 0 records the domains, step 4 runs `dig` on each record, keeps Cloud Run records and gives the takeover reason, and step 5 adds the records back | VERIFIED (regression) | The runbook is unchanged. |
| 4 | D-03 step 5: the restart cites RAILWAY-SETUP §2–§8 and DB-MIGRATION, and lists all eight paused-wording files | VERIFIED (regression) | The runbook, RAILWAY-SETUP and DB-MIGRATION are all unchanged. |
| 5 | SC3 / OPS-23 / D-05: `ci-railway.yml` gets only a header comment, and everything from `name: Railway CI/CD` down is byte-identical to 0b5a7ac6 | VERIFIED | Re-run at HEAD: `diff <(tail -n +10 ci-railway.yml) <(git show 0b5a7ac6:...)` prints `BODY_IDENTICAL`, and `yq '.name'` returns `Railway CI/CD`. The file is unchanged since 47fec69e. The PAUSED header is as described in the prior report (WR-01, IN-06). |
| 6 | SC3 / D-05: `ci-cloudrun.yml` is untouched | VERIFIED | Re-run at HEAD: `git diff --quiet 0b5a7ac6 HEAD -- .github/workflows/ci-cloudrun.yml` is clean, so the file is still untouched through every later phase as well. |
| 7 | SC3 / D-06: the README has no Railway badge, its section is `## Railway (paused)` linking both runbooks, the diagram embed is gone while the diagram files stay, and the "two platforms" and "maintained secondary" claims are corrected | VERIFIED (regression) | README.md is unchanged since 47fec69e. Re-checked: `logo=railway` count is 0 and `## Railway (paused)` is at line 179. |
| 8 | SC3 / D-07: `docs/RAILWAY-SETUP.md` carries a paused banner, and every step below it is unchanged | VERIFIED (regression) | The file is unchanged since 47fec69e. |
| 9 | SC3 / D-08: CLAUDE.md says Railway is paused and Cloud Run is the only live deploy, keeps the "both workflows ... both gate `deploy`" sentence, and changes nothing else | VERIFIED | Fully re-checked at HEAD d684d47c. Line 8 reads `- **Deploy:** Google Cloud Run is the only live deploy target (...). Railway is paused since Phase 125: ...`. Line 76 still names `Cloud Run CI/CD`, the only live deploy, and `Railway CI/CD`, paused since Phase 125. Line 740 still reads `Railway (paused since Phase 125; true again on a restart)`. The job-set sentence ("Both workflows carry an identical `test-backend` / `test-frontend` / `test-scripts` job set, and both gate `deploy` on all three") matches exactly once. The phase's own numstat (`git diff --numstat 0b5a7ac6 47fec69e -- CLAUDE.md`) is still `3 2`. The HEAD numstat against base is `6 5`, and the extra `3 3` is d684d47c's IT-count edit, which is outside Phase 125 and none of its hunks. "Changes nothing else" is a property of the phase's commits, and it still holds. |
| 10 | D-07: DB-MIGRATION, CLOUDFLARE-R2-SETUP, frontend/README and backend/README no longer claim Railway is live or primary, carry paused notes, and keep their procedures and headings | VERIFIED (regression) | All four files are unchanged since 47fec69e. |
| 11 | SC3: the script guards are green (failsafe-binding, ci-wiring, doc-links in a clean checkout), and so is the frontend gate | VERIFIED | Re-run by this verifier at HEAD d684d47c in a fresh `git clone` (in the session scratchpad, outside the repo). failsafe-binding: `=== FAILSAFE-BINDING PASSED ===` (31 == README). ci-wiring: `Results: 41 passed, 0 failed`, exit 0. doc-links: `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`. archive-policy also reads CLAUDE.md and passed (`=== ARCHIVE-POLICY PASSED ===`). Frontend in the same clean clone (with `node_modules` symlinked): lint exit 0, build exit 0, `vitest run --no-file-parallelism` 53/53 files and 673/673 tests. That is up from the prior 50/652 because of Phases 126-128's tests. |
| 12 | SC4: the operator ran the teardown: no project in the dashboard, a $0 plan, and `RAILWAY_TOKEN` gone from GitHub secrets, with no collateral damage | VERIFIED (named residual) | Token re-checked today: `gh secret list` (names only) shows exactly `GCP_DEPLOYER_SA GCP_PROJECT_ID GCP_PROJECT_NUMBER GCP_RUNTIME_SA GCP_SQL_INSTANCE_CONN`, and the `--env production` list is empty. Project deletion and the DNS and GitHub App cleanup are operator-attested in 125-02-SUMMARY, which is unchanged. **$0 plan:** cancelled and paid through 2026-10-28, so it is still before the lapse date. The residual is carried forward. |

**Score:** 12/12 truths verified (0 present, behavior-unverified). Truth 12 carries one named residual. No regressions.

### SC4 rating: passed with a named residual, not human_needed

The rating is carried forward from the initial verification. Nothing has changed.

- **Every action the SC requires has been taken and confirmed.** The project is deleted, the plan is cancelled, the secret is gone (re-verified independently on 2026-10-24), and the DNS and GitHub App cleanup is done.
- **What is left is a timed lapse on Railway's side.** No one has to do anything.
- **A `human_needed` item would add no evidence.** The check cannot pass before 2026-10-28. This re-verification ran on 2026-10-23 local (2026-10-24 UTC), so the date is still ahead. CLAUDE.md calibration rule 2 applies: record a named residual and close the phase.
- **Not deferred under Step 9b.** No later phase covers it. It is a calendar check, not roadmap work.
- **Recommendation to the orchestrator** (repeated): if it does not exist yet, file a pending todo dated 2026-10-28, "confirm Railway billing shows no plan".

### Exact-text drift ledger (125-01 must-haves vs HEAD)

Unchanged from the initial verification. Every drift traced to a REVIEW-FIX entry. The only covered file that changed since then is CLAUDE.md, and its new hunks do not touch E9 or any other pinned text.

| File | Plan pin | HEAD | Explained by |
|------|----------|------|--------------|
| `.github/workflows/ci-railway.yml` | E1, 7 lines, `7 0` | 9 lines, `9 0`; body byte-identical | WR-01 (1ee6fef3), IN-06 (5ed1e9b1) |
| `README.md` | E2, E4, E6 verbatim, `9 15` | `11 17` | WR-01, IN-04 (11225629), IN-06 |
| `docs/RAILWAY-SETUP.md` | E8, 5 lines | 7-line banner; body byte-identical | WR-02 (e8b9ef30) |
| `CLAUDE.md` | E9 verbatim, `3 2` | phase diff `3 2`; E9 clause reworded. The HEAD-vs-base `6 5` adds d684d47c's IT count (not Phase 125) | WR-01 |
| `docs/RAILWAY-TEARDOWN.md` | 89 lines, plan prose | 90 lines; headings exact | WR-01, WR-03, WR-04, WR-06, IN-01, IN-02, IN-05, plus 1a6f7a82 (advisory grep fix) |
| `docs/CLOUDFLARE-R2-SETUP.md` | `8 4` | `20 9`; E17–E20 verbatim, E21 parenthetical kept | WR-05 (18b3f3ee), WR-06 (65af2082) |
| `frontend/README.md` | `3 1` | `4 2`; E22 and E23 verbatim | IN-03 (21a5f6d3) |

### Advisory

| # | Finding | Category | Status |
|---|---------|----------|--------|
| 1 | Runbook step 5's revert-commit grep hint missed the fix(125) commits | other | Resolved by 1a6f7a82. HEAD line 78 uses `--grep='(125'`. Kept for the record. |

No new advisory findings. The only new change in the covered set is the IT-count edit, which is outside this phase's scope.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `docs/RAILWAY-TEARDOWN.md` | Runbook with `gh secret delete RAILWAY_TOKEN` | VERIFIED | Unchanged since 47fec69e. Its links resolve (doc-links passed in a clean clone). |
| `.github/workflows/ci-railway.yml` | `# PAUSED since Phase 125 (October 2026)` header | VERIFIED | Unchanged. The body is byte-identical to base. |
| `README.md` | `## Railway (paused)` | VERIFIED | Line 179. |
| `docs/RAILWAY-SETUP.md` | `> **Paused (Phase 125, October 2026).**` | VERIFIED | Unchanged. |
| `CLAUDE.md` | `- **Deploy:** Google Cloud Run is the only live deploy target` | VERIFIED | Line 8 at HEAD. |
| `125-02-SUMMARY.md` | `TOKEN_GONE_OK` | VERIFIED | Unchanged. The secret list was re-confirmed. |
| Kept Railway artifacts | `ci-railway.yml`, `RAILWAY-SETUP.md`, `db-export-railway.sh`, `db-import-railway.sh`, `arch-railway.png`, `arch-railway.excalidraw` | VERIFIED | `git ls-files --error-unmatch` succeeds for all six at HEAD (`KEPT_OK`). |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| README `## Railway (paused)` and CLAUDE.md `**Deploy:**` | `docs/RAILWAY-TEARDOWN.md` | doc-links scan | WIRED | Clean clone at d684d47c: 6 passed, 0 failed. |
| ci-railway.yml header | failsafe-binding and ci-wiring anchors | the header contains no corpus anchor | WIRED | At HEAD: failsafe-binding passed with 31 checks, ci-wiring 41 passed and 0 failed. |
| Runbook step 5 | RAILWAY-SETUP §2–§8, DB-MIGRATION "Cloud SQL → Railway / Local" | restart path | WIRED | All three files are unchanged. |
| 125-02 PREFLIGHT | TEARDOWN_HEALTH | same probes | WIRED | Unchanged. The secret list re-check agrees. |

### Data-Flow Trace (Level 4)

Not applicable. This phase changes docs and a comment only, with no rendered dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| The workflow is still parsed the same | `yq '.name' .github/workflows/ci-railway.yml` | `Railway CI/CD` | PASS |
| The workflow body is unchanged | `diff <(tail -n +10 ci-railway.yml) <(git show 0b5a7ac6:...)` | empty (`BODY_IDENTICAL`) | PASS |
| ci-cloudrun.yml is untouched through HEAD | `git diff --quiet 0b5a7ac6 HEAD -- .github/workflows/ci-cloudrun.yml` | clean | PASS |
| The token is gone and the GCP secrets are kept | `gh secret list --json name` | 5 `GCP_*` names, no `RAILWAY_TOKEN`; the production env list is empty | PASS |
| Only CLAUDE.md changed among the covered files | `git diff --quiet 47fec69e HEAD -- <each>` | 12 unchanged, 1 changed (CLAUDE.md, IT count only) | PASS |

### Probe Execution

No `scripts/*/tests/probe-*.sh` is declared or implied. The phase's guards ran as suites (truth 11).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| OPS-21 | 125-01, 125-02 | A teardown runbook covers the project, services and Postgres delete, `RAILWAY_TOKEN` removal, the plan to $0, and the restart | SATISFIED | Truths 1, 3, 4, 12 |
| OPS-22 (amended) | 125-01, 125-02 | Dashboard delete with the name prompt, one `gh secret delete`, no script | SATISFIED | Truth 2, plus the re-checked secret list |
| OPS-23 | 125-01 | ci-railway.yml, RAILWAY-SETUP, README and CLAUDE.md describe Railway as paused, with Cloud Run as the only live target | SATISFIED | Truths 5 to 11 |

No orphans (unchanged from the initial verification).

### Strict Properties (checked byte-for-byte or by set)

| Property | Result |
|----------|--------|
| ci-railway.yml is identical from `name: Railway CI/CD` down to 0b5a7ac6 | HOLDS (re-run at HEAD) |
| ci-cloudrun.yml is untouched | HOLDS (re-run at HEAD, through every later phase) |
| No script, test, guard or CI step was added by Phase 125 | HOLDS (phase history is unchanged) |
| No Railway artifact was deleted | HOLDS (all six tracked at HEAD) |
| The runbook headings are exact and in order | HOLDS (file unchanged) |
| No real hostname or project name was committed | HOLDS (phase history is unchanged; d684d47c adds only IT class names) |
| CLAUDE.md keeps the "both workflows ... both gate `deploy`" sentence | HOLDS (1 verbatim match at HEAD) |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `CLAUDE.md` (d684d47c's added lines) | 79, 89-90 | TBD/FIXME/XXX/TODO/HACK/placeholder | none found | n/a |
| `docs/RAILWAY-TEARDOWN.md` | 78 | the old `--grep='125-01'` hint | resolved (1a6f7a82) | none |

### Human Verification Required

None. The one remaining observation, billing on or after 2026-10-28, is a named residual, not a verification item.

### Gaps Summary

No gaps and no regressions. The re-verification came from a stale digest only. d684d47c (quick task 261023-tb3) changed CLAUDE.md's IT count, which no Phase 125 must-have depends on. All 12 truths hold at HEAD d684d47c. The script guards and the frontend gate were re-run green in a clean clone, and the secret list was re-checked live. Open items:

1. **Named residual (carried forward):** confirm Railway billing shows no plan on or after 2026-10-28.
2. **Advisory:** resolved by 1a6f7a82. Nothing to do.

---

_Verified: 2026-10-24T03:12:25Z (re-verification; initial 2026-10-21T03:27:48Z)_
_Verifier: Claude (gsd-verifier)_
