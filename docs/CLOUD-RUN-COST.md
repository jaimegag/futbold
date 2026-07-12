# Cloud Run Cost Analysis

This document provides a monthly cost re-estimate for the `futbold-backend` Cloud Run service, comparing scale-to-zero (`min-instances=0`) against always-warm (`min-instances=1`, under both the default request-based `--cpu-throttling` and the instance-based `--no-cpu-throttling` billing modes), broken down by billing dimension. It records the resulting decision and rationale so the configuration choice is not relitigated in future ops work.

> **Decision (2026-07-11):** After a live measurement (see §7 and the Appendix), the backend now runs **always-warm at `min-instances=1` with default `--cpu-throttling` (Scenario D)** — the measured cost was negligible (free-tier-absorbed over the window; steady-state ~$2–3/mo, well under the ~$10/mo bar) and it eliminates the JVM cold start. The frontend stays at `min-instances=0` (scale-to-zero). See §8.

**Last updated:** 2026-07-11
**Service:** futbold-backend (us-central1)

---

## 1. Service Configuration

| Setting | Value |
|---------|-------|
| vCPU | 1 |
| Memory | 512 Mi |
| max-instances | 1 |
| Region | us-central1 |
| Current CPU flag | `--cpu-boost` (cold-start accelerator, request-based billing) |
| Current min-instances | 1 (always-warm, Scenario D — set 2026-07-11) |

---

## 2. Billing Model Comparison

Cloud Run offers two billing modes. The active mode depends on whether `--cpu-throttling` (default) or `--no-cpu-throttling` is set.

| Resource | Request-Based (`--cpu-throttling`, default) | Instance-Based (`--no-cpu-throttling`) |
|----------|---------------------------------------------|----------------------------------------|
| vCPU-second rate | $0.00002400 | $0.00001800 (25% lower) |
| GiB-second rate | $0.00000250 | $0.00000200 (20% lower) |
| Per-request fee | $0.40 / million requests | None |
| CPU billing window | During request processing only | Entire instance lifetime |
| Memory minimum | None | 512 MiB (backend already meets this) |

**Note:** `--cpu-boost` (current backend flag) is a startup-time accelerator only — it gives extra CPU for ~10 seconds during cold start. It does NOT change the billing model; billing remains request-based. `--no-cpu-throttling` is a separate flag that permanently switches to instance-based billing.

---

## 3. Free Tier

Free tier applies per billing account per month (resets monthly). It applies in us-central1, us-east1, and us-west1 only.

| Resource | Request-Based Free Tier | Instance-Based Free Tier |
|----------|------------------------|--------------------------|
| vCPU-seconds | 180,000 | 240,000 |
| GiB-seconds | 360,000 | 450,000 |
| Requests | 2,000,000 | 2,000,000 |

**Caveat:** The exact instance-based free-tier amounts (240,000 vCPU-sec / 450,000 GiB-sec) are sourced from training data and one search result. They have not been independently confirmed against the live pricing page at the time of writing. Even in the worst case — if the instance-based free tier is the same shared bucket as request-based (180,000 vCPU-sec / 360,000 GiB-sec) — the always-on cost rises to approximately $45.97/mo (gross $49.93 − shared credit $3.24 CPU − $0.72 memory). The decision is unchanged either way.

**Shared pool:** Both the backend and frontend services draw from the same per-billing-account free-tier pool. Calculations below assume the backend has full access to its free-tier bucket (conservative toward always-warm cost).

---

## 4. Scenario A — min-instances=0, Request-Based (Baseline — no longer the active backend config)

> **Note:** As of 2026-07-11 the backend runs **Scenario D** (`min-instances=1`, §7) — see §8. Scenario A below is the prior scale-to-zero baseline, retained for cost comparison. The **frontend** still runs Scenario A (scale-to-zero).

With `--cpu-boost` and `--min-instances=0`: CPU and memory are billed only during request processing. The instance scales to zero when idle.

**Traffic assumption:** ~50 requests/day, avg 500 ms request duration ≈ 760 active CPU-seconds/month (30.4-day month basis, matching Scenario B).

| Dimension | Monthly Usage | Free Tier Bucket | Billable After Free | Rate | Cost |
|-----------|--------------|------------------|--------------------|----|------|
| vCPU-seconds | 760 vCPU-sec | 180,000 vCPU-sec | 0 | $0.000024 | $0.00 |
| GiB-seconds | 380 GiB-sec (760 sec × 0.5 GiB) | 360,000 GiB-sec | 0 | $0.0000025 | $0.00 |
| Requests | ~1,520/mo | 2,000,000 | 0 | $0.40/M | $0.00 |
| **Total** | | | | | **~$0.00/mo** |

