# Phase 88: Guard Portability — yq v5 Escape Hatch - Context

**Gathered:** 2026-09-01
**Status:** Ready for planning

<domain>
## Phase Boundary

Widen `require_parser()` in `scripts/__tests__/failsafe-binding.test.sh` so a `yq` major-version
bump cannot turn the suite into `exit 1` in every environment before a single assertion runs —
which today would block **both** deploy workflows on a `brew upgrade` or a runner-image refresh.

The fix **widens** the accepted parser set; it never removes the check. A parser that cannot do
what this suite needs must still be RED, in every environment, with no `CI` conditional and no
skip branch.

Satisfies **TEST-15**. Sequenced first in v4.4 because it protects the guard suite Phase 89 edits
next.

**Not in this phase:** the bypass-corpus precision work (TEST-16/17), the per-file proportionality
rule (TEST-18), NR-87-01 (TEST-19). All four are Phase 89.

</domain>

<decisions>
## Implementation Decisions

### Acceptance rule — how `require_parser()` decides a yq is usable

- **D-88-01:** Keep the mikefarah-identity half of the banner check
  (`grep -qF 'github.com/mikefarah/yq'`) unchanged. Replace **only** the
  `grep -qE 'version v4\.'` half with a **capability probe**. Version-agnostic by construction:
  it survives v5, v6, and a v4 point release that removes a feature, and it never needs editing
  again when a major ships. — **Reversibility:** reversible — a self-contained edit to one ~24-line
  function with no callers outside its own file.
- **D-88-02:** The probe covers **only the constructs whose failure mode is a wrong answer rather
  than an error**: `-p=xml -o=json`, `select(type == "!!map")`, and `-e` exit-code semantics.
  Deliberately excludes `keys` / `sort` / `join` / `flatten` / `contains` — those crash loudly on
  a semantics change rather than returning a plausible-but-wrong value, so the suite's own
  assertions already catch them. Target ~15 lines.
  - **This is a deliberate trim.** "Full expression coverage" was chosen first, then cut on the
    grounds that re-stating every query the suite makes is a checker for the checker
    (CLAUDE.md calibration rule 5) at ~40 lines for protection the suite already has.
- **D-88-03:** On probe failure, **hard fail (`exit 1`) with an actionable message** naming which
  probe failed, what it got vs. expected, and the recovery (pin a known-good yq). No warn-and-
  continue: a silently-wrong verdict about the deploy gate is the exact failure this suite exists
  to prevent. No env escape hatch (e.g. `FAILSAFE_YQ_SKIP_PROBE`) — that is owner-sabotage surface
  under calibration rule 1, and the deploy gate is the last place it belongs.
- **D-88-04:** The existing absence branch (`command -v yq`) and its discipline are untouched —
  no `CI` conditional, no skip path, RED everywhere.

### Proving it works — no yq v5 exists to install

- **D-88-05:** **There is nothing to install.** Verified 2026-09-01: `brew info yq` reports stable
  `4.53.6` (the latest mikefarah release), and `brew search /^yq/` returns exactly one formula —
  no v5, no versioned `yq@N`. The roadmap's "or an equivalent stand-in" wording is therefore the
  operative half of criterion 1.
- **D-88-06:** The stand-in is a **`mktemp` PATH shim**: a ~3-line script named `yq` that prints a
  mikefarah **v5** banner for `--version` and `exec`s the real installed v4 for everything else,
  placed first on `PATH` for a single command. It cannot disturb the installed yq and nothing
  enters the repo.
