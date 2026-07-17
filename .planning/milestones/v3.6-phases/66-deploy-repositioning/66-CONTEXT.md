# Phase 66: Deploy Repositioning - Context

**Gathered:** 2026-07-12
**Status:** Ready for planning

<domain>
## Phase Boundary

Reposition the project so **Google Cloud Run reads as the primary deploy target** and **Railway as a maintained secondary that deploys manually only**. Three requirements:

- **CD-01** — Rename `.github/workflows/ci.yml` → `.github/workflows/ci-railway.yml`; workflow `name: CI/CD` → `Railway CI/CD` (parallel to `ci-cloudrun.yml` / `Cloud Run CI/CD`). Update every stale reference to the old filename/name.
- **CD-02** — Remove the `on.push` (branches: main) trigger so the Railway workflow runs on `workflow_dispatch` alone; a merge to `main` no longer auto-deploys to Railway.
- **CD-03** — Reposition the README (top badge + Deploy section) so Cloud Run is primary, Railway secondary; no factual deploy detail lost for either platform.

**Not in scope:** removing/retiring Railway (it stays fully maintained); any runtime/scaling change to either platform; the reverse DB migration (Phase 67) or diagrams (Phase 68).
</domain>

<decisions>
## Implementation Decisions

### Top Badge Treatment
- **D-01:** Show **both** deploy badges with **Cloud Run first**, Railway second — add a "Deployed on Google Cloud Run" shields.io badge immediately before the existing "Deployed on Railway" badge (README line ~9). Signals dual-deploy with Cloud Run primary and Railway as maintained secondary. Do NOT drop the Railway badge.

### README Reword Depth
- **D-02:** **Deeper rewrite** (not just a surgical relabel) of the two Deploy sections:
  - Reorder so **"Deploy to GCP Cloud Run" appears above "Deploy to Railway"**.
  - Flip the primary/alternative framing: Cloud Run is described as the **primary** production deployment; Railway as the **maintained secondary/alternative**.
  - Rewrite the deploy-section intros (not just swap two words) and add a short **"which platform / why" note** at the top of the Deploy area orienting the reader (Cloud Run = primary target with the always-warm backend; Railway = maintained alternative). Keep it brief.
  - **Destale the trigger wording:** the Railway section currently says "CI/CD ... on every push to `main`" / "automated test → deploy on push to `main`" — this is FALSE after CD-02. Reword to "manual GitHub Actions workflow (`workflow_dispatch`)", mirroring how the Cloud Run section already reads.

### Cross-Reference Update Breadth
- **D-03:** Fix **all** stale references, **including CLAUDE.md**:
  - `docs/RAILWAY-SETUP.md` — the four `ci.yml` path references (lines ~4, 8, 57, 86) → `ci-railway.yml`, AND the "auto-deploy on push" / trigger prose so it reflects the now-manual `workflow_dispatch` reality (note: the Railway-source-disconnect step at ~line 57 stays valid, but GHA is now a *manual* sole trigger, not automatic).
  - `backend/README.md` line ~40 — "automated deploy on push to `main`" → manual workflow wording; update the `ci.yml` reference if present.
  - `CLAUDE.md` line ~17 — the test-gate rationale mentions "gates the Railway auto-deploy"; update so it no longer claims Railway auto-deploys (the core rule "CI's test-frontend job gates deploy" still holds, but it's a manual deploy now). Keep the rule's intent intact.
  - `README.md` — per D-01/D-02.

### Rename Mechanism & Verification
- **D-04:** Rename with **`git mv`** to preserve file history (not delete+create).
- **D-05:** Verify "merge to `main` no longer deploys" by **static YAML inspection** — assert the renamed workflow's `on:` contains only `workflow_dispatch` and no `push`. Optionally `gh workflow list` to confirm the renamed workflow is still registered. **No live push and no live `workflow_dispatch` deploy** — a real dispatch would perform an actual Railway production deploy and is explicitly out of scope for verification.

### Claude's Discretion
- Exact shields.io badge color/logo slug for the Cloud Run badge (match the existing badge style — flat, logo + label).
- Precise wording of the "which platform / why" note, within the brief/oriented intent above.
- Whether the "which platform" note lives as a one-liner under a shared heading or as intro sentences in each section — planner/executor's call.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements & Roadmap
- `.planning/REQUIREMENTS.md` — v3.6 section, CD-01/CD-02/CD-03 (exact requirement text + Out of Scope table: Railway is NOT being retired)
- `.planning/ROADMAP.md` — Phase 66 detail + success criteria

### Files to change
- `.github/workflows/ci.yml` — the Railway workflow being renamed (`name: CI/CD`, `on: push[main] + workflow_dispatch`, 3 jobs: test-backend ‖ test-frontend → deploy via `railway up`)
- `README.md` — badges (line ~9) + "Deploy to Railway" (~line 118) and "Deploy to GCP Cloud Run" (~line 131) sections
- `docs/RAILWAY-SETUP.md` — `ci.yml` refs at lines ~4, 8, 57, 86 + auto-deploy trigger prose
- `backend/README.md` — line ~40 (Railway CI/CD "automated deploy on push" prose)
- `CLAUDE.md` — line ~17 (frontend-test-gate rationale references "Railway auto-deploy")

### Parallel reference (do NOT change — it's the naming/style template to mirror)
- `.github/workflows/ci-cloudrun.yml` — `name: Cloud Run CI/CD`, `on: workflow_dispatch: {}` — the target shape/name convention for the renamed Railway workflow
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `ci-cloudrun.yml` is the exact template to mirror: `name: Cloud Run CI/CD` + `on: workflow_dispatch: {}`. The renamed Railway workflow should read symmetrically (`name: Railway CI/CD`, `workflow_dispatch`).

### Established Patterns
- The Cloud Run section of the README already models the target prose: "CI/CD is via a manual GitHub Actions workflow (`.github/workflows/ci-cloudrun.yml`)" and "subsequent deploys via the `Cloud Run CI/CD` workflow." Mirror this phrasing for Railway.
- Badges are flat shields.io with `logo=` + label (e.g. `Deployed_on-Railway-...?logo=railway`). Cloud Run badge should match this format.

### Integration Points
- The workflow filename is not referenced by any external GitHub trigger — it's self-contained (`workflow_dispatch` + `push`), consumes `secrets.RAILWAY_TOKEN` and `environment: production`. Renaming the file does not break secret/environment wiring.
- No `frontend/` app code is touched → the CLAUDE.md frontend `lint + test + build` gate is NOT triggered by this phase.
</code_context>

<specifics>
## Specific Ideas

- Symmetry is the guiding aesthetic: after this phase, `ci-railway.yml` / `Railway CI/CD` and `ci-cloudrun.yml` / `Cloud Run CI/CD` should look like siblings, and the two README Deploy sections should read in parallel with Cloud Run leading.
- Railway stays a first-class, fully documented secondary — the change is positioning + trigger, never capability removal.
</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope. (The reverse Cloud SQL → Railway DB copy is Phase 67; the architecture diagrams are Phase 68; both were correctly kept out of this discussion.)
</deferred>

---

*Phase: 66-deploy-repositioning*
*Context gathered: 2026-07-12*