**Always-on CPU/memory cost:** $0.00 — no CPU or memory is billed between requests under scale-to-zero. The entire monthly usage fits inside the free tier with substantial headroom.

**Cold-start tradeoff:** JVM warm-up for Spring Boot takes 5–15 seconds after scale-to-zero. `--cpu-boost` accelerates startup but does not eliminate the latency. The first request after an idle period experiences this delay.

---

## 5. Scenario B — min-instances=1, Instance-Based (Hypothetical: `--no-cpu-throttling`)

With `--no-cpu-throttling` and `--min-instances=1`: one instance runs 24/7. CPU and memory bill for the entire month regardless of traffic.

**Month duration:** 730 hours = 2,628,000 seconds.

| Dimension | Monthly Usage | Free Tier Bucket | Billable After Free | Rate | Cost |
|-----------|--------------|------------------|--------------------|----|------|
| vCPU-seconds | 2,628,000 vCPU-sec (730 h × 1 vCPU) | 240,000 vCPU-sec | 2,388,000 | $0.000018 | **$42.98** |
| GiB-seconds | 1,314,000 GiB-sec (2,628,000 × 0.5 GiB) | 450,000 GiB-sec | 864,000 | $0.0000020 | **$1.73** |
| Per-request fee | N/A (instance-based: no per-request charge) | — | — | — | $0.00 |
| **Total** | | | | | **~$44.71/mo** |

**Gross before free tier:** $47.30 (CPU) + $2.63 (memory) = **$49.93/mo**
**Free-tier credit:** $4.32 (CPU) + $0.90 (memory) = **$5.22**
**Net cost:** $49.93 − $5.22 = **~$44.71/mo**

**Always-on premium vs scale-to-zero:** +$44.71/mo (~4.5× the ~$10/mo acceptability bar).

---

## 6. Scenario C — Frontend Always-Warm (Reference Only — NOT Applied)

Frontend config: 1 vCPU, 128 Mi RAM, static nginx server. This scenario is included for completeness (per D-07) and is **not applied** — nginx static cold starts are sub-second, so always-warm adds little value for the frontend.

| Dimension | Monthly Usage | Free Tier (instance-based) | Billable | Rate | Cost |
|-----------|--------------|---------------------------|---------|------|------|
| vCPU-seconds | 2,628,000 vCPU-sec (2,628,000 × 1 vCPU) | 240,000 | 2,388,000 | $0.000018 | $42.98 |
| GiB-seconds | 328,500 GiB-sec (2,628,000 × 0.125 GiB) | 450,000 | 0 | $0.0000020 | $0.00 |
| **Total** | | | | | **~$43.00/mo** |

The ~$43.00/mo frontend always-warm cost is not applied permanently. Both deploy files keep the frontend at `--min-instances=0`.

**Temporarily warmed for the measurement (2026-07-07 22:30 ET → 2026-07-11):** for the live experiment (Appendix), `futbold-frontend` was set to `min-instances=1` alongside the backend, then reverted to `min-instances=0` on 2026-07-11. **Measured:** the combined always-warm Cloud Run delta over the window was **~$0 (free-tier-absorbed)** — see §7 for the shared measured figure and its caveats. This confirms the frontend's short-window warm cost is negligible, but the ~$43/mo estimate above is the full-month steady-state ceiling once the free tier is exhausted, and — because static nginx cold starts are sub-second — the frontend gains little from staying warm. It remains at `--min-instances=0`.

---

## 7. Scenario D — min-instances=1, Request-Based (Warm + Throttled) — Current Backend Config

With `--min-instances=1` and the **default `--cpu-throttling`**: one instance stays alive 24/7 (no JVM/Spring cold start on inbound requests → good request latency), but CPU is throttled to approximately zero between requests. Billing remains request-based, so the expensive always-allocated CPU charge from Scenario B does not apply. This makes Scenario D materially cheaper than Scenario B (~$44.71/mo) and not free like Scenario A — a middle path.

**JVM/GC caveat:** Throttled CPU between requests starves GC and JVM background threads. For this low-traffic, request-driven app with no critical `@Scheduled` work, this is acceptable — throughput matters only during request processing, and GC can catch up between cold intervals if needed.

