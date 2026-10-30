# Phase 133: Carried-Forward Residuals Sweep - Context

**Gathered:** 2026-10-30
**Status:** Ready for planning

<domain>
## Phase Boundary

Every bullet still open under "Carried forward, not yet scoped" in `.planning/PROJECT.md` gets a
disposition: fixed (naming the commit or phase) or closed with a written reason. The list then ends
empty (DEBT-01). `.planning/STATE.md`'s "Open Gaps Carried Forward" section is brought into line so
it lists nothing as open that PROJECT.md has closed. Struck-through bullets are history and stay.
The two pending todos (the gsd-core monitor and the Railway billing check) are out of scope by
operator call: they are neither moved nor edited.

Open bullets at discussion time (2026-10-30), re-derive from PROJECT.md at planning:
the v5.8 named residuals (three remaining items), the v5.7 remainder ("V16 is next" going stale),
the v5.6 Phase 111 residuals (IN-03, the combined step-4 360px measurement, C8), SEED-001, REVIEW.md
frontmatter going stale after `--fix`, Phase 87 CR-01 documentation drift, gsd-core defect 2, and
TEST-F1.

</domain>

<decisions>
## Implementation Decisions

### Closures decided without discussion (operator did not object)
- **D-01:** **SEED-001** is closed against Phase 129's written go/no-go: **NO-GO**, "going public is fine as-is for these 13 identifiers, subject to the preconditions below" (`129-SEED-001-ASSESSMENT.md` § Go/no-go). It is not re-decided. The seed file stays `dormant`. The PROJECT.md bullet points at the assessment and its preconditions.
- **D-02:** **v5.8 residuals**, all three closed with reasons:
  - Backup atomicity with instance creation is server-side Cloud SQL behaviour. It is upstream, not a repo defect.
  - The no-same-basename test-pair rule stays held by the comment in `frontend/tsconfig.test.json`. It is accepted under calibration rules 1 and 5: a checker would guard against a deliberate owner edit.
  - The forward-compat `src/**/*.d.ts` glob stays, by the earlier operator decision.
- **D-03:** **"V16 is next" going stale (v5.7, DOC-23)** is closed as already current. CLAUDE.md § Database now reads "V19 is the next migration", and keeping that figure current is part of each migration's own change.
- **D-04:** **Phase 87 CR-01 documentation drift** is closed. The archived `87-01-PLAN.md` and the archived ROADMAP line are historical records and are not rewritten. The shipped code and test (`MatchDetailPage.test.tsx`) carry the correct polarity, and CLAUDE.md § UI Components documents the correct mechanism.

### Phase 111 Get Link residuals
- **D-05:** **IN-03 is closed as accepted.** The Copy button's `aria-live` also announces the 2s revert to "Copy". This matches the Download QR pattern the UI-SPEC chose on purpose. Changing one button would make the pair inconsistent. No UI change, so **no `**UI hint**`** is added to this phase.
- **D-06:** **The step-4 360px measurement is closed with evidence, not reasoning.** Re-measure **both** views separately in a real browser at 360px: the confirm-regenerate view, and the no-token Generate view. Record each view's own `contentOver` (or the equivalent `scrollWidth` vs content-box comparison) in the phase record. Phase 119 reworked `GetLinkDialog` three times since the original measurement. If either view overflows, that is a defect fixed in this phase under rule 2(b). This is a measurement, not a UI change.
- **D-07:** **C8's once-queue order dependence is fixed.** `GetLinkDialog.test.tsx`'s top-level `beforeEach` calls `vi.clearAllMocks()`, which clears call history but leaves queued `mockResolvedValueOnce` values in place (for example the two-value queue at `:486`). Switch to `vi.resetAllMocks()`, or `mockReset` on the player-view API mocks, and re-establish any default implementations the tests rely on. This is a test-only fix with no new guard. The frontend gate (`npm run lint && npm run test && npm run build`) proves it.

### TEST-F1 (VALIDATION.md habit)
- **D-08:** **Closed as an observed, held habit.** All four v6.1 phases so far (129–132) have a `VALIDATION.md`, and Phase 133 writes its own. No CLAUDE.md rule, guard or check is added (rule 5).

### REVIEW.md frontmatter stale after `--fix`
- **D-09:** **Closed as upstream gsd-core behaviour, plus one CLAUDE.md reading note.** `--fix` does not reconcile the REVIEW.md it acted on. All four v6.1 REVIEW.md files (129–132) still read `status: issues_found`. Add one line to CLAUDE.md: when a phase has a `REVIEW-FIX.md` or `REVIEW-DISPOSITION.md`, that file is authoritative, not REVIEW.md's `status:`. Do **not** hand-edit existing REVIEW.md files, archived or live.

