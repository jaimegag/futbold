# Phase 107: GSD Core Notes Refresh - Context

**Gathered:** 2026-09-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Docs-only. Re-probe every CLAUDE.md gsd-core claim still carrying a "not re-checked against the
installed 1.14.0" marker (the D-101-14 named residuals) against the **installed** tree
(`~/.claude/gsd-core/`, `runtime-identity` → `@opengsd/gsd-core` `1.14.0`). Then either state
plainly that each claim holds, or delete it. Afterwards no such marker remains anywhere in CLAUDE.md,
and the `2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0` todo moves to `completed/`
(DOC-18; ROADMAP § Phase 107 SC1–SC4).

No application code, no guard, no test suite, no upstream filing. The one verification gate is the
doc-link suite (see D-10).

</domain>

<decisions>
## Implementation Decisions

### Scope of the re-check: six markers, not five
- **D-01: Re-check all six markers.** DOC-18 and the ROADMAP say "five", but a grep of CLAUDE.md
  (`grep -n -i "not re-checked" CLAUDE.md`) finds six at the time of discussion:
  1. Discuss-vs-plan routing (`transition.md` "ready to plan Phase [X+1]" string, `next.md` Route 6)
  2. Phase-completion wall: prose delegation, interactive confirm gate, false "marked complete"
     claim, plus the "FIVE consecutive upgrades" count
  3. 1.12.0 "`phase complete` reports `roadmap_updated`/`state_updated` honestly"
  4. 1.13.0 "no longer picks the wrong phase" (archived-milestone leak + mixed-grammar) plus the
     `**Requirements**:` under-select warning
  5. `quick-tasks-migrate` (#3730) auto-repair paragraph
  6. **The extra one:** `revert-phase` flips back only from an exact `Complete` (`milestone.cjs`),
     in the REQUIREMENTS Status-enum section

  The sixth fell outside D-101-14's four re-checks and was never counted in the five. SC3 ("no
  marker anywhere") forces it into scope. It gets the same treatment: one source read, then update
  or delete. Planner: re-derive the list with the grep and do not trust this enumeration.

### Probe method
- **D-02: Prove runtime-behavior claims by running them in a scratch clone. Never run them in the
  live tree.** Claims 3 and 4 describe what `phase.complete` does. Prove them by executing
  `gsd_run query phase.complete <N>` inside a throwaway checkout (`git worktree add --detach
  "$(mktemp -d)/probe" HEAD` or a `mktemp` clone). That checkout carries this repo's real
  ROADMAP with its six archived milestone buckets, so the archived-milestone leak is live exposure
  there. Read the returned JSON (`roadmap_updated`/`state_updated`) and the resulting diff (which
  phase got checked). Remove the worktree afterwards. Running it in the live tree would complete a
  real phase, so that is off-limits.
- **D-03: Prove prose/workflow claims by reading the installed workflow source.** Claims 1, 2 and 5
  (and 6 in `milestone.cjs`) are properties of `~/.claude/gsd-core/workflows/*.md` and
  `bin/lib/*.cjs` text. A source read of the installed files is the only possible probe for these.
  Use the installed tree, never the changelog or issue tracker. The todo records that tracker
  reading has twice produced a false "looks fixed" signal.
- **D-04: Record evidence in the plan SUMMARY, not in CLAUDE.md.** Probe commands and raw output go
  in the phase's SUMMARY/VERIFICATION. CLAUDE.md gets the conclusion plus the date and version it
  was verified against.

### Citation shape
- **D-05: Replace line-number citations with quoted content anchors.** Every `file.md:NNN` citation
  in the rewritten claims becomes the file name plus a short verbatim quoted string that locates it
  (e.g. `verify-work.md` "Read and follow `transition.md`"). Line numbers are exactly what goes
  stale on every upgrade. CLAUDE.md already tells readers "re-locate by content, not by number".
- **D-06: Delete the drift-history chains** (e.g. "`verify-work.md` 667→613→615→657→678 …",
  "`transition.md` 169→165→203→203→205 …"). They exist only to track line numbers, which D-05
  removes. The section should shrink, in line with the calibration rule that a note must not
  outgrow what it describes.
- **D-07: Upgrade-count sentences.** Update a count ("survived FIVE consecutive upgrades", "sixth
  consecutive version") only when the probe re-confirms the defect on 1.14.0. Otherwise it goes with
  the deleted claim.

### When a probe finds something no longer holds
- **D-08: Delete the defect narrative and keep any operator rule that stands on its own.** If a
  defect is fixed in 1.14.0, delete its explanation, citations, upgrade history and the "why it
  silently fails" breakdown. Do not reword it into something vaguer (the todo's D-09/D-13
  standard). Keep an operator rule only where it is justified independently of the gsd bug. The
  worked case: "check for `NN-CONTEXT.md` before writing a Next-Up block" stays even if
  `transition.md` stops persisting "ready to plan". CLAUDE.md records that the rule exists because
  the model itself routed wrong three times, which is independent of the persisted string. Rules
  whose only justification was the defect go with the defect.
- **D-09: A claim that holds is stated plainly, with no hedge.** Examples: "Verified against 1.14.0
  on <date>" or "still broken on 1.14.0". Do not restamp an unprobed claim as verified (carries
  forward D-101-15). A claim that is only partly true is split: keep the true part, delete the
  false part.

