---
phase: 79-cloud-identity-de-hardcoding
plan: 05
subsystem: infra
tags: [docs, bash, github-actions, gcp, cloud-run, ci-cd, regression-gate]

# Dependency graph
requires:
  - phase: 79-cloud-identity-de-hardcoding
    provides: "plan 79-01's naming contract, plan 79-03's Cloud SQL/bootstrap config split, and plan 79-04's naming_contract (four secrets + five variables) that this plan documents verbatim and the operator creates"
provides:
  - "docs/CLOUD-RUN-SETUP.md and docs/DB-MIGRATION.md fully describe the configuration contract every script and workflow in this phase now resolves from — no real GCP identity value anywhere in either file"
  - "scripts/__tests__/identity-scrub.test.sh — a committed, pattern-based regression gate against re-hardcoding, proven to fire on synthetic offending strings and stay silent on real files and on the phase's own parameterized forms"
  - "GitHub repository configuration (5 secrets, 5 variables) live and verified via gh; a real workflow_dispatch deploy proved the CI path end-to-end"
  - "OPS-15 and OPS-16 marked complete — this phase's two requirements, closed"
affects: [80]

# Actuals (#2632)
actuals:
  tokens: 8300
  tasks: 5
  commits: 7

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Structural-shape regression gate — patterns match a literal-vs-parameterized SHAPE (bare alnum after @/: vs. \\$-prefixed or <angle-bracket>), never the retired literal values themselves, so the gate cannot become a committed hit of what it forbids"
    - "Teeth-proof-by-injection spot check — temporarily reintroducing a synthetic literal into a scrub-target file and confirming the suite goes red, then reverting, as direct evidence the gate is not silently inert (mirrors the convention plan 79-01 established)"

key-files:
  created:
    - scripts/__tests__/identity-scrub.test.sh
  modified:
    - docs/CLOUD-RUN-SETUP.md
    - docs/DB-MIGRATION.md
    - backend/README.md
    - .planning/REQUIREMENTS.md

key-decisions:
  - "Scoped the scrub-gate's file list to the nine deployment-facing artifacts (four scripts, the shared confirm-target library, the CI workflow, three docs) and deliberately excluded scripts/__tests__/deploy-cloudrun-resolution.test.sh and confirm-target.test.sh — both are this phase's own regression suites and legitimately embed literal-shaped SYNTHETIC fixtures (e.g. \"config-file-project:us-central1:futbold-db\") to test config-resolution behavior; including them produced a false positive against intentional test data, not a real hardcode"
  - "Extended A-1's export preamble (not A-8 alone) with RUNTIME_SA/DEPLOYER_SA/SQL_INSTANCE_CONN/BACKEND_URL/FRONTEND_URL so every later local-script invocation in the runbook (A-7, B-1 Option 2, C-1, C-2) resolves from the same session-scoped exports rather than re-deriving or restating them"
  - "Treated the GitHub repo path ('jaimegag/futbold', hardcoded in A-2's WIF table row) as an in-scope fix even though it wasn't in Task 3's explicit repo-wide search list — plan 79-03 had already established GITHUB_REPO as a required config value in bootstrap-gcp.sh for the same reason (T-79-13), so leaving the doc naming it literally would have been an inconsistency, not a deliberate scope boundary"
  - "Added a light correctness fix to A-2 (documenting bootstrap-gcp.sh's newly-required GITHUB_REPO/APEX_DOMAIN exports from plan 79-03) even though Task 1's <action> didn't name A-2 explicitly — omitting it would have left the runbook's own \"provision from scratch\" promise false for a script this same file already documents running"

patterns-established: []

requirements-completed: [OPS-15, OPS-16]