### gsd-core defect 2 (`milestone_name`)
- **D-10:** **The monitor continues; only the PROJECT.md bullet is reclassified.** The operator wants defect 2 kept under test until it is fixed upstream. Strike the PROJECT.md bullet through with: not a residual, but a standing upstream monitor, tracked by the pending todo `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` and CLAUDE.md's "Still broken … `milestone_name` read path" section, and re-probed at every gsd-core upgrade until upstream fixes it. The todo is not touched.
- **D-11:** **Re-probe once on the installed 1.17.0 now**, with the same method CLAUDE.md records: a throwaway worktree at a between-milestones tag (for example `v6.0`) and `query progress`. Update CLAUDE.md's version record: the ninth consecutive version if still broken, or record the fix if not. If it turns out fixed, say so in the CLAUDE.md section and tell the operator; retiring the todo stays the operator's call because it is out of scope. Remove the worktree afterwards.

### STATE.md Open Gaps
- **D-12:** After the sweep, "Open Gaps Carried Forward" keeps **only the two out-of-scope pending todos** (the gsd-core monitor and the Railway billing check). Remove every bullet that PROJECT.md closes in this phase, plus the already-settled failsafe-paydown (Phase 95) and Nyquist-backlog (TEST-22) bullets. Satisfies SC-4.

### Claude's Discretion
- How the dispositions are recorded: inline strike-through text per PROJECT.md bullet, following the existing `~~…~~ — **disposition**` convention. A separate `133-DISPOSITIONS.md` table is optional if it helps verification.
- Plan split (e.g. one docs/records plan plus one frontend plan covering C8 and the browser measurement), and the browser method for D-06: Claude-in-Chrome on the running app, or the scratch-page route CLAUDE.md describes. The dialog is behind `ProtectedRoute`, so log in first.
- Exact wording of the CLAUDE.md reading note (D-09) and the defect-2 version record (D-11).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope and policy
- `.planning/ROADMAP.md` § "Phase 133: Carried-Forward Residuals Sweep": goal, the four success criteria, scope notes
- `.planning/REQUIREMENTS.md`: DEBT-01
- `.planning/PROJECT.md` § "Carried forward, not yet scoped": the list being emptied (re-derive the open set here)
- `.planning/STATE.md` § "Open Gaps Carried Forward": the section D-12 trims
- `CLAUDE.md` § "Calibration": rules 1, 2(b) and 5 (DOC-32 split), which are the grounds for "closed as accepted" and "fixed by default"

### SEED-001
- `.planning/phases/129-security-baseline-review-policy/129-SEED-001-ASSESSMENT.md` § Go/no-go: the decision D-01 closes against
- `.planning/seeds/SEED-001-gcp-identity-history-scrub.md`: stays dormant

### Phase 111 residuals
- `.planning/milestones/v5.6-phases/111-copy-link-feedback/111-REVIEW.md`: IN-03 text and fix options
- `.planning/milestones/v5.6-phases/111-copy-link-feedback/111-02-SUMMARY.md` § Named Residuals #1: the step-4 ambiguity
- `.planning/milestones/v5.6-phases/111-copy-link-feedback/111-VERIFICATION.md`: residual rows for C8 and step 4
- `.planning/milestones/v5.6-phases/111-copy-link-feedback/111-UI-REVIEW.md`: the suggested re-measure method

### gsd-core defect 2
- `CLAUDE.md` § "Still broken on 1.16.0 — `milestone_name` read path (defect 2)": probe method and version record
- `.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: the monitor (read only, not touched)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/src/features/roster/GetLinkDialog.test.tsx`: top-level `beforeEach` with `vi.clearAllMocks()` at `:83-84`, a nested `beforeEach` at `:246`, a two-value Once queue at `:486-487`, and C8 at `:555`, which already uses `mockImplementation`
- `frontend/src/features/roster/GetLinkDialog.tsx`: `aria-live="polite"` at `:385` and `:424` (Copy and Download QR), left unchanged per D-05

### Established Patterns
- PROJECT.md disposition convention: `~~**bullet title**~~ — **promoted/closed …** <date> …`, with history kept inline
- 360px is the narrowest width tested (CLAUDE.md § UI Components); jsdom cannot observe overflow, so D-06 needs a real browser
- Never `rm` the pending todos; the Railway and gsd-core todos are out of scope

### Integration Points
- Frontend gate (`cd frontend && npm run lint && npm run test && npm run build`) is required because D-07 touches `frontend/` (SC-3). No backend change is planned, so `mvn -B verify` applies only if a fix touches `backend/`
- `bash scripts/__tests__/doc-links.test.sh` should stay green after the CLAUDE.md, PROJECT.md and STATE.md edits

</code_context>

<specifics>
## Specific Ideas

- Defect 2 stays under test until fixed upstream. The operator was explicit that it must not disappear. Only its PROJECT.md placement changes.
- Nothing is closed by silence: each struck bullet carries its reason (SC-2).

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` (gsd-core monitor) is out of scope by operator call. It stays pending as the home of the defect-2 monitor (D-10).
- `2026-10-28-confirm-railway-billing-shows-no-plan.md` is out of scope by operator call (manual dated check).

</deferred>

---

*Phase: 133-carried-forward-residuals-sweep*
*Context gathered: 2026-10-30*
