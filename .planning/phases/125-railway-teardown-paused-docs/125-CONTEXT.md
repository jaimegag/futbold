# Phase 125: Railway Teardown & Paused Docs - Context

**Gathered:** 2026-10-19
**Status:** Ready for planning

<domain>
## Phase Boundary

Railway costs $0 and the repo says so plainly. This phase delivers a teardown runbook,
`docs/RAILWAY-TEARDOWN.md` (OPS-21, OPS-22), and rewords the live docs so Railway reads as paused
and Cloud Run as the only live deploy target (OPS-23). The operator then runs the teardown against
the live account (an operator checkpoint). Every Railway artifact stays in the repo, so a restart
needs no rebuild: `ci-railway.yml`, `docs/RAILWAY-SETUP.md`, `scripts/db-*-railway.sh`, and the
`arch-railway` diagram and image.

**This phase ships no script and no test.** See D-01.

</domain>

<decisions>
## Implementation Decisions

### Teardown mechanism (OPS-22 amended)
- **D-01:** **No teardown script.** The operator has no Railway CLI installed, has never used it,
  and won't install it for a platform being switched off. The runbook deletes the project in the
  **Railway dashboard**, whose own delete flow asks for the project name. That dashboard prompt is
  the type-the-name guard. The runbook then removes the secret with one command:
  `gh secret delete RAILWAY_TOKEN`. A guarded script wrapping a single `gh` call doesn't earn
  itself under CLAUDE.md calibration rule 5. OPS-22 in `.planning/REQUIREMENTS.md` and Phase 125
  success criterion 2 in `.planning/ROADMAP.md` were reworded to match in the same commit as this
  file. Status stays `Pending` (enum).
- **D-02:** **No committed test.** With no script there is nothing to test. The answers given earlier
  about the script (name `scripts/railway-teardown.sh`, dry run by default, fail loudly if
  `gh secret delete` fails) are **superseded** by D-01. Do not build any of them.