coverage:
  - id: D1
    description: "docs/CLOUD-RUN-SETUP.md documents the full nine-name repository secret/variable contract (gh CLI + gcloud discovery + browser routes, placeholder values only), the A-1 fill-in-once preamble extended to cover every identity value, local/deploy.env, and the false portability caveat removed"
    requirement: "OPS-16"
    verification:
      - kind: unit
        ref: "grep -cE 'example-project-000000|000000000000|riverbendfc|futbold-runtime@[a-z]|futbold-deployer@[a-z]' docs/CLOUD-RUN-SETUP.md == 0; grep -c 'Project portability' docs/CLOUD-RUN-SETUP.md == 0; all 9 names present"
        status: pass
    human_judgment: false
  - id: D2
    description: "docs/DB-MIGRATION.md carries a D-06 export preamble and the three identity occurrences resolve from it; the Prod-Import Safety Guard section (owned by plan 79-02) is untouched; backend/README.md's example origin no longer names the real subdomain"
    requirement: "OPS-16"
    verification:
      - kind: unit
        ref: "grep -cE 'example-project-000000|000000000000|riverbendfc' docs/DB-MIGRATION.md backend/README.md == 0; git diff shows no line change inside the Prod-Import Safety Guard section; bash scripts/__tests__/confirm-target.test.sh == 124/0"
        status: pass
    human_judgment: false
  - id: D3
    description: "A repo-wide working-tree search for the real project id, project number, both service-account addresses, the instance connection name, the Artifact Registry path, and both production hostnames returns zero hits across scripts/, both workflow files, docs/, backend/, and the repo root"
    requirement: "OPS-16"
    verification:
      - kind: manual_procedural
        ref: "eight grep -rn invocations recorded below, each rc=1 (no match); repo-root top-level files (CLAUDE.md, docker-compose.yml, README.md, mockup) also checked"
        status: pass
    human_judgment: false
  - id: D4
    description: "scripts/__tests__/identity-scrub.test.sh: a committed, pattern-based regression gate — four structural-shape patterns, each proven to fire on a synthetic offending string, stay silent on nine real scrub-target files, and stay silent on this phase's own parameterized forms (negative control); a live spot-check (inject-then-revert) confirms the gate is not inert"
    requirement: "OPS-16"
    verification:
      - kind: unit
        ref: "bash scripts/__tests__/identity-scrub.test.sh — 45 passed, 0 failed"
        status: pass
    human_judgment: false
  - id: D5
    description: "GitHub repository configuration (5 secrets: GCP_PROJECT_ID, GCP_PROJECT_NUMBER, GCP_RUNTIME_SA, GCP_DEPLOYER_SA, GCP_SQL_INSTANCE_CONN; 5 variables: GCP_REGION, GCP_BACKEND_SERVICE, GCP_FRONTEND_SERVICE, GCP_AR_REPO_NAME, VITE_API_URL) created by the operator following A-8; three pre-existing branding variables (VITE_TEAM_NAME, VITE_TEAM_LOGO_URL, VITE_CARD_TEMPLATE_URL) survived untouched"
    requirement: "OPS-16"
    verification:
      - kind: manual_procedural
        ref: "gh variable list / gh secret list, independently re-run — 8 variables, 6 secrets (5 GCP_* + pre-existing RAILWAY_TOKEN) listed; three VITE_* branding vars carry May/June 2026 timestamps (untouched), the ten new/refreshed names carry 2026-08-08 timestamps"
        status: pass
    human_judgment: false
  - id: D6
    description: "A real workflow_dispatch of Cloud Run CI/CD completes end-to-end at the pushed HEAD carrying the fully parameterized workflow: preflight passes, all three test jobs pass, both gcloud run deploy steps succeed with --port=80 and --min-instances=1 intact, and both custom-domain URLs serve traffic afterward"
    requirement: "OPS-16"
    verification:
      - kind: e2e
        ref: "gh run view 31260616734 — conclusion success, headSha 851b98f (current HEAD); gh run view --log shows literal '--min-instances=1' and '--port=80' in the deploy job output; curl https://riverbendfc.futbold.example-project-000000.co/ -> 200; curl https://api.riverbendfc.futbold.example-project-000000.co/api/auth/me -> 401 (correct unauthenticated response)"
        status: pass
    human_judgment: false

