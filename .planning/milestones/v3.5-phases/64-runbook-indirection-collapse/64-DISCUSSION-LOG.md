# Phase 64: Runbook Indirection Collapse - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-08
**Phase:** 64-runbook-indirection-collapse
**Areas discussed:** Collapse scope, backend/README's GCP section, Railway path, Verification

---

## Collapse scope / backend/README treatment

| Option | Description | Selected |
|--------|-------------|----------|
| Leave it — root-only fix | Only edit the root README §Cloud Run link (direct to CLOUD-RUN-SETUP + env-var pointers); backend/README untouched | ✓ |
| Also trim backend/README's GCP section | Additionally shrink backend/README's GCP section to a one-line pointer | |

**User's choice:** Leave it — root-only fix
**Notes:** backend/README's GCP section is honestly labeled and sits next to the canonical env-var table — a valid secondary entry point, not the pointer-to-a-pointer problem. The required two-hop is removed by fixing the root README link alone.

---

## Railway path

| Option | Description | Selected |
|--------|-------------|----------|
| Leave it — out of scope | Railway is already one hop (README → RAILWAY-SETUP); DOC-09 is the Cloud Run two-hop only | ✓ |
| Also normalize Railway | Review/reword Railway sections for symmetry | |

**User's choice:** Leave it — out of scope
**Notes:** Keeps the phase tightly scoped to DOC-09.

---

## Verification

| Option | Description | Selected |
|--------|-------------|----------|
| Link-sanity check | Assert root README §Cloud Run links directly to docs/CLOUD-RUN-SETUP.md (one hop) and touched relative links resolve; no framework | ✓ |
| Eyeball only | Read the rendered result, no explicit check | |

**User's choice:** Link-sanity check
**Notes:** Cheap grep/path assertions guard against a typo'd relative path or a missed detour.

---

## Claude's Discretion

- Exact wording/punctuation of the reworded root README Cloud Run pointer line (must link directly to CLOUD-RUN-SETUP, drop the "full runbook" label on backend/README, and preserve backend + frontend env-var pointers).
- Whether the link-sanity check lives as a shell snippet in the plan's verify block or an inline reasoning check.

## Deferred Ideas

- Railway section symmetry rewording — out of scope.
- Trimming backend/README's GCP section — deliberately not done.
- RUN-04 (Phase 65) — separate date-gated phase.