### Verification gate and close-out
- **D-10: Run the doc-link gate in a clean worktree.** CLAUDE.md is in the doc-link suite's scan set.
  Before committing, run `bash scripts/__tests__/doc-links.test.sh` in a throwaway clean worktree,
  per CLAUDE.md close-procedure step 4. A working-tree green is not evidence. No frontend/backend
  suites apply because no code is touched.
- **D-11: Close the todo with `git mv`.** Move
  `.planning/todos/pending/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md` to
  `.planning/todos/completed/` and update its `status:` to record full closure. If the commit uses
  `gsd commit`, pass the old path via `--files-removed` and check the result with
  `git show --stat HEAD`.

### Claude's Discretion
- Plan count and task split. One plan is the natural size.
- Exact anchor strings chosen per citation, and prose wording, within D-05/D-08/D-09.
- Whether the probe for claim 4's "mixed-grammar" half needs a synthetic ROADMAP fixture or can be
  shown from source. Use a fixture only if the real roadmap cannot exercise it. Either way it is
  evidence for SUMMARY, never a committed file.

### Folded Todos
- **`2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0`** (`resolves_phase: 107`). This todo is
  the phase's own subject. Phase 101 closed its mechanical half; the five marked prose/line-number
  residuals remain, plus the sixth found here. Closing it is SC4.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope and requirements
- `.planning/ROADMAP.md` § "Phase 107: GSD Core Notes Refresh": goal and SC1–SC4.
- `.planning/REQUIREMENTS.md`: DOC-18 (the "five" wording; D-01 widens it to six).
- `.planning/todos/pending/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md`: the claim
  table with per-row check instructions, and the "delete, don't reword" solution step.

### Prior decisions
- `.planning/milestones/v5.2-phases/101-validation-backfill-planning-hygiene/101-CONTEXT.md` —
  D-101-14 (the in/out split that created these residuals) and D-101-15 (never restamp an
  unverified claim).
- `.planning/milestones/v5.2-phases/101-validation-backfill-planning-hygiene/101-03-SUMMARY.md` —
  the evidence format and results of the mechanical half.

### Target and probe subjects
- `CLAUDE.md` § "Claude Code / GSD Setup": the six marked claims (locate with
  `grep -n -i "not re-checked" CLAUDE.md`).
- `~/.claude/gsd-core/workflows/transition.md`, `verify-work.md`, `next.md`, `execute-phase.md`
  (installed, outside the repo): the prose claims.
- `~/.claude/gsd-core/bin/lib/phase.cjs`, `milestone.cjs`, `roadmap-parser.cjs`,
  `markdown-table.cjs`, and the `quick-tasks-migrate` implementation (installed): behavioral and
  source claims.

### Gates
- `scripts/__tests__/doc-links.test.sh`: must pass in a clean worktree (D-10).

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `node ~/.claude/gsd-core/bin/gsd-tools.cjs runtime-identity --raw` confirms the installed version
  (`1.14.0` at discussion time). Record it at the top of the probe evidence.
- Clean-worktree recipe already in CLAUDE.md close-procedure step 4:
  `git worktree add --detach "$(mktemp -d)/check" HEAD` … `git worktree remove --force`.
  The same recipe serves the D-02 behavioral probe.

### Established Patterns
- The RETIRED sections (`audit.cjs` patch, stale-hooks banner) are the precedent for how a fixed
  upstream defect is written up. Note that D-08 deliberately goes *shorter* than those for defects
  found fixed here.
- Phase 101 Plan 03 recorded probe evidence in its SUMMARY and edited CLAUDE.md to conclusions
  only. Same split here (D-04).

### Integration Points
- Other CLAUDE.md passages that reference the rewritten subsections (e.g. "Cross-references",
  "see the wall above"). Check them after editing so no sentence points at deleted text.
- `MEMORY.md` entries such as `gsd-phase-completion-not-automatic.md` live outside the repo. They
  are not in scope, but if a defect proves fixed, mention in SUMMARY that the memory is now stale.

</code_context>

<specifics>
## Specific Ideas

- The phase-completion wall claim has a practical consequence for this very phase. When Phase 107
  closes via `/gsd-verify-work`, whether the checkbox flips on its own is itself evidence for claim
  2. Fine to note in VERIFICATION, but the D-03 source read is the primary proof.

</specifics>

<deferred>
## Deferred Ideas

None. Discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` (defect 2 `milestone_name`
  monitor, `resolves_phase: null`). Not folded. It can only be reproduced between milestones and
  v5.4 is active, so there is nothing to probe now. Phases 96–101 recorded the same disposition. Its
  count ("sixth version") is not one of the six markers.
- `2026-09-25-match-event-timeline-comment-fixes.md` (frontend, 106 REVIEW IN-01/IN-02). Not
  folded. It matched only on the keyword "phase" and is unrelated to a docs-only phase.

</deferred>

---

*Phase: 107-gsd-core-notes-refresh*
*Context gathered: 2026-09-25*
