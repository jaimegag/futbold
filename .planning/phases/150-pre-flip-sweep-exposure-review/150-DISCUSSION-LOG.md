# Phase 150: Pre-Flip Sweep & Exposure Review - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-17 to 2026-12-18
**Phase:** 150-pre-flip-sweep-exposure-review
**Areas discussed:** Sweep tool repair, History vs HEAD, Actions run logs, Review shape & categories

---

## Sweep tool repair

| Option | Description | Selected |
|--------|-------------|----------|
| New script | `local/150-sweep.py`, `probe()`, the controls and the tally copied verbatim, input only the sha256-checked commit-map; the 136 tool is not edited | ✓ |
| Patch 136-probe.py | Change `--all` so it skips the backup code; the cited tool would then differ from what ran | |

| Option | Description | Selected |
|--------|-------------|----------|
| One total | One `SWEEP:` line; the split is dropped and the record says why | ✓ |
| Approximate split | A partial on-remote set from remote-before tips | |

| Option | Description | Selected |
|--------|-------------|----------|
| Re-probe errored ids | Clean only at ok200=0 and errors=0; a second pass with the controls re-run; both passes recorded | ✓ |
| Full re-run | Any error means rerunning all 3,600 ids | |

| Option | Description | Selected |
|--------|-------------|----------|
| local/150/ | sweep-raw.tsv and sweep-summary.txt; local/136 untouched | ✓ |
| You decide | Any untracked path that leaves local/136 alone | |

**Notes:** `local/136-probe.py --all` can't start: it reads `local/135/backup-path.txt` and the bare backup, both deleted in Phase 136.

---

## History vs HEAD

| Option | Description | Selected |
|--------|-------------|----------|
| HEAD-only, accept history | Dispositions apply to HEAD; the record says history keeps the content | ✓ |
| Rewrite for any fix | A history rewrite for every fix or untrack | |

| Option | Description | Selected |
|--------|-------------|----------|
| Minors' data or a credential | These escalate to the rewrite question; everything else is fixed at HEAD only | ✓ |
| Never | HEAD-only always | |
| Any 'fix' disposition | Decided per hit | |

| Option | Description | Selected |
|--------|-------------|----------|
| HEAD + the v6.2 measurement | The review reads HEAD; history is covered by the 42-row measurement | ✓ |
| Also scan history | The new categories run over every reachable blob | |

---

## Actions run logs

| Option | Description | Selected |
|--------|-------------|----------|
| Delete all before the flip | `gh run delete` for every run, counted before and after, with approval | ✓ |
| Read, then decide | Hand read, then delete only the runs with a hit | |
| Keep them | Accept that the logs become public | |

| Option | Description | Selected |
|--------|-------------|----------|
| Move them to secrets | Four `VITE_*` variables become secrets; one dispatched run proves it | ✓ |
| Defer to Phase 153 | Handle it next to the other settings | |
| Accept | Keep them as variables | |

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, recount by gh | Issues, PRs, releases and run counts | ✓ |
| Runs only | | |

---

## Review shape & categories

| Option | Description | Selected |
|--------|-------------|----------|
| Per category + exceptions | One disposition per category, with named exceptions | ✓ |
| Per hit | Each hit decided individually | |

Categories (multi-select): Operator machine setup ✓, Opponent clubs & schedule ✓, Contact & identity ✓, Security detail ✓

| Option | Description | Selected |
|--------|-------------|----------|
| Keep tracked, fix by category | `.planning/` stays tracked | ✓ |
| Untrack milestones/ wholesale | | |
| Decide after the scan | | |

| Option | Description | Selected |
|--------|-------------|----------|
| Same category review | CLAUDE.md is reviewed like the rest | ✓ |
| Trim to public-facing | Operator-only sections move out | |

---

## Claude's Discretion

- How the work splits into plans and orders after the sweep, including D-11's proof run relative to the D-10 run deletion.
- Which pushed head the 200 control uses.
- The D-14 scan mechanics, and the names of the tracked record files.

## Deferred Ideas

None.