**Month duration:** 730 hours = 2,628,000 seconds.

**Idle-rate uncertainty:** The billing rate for a warm (kept-alive) min-instance under request-based billing — i.e. what Google charges for the CPU of an idle min-instance that is not actively processing a request — could not be pinned against the live pricing page at the time of writing. The vCPU-second cost below is a best-effort estimate using the standard request-based rate ($0.000024/vCPU-s) as a ceiling; the actual idle-CPU rate may be lower. **The memory component is not affected by this uncertainty** — 512 MiB held continuously bills at the normal request-based GiB-second rate regardless of CPU status.

| Dimension | Monthly Usage | Free Tier Bucket | Billable After Free | Rate | Est. Cost |
|-----------|--------------|------------------|--------------------|----|-----------|
| vCPU-seconds (idle, uncertain) | 2,628,000 vCPU-sec (730 h × 1 vCPU) | 180,000 vCPU-sec | 2,448,000 | $0.000024 (ceiling) | **~$58.75** (ceiling) |
| GiB-seconds (memory, confident) | 1,314,000 GiB-sec (2,628,000 × 0.5 GiB) | 360,000 GiB-sec | 954,000 | $0.0000025 | **~$2.39** |
| Requests | ~1,520/mo | 2,000,000 | 0 | $0.40/M | $0.00 |
| **Total (ceiling)** | | | | | **~$61.14/mo** |

**Memory floor — confident lower bound (~$2–3/mo):** The GiB-second row is the one cost that is certain regardless of the idle-CPU rate. 512 MiB held 24/7 for 730 hours = 1,314,000 GiB-seconds. After subtracting the 360,000 GiB-s request-based free tier (~$0.90 credit), the billable memory cost is approximately $2.39/mo gross. True monthly cost for Scenario D is **at least ~$2–3/mo** — the CPU portion on top of this is what the live experiment will measure.

**Note on the ceiling estimate:** The $61.14/mo ceiling assumes the idle min-instance CPU bills at the full request-based rate for the entire month. In practice, GCP may bill idle min-instance CPU at a reduced rate or not at all beyond a small keep-alive charge. The live experiment in the appendix below is designed to capture the actual number.

| Measured Result | Experiment Start | Experiment End |
|-----------------|-----------------|----------------|
| **Scenario D measured at ~$0/mo (free-tier-absorbed over the window)** | 2026-07-07 22:30 ET | 2026-07-11 |

**What was measured (Scenario D — `min-instances=1` + default `--cpu-throttling`, request-based):** both `futbold-backend` and `futbold-frontend` were set to `min-instances=1` at 2026-07-07 22:30 ET (see Appendix). Reading GCP Billing → Reports (grouped by day, Service = Cloud Run) on 2026-07-11, the per-day Cloud Run cost was **$0 on every day except 2026-07-08 and 2026-07-10, which each showed ~$0.0086 (sub-cent)** — indistinguishable from normal request-driven noise against a $0 pre-experiment baseline. A naive per-day-delta × ~30 extrapolation (D-06) therefore yields **≈ $0/mo**. GCP's daily view does not split the figure by service, so this is the **combined** backend+frontend delta and cannot be broken out.

**Why the measured number is ~$0 but steady-state is not:** the ~3–4-day window was too short to exhaust the **monthly** free-tier buckets, so the free tier absorbed nearly all warm usage. Over a *full* month at `min-instances=1`, backend memory alone (512 MiB × 730 h = 1,314,000 GiB-sec, minus the 360,000 GiB-sec request-based free tier) bills ~$2.39/mo — so the **~$2–3/mo memory floor above remains the realistic steady-state estimate**, sitting well below the ~$61/mo ceiling. The measured window confirms the CPU-idle component adds no surprise premium: nothing in Scenario D's request-based billing reproduced the large always-allocated CPU charge that made Scenario B ~$44.71/mo. Both services were then handled per §8 — backend kept warm, frontend reverted to `--min-instances=0` on 2026-07-11.

> **Note on prior botched attempts (RUN-04):** earlier measurement runs were invalidated because **every Cloud Run CI deploy silently reset `min-instances` back to 0** — the CI-reset enforcement fix was deliberately skipped in v3.5 (tracked as a future requirement), so any `workflow_dispatch` or `scripts/deploy-cloudrun.sh` run during the window truncated it before billing could stabilize. This 2026-07 run deliberately kept the window **deploy-free** to get a clean read.

