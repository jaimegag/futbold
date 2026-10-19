# Phase 125: Railway Teardown & Paused Docs - Pattern Map

**Mapped:** 2026-10-19
**Files analyzed:** 10 (1 new, 9 modified). No code, script or test files.
**Analogs found:** 10 / 10 (docs only)

## File Classification

| File | Role | Data Flow | Closest Analog | Match |
|------|------|-----------|----------------|-------|
| `docs/RAILWAY-TEARDOWN.md` (new) | runbook | manual steps | `docs/RAILWAY-SETUP.md`, `docs/CLOUD-RUN-SETUP.md` | exact |
| `docs/RAILWAY-SETUP.md` (banner) | runbook | n/a | itself (preamble, lines 1-10) | exact |
| `.github/workflows/ci-railway.yml` (header comment) | config | n/a | comment style at lines 21-24 of same file | role |
| `README.md` | doc | n/a | n/a | n/a |
| `CLAUDE.md` | doc | n/a | n/a | n/a |
| `docs/DB-MIGRATION.md`, `docs/CLOUDFLARE-R2-SETUP.md`, `frontend/README.md`, `backend/README.md` | doc | n/a | n/a | n/a |

## Runbook style model (`docs/RAILWAY-SETUP.md`, 123 lines)

- Line 1 `# Railway Setup Runbook`, then a prose preamble (lines 3-7) saying "every manual step ... Follow in order ... Claude cannot automate them because they require Railway dashboard and GitHub UI access".
- Line 9-10: `Status reference:` followed by a bullet naming the workflow file.
- Sections: `## 1. Create GitHub Repository` ... `## 9. Verify Test-Gating Works (negative check)` then `## Troubleshooting`. Numbered `## N. Title` headings; inside each, numbered list steps with dashboard click-paths (e.g. "Actions → Railway CI/CD → Run workflow"). Verify steps are numbered lists ending with an expected observation (lines 100-102).
- Troubleshooting (line 112 on) is a 3-column table: `| Symptom | Cause | Fix |`.
- `docs/CLOUD-RUN-SETUP.md` opens the same way (title, "This runbook documents every manual step..."), plus an `**Identifiers**` block using `${PROJECT_ID}` with "substitute your own". Use that placeholder convention (memory: docs portability). Project name per CONTEXT is `futbold-production`; use a placeholder like `<railway-project-name>`, domains as `<your-domain>`.
- Runbook for teardown: preamble, `## 1.` delete project in dashboard (each step with a check), `## 2.` `gh secret delete RAILWAY_TOKEN` then `gh secret list`, `## 3.` plan downgrade to $0, `## 4.` DNS (check each record points to Railway, not Cloud Run, before deleting), `## 5. Restart` (point to RAILWAY-SETUP.md §2, §5, §6-7; list paused-wording edits to revert), `## Troubleshooting` table.

## Current text to edit (line numbers as of now)

**README.md**
- L10: `![Railway](https://img.shields.io/badge/Deployed_on-Railway-0B0D0E?logo=railway&logoColor=white)` -> remove.
- L29: "...in production on Google Cloud Run (primary) and Railway (maintained secondary), both behind custom domains."
- L139 (long line): contains "On Railway, Railway's own builder builds it after the Railway job's `railway up`. That depends on the Railway `frontend` service's Root Directory and Builder settings, which live in the Railway dashboard, not ..." (read the full line before editing; it is one very long line).
- L158: "Both deploy workflows (Cloud Run and Railway) run all three suites and deploy only when all three pass." (still true of the files; reword lightly or leave per D-08 spirit).
- L162: "Futbold runs on two platforms. **Google Cloud Run is the primary production deployment** ... **Railway is a fully maintained secondary** — same app ... Both platforms deploy via a manual GitHub Actions workflow ... neither auto-deploys".
- L165 DB-MIGRATION bullet: "copy data between Railway and Cloud SQL, or from either into a local Postgres" (fine; scripts stay).
- L180-190: `## Deploy to Railway`, L182 `![Futbold on Railway](docs/images/arch-railway.png)` (drop), L184 "Futbold also runs as a maintained secondary production deployment on Railway. CI/CD ... `Railway CI/CD` ...", L186 runbook link, L187-190 four bullets. Cut to a few lines linking `docs/RAILWAY-TEARDOWN.md` and `docs/RAILWAY-SETUP.md`.

**CLAUDE.md**
- L75: "CI's `test-frontend` job gates **both** deploys — the primary `Cloud Run CI/CD` workflow and the secondary manual `Railway CI/CD` workflow" -> add paused note, keep gating facts (D-08). (CONTEXT said "line 75 area".)
- L183 mentions `scripts/db-*.sh` and the CI workflows; no change needed.
- L737-741 `## Deployment — Frontend Port`: L739 `- **Railway:** routes to EXPOSE 80 automatically. No additional config needed.` -> "paused, true on restart". L741 "causes Railway 502s even when Cloud Run tests pass" stays as history.
- Add a short "Railway is paused; Cloud Run is the only live deploy" statement (D-08).

**docs/DB-MIGRATION.md**: L3-5 "**Railway** (primary deploy), **Cloud SQL** (GCP deploy), and a **local** Postgres instance. Both directions between Railway and Cloud SQL are supported". Fix L4 (false claim). Add one-line paused note at top of `## Railway → Cloud SQL / Local Postgres` (L441) and `## Cloud SQL → Railway / Local` (L515). Leave procedures intact.

