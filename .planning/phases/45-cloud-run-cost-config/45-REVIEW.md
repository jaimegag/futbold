---
phase: 45-cloud-run-cost-config
reviewed: 2026-06-16T00:00:00Z
depth: standard
files_reviewed: 1
files_reviewed_list:
  - docs/CLOUD-RUN-COST.md
findings:
  critical: 0
  warning: 3
  info: 2
  total: 5
status: resolved
resolution: All 3 warnings + 2 info items fixed in docs/CLOUD-RUN-COST.md (WR-01 $45.43→$45.97, WR-02 concurrency/CPU reworded as implicit defaults, WR-03 Scenario A aligned to 30.4-day basis, IN-01 "accessed"→"consulted", IN-02 Scenario C vCPU parity).
---

# Phase 45: Code Review Report

**Reviewed:** 2026-06-16T00:00:00Z
**Depth:** standard
**Files Reviewed:** 1
**Status:** issues_found

## Summary

The only deliverable is `docs/CLOUD-RUN-COST.md`, a Cloud Run cost analysis / decision record comparing scale-to-zero vs. always-warm for `futbold-backend`. Reviewed as a documentation artifact: cost-math internal consistency, flag/config-value correctness against the actual deploy files, link integrity, secret leakage, and decision clarity.

The core decision (keep `min-instances=0`) is well-justified and the primary cost figures are arithmetically sound. The Scenario B headline math is correct and self-consistent: gross $49.93 − free-tier credit $5.22 = net $44.71/mo (all verified). No secrets, real project IDs, connection strings, or placeholder links were found — all links point to real GCP documentation domains.

However, three numbers/claims do not hold up under verification: the stated worst-case figure is arithmetically wrong, a flag value (`concurrency=80`) claimed as present in the deploy files does not exist there, and the two backend scenarios use inconsistent month lengths. These are documentation-correctness defects (wrong figures / wrong stated config), not stylistic nits.

## Warnings

### WR-01: Worst-case shared-bucket cost is miscalculated ($45.43 stated vs. $45.97 actual)

**File:** `docs/CLOUD-RUN-COST.md:49`
**Issue:** The free-tier caveat states that if the instance-based free tier shares the request-based bucket (180,000 vCPU-sec / 360,000 GiB-sec), "the always-on cost rises to approximately $45.43/mo." Recomputing with the doc's own rates:
- CPU: (2,628,000 − 180,000) × $0.000018 = $44.064
- Memory: (1,314,000 − 360,000) × $0.0000020 = $1.908
- Total = **$45.97/mo**, not $45.43/mo.

Equivalently, gross $49.93 − shared credit ($3.24 CPU + $0.72 mem = $3.96) = $45.97. The stated $45.43 does not reconcile by any combination of the doc's own numbers. The decision is unaffected (still well above the $10 bar), but a decision record whose figures don't add up undermines trust in the rest of the analysis.
**Fix:** Replace "approximately $45.43/mo" with "approximately $45.97/mo" (or "~$46/mo").

### WR-02: `concurrency=80` claimed as a present flag, but it is absent from both deploy files

**File:** `docs/CLOUD-RUN-COST.md:133`
**Issue:** Line 133 asserts: "All other flags (`--memory=512Mi`, CPU=1, concurrency=80, `--max-instances=1`) remain unchanged." Grepping `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml` for `concurrency` returns nothing — neither file sets `--concurrency`. Likewise no explicit `--cpu` flag is set (CPU=1 is the Cloud Run default, so "CPU=1" is implicit, not a literal flag as the wording implies). Stating these as flags that "remain unchanged" is misleading for a future operator who relies on this record when editing the deploy blocks.
**Fix:** Either remove `concurrency=80` from the list (it is not configured; the default 80 applies implicitly), or reword to distinguish defaults from explicit flags, e.g. "All other settings remain unchanged: explicit `--memory=512Mi` and `--max-instances=1`; implicit Cloud Run defaults CPU=1 and concurrency=80 (neither is set as a flag)."

### WR-03: Inconsistent month length between Scenario A (31 days) and Scenarios B/C (30.4 days)

**File:** `docs/CLOUD-RUN-COST.md:59,65,78`
**Issue:** Scenario A's figures of 775 active CPU-seconds and ~1,550 requests/mo (lines 59, 65) only reconcile if the month is 31 days (50 req/day × 31 = 1,550; 1,550 × 0.5 s = 775 CPU-sec). A literal "~50 requests/day" over a 30-day month yields 1,500 req / 750 CPU-sec. Meanwhile Scenario B (line 78) defines the month as "730 hours = 2,628,000 seconds," which is 30.4 days. The two backend scenarios therefore use different month definitions. This does not change either conclusion (Scenario A rounds to $0.00 regardless), but it is an internal-consistency defect in a document whose stated purpose is precise cost reconciliation.
**Fix:** Pick one month basis. Recommend aligning Scenario A to the 730-hour / 30.4-day basis used elsewhere (50 × 30.4 ≈ 1,520 req, ~760 CPU-sec), or state explicitly that Scenario A rounds up to a 31-day worst case for conservatism.

## Info

### IN-01: Last-updated and access dates equal the review date — verify intent

**File:** `docs/CLOUD-RUN-COST.md:5,139`
**Issue:** "Last updated: 2026-06-16" and "accessed 2026-06-16" match the current date. This is plausibly correct, but the doc also acknowledges (line 49, line 139) that several rates and the instance-based free-tier amounts could not be confirmed against the live pricing page. The dated "accessed" claim slightly overstates verification given those caveats.
**Fix:** Optional — consider softening "accessed 2026-06-16" to "consulted 2026-06-16 (full page inaccessible via automated fetch; see note below)" so the access claim matches the verification caveat already documented.

### IN-02: Scenario C header rate column reuses backend CPU usage without restating the assumption

**File:** `docs/CLOUD-RUN-COST.md:101`
**Issue:** Scenario C (frontend, 128 Mi) correctly shows memory at 328,500 GiB-sec (2,628,000 × 0.125 GiB, verified) and CPU billable $42.98. The CPU row is identical to the backend's because the frontend is also 1 vCPU, but the table does not restate "1 vCPU" inline, which could read as a copy-paste artifact. Cross-checked against `scripts/deploy-cloudrun.sh:69` — frontend memory is indeed `--memory=128Mi`, so the 0.125 GiB figure is correct.
**Fix:** Optional — add "(2,628,000 × 1 vCPU)" to the Scenario C vCPU-seconds cell for parity with the memory cell and to make the shared 1-vCPU assumption explicit.

---

_Reviewed: 2026-06-16T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