- **D-03:** The runbook carries the full $0 path, each step with a check that it worked:
  1. delete the project in the dashboard (services + Postgres, **no export**, since Cloud SQL holds
     the real data, per the operator's decision of 2026-10-17)
  2. `gh secret delete RAILWAY_TOKEN`, checked with `gh secret list`
  3. downgrade or cancel the Railway plan until billing shows $0
  4. DNS cleanup (D-04)
  5. a **Restart** section. It points to `docs/RAILWAY-SETUP.md` for rebuilding the project, token,
     secret and domains, and lists which paused-wording edits to revert.

### Custom-domain DNS
- **D-04:** The runbook includes a step to delete the Railway CNAME and TXT records at the DNS
  registrar for the Railway frontend/backend custom domains, once the project is deleted. A CNAME
  left pointing at a deleted Railway host risks subdomain takeover. The step first tells the
  operator to check that each record really points at Railway and not at Cloud Run. The Restart
  section says to add them back, per `docs/RAILWAY-SETUP.md` §5.

### Workflow wording
- **D-05:** `ci-railway.yml` gets a **header comment only**. `name: Railway CI/CD` stays unchanged,
  and the operator explicitly turned down renaming it. The comment says the workflow is paused,
  that Cloud Run (`ci-cloudrun.yml`) is the only live deploy, that a dispatch fails at deploy once
  the token is removed, and that `docs/RAILWAY-TEARDOWN.md` explains how to restart. Jobs, `needs:`,
  triggers and steps stay byte-identical, because `failsafe-binding.test.sh` and `ci-wiring.test.sh`
  parse them. Since the name doesn't change, the docs that cite "Actions → Railway CI/CD → Run
  workflow" still hold and need no repoint.

### README
- **D-06:** Remove the "Deployed on Railway" badge (`README.md:10`). Cut `## Deploy to Railway` down
  to a few lines: paused, Cloud Run is the only live target, links to `docs/RAILWAY-TEARDOWN.md`
  (teardown and restart) and `docs/RAILWAY-SETUP.md`. Drop the `arch-railway.png` embed from the
  README, but keep the file in `docs/images/` and the `.excalidraw` source. Correct the
  "two platforms" and "maintained secondary" claims at lines 29, 139 (the Railway builder sentence),
  158 and 162.

### Other docs
- **D-07:** Beyond the four OPS-23 files, **correct claims that are now false and add a one-line
  paused note** at the top of the Railway sections in `docs/DB-MIGRATION.md` (line 4 still calls
  Railway the "primary deploy"), `docs/CLOUDFLARE-R2-SETUP.md`, `frontend/README.md` and
  `backend/README.md`. **Leave the step-by-step Railway procedures intact**, because they are the
  restart path. `docs/RAILWAY-SETUP.md` gets a paused banner at the top pointing to the teardown
  runbook. Its steps stay as they are.
- **D-08:** CLAUDE.md: state that Railway is paused and Cloud Run is the only live deploy. Keep the
  "both workflows carry the identical job set / gate deploy" facts, because the workflow still
  exists and the guards still parse it. Reword the Railway line in "Deployment — Frontend Port"
  as paused-but-true-on-restart. The scattered "both deploys" phrasing elsewhere stays: it is still
  a true statement about the two workflow files.

### Claude's Discretion
- Exact runbook prose, step ordering inside D-03, and paused-note wording.
- Whether the arch diagram stays mentioned under RAILWAY-SETUP.md.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements & scope
- `.planning/REQUIREMENTS.md` — OPS-21, OPS-22 (amended per D-01), OPS-23; Out of Scope rows
  "Deleting the Railway repo artifacts" and "Exporting Railway Postgres before teardown"
- `.planning/ROADMAP.md` § Phase 125 — success criteria and scope notes (amended alongside this file)

### Files to edit
- `.github/workflows/ci-railway.yml` — header comment only (D-05)
- `docs/RAILWAY-SETUP.md` — paused banner. Its §5 (domains), §6–7 (token/secret) are the restart path
- `README.md` — lines 10, 29, 139, 158, 162, 180–190 (D-06)
- `CLAUDE.md` — line 75 area, "Deployment — Frontend Port" (D-08)
- `docs/DB-MIGRATION.md`, `docs/CLOUDFLARE-R2-SETUP.md`, `frontend/README.md`, `backend/README.md` (D-07)

### Guards that must stay green
- `scripts/__tests__/failsafe-binding.test.sh` — parses `ci-railway.yml` jobs and `needs:`
- `scripts/__tests__/ci-wiring.test.sh` — greps `ci-railway.yml` for test-scripts wiring
- `scripts/__tests__/doc-links.test.sh` — run in a **clean checkout** (CLAUDE.md close procedure
  step 4). Every new path that `docs/RAILWAY-TEARDOWN.md` or an edited doc cites must resolve. Add
  `docs/RAILWAY-TEARDOWN.md` to `SCAN_FILES` if that array lists live docs explicitly.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `docs/RAILWAY-SETUP.md` — its section structure (numbered steps, dashboard click-paths,
  Troubleshooting) is the model for the teardown runbook's style. Its §2 names the project
  `futbold-production`.
- Runbook portability rule (memory: docs portability): use placeholder project names and domains,
  never real ones, and give CLI and browser steps for every external prerequisite.

### Established Patterns
- `scripts/db-export-railway.sh` and `scripts/db-import-railway.sh` stay. The DB-migration
  integration test runs them against an ephemeral container, never Railway, so they keep working
  after teardown.
- `scripts/lib/confirm-target.sh` is a DB-URL guard and is irrelevant now that no script ships.

### Integration Points
- The `RAILWAY_TOKEN` secret is consumed only by `ci-railway.yml`'s deploy job (lines 131–138).

</code_context>

<specifics>
## Specific Ideas

- Railway's dashboard delete, which asks for the project name, stands in for the "type the project
  name" guard in the original OPS-22.
- Operator checkpoint (success criterion 4): after the teardown, the Railway dashboard shows no
  project and a $0 plan, and `gh secret list` no longer shows `RAILWAY_TOKEN`.

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — keyword match only. It is
  gsd-core tooling, not Railway.
- `2026-10-19-roster-actual-positions-from-each-players-last-season.md` — belongs to Phase 127
  (ROST-25).

</deferred>

---

*Phase: 125-railway-teardown-paused-docs*
*Context gathered: 2026-10-19*
