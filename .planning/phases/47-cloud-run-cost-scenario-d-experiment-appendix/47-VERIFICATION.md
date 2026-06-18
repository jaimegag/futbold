---
phase: 47-cloud-run-cost-scenario-d-experiment-appendix
verified: 2026-06-18T00:00:00Z
status: passed
score: 6/6 must-haves verified
overrides_applied: 0
---

# Phase 47: Cloud Run Cost — Scenario D & Experiment Appendix Verification Report

**Phase Goal:** A reader can understand the warm-but-throttled Cloud Run option (Scenario D) and follow steps to run a temporary always-warm experiment from the GCP Console. Documentation-only changes to docs/CLOUD-RUN-COST.md.
**Verified:** 2026-06-18
**Status:** passed
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A reader can find a Scenario D section explaining min-instances=1 + --cpu-throttling (warm instance, CPU throttled between requests, no JVM cold start, idle billed at reduced rate vs always-allocated) (D-01, D-03) | VERIFIED | `docs/CLOUD-RUN-COST.md` line 95: `## 6. Scenario D — min-instances=1, Request-Based (Warm + Throttled)`. Line 97 explains the mechanism: instance stays alive (no JVM cold start), CPU throttled to ~0 between requests, cheaper than B (~$44.71/mo), not free like A. Line 99 includes the JVM/GC caveat. |
| 2 | Scenario D gives a best-effort dollar estimate in an A/B-style billing table with an explicit idle-rate uncertainty caveat and a confident ~$2-3/mo memory floor lower bound (D-01, D-02) | VERIFIED | Lines 105–110: six-column billing table (Dimension/Monthly Usage/Free Tier Bucket/Billable After Free/Rate/Est. Cost) matching Scenarios A/B format. Line 103: explicit idle-rate uncertainty paragraph stating the rate "could not be pinned against the live pricing page." Line 112: "Memory floor — confident lower bound (~$2–3/mo)" paragraph with full math. |
| 3 | Scenario D contains a clearly-marked "Measured — TBD" placeholder row with experiment start/end date fields (D-10) | VERIFIED | Lines 116–118: separate table beneath the billing table with columns "Measured Result / Experiment Start / Experiment End" and a `**Measured — TBD**` row with `_(fill in after experiment)_` in both date fields. The "TBD" is an intentional structured placeholder, not an unresolved debt marker — it is listed as explicitly deferred in REQUIREMENTS.md and referenced throughout the appendix as the target to fill in. |
| 4 | The Decision section (§8) keeps "KEEP min-instances=0" but its Revisit condition names Scenario D as the cheaper warm path to test before Scenario B (D-04) | VERIFIED | Line 138: `**Chosen setting: \`min-instances=0\` (scale-to-zero) for BOTH backend and frontend.**` unchanged. Line 144 Revisit condition: "At that point, **try Scenario D first** (`min-instances=1` with default `--cpu-throttling`) — it eliminates JVM cold starts at a much lower cost than Scenario B. Only escalate to Scenario B (`--no-cpu-throttling`) if Scenario D proves insufficient." |
| 5 | A reader can follow a "Temporary always-warm experiment" appendix with GCP Console steps, the equivalent gcloud run services update one-liner, how to read cost in Billing, and a redeploy-reverts caveat with how to revert (D-05, D-06, D-07, D-08) | VERIFIED | Line 172: `## Appendix: Temporary Always-Warm Experiment (Scenario D)`. Lines 176–184: 6-step GCP Console walkthrough explicitly leaving CPU allocation at "CPU is only allocated during request processing." Lines 187–193: `gcloud run services update futbold-backend --region us-central1 --min-instances=1` without `--no-cpu-throttling`. Lines 195–201: billing read steps with 24h lag note and calendar-month comparison caveat. Lines 203–210: Redeploy-reverts section quoting `--min-instances=0 --cpu-boost` from both `ci-cloudrun.yml` and `deploy-cloudrun.sh`. Lines 212–222: three revert options (re-run deploy/CI, Console, gcloud one-liner). |
| 6 | The appendix notes that to test the Scenario B variant instead, CPU allocation must also be switched to "CPU is always allocated" (--no-cpu-throttling) (D-09) | VERIFIED | Lines 225–227: `### Scenario B variant (not the focus)` — "To instead test always-allocated billing (Scenario B), also switch CPU allocation to **"CPU is always allocated"** (`--no-cpu-throttling`) in addition to setting `--min-instances=1`. This is not the goal of this experiment — try Scenario D first." Exactly one line as required. |

