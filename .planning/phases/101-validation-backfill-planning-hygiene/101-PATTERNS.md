# Phase 101: Validation Backfill & Planning Hygiene - Pattern Map

**Mapped:** 2026-09-21
**Files analyzed:** 6 concrete artifacts (+ 0–10 conditional `VALIDATION.md` files, count unknown until triage runs) + 0–N conditional gap-closure test files
**Analogs found:** 6 / 6 concrete artifacts; the conditional artifacts (VALIDATION.md backfills, gap-closure tests) have analogs identified but cannot be counted until the triage pass (D-101-01/02/03) runs

**Orientation note (per the pattern-mapping brief):** this phase produces planning/testing artifacts —
markdown files, a bash guard's data table, a `git mv`, a one-line prose correction — not application
code. There is no controller/service/component classification that applies meaningfully here. The
table below substitutes "artifact type" for "role" and "backfill vs. amendment vs. move vs.
correction" for "data flow," which is the closest honest mapping onto the requested schema.

## File Classification

| New/Modified File | Artifact Type | Data Flow (closest fit) | Closest Analog | Match Quality |
|---|---|---|---|---|
| `.planning/milestones/{vX.Y}-phases/{NN}-{slug}/{NN}-VALIDATION.md` (0–10 files, one per triage-flagged phase where a gap is closed) | retroactive validation record | batch/transform (reconstruct-from-artifacts) | `.../93-VALIDATION.md` (compliant shape) and `.../91-VALIDATION.md` (partial/exempt shape) | exact — both are the named canonical refs |
| `.planning/phases/101-validation-backfill-planning-hygiene/101-VALIDATION-LEDGER.md` | new ledger, one row per clean (non-flagged) phase | batch/transform | none — CONTEXT.md and the brief both say so explicitly | no analog |
| `CLAUDE.md` § Planning Directory Archive Policy, classification table | table amendment (2 new rows) | CRUD (append rows to existing closed enumeration) | the table's own existing rows, esp. the `.planning/quick/` row (unversioned-bucket precedent) and the `.planning/seeds/` row (row being split) | exact — same file, same table |
| `.planning/seeds/SEED-002-global-matches-view-rework.md` → `.planning/milestones/seeds/SEED-002-global-matches-view-rework.md` | file move (`git mv`) | file-I/O | `.planning/quick/*` → `.planning/milestones/quick/*` archival precedent (unversioned bucket) | exact — cited directly in D-101-10 |
| `.planning/MILESTONES.md:126` | one-line prose correction | transform (text substitution) | `.planning/STATE.md`'s already-corrected sibling sentence (same correction, already applied) | exact — same correction, different file |
| `.planning/todos/pending/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md` + CLAUDE.md § Claude Code / GSD Setup | todo status update + prose edits (partial fold) | transform | the todo's own "Solution" section (steps 1–4) is the spec; `83-audit-count-sweep.sh` is the mechanical check it names | exact |
| 0–N new test files closing genuine coverage gaps (frontend/backend/scripts, count unknown until triage) | test | varies by gap found | `scripts/__tests__/_helpers.sh` (bash idiom), `scripts/__tests__/archive-policy.test.sh` (recent bash guard example), existing `*Test.java`/`*.test.tsx` per CLAUDE.md's canonical CRUD/frontend patterns | role-match, pending triage output |

## Pattern Assignments

### `{NN}-VALIDATION.md` backfills (0–10 files)

**Analogs:** `.planning/milestones/v5.0-phases/93-player-facing-tournament-access/93-VALIDATION.md`
(`nyquist_compliant: true` shape) and
`.planning/milestones/v4.4-phases/91-planning-hygiene-archive-policy-execution/91-VALIDATION.md`
(`nyquist_compliant: false`, narrow/specific shape).

