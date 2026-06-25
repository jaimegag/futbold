# Phase 54: Cloud Run Cost Doc Corrections - Context

**Gathered:** 2026-06-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Fix three accuracy problems in `docs/CLOUD-RUN-COST.md` so the document reads in a sensible order and its GCP Console / flag instructions match reality. Single-file, documentation-only phase.

**In scope:** `docs/CLOUD-RUN-COST.md` only — scenario reordering (COST-01) and the GCP Console / throttling-flag corrections (COST-02, plus a closely-related §8 flag-block fix surfaced during discussion).

**Out of scope:** no other files; no cost re-measurement (RUN-04 measured-cost experiment is a separate deferred item); no deploy-file changes (the deploy files are NOT modified — only the doc's description of them).

</domain>

<decisions>
## Implementation Decisions

### Scenario reordering (COST-01)
- **D-01:** Physically swap the bodies of `## 6. Scenario D` and `## 7. Scenario C` so the reading order becomes A → B → C → D. Keep the scenario LETTERS unchanged (the warm+throttled scenario stays "Scenario D"; the frontend-warm scenario stays "Scenario C"). Keep the section NUMBERS sequential and in place — after the swap, `## 6.` is **Scenario C** and `## 7.` is **Scenario D**. Scenario D's full body travels with it: the idle-rate uncertainty paragraph, the ceiling table, the memory-floor note, and the `Measured — TBD` table. No content is rewritten — only the two `## 6`/`## 7` blocks change position (and their leading number to stay sequential).
- **D-01a:** All by-letter / relative cross-references remain valid and must NOT be churned: §8 Decision "try **Scenario D** first", "the live experiment appendix below", and the appendix title "Temporary Always-Warm Experiment (**Scenario D**)" all still resolve correctly after the swap. Do not relabel any scenario letters.

### Console step correction (COST-02)
- **D-02:** Rewrite Enable-warm **step 5** (currently line 182: "Under **CPU allocation and pricing**, leave the setting at 'CPU is only allocated during request processing' …"). The "CPU allocation and pricing" group does NOT exist in the current Cloud Run "Edit & deploy new revision" UI. Replace the step so it: (a) drops the nonexistent toggle instruction entirely — request-based (throttled) billing is the default in this flow, so there is nothing to set there; (b) notes that the only nearby control is the **"Startup CPU boost"** checkbox, which can be left at its current/default setting and does NOT affect the Scenario D-vs-B distinction (it is a cold-start accelerator, not a billing-mode switch — consistent with the §2 note at line 35). Preserve the overall intent that this Console path measures **Scenario D (warm + throttled)**, and keep the renumbering of subsequent steps clean if step count changes.

### Scenario B variant note (COST-02)
- **D-03:** Fix the `### Scenario B variant (not the focus)` note (line ~227). It currently tells the reader to "switch CPU allocation to 'CPU is always allocated'" — the same nonexistent Console group. Rewrite it to lean on the gcloud flag the doc already documents: testing Scenario B means adding **`--no-cpu-throttling`** (alongside `--min-instances=1`), rather than flipping a Console toggle. Keep it as a short "not the focus" aside, but make it accurate and actionable.

### §8 Decision flag-block correction (user-requested; COST-02-adjacent)
- **D-04:** The §8 "Exact flag change that WOULD be applied if revisited" block (lines ~146-160) currently shows the replacement as `--min-instances=1 \` + `--no-cpu-throttling \`. That is **Scenario B's** flags, which contradicts the same section's "try **Scenario D** first" guidance. Correct the block to reflect **Scenario D** (the recommended first try): the replacement must flip `--min-instances=0 \` → `--min-instances=1 \` and **must NOT add `--no-cpu-throttling`** — Scenario D keeps the DEFAULT `--cpu-throttling`. Keep `--cpu-boost \` in place (matching the appendix one-liner, which changes only `--min-instances` and leaves every other backend flag untouched). Add a one-line note that **escalating to Scenario B** would *additionally* replace `--cpu-boost \` with `--no-cpu-throttling \`. Preserve the existing "both files must be changed in sync" caveat.

### Claude's Discretion
- Exact prose wording of the rewritten step 5, B-variant note, and §8 block, as long as the locked facts above hold.
- Whether to render the §8 Scenario-D-vs-B distinction as two small code blocks or one block plus a sentence — either is fine if it's unambiguous which flags belong to D vs B.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements & roadmap
- `.planning/REQUIREMENTS.md` — COST-01, COST-02 definitions. Note: D-04 (the §8 flag-block fix) is an in-scope refinement of COST-02 surfaced during discussion — same doc, same throttling-accuracy theme.
- `.planning/ROADMAP.md` §"Phase 54" — the 2 locked success criteria

### The file being edited (with current anchors)
- `docs/CLOUD-RUN-COST.md`:
  - §2 note (line ~35): `--cpu-boost` is a startup accelerator only, NOT a billing switch — the authority for D-02/D-03 framing
  - `## 6. Scenario D` (lines ~95-118) and `## 7. Scenario C` (lines ~122-132) — the two blocks to swap (D-01)
  - §8 Decision (lines ~136-160): "try Scenario D first" narrative + the flag-change block at lines ~146-160 (D-04)
  - Appendix "Enable warm (GCP Console)" step 5 (line ~182) — the bogus toggle (D-02)
  - Appendix gcloud one-liner + note (lines ~185-193) — already correct; describes Scenario D as min-instances=1 with default throttling (the model for D-04)
  - `### Scenario B variant (not the focus)` (lines ~225-227) — D-03

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- The appendix gcloud one-liner (`gcloud run services update futbold-backend --region us-central1 --min-instances=1`) and its explanatory note are already correct and are the canonical model for what Scenario D means (flip min-instances only, keep default throttling). D-04 makes the §8 flag block consistent with this.

### Established Patterns
- The doc consistently distinguishes `--cpu-boost` (cold-start accelerator, request-based billing unchanged) from `--no-cpu-throttling` (switches to instance-based billing). All edits must preserve that distinction (§2 line 35 is the source of truth).

### Integration Points
- None — single doc file, no code, no deploy-file changes.

</code_context>

<specifics>
## Specific Ideas

- Reorder is a pure block move + leading-number fix; do not rewrite Scenario C or D prose.
- Scenario D = `--min-instances=1` with DEFAULT `--cpu-throttling`, `--cpu-boost` retained. Scenario B = additionally `--no-cpu-throttling`. This is the single fact that drives D-02, D-03, and D-04.

</specifics>

<deferred>
## Deferred Ideas

- RUN-04 measured-cost live experiment (filling the `Measured — TBD` row) — separate deferred item, not this phase.
- Any deploy-file flag change to actually adopt Scenario D — out of scope; the decision remains `min-instances=0` (scale-to-zero). This phase only fixes how the doc *describes* the would-be change.

None other — discussion stayed within phase scope.

</deferred>

---

*Phase: 54-cloud-run-cost-doc-corrections*
*Context gathered: 2026-06-25*
