# Phase 140: Verification Records & Postgres 18 Assessment - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-19
**Phase:** 140-verification-records-postgres-18-assessment
**Areas discussed:** Superseded verdicts, Re-verify route, PG18 evidence depth, Go/no-go bar

---

## Superseded verdicts

| Option | Description | Selected |
|--------|-------------|----------|
| Passed, cite superseder | Deliberate later change counts as met-as-evolved, cite the phase and commit | ✓ |
| Score against original wording | Any deliberate later change reads as a gap (`gaps_found`) | |

| Option | Description | Selected |
|--------|-------------|----------|
| Fix in Phase 140 | Rule 2(b): fix plan with its regression test, then regenerate the report | ✓ |
| Record and stop | Leave `gaps_found` and file a todo | |

## Re-verify route

| Option | Description | Selected |
|--------|-------------|----------|
| Prove route, then run | Throwaway-worktree probe of execute-phase side effects; fall back to running gsd-verifier from a plan | ✓ |
| /gsd-execute-phase N, as-is | Run it four times, repair any side effects afterwards | |
| Verifier from a plan only | Skip execute-phase entirely | |

| Option | Description | Selected |
|--------|-------------|----------|
| Phase 100: full re-verify | Uniform with the others, matches criterion 1, moves it to v4 digests | ✓ |
| Phase 100: re-fingerprint only | Drop planning docs and recompute, with a covered_files_note | |

| Option | Description | Selected |
|--------|-------------|----------|
| Other stale reports: out of scope, noted | Only the four; residual recorded in the SUMMARY | |
| Also re-verify 136 | Add the most recent stale report; widens VER-01 by one phase | ✓ |

**Notes:** The user was told that 136 covers CLAUDE.md, so later CLAUDE.md edits will re-stale it,
and proceeded anyway.

## PG18 evidence depth

| Option | Description | Selected |
|--------|-------------|----------|
| Desk + read-only gcloud | Docs plus read-only version/tier checks; a postgres:18 trial only if leaning go | ✓ |
| Also a throwaway PG18 trial | Flyway, ITs and the round-trip against an ephemeral postgres:18 | |
| Desk research only | No gcloud, no containers | |

## Go/no-go bar

| Option | Description | Selected |
|--------|-------------|----------|
| No-go unless a concrete gain | Go only for a needed feature, a cost/perf win, or a 16 deprecation or extended-support charge | ✓ |
| Go if it's cheap | Go if offered on the current tier and it fits one small phase | |

| Option | Description | Selected |
|--------|-------------|----------|
| Revisit trigger + todo | No-go: a dated or event revisit trigger carried in a todo. Go: a seed with the checklist | ✓ |
| Verdict only | Close the todo, carry nothing | |

## Claude's Discretion

- How the re-verifications are batched into plans.
- The assessment's section layout beyond `## Go/no-go`.
- Whether the revisit-trigger todo is rewritten in place or created new.

## Deferred Ideas

- Sweeping the other ~37 archived reports that are stale only because of the gsd-core archive-move
  defect: recorded as a named residual, no sweep.
- Executing the Postgres 18 upgrade: only on go, in a later milestone.
