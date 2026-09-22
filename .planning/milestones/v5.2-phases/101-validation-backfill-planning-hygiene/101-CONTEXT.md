# Phase 101: Validation Backfill & Planning Hygiene - Context

**Gathered:** 2026-09-21
**Status:** Ready for planning

<domain>
## Phase Boundary

Close the retroactive Nyquist audit across the ten phases that never got a `VALIDATION.md`
(TEST-22), and archive the resolved `SEED-002` with CLAUDE.md's archive-policy classification table
amended to distinguish a dormant seed from a resolved one (DOC-17).

**This phase has THREE deliverables, not two.** At discussion the operator folded the pending todo
`.planning/todos/pending/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md` into scope, at
partial depth (D-101-13). That is a deliberate scope addition to a milestone whose requirement count
is otherwise fixed at five; it is recorded here rather than as a sixth requirement, because it is a
todo closure, not a milestone deliverable.

**In scope:** the ten-phase triage and any deep audits it flags; new tests closing genuine coverage
gaps; the audit outcome record (`VALIDATION.md` files plus one ledger); the `SEED-002` move;
CLAUDE.md's classification-table amendment; the `MILESTONES.md:126` stale-set correction; the
mechanical half of the folded CLAUDE.md-staleness todo.

**Out of scope:** closing vacuity findings (D-101-05 — named residuals only); a second gap-closure
round (CLAUDE.md calibration rule 2); `SEED-001`, which stays dormant; the gsd-core monitor todo
(REQUIREMENTS § Out of Scope); the WR-02 card-effect todo; any Flyway/schema change — **V16 stays
free**; filing anything upstream to gsd-core (2026-08-22 operator decision stands).

**This phase is not frontend work**, but a closed gap *may* land in `frontend/`. If it does,
CLAUDE.md's gate (`cd frontend && npm run lint && npm run test && npm run build`) is mandatory —
success criterion 5.

</domain>

<decisions>
## Implementation Decisions

### Audit mechanism and depth (TEST-22)

- **D-101-01: Triage all ten phases first; deep-audit only what the triage flags.** Not
  `/gsd-validate-phase` ten times, and not one undifferentiated manual sweep. This is REQUIREMENTS'
  "measurement-first" instruction made operational: find out where the holes are before spending
  audit effort. The v4.0 precedent is that this finds substance in *some* phases, not all — 2 of 5
  there, both real (an untested `POS-05`, and a destructive `TRUNCATE` script with ~12 rejection
  branches and zero tests).
  — **Reversibility:** reversible — the triage pass is read-only measurement; nothing it produces
  constrains a later decision to go deeper.

- **D-101-02: The triage screen is "a named automated test exists and passes".** For each
  requirement in a phase: is there a test file plus a runnable command, does the file exist today,
  and does it pass? Missing, nonexistent, or red → flag the phase for the deep pass. Deliberately
  mechanical — it reads each phase's own SUMMARY/VERIFICATION artifacts against the live test tree
  and can fail honestly, without opening test bodies.
  **Explicitly NOT the screen:** re-deriving from requirement text what *ought* to be covered. That
  collapses triage into a mini-audit per phase and spends exactly the cost the triage bounds.

- **D-101-03: Deep-pass execution routes on the measured flag count — the rule is fixed now, the
  input is not.** ≤3 phases flagged → audited inline by the orchestrator. >3 flagged →
  `/gsd-validate-phase NN` per flagged phase (`gsd-nyquist-auditor`). The flag count is genuinely
  unknown today (0 to 10 are all plausible), so committing to a routing rule beats pretending to
  know the input.
  **Enabling fact:** `/gsd-validate-phase` now works on archived phases — gsd-core 1.12.0 fixed
  `init.phase-op`, which previously returned `phase_found: true` with a null `phase_dir` and made
  retroactive auditors report a completed phase as never executed. All ten phases live under
  `.planning/milestones/`, so this path was broken for this exact use until 1.12.0.

### The gap bar, and what happens below it (TEST-22)

- **D-101-04: A genuine gap is a requirement with ZERO automated coverage.** That is the only
  finding class that gets closed with a new test in this phase. Matches REQUIREMENTS' "genuine
  coverage holes" wording and is the bar CLAUDE.md's calibration rules point at.

