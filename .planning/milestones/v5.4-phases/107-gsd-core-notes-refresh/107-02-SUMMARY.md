---
phase: 107-gsd-core-notes-refresh
plan: 02
subsystem: docs
tags: [claude-md, gsd-core, tooling-hygiene, documentation-accuracy, gap-closure]

requires:
  - phase: 107-01
    provides: all six D-101-14/D-01 "not re-checked" markers re-probed and stated plainly, but
      three of those verdict sentences (C1b, C2b, C4d) misdescribed the installed-tree mechanism,
      and evidence pointers were plan-relative self-references (WR-05)
provides:
  - "The status: planning mechanism (WR-01/C1b) attributed to its real writer (completePhaseCore's
     separate body Status write via state-document.cjs's exact-token table), not a mapping of the
     stopped-at string"
  - "The false universal 'every other state mutation is a gsd_run query call' claim deleted
     (WR-02/C2b), not reworded"
  - "The **Requirements**: under-select warning sentence restored with a consistent closing count
     (WR-04/C4d)"
  - "Plan-relative self-references replaced with an explicit tracked citation to
     107-01-SUMMARY.md, and 'Phase 107' naming in place of 'this plan'/'this phase' (WR-05)"
  - "IN-05 (all three contentChangedAfterNormalize flags) and IN-02 (fast.md's guarded migrate)
     fixed with verified anchors"
affects: [claude-md-gsd-section, gsd-core-upgrade-hygiene]

actuals:
  tokens: 1900
  tasks: 2
  commits: 3
  plan_head_before: 380091684915c0c65a1fd7f5afe38174369bdb03

tech-stack:
  added: []
  patterns:
    - "Gap-closure verdicts are re-derived from a fresh, quoted installed-tree read at execution
       time, never carried forward from a prior plan's ledger conclusions (D-03, D-04, D-09)"
    - "A standing doc (CLAUDE.md) never carries a plan-relative or phase-relative self-reference;
       citations name the tracked file explicitly (WR-05)"

key-files:
  created:
    - .planning/phases/107-gsd-core-notes-refresh/107-02-SUMMARY.md
  modified:
    - CLAUDE.md

key-decisions:
  - "Re-ran every Task 1 (107-01) anchor read-only rather than trusting its ledger conclusions,
     per this plan's own root-cause finding: all four verification gaps trace back to verdict prose
     written from conclusions instead of from the source's matching semantics"
  - "WR-03, IN-01, IN-03, IN-04 and the IN-05 unwrapped-lines/718-line-figure remainder recorded as
     named residuals rather than fixed, per CLAUDE.md calibration rule 2 (one gap-closure round)"

requirements-completed: [DOC-18]

coverage:
  - id: D1
    description: "WR-05/IN-05: CLAUDE.md's C3/C4 verdict paragraphs cite
      .planning/phases/107-gsd-core-notes-refresh/107-01-SUMMARY.md explicitly instead of
      'this plan'/'this phase', and the flag-count clause says 'all three flags'"
    verification:
      - kind: other
        ref: "Task 1 <verify> automated checks (joined-text self-reference grep, backticked
          citation match, all-three-flags match, doc-links overlay gate)"
        status: pass
    human_judgment: false
  - id: D2
    description: "WR-01/WR-02/WR-04/IN-02: the C1 status mechanism, the C2 item-1 universal claim,
      the C4 under-select warning + count, and the IN-02 fast.md clause are corrected against a
      fresh installed-tree read"
    verification:
      - kind: other
        ref: "Task 2 <verify> automated checks (anchor chain, per-paragraph positive/negative
          text matches, GSD-section shrink/order/dangling-reference checks, post-commit doc-links
          gate)"
        status: pass
    human_judgment: false

duration: ~30min
completed: 2026-09-26
status: complete
---

# Phase 107 Plan 02: GSD Core Notes Refresh Gap Closure Summary

