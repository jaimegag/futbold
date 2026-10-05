# Phase 115: Frontend Test Type-Checking & CI Proof - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-04
**Phase:** 115-frontend-test-type-checking-ci-proof
**Areas discussed:** Test type environment, Fixture repair style, Mock cast fix, Scope edges

Pre-discussion re-probe (scratch tsconfig, not committed): with `node` types, 17 errors in 7 files
(vs 27 in 8 at the 2026-10-02 probe without them).

---

## Test type environment

| Option | Description | Selected |
|--------|-------------|----------|
| Extend app + node types | extends tsconfig.app.json, tests only, vite/client + vitest/globals + node (+ jest-dom); 17 errors, no fs/global edits | ✓ |
| Extend app, DOM-only types | no node types; `global`→`globalThis`, relocate fs-reading test | |
| Standalone config | copy compilerOptions; can drift from app config | |

**User's choice:** Extend app + node types

---

## Fixture repair style

| Option | Description | Selected |
|--------|-------------|----------|
| Reuse per-file factories | route through existing local make*(), else inline; no shared module | ✓ |
| New shared fixtures module | src/test/fixtures.ts, migrate the 7 files | |
| Inline only | add missing fields at each literal | |

**User's choice:** Reuse per-file factories

---

## Mock cast fix

| Option | Description | Selected |
|--------|-------------|----------|
| as unknown as | 4 one-token edits; honest about partial mocks | ✓ |
| vi.mocked / typed partials | restructure mock setup in 2 files | |
| You decide | planner picks per site | |

**User's choice:** as unknown as

---

## Scope edges

| Option | Description | Selected |
|--------|-------------|----------|
| Add vitest.config.ts to tsconfig.node.json | one-line include; drop to deferred if non-trivial | ✓ |
| Defer it | keep strictly to *.test.ts(x) | |

**User's choice:** Add it. **Notes:** probed after the answer; `vitest.config.ts` type-checks clean
under the node config (exit 0).

---

## Claude's Discretion

- Exact include globs / `.d.ts` inclusion, jest-dom types entry, plan split.

## Deferred Ideas

None.
