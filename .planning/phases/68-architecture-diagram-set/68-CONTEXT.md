# Phase 68: Architecture Diagram Set - Context

**Gathered:** 2026-07-13
**Status:** Ready for planning

<domain>
## Phase Boundary

Full redesign of the README architecture documentation into **three Excalidraw diagrams** (source + rendered PNG), replacing the single current diagram. Three requirements:

- **DIAG-01** — Platform-agnostic **logical** architecture diagram (React/Nginx frontend → Spring Boot backend → Postgres, SubTime CSV import, R2 photo storage, session/token auth, player view), no deploy-platform specifics.
- **DIAG-02** — **Google Cloud** deployment diagram (Cloud Run frontend scale-to-zero + backend always-warm `min-instances=1`, Cloud SQL, Cloudflare R2, Artifact Registry, Secret Manager, GitHub Actions → WIF deploy path).
- **DIAG-03** — **Railway** deployment diagram (Railway frontend + backend services, Railway Postgres, Cloudflare R2, now-manual GitHub Actions → Railway deploy path).

Each diagram ships as a committed Excalidraw source + a rendered PNG, embedded in the README.

**Not in scope:** the app screenshots (roster/global-stats/player-card/match-view) stay as-is; no new product features; the UAT debt (Phase 69).
</domain>

<decisions>
## Implementation Decisions