**Re-derived all four verification gaps (WR-01, WR-02, WR-04, WR-05) from a fresh installed
gsd-core 1.14.0 source read and corrected the CLAUDE.md sentences accordingly, plus two optional
review fixes (IN-02, IN-05) — the prior plan's verdict conclusions were not trusted as evidence.**

## Source re-checks (verbatim)

### Runtime identity and date

```
$ node ~/.claude/gsd-core/bin/gsd-tools.cjs runtime-identity --raw
{"packageName":"@opengsd/gsd-core","version":"1.14.0"}
$ date +%F
2026-09-26
```

### Task 1 — WR-05 / IN-05 pre-edit re-checks

```
$ git ls-files -- .planning/phases/107-gsd-core-notes-refresh/107-01-SUMMARY.md
.planning/phases/107-gsd-core-notes-refresh/107-01-SUMMARY.md
```

```
$ sed -n '/^### Phase 107:/,/^###/p' .planning/ROADMAP.md | grep -n "Requirements"
6:**Requirements**: DOC-18
```

```
$ grep -n "function cmdPhaseComplete" ~/.claude/gsd-core/bin/lib/phase.cjs
2826:function cmdPhaseComplete(cwd, phaseNum, raw) {
```

```
$ grep -n "Updated = (0, shell_command_projection_cjs_1.contentChangedAfterNormalize)" ~/.claude/gsd-core/bin/lib/phase.cjs
3268:                roadmapUpdated = (0, shell_command_projection_cjs_1.contentChangedAfterNormalize)(roadmapPath, originalRoadmapContent, roadmapContent);
3554:                    requirementsUpdated = (0, shell_command_projection_cjs_1.contentChangedAfterNormalize)(reqPath, originalReqContent, reqContent);
3918:                stateUpdated = (0, shell_command_projection_cjs_1.contentChangedAfterNormalize)(statePath, originalStateContent, stateContent);
```

All three assignments are at line numbers greater than `cmdPhaseComplete` (2826), matching the
plan's gate exactly (`roadmapUpdated` 3268, `requirementsUpdated` 3554, `stateUpdated` 3918). The
107-01-SUMMARY.md citation is tracked. Phase 107's ROADMAP `**Requirements**:` line carries exactly
one ID (`DOC-18`). All four back the WR-05/IN-05 edits below.

### Task 2 — WR-01 pre-edit re-checks

```
$ grep -n "const statusValue\|is a projection of this body line\|ready to plan Phase" ~/.claude/gsd-core/bin/lib/state-transition.cjs
1645:    const statusValue = intent.isLastPhase ? 'All phases complete' : 'Ready to plan';
1680:    // The frontmatter `stopped_at` is a projection of this body line
1695:        : `Phase ${intent.phaseNum} complete${intent.nextPhaseNum ? `, ready to plan Phase ${intent.nextPhaseNum}` : ''}`;
```
```
$ grep -n "'ready to plan': 'planning'\|function normalizeStateStatus\|STATUS_EXACT_TOKENS\[key\]" ~/.claude/gsd-core/bin/lib/state-document.cjs
644:    'ready to plan': 'planning',
711:function normalizeStateStatus(status, pausedAt) {
717:    const exact = exports.STATUS_EXACT_TOKENS[key];
```
Read `normalizeStateStatus`'s body (711-724): whole trimmed/lowercased `status` field looked up in
`STATUS_EXACT_TOKENS`, then `STATUS_ANCHORED_PATTERNS`, else the raw value is returned unchanged —
confirms the `Stopped at:` sentence is never mapped by this function.
```
$ grep -n "normalizeStateStatus" ~/.claude/gsd-core/bin/lib/state.cjs
2795:    let normalizedStatus = (0, state_document_cjs_1.normalizeStateStatus)(status, pausedAt);
```
`state.cjs:2795` calls `normalizeStateStatus` against the `Status` field value (not the Stopped-at
line).
```
$ grep -n "done by phase complete\|update_session_continuity_after_transition\|Stopped at: Phase \[X\]" ~/.claude/gsd-core/workflows/transition.md
350:- [ ] Phase number incremented to next phase (done by phase complete)
351:- [ ] Plan status reset to "Not started" (done by phase complete)
352:- [ ] Status shows "Ready to plan" (done by phase complete)
418:<step name="update_session_continuity_after_transition">
426:Stopped at: Phase [X] complete, ready to plan Phase [X+1]
```
All anchors present. **WR-01 backed**: `completePhaseCore` (`state-transition.cjs:1645-1650`) writes
the body `Status` field to the literal `Ready to plan`, mapped by `state-document.cjs`'s exact-token
table to `status: planning`; `state-transition.cjs:1693-1699` separately writes the `## Session`
`Stopped at:` body line, of which frontmatter `stopped_at` is a projection (comment at 1680);
`transition.md:418-426`'s `update_session_continuity_after_transition` re-instructs only that
`Stopped at:` line, in prose; `transition.md:352` itself says Status is "done by phase complete".