- **D-101-05: Vacuity findings are named residuals, never closed gaps — but they ARE recorded.**
  The triage pass runs the tests, so a test that passes against anything is visible for free.
  Recording it costs nothing and satisfies success criterion 2's "named as a residual with a stated
  reason"; closing it would reopen the scope D-101-04 just bounded.
  **Why this class is called out at all:** it is where this project's real defects have come from.
  Phase 87's `truncate` assertion stayed green through the entire life of the bug it was meant to
  catch; Phase 99 found all four of Test E's fixtures ranking identically before and after the
  change; and on 2026-09-21 a CR-01 regression test passed against the unfixed component until it
  was red-checked. A vacuity residual is therefore a real finding filed at the right size — not a
  consolation prize.

- **D-101-06: The stopping rule is already decided upstream — restated here as binding, not
  re-opened.** One gap-closure round, then remaining findings are named residuals and the phase
  closes (CLAUDE.md calibration rule 2; success criterion 2). A second round needs a specific
  reason the operator approves. "The audit found one more thing" is not that reason.

### Audit outcome artifact (TEST-22)

- **D-101-07: Hybrid record — a full `VALIDATION.md` only where the deep pass ran and a gap was
  closed; a one-line outcome row in a ledger for every phase that came back clean.** This is
  literally what success criterion 1 offers ("either a new `VALIDATION.md` … or a written note"),
  and it makes the artifact work scale with what the audit finds rather than with ten.
  Format references: `93-VALIDATION.md` (the full compliant shape) and `91-VALIDATION.md` (the
  shape when `nyquist_compliant: false` is narrow and specific rather than a blanket gap).

- **D-101-08: The ledger lives at
  `.planning/phases/101-validation-backfill-planning-hygiene/101-VALIDATION-LEDGER.md`.**
  **Measured reason, not preference:** a top-level file (e.g. `.planning/v5.2-VALIDATION-BACKFILL.md`)
  is a new *tracked top-level* `.planning/` entry, and `archive-policy.test.sh` group 2 enumerates
  those from `git ls-tree HEAD .planning/` and requires a backtick-quoted classification row in
  CLAUDE.md for each one. It would red the suite — which gates `test-scripts`, which gates `deploy`
  in both workflows — the moment it was committed. Inside the phase directory it adds no top-level
  entry and archives with the phase at the v5.2 close.
  Rejected for a third reason: appending into STATE.md, which `state.record-session` machine-writes.

- **D-101-09: Correct `.planning/MILESTONES.md:126` — it is the last live copy of the wrong gap
  set.** REQUIREMENTS § Scope Notes says correcting the stale "79, 81, 82, 84, 85, 87 (86 partial)"
  note is part of TEST-22 and names STATE.md and PROJECT.md — **both of which were already corrected
  at v5.2 scoping** (STATE.md:155 and PROJECT.md:504 now carry the full ten). `MILESTONES.md:126`
  was missed and still reads the six. `REQUIREMENTS.md:100` also contains the six-phase string but
  is **correct as written** — it quotes the old set in order to describe the correction. Do not
  "fix" that one.

### Seed archival and the CLAUDE.md table (DOC-17)

- **D-101-10: `SEED-002` archives to `.planning/milestones/seeds/` — unversioned.** Mirrors the
  `.planning/milestones/quick/` precedent, and the same argument applies verbatim: the seed's own
  frontmatter already records `resolved: {milestone: v5.0, by: Phase 94 …}`, which is more precise
  than any directory name. It also sidesteps a real ambiguity that has no right answer — **v5.0
  resolved it, v5.2 archives it**, so neither `v5.0-seeds/` nor `v5.2-seeds/` is correct. (The
  `v4.4-sketches/` precedent, where the prefix records *when the directory was archived*, was
  considered and set aside for that reason.)
  — **Reversibility:** reversible — a `git mv` of one file plus its citations.

- **D-101-11: CLAUDE.md's classification table gets TWO seed rows, not one row with two verdicts.**
  One `.planning/seeds/` row (stays live — a dormant seed is unstarted work) and a second row for
  the resolved case naming the destination. Every other row in that table gives one verdict; a
  split-verdict cell would make the Verdict column non-atomic in a table whose entire purpose is
  handing a reader one answer without a judgment call.
  **Guard interaction, measured:** `archive-policy.test.sh` group 2 greps only for the
  backtick-quoted *entry path* inside the section — it never parses the Verdict text — so all three
  shapes were safe for the guard, and the choice is on readability grounds alone. The
  `.planning/seeds/` row must remain present regardless, because `SEED-001` keeps the directory
  alive and tracked.