- **D-88-07:** The shim proof is a **one-off manual check recorded in `88-VERIFICATION.md`**, not
  a durable test in the suite. Follows the precedent the v4.4 roadmap already set for Phase 89's
  own load-bearing check ("one-off manual check recorded in VERIFICATION.md, using a `mktemp`
  copy, never committed"). A durable version would be a checker for the checker in the one file
  this milestone is trying to shrink.
- **D-88-08:** **Three captured runs** must appear in `88-VERIFICATION.md`, all built the same way:
  1. **v5-banner shim → full suite green.** Must reach `=== FAILSAFE-BINDING PASSED ===` with the
     *same assertion count* as under real v4 — proving the preflight accepted it **and** every
     downstream assertion still ran. Preflight passage alone is not sufficient; criterion 1 says
     "runs its real assertions".
  2. **Empty PATH (no yq at all) → `exit 1`** before any assertion — the absence branch fires.
  3. **kislyuk-style banner shim → `exit 1`** before any assertion — the identity branch fires.

  Runs 2 and 3 are the evidence for success criterion 2 (still fails closed). Real captured
  output, never a hand-written transcript — the Phase 87 CR-01 lesson.

### Line budget

- **D-88-09:** **No funding deletion in this phase.** The ~15 probe lines are taken as a
  deliberate exceedance of CLAUDE.md's 6,027 ceiling. Deleting `[self] D-08` to pay for them was
  offered and declined — it is an unrelated change and belongs to Phase 89's remit.
- **D-88-10:** The cap question is **deferred to Phase 89 (TEST-18)**, which replaces the single
  global line number with per-file proportionality and makes the stale figure moot.
- **D-88-11:** CLAUDE.md **calibration rule 3 gets a one-line pointer** stating that the ceiling is
  knowingly exceeded by this phase's yq portability probe and is superseded by Phase 89's per-file
  rule. Keeps the doc honest for the one phase in between and hands Phase 89 an explicit thread.

### Doc sweep — every claim that becomes false

- **D-88-12:** Sweep **all four surfaces**, because each is a live claim a reader would act on:
  - `CLAUDE.md` §82 and §99 — "mikefarah `yq` v4" wording.
  - `scripts/__tests__/README.md` — 5 mentions (lines ~185, 210, 335, 351, 399–403).
  - `.github/workflows/ci-cloudrun.yml` and `ci-railway.yml` — the comment block above the
    `Verify psql, pg_dump and yq are on PATH` step (lines ~81–89 in both).
- **D-88-13:** CLAUDE.md's **limitation item 4 is REMOVED and the list renumbered**, not rewritten
  in place. That list is titled "What this guard structurally cannot cover — these are permanent,
  not open work items"; an entry that got fixed does not belong in it, and leaving a rewritten
  stub teaches the wrong lesson about what the list contains. The history lives in `88-SUMMARY.md`
  and `MILESTONES.md`. — **Reversibility:** reversible — prose only.
- **D-88-14:** Clear the **`yq` v5 entry from STATE.md's "Open Gaps Carried Forward"** (currently
  its top item) — this phase resolves it.
- **D-88-15:** Strike the **"Caution — price this separately and consider doing it FIRST"** section
  from `.planning/todos/pending/2026-08-31-failsafe-guard-outgrew-what-it-guards.md`, but leave the
  todo itself **pending** — it also carries TEST-16/17/18 and is `resolves_phase: 89`. Without the
  strike, Phase 89's planner reads a live instruction to do work already shipped.
  - Note: a phase that goes through `/gsd-verify-work` does **not** close its own todos
    (CLAUDE.md), so nothing here moves automatically either way.

### Constraints that bound every decision above

- **D-88-16:** Success criterion 3 is a hard constraint: **no change to the surrounding preflight
  ordering** and no change to how either workflow gates `test-scripts`. The workflow edits in
  D-88-12 are **comment text only**.
- **D-88-17:** `failsafe-binding.test.sh` pins its own assertion count against
  `scripts/__tests__/README.md` via `verify_own_assertion_count`. The probe is preflight, not an
  assertion, so **the count should not move** — if a plan adds any `assert_*` call, the README
  figure must be updated in the same change or the suite self-fails.

### Claude's Discretion

- Exact probe fixture content, variable naming, and error-message wording inside `require_parser()`.
- Exact placement of the ~15 probe lines within the existing preflight block.
- Wording of the CLAUDE.md one-line pointer (D-88-11) and the reworded v4→version-agnostic prose.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### The subject under change
- `scripts/__tests__/failsafe-binding.test.sh` lines 46–102 — the D-08 parser preflight:
  `require_parser()` (57–80, the function this phase edits) and `require_perl()` (92–100, its
  sibling, untouched but the model for the "no CI conditional, no skip branch" discipline).
- `scripts/__tests__/_helpers.sh` lines 166–200 — `verify_own_assertion_count`, the README-pinned
  assertion-count self-check that constrains D-88-17.
- `scripts/__tests__/README.md` §§ around lines 185, 210, 335, 351, 399–410 — the suite's own
  prerequisite documentation, and the file carrying the assertion-count figures.

### Governing rules
- `CLAUDE.md` § "Testing & Verification" → "Calibration" rules 1, 3 and 5 — accident-vs-sabotage
  test, the 6,027 proportionality ceiling and its R-86-01-a exceedance precedent, and "don't build
  a checker for the checker". Rules 3 and 5 are what trimmed D-88-02 and shaped D-88-09/10/11.
- `CLAUDE.md` § "The TEST-08 guard … how to extend it" and § "What this guard structurally cannot
  cover" item 4 — item 4 is the claim this phase falsifies and removes (D-88-13).
- `CLAUDE.md` § "Temp / scratch files — never in the repo root" — binds the D-88-06 shim to the
  session scratchpad or `local/`, never the repo.

### Phase scope and requirements
- `.planning/ROADMAP.md` § "Phase 88: Guard Portability — yq v5 Escape Hatch" — goal and the three
  success criteria.
- `.planning/REQUIREMENTS.md` → TEST-15 (this phase) and TEST-16/17/18/19 (Phase 89, explicitly
  out of scope here).
- `.planning/STATE.md` § "Open Gaps Carried Forward" — the top entry D-88-14 clears.

### Precedent for the method
- `.planning/todos/pending/2026-08-31-failsafe-guard-outgrew-what-it-guards.md` § "Caution — price
  this separately and consider doing it FIRST" — the origin analysis for TEST-15; the section
  D-88-15 strikes.
