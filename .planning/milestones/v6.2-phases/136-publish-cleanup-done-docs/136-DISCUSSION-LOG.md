# Phase 136: Publish, Cleanup & Done Docs - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-10
**Phase:** 136-publish-cleanup-done-docs
**Areas discussed:** GitHub-side exposure, Push step shape, Cleanup reach, Done-docs shape

---

## Todos

| Option | Description | Selected |
|--------|-------------|----------|
| Source scrub todo | resolves_phase 136; DOC-34 closes it by hand | ✓ |
| Make-repo-public todo | later milestone; only a pointer update | |
| Stale verification todo | later phase | |
| gsd-core monitor todo | standing upstream monitor | |

## GitHub-side exposure

| Option | Description | Selected |
|--------|-------------|----------|
| Request, don't wait | file the purge, record it as pending, close on the written-down branch | ✓ |
| Request and wait | phase stays open until Support confirms | |
| Don't request | request only when going public | |

**Notes:** The operator asked whether a sampled probe would leave parts unpurged. The answer: the probe
only measures, and the purge is repo-wide. A sample is enough to show that GitHub still serves old
commits. A full sweep is the right confirmation after the purge.

| Option | Description | Selected |
|--------|-------------|----------|
| Sample now, full sweep later | about 100 SHAs now; every old SHA after the purge | ✓ |
| Full sweep both times | about 3,700 calls each time | |
| Sample both times | cheapest; the confirmation can't rule out a stray survivor | |

| Option | Description | Selected |
|--------|-------------|----------|
| In the make-public todo | purge confirmed plus a sweep reading 0 become preconditions | ✓ |
| Quick task on Support's reply | re-probe and update the DOC-34 record | |

## Push step shape

| Option | Description | Selected |
|--------|-------------|----------|
| One atomic push | a dry run as the approval screen, then `--force --atomic` of main plus all tags | ✓ |
| main first, then tags | two pushes, with a window where the tags still point at old history | |

| Option | Description | Selected |
|--------|-------------|----------|
| Claude dispatches, operator checks /roster | Claude watches the jobs; the operator logs in | ✓ |
| Claude does both | Claude-in-Chrome, with the operator typing the password | |

## Cleanup reach

| Option | Description | Selected |
|--------|-------------|----------|
| Nowhere else | no other machine, clone or backup | ✓ |
| Time Machine / disk backups | delete them or accept them as a residual | |
| Another machine's clone | delete it or re-clone | |

| Option | Description | Selected |
|--------|-------------|----------|
| Keep the commit-map in local/ | SHA pairs only; needed for the full sweep | ✓ |
| Keep it where it is | inside .git | |
| Delete it | no full sweep possible later | |

| Option | Description | Selected |
|--------|-------------|----------|
| Out of scope | the real data in local/ is working data, not git objects | ✓ |
| Delete the snapshots only | remove the 129/134 pre-phase snapshots | |

## Done-docs shape

| Option | Description | Selected |
|--------|-------------|----------|
| One new short section | a single CLAUDE.md record, about 10–15 lines | ✓ |
| Spread across existing sections | push exception and history facts in separate places | |

| Option | Description | Selected |
|--------|-------------|----------|
| Append an Outcome section | the original assessment stays as written | ✓ |
| Edit it in place | rewrite the met preconditions | |

## Claude's Discretion

- Probe script and sample seed; exact CLAUDE.md wording; the update to the push-policy memory; the
  short failure-mode register.

## Deferred Ideas

- The full post-purge sweep and going public: the make-public todo.
- The real data in `local/`: the operator's own housekeeping.
