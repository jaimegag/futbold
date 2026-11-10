# Phase 118: gsd-core 1.16.0 Upgrade & Notes Refresh - Context

**Gathered:** 2026-10-07
**Status:** Ready for planning

<domain>
## Phase Boundary

The installed GSD toolchain moves from 1.15.0 to the latest gsd-core release at execution time
(1.16.0 as of 2026-10-07). The three standing regression probes and the defect-2 probe are re-run
and recorded. Every CLAUDE.md section and memory note that the 1.15.0 → installed changelog touches
is re-verified, then updated, shrunk or retired. Docs, probes and one config flag only. No new
guards (CLAUDE.md calibration rules 1 and 5), no application code.

</domain>

<decisions>
## Implementation Decisions

### Carried forward from Phase 107 (the worked example) — not re-discussed
- **D-01: Runtime claims are proven in a throwaway checkout, never the live tree** (107 D-02).
  `git worktree add --detach "$(mktemp -d)/probe" <ref>`, remove afterwards.
- **D-02: Prose/workflow claims are proven by source read of the installed tree** under
  `~/.claude/gsd-core/` — never the changelog or issue tracker alone (107 D-03). The changelog is
  the index of what to check, not the evidence.
- **D-03: Raw probe output goes in the SUMMARY/VERIFICATION; CLAUDE.md gets the conclusion plus
  "verified against <version> on <date>"** (107 D-04).
- **D-04: Content-anchor citations, not line numbers; delete any drift-history chains** (107 D-05/D-06).
- **D-05: Fixed defect → delete its narrative; keep only operator rules justified independently of
  the bug. Upgrade-count sentences ("seven consecutive upgrades") are bumped only when the probe
  re-confirms the defect** (107 D-07/D-08).
- **D-06: A claim that holds is stated plainly; a partly-true claim is split** (107 D-09).
- **D-07: Doc-link gate in a clean throwaway worktree before commit; scratch worktrees removed
  afterwards** (107 D-10, SC5).
- **D-08: Todos closed with `git mv` to `.planning/todos/completed/`; `gsd commit` uses
  `--files-removed` for the old path; confirm with `git show --stat HEAD`** (107 D-11).

### Upgrade execution
- **D-09: The operator runs the install at a human-action checkpoint.** The first plan opens with
  `checkpoint:human-action`: the operator runs `/gsd-update` interactively and pastes the full
  installer output, including whether it printed a local-patches notice (CLAUDE.md predicts none,
  since `~/.claude/gsd-local-patches/` was deleted 2026-09-27). The executor never rewrites
  `~/.claude` unattended. — **Reversibility:** reversible — reinstalling a prior version restores it.
- **D-10: Target is the latest release at execution time, not a hard pin to 1.16.0.** If npm latest
  is newer than 1.16.0 when the checkpoint runs, the changelog sweep (D-14) covers every release
  from 1.15.0 up to the installed version. The TOOL-03 / DOC-25 requirement text and the ROADMAP
  phase name are amended to the real version in the same phase. Record the installed version with
  `cat ~/.claude/gsd-core/VERSION`.
- **D-11: On a failed upgrade, roll back and stop.** Installer error or broken workflows →
  `npx -y @opengsd/gsd-core@1.15.0 --claude --global`, record the failure in the SUMMARY, leave
  CLAUDE.md and memory untouched, and stop the phase. Do not debug upstream.

### `gates.confirm_transition` probe
- **D-12: Probe by source read plus a CLI run in a throwaway worktree.** Read the installed
  `verify-work.md` and `transition.md` (and wherever `gates.*` is resolved in `bin/lib/`) to see how
  they branch on `gates.confirm_transition`. Then, in a throwaway worktree with the flag set in its
  `.planning/config.json`, run the CLI path the workflow would invoke. No full conversational UAT
  session is driven. Record the result whichever way it goes (SC4).
