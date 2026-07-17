# Phase 69: UAT Debt Closure - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-15
**Phase:** 69-uat-debt-closure
**Areas discussed:** Closure record location, Evidence handling, Test 5 rigor

---

## Closure Record Location

| Option | Description | Selected |
|--------|-------------|----------|
| New Phase 69 closure doc | Authoritative closure/verification note in the phase dir; leaves archived milestone artifact untouched | ✓ |
| Update archived 58-UAT.md | Flip Test 3/Test 5 blocked→closed in the archived Phase 58 UAT file, add Gaps entries | ✓ |
| STATE + REQUIREMENTS only | Mark DEBT-01 done + clear STATE Deferred Items, evidence inline, no separate doc | ✓ |

**User's choice:** All three (multi-select) — record the closure across every surface where the debt is tracked.
**Notes:** Belt-and-suspenders close: Phase 69 doc is authoritative; the archived 58-UAT.md and STATE/REQUIREMENTS are updated to point at it so no surface still reads the items as open/blocked. (→ D-01, D-02, D-03)

---

## Evidence Handling

| Option | Description | Selected |
|--------|-------------|----------|
| Re-run suite + record green | Run `npm run lint && test && build`, record the fresh green result (incl. the null-date test passing) | ✓ |
| Cite tests by name only | Reference the tests/guards by name/line without re-running | |

**User's choice:** Re-run suite + record green.
**Notes:** Matches the CLAUDE.md frontend test-gate culture; closure rests on a fresh run, not a claim. (→ D-04)

---

## Test 5 Rigor

| Option | Description | Selected |
|--------|-------------|----------|
| Accept type-check/build (roadmap default) | Close Test 5 on the compile-time `? … : '—'` guards + build; no code change; document the weaker evidence honestly | ✓ |
| Add a minimal render test | Add a detail-page render test asserting '—' for null date; stronger but touches frontend/ code | |

**User's choice:** Accept type-check/build (roadmap default).
**Notes:** Stays within the roadmap's "no frontend/ code" boundary. Closure must document that Test 5's evidence (forward-defense guards + build) is weaker than Test 3's direct unit test. (→ D-05, D-06)

---

## Claude's Discretion

- Exact filename/format of the Phase 69 closure doc (dedicated note vs. folded into VERIFICATION.md).
- Exact wording of the `58-UAT.md` closed-state marker (as long as it no longer reads `blocked`).

## Deferred Ideas

- A runtime render test for Test 5's `—` guard — declined this phase (would touch `frontend/`, beyond the roadmap boundary); possible future hardening task.
- Global `/matches` view rework and parameterized CI `min-instances` mechanism — remain deferred, out of this milestone.