# Metrics
duration: ~7min (executor tasks 1-3) + operator setup/deploy window
completed: 2026-08-08
status: complete
---

# Phase 79 Plan 05: Cloud Identity De-hardcoding — Documentation, Scrub Gate, and Live Deploy Proof Summary

**Both runbooks now fully describe the configuration contract every script and workflow resolves from (zero real GCP identity anywhere), a pattern-based regression gate pins the contract against re-hardcoding, and a real `workflow_dispatch` deploy — with three genuine runbook defects the operator found and fixed along the way — proves the Cloud Run path still ships. OPS-15 and OPS-16 are closed.**

## Performance

- **Duration:** ~7 min for Tasks 1–3 (executor); Tasks 4–5 (human checkpoints) spanned the operator's setup and live-deploy window, ending 2026-08-07T23:55:05-04:00
- **Started:** 2026-08-07T18:05:07-04:00
- **Completed:** 2026-08-08 (checkpoint resolution + this summary)
- **Tasks:** 5 (3 executed directly, 2 human checkpoints resolved by the operator)
- **Files modified:** 5 (docs/CLOUD-RUN-SETUP.md, docs/DB-MIGRATION.md, backend/README.md, scripts/__tests__/identity-scrub.test.sh created, .planning/REQUIREMENTS.md)

## Accomplishments