**docs/CLOUDFLARE-R2-SETUP.md**: L5 "and Railway dashboard — Claude cannot automate them."; `## 7. Set Environment Variables in Railway` (L75); L102-104 "**Railway (prod):** ... run **Actions → Railway CI/CD → Run workflow**". Add paused note at L75 section top and L102 (Cloud Run is the live prod).

**frontend/README.md**: L3 "covers production env vars (Railway and GCP Cloud Run)"; `### Railway` at L9 (table L11-16). Paused note under L9.

**backend/README.md**: L3 "(Railway and GCP Cloud Run)"; L17 "All backend env vars apply to both Railway and GCP Cloud Run unless otherwise noted."; `## Railway Setup` at L38, text L40 "...manual `Railway CI/CD` workflow, `workflow_dispatch`)". Paused note under L38.

**docs/RAILWAY-SETUP.md**: banner goes between L1 title and L3 preamble (blockquote pointing to `docs/RAILWAY-TEARDOWN.md`). Do not touch steps.

## ci-railway.yml header comment

- File starts: L1 `name: Railway CI/CD`, L2 blank, L3 `on:`, L4 `  workflow_dispatch:`. No existing top-of-file header. Comment style elsewhere is `# ` blocks above a key (L21-24 explain `pipefail`). `ci-cloudrun.yml` has no header either (`name: Cloud Run CI/CD`, `workflow_dispatch: {}`).
- Deploy job uses `RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}` at ~L131-138 (`Install Railway CLI` at ~L129); leave untouched.
- Insert comment lines ABOVE line 1 only. Do not change `name:`, jobs, `needs`, triggers, steps.

## Guards: what must stay byte-identical

- `failsafe-binding.test.sh` (CI_RAILWAY at L137, loop at L1433, corpus mutation at L1903/1973/1989) parses jobs/`needs:`/maven step with `yq` and builds fixtures with text anchors (`grep -n -F` first-match, `head -1`, e.g. L1215-1230 notes `shell: bash` occurs at three lines in ci-railway.yml, one being a comment). The corpus requires `cmp -s` that healthy fixtures reproduce the live file. SAFE RULE: header comment must avoid these literal tokens: `pipefail`, `shell: bash`, `continue-on-error`, `needs`, `test-scripts`, `psql --version`, `pg_dump --version`, `-DskipITs`, `if:`, `failIfNoTests`, `name:`. Describe the pause in plain words (paused, Cloud Run, token, teardown runbook). Run `bash scripts/__tests__/failsafe-binding.test.sh`, `ci-wiring.test.sh` afterward (needs `yq`).
- `ci-wiring.test.sh` (L65-93, 109, 147, 242, 310) greps `ci-railway.yml` for `test-scripts:`, `psql --version`, `pg_dump --version`, the integration-test invocation, deploy `needs` regex, step-name parity with ci-cloudrun.yml, and no step-level `continue-on-error`. A comment-only header cannot change these unless it adds those strings.
- `db-migration.integration.test.sh` L102-103 greps ci-railway.yml for `bash scripts/__tests__/ci-wiring.test.sh`; unaffected.

## doc-links.test.sh

- `SCAN_FILES` (L121-129) is a glob, not an explicit list: `CLAUDE.md README.md .planning/ROADMAP.md .planning/STATE.md` plus `docs/*.md`, `.planning/todos/pending/*.md`, `.planning/seeds/*.md`, `.planning/quick/*.md`. So `docs/RAILWAY-TEARDOWN.md` is scanned automatically. NO array edit needed (CONTEXT's conditional does not apply). The new file will also be checked for every cited path.
- A cited path is extracted from backticked strings (L147) and markdown `](...)` targets (L148), then must exist on disk / in git. `ALLOW_ABSENT` (L108-115) holds only `.planning/phases/`, `.planning/REQUIREMENTS.md`, `.planning/quick/`, `.planning/research/`, `.planning/research/SUMMARY.md`, `.planning/sketches/`. Do not add to it.
- Implication: backticked paths in the new runbook (e.g. `docs/RAILWAY-SETUP.md`, `.github/workflows/ci-railway.yml`) resolve; do not backtick placeholder paths or removed files (e.g. `scripts/railway-teardown.sh`, which D-01/D-02 say is never built). Backticked commands like `gh secret delete RAILWAY_TOKEN` are not paths but check how L147-200 filters tokens if in doubt. README must not cite `docs/images/arch-railway.png` as a live path unless kept (file stays in `docs/images/`, so a citation would still resolve).
- Run in a clean worktree (`git worktree add --detach "$(mktemp -d)/check" HEAD`) per CLAUDE.md close step 4; new untracked `docs/RAILWAY-TEARDOWN.md` must be committed first or the clean run will not see it.

## Shared patterns

- Paused-note wording: one consistent sentence across docs: Railway is paused; Cloud Run is the only live deploy; restart steps in `docs/RAILWAY-SETUP.md`, teardown in `docs/RAILWAY-TEARDOWN.md`. Keep the Railway workflow name `Railway CI/CD` unchanged so "Actions → Railway CI/CD → Run workflow" citations still hold.
- Portability: placeholders for project names and domains; give both dashboard and CLI steps (`gh secret list` / GitHub Settings → Secrets and variables → Actions).
- No new tables/columns in planning docs; do not touch REQUIREMENTS.md Status cells.

## No Analog Found

None. A teardown/decommission runbook has no prior example, but the RAILWAY-SETUP structure above covers its shape.

## Metadata

**Search scope:** `docs/`, `.github/workflows/`, `scripts/__tests__/`, README/CLAUDE.md/frontend+backend READMEs.
**Pattern extraction date:** 2026-10-19