### Task 2 — WR-02 pre-edit re-checks

```
$ grep -n "Make the edits inline\|Update the progress bar line in STATE.md\|Update Project Reference section in STATE.md\|Update Session Continuity section in STATE.md" ~/.claude/gsd-core/workflows/transition.md
261:Make the edits inline. Update "Last updated" footer:
346:Update the progress bar line in STATE.md with the result.
359:Update Project Reference section in STATE.md.
420:Update Session Continuity section in STATE.md to reflect transition completion.
```
Four prose-instructed state writes — disproves the universal claim.
```
$ grep -c "phase\.complete" ~/.claude/gsd-core/workflows/verify-work.md
0
$ grep -n "Read and follow" ~/.claude/gsd-core/workflows/verify-work.md
36:**Compact Content Gate.** Read and follow `gsd-core/references/compact-content-gate.md` now ...
650:Read and follow `$HOME/.claude/gsd-core/workflows/transition.md`.
```
Together these show item 1's first sentence ("`verify-work.md` delegates the transition as prose ...
not a CLI call") still holds, while the deleted second sentence does not.

### Task 2 — WR-04 pre-edit re-checks

```
$ grep -n "Range forms are not expanded\|is glued to the ID\|function formatRequirementsLineWarning\|formatRequirementsLineWarning(" ~/.claude/gsd-core/bin/lib/phase.cjs
2707:function formatRequirementsLineWarning(phaseNum, rawLine, analysis) {
2740:            ` NOT selected: a \`;\` or \`:\` is glued to the ID, or it carries an invisible character, and` +
2761:                `between two cited REQ-IDs. Range forms are not expanded, so no interior IDs were selected; ` +
2807:        ? ' Range forms are not expanded; rewrite the line naming every requirement explicitly ' +
3301:                        const reqLineWarning = formatRequirementsLineWarning(phaseNum, reqMatch[1], reqLineAnalysis);
$ grep -n "^function cmdPhaseComplete" ~/.claude/gsd-core/bin/lib/phase.cjs
2826:function cmdPhaseComplete(cwd, phaseNum, raw) {
```
The caller (3301) is inside `cmdPhaseComplete`'s body (2826 to the next top-level `function` at
4000, `cmdPhaseUatPassed`) — confirmed with `awk '/^function /{print NR}' phase.cjs` showing no
top-level function between 2826 and 4000 other than `cmdPhaseComplete` itself. **`phase complete` is
what warns.**

### Task 2 — IN-02 pre-edit re-check

```
$ grep -n -A4 'if grep -q "Quick Tasks Completed"' ~/.claude/gsd-core/workflows/fast.md
87:if grep -q "Quick Tasks Completed" .planning/STATE.md 2>/dev/null; then
88-  # #3730: bring a legacy pre-registry table onto the canonical schema BEFORE
89-  # appending — silent no-op when already canonical, so this runs harmlessly
90-  # on every fast task and migrates exactly once, on the first.
91-  gsd_run quick-tasks-migrate || true
```
Confirms `gsd_run quick-tasks-migrate || true` runs inside the `grep -q` guard, not unconditionally.

### Task 1 overlay doc-links gate (before Task 1's commit, CLAUDE.md-only overlay in a clean worktree)

```
Results: 6 passed, 0 failed
=== DOC-LINKS PASSED ===
```

### Task 2 post-commit doc-links gate (D-10)

HEAD SHA the worktree was created from: `d99cf2fe2f29706f2221ecbece32cc4c9d6dd999`

```
Results: 6 passed, 0 failed
  self-count OK: doc-links.test.sh — 6 == README
=== DOC-LINKS PASSED ===
```

## Gap ledger

| Gap | CLAUDE.md lead-in (quoted) | Source re-check command | Installed-tree anchor (verbatim) | Edit made |
|---|---|---|---|---|
| WR-05 | "Verified against gsd-core 1.14.0 on 2026-09-25 in a throwaway worktree" (C3 verdict paragraph) | `git ls-files -- .planning/phases/107-gsd-core-notes-refresh/107-01-SUMMARY.md` | Output: `.planning/phases/107-gsd-core-notes-refresh/107-01-SUMMARY.md` (tracked, non-empty) | Replaced `(full evidence in this plan's SUMMARY)` with `(full evidence in \`.planning/phases/107-gsd-core-notes-refresh/107-01-SUMMARY.md\`)` |
| IN-05 | same paragraph, "`cmdPhaseComplete` sets both flags only via `contentChangedAfterNormalize`" | `grep -n "Updated = (0, shell_command_projection_cjs_1.contentChangedAfterNormalize)" ~/.claude/gsd-core/bin/lib/phase.cjs` | `roadmapUpdated =` (3268), `requirementsUpdated =` (3554), `stateUpdated =` (3918) — three assignments, all after `function cmdPhaseComplete` (2826) | Changed "sets both flags" to "sets all three flags" |
| WR-05 | "Verified against gsd-core 1.14.0 on 2026-09-25. Archived-milestone-jump" (C4 verdict paragraph) | `sed -n '/^### Phase 107:/,/^###/p' .planning/ROADMAP.md \| grep -n "Requirements"` | `**Requirements**: DOC-18` (single ID) | Replaced "this plan's own probe resolved" with "Phase 107's probe resolved"; replaced "(this phase's own line carries a single ID)" with "(Phase 107's `**Requirements**:` line carries a single ID)" |
| WR-01 | "Never route from STATE.md's `status:` or `stopped_at:` wording" (one physical line) | `grep -n "const statusValue\|is a projection of this body line\|ready to plan Phase" state-transition.cjs`; `grep -n "'ready to plan': 'planning'\|function normalizeStateStatus\|STATUS_EXACT_TOKENS\[key\]" state-document.cjs`; `grep -n "normalizeStateStatus" state.cjs`; `grep -n "done by phase complete\|update_session_continuity_after_transition\|Stopped at: Phase \[X\]" transition.md` | `state-transition.cjs:1645`: `const statusValue = intent.isLastPhase ? 'All phases complete' : 'Ready to plan';` written to the body `Status` field (line 1646); `state-transition.cjs:1680`: comment "The frontmatter `stopped_at` is a projection of this body line"; `state-transition.cjs:1695`: `stoppedAtLine` ternary sets the `Stopped At` body field via `stateReplaceFieldInSession`; `state-document.cjs:644`: `'ready to plan': 'planning',` inside `STATUS_EXACT_TOKENS`; `state-document.cjs:711-724` `normalizeStateStatus`: whole-field exact/anchored match only, else raw passthrough (never matches a `Stopped at:` sentence); `state.cjs:2795` calls `normalizeStateStatus(status, pausedAt)` against the `Status` field value, never the Stopped-at line; `transition.md:352`: "Status shows \"Ready to plan\" (done by phase complete)"; `transition.md:418-426` `update_session_continuity_after_transition` writes only the `Stopped at:` body line | Whole paragraph rewritten: attributes `status: planning` to `completePhaseCore`'s separate literal `Ready to plan` Status write mapped by the exact-token table; names the `Stopped at:` line as a separate projection; states `update_session_continuity_after_transition` re-instructs only that line, in prose; drops the false "either way" mapping claim; appends its own "Mechanism re-checked against gsd-core 1.14.0 on 2026-09-26 by source read." stamp |
| WR-02 | "Why it silently fails" item 1, second sentence: "Every other state mutation in both files is a direct `gsd_run query ...` call" | `grep -n "Make the edits inline\|Update the progress bar line in STATE.md\|Update Project Reference section in STATE.md\|Update Session Continuity section in STATE.md" transition.md`; `grep -c "phase\.complete" verify-work.md`; `grep -n "Read and follow" verify-work.md` | `transition.md:261` "Make the edits inline."; `:346` "Update the progress bar line in STATE.md with the result."; `:359` "Update Project Reference section in STATE.md."; `:420` "Update Session Continuity section in STATE.md to reflect transition completion." — four prose-instructed STATE.md/PROJECT.md writes, disproving the universal claim. `verify-work.md`: `grep -c "phase\.complete"` → `0`; `verify-work.md:650` "Read and follow `$HOME/.claude/gsd-core/workflows/transition.md`." — the surviving sentence (item 1's first sentence) still holds | Deleted the second sentence outright (D-08, no rewording). Item 1 now ends "— not a CLI call." joined onto one line |
| WR-04 | "1.13.0 fixed two ways `phase complete` picked the WRONG phase" heading paragraph + C4 verdict closing sentence | `grep -n "Range forms are not expanded\|is glued to the ID\|function formatRequirementsLineWarning\|formatRequirementsLineWarning(" phase.cjs`; `grep -n "^function cmdPhaseComplete" phase.cjs`; confirmed no other top-level `function` sits between the caller (3301) and the next one (4000, `cmdPhaseUatPassed`) | `phase.cjs:2707` `function formatRequirementsLineWarning(...)`; `:2740` "is glued to the ID"; `:2761`/`:2807` "Range forms are not expanded"; `:3301` `formatRequirementsLineWarning(phaseNum, ...)` called inside `cmdPhaseComplete` (2826–3999, next function at 4000) — the caller sits strictly inside `cmdPhaseComplete`'s body, so `phase complete` is what warns | Appended the under-select warning sentence to the heading paragraph; replaced the dangling "None of the three changes the wall above" with "None of these three 1.13.0 changes touches the wall above." |
| IN-02 | quick-tasks-migrate verdict paragraph: "`fast.md` runs it unconditionally every time" | `grep -n -A4 'if grep -q "Quick Tasks Completed"' fast.md` | `fast.md:87` `if grep -q "Quick Tasks Completed" .planning/STATE.md 2>/dev/null; then` wrapping `:91` `gsd_run quick-tasks-migrate \|\| true` | Changed "`fast.md` runs it unconditionally every time" to "`fast.md` runs it as a shell command whenever STATE.md has a Quick Tasks Completed section" |

## Named residuals

- **WR-03** (advisory, not a gap). The resume branch is keyed on `VERIFY_STATUS` ≠ `missing`, but
  `cmdPhaseComplete` refuses (`error('Phase N verification is incomplete…')`) unless verification
  status is exactly `passed`, so CLAUDE.md's "whose verification passed" scoping is accurate as
  written. Residual: `close_phase_todos` is unconditional prose after `update_roadmap` in
  `execute-phase.md`, which is a separate, lower-severity concern the verifier already classified
  as advisory-only. Not edited.
- **IN-01**: the bare `mode: interactive` clause lost its `.planning/config.json` source
  attribution when it was rewritten in 107-01. Cosmetic; not edited.
- **IN-03**: the quick-tasks-migrate paragraph says the migrator repairs "onto the canonical
  schema" without naming that the target is specifically the `with-status` variant (adds a
  `Status` column), which interacts with the table-schema rule above it. Not edited.
- **IN-04**: "flips back only from an **exact** `Complete`" is imprecise — `/^complete$/i` is
  exact about the whole cell but case-insensitive, so it also accepts `complete`/`COMPLETE`. Not
  edited.
- **IN-05 remainder**: the drift-prone "`transition.md` is 718 lines" figure, and the several
  single unwrapped lines in the GSD section (the "Never route" paragraph deliberately stays one
  line to hold the section under its pre-phase line budget — see must_haves assumption). Not
  edited.
- The 107-01-SUMMARY "Sentences deleted from CLAUDE.md" table omits the under-select-sentence
  deletion that WR-04 restores here; that table is a historical record and is not rewritten. Its
  C1b, C2b and C4d ledger verdicts are superseded by this plan's ledger rows above, not corrected
  in place.

## Hand-offs

- (a) CLAUDE.md is listed in `107-VERIFICATION.md`'s `covered_files`, so re-verification must
  re-fingerprint via `gsd_run query verification.fingerprint <phaseDir> <files...>` rather than
  trusting the existing `covered_digest`. Never hand-write a digest (CLAUDE.md "Verification
  fingerprints").
- (b) At the next milestone close, the new
  `.planning/phases/107-gsd-core-notes-refresh/107-01-SUMMARY.md` citation added to CLAUDE.md in
  this plan must be repointed to its `.planning/milestones/<vX.Y>-phases/107-gsd-core-notes-refresh/`
  path. `doc-links.test.sh` reds if the repoint is missed — that is the intended safety net (per
  CLAUDE.md's Archive Policy close procedure).
- (c) DOC-18 currently reads `Gaps Found` in `.planning/REQUIREMENTS.md`. Whether it flips to
  `Complete` is decided by re-verification and the phase-close pass, not by this plan.

## Performance

- **Duration:** ~30 min
- **Tasks:** 2
- **Files modified:** 1 (`CLAUDE.md`)

## Accomplishments

- Re-derived all four verification gaps against a fresh, quoted installed gsd-core 1.14.0 source
  read, never trusting 107-01's ledger conclusions as evidence (the root cause the verifier
  identified for all four gaps).
- WR-01: corrected the `status: planning` mechanism — attributed to `completePhaseCore`'s separate
  literal `Ready to plan` Status write mapped by `state-document.cjs`'s exact-token table, not a
  mapping of the persisted `Stopped at:` sentence. Added a fresh 2026-09-26 re-check stamp, since no
  prior read established this mechanism specifically.
- WR-02: deleted the false "every other state mutation ... is a direct `gsd_run query ...` call"
  universal claim outright (D-08), backed by four prose-instructed `transition.md` state writes that
  disprove it. Kept the surviving, still-true prose-delegation sentence.
- WR-04: restored the `**Requirements**:` under-select warning sentence (a range or glued
  delimiter is not selected/expanded) in the 1.13.0 heading paragraph, and fixed the dangling
  "None of the three" count to "None of these three 1.13.0 changes" (two wrong-phase fixes + the
  warning).
- WR-05 (with IN-05, tracer task): replaced three plan-relative self-references ("this plan's
  SUMMARY", "this plan's own probe", "this phase's own line") with an explicit tracked citation to
  `.planning/phases/107-gsd-core-notes-refresh/107-01-SUMMARY.md` and "Phase 107" naming, gated
  through a clean-worktree doc-links overlay run before committing (D-10) since it is the one edit
  that adds a new repo-relative path to a doc-links-scanned file.
- IN-05 (flag count): corrected "sets both flags" to "sets all three flags" (roadmap, state,
  requirements all set via `contentChangedAfterNormalize`).
- IN-02: corrected the fast.md clause from "runs it unconditionally every time" to "runs it as a
  shell command whenever STATE.md has a Quick Tasks Completed section" — the migrator does run
  inside a mechanical `grep -q` guard, not with no condition at all.
- Named five review items (WR-03, IN-01, IN-03, IN-04, IN-05 remainder) as residuals rather than
  editing them, per CLAUDE.md calibration rule 2 (one gap-closure round).
- Confirmed Plan 107-01's invariants still hold after all edits: zero "not re-checked" markers, no
  line-number or drift-chain citations in the GSD section, the section shrank further (374 → 369
  lines from the pre-phase base), `###` headings stayed in order, the NN-CONTEXT.md operator rule is
  present, and no sentence dangles a reference to deleted text.
- Ran the clean-worktree doc-links gate twice (Task 1's overlay run and Task 2's post-commit run) —
  both green, `Results: 6 passed, 0 failed`.

## Task Commits

Each task was committed atomically:

1. **Task 1: WR-05 tracer (citation + IN-05 flag count)** — `70a152f7` (docs)
2. **Task 2: WR-01/WR-02/WR-04/IN-02 re-check + edit** — `d99cf2fe` (docs)

**Plan metadata:** committed together with this SUMMARY (see below).

## Files Created/Modified

- `CLAUDE.md` — four verification gaps closed (WR-01, WR-02, WR-04, WR-05) plus two optional review
  fixes (IN-02, IN-05), each backed by a fresh installed-tree re-check quoted in this SUMMARY's
  gap ledger.
- `.planning/phases/107-gsd-core-notes-refresh/107-02-SUMMARY.md` — this file: source re-checks,
  gap ledger, named residuals, hand-offs.

## Decisions Made

See `key-decisions` in the frontmatter: re-running every anchor read-only rather than trusting
107-01's ledger conclusions (the plan's own root-cause finding), and naming five review items as
residuals instead of opening a second gap-closure round.

## Deviations from Plan

None - plan executed exactly as written. Every edit followed a fresh, quoted source re-check before
being written, matching the plan's action text and verify gates exactly.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Guard Suites Confirmed Green

- `bash scripts/__tests__/doc-links.test.sh` — run in a throwaway clean worktree twice: once as an
  overlay (Task 1, CLAUDE.md copied in after WR-05/IN-05 edits, before commit) and once post-commit
  at the final HEAD (Task 2, after all four gaps were closed). Both green:
  `Results: 6 passed, 0 failed`.

## Next Phase Readiness

- This was the phase's one gap-closure round (CLAUDE.md calibration rule 2). No second round is
  opened.
- CLAUDE.md's GSD section carries zero "not re-checked" markers and all four VERIFICATION.md gaps
  are closed with source-backed edits.
- Hand-offs for re-verification and milestone close are recorded above under `## Hand-offs`:
  (a) re-fingerprint 107-VERIFICATION.md's `covered_digest` rather than trusting the stale one,
  (b) repoint the new 107-01-SUMMARY.md citation at the next milestone close, (c) DOC-18's
  `Gaps Found` status is decided by re-verification, not this plan.

---
*Phase: 107-gsd-core-notes-refresh*
*Completed: 2026-09-26*

## Self-Check: PASSED

- `CLAUDE.md` — FOUND
- `.planning/phases/107-gsd-core-notes-refresh/107-02-SUMMARY.md` — FOUND
- Commit `70a152f7` (Task 1: WR-05 tracer) — FOUND in `git log --oneline --all`
- Commit `d99cf2fe` (Task 2: WR-01/WR-02/WR-04/IN-02) — FOUND in `git log --oneline --all`