- **D-13: If the probe shows the flag removes the wall, adopt it and shrink the section.** Set
  `gates.confirm_transition: false` in the live `.planning/config.json` and shrink the CLAUDE.md
  section "Phase completion is NOT automatic — verify the checkbox" to the config fix plus a
  one-line "still check the ROADMAP checkbox". Delete the defect write-up per D-05 (the three
  "why it silently fails" items, the seven-upgrade count, ordering note) where the probe shows it
  no longer applies. The operator is fine with losing the "Ready to move to Phase X+1?" prompt.
  The rest of verify-work's false "marked complete" message is a separate sub-claim: re-check it
  on its own and split per D-06 if only part is fixed. Phase 119's close is the first real-world
  confirmation. If the probe shows the flag does NOT fix it, record that, leave config.json alone,
  and restamp the section as still broken on the installed version.
  — **Reversibility:** reversible — one config key; re-adding the section text is a git revert.
- **D-13a:** The todo-closing sub-section ("A phase that needs UAT never closes its own todos")
  is a separate claim with its own probe. Do not treat it as fixed just because the transition
  confirm is gone. Re-grep for `close_phase_todos` in the installed workflows.

### Sweep breadth
- **D-14: Full changelog read, cross-checked against a grep.** Read every release note from 1.15.0
  to the installed version. Separately grep CLAUDE.md and the memory dir for gsd claims (version
  stamps like `1.15.0`, "still broken", "verified against", `*.cjs`/`*.md` workflow citations,
  `gsd_run query` verbs). Any claim that both a changelog entry and the grep hit is in scope. The
  todo's 8 bullets are the seed list, not the boundary. Planner: re-derive both lists, don't trust
  the todo's enumeration.
- **D-15: Restamp only what was probed.** The three standing probes and defect 2 get fresh stamps
  because they're re-run. Claims the changelog doesn't touch keep their existing 1.15.0 stamps,
  since that's what was verified (carries 107 D-09 / D-101-15). This bounds the phase. It is not a
  full CLAUDE.md audit.