- `.planning/milestones/v4.3-phases/87-frontend-fixes/87-REVIEW.md` (CR-01) and `87-LEARNINGS.md`
  — the reasoning-instead-of-measurement failure that D-88-08's "real captured output" rule exists
  to avoid.

### Files the doc sweep touches
- `.github/workflows/ci-cloudrun.yml` lines ~81–89 and `.github/workflows/ci-railway.yml` lines
  ~81–89 — comment text only (D-88-16).

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **`require_perl()`** (`failsafe-binding.test.sh:92–100`) — the sibling preflight. Same shape the
  edited `require_parser()` should keep: fail-closed, actionable message, no `CI` conditional.
- **The suite's own yq expressions** (lines 161–570) are the source for choosing what the probe
  covers. `-p=xml -o=json` (161), `select(type == "!!map")` (226, 249, 364), and `yq -e` exit-code
  use (309, 341, 356, 364) are exactly the three constructs D-88-02 probes.
- **`mktemp`-fixture technique** already used throughout the file by `BYPASS_CORPUS` /
  `HEALTHY_CORPUS` — the same discipline (derive into `mktemp`, never commit) applies to the
  D-88-06 PATH shim.

### Established Patterns
- **D-08 (parse, never text-match)** — the probe must not weaken this. It validates the *parser*,
  not the pom/workflow documents, so it is outside D-08's subject and the `[self] D-08` assertion
  is unaffected.
- **Fail-closed everywhere, no CI conditional** — `require_parser()` and `require_perl()` both
  document this explicitly. D-88-03 preserves it.
- **README-pinned assertion counts** — every suite in `scripts/__tests__/` self-checks its count
  against `README.md`. See D-88-17.

### Integration Points
- `failsafe-binding.test.sh` is the **only** consumer of `yq` in `scripts/` — verified 2026-09-01;
  the `csv-cleanup.test.sh` grep hit is the word "Nyquist", not a yq call. Blast radius is one
  function in one file.
- Both CI workflows' `test-scripts` job runs this suite and verifies `yq --version` in a preceding
  step. That step's *behaviour* is unchanged (D-88-16); only its comment text is swept.

</code_context>

<specifics>
## Specific Ideas

- **Local environment, verified 2026-09-01:** `yq (https://github.com/mikefarah/yq/) version v4.53.6`.
  `brew info yq` → stable `4.53.6`; `brew search /^yq/` → one formula. No v5 exists to install and
  no versioned `yq@N` formula exists to fall back to.
- **The shim shape** the user accepted: a script named `yq` on a `mktemp` dir prepended to `PATH`,
  printing a v5-shaped mikefarah banner on `--version` and `exec`-ing the real binary otherwise.
  Three variants needed (v5 banner, kislyuk banner, plus an empty-PATH run with no shim at all).
- **The trim that defines D-88-02** in the user's framing: probe the constructs that can *silently
  lie*, not the ones that *crash loudly*.

</specifics>

<deferred>
## Deferred Ideas

- **R-88-01 (named residual): the probe's own load-bearingness is unmeasured.** A fourth shim —
  valid mikefarah v5 banner, but wrong answers to the probe queries — was offered and declined.
  Without it, nothing demonstrates the probe rejects a parser that lies rather than merely passing
  on every input. This is the same "is the new assertion actually doing work" question the roadmap
  demanded a one-off check for on Phase 89's per-id assertion. Recorded, not acted on.
- **Full expression coverage in the probe** — probing every yq construct the suite uses
  (`keys`/`sort`/`join`/`flatten`/`contains`). Cut under calibration rule 5. Revisit only if a
  real future major is observed to change one of those semantics.
- **Durable in-suite test for the version widening** (a permanent shim-based test case). Cut under
  D-88-07. Revisit only if the widening is ever silently reverted.
- **Deleting `[self] D-08` to fund lines** — offered as the funding route for D-88-09 and declined
  as out of remit. It remains a live candidate for Phase 89, where CLAUDE.md already documents it
  as name-shaped, missing 5 of 8 tested spellings, and explicitly not the durable guarantee.

### Reviewed Todos (not folded)

All three pending todos matched Phase 88 at score 0.6 on generic keywords only, and all three are
already mapped elsewhere in the v4.4 roadmap. None folded — doing so would be scope creep.

- `2026-08-31-failsafe-guard-outgrew-what-it-guards.md` — covers TEST-16/17/18, `resolves_phase: 89`.
  Only its yq "Caution" section is touched here, per D-88-15; the todo stays pending.
- `2026-08-31-archive-all-finished-artifacts-under-milestones.md` — DOC-14/15/16, Phase 91.
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — gsd-core defect 2, standing
  monitor only per the 2026-08-22 operator decision; not a v4.4 work item at all.

</deferred>

---

*Phase: 88-Guard Portability — yq v5 Escape Hatch*
*Context gathered: 2026-09-01*
