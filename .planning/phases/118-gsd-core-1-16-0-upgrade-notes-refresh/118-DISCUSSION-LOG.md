# Phase 118: gsd-core 1.16.0 Upgrade & Notes Refresh - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-07
**Phase:** 118-gsd-core-1-16-0-upgrade-notes-refresh
**Areas discussed:** Who runs the upgrade, confirm_transition result, Sweep breadth, Memory-note edits

Carried forward without re-asking: Phase 107 D-02 to D-11 (throwaway-worktree probes, source-read
evidence, content anchors, delete-fixed-defect narratives, clean-worktree doc-link gate, git mv todo
closure).

---

## Todo folding

| Option | Description | Selected |
|--------|-------------|----------|
| 1.16.0 upgrade todo | Phase's own subject; seeds the changelog list | ✓ |
| Defect-2 monitor todo | TOOL-04 re-probe; close or re-stamp | ✓ |

## Who runs the upgrade

| Option | Description | Selected |
|--------|-------------|----------|
| Me, at a checkpoint | Human-action checkpoint, operator pastes installer output | ✓ |
| Executor, non-interactive | Headless `npx … --global` | |
| Claude inline, this session | Orchestrator runs it with the operator watching | |

| Option | Description | Selected |
|--------|-------------|----------|
| Pin 1.16.0 exactly | Matches requirement text | |
| Latest at execution time | Sweep covers 1.15.0 → installed; amend requirement text | ✓ |

| Option | Description | Selected |
|--------|-------------|----------|
| Reinstall 1.15.0, stop phase | Record failure, leave docs untouched | ✓ |
| Debug forward on 1.16.0 | Work around and document | |
| You decide | | |

## confirm_transition result

| Option | Description | Selected |
|--------|-------------|----------|
| Adopt + shrink | Set flag in config.json, shrink the wall section | ✓ |
| Record only | Note result, leave config/section | |
| Adopt, keep section | Flip config, keep section until proven | |

| Option | Description | Selected |
|--------|-------------|----------|
| Source read + CLI | Workflow read + CLI path in throwaway worktree | ✓ |
| Live on Phase 118's own UAT | End-to-end, but result lands after docs are written | |
| Both | Source read, then confirm on own verify-work | |

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, fine | Losing the transition prompt is acceptable | ✓ |
| No, keep the prompt | Never adopt | |

## Sweep breadth

| Option | Description | Selected |
|--------|-------------|----------|
| Full changelog vs grep | Every release note, cross-checked with a grep of CLAUDE.md + memory | ✓ |
| Todo's 8 bullets only | Tight; others become new todos | |

| Option | Description | Selected |
|--------|-------------|----------|
| Restamp only if probed | Untouched claims keep 1.15.0 stamps | ✓ |
| Re-probe everything | Full CLAUDE.md gsd audit | |

| Option | Description | Selected |
|--------|-------------|----------|
| Grep repo + docs | Find gate-verb calls assuming exit 0 | ✓ |
| Skip | Just note it | |

## Memory-note edits

| Option | Description | Selected |
|--------|-------------|----------|
| SUMMARY change table | Filename / verdict / one-line before→after | ✓ |
| Full before/after quotes | Most auditable, noisy | |
| Just edit them | No record | |

| Option | Description | Selected |
|--------|-------------|----------|
| CLAUDE.md owns, memory points | Memory shrinks to hook + pointer, or retired | ✓ |
| Keep both in sync | Same facts in both | |

## Claude's Discretion

- Plan count/split, anchor wording, fixture vs real-state probes.

## Deferred Ideas

- Stale `MEMORY.md` "Current State" block (v4.3-era) — outside changelog-driven scope.
