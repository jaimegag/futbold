---
created: 2026-11-13T00:00:00.000Z
title: Review the untracked local/ scratch directories after the v6.2 close
area: planning
resolves_phase: null  # run after /gsd-complete-milestone for v6.2
audit_acknowledged:
  milestone: v6.2
  at: 2026-11-15
---

## Why

Phases 129-136 left phase-numbered scratch under `local/` (gitignored, never tracked). Several
items are still read by Phase 136 and by standing rules, so nothing is removed before the
milestone closes (operator decision, 2026-11-13).

## Keep while in use

- `local/134-value-gate.sh` and its lists: the pre-commit value gate; CLAUDE.md's re-fingerprint
  carve-out also calls `local/134-apply.py`.
- `local/136-commit-map`, `local/136-probe.py`: the full old-SHA sweep, a precondition in
  `2026-11-05-make-repo-public-with-license.md`.
- `local/136/`: the phase record, including the Support request, until GitHub Support replies.

## Candidates to remove after the close

- `local/130/`-`local/133/`, `local/134/`, `local/135/`: per-phase evidence; the tracked
  MEASUREMENT and SUMMARY files are the record.
- `local/95-offender-capture/`, `local/__pycache__/`.
- `local/129-pre-phase/`, `local/134-pre-phase/`: operator snapshots, operator's call.

## Note

The gate's lists hold the real values by construction, so they are the last local copy of the
scrubbed data. Retiring the gate means deleting them too.

## Outcome (2026-11-15)

Done after the v6.2 close, at the operator's call. Deleted: `local/130/`-`local/135/`,
`local/95-offender-capture/`, `local/__pycache__/`, both pre-phase snapshots, and stray scratch
(`local/129-value-gate.sh`, `kk.txt`, the two dev-server logs). Kept: everything under "Keep while
in use", the measurement inputs CLAUDE.md's re-run command names, and the spent Phase 134/135
generators and lists (operator chose to keep them). `local/135-checks.py` and `local/135-repoint.py`
now point at a deleted `local/135/`; both are single-use rewrite tools with nothing left to run.
The real-data exports and SubTime CSVs were out of scope (Phase 136 D-09).