---

## 8. Decision

**Chosen setting: backend `min-instances=1` (always-warm, Scenario D — default `--cpu-throttling`); frontend `min-instances=0` (scale-to-zero).** *(Updated 2026-07-11 — supersedes the prior scale-to-zero-for-both decision after the live measurement below.)*

**Rationale:** the original decision kept the backend at scale-to-zero because the *Scenario B* always-warm premium is ~$44.71/mo (~4.5× the ~$10/mo bar). But Scenario B (`--no-cpu-throttling`, instance-based billing) was never the right comparison for a keep-warm goal. **Scenario D measured at ~$0/mo over the window (free-tier-absorbed), 2026-07** (§7) — `min-instances=1` with default `--cpu-throttling` — with a realistic **steady-state of ~$2–3/mo** (memory floor) once the monthly free tier is exhausted. That is well under the ~$10/mo bar, and it eliminates the 5–15s JVM/Spring cold start on the first request after idle. So the backend is now kept warm at Scenario D.

The **frontend stays at `min-instances=0`**: static nginx cold starts are sub-second, so warming it adds little value, and its measured cost — while also ~$0 short-term — has a higher steady-state ceiling (~$43/mo, §6) with no latency benefit.

Both deploy files — `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml` — now set `--min-instances=1` for the **backend** (keeping `--cpu-boost`; NO `--no-cpu-throttling`, so default `--cpu-throttling` / Scenario D billing remains) and keep `--min-instances=0` for the **frontend**. Both files were changed in sync so a `workflow_dispatch` CI run does not silently revert the backend to scale-to-zero.

**Revisit condition:** reconsider if steady-state backend cost climbs materially above the ~$2–3/mo floor (e.g. traffic growth pushes CPU usage past the free tier) or the ~$10/mo bar is approached — at which point re-measure. Only escalate to Scenario B (`--no-cpu-throttling`, instance-based) if Scenario D's throttled CPU causes unacceptable GC pressure under real traffic; that switch costs ~$44.71/mo and is not currently justified. To return the backend to scale-to-zero, reverse the flag change below in both deploy files.

**Exact flag change that WAS applied (2026-07-11 — Scenario D):** in the backend deploy block of BOTH `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml`, replaced:

```
--min-instances=0 \
--cpu-boost \
```

with:

```
--min-instances=1 \
--cpu-boost \
```

This keeps `--cpu-boost` in place (cold-start accelerator, does not affect billing mode) and does NOT add `--no-cpu-throttling`, so the default `--cpu-throttling` remains in effect — Scenario D (warm + throttled, request-based billing). The frontend deploy block was left at `--min-instances=0`. To reverse (return the backend to scale-to-zero), swap `--min-instances=1` back to `--min-instances=0` in both files. To instead escalate to Scenario B, additionally replace `--cpu-boost \` with `--no-cpu-throttling \` (which switches to instance-based billing, ~$44.71/mo).

All other settings remain unchanged: the explicit flags `--memory=512Mi` and `--max-instances=1` stay as-is, and the implicit Cloud Run defaults (CPU=1 and concurrency=80) continue to apply — neither is set as an explicit flag in the deploy files. Both files must be changed in sync — a mismatch means CI silently reverts the change on the next `workflow_dispatch` run.

---

## 9. Pricing Source

- **Primary:** [cloud.google.com/run/pricing](https://cloud.google.com/run/pricing) — consulted 2026-06-16 (the official pricing page was inaccessible in full via automated fetch; rates were cross-verified across multiple secondary sources citing official GCP documentation).
- **Cross-verification:** [cloud.google.com/blog/products/serverless/cloud-run-gets-always-on-cpu-allocation](https://cloud.google.com/blog/products/serverless/cloud-run-gets-always-on-cpu-allocation) (official Google announcement blog) confirmed instance-based rates are 25% lower for vCPU-seconds and 20% lower for GiB-seconds vs request-based, and that the free tier still applies to instance-based billing.
- **Billing model definitions:** [cloud.google.com/run/docs/configuring/billing-settings](https://cloud.google.com/run/docs/configuring/billing-settings) — confirmed `--no-cpu-throttling` flag, 512 MiB memory minimum for instance-based billing, and flag behavior.

---

## Appendix: Temporary Always-Warm Experiment (Scenario D)

This appendix is the practical runbook used to measure the real Scenario D cost (2026-07-07 → 2026-07-11) before deciding on a permanent change. The experiment set **BOTH `futbold-backend` AND `futbold-frontend`** to `min-instances=1` with the default `--cpu-throttling`, captured the GCP bill delta, and filled the measured row in §7. Outcome (see §8): the backend was **kept warm permanently** (deploy files updated to `--min-instances=1`); the frontend was **reverted** to `--min-instances=0`.

### Enable warm (GCP Console)

Repeat these steps for **both** `futbold-backend` and `futbold-frontend` (both were warmed for this experiment):

1. Go to **GCP Console → Cloud Run**.
2. Select the service (**futbold-backend**, then repeat for **futbold-frontend**).
3. Click **Edit & deploy new revision**.
4. Under **Autoscaling**, set **Minimum number of instances = 1**.
5. The only nearby CPU-related control is the **Startup CPU boost** checkbox — leave it at its current/default setting. It is a cold-start accelerator only and does NOT affect the billing mode (request-based vs instance-based). Request-based (throttled) billing is the default in this flow; there is no toggle to set. This Console path measures Scenario D (warm + throttled).
6. Click **Deploy**. The new revision takes effect immediately; the instance will stay alive between requests.

### Equivalent gcloud one-liner

Run once per service (both were warmed for the experiment):

```bash
gcloud run services update futbold-backend \
  --region us-central1 \
  --min-instances=1

