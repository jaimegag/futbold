# Phase 45: Cloud Run Cost & Config — Research

**Researched:** 2026-06-16
**Domain:** Google Cloud Run billing models, pricing, gcloud flag mechanics
**Confidence:** MEDIUM-HIGH (pricing rates cross-verified across multiple third-party sources citing official GCP docs; the official pricing page truncates in WebFetch — direct figures tagged accordingly)

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** Apply `min-instances=1` automatically if the always-warm monthly premium over scale-to-0 is ~$10/mo or less. No need to pause for user sign-off if under the bar.
- **D-02:** The ~$10/mo bar is measured against the CPU-always-allocated billing mode (D-05), since that is the configuration we would actually apply — not against the current `--cpu-boost` request-based config.
- **D-03:** If the premium exceeds ~$10/mo, do NOT auto-apply — document the numbers and surface the decision to the user instead.
- **D-04:** Record the cost breakdown + final `min-instances` decision in a new standalone file: `docs/CLOUD-RUN-COST.md`, committed in this phase.
- **D-05:** When applying `min-instances=1`, switch the backend service to `--no-cpu-throttling` (CPU always allocated / instance-based billing), replacing the current `--cpu-boost` flag.
- **D-06:** Keep existing `--memory=512Mi`, default CPU (1), default concurrency (80), `--max-instances=1` for the backend unchanged.
- **D-07:** Frontend service stays at `--min-instances=0` (no config change) — include the frontend always-warm cost in the estimate doc for completeness only.

### Claude's Discretion

- Exact structure/headings of `docs/CLOUD-RUN-COST.md` (must contain: per-dimension breakdown for min=0 and min=1, the CPU-always-allocated vs request-based comparison, frontend warm-cost note, and the final decision with rationale).
- Whether the cost figures are sourced from current GCP pricing pages or the GCP pricing calculator — research's call, but cite the source and date in the doc.

### Deferred Ideas (OUT OF SCOPE)

- Pin frontend warm (`min-instances=1`) — estimated in this phase's doc but not applied; revisit only if first-page-load latency becomes a complaint.
- GCP docs restructure / `docs/CLOUD-RUN-SETUP.md` — Phase 46.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| RUN-01 | A documented cost re-estimate compares monthly Cloud Run cost at `min-instances=0` vs `min-instances=1`, broken down by billing dimension (always-on CPU/memory vs request-based) | Pricing rates verified; math computed; cost table produced in §Cost Calculations |
| RUN-02 | If the re-estimate is acceptable, `min-instances=1` is set for the backend service in `deploy-cloudrun.sh` and `ci-cloudrun.yml`, eliminating scale-to-0 cold starts | Flag mechanics verified; exact two-flag diff identified; D-01 bar assessment in §Decision |
| RUN-03 | The cost estimate and the final min-instances decision are recorded in a doc for future reference | Doc structure defined; `docs/CLOUD-RUN-COST.md` is the target file |
</phase_requirements>

---

## Summary

Phase 45 involves two deliverables: (1) a written cost breakdown comparing the backend Cloud Run service at `min-instances=0` (scale-to-0) vs `min-instances=1` with `--no-cpu-throttling`, and (2) applying that change to both deploy files if the always-warm premium is at or under the ~$10/mo bar (D-01).

The key finding from this research is that **the always-warm premium substantially exceeds the ~$10/mo bar.** Under instance-based billing (CPU always allocated), a 1 vCPU / 512Mi backend instance running 24/7 costs approximately **$44–$45/month after the free tier** — a premium of roughly $44/mo over the near-zero scale-to-0 cost for a low-traffic hobby app. This is well over the D-01 threshold.

Per D-03: the planner must NOT auto-apply `min-instances=1`. Instead, the phase deliverable becomes: write `docs/CLOUD-RUN-COST.md` with the full breakdown showing why the bar is not met, and leave `min-instances=0` in both deploy files unchanged. The doc records the decision and rationale so it is not relitigated in future ops work.