- **D-16: Gate-verb exit codes (#5170/#5171).** Grep `scripts/`, `.github/workflows/`, CLAUDE.md
  and memory for invocations of `phase uat-passed`, `verify *` and other gate verbs whose
  documented or scripted use assumes exit 0. Fix or record each hit. Zero hits is a valid,
  recorded result.

### Memory notes
- **D-17: Record memory-note changes as a table in the SUMMARY.** One row per touched note:
  filename, verdict (updated / shrunk / retired), and one-line claim before and after. Retired
  notes are deleted, and their `MEMORY.md` index line is removed. Memory contents are not copied
  into git. Memory dir: `~/.claude/projects/-Users-jaime-workspace-futbold/memory/`.
- **D-18: CLAUDE.md owns a fact, memory points at it.** Where a memory note duplicates a CLAUDE.md
  section (e.g. `gsd-phase-completion-not-automatic.md`, `gsd-verification-stale-from-requirements-md.md`,
  `gsd-commit-files-drops-deletions.md`), the verified claim lives in CLAUDE.md. The memory note
  shrinks to a hook plus "see CLAUDE.md § <section>", or is retired if it adds nothing.
  Memory-only facts (e.g. `gsd-record-session-zeroes-phase-progress.md`) are re-verified in place.

### Defect 2 (TOOL-04)
- **D-19: Probe in a throwaway worktree at the v5.8 close state.** Defect 2 reproduces only between
  milestones. Use the `v5.8` tag (`bf4feb81`, after `chore: remove REQUIREMENTS.md for v5.8
  milestone`) or the commit the planner confirms is the between-milestones state. Run
  `node ~/.claude/gsd-core/bin/gsd-tools.cjs query progress` there and compare `milestone_name`
  against that checkout's STATE.md frontmatter. Fixed → close the monitor todo (D-08) and delete
  the CLAUDE.md "Still broken … `milestone_name` read path" paragraph per D-05. Not fixed →
  re-stamp the todo `status:` and CLAUDE.md with the version and an eighth-version count.

### Claude's Discretion
- Plan count and task split. Likely two plans: (1) checkpoint upgrade + standing probes + defect 2,
  and (2) changelog sweep + CLAUDE.md/memory edits + doc-link gate. One plan is also fine.
- Exact wording and anchors within D-04 to D-06.
- Whether a probe needs a synthetic fixture or can use the real repo state. A fixture is evidence
  for the SUMMARY only, never committed.

### Folded Todos
- **`2026-10-05-upgrade-gsd-core-to-1-16-0-and-re-check-claude-md-claims.md`**
  (`resolves_phase: 118`). It is the phase's own subject, and its 8 changelog bullets seed D-14.
  It is closed by this phase.
- **`2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`** (monitor only, unmapped).
  It carries defect 2, and TOOL-04 is its re-probe. It is closed if defect 2 is fixed, or its
  `status:`/`do_at:` are re-stamped with the installed version if not (D-19). It stays
  `resolves_phase: null` if it remains open.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase scope
- `.planning/ROADMAP.md` § "Phase 118: gsd-core 1.16.0 Upgrade & Notes Refresh" — goal + 5 success criteria
- `.planning/REQUIREMENTS.md` — TOOL-03, TOOL-04, DOC-25
- `.planning/todos/pending/2026-10-05-upgrade-gsd-core-to-1-16-0-and-re-check-claude-md-claims.md` — 1.16.0 changelog seed list
- `.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — defect-2 monitor, probe recipe in `do_at:`

### Worked example
- `.planning/milestones/v5.4-phases/107-gsd-core-notes-refresh/107-CONTEXT.md` — decisions D-01 to D-11 carried forward above
- `.planning/milestones/v5.4-phases/107-gsd-core-notes-refresh/107-01-SUMMARY.md` — evidence shape for probe output, throwaway-worktree `phase.complete` runs

### Claims under re-check
- `CLAUDE.md` § "Claude Code / GSD Setup" and all its subsections (phase completion wall, discuss-vs-plan routing, planning tables, REQUIREMENTS Status enum, verification fingerprints, `gsd commit --files`, retired `audit.cjs` patch + defect 2 + 33-hook check)
- `CLAUDE.md` § "Planning Directory Archive Policy" — `.planning/debug/` rows (audit-open knowledge-base change)
- `~/.claude/projects/-Users-jaime-workspace-futbold/memory/` — the `gsd-*.md` and `feedback-*` notes indexed under "GSD Workflow Notes" in `MEMORY.md`

### Standing probes
- `.planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh` — expect 10/10
- `node ~/.claude/gsd-core/bin/gsd-tools.cjs query init.phase-op 87 --raw` — expect archive path, `has_plans: true`
- 33-hook manifest hash check — every `hooks/`-prefixed entry in `~/.claude/gsd-core/gsd-file-manifest.json` (or wherever the installed manifest lives) vs sha256 on disk
- `scripts/__tests__/doc-links.test.sh` — clean-worktree gate

### Installed toolchain (source of truth for D-02)
- `~/.claude/gsd-core/workflows/verify-work.md`, `transition.md`, `execute-phase.md`, `next.md`
- `~/.claude/gsd-core/bin/lib/*.cjs` — `state-transition.cjs`, `phase.cjs`, `milestone.cjs`, `verification.cjs`, `markdown-table.cjs`, `roadmap-parser.cjs`, `audit.cjs`
- Installed CHANGELOG (in the npm package or upstream release notes) — the index for D-14

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `83-audit-count-sweep.sh` — self-contained upstream-regression check, already exit-code clean.
- Phase 107's throwaway-worktree probe recipe — reuse verbatim for `phase.complete`, defect 2 and
  the confirm_transition CLI run.

### Established Patterns
- Version-stamp sentences in CLAUDE.md read "Re-checked/verified against gsd-core X on YYYY-MM-DD".
  Keep that shape. 20 lines currently mention `1.15.0`.
- Memory notes use frontmatter (`name`/`description`/`metadata.type`) plus a `MEMORY.md` index line.

### Integration Points
- `.planning/config.json` — `gates.confirm_transition` lands here if D-13 adopts it.
- No application code, no frontend/backend test suites apply (no `frontend/` or `backend/` changes).

</code_context>

<specifics>
## Specific Ideas

- The operator stopped `/gsd-update` at its confirmation prompt on 2026-10-05 on purpose, so the
  upgrade is a deliberate phase step, not an inline update. D-09 preserves that.
- The UTC-skew observation from the v5.8 close (quick task `261004-5ta` stamped 2026-10-05) is
  evidence for the local-day-dates changelog item (#4905/#5043).

</specifics>

<deferred>
## Deferred Ideas

- A stale `MEMORY.md` "Current State" block (still describes v4.3 / v4.0) is outside this phase's
  changelog-driven scope. Note it, don't fix it here.

</deferred>

---

*Phase: 118-gsd-core-1-16-0-upgrade-notes-refresh*
*Context gathered: 2026-10-07*
