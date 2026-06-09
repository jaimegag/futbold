# Phase 39: Developer Documentation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-05
**Phase:** 39-Developer Documentation
**Areas discussed:** Root README scope, frontend/README fate, Env file completeness, GCP setup doc format

---

## Root README scope

| Option | Description | Selected |
|--------|-------------|----------|
| Yes — parallel section | Add 'Deploy to GCP Cloud Run' section mirroring Railway section — brief description + link to backend/README | ✓ |
| No — mention only in sub-READMEs | Keep root README Railway-focused; backend/README covers Cloud Run entirely | |

**User's choice:** Parallel section

---

| Option | Description | Selected |
|--------|-------------|----------|
| Dedicated 'Configuration' section | New top-level section before 'Run Locally' listing every config file with purpose | ✓ (evolved) |
| Inline per run path | Each run path documents its env files inline | |

**User's choice (free-text):** "Let's confirm what's used — is root .env really used? If only frontend one is used, remove what's not needed."

**Notes:** Prompted a live audit. Found: root `.env` IS used by docker-compose for VITE_ build args; `frontend/.env.local` is used by Vite dev server. Both contain the same vars but serve different paths. Current README has a bug — Option A says create `frontend/.env.local` but docker-compose reads root `.env`. User's conclusion: consolidate to `frontend/.env.local` only, update docker-compose to read from there, remove root `.env` and `.env.example`.

---

| Option | Description | Selected |
|--------|-------------|----------|
| Top-level env_file in docker-compose.yml | Add `env_file: ./frontend/.env.local` at top level — modern Compose, no command changes | ✓ |
| Document --env-file flag | No docker-compose change; add `--env-file frontend/.env.local` to run command | |
| You decide | Let planner handle | |

**User's choice:** Top-level env_file

---

| Option | Description | Selected |
|--------|-------------|----------|
| Yes — create frontend/.env.example | Standard convention; users `cp frontend/.env.example frontend/.env.local` | ✓ |
| No — document vars inline in README | Skip example file; README shows values directly | |

**User's choice:** Yes — create frontend/.env.example

---

| Option | Description | Selected |
|--------|-------------|----------|
| Dedicated 'Configuration' section | Single section before 'Run Locally', no repetition | ✓ |
| Inline per run path | Each run path has its own env setup step | |

**User's choice:** Dedicated 'Configuration' section

---

## frontend/README fate

| Option | Description | Selected |
|--------|-------------|----------|
| Replace entirely with project docs | Wipe boilerplate; write practical README covering env vars + dev commands | ✓ |
| Append project docs below boilerplate | Keep Vite boilerplate at top, add env tables below | |

**User's choice:** Replace entirely

---

| Option | Description | Selected |
|--------|-------------|----------|
| Env var tables only | Railway table + Cloud Run table — matches DOC-05 and DOC-06 exactly | |
| Env vars + frontend dev commands | Add npm install, npm run dev, npm run build section as well | ✓ |

**User's choice:** Env vars + frontend dev commands

---

## Env file completeness

| Option | Description | Selected |
|--------|-------------|----------|
| No — add VITE_CARD_TEMPLATE_URL in Phase 41 | frontend/.env.example documents what's currently needed; Phase 41 adds the new var | ✓ |
| Yes — add it now as optional/commented | Forward-looking addition in frontend/.env.example | |

**User's choice:** No — add in Phase 41

---

| Option | Description | Selected |
|--------|-------------|----------|
| Optional — only needed for photo upload in production | R2 vars documented as optional with note about local storage fallback | ✓ |
| Required — document all vars regardless | Complete reference with clarification on when needed | |

**User's choice:** Optional — only needed for photo upload in production

---

## GCP setup doc format

| Option | Description | Selected |
|--------|-------------|----------|
| backend/README only — no separate docs/ file | backend/README gets a 'GCP Cloud Run Setup' section | ✓ |
| Separate docs/CLOUDRUN-SETUP.md runbook | Mirrors RAILWAY-SETUP.md pattern; backend/README links to it | |

**User's choice:** backend/README only

---

| Option | Description | Selected |
|--------|-------------|----------|
| Script-first: explain what to do, reference the script | Show `bash scripts/bootstrap-gcp.sh`, explain what it does, list manual post-script steps | ✓ |
| Full prose runbook | Step-by-step like RAILWAY-SETUP.md — every gcloud command spelled out | |

**User's choice:** Script-first

---

## Claude's Discretion

- Exact wording, section ordering, and table formatting within each README
- Whether backend/README includes a "Local Development" section for the Spring Boot dev server

## Deferred Ideas

None
