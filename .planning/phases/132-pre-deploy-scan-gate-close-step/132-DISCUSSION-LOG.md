# Phase 132: Pre-Deploy Scan Gate & Close Step - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-29
**Phase:** 132-pre-deploy-scan-gate-close-step
**Areas discussed:** Threshold & exceptions, What the gate scans, Railway parity, Close step & posture line

Context presented up front: a plain "HIGH/CRITICAL fixable" gate is red on today's tree because of three triaged not-affected findings (spring-webmvc CVE-2026-47884/47890 CRITICAL, dev zod CVE-2023-54404 HIGH).

---

## Threshold & exceptions

| Question | Options | Selected |
|---|---|---|
| Severity / fix state that reds the gate | HIGH+CRITICAL fixable; CRITICAL only fixable; HIGH+CRITICAL fixed or not | HIGH+CRITICAL fixable ✓ |
| How triaged not-affected findings pass | `.trivyignore.yaml` scoped by CVE+package with reason; plain `.trivyignore` by ID; gate runtime only, no file | `.trivyignore.yaml` ✓ |
| Ignore entry expiry | No expiry, close step rechecks; `expired_at` per entry | No expiry ✓ |
| Dev deps in lockfile gate | Include; runtime only | Include ✓ |

## What the gate scans

| Question | Options | Selected |
|---|---|---|
| Which images get scanned | Scan job builds its own; deploy pushes the scanned image via artifact | Scan job builds its own ✓ |
| trivy install | Pinned release + sha256; trivy-action pinned by SHA | Pinned release + sha256 ✓ |
| Vuln DB per run | Fresh every run, no cache; actions/cache daily key | Fresh every run ✓ |

## Railway parity

| Question | Options | Selected |
|---|---|---|
| ci-railway.yml carries the scan job? | Same job in both; Cloud Run only with written reason | Same job in both ✓ |

## Close step & posture line

| Question | Options | Selected |
|---|---|---|
| Close-step command | Shared `scripts/security-scan.sh` CI also calls; inline workflow + CLAUDE.md copy | Shared script ✓ |
| Red scan at close | Blocks close until resolved; record and close anyway | Blocks close ✓ |
| MILESTONES.md record | One line with counts + DB date; line + committed JSON; per-target mini-table | One line ✓ |

**User's choice:** the recommended option in every question; no free-text notes.

## Claude's Discretion

- One-time red-check method; job step layout and naming; per-target summary on red; exact doc wording.

## Deferred Ideas

- Secret/misconfig scanners (from Phase 129).
- Exact-bytes artifact hand-off between scan and deploy jobs.