gcloud run services update futbold-frontend \
  --region us-central1 \
  --min-instances=1
```

Each command sets minimum instances to 1 without passing `--no-cpu-throttling`, so the default `--cpu-throttling` remains in effect. This measures Scenario D (warm + throttled), not Scenario B.

### Read the cost in GCP Billing

1. Go to **GCP Console → Billing → Reports**.
2. Filter by **Service = Cloud Run** and **group by Day**. This captures both `futbold-backend` and `futbold-frontend` combined — GCP's daily view does not reliably split the two. The per-day service total is all you need for the delta method; no per-SKU breakdown is required.
3. Note the **~24-hour billing lag** — charges from today may not appear until tomorrow.
4. Run the experiment for at least 2–3 days to get a stable daily rate, then compare the **per-day delta** against a baseline day (prior to enabling min-instances=1).
5. **Compare within one calendar month.** The free tier resets monthly, so crossing a month boundary mid-experiment can make the numbers misleading. Plan the experiment start/end to fall within the same calendar month. **Caveat observed in this run:** a short (3–4 day) window can stay entirely inside the monthly free-tier buckets, reading ~$0 even at `min-instances=1` — see §7 for why the ~$2–3/mo memory floor is the better steady-state estimate.

### Redeploy-reverts caveat (applied during the experiment window)

**During** the experiment the deploy files still specified `--min-instances=0`, so any deployment would have overwritten the manual `min-instances=1` revision and reset the backend to scale-to-zero — which is why the window was kept **deploy-free** (D-07). This is now resolved for the backend: the deploy files carry `--min-instances=1` for `futbold-backend`, so future deploys **preserve** the warm setting. The frontend deploy block still specifies `--min-instances=0`, so a redeploy returns the frontend to scale-to-zero (as intended).

**During any future re-measurement, still keep the window deploy-free** unless the deploy files already encode the exact setting being measured.

### Revert

**What happened in this run (2026-07-11):** the **backend was kept warm** — instead of reverting, the deploy files were updated to `--min-instances=1` (§8), so it stays at Scenario D permanently. Only the **frontend was reverted** to `--min-instances=0`:

```bash
gcloud run services update futbold-frontend \
  --region us-central1 \
  --min-instances=0
```

To return a service to scale-to-zero generally, choose either:

- **Re-run the deploy:** trigger `workflow_dispatch` on `.github/workflows/ci-cloudrun.yml`, or run `scripts/deploy-cloudrun.sh` locally. This applies whatever `--min-instances` the deploy files specify (now 1 for the backend, 0 for the frontend).
- **Console revert:** GCP Console → Cloud Run → select the service → Edit & deploy new revision → Autoscaling → set minimum instances back to 0 → Deploy.
- **gcloud revert:**
  ```bash
  gcloud run services update <service> \
    --region us-central1 \
    --min-instances=0
  ```

### Scenario B variant (not the focus)

To instead test always-allocated billing (Scenario B), add `--no-cpu-throttling` to the gcloud one-liner (alongside `--min-instances=1`). That flag switches to instance-based billing — see the §2 note. This is not the goal of this experiment — try Scenario D first.
