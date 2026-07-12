# Phase 65: Always-Warm Cost Measurement - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-08
**Phase:** 65-always-warm-cost-measurement
**Areas discussed:** Measurement scope, What the number drives, Revert handling, Flags actually set

---

## Measurement scope

| Option | Description | Selected |
|--------|-------------|----------|
| Both — backend §7 + frontend §6 | Fill backend Scenario D §7 row AND add a measured frontend figure to §6 Scenario C (alongside its estimate) | ✓ |
| Backend §7 only | Fill only the backend Scenario D row; leave frontend as estimate | |

**User's choice:** Both — backend §7 + frontend §6
**Notes:** Both services were warmed, so both measured figures will be in the bill; capture the full picture.

---

## What the number drives

| Option | Description | Selected |
|--------|-------------|----------|
| Record-only (keep min-instances=0) | Document real cost + reconcile §8 revisit note; keep-scale-to-zero decision stands; docs-only, no deploy-file changes | ✓ |
| Decision-input (keep warm if cheap) | If measured ≤ ~$10/mo bar, reconsider keeping warm and apply the flag change to deploy files | |

**User's choice:** Record-only (keep min-instances=0)
**Notes:** The measurement documents the real Scenario D cost for reference; the §8 decision is not reversed. No deploy-file edits.

---

## Revert handling

| Option | Description | Selected |
|--------|-------------|----------|
| Record revert date in the doc | User reverts both to min-instances=0; phase records experiment start/end + revert date so the doc reflects warm mode was turned back off | ✓ |
| Out of scope — just fill the number | Reverting untracked; phase only fills the figure | |

**User's choice:** Record revert date in the doc
**Notes:** Keeps the doc honest — records that the app returned to scale-to-zero after capture.

---

## Flags actually set

| Option | Description | Selected |
|--------|-------------|----------|
| --min-instances=1 only (Scenario D) | Default --cpu-throttling retained → warm + throttled, request-based; matches §7 | ✓ |
| Also --no-cpu-throttling (Scenario B) | Instance-based billing → measures Scenario B | |

**User's choice:** --min-instances=1 only (Scenario D)
**Notes:** Confirms the measurement represents Scenario D for the backend; frontend ran the same warm config.

---

## Claude's Discretion

- Exact table/wording layout in the doc; whether the frontend measured value is a new §6 row or an inline note; phrasing of the §8 reconciliation and the botched-measurement explanation.

## Deferred Ideas

- Permanently applying min-instances=1 / editing deploy files — out of scope (record-only).
- CI min-instances enforcement fix — skipped this milestone; tracked in Future Requirements (its skip is what botched prior measurements, explained per D-07).

## Structural note

- Execution is date-gated (~2026-07-10–11) and human-input-dependent: the measured $ figures + dates are user-supplied from GCP billing; the doc edit is deterministic once provided (D-05). Plan should be non-autonomous / checkpoint-gated.