- **D-101-12: `.planning/milestones/seeds/` needs NO classification row of its own.**
  `archive-policy.test.sh` enumerates **top-level** `.planning/` entries only; the destination sits
  under `.planning/milestones/`, which already has its own row ("stays live — it is the archive
  itself"). Adding a row for it would be harmless but is not required — do not let a planner infer
  one is missing.

- **D-101-13: Success criterion 4 is KNOWN-VACUOUS. Record it; do not engineer it into meaning
  something.** The criterion asks that "any live citation of the old `SEED-002` path is repointed in
  the same commit as the move, confirmed by a clean-checkout `doc-links.test.sh` run". **Measured:
  there are zero live path citations.** The only literal `seeds/SEED-002…` path in the repo is in
  `.planning/milestones/v5.0-phases/94-matches-view-rework/94-CONTEXT.md` — an archived file, and
  `doc-links.test.sh`'s scan set is CLAUDE.md, README.md, `.planning/ROADMAP.md`, `.planning/STATE.md`,
  `docs/*.md`, `.planning/todos/pending/*.md`, `.planning/seeds/*.md`, `.planning/quick/*.md`.
  The clean-checkout run should still be performed (it is cheap insurance against a citation added
  between now and execution), but it must be **reported as a vacuous pass**, not as evidence the
  repoint worked. The operator was offered the alternative — cite the new path from a scanned doc so
  the check bites — and declined it.

### Folded todo — CLAUDE.md gsd-core notes are one version stale (1.13.0 → 1.14.0)

- **D-101-14: Fold the mechanically-checkable half; the prose half becomes named residuals.**
  **In:** re-run `bash .planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh`
  (CLAUDE.md mandates this at every upgrade; it has never run on 1.14.0 — expect 10/10); re-check
  the REQUIREMENTS Status enum allowlist in `milestone.cjs`/`phase.cjs`; re-check the managed-hook
  hashes against `gsd-file-manifest.json`; re-probe `init.phase-op` on an archived phase; correct
  defect 2's count from "fifth version running" to **sixth** (1.9.1 → 1.14.0); add the
  `--files-removed` note (1.14.0's `gsd commit --files` **drops deletions**, which bites precisely at
  milestone close, where phase-archival commits must carry removals).
  **Out, as named residuals:** the line-number and prose rows — the phase-completion wall
  (`verify-work.md` / `transition.md`), the routing divergence (`next.md`), the 1.12.0/1.13.0
  "reports honestly" and "picks the right phase" claims, and `quick-tasks-migrate`.
  — **Reversibility:** reversible — documentation edits.

- **D-101-15: Never restamp an unverified claim as 1.14.0-verified.** Anything not actually
  re-checked against the installed tree must say so explicitly. The todo's own instruction applies
  and is adopted: where a claim no longer holds, **delete the overclaiming sentence — do not reword
  it into something vaguer that survives the next round**. Verify against the installed tree, never
  the changelog or issue tracker: two of these defects have already produced a false "looks fixed"
  signal from tracker-reading alone.

### Claude's Discretion

- The triage pass's own output format, and whether it is a scratch artifact or folded straight into
  the ledger.
- The ledger's row shape and column set (it is a new file, parsed by nothing — no `TABLE_SCHEMAS`
  registry entry exists or should be added).
- Test names, file placement, and framework choice for any gap actually closed.
- Whether the three v5.0-era phases (92, 94, 95) are triaged before or after the v4.2/v4.3 group —
  no ordering dependency exists.
- The exact wording of the two CLAUDE.md seed rows, provided each gives one verdict and the
  backtick-quoted `.planning/seeds/` string survives.

### Folded Todos

- **`.planning/todos/pending/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md`** — CLAUDE.md's
  "Claude Code / GSD Setup" section is pinned to gsd-core 1.13.0 while the installed toolchain is
  1.14.0, so every "re-verified against 1.13.0" claim and every workflow line-number citation is one
  version stale. Folded at **partial** depth per D-101-14/D-101-15. Its own `do_at` said "the v5.2
  milestone close, or immediately after the next `/gsd-update`, whichever comes first" — doing the
  mechanical half here means the close inherits a smaller, explicitly-scoped remainder rather than
  the whole table. The todo is **not** closed by this phase unless the residuals are also cleared;
  the planner should expect it to stay in `pending/` with its status updated.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase scope and requirements
