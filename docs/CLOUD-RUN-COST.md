# Cloud Run Cost Analysis

This document provides a monthly cost re-estimate for the `futbold-backend` Cloud Run service, comparing scale-to-zero (`min-instances=0`, current config) against always-warm (`min-instances=1` with `--no-cpu-throttling`), broken down by billing dimension. It records the resulting decision and rationale so the scale-to-zero choice is not relitigated in future ops work.

**Last updated:** 2026-06-16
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
| Current min-instances | 0 (scale-to-zero) |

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

## 4. Scenario A — min-instances=0, Request-Based (Current Config)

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

The ~$43.00/mo frontend always-warm cost is not applied. Both deploy files keep the frontend at `--min-instances=0`.

---

## 7. Decision

**Chosen setting: `min-instances=0` (scale-to-zero) for BOTH backend and frontend.**

**Rationale:** The backend always-warm premium is ~$44.71/mo, which exceeds the ~$10/mo acceptability bar (D-01) by approximately 4.5×. Per D-03, this premium is not acceptable for a low-traffic hobby app, so the change is NOT applied.

Both deploy files — `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml` — retain `--min-instances=0` for the backend and frontend services unchanged. The `--cpu-boost` flag on the backend remains in place (cold-start acceleration for the existing scale-to-zero config). No `--no-cpu-throttling` or `--min-instances=1` flag is present in either file.

**Revisit condition:** Reconsider `min-instances=1` only if sustained traffic growth makes cold-start latency a consistent user complaint. At that point, re-run this estimate with updated traffic numbers and the live pricing page rates.

**Exact flag change that WOULD be applied if revisited (for future reference):** In the backend deploy block of BOTH `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml`, replace:

```
--min-instances=0 \
--cpu-boost \
```

with:

```
--min-instances=1 \
--no-cpu-throttling \
```

All other settings remain unchanged: the explicit flags `--memory=512Mi` and `--max-instances=1` stay as-is, and the implicit Cloud Run defaults (CPU=1 and concurrency=80) continue to apply — neither is set as an explicit flag in the deploy files. Both files must be changed in sync — a mismatch means CI silently reverts the change on the next `workflow_dispatch` run.

---

## 8. Pricing Source

- **Primary:** [cloud.google.com/run/pricing](https://cloud.google.com/run/pricing) — consulted 2026-06-16 (the official pricing page was inaccessible in full via automated fetch; rates were cross-verified across multiple secondary sources citing official GCP documentation).
- **Cross-verification:** [cloud.google.com/blog/products/serverless/cloud-run-gets-always-on-cpu-allocation](https://cloud.google.com/blog/products/serverless/cloud-run-gets-always-on-cpu-allocation) (official Google announcement blog) confirmed instance-based rates are 25% lower for vCPU-seconds and 20% lower for GiB-seconds vs request-based, and that the free tier still applies to instance-based billing.
- **Billing model definitions:** [cloud.google.com/run/docs/configuring/billing-settings](https://cloud.google.com/run/docs/configuring/billing-settings) — confirmed `--no-cpu-throttling` flag, 512 MiB memory minimum for instance-based billing, and flag behavior.
