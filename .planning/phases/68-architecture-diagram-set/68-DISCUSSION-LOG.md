# Phase 68: Architecture Diagram Set - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-13
**Phase:** 68-architecture-diagram-set
**Areas discussed:** Diagram format & rendering, README layout, Deployment-diagram detail level, Old asset handling

---

## Diagram Format & Rendering

| Option | Description | Selected |
|--------|-------------|----------|
| Mermaid (GitHub-native) | Inline ```mermaid blocks; autonomous, diffable | (rejected — user finds Mermaid weak for architecture/stack diagrams) |
| Excalidraw + PNG | Hand-drawn; PNG export not headless-automatable | ✓ (via follow-up) |
| Hand-authored SVG | Crisp/corporate; fully autonomous | (not chosen) |

**User's choice:** Excalidraw. First pass: user dislikes Mermaid's look; leaned Excalidraw if SVG were "less polished."

### Follow-up — Excalidraw sub-path vs SVG (corrected framing: SVG = crisp, not "less polished")

| Option | Description | Selected |
|--------|-------------|----------|
| Excalidraw — I author + auto-export via browser | Author .excalidraw sources; render PNGs by driving excalidraw.com in the browser; manual fallback | ✓ |
| Excalidraw — I author, you export PNGs | Author sources; user does manual PNG export | |
| SVG — crisp, fully autonomous | Committed .svg embedded in README; no export step | |

**User's choice:** Excalidraw — I author + auto-export via browser
**Notes:** Claude authors the three .excalidraw sources and attempts PNG export via Claude-in-Chrome; if flaky, user does the ~2-min manual export per diagram. The render step is the known-fragile part of the phase.

---

## README Layout

| Option | Description | Selected |
|--------|-------------|----------|
| Architecture + Deployment split | Logical under ## Architecture; the two platform diagrams in the Deploy area | ✓ |
| All three under ## Architecture | Keep all diagrams together | |

**User's choice:** Architecture + Deployment split
**Notes:** Pairs with the Phase-66 Deploy sections. Note the README already has a `## Deploy` heading — do not add a colliding `## Deployment`.

---

## Deployment-Diagram Detail Level

| Option | Description | Selected |
|--------|-------------|----------|
| Clean / essential | Core boxes + key managed services; runbooks carry exhaustive detail | ✓ |
| Fully detailed | Every component + connector | |

**User's choice:** Clean / essential
**Notes:** GCP: Cloud Run ×2 (backend always-warm, frontend scale-to-zero), Cloud SQL, R2, + Secret Manager/Artifact Registry/WIF compactly. Railway: services + Postgres + R2 + manual GHA.

---

## Old Asset Handling

| Option | Description | Selected |
|--------|-------------|----------|
| Supersede / remove | git rm the old .excalidraw + .png | ✓ |
| Keep alongside | Leave old files in place | |

**User's choice:** Supersede / remove
**Notes:** Roadmap already says the old PNG reference is superseded; avoids an orphaned stale asset.

---

## Claude's Discretion

- .excalidraw source file names/location + PNG names in docs/images/.
- Visual layout, palette, box grouping within each diagram (match current clean grouped-boxes style).
- Exact placement of the two deployment diagrams within the Deploy area.
- Authoring via Excalidraw MCP vs. direct .excalidraw JSON.

## Deferred Ideas

None — discussion stayed within phase scope. UAT debt closure → Phase 69.