- **Task 1 — `docs/CLOUD-RUN-SETUP.md`:** removed the now-false "Project portability" caveat block; extended A-1's fill-in-once preamble with `RUNTIME_SA`, `DEPLOYER_SA`, the derived `SQL_INSTANCE_CONN`, and both custom-domain hostnames so every later command block (A-7, B-1, C-1, C-2) resolves from one place; rewrote A-8 to document all five secrets and five variables with `gh` CLI + `gcloud` discovery commands + a browser walkthrough, flagging `GCP_AR_REPO_NAME` as name-only (not the full registry path); documented `local/deploy.env` in B-1 (gitignore status, shell-wins precedence, the resolved-target echo that makes trusting it safe, and a cross-reference to CLAUDE.md's shell-env-outlives-session warning); also fixed A-2's hardcoded `attribute.repository == 'jaimegag/futbold'` WIF example to read `${GITHUB_REPO}`, consistent with plan 79-03's parameterization of that same script.
- **Task 2 — `docs/DB-MIGRATION.md` and `backend/README.md`:** added a terse D-06 export preamble after the direction-choosing table; replaced all three real-project-id occurrences (the manual verification transcript's `Instance:` line, the cleanup-confirmation `gcloud sql databases list` example, and a troubleshooting line) with references to the preamble variables; left the Prod-Import Safety Guard section byte-identical (confirmed via `git diff`); replaced `backend/README.md`'s example origin's real subdomain label with a neutral placeholder.
- **Task 3 — proof + gate:** ran a repo-wide working-tree search for every real identity value (project id, project number, both service-account addresses, the instance connection name, the Artifact Registry path, both hostnames) across `scripts/`, both workflow files, `docs/`, `backend/`, and the repo root — zero hits (commands and output below). Built `scripts/__tests__/identity-scrub.test.sh`, a **pattern-based**, not literal-based, regression gate: four structural-shape patterns (literal-project service account, literal-project Cloud SQL instance connection name, literal-project Artifact Registry path, numeric project number in a `projects/` path), each proven to fire on a synthetic offending string, stay silent on nine real scrub-target files, and stay silent on this phase's own parameterized forms (`${VAR}`, `${{ secrets.* }}`, `<placeholder>`) via an explicit negative-control section — 45/45 assertions pass. A live spot-check (temporarily reintroducing a synthetic literal-shaped service account into `bootstrap-gcp.sh`, confirming the suite drops to 44/1, then reverting) proves the gate is not silently inert.
- **Task 4 (checkpoint:human-action) — repository configuration, resolved:** the operator created all ten repository secrets/variables following § A-8. While doing so, they found and fixed **three genuine defects in the runbook I wrote** — see Deviations below. Independently re-verified via `gh variable list` / `gh secret list`: 5 new/refreshed secrets, 5 new variables, and the three pre-existing branding variables (`VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL`, `VITE_CARD_TEMPLATE_URL`) survived with their original May/June 2026 timestamps — untouched.
- **Task 5 (checkpoint:human-verify) — live deploy, resolved:** a real `workflow_dispatch` of "Cloud Run CI/CD" (run `31260616734`) completed successfully at `headSha 851b98f` — the pushed HEAD carrying every fix from Task 4, confirmed against the remote (zero `example-project-000000` literals). All four jobs passed (`test-backend`, `test-frontend`, `test-scripts`, `deploy`); the preflight step ran and passed before any build; the deploy log literally shows `--min-instances=1` and `--port=80`. Post-deploy: frontend `200`, backend `/api/auth/me` `401` (correct unauthenticated response) — both re-checked independently, not taken on faith.
- Marked **OPS-15 and OPS-16 complete** in `.planning/REQUIREMENTS.md` (checkbox + traceability table) — verified genuinely satisfied before marking, not assumed: `db-import-cloudsql.sh` has zero hardcoded `SQL_DATABASE`/`SQL_INSTANCE_CONN` constants (both resolve from `CLOUDSQL_DATABASE_URL`/required config), and the repo-wide zero-hit search plus the live green deploy prove OPS-16.

## Task Commits

1. **Task 1: Cloud Run runbook documents full configuration contract** - `268fc06` (docs)
2. **Task 2: Migration runbook and backend README stop naming the live deployment** - `8962af2` (docs)
3. **Task 3: Prove zero committed hits, and pin a regression gate against re-hardcoding** - `a4ca144` (test)
4. **Task 3 fix: gate stops naming the retired literals in its own header** - `1e55f1e` (fix) — self-correction after the gate's own zero-real-identity verify check caught two literal mentions in its explanatory comments and one synthetic teeth-proof string starting with the real `futbold-runtime@` prefix
5. **Task 4 finding 1: A-8 reads the A-1 preamble instead of restating its values** - `e5b0696` (fix)
6. **Task 4 finding 2: A-8 warns before overwriting pre-existing branding variables** - `a9bf9d1` (fix)
7. **Task 4 finding 3: A-8 documents the gh CLI prerequisite and auth guard** - `851b98f` (docs)

Related, not a task commit: `27278b2` — filed a todo (`.planning/todos/pending/2026-08-07-backend-origin-named-twice-across-deploy-paths.md`) for a coupling the operator noticed while doing Task 4 (the backend origin is named `BACKEND_URL` locally but `VITE_API_URL` in CI, two names for one fact, nothing detects drift). Not fixed here — correctly deferred, no runtime risk today.

**Plan metadata:** this commit (docs: complete plan) + REQUIREMENTS.md/STATE.md/ROADMAP.md updates.

## Files Created/Modified

- `docs/CLOUD-RUN-SETUP.md` — portability caveat removed; A-1 preamble extended; A-2 documents `GITHUB_REPO`/`APEX_DOMAIN`; A-8 fully rewritten (10 names, `gh`+`gcloud`+browser routes, existing-deployment overwrite warning, `gh` auth prerequisite); `local/deploy.env` documented in B-1; cross-references added in A-7/C-1/C-2.
- `docs/DB-MIGRATION.md` — D-06 export preamble added; three identity occurrences resolved from it; guard section untouched.
- `backend/README.md` — example origin's real subdomain replaced with a placeholder.
- `scripts/__tests__/identity-scrub.test.sh` — new, 232 lines, 45 assertions, pattern-based regression gate; not wired into CI (Phase 80 / TEST-05 owns that).
- `.planning/REQUIREMENTS.md` — OPS-15 and OPS-16 checked off; traceability table rows updated to Complete.

## Decisions Made

- Scoped the scrub gate to the nine deployment-facing artifacts and deliberately excluded the phase's own two regression suites, which legitimately embed synthetic-but-literal-shaped fixtures — documented in the gate's own header, not a silent gap.
- Extended A-1's preamble (not just A-8) so every later local-script command block in the runbook resolves from one set of exports, matching D-06's "one place to edit" intent all the way through the document, not just in the section explicitly named by the plan.
- Fixed the hardcoded GitHub repo path in A-2's WIF table row for consistency with plan 79-03's `GITHUB_REPO` parameterization, even though Task 3's explicit repo-wide search list didn't separately name it — it's a real, findable identity value under the same "no real identity value in this doc" instruction Task 1 gave for this exact file.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] identity-scrub.test.sh named the retired literals in its own explanatory comments and a teeth-proof fixture**
- **Found during:** Task 3, running the plan's own verify check against the finished gate
- **Issue:** The header comment's "this is NOT a literal grep for X, Y, Z" explanation spelled out the real project id/number/hostname tokens directly, and the SA teeth-proof synthetic string used the real `futbold-runtime@` prefix (`futbold-runtime@synth-project...`) — both are literal identity leaks under the gate's own zero-real-identity requirement.
- **Fix:** Reworded the header generically (no real values named); changed the synthetic SA prefix to `example-runtime@`.
- **Files modified:** scripts/__tests__/identity-scrub.test.sh
- **Verification:** re-ran the plan's exact verify command — `grep -cE 'example-project-000000|000000000000|riverbendfc|futbold-runtime@[a-z]|futbold-deployer@[a-z]' scripts/__tests__/identity-scrub.test.sh` — 0.
- **Committed in:** `1e55f1e`

**2–4. [Runbook defects found during Task 4, fixed by the operator, all genuine findings from following § A-8 as written]**

These are the checkpoint's actual purpose — Task 4 explicitly asks the operator to follow the runbook rather than work from the plan, specifically to find out whether it's correct. It wasn't fully correct:

- **A-8 restated A-1's preamble values as literals** (`e5b0696`), breaking A-1's own "one place to edit" promise — `GCP_SQL_INSTANCE_CONN`'s worked example hardcoded `us-central1` while the adjacent line told the operator to set a different `GCP_REGION`, guaranteeing drift for any non-`us-central1` deployment. Fixed: A-8's `gh` block now reads `${PROJECT_ID}`, `${REGION}`, `${SQL_INSTANCE_CONN}`, `${RUNTIME_SA}`, `${DEPLOYER_SA}`, `${BACKEND_URL}` from the session preamble, and derives the project number live via `gcloud projects describe`.
- **A-8's `gh variable set` block would have silently overwritten three pre-existing branding variables** with placeholders (`VITE_TEAM_NAME` → "My Team Name") on any repository that had already deployed — a genuinely dangerous silent failure mode: the deploy succeeds, the wrong team name ships to the browser, baked into the bundle, no error anywhere. Fixed (`a9bf9d1`): added a `⚠ Existing deployment: stop here` marker splitting new-configuration-safe-to-run from fresh-setup-only, gated on checking `gh variable list` first.
- **A-8 assumed an authenticated `gh` CLI with zero documented prerequisite** — no mention anywhere in the runbook of installing `gh`, authenticating it, or the admin-scope requirement (which fails on the *first* `gh secret set` with a 403, not at login, so a partial run half-populates the config before the operator discovers the gap). Fixed (`851b98f`): added install/auth/verify steps, named the admin-scope trap explicitly, pointed to the browser fallback for anyone who can't/won't install `gh`, and added a runtime `gh auth status` guard to the CLI block itself so a broken auth session fails fast instead of partway through.

---

**Total deviations:** 4 auto-fixed (1 self-correction on the gate itself, 3 genuine runbook defects the checkpoint's own design exists to surface).
**Impact on plan:** All four are correctness fixes to what this plan itself produced in Tasks 1 and 3 — no scope creep, and the three A-8 findings are exactly the kind of discovery the plan's ordering (write the runbook, then have a human actually follow it before the phase closes) was designed to catch. None would have been caught by any automated `<verify>` block, since all three are about an operator's actual experience following prose instructions, not about the doc's static content.

## Repo-Wide Zero-Hit Search — Evidence (ROADMAP criterion 2)

Real values searched for (typed at the command line, never committed): project id `example-project-000000`; project number `000000000000`; both service-account addresses (`futbold-runtime@example-project-000000...`, `futbold-deployer@example-project-000000...`); instance connection name `example-project-000000:us-central1:futbold-db`; Artifact Registry path `us-central1-docker.pkg.dev/example-project-000000`; both hostnames (`riverbendfc.futbold.example-project-000000.co` and its `api.` subdomain, matched via the shared `riverbendfc` substring).

```bash
grep -rn "example-project-000000" scripts .github/workflows docs backend --include="*" 2>/dev/null | grep -v '^\.planning'                    # rc=1 (no hits)
grep -rn "000000000000" scripts .github/workflows docs backend 2>/dev/null                                                     # rc=1
grep -rn "futbold-runtime@example-project-000000" scripts .github/workflows docs backend 2>/dev/null                                          # rc=1
grep -rn "futbold-deployer@example-project-000000" scripts .github/workflows docs backend 2>/dev/null                                         # rc=1
grep -rn "example-project-000000:us-central1:futbold-db" scripts .github/workflows docs backend 2>/dev/null                                   # rc=1
grep -rn "us-central1-docker.pkg.dev/example-project-000000" scripts .github/workflows docs backend 2>/dev/null                                # rc=1
grep -rn "riverbendfc" scripts .github/workflows docs backend 2>/dev/null                                                        # rc=1
grep -rnE "example-project-000000|000000000000|riverbendfc|futbold-runtime@example-project-000000|futbold-deployer@example-project-000000" CLAUDE.md docker-compose.yml README.md mockup 2>/dev/null   # rc=1
```

Every invocation returned `rc=1` (grep's "no match" exit code) — zero hits, across `scripts/`, both `.github/workflows/*.yml` files, `docs/`, `backend/`, and every top-level repo-root file. `.planning/` is deliberately excluded (historical record, per D-01 — git history is untouched and these values remain there by design).

## Scrub Gate — Patterns and Stated Coverage Gap

`scripts/__tests__/identity-scrub.test.sh` matches four structural shapes, never the retired literals:

1. Service-account address whose project component is a bare literal (`@[A-Za-z0-9][A-Za-z0-9.-]*\.iam\.gserviceaccount\.com`)
2. Cloud SQL instance connection name of the literal `project:region:instance` shape (`[A-Za-z0-9][A-Za-z0-9_-]*:[a-z]+-[a-z]+[0-9]+:[A-Za-z0-9][A-Za-z0-9_-]*`)
3. Artifact Registry path whose project component is a bare literal (`[a-z0-9-]+-docker\.pkg\.dev/[A-Za-z0-9][A-Za-z0-9_-]*/`)
4. Numeric project number embedded in a `projects/` path (`projects/[0-9]{5,}/`)

Each pattern is proven, in the suite itself, to (a) fire on a synthetic offending string built from placeholder values, (b) stay silent on all nine real scrub-target files, and (c) stay silent on a negative-control set of the phase's actual parameterized forms (`${VAR}`, `${{ secrets.* }}`/`${{ vars.* }}`, `<angle-bracket>` placeholders). 45/45 assertions pass. A manual spot-check (inject a synthetic literal into `bootstrap-gcp.sh`, confirm the suite goes 44/1, revert, confirm clean) additionally proves the gate is not silently inert.

**Stated gap, not overclaimed:** production hostnames are **not** covered by this gate. A team's subdomain label (`riverbendfc`) is an arbitrary string with no structural signature — pattern-matching it would require either an allowlist of every legal hostname (defeating the point of a forkable deployment) or embedding the real value in the gate itself (a committed hit of exactly what it forbids). Hostname coverage is the one-time repo-wide search above, plus the fact that both hostnames now resolve from configuration (`vars.VITE_API_URL`, operator-supplied `BACKEND_URL`/`FRONTEND_URL`) rather than being hardcoded anywhere. This is stated in the suite's own header comment, not just here.

**Not wired into CI** — Phase 80 (TEST-05) owns orphaned-bash-suite CI wiring, alongside `deploy-cloudrun-resolution.test.sh` from plan 79-01.

## Live Deploy Evidence (D-08)

- **Run:** [`31260616734`](https://github.com/jaimegag/futbold/actions/runs/31260616734), workflow "Cloud Run CI/CD", `workflow_dispatch`, conclusion `success`.
- **SHA:** `851b98f` — the pushed HEAD carrying every fix from Task 4 (confirmed the remote has zero `example-project-000000` literals before trusting this as evidence of the real change, not a stale copy).
- **Jobs:** `test-backend` ✓, `test-scripts` ✓, `test-frontend` ✓, `deploy` ✓ — all four passed.
- **Preflight:** the "Verify required repository configuration" step ran and passed before any image build, per the log.
- **Deploy flags confirmed in the actual log** (not assumed): `--min-instances=1` and `--port=80` both present verbatim in the `deploy` job output.
- **Live traffic, re-checked independently:** `curl https://riverbendfc.futbold.example-project-000000.co/` → `200`; `curl https://api.riverbendfc.futbold.example-project-000000.co/api/auth/me` → `401` (correct unauthenticated response, not an error).
- **Still points at the same project/services/database as before** — this phase parameterizes only; nothing was re-pointed (per REQUIREMENTS.md's explicit non-goal, line 167).

## Issues Encountered

None blocking beyond the deviations already documented above.

## User Setup Required

None further. Task 4's repository secret/variable creation is complete and independently re-verified via `gh variable list` / `gh secret list`.

## Next Phase Readiness

- OPS-15 and OPS-16 are both complete. Phase 79's four ROADMAP success criteria are all satisfied: zero committed identity hits (proven), the live deploy path proven end-to-end (proven), every new variable/secret documented with CLI+browser setup steps (proven, and hardened by three real defects the checkpoint caught), and nothing about the live deployment's target changed (confirmed — same project, same services, same database).
- `scripts/__tests__/identity-scrub.test.sh` and `scripts/__tests__/deploy-cloudrun-resolution.test.sh` are both committed, both green, and both **not yet wired into CI** — Phase 80 (TEST-05) inherits both.
- A follow-up todo (`2026-08-07-backend-origin-named-twice-across-deploy-paths.md`) is filed but not urgent — no runtime risk, cheapest folded into a phase that's already touching `deploy-cloudrun.sh` or `ci-cloudrun.yml`.
- Per this plan's explicit scope, the phase's own completion (ROADMAP checkbox, UAT, security verification) is **not** done here — that's the orchestrator's job, not this plan's.

## Self-Check: PASSED

- FOUND: docs/CLOUD-RUN-SETUP.md
- FOUND: docs/DB-MIGRATION.md
- FOUND: backend/README.md
- FOUND: scripts/__tests__/identity-scrub.test.sh
- FOUND: commit 268fc06 (Task 1)
- FOUND: commit 8962af2 (Task 2)
- FOUND: commit a4ca144 (Task 3)
- FOUND: commit 1e55f1e (Task 3 self-fix)
- FOUND: commit e5b0696 (Task 4 finding 1)
- FOUND: commit a9bf9d1 (Task 4 finding 2)
- FOUND: commit 851b98f (Task 4 finding 3)
- FOUND: live run 31260616734, conclusion success, headSha 851b98f

---
*Phase: 79-cloud-identity-de-hardcoding*
*Completed: 2026-08-08*