### Format & Rendering
- **D-01:** **Excalidraw** (hand-drawn aesthetic, matching today's style) — NOT Mermaid (user finds it weak for architecture/stack diagrams) and NOT hand-authored SVG. Three `.excalidraw` source files, committed and editable.
- **D-02:** **Claude authors the `.excalidraw` sources AND attempts to render the PNGs by driving excalidraw.com in the browser** (Claude-in-Chrome automation: load/import each scene → export PNG → save into the repo). **Fallback:** if the browser export proves flaky/unreliable, hand off to the user for a ~2-min manual export per diagram at excalidraw.com. The PNG-render/export step is the known-fragile part of this phase — plan it as a distinct step with the manual fallback and a checkpoint, not as an assumed-autonomous action.

### README Layout (Architecture + Deployment split)
- **D-03:** The **logical** diagram (DIAG-01) goes under the existing `## Architecture` section (README ~line 22), replacing the current `docs/images/futbold-arch.png` embed. The **two deployment** diagrams (DIAG-02 GCP, DIAG-03 Railway) go in the **Deploy area** (the `## Deploy` / `## Deploy to GCP Cloud Run` ~L126 / `## Deploy to Railway` ~L136 sections that Phase 66 established) — each platform diagram co-located with its own runbook subsection (GCP diagram atop the Cloud Run section, Railway diagram atop the Railway section) OR grouped under the `## Deploy` intro; exact spot is executor's discretion, but keep logical-in-Architecture and deployment-in-Deploy separated. Do NOT invent a second `## Deployment` heading that collides with the existing `## Deploy`.

### Detail Level (clean / essential)
- **D-04:** Deployment diagrams are **clean and readable at a glance**, not exhaustive. Show the core boxes + key managed services; the runbooks (`CLOUD-RUN-SETUP.md`, `RAILWAY-SETUP.md`, `CLOUD-RUN-COST.md`) carry the exhaustive detail.
  - **GCP (DIAG-02):** Cloud Run frontend (scale-to-zero) + Cloud Run backend (**always-warm `min-instances=1`**), Cloud SQL (Postgres 16), Cloudflare R2, plus Artifact Registry / Secret Manager / Workload Identity Federation shown compactly; GitHub Actions → WIF → Cloud Run as a **manual `workflow_dispatch`** deploy path.
  - **Railway (DIAG-03):** Railway frontend + backend services, Railway Postgres, Cloudflare R2; GitHub Actions → Railway as a **manual `Railway CI/CD` (`workflow_dispatch`)** deploy path.

### Old Asset Handling (supersede / remove)
- **D-05:** **Remove** the current `docs/futbold-arch.excalidraw` and `docs/images/futbold-arch.png` (`git rm`) once the new set is in place — the roadmap already states the old PNG reference is superseded. No orphaned stale asset; no dangling README image link.

### Content corrections vs. today's diagram (bake into DIAG-01)
- **D-06:** The redesigned **logical** diagram must fix two staleness/gap issues in the current one: (a) **add Cloudflare R2 photo storage** (absent today); (b) **remove the stale "auto-deploy" / "test + deploy on main" labels** — deploys are now manual (`workflow_dispatch`) after Phase 66. Since DIAG-01 is platform-agnostic, either show CI/CD generically (a manual GitHub Actions deploy, no platform) or omit deploy-trigger detail from the logical view entirely (deploy specifics belong in DIAG-02/03). Keep the current logical structure (Clients → Services → Data, with session-auth / token-link / REST / JDBC / CSV-upload relationships).

### Claude's Discretion
- Exact `.excalidraw` source file names and location (e.g. a `docs/diagrams/` subdir vs. `docs/`) and PNG file names in `docs/images/` (e.g. `arch-logical.png` / `arch-gcp.png` / `arch-railway.png`).
- Visual layout, color palette, and box grouping within each diagram (match the current diagram's clean grouped-boxes style).
- Exact placement of the two deployment diagrams within the Deploy area (per D-03).
- Whether to author scenes via the Excalidraw MCP (`mcp__excalidraw__*`) or by writing `.excalidraw` JSON directly — whichever produces clean editable sources.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements & Roadmap
- `.planning/REQUIREMENTS.md` — v3.6 section, DIAG-01/02/03
- `.planning/ROADMAP.md` — Phase 68 detail + success criteria (notes DIAG-02 must reflect backend always-warm / frontend scale-to-zero)

### Current diagram + README
- `docs/futbold-arch.excalidraw` — the existing logical diagram source to redesign/replace (structure to mirror: Clients → Deployment Services → Data; text labels: Manager/Player browsers, GitHub Actions, Frontend React 19+Vite+Nginx, Backend Spring Boot 3, Postgres 16, SubTime CSV; relationships: session auth / token link / REST / JDBC / CSV upload / auto-deploy). To be `git rm`'d per D-05.
- `docs/images/futbold-arch.png` — current rendered PNG (embedded at README ~line 24); to be removed per D-05.
- `README.md` — `## Architecture` (~L22), `## Deploy` (~L122), `## Deploy to GCP Cloud Run` (~L126), `## Deploy to Railway` (~L136).

### Deployment ground-truth (for DIAG-02 / DIAG-03 accuracy)
- `scripts/deploy-cloudrun.sh` + `.github/workflows/ci-cloudrun.yml` — GCP deploy reality (Cloud Run ×2, `--min-instances=1` backend, WIF, `--set-secrets`, Artifact Registry, Cloud SQL connector)
- `.github/workflows/ci-railway.yml` — Railway deploy reality (manual `workflow_dispatch`, `railway up` frontend+backend)
- `docs/CLOUD-RUN-COST.md` — backend always-warm / frontend scale-to-zero specifics
- `.planning/PROJECT.md` Context section — R2 storage, Cloud SQL instance `example-project-000000:us-central1:futbold-db`, secrets, always-warm state
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- The current `docs/futbold-arch.excalidraw` is the structural template for DIAG-01 — same grouped-boxes layout, updated content.
- The README already has the section skeleton (`## Architecture`, `## Deploy` + per-platform subsections from Phase 66) — the diagrams slot into existing headings, minimal prose churn.

### Established Patterns
- README embeds images as `![alt](docs/images/<name>.png)` (see the current arch + the screenshot grid).
- Excalidraw MCP tools (`mcp__excalidraw__create_view`, `export_to_excalidraw`, `save_checkpoint`) are available for authoring scenes; Claude-in-Chrome tools (`mcp__claude-in-chrome__*`) are available for driving excalidraw.com to export PNGs.

### Integration Points
- No application/`frontend/`/backend code touched — this phase is diagrams + README + doc-asset removal only. The CLAUDE.md frontend `lint + test + build` gate does NOT apply.
- The two deployment diagrams pair with the Phase-66 repositioned Deploy sections (Cloud Run primary, Railway secondary) — keep that framing consistent (Cloud Run first).
</code_context>

<specifics>
## Specific Ideas

- "An agnostic architecture diagram similar to what we have today, plus two deployment-specific ones (Google Cloud + Railway)" — the user's own framing at milestone start.
- Aesthetic matters to the user (they rejected Mermaid on looks) — the hand-drawn Excalidraw style is a deliberate choice; the three diagrams should read as a consistent set.
- Verification is content/existence-based (PNG files exist, non-trivial size, embedded in README, old asset gone, no broken image link), NOT a live app run.
</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope. (UAT debt closure → Phase 69, the last v3.6 phase.)
</deferred>

---

*Phase: 68-architecture-diagram-set*
*Context gathered: 2026-07-13*