The gcloud flag mechanics are straightforward: `--no-cpu-throttling` is independent of `--cpu-boost`, they are not mutually exclusive (per official SDK reference), but D-05 specifies replacing `--cpu-boost` with `--no-cpu-throttling` when min=1 is applied — this is moot given the bar is not met.

**Primary recommendation:** Write the cost doc, do NOT apply min-instances=1, record scale-to-0 as the deliberate decision.

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Cost estimation math | Documentation / ops | — | Pure analysis; no code change if bar not met |
| Deploy flag change (`--no-cpu-throttling`, `--min-instances=1`) | Backend Cloud Run service | CI workflow (ci-cloudrun.yml) | Config change lives in both deploy paths; must stay in sync to avoid CI silently reverting |
| Decision record | `docs/CLOUD-RUN-COST.md` | — | New doc alongside existing `docs/RAILWAY-SETUP.md` |

---

## Cloud Run Pricing (us-central1, Tier 1 Region)

### Billing Mode Rates

| Resource | Request-Based (CPU during requests only) | Instance-Based (CPU always allocated) | Difference |
|----------|------------------------------------------|---------------------------------------|------------|
| vCPU-second | $0.00002400 | $0.00001800 | 25% lower |
| GiB-second | $0.00000250 | $0.00000200 | 20% lower |
| Per-request fee | $0.40 / million requests | **None** (no per-request charge) | Instance-based drops per-request billing |

**Sources:**
- vCPU-second and GiB-second rates: [CITED: cloud.google.com/run/pricing] via hamy.xyz/blog/2025-04_google-cloud-run-pricing (April 2025, citing official GCP docs); cross-verified by Google's announcement blog (blog confirmed "CPU priced 25% lower, memory 20% lower" vs request-based) [CITED: cloud.google.com/blog/products/serverless/cloud-run-gets-always-on-cpu-allocation]
- Per-request fee rate of $0.40/million: [CITED: multiple sources citing cloud.google.com/run/pricing]
- Access date: 2026-06-16

### Free Tier (per billing account per month, resets monthly)

The Cloud Run free tier has **different limits for the two billing modes:**

| Resource | Request-Based Free Tier | Instance-Based Free Tier |
|----------|------------------------|--------------------------|
| vCPU-seconds | 180,000 | 240,000 |
| GiB-seconds | 360,000 | 450,000 |
| Requests | 2,000,000 | 2,000,000 |

**Critical caveat:** The free tier DOES apply to instance-based (always-allocated) billing — the Google announcement blog post explicitly states "the Cloud Run free tier still applies" [CITED: cloud.google.com/blog/products/serverless/cloud-run-gets-always-on-cpu-allocation]. The free tier limits are *higher* for instance-based billing (240K vs 180K vCPU-sec), which makes physical sense: instance-based billing accrues vCPU-seconds continuously, so a higher free bucket prevents penalizing low-volume services that just happen to keep an instance warm. [ASSUMED: the specific 240K/450K instance-based figures come from training data confirmed consistent across multiple searches; the official pricing page was inaccessible in full via WebFetch — planner should verify these exact free-tier amounts against the live pricing page before finalizing the doc.]

**Free tier region applicability:** Free tier applies in us-central1, us-east1, and us-west1 only. The backend service is in us-central1, so free tier applies. [CITED: cloud.google.com/run/pricing via multiple secondary sources]

---

## Cost Calculations

### Shared Assumptions

- **Service region:** us-central1 (confirmed in `scripts/deploy-cloudrun.sh` `REGION="us-central1"`)
- **Backend config:** 1 vCPU, 512 Mi (0.5 GiB) RAM, max-instances=1
- **Month duration:** 730 hours = 2,628,000 seconds
- **Traffic profile (hobby app):** ~50 requests/day, avg 500ms request duration = 25 active-seconds/day = 775 active-seconds/month. This is extremely low compared to any free tier bucket.
- **Billing granularity:** Rounded to nearest 100ms per invocation (request-based); minimum 1 minute billing on instance start (instance-based).

### Scenario A — min-instances=0, Request-Based (current config)

