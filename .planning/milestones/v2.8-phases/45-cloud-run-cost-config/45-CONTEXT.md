# Phase 45: Cloud Run Cost & Config - Context

**Gathered:** 2026-06-15
**Status:** Ready for planning

<domain>
## Phase Boundary

Produce a documented monthly cost re-estimate for the **backend** Cloud Run service comparing scale-to-0 (`min-instances=0`) vs always-warm (`min-instances=1`), broken down by billing dimension (always-on CPU/memory vs request-based). If the always-warm premium is acceptable, apply `min-instances=1` to both `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml` for the backend service, and record the estimate + final decision in a reference doc.

**In scope:** backend service config change (`min-instances`, CPU billing mode), cost breakdown doc.
**Out of scope:** frontend config change (estimate only — see D-07), Cloud SQL tier (already decided: db-f1-micro), the broader GCP docs restructure (Phase 46).
</domain>

<decisions>
## Implementation Decisions

### Acceptability Bar (the decision rule)
- **D-01:** Apply `min-instances=1` **automatically** if the always-warm monthly premium over scale-to-0 is **~$10/mo or less**. No need to pause for user sign-off if under the bar.
- **D-02:** The ~$10/mo bar is measured against the **CPU-always-allocated** billing mode (see D-05), since that is the configuration we would actually apply — not against the current `--cpu-boost` request-based config.
- **D-03:** If the premium exceeds ~$10/mo, do NOT auto-apply — document the numbers and surface the decision to the user instead.

### Decision Doc Home (RUN-03)
- **D-04:** Record the cost breakdown + final `min-instances` decision in a **new standalone file: `docs/CLOUD-RUN-COST.md`**, committed in this phase. Self-contained (breakdown + rationale + chosen setting). Phase 46's `docs/CLOUD-RUN-SETUP.md` will link to it — do not create that file here.

### CPU Billing Mode
- **D-05:** When applying `min-instances=1`, switch the backend service to **`--no-cpu-throttling` (CPU always allocated / instance-based billing)**, **replacing** the current `--cpu-boost` flag. Rationale: with a pinned-warm instance, cold-start boost is no longer the relevant lever; instance-based billing is the cheaper/standard pairing for an always-on instance and avoids idle throttling of background work. Apply in both `deploy-cloudrun.sh` and `ci-cloudrun.yml`.
- **D-06:** Keep existing `--memory=512Mi`, default CPU (1), default concurrency (80), `--max-instances=1` for the backend unchanged. This phase changes only `min-instances` and the throttling/boost flag.

### Frontend Scope
- **D-07:** Frontend service **stays at `--min-instances=0`** (no config change) — RUN-02 scopes the change to backend only. However, **include the frontend always-warm cost in the estimate doc** for completeness, noting it as an unapplied option (nginx static cold starts are sub-second, so warming adds little value).

### Claude's Discretion
- Exact structure/headings of `docs/CLOUD-RUN-COST.md` (must contain: per-dimension breakdown for min=0 and min=1, the CPU-always-allocated vs request-based comparison, frontend warm-cost note, and the final decision with rationale).
- Whether the cost figures are sourced from current GCP pricing pages or the GCP pricing calculator — research's call, but cite the source and date in the doc.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Config files to change (backend service block only)
- `scripts/deploy-cloudrun.sh` §backend deploy (lines ~43–56) — the `gcloud run deploy "${BACKEND_SERVICE}"` block; currently `--min-instances=0 --max-instances=1 --memory=512Mi --cpu-boost`. Change `min-instances` → 1 and `--cpu-boost` → `--no-cpu-throttling` if bar is met.
- `.github/workflows/ci-cloudrun.yml` §backend deploy (lines ~63–76) — mirror the same backend changes here. Frontend blocks in both files stay untouched.

### Requirements
- `.planning/REQUIREMENTS.md` — RUN-01 (cost re-estimate doc), RUN-02 (apply min=1 to backend in both files if acceptable), RUN-03 (record estimate + decision in a doc).
- `.planning/ROADMAP.md` §Phase 45 — goal + success criteria.

### Project guardrails (must respect)
- `CLAUDE.md` §Deployment — Frontend Port — frontend nginx listens on static port 80; Cloud Run frontend deploy requires `--port=80`. Do not alter frontend deploy semantics.
- `CLAUDE.md` §Database — Cloud SQL is db-f1-micro (free tier, 25-conn cap); not in scope to change.

### Prior decision (carry forward, do not re-open)
- Cloud SQL tier = `db-f1-micro` (free, 25-conn cap; ~15 used at max scale) — decided v2.5.
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml` already share identical flag structure for the backend deploy — apply the same two-flag diff to both to keep them in sync.
- `docs/` already hosts `RAILWAY-SETUP.md` (per PROJECT.md) — new `CLOUD-RUN-COST.md` sits alongside it as a parallel reference doc.

### Established Patterns
- Backend service: `--min-instances=0 --max-instances=1 --memory=512Mi --cpu-boost`, default CPU=1, default concurrency=80, `SPRING_PROFILES_ACTIVE=prod`, Cloud SQL via `--set-cloudsql-instances`.
- Frontend service: `--min-instances=0 --max-instances=1 --memory=128Mi --port=80`, no SA/secrets/Cloud SQL.
- Planning-doc decision notes precedent: the Cloud SQL tier decision is recorded as a short rationale note — `CLOUD-RUN-COST.md` follows the same "numbers + decision + rationale" shape but as a user-facing doc.

### Integration Points
- The config change must keep both deploy paths (local script + CI workflow) consistent — a mismatch would mean CI redeploys with min=0 and silently reverts the change.
</code_context>

<specifics>
## Specific Ideas

- The doc should make the always-on CPU/memory cost vs request-based cost split explicit (that split IS the point of RUN-01).
- `--no-cpu-throttling` replaces `--cpu-boost` rather than adding to it — the two address different phases of the instance lifecycle and boost is moot once warm.
</specifics>

<deferred>
## Deferred Ideas

- **Pin frontend warm (`min-instances=1`)** — estimated in this phase's doc but not applied; revisit only if first-page-load latency becomes a complaint. Own decision, not this phase.
- **GCP docs restructure / `docs/CLOUD-RUN-SETUP.md`** — Phase 46.

None beyond the above — discussion stayed within phase scope.
</deferred>

---

*Phase: 45-cloud-run-cost-config*
*Context gathered: 2026-06-15*
