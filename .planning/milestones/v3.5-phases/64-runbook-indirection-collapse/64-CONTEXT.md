# Phase 64: Runbook Indirection Collapse - Context

**Gathered:** 2026-07-08
**Status:** Ready for planning

<domain>
## Phase Boundary

Collapse the `README → backend/README → docs/CLOUD-RUN-SETUP.md` two-hop Cloud Run runbook indirection so the operational runbook is reachable from the root README in a **single hop** to `docs/CLOUD-RUN-SETUP.md`. Docs-only (DOC-09). No scripts, no code, no CI changes.

The essential change is a small edit to the root `README.md` §"Deploy to GCP Cloud Run" section (currently ~line 135): it points at `backend/README.md` and mislabels it "the full runbook," when the actual runbook lives in `docs/CLOUD-RUN-SETUP.md`. Fix it to link directly to the runbook, mirroring the Railway section directly above it.

</domain>

<decisions>
## Implementation Decisions

### Root README fix (the core change)
- **D-01:** In root `README.md` §"Deploy to GCP Cloud Run", replace the line `See **[backend/README.md](backend/README.md)** for the full runbook and **[frontend/README.md](frontend/README.md)** for frontend env vars.` with a version that links **directly** to the runbook and cites the READMEs only for env vars — mirroring the Railway section's pattern directly above it. Target shape: `See **[docs/CLOUD-RUN-SETUP.md](docs/CLOUD-RUN-SETUP.md)** for the full runbook, **[backend/README.md](backend/README.md)** for backend env vars, and **[frontend/README.md](frontend/README.md)** for frontend env vars.` (exact wording is Claude's discretion, but it MUST: (a) link directly to `docs/CLOUD-RUN-SETUP.md` as the runbook, (b) no longer call `backend/README.md` "the full runbook", (c) preserve the backend + frontend env-var pointers). The existing intro sentence and the bullet list of what the runbook covers stay.

### Scope boundary — minimal, root-only
- **D-02:** Only the root `README.md` is edited. `backend/README.md` is **left as-is** — its "GCP Cloud Run Setup" section is honestly labeled ("See docs/CLOUD-RUN-SETUP.md for the full GCP Cloud Run setup runbook"), sits next to the canonical backend env-var table, and is a valid *secondary* entry point. It was never the pointer-to-a-pointer problem; the problem was the ROOT README forcing readers through it. Removing the *required* middle hop = fixing the root link only. Do NOT trim, stub, or restructure `backend/README.md`.
- **D-03:** The **Railway** deploy path is out of scope and untouched. Railway is already one hop from the root README (`README → docs/RAILWAY-SETUP.md`). DOC-09 is specifically the Cloud Run two-hop. No symmetry pass on the Railway sections of either README.

### Verification
- **D-04:** Verify with a **docs link-sanity check** (grep/path assertions, no test framework):
  - Root `README.md` §"Deploy to GCP Cloud Run" contains a direct link to `docs/CLOUD-RUN-SETUP.md` and does NOT route the runbook through `backend/README.md` (i.e., `backend/README.md` is no longer described as "the full runbook" in that section).
  - The relative links touched in that section resolve to real files: `docs/CLOUD-RUN-SETUP.md`, `backend/README.md`, `frontend/README.md` all exist.
  - No dead/dangling relative links introduced in the edited section.

### Claude's Discretion
- Exact wording/punctuation of the reworded root README sentence, as long as D-01's three requirements hold.
- Whether the link-sanity check is a shell snippet in the plan's verify block or an inline reasoning check — either satisfies D-04 (no automated test framework needed for a docs change).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirement
- `.planning/REQUIREMENTS.md` §Docs — DOC-09 (the sole requirement: single canonical pointer, not a pointer-to-a-pointer).

### Files under change / reference
- `README.md` §"Deploy to GCP Cloud Run" (~lines 131–140) — the ONLY file edited. Contains the two-hop `See backend/README.md for the full runbook` line to fix. The Railway section directly above (~lines 121–129) is the pattern to mirror (it links directly to `docs/RAILWAY-SETUP.md` + `frontend/README.md`).
- `backend/README.md` §"GCP Cloud Run Setup" (~lines 42–44) — read for context (the onward pointer + env-var table). NOT modified (D-02).
- `docs/CLOUD-RUN-SETUP.md` — the actual Cloud Run runbook (the direct link target). Exists; not modified.
- `frontend/README.md` — frontend env-var reference (cited for env vars). Not modified.

No external ADRs/specs — requirements fully captured in decisions above.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets / Patterns
- The root README's **Railway** section is a working one-hop template: `See **[docs/RAILWAY-SETUP.md](docs/RAILWAY-SETUP.md)** for the full step-by-step runbook and **[frontend/README.md](frontend/README.md)** for frontend env vars.` — the Cloud Run section should read structurally the same (runbook link + env-var links).
- `docs/CLOUD-RUN-SETUP.md` already exists as the standalone GCP runbook (created v2.8 Phase 46); this phase only fixes how it's linked, not its content.

### Integration Points
- Pure Markdown link edit; no build, route, or code interaction. No frontend test gate applies (no `frontend/` source touched — this is repo-root docs).

</code_context>

<specifics>
## Specific Ideas

- Mirror the Railway section's exact link structure for consistency (runbook first, then env-var pointers). No new prose beyond the reworded pointer line.

</specifics>

<deferred>
## Deferred Ideas

- Normalizing/rewording the Railway deploy sections for cross-section symmetry — out of scope (D-03); Railway is already one-hop.
- Trimming or restructuring `backend/README.md`'s GCP section — deliberately not done (D-02); it's a valid secondary entry point.
- RUN-04 (always-warm cost measurement, Phase 65) — separate, date-gated phase. Not this phase.

Discussion stayed within the runbook-indirection boundary.

</deferred>

---

*Phase: 64-runbook-indirection-collapse*
*Context gathered: 2026-07-08*