**Frontmatter — exact key set, both files, same order:**
```yaml
---
phase: "93"                    # or "91" — always a quoted string, not bare number
slug: "player-facing-tournament-access"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true        # or false
wave_0_complete: true
created: "2026-09-12"
---
```
91 additionally carries one extra frontmatter key **only when the file is a retroactive
reconstruction** (both of these ten phases are, so every backfill in this phase needs it):
```yaml
reconstructed_from: artifacts   # State B — no VALIDATION.md existed; rebuilt from 2 PLAN/SUMMARY pairs + 91-VERIFICATION.md
```
Adjust the comment to name what was actually available for each of the ten phases (PLAN/SUMMARY
count, VERIFICATION.md presence, etc.) — do not copy 91's "2 PLAN/SUMMARY pairs" verbatim.

**Section order — identical in both files, and both open with a "why compliant/non-compliant"
paragraph before the first `##` heading:**
1. `# Phase {N} — Validation Strategy` + `> Per-phase validation contract...` byline
2. Un-headed lead paragraph stating the reconstruction state (State B) and the compliance verdict in plain language — this is where 93 says "no MISSING and no PARTIAL requirements" and 91 says "narrow and specific, not a blanket gap"
3. `## Test Infrastructure` — a `| Property | Value |` table: Framework, Config file, Quick run command, Full suite command, Estimated runtime (91 adds a CI wiring row; include it if the closed gap touched a CI-wired suite)
4. `## Sampling Rate` — prose, not a table; states the actual post-commit/post-wave cadence used
5. `## Per-Task Verification Map` — a `| Task ID/Plan | ... | Requirement | ... | Automated Command | File Exists | Status |`-shaped table (93's exact header: `Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status`; 91's is task/requirement/automated-verification/status, thinner because it has fewer rows). Status legend line below the table: `*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*` in 93.
6. `## Wave 0 Requirements` (93) or folded into the per-task table (91) — state plainly if nothing was needed, as 93 does: "Existing infrastructure covers all phase requirements. No framework install, no new config, no test stubs were needed."
7. `## Manual-Only Verifications` / `## Manual-Only` — a table: `| Behavior/Item | Requirement | Why Manual | Test Instructions |`. **Both files justify manual-only status with a structural reason** (jsdom has no layout engine; a gitignored directory makes an absence-assertion vacuous), never "didn't get to it." 91's row for the gitignored-directory case is the exact idiom to reuse if a backfill needs to record a similarly-structural manual-only gap.
8. `## Validation Audit {date}` (91 only, when a gap was actually closed this pass) — a `| Metric | Count |` table: Gaps found, Resolved, Escalated, plus one paragraph narrating the first red run and its fix commit.
9. `## Validation Sign-Off` / `## Sign-Off` — checklist (`- [x]`) mirroring the Nyquist gate criteria (automated verify coverage, sampling continuity, Wave 0, no watch-mode flags, feedback latency, frontmatter flag set), ending with `**Approval:** {validated/approved} {date}` — 91 appends `— PARTIAL (nyquist_compliant: false, scoped to the one manual-only ... clause named above)`.

**Divergence to note explicitly when picking a template:** 93 has no `reconstructed_from` key in the
excerpt shown to the planner's brief but its lead paragraph says "Reconstructed retroactively from
phase artifacts (State B..." — i.e. both files describe the same State-B reconstruction in prose,
but only 91 promotes it into frontmatter. **Use 91's frontmatter form for all ten backfills in this
phase** (`reconstructed_from: artifacts`), since every one of them is a State-B reconstruction with
zero exception — CONTEXT.md confirms none of the ten has a VALIDATION.md today.

**Deep-audit-only:** this template applies **only to phases the triage flags AND where a gap gets
closed** (D-101-07). A phase that comes back clean from triage does NOT get a VALIDATION.md — it
gets one ledger row instead (see below). Do not default to writing all ten.

---

### `101-VALIDATION-LEDGER.md`

**No analog** — CONTEXT.md and the pattern-mapping brief both say so plainly rather than inventing
one. Left to planner/executor discretion per CONTEXT.md's "Claude's Discretion" section: "The
ledger's row shape and column set (it is a new file, parsed by nothing — no `TABLE_SCHEMAS` registry
entry exists or should be added)."

