---
phase: 83-gsd-core-tooling-defects
captured: 2026-08-18
gsd_core_version: 1.9.1
purpose: Before-state reproduction evidence, captured BEFORE upgrading to 1.10.0 so Phase 83 success criterion 2 (before-fix repro, then after-fix repro) remains satisfiable. An upgrade destroys the before state irreversibly.
---

# Phase 83 — Pre-Upgrade Reproduction Evidence (gsd-core 1.9.1)

Captured against the installed `~/.claude/gsd-core` at `VERSION: 1.9.1`, latest published
`@opengsd/gsd-core` is `1.10.0`. Source of the three defects:
`.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`.

**Headline: only 1 of the 3 defects still reproduces on 1.9.1, before any upgrade.**

| # | Defect | Status on installed 1.9.1 |
|---|--------|---------------------------|
| 1 | `audit-open` under-counts past 5 | **REPRODUCES** |
| 2 | `progress` reports wrong `milestone_name` | **Does not reproduce** — not testable in this state (see below) |
| 3 | `init.phase-op` cannot resolve archived phases | **Does not reproduce** — appears already fixed |

---

## Defect 1 — `audit-open` under-counts past 5 — REPRODUCES

```
$ ls .planning/todos/pending/*.md | wc -l
9                                    # ground truth on disk

$ gsd_run query list-todos
count: 9                             # known-correct path agrees with disk

$ gsd_run query audit-open --json
counts: {"debug_sessions":0,"quick_tasks":0,"threads":0,"todos":5,"seeds":0,
         "uat_gaps":2,"verification_gaps":0,"context_questions":0,"total":7}
items.todos length: 6
has _remainder_count sentinel: True
```

`counts.todos` reports **5** against **9** real files; the overflow is hidden in a
`_remainder_count` sentinel inside the items array. `counts.total` is correspondingly wrong
(**7**, should be **11**). Matches the todo's description exactly, including that `list-todos` on
the same directory is correct — so the bug is in `audit-open`'s aggregation, not todo discovery.

**Still blocking.** `complete-milestone.md`'s `pre_close_artifact_audit` reads exactly these counts,
and v4.2's close is the next milestone event after Phase 83.

---

## Defect 2 — `progress` reports wrong `milestone_name` — DOES NOT REPRODUCE (and cannot, in this state)

```
$ grep -E "^milestone(_name)?:" .planning/STATE.md
milestone: v4.2
milestone_name: Debt Paydown, Ops Hardening & UX Fixes

$ gsd_run query progress
milestone_version: 'v4.2'
milestone_name: 'Debt Paydown, Ops Hardening & UX Fixes'      # CORRECT
```

This **answers the open question the todo itself posed**: *"Verify after the next
/gsd-new-milestone: if `milestone_name` is correct with an active milestone, this is cosmetic and
scoped to the between-milestones window."* It is correct with an active milestone, so the defect is
**cosmetic and confined to the window between milestones**, where `ROADMAP.md` carries
`**No active milestone.**` and the scraper extracts the bare word `milestone`.

**Consequence for planning:** no before-state repro is capturable right now — reproducing it
requires being between milestones, which is precisely the v4.2-close window that Phase 83 precedes.
Do NOT plan a local patch against an unreproducible defect. The honest triage routes are (a) file
upstream with the 2026-08-03 evidence already in the todo, or (b) re-test in the between-milestones
window after v4.2 closes.

---

## Defect 3 — `init.phase-op` cannot resolve archived phases — DOES NOT REPRODUCE

The todo (2026-08-03) recorded `phase_dir: null`, `has_plans: false`, `plan_count: 0` for the
archived phase 76. On the installed 1.9.1 today:

```
$ gsd_run query init.phase-op 76
phase_found: True
phase_dir: '.../.planning/milestones/v4.1-phases/76-match-events-timeline'   # RESOLVES
expected_phase_dir: None
has_plans: True
plan_count: 4
has_verification: True
```

Verified against four archived phases spanning four milestones, to rule out a fluke:

| Phase | Resolved directory | plan_count |
|-------|--------------------|------------|
| 76 | `milestones/v4.1-phases/76-match-events-timeline` | 4 |
| 70 | `milestones/v4.0-phases/70-position-model` | 5 |
| 63 | `milestones/v3.5-phases/63-league-standings-first-reorder` | 1 |
| 04 | `milestones/v1.0-phases/04-csv-import-pipeline` | 3 |