- `.planning/ROADMAP.md` § Phase 101 (`:128-149`) — goal, the five success criteria, `**Requirements**: TEST-22, DOC-17`. No `**UI hint**` line: this is not a UI phase.
- `.planning/REQUIREMENTS.md` — TEST-22 (`:21`), DOC-17 (`:25`), and § Scope Notes (`:99-111`) for the re-derived gap set and the measurement-first instruction. § Out of Scope (`:43-49`) names the gsd-core monitor todo and further `failsafe-binding.test.sh` paydown as excluded.
- `.planning/PROJECT.md` § Current Milestone (`:48-69`) — the same scope from the milestone side.

### The ten phases under audit (all archived)
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/`
- `.planning/milestones/v4.2-phases/81-backend-hygiene/`
- `.planning/milestones/v4.2-phases/82-frontend-ux-fixes/`
- `.planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/`
- `.planning/milestones/v4.3-phases/84-failsafe-binding-it-quarantine/`
- `.planning/milestones/v4.3-phases/85-ci-wiring-integrity/`
- `.planning/milestones/v4.3-phases/87-frontend-fixes/`
- `.planning/milestones/v5.0-phases/92-stats-page-defaults-mobile-readability/`
- `.planning/milestones/v5.0-phases/94-matches-view-rework/`
- `.planning/milestones/v5.0-phases/95-failsafe-corpus-paydown/`

**Confirmed by measurement 2026-09-21: none of these ten contains a `VALIDATION.md`.** The set in
REQUIREMENTS is correct as written; do not re-derive it or "correct" it back to six.

### VALIDATION.md format references
- `.planning/milestones/v5.0-phases/93-player-facing-tournament-access/93-VALIDATION.md` — the full `nyquist_compliant: true` shape, including a retroactive reconstruction note (State B) and a Manual-Only table with executed measurements rather than IOUs.
- `.planning/milestones/v4.4-phases/91-planning-hygiene-archive-policy-execution/91-VALIDATION.md` — the shape when `nyquist_compliant: false` is **narrow and specific**, with `reconstructed_from: artifacts` in frontmatter. Also records that its guard was observed failing on each negative case, and that a working-tree run is not evidence.

### Guards this phase must not break
- `scripts/__tests__/archive-policy.test.sh` — group 2 enumerates tracked **top-level** `.planning/` entries via `git ls-tree HEAD .planning/` and requires a backtick-quoted row in CLAUDE.md's table, accepting a `<vX.Y>` placeholder spelling. Constrains D-101-08 and D-101-11/12.
- `scripts/__tests__/doc-links.test.sh` — `SCAN_FILES` and `ALLOW_ABSENT` decide what "live citation" means; the archived `94-CONTEXT.md` is outside the scan set. Constrains D-101-13.
- `CLAUDE.md` § Planning Directory Archive Policy (`:200` is the current `.planning/seeds/` row) — the table DOC-17 amends.

### Project rules that bound this phase
- `CLAUDE.md` § Testing & Verification — the calibration rules (one gap-closure round; a guard may not outgrow what it guards; don't build a checker for the checker) and the mandatory frontend gate if a closed gap touches `frontend/`.
- `CLAUDE.md` § Planning Directory Archive Policy, close procedure step 4 — **run `doc-links.test.sh` in a throwaway `git worktree`, not the working tree.** Phase 91 shipped a citation that read 6/0 locally and 5/1 in a clean checkout, past both an executor verify step and a code review.

### The folded todo
- `.planning/todos/pending/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md` — the 10-row verification table, the `do_at` rationale, and the "not in scope: filing upstream" boundary.
- `.planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh` — the sweep CLAUDE.md mandates at every upgrade; unrun on 1.14.0.

### Stale-note corrections
- `.planning/MILESTONES.md:126` — the last live copy of the wrong six-phase set (D-101-09).
- `.planning/STATE.md:155-158` and `.planning/PROJECT.md:504` — **already correct**; do not re-edit.
- `.planning/REQUIREMENTS.md:100` — contains the six-phase string **correctly**, as a quotation describing the correction. Leave it.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **Two worked `VALIDATION.md` exemplars** covering both outcomes this phase will produce — a clean
  `true` (93) and a narrow, justified `false` (91). Neither needs to be invented.
- **36 `VALIDATION.md` files already exist** across `.planning/milestones/`, so the convention,
  frontmatter lifecycle (`draft` → `validated`, plus `nyquist_compliant`) and section order are
  established.
- **`/gsd-validate-phase` + `gsd-nyquist-auditor` exist and now resolve archived phase dirs**
  (gsd-core ≥ 1.12.0), which is what makes D-101-03's >3 branch viable at all.
- **`83-audit-count-sweep.sh` is a ready-made regression check on upstream**, not a proof of a local
  patch — it exits 0 only if `countReal` still adds the sentinel back in.

### Established Patterns
- **Guards here decide by parsing or by enumeration from `git ls-tree`, never by `ls`** — using the
  filesystem instead of the index is the exact mistake that shipped Phase 91's defect.
- **A vacuous check is treated as a defect class in this repo, not a nuisance** — `doc-links.test.sh`
  carries a non-vacuity floor, and `failsafe-binding.test.sh`'s corpus asserts exact offender sets
  rather than `>= 1` precisely to avoid passing for the wrong reason. D-101-05 and D-101-13 are the
  same instinct applied to this phase's own outputs.
- **Nuance goes in a footnote beneath a table, never in a parsed cell or a new column** (CLAUDE.md,
  twice: the `TABLE_SCHEMAS` registry and the REQUIREMENTS Status enum).

### Integration Points
- `CLAUDE.md` § Planning Directory Archive Policy — the two new seed rows (D-101-11).
- `.planning/milestones/seeds/` — new directory, created by the `git mv` (D-101-10).
- `.planning/phases/101-…/101-VALIDATION-LEDGER.md` — new file (D-101-08).
- Zero-to-ten new `VALIDATION.md` files in **archived** phase directories under
  `.planning/milestones/` — writing into the archive retroactively is intended here.
- `.planning/MILESTONES.md:126` — one-line correction.
- **No backend, no frontend, no schema change expected — V16 stays free.** A closed gap may
  nonetheless land a test in `frontend/` or `backend/`, which is the only path by which this phase
  touches application code.

</code_context>

<specifics>
## Specific Ideas

- **The operator folded a todo against the recommendation, knowingly.** The CLAUDE.md-staleness item
  was presented as "None — record as reviewed (Recommended)" on the grounds that v5.2's scope is
  fixed at five requirements; the operator folded it anyway. It is CLAUDE.md hygiene sitting beside
  DOC-17's CLAUDE.md hygiene, so the pairing is coherent — but it makes this a three-deliverable
  phase and that is recorded in the domain boundary rather than left implicit.
- **Every recommendation offered in this discussion was accepted**, including three where the
  recommendation was the *narrower* option (the zero-coverage gap bar, the hybrid artifact, the
  mechanical-half fold). The phase is therefore scoped at the bounded end of every axis that was
  discussed — worth knowing if execution later feels thin: that is the decision, not a drift.
- **Measured dev/tooling state at discussion time:** gsd-core **1.14.0** installed; `.planning/config.json`
  is `mode: interactive`, `research: false`, `nyquist_validation: true`, `use_worktrees: false`;
  three todos in `pending/`, all `resolves_phase: null`; no `.planning/codebase/*.md` maps exist, so
  there is no map set for a researcher to lean on.

</specifics>

<deferred>
## Deferred Ideas

- **Making success criterion 4 non-vacuous** by citing `.planning/milestones/seeds/SEED-002…` from a
  doc inside `doc-links.test.sh`'s scan set, so the clean-checkout run actually proves the repoint.
  Offered and declined (D-101-13) — recorded rather than lost, since a future seed archival faces
  the identical question.
- **Vacuity findings surfaced by the triage pass** — named as residuals in this phase (D-101-05),
  not closed. If the count turns out large, that is its own scoping conversation for a later
  milestone, not a second round here.
- **TEST-F1** (§ Future Requirements) — keep writing a `VALIDATION.md` per phase going forward. A
  habit enforced at phase close, explicitly *not* a gate installed by this phase.
- **The prose/line-number half of the folded todo** — the phase-completion wall, the routing
  divergence, and the three "fixed upstream" claims, all still unverified against 1.14.0
  (D-101-14). Stays in `pending/`.

### Reviewed Todos (not folded)
- `.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — matched
  at 0.6 on generic keywords only. **Not folded:** named explicitly in REQUIREMENTS § Out of Scope
  for v5.2 ("nothing actionable today, standing monitor only"). Same disposition Phases 96, 98, 99
  and 100 each recorded.
- `.planning/todos/pending/2026-09-21-tradingcard-guard-reset-effect-order-wr-02.md` — matched at
  0.6 on generic keywords only. **Not folded:** a dormant frontend defect in `PlayerTradingCard.tsx`
  with no relation to TEST-22 or DOC-17; folding it would pull application code into a
  planning/testing phase. Filed 2026-09-21 from the Phase 100 review's WR-02.

</deferred>

---

*Phase: 101-Validation Backfill & Planning Hygiene*
*Context gathered: 2026-09-21*
