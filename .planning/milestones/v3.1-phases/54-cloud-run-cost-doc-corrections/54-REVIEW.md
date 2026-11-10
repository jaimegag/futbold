---
phase: 54-cloud-run-cost-doc-corrections
reviewed: 2026-06-25T00:00:00Z
depth: standard
files_reviewed: 1
files_reviewed_list:
  - docs/CLOUD-RUN-COST.md
findings:
  critical: 1
  warning: 1
  info: 0
  total: 2
resolved:
  - "CR-01 — fixed in eb21b61 (intro line reworded; always-warm no longer pinned to --no-cpu-throttling)"
unresolved:
  - "WR-01 — accepted/deferred: 30.4 vs 30.417-day discrepancy is negligible, pre-existing, out of D-01..D-04 scope"
status: resolved
---

# Phase 54: Code Review Report

**Reviewed:** 2026-06-25
**Depth:** standard
**Files Reviewed:** 1
**Status:** issues_found

## Summary

`docs/CLOUD-RUN-COST.md` was reviewed against the four locked decisions in `54-CONTEXT.md` (D-01 scenario reorder, D-02 Console step 5, D-03 Scenario B variant note, D-04 §8 flag block). The executor's three stated goals are substantially met — section ordering is now A→B→C→D, the bogus "CPU allocation and pricing" toggle is gone, and §8 shows correct Scenario D flags. However, two factual defects survive:

1. **BLOCKER — Line 3:** The document introduction still describes the comparison as "`min-instances=0` vs always-warm `min-instances=1` **with `--no-cpu-throttling`**". After the D-04 fix, the primary always-warm path the document now recommends is Scenario D (`--min-instances=1` with the DEFAULT `--cpu-throttling`, NOT `--no-cpu-throttling`). The introduction framing now contradicts the body at §7 and §8 and would mislead any reader who reads only the preamble.

2. **WARNING — Line 59:** Scenario A's traffic-assumption note says "30.4-day month basis, matching Scenario B". After the section swap, Scenario B is now the very next section and that cross-reference is still numerically adjacent — but the basis number (30.4 days ≈ 730 h / 24) does not match the 730-hour figure used in §5 Scenario B, which implicitly assumes 30.417 days. More importantly, Scenario B's cost table uses a 730-hour month while Scenario A's table explicitly uses "760 active CPU-seconds" — derived from 50 req/day × 0.5 s × 30.4 days = 760 s. 30.4 days × 24 h = 729.6 h ≠ 730 h. The cross-scenario basis is slightly inconsistent (pre-existing, but the reorder surfaced it adjacently). This does not affect the decision or any number materially, but "matching Scenario B" is an explicit claim that is technically inaccurate.

---

## Critical Issues

### CR-01: Introduction Framing Contradicts D-04 — Describes Always-Warm as `--no-cpu-throttling` (Scenario B) Not Scenario D

**File:** `docs/CLOUD-RUN-COST.md:3`

**Issue:** The opening paragraph reads:

> "comparing scale-to-zero (`min-instances=0`, current config) against always-warm (`min-instances=1` **with `--no-cpu-throttling`**)"

`--no-cpu-throttling` is the Scenario B flag. The D-04 fix in §8 explicitly establishes that the recommended always-warm path is Scenario D (`--min-instances=1` with DEFAULT `--cpu-throttling`, NOT `--no-cpu-throttling`). The introduction's framing now directly contradicts the body. A reader who reads only the header paragraph will have a false impression of what the document is analyzing, and the correction at D-04 is undercut immediately on first read.

The spec (54-CONTEXT.md, `<specifics>`) states: "Scenario D = `--min-instances=1` with DEFAULT `--cpu-throttling`, `--cpu-boost` retained. Scenario B = additionally `--no-cpu-throttling`. This is the single fact that drives D-02, D-03, and D-04." The intro was not updated to match.

**Fix:**

Replace line 3:

```
This document provides a monthly cost re-estimate for the `futbold-backend` Cloud Run service,
comparing scale-to-zero (`min-instances=0`, current config) against always-warm
(`min-instances=1` with `--no-cpu-throttling`), broken down by billing dimension.
```

with:

```
This document provides a monthly cost re-estimate for the `futbold-backend` Cloud Run service,
comparing scale-to-zero (`min-instances=0`, current config) against always-warm
(`min-instances=1`), broken down by billing dimension. It evaluates both the
request-based (Scenario D, `--cpu-throttling` default) and instance-based
(Scenario B, `--no-cpu-throttling`) always-warm variants.
```

Or more concisely, drop the flag qualifier from the intro entirely since the body covers both variants:

```
comparing scale-to-zero (`min-instances=0`, current config) against always-warm
(`min-instances=1`), broken down by billing dimension.
```

---

## Warnings

### WR-01: Scenario A Traffic-Basis Note Claims "Matching Scenario B" but Month Durations Differ

**File:** `docs/CLOUD-RUN-COST.md:59`

**Issue:** Scenario A's traffic assumption states "30.4-day month basis, matching Scenario B". Scenario B (§5, line 78) uses "730 hours = 2,628,000 seconds" — that is 730 h / 24 h = 30.417 days, not 30.4 days. Scenario A derives 760 CPU-seconds from 50 req/day × 0.5 s × 30.4 days = 760, while Scenario B would yield 50 × 0.5 × 30.417 = 760.4 seconds. The discrepancy is immaterial to the decision but the explicit "matching Scenario B" cross-claim is inaccurate — the two sections use slightly different month durations (30.4 vs 30.417 days). This was pre-existing but is worth noting now that the sections are adjacent and the "matching" claim draws attention to the relationship.

**Fix:** Either align both sections to the same basis (730 hours, i.e. 30.417 days) and update Scenario A's 760 to 760.4 (rounds to 760 — no change in cost), or change the claim to "approximately matching Scenario B's 730-hour month basis" to avoid asserting exact parity.

---

_Reviewed: 2026-06-25_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