**Score:** 6/6 truths verified

---

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `docs/CLOUD-RUN-COST.md` | Scenario D section, updated §8 Decision revisit condition, and the experiment appendix | VERIFIED | File exists, 228 lines (+91 lines from phase commit 477a58a). All three deliverables present and substantive. |

---

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `docs/CLOUD-RUN-COST.md §8 Decision` | Scenario D section | Revisit condition naming Scenario D as path to try before Scenario B | WIRED | Line 144 explicitly names "try Scenario D first" and contrasts with escalating to Scenario B. The link from decision to the new section is unambiguous. |
| `docs/CLOUD-RUN-COST.md experiment appendix` | `scripts/deploy-cloudrun.sh` / `.github/workflows/ci-cloudrun.yml` | Redeploy-reverts caveat quoting `--min-instances=0` / `--cpu-boost` | WIRED | Lines 207–208 and 216 reference both deploy files by name and quote both flag strings verbatim. The `workflow_dispatch` trigger of ci-cloudrun.yml is also named. |

---

### Section Numbering Consistency

The document renumbered all sections cleanly:
- §1 Service Configuration
- §2 Billing Model Comparison
- §3 Free Tier
- §4 Scenario A
- §5 Scenario B
- §6 Scenario D (new)
- §7 Scenario C (renumbered from §6)
- §8 Decision (renumbered from §7)
- §9 Pricing Source (renumbered from §8)
- Appendix (unnumbered, after §9)

No duplicates, no gaps. Strictly sequential 1–9.

---

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| RUN-04 | 47-01-PLAN.md | Scenario D section in CLOUD-RUN-COST.md with billing mechanism, cost estimate, and measured-cost placeholder | SATISFIED | §6 Scenario D at line 95. Billing table lines 105–110. Idle-rate caveat line 103. Memory floor line 112. Measured-TBD placeholder lines 116–118. Revisit condition updated line 144. |
| RUN-05 | 47-01-PLAN.md | "Temporary always-warm experiment" appendix with Console steps, CPU-allocation toggle, billing read guidance, redeploy-reverts caveat, and revert instructions | SATISFIED | Appendix from line 172. Console steps lines 176–184 (explicitly keeping default CPU throttling). gcloud one-liner lines 187–193. Billing read lines 195–201. Redeploy-reverts lines 203–210. Revert lines 212–222. Scenario B pointer lines 225–227. |

Both requirements marked `[x]` complete in `.planning/REQUIREMENTS.md` traceability table.

---

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `docs/CLOUD-RUN-COST.md` | 118 | `Measured — TBD` | INFO | Intentional structured placeholder with explicit start/end date fields. Referenced in REQUIREMENTS.md as explicitly deferred post-experiment. Not an unresolved debt marker — no audit gap. |

No `FIXME`, `XXX`, or unreferenced debt markers found.

---

### Only `docs/CLOUD-RUN-COST.md` Changed (File Scope Verification)

Git commit 477a58a shows exactly one file changed: `docs/CLOUD-RUN-COST.md`. No `scripts/`, `.github/`, `backend/`, or `frontend/` files were modified. The file-scope constraint is satisfied.

---

### Human Verification Required

None. This is a documentation-only phase. All acceptance criteria are verifiable by reading the document content. No visual UI, real-time behavior, or external service interaction is involved.

---

## Gaps Summary

No gaps. All 6 must-have truths are verified against the actual content of `docs/CLOUD-RUN-COST.md`. The document was confirmed substantive (not a stub), and all key links from the Decision section and the appendix to the referenced deploy files are present and explicitly wired by name and flag string.

---

_Verified: 2026-06-18_
_Verifier: Claude (gsd-verifier)_
