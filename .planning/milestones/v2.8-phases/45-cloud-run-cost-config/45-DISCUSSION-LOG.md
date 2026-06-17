# Phase 45: Cloud Run Cost & Config - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-15
**Phase:** 45-cloud-run-cost-config
**Areas discussed:** Acceptability bar, Decision doc home, CPU billing mode, Frontend scope

---

## Acceptability bar

| Option | Description | Selected |
|--------|-------------|----------|
| Under ~$10/mo extra | Apply min-instances=1 automatically if warm premium ≤ ~$10/month | ✓ |
| Under ~$5/mo extra | Tighter bar — apply only if premium ~$5/month or less | |
| Decide after numbers | Don't pre-commit; user chooses after research presents costs | |

**User's choice:** Under ~$10/mo extra
**Notes:** Bar is measured against the CPU-always-allocated billing mode (see CPU billing area), since that's the config that would actually be applied.

---

## Decision doc home

| Option | Description | Selected |
|--------|-------------|----------|
| New docs/ reference file | Standalone docs/CLOUD-RUN-COST.md committed now | ✓ |
| Fold into Phase-46 setup doc | Write into docs/CLOUD-RUN-SETUP.md (doesn't exist yet) | |
| Section in PROJECT/planning | Short decision note in .planning | |

**User's choice:** New docs/ reference file
**Notes:** Phase 46's CLOUD-RUN-SETUP.md can link to it; clean separation of concerns.

---

## CPU billing mode

| Option | Description | Selected |
|--------|-------------|----------|
| CPU always allocated | Switch backend to --no-cpu-throttling, replacing --cpu-boost | ✓ |
| Keep request-based default | Leave CPU throttled-when-idle + --cpu-boost | |
| Let research recommend | Compute both modes, recommend cheaper | |

**User's choice:** CPU always allocated
**Notes:** Standard pairing with min-instances=1; cheaper for an always-warm instance; replaces (not adds to) --cpu-boost.

---

## Frontend scope

| Option | Description | Selected |
|--------|-------------|----------|
| Stay scale-to-0 | Leave frontend at min=0, no estimate | |
| Also pin frontend warm | Set frontend min=1 too | |
| Estimate but don't apply | Include frontend warm cost in doc, leave config at min=0 | ✓ |

**User's choice:** Estimate but don't apply
**Notes:** RUN-02 scopes the change to backend only; nginx static cold starts are sub-second so warming adds little value, but document the option.

---

## Claude's Discretion

- Exact structure/headings of `docs/CLOUD-RUN-COST.md` (required contents specified in CONTEXT.md).
- Source of cost figures (GCP pricing pages vs pricing calculator) — must cite source + date.

## Deferred Ideas

- Pin frontend warm (min-instances=1) — estimated but not applied; revisit if first-page-load latency complaints arise.
- GCP docs restructure / docs/CLOUD-RUN-SETUP.md — Phase 46.