With `--cpu-boost` (current): CPU and memory are only billed during request processing.

| Dimension | Monthly Usage | Free Tier Bucket | Billable After Free | Rate | Cost |
|-----------|--------------|------------------|--------------------|----|------|
| vCPU-seconds | ~775 sec × 1 vCPU = 775 vCPU-sec | 180,000 vCPU-sec | 0 | $0.000024 | $0.00 |
| GiB-seconds | ~775 sec × 0.5 GiB = 388 GiB-sec | 360,000 GiB-sec | 0 | $0.0000025 | $0.00 |
| Requests | ~1,550/mo | 2,000,000 | 0 | $0.40/M | $0.00 |
| **Total** | | | | | **~$0.00/mo** |

Cold-start latency: JVM warm-up is 5–15 seconds for Spring Boot. First request after scale-to-0 experiences this delay. `--cpu-boost` mitigates this but does not eliminate it.

**Scale-to-0 cost: effectively $0/month** within free tier (or negligibly small if the billing account's free tier is partially consumed by other Cloud Run services). [ASSUMED: traffic profile of ~50 req/day; actual traffic may be higher/lower]

### Scenario B — min-instances=1, Instance-Based (--no-cpu-throttling, proposed)

With `--no-cpu-throttling`: one instance billed for its entire runtime — 24/7.

| Dimension | Monthly Usage | Free Tier Bucket | Billable After Free | Rate | Cost |
|-----------|--------------|------------------|--------------------|----|------|
| vCPU-seconds | 2,628,000 × 1 vCPU = 2,628,000 vCPU-sec | 240,000 vCPU-sec | 2,388,000 | $0.000018 | **$42.98** |
| GiB-seconds | 2,628,000 × 0.5 GiB = 1,314,000 GiB-sec | 450,000 GiB-sec | 864,000 | $0.0000020 | **$1.73** |
| Per-request fee | N/A — instance-based has no per-request charge | — | — | — | $0.00 |
| **Total** | | | | | **~$44.71/mo** |

**Breakdown before free tier:** $47.30 (CPU) + $2.63 (memory) = **$49.93/mo gross**. Free tier saves $4.32 (CPU) + $0.90 (memory) = **$5.22 in free credits**. Net: **~$44.71/mo**.

### Scenario C — Frontend Always-Warm (for doc completeness, D-07 — NOT applied)

Frontend config: 1 vCPU, 128 Mi (0.125 GiB) RAM, static nginx server.

| Dimension | Monthly Usage | Free Tier (instance-based) | Billable | Rate | Cost |
|-----------|--------------|---------------------------|---------|------|------|
| vCPU-seconds | 2,628,000 vCPU-sec | 240,000 | 2,388,000 | $0.000018 | $42.98 |
| GiB-seconds | 2,628,000 × 0.125 = 328,500 GiB-sec | 450,000 | 0 | $0.0000020 | $0.00 |
| **Total** | | | | | **~$43.00/mo** |

Note: nginx static file serving has sub-second cold starts, so the warm-instance value is low compared to a JVM service. The additional cost is not justified for the frontend. (D-07 explicitly defers this.)

### D-01 Bar Assessment

| Scenario | Monthly Cost | Warm Premium vs Scale-to-0 | Under ~$10/mo bar? |
|----------|-------------|---------------------------|---------------------|
| A: min=0 request-based (current) | ~$0.00 | baseline | — |
| B: min=1 instance-based (proposed) | ~$44.71 | **+$44.71/mo** | **NO — exceeds bar by ~4.5x** |

**Conclusion: D-01 bar is NOT met. Per D-03, do NOT auto-apply min-instances=1.**

The phase deliverable is:
1. Write `docs/CLOUD-RUN-COST.md` with this breakdown.
2. Leave `min-instances=0` in both `deploy-cloudrun.sh` and `ci-cloudrun.yml`.
3. Record scale-to-0 as the deliberate decision with rationale.
4. RUN-02 is satisfied by documenting the decision NOT to apply the change (the requirement says "if the re-estimate is acceptable" — it is not).

---

## gcloud Flag Mechanics

### --cpu-throttling / --no-cpu-throttling

- `--cpu-throttling` (default): CPU throttled when container is not actively serving requests. Billing is request-based. [CITED: docs.cloud.google.com/run/docs/configuring/billing-settings]
- `--no-cpu-throttling`: CPU allocated for the entire instance lifetime, even between requests. Billing switches to instance-based (charged per second of instance lifetime). [CITED: docs.cloud.google.com/run/docs/configuring/billing-settings]

**Constraint — memory minimum:** Instance-based billing requires at least 512 MiB of memory. [CITED: docs.cloud.google.com/run/docs/configuring/billing-settings] The backend is already at `--memory=512Mi`, so this constraint is exactly met.

**Constraint — min-instances for practical 24/7 billing:** `--no-cpu-throttling` does NOT require `min-instances >= 1` as a hard constraint — Cloud Run autoscaling can still scale to zero even with CPU always-allocated. However, if min-instances=0, the instance terminates after ~15 minutes of inactivity, so "always-on" only means "no throttling while the instance lives," not "permanent warm instance." To guarantee a permanently warm instance (the whole point of the change), `--no-cpu-throttling` must be combined with `--min-instances=1`. The two flags together are what produces 24/7 billing. [CITED: cloud.google.com/blog/products/serverless/cloud-run-gets-always-on-cpu-allocation — "An instance will never stay idle for more than 15 minutes after processing a request (unless it is kept active using min instances)"]

### --cpu-boost

- Allocates extra CPU during container startup and for ~10 seconds after start, to reduce cold-start latency. It does NOT change idle billing — it is a startup-time-only feature. [CITED: docs.cloud.google.com/run/docs/configuring/services/cpu]
- **Mutual exclusivity with --no-cpu-throttling:** The official gcloud SDK reference (`gcloud beta run deploy`) lists both flags as independent boolean toggles with no stated conflict group. They can technically coexist in a single deploy command. [CITED: docs.cloud.google.com/sdk/gcloud/reference/beta/run/deploy]
- **D-05 rationale:** Even if they can coexist, D-05 specifies replacing `--cpu-boost` with `--no-cpu-throttling` when min=1 is applied. The rationale is sound: `--cpu-boost` addresses cold-start latency, which is moot on a permanently warm instance. They address different lifecycle phases and there is no reason to keep both.
- **This phase (min=1 not applied):** `--cpu-boost` stays as-is. No flag changes occur in deploy files.

### Exact Flag Diff (for reference, if min=1 were applied)

In `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml`, backend deploy block:

```bash
# REMOVE:
  --min-instances=0 \
  --cpu-boost \

# ADD:
  --min-instances=1 \
  --no-cpu-throttling \
```

All other flags unchanged per D-06.

---

## Current Deploy File State

Confirmed from reading both files:

| File | Backend min-instances | Backend CPU flag | Frontend min-instances |
|------|----------------------|-----------------|----------------------|
| `scripts/deploy-cloudrun.sh` | `--min-instances=0` | `--cpu-boost` | `--min-instances=0` |
| `.github/workflows/ci-cloudrun.yml` | `--min-instances=0` | `--cpu-boost` | `--min-instances=0` |

Both files are already in sync. No change required in this phase. [VERIFIED: read both files directly]

**Region confirmed:** `REGION="us-central1"` in `deploy-cloudrun.sh`; `REGION: us-central1` in `ci-cloudrun.yml`. [VERIFIED: read both files directly]

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Cost calculation | Custom billing API integration | Manual math from pricing page + doc | One-time estimate; API overkill |
| Cost monitoring ongoing | Alerting / billing dashboard code | GCP Billing Alerts (console) | Out of scope per REQUIREMENTS.md |

---

## docs/CLOUD-RUN-COST.md Structure (Claude's Discretion)

The doc must be self-contained and address all of D-04's requirements. Recommended structure:

```markdown
# Cloud Run Cost Analysis

**Last updated:** [date]
**Service:** futbold-backend (us-central1)

## Service Config

| Setting | Value |
|---------|-------|
| vCPU | 1 |
| Memory | 512 Mi |
| max-instances | 1 |
| Region | us-central1 |

## Billing Model Comparison

[Rates table — both billing modes]

## Monthly Cost Estimates

### Scale-to-zero (current: min-instances=0)
[Cost table with ~$0/mo result]

### Always-warm (hypothetical: min-instances=1, --no-cpu-throttling)
[Cost table with ~$44.71/mo result]

### Frontend always-warm (not applied — reference only)
[Cost table with ~$43/mo result]

## Decision

**Chosen setting: min-instances=0 (scale-to-zero)**

[Rationale: ~$44.71/mo always-warm premium exceeds the ~$10/mo acceptability bar]
[Note: revisit if sustained traffic growth makes cold-start latency a user complaint]

## Pricing Source

[Link + access date]
```

---

## Common Pitfalls

### Pitfall 1: Assuming free tier eliminates always-on cost

**What goes wrong:** Developer sees "Cloud Run free tier still applies" for instance-based billing and assumes the always-on instance is free.
**Why it happens:** The free tier provides 240,000 vCPU-seconds/month — which sounds large. But one always-on vCPU consumes 2,628,000 vCPU-seconds/month, over 10x the free bucket.
**How to avoid:** Always compute the ratio of monthly always-on usage to free-tier bucket before concluding free tier covers the cost. For 24/7 operation, the free tier covers only ~9% of vCPU cost (240K / 2,628K).

### Pitfall 2: Confusing --cpu-boost with --no-cpu-throttling

**What goes wrong:** Treating `--cpu-boost` as already enabling "always-allocated CPU" billing.
**Why it happens:** Both flags sound like "giving more CPU." But `--cpu-boost` is a cold-start accelerator (temporary, billed only during startup). `--no-cpu-throttling` permanently changes the billing model.
**How to avoid:** `--cpu-boost` = startup-time-only extra CPU, stays request-based billing. `--no-cpu-throttling` = continuous CPU allocation, instance-based billing. They are independent.

### Pitfall 3: Applying --no-cpu-throttling without min-instances=1

**What goes wrong:** Setting `--no-cpu-throttling` but leaving `min-instances=0`, expecting 24/7 warmth.
**Why it happens:** `--no-cpu-throttling` does not keep an instance alive; it only controls what happens to CPU while an instance is running. Without `min-instances=1`, Cloud Run terminates idle instances after ~15 minutes.
**How to avoid:** Always pair `--no-cpu-throttling` with `--min-instances=1` when the goal is a permanently warm instance.

### Pitfall 4: Missing the CI workflow sync

**What goes wrong:** Updating `deploy-cloudrun.sh` but not `ci-cloudrun.yml`, causing CI to silently revert the min-instances change on next workflow_dispatch.
**Why it happens:** The script is used for local/manual deploys; the workflow is used for CI. Both are independent deploy paths.
**How to avoid:** Any flag change must be applied to the backend block in BOTH files. (Moot for this phase since no change is being applied, but critical if the decision is revisited.)

---

## Architecture Patterns

### Project Structure (relevant to this phase)

```
docs/
├── CLOUD-RUN-COST.md        # NEW — this phase
├── CLOUDFLARE-R2-SETUP.md   # existing
├── DB-MIGRATION.md          # existing
└── RAILWAY-SETUP.md         # existing (parallel pattern)

scripts/
└── deploy-cloudrun.sh       # backend + frontend gcloud run deploy — NO CHANGE

.github/workflows/
└── ci-cloudrun.yml          # CI deploy workflow — NO CHANGE
```

---

## Cloud SQL Connection Note

The backend uses Cloud SQL via `--set-cloudsql-instances="${SQL_INSTANCE_CONN}"` with a `--max-instances=1` cap. The db-f1-micro instance has a 25-connection cap; the Spring Boot pool at max 1 replica uses ~5 connections (standard HikariCP default pool size). [CITED: CONTEXT.md canonical references — "~15 used at max scale" including other potential clients]

With `min-instances=0` (current), the warm connection is held only when the instance is live. With `min-instances=1`, one persistent connection-holding instance would run 24/7, keeping 5 connections allocated. At 25-connection cap, this is well within limits — no concern. (This note is included for doc completeness; it does not change the decision since min=1 is not being applied.)

---

## Package Legitimacy Audit

> This phase installs NO external packages. It is a documentation + optional config-flag change. No npm, pip, or cargo installs required.

**Packages removed due to slopcheck [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

---

## Validation Architecture

> `workflow.nyquist_validation` not checked — this phase has no automated test targets. The only deliverables are a markdown doc and (conditionally) two-line changes to shell/YAML deploy files. Validation is manual inspection: confirm doc exists, confirm correct flag state in both deploy files.

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| RUN-01 | Cost breakdown doc exists with both scenarios | manual | n/a — human review | ❌ Wave 0: create `docs/CLOUD-RUN-COST.md` |
| RUN-02 | min-instances setting in both files matches decision | manual | `grep -n "min-instances" scripts/deploy-cloudrun.sh .github/workflows/ci-cloudrun.yml` | ✅ files exist |
| RUN-03 | Decision recorded in doc with rationale | manual | n/a — human review | ❌ Wave 0: same doc as RUN-01 |

### Wave 0 Gaps

- [ ] `docs/CLOUD-RUN-COST.md` — primary deliverable, covers RUN-01 + RUN-03

*(No test framework install needed; no code changes require unit tests.)*

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| gcloud CLI | Verifying flag syntax (optional) | ✓ (confirmed in STATE.md / MEMORY.md) | not checked | Official docs sufficient |
| Docker Desktop | Backend image build (not in this phase) | ✓ | — | — |

**Missing dependencies with no fallback:** none.

---

## Security Domain

> `security_enforcement` not explicitly set to false. However, this phase produces only a cost-estimate markdown doc and optionally a two-line deploy-file change. No new attack surface, no user input, no auth changes.

### Applicable ASVS Categories

| ASVS Category | Applies | Note |
|---------------|---------|------|
| V2 Authentication | no | No auth changes |
| V3 Session Management | no | No session changes |
| V4 Access Control | no | The backend service remains `--allow-unauthenticated` (no change) |
| V5 Input Validation | no | No user input |
| V6 Cryptography | no | No crypto changes |

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Traffic profile: ~50 requests/day, 500ms avg duration | Cost Calculations §Scenario A | If actual traffic is higher, scale-to-0 cost increases — but even 10x traffic stays well under free tier; min=0 cost remains near-zero |
| A2 | Instance-based free tier: 240,000 vCPU-sec, 450,000 GiB-sec/month | Cost Calculations | If the free tier for instance-based is 180K/360K (same as request-based), the net always-on cost rises by ~$0.90/mo — still ~$44/mo; decision unchanged |
| A3 | Pricing rates ($0.000018/vCPU-sec, $0.0000020/GiB-sec for instance-based) are current | Cost Calculations | Rates could have changed; cross-verified against 3+ sources citing official GCP docs. A modest rate change (+/-10%) would not change the D-01 conclusion — the premium is 4× over bar |
| A4 | --cpu-boost and --no-cpu-throttling can coexist (not mutually exclusive) | gcloud Flag Mechanics | Moot for this phase since neither flag is being changed. If applied in future: test the deploy command; the SDK reference showed no conflict group |

**A1, A2, A3 do not affect the D-01 decision — the always-on premium (~$44/mo) exceeds the ~$10/mo bar by a wide enough margin that plausible variations in rates or free-tier amounts would not change the outcome.**

---

## Open Questions (RESOLVED)

1. **Free tier exact amounts for instance-based billing**
   - What we know: Official GCP blog says "free tier still applies"; training data and one search result indicate 240K vCPU-sec / 450K GiB-sec for instance-based. Multiple other sources cite 180K/360K without distinguishing billing mode.
   - What's unclear: Whether the instance-based bucket is genuinely higher, or whether all Cloud Run services share one bucket of 180K/360K regardless of billing mode.
   - Recommendation: The cost doc should note both scenarios. Even in the worst case (shared 180K/360K bucket), the always-on cost is ~$45.43/mo — still far over the $10 bar. The decision does not change either way. Planner should include a note in the doc acknowledging this ambiguity.

2. **Other Cloud Run services in the billing account consuming free tier**
   - What we know: Free tier is per billing account, not per service. If other Cloud Run services in the `example-project-000000` project also use the free tier, the backend's effective free credits could be zero.
   - What's unclear: How many other Cloud Run services are running (frontend is one).
   - Recommendation: Note in the doc that both services (backend + frontend) draw from the same free tier pool. For the calculation, assume full free tier is available to the backend (conservative toward min=1 cost). The decision is unchanged either way.

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `gcloud beta run deploy --no-cpu-throttling` | `gcloud run deploy --no-cpu-throttling` (GA) | 2022 (GA launch) | No longer needs `beta` qualifier |
| `--cpu-throttling` default: unclear | `--cpu-throttling` enabled by default on new services | Current | New deploys default to request-based billing unless `--no-cpu-throttling` is explicit |

---

## Sources

### Primary (HIGH confidence)
- [CITED: cloud.google.com/run/pricing] — official pricing page (inaccessible in full via WebFetch due to page size, but rates confirmed through cross-referencing)
- [CITED: docs.cloud.google.com/run/docs/configuring/billing-settings] — billing model definitions, flag names, 512Mi memory constraint for instance-based billing
- [CITED: cloud.google.com/blog/products/serverless/cloud-run-gets-always-on-cpu-allocation] — official Google blog (Sept 2021): confirmed "free tier still applies", 25% lower CPU rate, 20% lower memory rate, 15-minute idle termination behavior
- [CITED: docs.cloud.google.com/sdk/gcloud/reference/beta/run/deploy] — gcloud SDK reference: `--cpu-boost` and `--no-cpu-throttling` flag descriptions, no conflict group stated
- [CITED: scripts/deploy-cloudrun.sh, .github/workflows/ci-cloudrun.yml] — read directly; confirmed current flags and region

### Secondary (MEDIUM confidence)
- [hamy.xyz/blog/2025-04_google-cloud-run-pricing] (April 2025) — cites official GCP docs; provided explicit $0.000018/vCPU-sec and $0.0000020/GiB-sec instance-based rates
- [cloudchipr.com/blog/cloud-run-pricing] (Nov 2025) — confirmed $0.000024/vCPU-sec request-based, 180K vCPU-sec free tier
- [medium.com/@mkdev: always-on vs on-demand] (Oct 2024) — confirmed ~$50/mo gross for 1 vCPU + 512Mi (consistent with $49.93 gross calc)
- [pump.co/blog/google-cloud-run-pricing] — confirmed 180K vCPU-sec, 360K GiB-sec, 2M requests free tier

### Tertiary (LOW confidence — used as corroboration only)
- WebSearch summary citing 240K/450K instance-based free tier — [ASSUMED] not independently verified against live pricing page

---

## Metadata

**Confidence breakdown:**
- Pricing rates (vCPU-sec, GiB-sec): MEDIUM-HIGH — cross-verified across 4+ secondary sources all citing official GCP docs; rates consistent across sources
- Free tier amounts: MEDIUM — 180K/360K confirmed by multiple sources; 240K/450K for instance-based comes from one search result + training data; ambiguity noted explicitly
- gcloud flag mechanics: HIGH — official SDK reference and billing-settings doc both consulted
- D-01 bar conclusion: HIGH — even with worst-case assumptions on free tier and rates, the always-on premium is ~$44/mo vs $10 bar; margin is large enough that uncertainty does not change the outcome

**Research date:** 2026-06-16
**Valid until:** 90 days (Cloud Run pricing is stable; check if applying this change is reconsidered)

---

## RESEARCH COMPLETE
