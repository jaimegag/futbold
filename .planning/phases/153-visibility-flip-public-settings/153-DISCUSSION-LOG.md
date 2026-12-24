# Phase 153: Visibility Flip & Public Settings - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md. This log keeps the alternatives that were considered.

**Date:** 2026-12-24
**Phase:** 153-visibility-flip-public-settings
**Areas discussed:** Pre-flip gate, Moving the todo, Settings beyond the list, Description & topics

---

## Pre-flip gate

| Option | Description | Selected |
|--------|-------------|----------|
| Re-run full | 42-row SEED-001 measurement at the flip HEAD, counts only | ✓ |
| Expressions on diff only | Expressions lists over files changed since b4e75499 | |
| Skip | Trust Phase 150 plus 152's D-18 check | |

| Option | Description | Selected |
|--------|-------------|----------|
| Delete all before flip | D-10 rule: count before and after, approval at step | ✓ |
| Keep them | Post-masking runs as visible CI history | |
| Delete only the failure | Keep the green runs | |

**Follow-up from the user:** "Does this mean that after this phase every run will leave the
GCP_REGION/service-name variables printed?" Answer: yes. Four `GCP_*` repo variables still print. None
is on the scrub list (0 hits, counts-only), and the identifying project ID and number are secrets.

| Option | Description | Selected |
|--------|-------------|----------|
| Keep as variables | Not identifying on their own; record the reasoning | ✓ |
| Move to secrets too | Workflow edit, docs and a proof dispatch | |

| Option | Description | Selected |
|--------|-------------|----------|
| No, 150's record stands | Purged objects don't return | ✓ |
| Re-run it | Sweep 3,600 ids again at flip time | |

| Option | Description | Selected |
|--------|-------------|----------|
| One-screen checklist | HEAD, gate results, run count, clean tree, pushed, exact command | ✓ |
| Just the command | Minimal approval | |

---

## Moving the todo

| Option | Description | Selected |
|--------|-------------|----------|
| Live docs + v7.0 phase dirs | Archived records narrate; SC5 reworded to "every live citation" | ✓ |
| Every tracked citation | Also rewrite ~50 archived files | |

| Option | Description | Selected |
|--------|-------------|----------|
| Byte-identical move, then repoint | Re-fingerprint 150 by the archive-move proof | ✓ |
| Edit + move, re-verify 150 | Full re-verify | |
| Drop it from covered_files | Stretches the shared-doc rule | |

| Option | Description | Selected |
|--------|-------------|----------|
| Leave body, no edit | A completed todo is history | ✓ |
| Add resolved: frontmatter + status line | Changes bytes, so 150 is re-verified | |

| Option | Description | Selected |
|--------|-------------|----------|
| State the outcome | Keep the v6.2 facts and add the purge, sweep and flip date | ✓ |
| Trim to a pointer | One line | |

---

## Settings beyond the list

| Option | Description | Selected |
|--------|-------------|----------|
| Projects: turn off | Unused, empty tab | ✓ |
| Projects: leave on | | |

| Option | Description | Selected |
|--------|-------------|----------|
| Actions: leave 'all' | Dispatch-only; restricting guards nothing realistic | ✓ |
| GitHub-owned + allow-list | actions/* and google-github-actions/* | |

| Option | Description | Selected |
|--------|-------------|----------|
| Ruleset bypass: no one | Blocks the owner's accidental force-push too | ✓ |
| Repository admin bypass | | |

---

## Description & topics

| Option | Description | Selected |
|--------|-------------|----------|
| Short, README-aligned | "Self-hosted web app for managing one soccer team: …" | ✓ |
| Minimal | "Self-hosted soccer team manager: roster, matches and stats." | |
| Stack-forward | Names the stack | |

**Notes:** The selected option showed two drafts, and the first contained a slip ("youth-agnostic").
The second draft is the one locked in D-16.

Topics: all four groups selected (Domain, Stack, Hosting, Tooling), 15 topics.

## Claude's Discretion

- How the work splits into plans, the `gh api` payloads and read-backs, how the OPS-33 block is shown,
  and which PROJECT.md lines get the purge correction.

## Deferred Ideas

None.