All four resolve to the archived path with correct plan counts. The retroactive auditors the todo
flagged as the exposed class (`validate-phase`, `secure-phase`, `verify-phase`, `ui-review`,
`code-review`, `extract-learnings`, …) are therefore **not** currently affected.

**Unexplained:** the installed `VERSION` still reads `1.9.1`, the same version the todo tested. The
discrepancy is not resolved by this capture — either the 2026-08-03 observation had a condition not
recorded in the todo, or the install was changed in place since. Phase 83 triage should note this
rather than assume the todo was wrong.

---

## Bearing on Phase 83

Phase 83 was scoped as three defects needing triage-then-patch. Before any upgrade, the real
inventory is **one reproducing defect** (`audit-open`), one **cosmetic and currently
unreproducible** (`milestone_name`), and one **apparently already fixed** (archived-phase
resolution). Plan against this inventory — re-run these three checks after the 1.10.0 upgrade and
diff against this file.

---

# Post-Upgrade Re-Check (gsd-core 1.10.0, 2026-08-18)

Upgraded `1.9.1 → 1.10.0` via `npx -y --package=@opengsd/gsd-core@latest -- gsd-core --claude --global`
(GLOBAL scope, claude runtime, `detect-custom-files` reported `custom_count: 0` beforehand — no
user files inside GSD-managed dirs were at risk). A copy of the 1.9.1 tree was taken first so the
upgrade is reversible and diffable.

**Changelog triage (satisfies Phase 83 criterion 1 for the upgrade route):** 1.10.0 ships 48 items
across Added/Changed/Fixed. Searched for all three defects — **zero hits** for `audit-open`,
`_remainder_count`, `milestone_name`, and `init.phase-op`. The upgrade was therefore not expected
to fix any of them, and did not.

| # | Defect | 1.9.1 | 1.10.0 |
|---|--------|-------|--------|
| 1 | `audit-open` under-counts past 5 | REPRODUCES (9 on disk → `counts.todos: 5`, `total: 7`) | **REPRODUCES, identical** (9 on disk → `counts.todos: 5`, `total: 7`, sentinel present) |
| 2 | `progress` wrong `milestone_name` | Does not reproduce (active milestone) | Does not reproduce (active milestone) |
| 3 | `init.phase-op` vs archived phases | Does not reproduce (76/70/63/04 all resolve) | **Does not reproduce** (76/70/04 all resolve with correct plan counts) |

Sanity check post-upgrade: `init.plan-phase 83` returns `found=True`, `reqs='TOOL-02, TOOL-01'`,
`granularity='coarse'` — core verbs intact.

## What this means for Phase 83's plan

- **Defect 1 is the only live work.** Upgrade did not fix it and the changelog shows no upstream
  work on it. Per criterion 3, the honest routes are (a) file upstream, or (b) local patch — and
  because it gates `complete-milestone`'s `pre_close_artifact_audit`, and v4.2's close is the very
  next milestone event, (b) is likely required regardless of (a). The before-state repro above is
  the criterion-2 evidence; the after-fix repro is still to be captured.
- **Defect 2 cannot be reproduced in this state** and should not be patched blind. Either file it
  with the 2026-08-03 evidence or re-test during the v4.2-close window.
- **Defect 3 should be closed as not-reproducible** on both 1.9.1 and 1.10.0, with the caveat that
  the 2026-08-03 observation is unexplained. Do not write a patch for it.

## Side effects of the upgrade worth knowing

- **New `PreToolUse` hook `gsd-write-guard.js`** (plus `gsd-agent-isolation-guard.js`) is now
  installed in `~/.claude/hooks/`. It hard-blocks a whole-file `Write` that would collapse
  `ROADMAP.md`, `.planning/milestones/*-ROADMAP.md`, or `STATE.md` below 40% of its current line
  count. Legitimate milestone resets bypass it via the single-use sentinel
  `.planning/.gsd-allow-shrink`. Relevant to `/gsd-complete-milestone` for v4.2.
- **The installer removed `~/.claude/package.json`** as a superseded marker (#2544).
- **CLAUDE.md line citations drifted and were corrected** — `verify-work.md` 667→613,
  `transition.md` 169→165. The phase-completion prose-delegation bug documented in CLAUDE.md
  **survived 1.10.0 verbatim**, now across two consecutive upgrades.
