# Phase 60: Centralize Frontend Query Keys - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-01
**Phase:** 60-centralize-frontend-query-keys
**Areas discussed:** Factory shape, Key hierarchy design, Regression guardrail, Fix latent desyncs

---

## Factory shape

| Option | Description | Selected |
|--------|-------------|----------|
| Hierarchical (TkDodo) | Nested object grouped by namespace: `queryKeys.matches.all`, `.detail(id)`, `.squad(id)`, etc. Standard TanStack convention; more structure written once. | ✓ |
| Flat function map | One flat object of key-returning functions: `queryKeys.players()`, `queryKeys.match(id)`. Simplest, closest to current constants. | |

**User's choice:** Hierarchical (TkDodo)
**Notes:** User initially unsure of the tradeoffs; Claude explained that the hierarchical shape mainly pays off if paired with prefix invalidation, but costs little and is more discoverable/conventional. User accepted Claude's recommendation.

---

## Key hierarchy design (invalidation behavior)

| Option | Description | Selected |
|--------|-------------|----------|
| Exact 1:1 (preserve today) | Keys map exactly to current usage; invalidations stay explicit per-key. Zero behavior change, lowest regression risk. | ✓ |
| Enable prefix invalidation | Shared prefixes let one invalidate refresh a group of related caches. Cleaner but changes invalidation behavior. | |

**User's choice:** Exact 1:1 (preserve today)
**Notes:** Claude recommended keeping keys exact so the phase stays a pure centralization (the real DX-01 win) and doesn't bundle a behavior change with its own regression surface. Prefix invalidation deferred to a possible future phase. User accepted.

---

## Regression guardrail

| Option | Description | Selected |
|--------|-------------|----------|
| ESLint rule | `no-restricted-syntax` in `eslint.config.js` flags array-literal query keys; CI lint gate blocks regressions. Strongest durable enforcement. | ✓ |
| Unit test | Test greps src for raw literals and fails. Works but lives outside the editor. | |
| Factory + review only | Ship factory, rely on review. Lowest effort — how the original drift happened. | |

**User's choice:** ESLint rule
**Notes:** Recommended option; the drift class this targets previously broke CI, so automated lint-gate enforcement is warranted.

---

## Fix latent desyncs

| Option | Description | Selected |
|--------|-------------|----------|
| Fix surfaced desyncs | Fix genuine key mismatches (invalidations that hit nothing) as part of the phase, scoped to real desyncs only. | ✓ |
| Strictly mechanical | Preserve every current key string exactly, including the broken `['stats']` one; fix later. | |

**User's choice:** Fix surfaced desyncs
**Notes:** Concrete known bug: `useImportMutations` invalidates `['stats', matchId]` but the stats query uses `['match-stats', matchId]` — a dead invalidation. Fixing it is the point of DX-01.

## Claude's Discretion

- Factory file location/name (recommended `frontend/src/lib/queryKeys.ts`).
- How compound/filtered keys and the existing exported constants are wired into the factory (re-point vs. replace), as long as the factory is the single source.

## Deferred Ideas

- Prefix-based partial invalidation — out of scope for Phase 60; enabled by the hierarchical shape, revisit as its own phase if manual multi-invalidation becomes painful.