**Constraints that do apply, extracted from CONTEXT.md and adjacent guard code (not from a file
analog):**
- Location is fixed: `.planning/phases/101-validation-backfill-planning-hygiene/101-VALIDATION-LEDGER.md` (D-101-08) — inside the phase directory specifically *because* a top-level `.planning/` file would trip `archive-policy.test.sh` group 2's closed enumeration (see excerpt below) the moment it was committed.
- It is parsed by nothing — confirm no `TABLE_SCHEMAS` entry should be added (CLAUDE.md's "GSD parses these planning tables" section is the reason this constraint exists at all: `gsd-core/bin/lib/markdown-table.cjs` matches tables by exact header; since this is not one of the four registered tables, any header shape is safe, but do not accidentally reuse one of the four registered headers verbatim, which would make this table falsely matchable).
- One row per phase that triage found clean (D-101-02's "named automated test exists and passes" screen) — the natural minimum columns, inferred from D-101-02's own screen definition, are: phase number/slug, requirement(s) checked, test file(s) found, pass/fail, one-line note. A vacuity finding (D-101-05) belongs in this ledger too, as a named residual row, not as a separate document.
- Reasonable analog for *prose style only* (not structure): 91-VALIDATION.md's `## Validation Audit 2026-09-07` metrics table (`| Metric | Count |`) is the closest existing shape for a roll-up-style table if the ledger wants a summary row at the top.

---

### `CLAUDE.md` § Planning Directory Archive Policy — classification table amendment

**Analog:** the table itself, `CLAUDE.md:194-208` (read in full above).

**Exact row being split (D-101-11), current state at `CLAUDE.md:200`:**
```
| `.planning/seeds/` | stays live | A dormant seed is *unstarted* work, not finished work — this is how `/gsd-new-milestone` surfaces it for reconsideration. Do not archive a seed just because it is currently dormant. |
```
This row **must remain present, unedited in its backtick-quoted path**, because `SEED-001` keeps the
directory alive and tracked (D-101-11 says so explicitly) — the guard excerpt below requires the
literal path to still appear.

**New second row to add**, following the exact `| \`path\` | verdict | why | ` shape every other row
uses (one verdict per row, per D-101-11's "non-atomic Verdict column" rule) — model it directly on
the `.planning/quick/` row's "archive, unversioned, here's the precedent and the frontmatter
provenance" phrasing:
```
| `.planning/quick/` | archive | Into `.planning/milestones/quick/` the moment each quick task's SUMMARY is written — a quick task is finished as a property of itself, not of the milestone around it, so nothing waits for a milestone close. See "Two divergences from gsd-core" below for why the destination is unversioned. |
```
The new seed row should name the destination path (`.planning/milestones/seeds/`), state that it is
unversioned like `.planning/milestones/quick/`, and reference the seed's own `resolved:` frontmatter
as the provenance record (mirrors the quick-task row's "the row's descriptive text is a useful
standing record" reasoning) — the exact wording is explicitly left to the planner
("Claude's Discretion": *"The exact wording of the two CLAUDE.md seed rows, provided each gives one
verdict and the backtick-quoted `.planning/seeds/` string survives"*).

**Per D-101-12, do NOT add a row for `.planning/milestones/seeds/` itself** — it sits under
`.planning/milestones/`, which already has its own "stays live — it is the archive itself" row, and
`archive-policy.test.sh` group 2 only enumerates **top-level** `.planning/` entries.

**The binding guard shape (`scripts/__tests__/archive-policy.test.sh:71-100`, Group 2):**
```bash
MISSING_ENTRIES=0
while IFS=$'\t' read -r type path; do
  [[ -z "${path}" ]] && continue
  needle="${path}"
  [[ "${type}" == "tree" ]] && needle="${path}/"
  needle_generic="$(sed -E 's/v[0-9]+\.[0-9]+/<vX.Y>/g' <<< "${needle}")"
  if grep -qF -- "\`${needle}\`" <<< "${SECTION}" \
     || grep -qF -- "\`${needle_generic}\`" <<< "${SECTION}"; then
    :
  else
    echo "  FAIL: tracked entry not classified in CLAUDE.md's table: ${needle}"
    MISSING_ENTRIES=$((MISSING_ENTRIES + 1))
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
done < <(git ls-tree HEAD .planning/ | awk '{print $2"\t"$4}')
```
Concretely: this walks `git ls-tree HEAD .planning/` (**tracked state, never `ls`** — a tree entry
gets a trailing `/` appended before matching), and for every resulting path requires a
backtick-quoted literal OR its `<vX.Y>`-placeholder-generalized form to appear somewhere inside the
`## Planning Directory Archive Policy` section text. Since `.planning/seeds/SEED-002-...` is a file
under the already-covered `.planning/seeds/` tree entry (not a new top-level entry itself — only
`.planning/seeds/` as a directory is top-level), moving `SEED-002` out of `.planning/seeds/` does
**not** require any table edit on the guard's account alone — `.planning/milestones/seeds/` is
likewise not top-level. **The two-row split is purely a documentation/DOC-17 decision, not something
the guard forces** — worth flagging in the plan so it isn't mistaken for a guard requirement.

---

### `.planning/seeds/SEED-002-global-matches-view-rework.md` → `.planning/milestones/seeds/...`

**Analog:** the `.planning/quick/` → `.planning/milestones/quick/` archival precedent (unversioned
bucket), documented in CLAUDE.md's "Two divergences from gsd-core" section (`CLAUDE.md:230-241`,
same section referenced above) and executed historically via `git mv` + citation repoint + gate
re-run, per the "Close procedure" steps at `CLAUDE.md:210-219`.

**Mechanical pattern to copy (from the Close Procedure, `CLAUDE.md:210-219`):**
1. Extend `ALLOW_ABSENT` in `scripts/__tests__/doc-links.test.sh` or repoint citations FIRST, before
   the move — **but D-101-13 says this step is vacuous here**: zero live citations of the
   `seeds/SEED-002...` path exist in `doc-links.test.sh`'s `SCAN_FILES` scan set (CLAUDE.md,
   README.md, `.planning/ROADMAP.md`, `.planning/STATE.md`, `docs/*.md`,
   `.planning/todos/pending/*.md`, `.planning/seeds/*.md`, `.planning/quick/*.md`). The one literal
   mention lives in an **archived** file
   (`.planning/milestones/v5.0-phases/94-matches-view-rework/94-CONTEXT.md`), outside the scan set.
   Still run the clean-checkout gate as cheap insurance, but **report it as a vacuous pass**, not as
   proof the repoint worked (D-101-13 is explicit about this framing).
2. `git mv .planning/seeds/SEED-002-global-matches-view-rework.md .planning/milestones/seeds/SEED-002-global-matches-view-rework.md` — no `git rm` needed since it's a move, not a delete.
3. Run `bash scripts/__tests__/doc-links.test.sh` in a throwaway `git worktree` (`git worktree add --detach "$(mktemp -d)/check" HEAD`), never the working tree — CLAUDE.md's own Phase 91 warning about local-vs-clean-checkout divergence applies verbatim here.
4. Commit the move and (here, no-op) citation repoint together.

**`doc-links.test.sh`'s `SCAN_FILES` construction (exact excerpt, `doc-links.test.sh:121-128`):**
```bash
SCAN_FILES=()
for f in CLAUDE.md README.md .planning/ROADMAP.md .planning/STATE.md; do
  [[ -f "$f" ]] && SCAN_FILES+=("$f")
done
for f in docs/*.md .planning/todos/pending/*.md .planning/seeds/*.md \
         .planning/quick/*.md; do
  [[ -f "$f" ]] && SCAN_FILES+=("$f")
done
```
Note `.planning/seeds/*.md` is glob-scanned — after the move, `SEED-002` simply drops out of this
glob (it's no longer at that path), which is exactly correct and requires no `ALLOW_ABSENT` entry
since nothing in-scope ever cited its old path.

---

### `.planning/MILESTONES.md:126` — one-line correction

**Analog:** the sibling sentence already corrected in `.planning/STATE.md` (around line 155-158,
confirmed present and correct) — same correction, apply verbatim wording pattern.

**Current (wrong) text at `MILESTONES.md:126`:**
```
- **Nyquist traceability for phases 79, 81, 82, 84, 85, 87** — real automated coverage, no
  `VALIDATION.md`; 86 is a deliberate partial. Out of scope in v4.3 and v4.4 for the same reason:
  the missing artifact is traceability, not protection.
```

**Already-correct sibling in `.planning/STATE.md`, to mirror:**
```
- **Nyquist traceability:** phases 79, 81, 82, 83, 84, 85, 87, 92, 94 and 95 have real automated
  coverage but no `VALIDATION.md` (86 is a deliberate partial). **v5.2 Phase 101 (TEST-22) is the
  retroactive audit** — measurement-first: fill genuine gaps, record the rest as named residuals,
  bounded to one gap-closure round.
```
Correct the ten-phase set (add 83, 92, 94, 95) and update the "out of scope" framing to reflect that
Phase 101 is now *doing* the audit rather than deferring it — do not just insert the missing numbers
and leave the old "out of scope in v4.3 and v4.4" framing, which would now be self-contradictory
against this very phase. **Do not touch** `.planning/REQUIREMENTS.md:100` (D-101-09 — that occurrence
is a correct quotation of the old wrong set, used to describe the correction) or
`.planning/STATE.md:155-158` / `.planning/PROJECT.md:504` (already correct).

---

### Folded todo — CLAUDE.md gsd-core notes 1.13.0 → 1.14.0 (partial fold, D-101-14/15)

**Analog:** the todo file's own "Solution" section is the spec (already read in full above) — this
is a todo-closure pattern, not a code pattern, so the "file to copy from" is the todo itself plus one
executable script it names.

**Mechanical steps to copy, in order (from the todo's own numbered Solution list):**
1. Run `bash .planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh` against the installed 1.14.0 tree — expect 10/10 per the todo. This is the CLAUDE.md-mandated "at every upgrade" sweep named in CLAUDE.md's "The gsd-core local `audit.cjs` patch is RETIRED" section.
2. Re-check the REQUIREMENTS Status enum allowlist in `milestone.cjs`/`phase.cjs` (`Pending`/`In Progress`/`Gaps Found`) against the installed 1.14.0 package — find it under the gsd-core install path (`~/.claude/gsd-core/bin/lib/`), not a changelog.
3. Re-check managed-hook hashes against `gsd-file-manifest.json` (same install path).
4. Re-probe `init.phase-op` on an archived phase (e.g. `query init.phase-op 87`) to confirm archive-path resolution still works on 1.14.0.
5. Correct CLAUDE.md's defect-2 "fifth version running" prose to **sixth** (1.9.1 → 1.14.0) — the todo's own body already did this arithmetic (line 65-67 of the todo).
6. Add the `--files-removed` note to CLAUDE.md's GSD section (the todo's own "Also worth folding in" section has the exact wording to adapt).

**D-101-15's editing rule, verbatim, is the pattern to apply to every sentence touched:** "where a
claim no longer holds, delete the overclaiming sentence — do not reword it into something vaguer
that survives the next round." This is CLAUDE.md's own existing convention (the file already does
this repeatedly, e.g. the "RETIRED" sections for the `audit.cjs` patch and the stale-hooks banner
patch) — those two sections are themselves good structural analogs for how to write the *closing*
prose once a claim is reverified: state what was true, what changed, and what is now dead, then say
plainly "do not reapply it, do not carry it forward."

**Named residuals (do NOT verify or restamp) — from D-101-14's explicit "Out" list:** the
phase-completion wall (`verify-work.md`/`transition.md` line numbers), the routing divergence
(`next.md`), the 1.12.0/1.13.0 "reports honestly"/"picks the right phase" claims, and
`quick-tasks-migrate`. Leave these exactly as CLAUDE.md currently states them, or mark them
explicitly unverified-on-1.14.0 — do not silently re-timestamp them.

**Todo disposition:** update the todo's own `status:` field to reflect partial completion; it stays
in `.planning/todos/pending/` (D-101-14/CONTEXT.md's Folded Todos note: "The todo is **not** closed
by this phase unless the residuals are also cleared").

---

### 0–N new gap-closure tests (contingent on triage output)

**No fixed analog set — depends entirely on where D-101-01/02/03's triage flags a gap.** The
possible target directories and their established idioms, all already governed by CLAUDE.md's
canonical patterns:

- **`scripts/__tests__/*.test.sh`** — bash guard idiom. Source `_helpers.sh` first, use its
  `assert_eq`/`assert_contains`/etc. helpers (never raw `echo | grep` — see `_helpers.sh:42-54`'s
  documented pipefail race), and close with `verify_own_assertion_count "<suite-filename>.test.sh"`
  (`_helpers.sh:166-182`) which cross-checks the suite's live `PASS_COUNT + FAIL_COUNT` against a
  hand-maintained figure quoted in `scripts/__tests__/README.md`. Any new suite must (a) be
  registered by filename in `README.md` per D-11, (b) be wired into the `test-scripts` job of
  **both** `ci-cloudrun.yml` and `ci-railway.yml` as a matched pair, and (c) have its executable bit
  set (unlike `_helpers.sh`, which stays 644). `archive-policy.test.sh` is the freshest example of
  this whole idiom end-to-end (header comment explaining scope, `SCRIPT_DIR`/`REPO_ROOT` boilerplate,
  grouped assertions with a `[Group N: ...]` echo banner).
- **`backend/src/test/java/.../*Test.java` or `*IT.java`** — per CLAUDE.md's Canonical CRUD Pattern
  and Testing & Verification sections: `*Test.java` for `mvn -B test` (fast, no Docker), `*IT.java`
  only if the gap needs Testcontainers-backed integration coverage (bound by the `failIfNoTests`
  Failsafe wiring — do not add an `*IT.java` casually, it changes the CI-gating surface).
- **`frontend/src/**/*.test.tsx`** — vitest, per CLAUDE.md's frontend gate
  (`npm run lint && npm run test && npm run build`, mandatory if any gap closure lands here per this
  phase's success criterion 5).

**CLAUDE.md calibration constraint that bounds ALL of these (explicitly flagged per the brief's
"flag any analog whose pattern, if copied wholesale, would violate calibration" instruction):**
copying `failsafe-binding.test.sh`'s scale (2,051 lines guarding 596 lines of pom/workflow) or its
per-mutation-id corpus pattern wholesale onto a small gap found here would violate CLAUDE.md's
"Proportionality ceiling" rule (a guard may not outgrow what it guards) and "Don't build a checker
for the checker" rule. The right-sized analog for a small, singular gap is `archive-policy.test.sh`
itself (149 lines / 11 assertions guarding one CLAUDE.md section — cited in `91-VALIDATION.md` as
"deliberately small"), not `failsafe-binding.test.sh`. Any new test this phase adds should be sized
to the one requirement it closes, per D-101-04's "ZERO automated coverage" bar — this is a backfill
of missing coverage, not a hardening round, and CLAUDE.md calibration rule 2 (one gap-closure round,
then stop) applies directly.

## Shared Patterns

### Retroactive-reconstruction framing (State B)
**Source:** both `93-VALIDATION.md` and `91-VALIDATION.md`, lead paragraph + `reconstructed_from`
frontmatter key.
**Apply to:** all 0–10 new `{NN}-VALIDATION.md` backfills.
Every one of these ten phases is a State-B reconstruction (no VALIDATION.md ever existed; rebuilt
from PLAN/SUMMARY/VERIFICATION artifacts after the fact) — say so plainly in both the frontmatter
(`reconstructed_from: artifacts`) and the lead paragraph, exactly as 91 does, rather than writing the
file as if it had been produced live during execution.

### Structural (not omission-based) justification for Manual-Only rows
**Source:** `91-VALIDATION.md` § Manual-Only (the gitignored-directory row) and `93-VALIDATION.md`
§ Manual-Only Verifications (the jsdom-layout-engine rows).
**Apply to:** any Manual-Only row in a backfilled VALIDATION.md, and any named residual recorded in
the ledger.
Both exemplars justify "no automated check" with a structural reason (the check would be vacuous, or
the tooling genuinely cannot observe the property), never with "wasn't prioritized." CLAUDE.md's own
"Fail loud over silent corruption" preference (see user memory) and the "vacuity is a defect class"
established pattern (CONTEXT.md § Established Patterns) both point the same direction: a Manual-Only
or residual row must name *why automation is structurally impossible or vacuous*, not just that it
wasn't done.

### Enumerate from `git ls-tree`, never `ls`
**Source:** `archive-policy.test.sh` Group 2 (excerpt above) and its own header comment
(`archive-policy.test.sh:14-21`), reinforced by `CLAUDE.md`'s Close Procedure step 4 note about
Phase 91's local-vs-clean-checkout defect.
**Apply to:** any new guard logic touching `.planning/` directory state, and to the verification step
for the `SEED-002` move (run `doc-links.test.sh` in a throwaway worktree, not the working tree).

### One verdict per table row; nuance in prose beneath, never a new column
**Source:** `CLAUDE.md` "GSD parses these planning tables" section (the `TABLE_SCHEMAS` exact-header
matching rule) and D-101-11's reasoning for the two-row seed split.
**Apply to:** the CLAUDE.md classification-table amendment, and to the ledger's row shape (even
though the ledger isn't parsed by anything, keep the same discipline so it can't later be mistaken
for one of the four registered tables and never gains a stray extra column that later blocks a
`TABLE_SCHEMAS` registration).

## No Analog Found

| File | Artifact Type | Data Flow | Reason |
|---|---|---|---|
| `101-VALIDATION-LEDGER.md` | new ledger | batch/transform | Explicitly stated in CONTEXT.md and the pattern-mapping brief: no analog exists, it is a new file parsed by nothing. Use CONTEXT.md's "Claude's Discretion" bullets and the constraints extracted above (location, closed-enumeration exemption, one row per clean phase) rather than inventing a false analog. |

## Metadata

**Analog search scope:** `.planning/milestones/v5.0-phases/93-*/93-VALIDATION.md`,
`.planning/milestones/v4.4-phases/91-*/91-VALIDATION.md`, `CLAUDE.md` (Archive Policy section and
GSD Setup section), `scripts/__tests__/archive-policy.test.sh`, `scripts/__tests__/doc-links.test.sh`,
`scripts/__tests__/_helpers.sh`, `scripts/__tests__/README.md`, `.planning/MILESTONES.md`,
`.planning/STATE.md`, `.planning/REQUIREMENTS.md`, the folded todo file, the ten archived phase
directories' file listings (spot-checked: 79, 85).
**Tracked-source gate:** every analog path above was verified with `git ls-files --` and confirmed
tracked (non-gitignored, non-mirror) before citation.
**Files scanned:** ~20 files read or grepped directly; 2 phase directories' file listings enumerated
as a structural spot-check.
**Pattern extraction date:** 2026-09-21
