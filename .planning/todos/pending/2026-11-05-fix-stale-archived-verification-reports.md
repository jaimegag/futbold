---
created: 2026-11-07T22:12:52.000Z
title: Re-verify the stale archived VERIFICATION reports of phases 97, 100, 112 and 124
area: planning
resolves_phase: null  # operator call 2026-11-05 (D-19): a later phase, after Phase 135's SHA repoint
audit_acknowledged:
  milestone: v6.2
  at: 2026-11-15
---

## Ask

Re-verify these four archived VERIFICATION reports, each stale under `verification.status`:

- `.planning/milestones/v5.1-phases/97-csv-import-out-only-substitution/97-VERIFICATION.md`
- `.planning/milestones/v5.2-phases/100-filter-defaults-roster-ordering/100-VERIFICATION.md`
- `.planning/milestones/v5.7-phases/112-roster-avatar-link/112-VERIFICATION.md`
- `.planning/milestones/v6.0-phases/124-roster-rework/124-VERIFICATION.md`

Phase 134 left their `covered_digest:` lines byte-identical to the pre-scrub commit. It did not
re-verify or re-fingerprint them.

## What we know

Fingerprinted archived reports: 42; stale before the scrub: 42; eligible for the D-16 carve-out: 0.

Each of the four was stale before the scrub for non-scrub reasons (later edits to their covered
files, before Phase 134 began), so the D-16 carve-out in CLAUDE.md does not apply to
them: the scrub was not the only change to their covered files, and a digest may be refreshed
without re-verifying only when it was.

Added 2026-11-15 (gsd-core 1.21.0): the archive move alone turns a passed report stale. Phases
134-136 read `passed` in a worktree at the pre-archive commit `4b53df48` and `stale` after the
v6.2 archive commit, with every covered file byte-identical; `verification.status` then names
`CLAUDE.md` in `moved_files`, which is wrong. So every archived report reads stale whatever
happened to its sources, and this todo's four are the ones known to have real later edits.

## Shape of the work

The route is re-verify via `/gsd-execute-phase N` for each phase number (97, 100, 112, 124): its
`verify_phase_goal` step re-runs the verifier and regenerates the report and its digest
(CLAUDE.md § "Verification fingerprints"). Never hand-write a digest. Archived phase directories
resolve through `init.phase-op`, so the phase numbers are enough.

## Depends on

Phase 135 (the commit-map repoint changes covered files again, so re-verifying earlier would go
stale a second time).
