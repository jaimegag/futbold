---
phase: 95-failsafe-corpus-paydown
verified: 2026-09-14T00:00:00Z
status: passed
score: 17/17 deliverables verified
covered_files:
  - ".planning/REQUIREMENTS.md"
  - ".planning/phases/95-failsafe-corpus-paydown/95-01-PLAN.md"
  - ".planning/phases/95-failsafe-corpus-paydown/95-01-SUMMARY.md"
  - ".planning/phases/95-failsafe-corpus-paydown/95-02-PLAN.md"
  - ".planning/phases/95-failsafe-corpus-paydown/95-02-SUMMARY.md"
  - ".planning/phases/95-failsafe-corpus-paydown/95-03-PLAN.md"
  - ".planning/phases/95-failsafe-corpus-paydown/95-03-SUMMARY.md"
  - ".planning/phases/95-failsafe-corpus-paydown/95-CONTEXT.md"
  - ".planning/phases/95-failsafe-corpus-paydown/95-PATTERNS.md"
  - ".planning/phases/95-failsafe-corpus-paydown/95-UAT.md"
  - "CLAUDE.md"
  - "scripts/__tests__/README.md"
  - "scripts/__tests__/doc-links.test.sh"
  - "scripts/__tests__/failsafe-binding.test.sh"
covered_digest: "v1:sha256:397686c49c0fd3ffe917739738f56208e8dd614e57a25017ca189ac8e78737e9"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 95 Verification — Failsafe Corpus Paydown

**Verdict: PASSED.** TEST-20 is satisfied — the corpus machinery is materially smaller and
every verdict the guard reaches is provably unchanged.

## Phase goal (goal-backward)

> Shrink `failsafe-binding.test.sh`'s corpus machinery without weakening any verdict it reaches.

The goal has two halves and they pull against each other: *smaller* is trivially achievable by
deleting rules, so the paydown is only meaningful if the verdict surface is provably untouched.
Both halves were verified independently, and the second was verified by diff rather than by
assertion.

## Half 1 — the machinery is smaller

- File total **2136 → 2051 lines** (−85), re-derived with `wc -l` at HEAD against the pre-phase
  blob `83974f3~1`. Matches the figures CLAUDE.md records, which were themselves re-derived
  rather than trusted.
- All **42 corpus ids** now run through one delimited-record table consumed by four generic ops
  (`after-line` / `before-line` / `replace-in-line` / `delete-line`) plus a single dispatcher
  `apply_corpus_mutation`, with ten genuinely structural ids routed to named branches.
- The two former appliers are **gone as code**. `apply_bypass_mutation` / `apply_healthy_mutation`
  still appear 4 times in the file, but all four are history-narrating comments (lines 1178,
  1243, 1244, 1761) — no live definition survives. This was checked, not assumed, precisely
  because a grep count alone would have read as a failed removal.

## Half 2 — no verdict was weakened (the load-bearing half)

The three verdict functions are **byte-identical to the pre-phase baseline**, proven by extracting
each function body from `83974f3~1` and from HEAD and diffing them:

| Function | Lines | SHA-1 of body | Result |
|---|---|---|---|
| `pom_binding_offenders` | 197 | `1c313f2503ab` | IDENTICAL |
| `workflow_gate_offenders` | 392 | `fdb2123b827f` | IDENTICAL |
| `ledger_offenders` | 37 | `4468c76f840f` | IDENTICAL |

This is D-07, and it is the single property that makes the refactor safe. Supporting evidence:

- **Suite green at exactly 31 assertions**, self-count matching the README pin (D-10).
- **Corpus non-vacuity intact**: 26 `BYPASS_CORPUS` ids (exact pin 26) each producing exactly
  their declared offender set, and 16 `HEALTHY_CORPUS` ids each producing zero offenders. The
  inert-mutation checks (fixture byte-identical to source) also pass, so no id degraded to a
  silent no-op — the specific failure mode a table-driven rewrite most risks.
- **D-12 before/after offender-and-fixture capture** across all 42 ids diffs clean.

## CI proof (D-13)

Discharged by a real run, not a local simulation:

- Run **34917989419**, `Cloud Run CI/CD`, conclusion **success**, headSha **`294102c`**.
- All four jobs green: `test-scripts`, `test-backend`, `test-frontend`, `deploy`.
- The "Run Failsafe-binding tests" step logged `Results: 31 passed, 0 failed` /
  `=== FAILSAFE-BINDING PASSED ===`.

**The evidence still applies at HEAD.** `scripts/`, `.github/` and `backend/pom.xml` are
byte-identical between `294102c` and HEAD; every commit since touches only `.planning/` docs.
This was confirmed rather than assumed, because CI evidence pinned to a stale SHA is exactly
the kind of claim that quietly stops being true.

## Calibration compliance

Per CLAUDE.md's calibration rules, this phase was a **paydown, not a hardening round**. No new
`BYPASS_CORPUS` id was added, no new guard was built, and no checker-for-the-checker was
introduced. The paydown direction was the corpus machinery only; the verdict functions were
explicitly out of scope and are byte-identical. `failsafe-binding.test.sh` remains the one suite
this rule named, now at 2051 lines against the 596 lines it guards.

## Warnings (non-blocking)

- **Commit-claim reconciliation (#3968) could not run**: all three SUMMARYs are pre-#3968 legacy
  with no `commits:` / `plan_head_before:` frontmatter. Per the workflow this is a WARNING
  reported with measured git state, not a mismatch. Measured: 10 commits carry phase-95 work
  (`0c733e2`…`75d55b7`), all present, working tree clean.

## Residuals (named, carried — not Phase 95)

- **WR-02** (`94-REVIEW.md`): `/matches` accessible-name assertions use `\s*`, still live at
  `MatchesPage.test.tsx:822` and `:834`. Coverage-durability gap, not a live defect.
- Parallel `npm run test` intermittently reports ~4 spurious file failures on this box.
