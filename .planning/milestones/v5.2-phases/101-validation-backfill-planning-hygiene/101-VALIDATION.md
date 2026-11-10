---
phase: "101"
slug: "validation-backfill-planning-hygiene"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-09-22"
reconstructed_from: artifacts
---

# Phase 101 — Validation Strategy

> Per-phase validation contract. **Reconstructed retroactively** (State B — no VALIDATION.md existed
> at execution time) from the four PLAN/SUMMARY pairs, `101-VALIDATION-LEDGER.md`, and
> `101-VERIFICATION.md`, with every command below re-run at HEAD `8ae20083` rather than trusted from
> a SUMMARY.

**This file also discharges TEST-F1** (`.planning/REQUIREMENTS.md` line 37 — "keep writing a
`VALIDATION.md` per phase going forward; a habit enforced at phase close"). Phase 101 is the first
phase after that habit was declared, so its own VALIDATION.md is the first instance of it.

**What this phase produced.** Markdown records and prose corrections only — the phase diff
(`git diff --name-only b75c2675..HEAD`) is 21 files, all under `.planning/` or `CLAUDE.md`, with
zero files under `frontend/`, `backend/`, or `scripts/`. There is therefore no new application
behavior to sample, and the verification surface is the two standing bash guard suites plus the
plan-time assertions over the records themselves.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | bash guard suites (`scripts/__tests__/`, self-counting `Results: N passed, 0 failed` protocol) — the only stack this phase's changes reach. Vitest (frontend) and Maven Surefire/Failsafe (backend) exist but were untouched. |
| **Config file** | none — plain `bash` suites with `_helpers.sh`; registry and per-suite assertion counts in `scripts/__tests__/README.md` |
| **Quick run command** | `bash scripts/__tests__/archive-policy.test.sh` |
| **Full suite command** | `bash scripts/__tests__/archive-policy.test.sh && bash scripts/__tests__/doc-links.test.sh` |
| **Estimated runtime** | ~1s combined (measured: archive-policy <1s, doc-links 1s) |
| **Clean-checkout requirement** | **Mandatory for both suites.** Each decides "dead path" / "tracked entry" by on-disk and `git ls-tree` state, so a working-tree run can read green where a clean checkout reads red. Evidence runs use `git worktree add --detach "$W" HEAD`, after the commit. |

---

## Sampling Rate

- **After every task commit:** the task's own `<automated>` block (all 10 tasks carry one except the
  single `checkpoint:decision`)
- **After every plan wave:** `bash scripts/__tests__/archive-policy.test.sh && bash scripts/__tests__/doc-links.test.sh`, in a throwaway worktree at post-commit HEAD
- **Before `/gsd-verify-work`:** both suites green in a clean checkout
- **Max feedback latency:** ~1s (plus ~2s worktree setup/teardown)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 101-01-01 | 01 | 1 | TEST-22 | T-101-01 / T-101-04 | Ledger lands inside the phase dir, not as a new tracked top-level `.planning/` entry that would red `archive-policy` group 2 | record-shape | `test -f …/101-VALIDATION-LEDGER.md`; `grep -c '^\| Phase \| Requirement \| Named automated test \| Command run \| Result \| Verdict \|$'`; `git ls-tree HEAD .planning/ \| awk '{print $4}' \| grep -c 'VALIDATION-LEDGER'` | ✅ | ✅ green |
| 101-01-02 | 01 | 1 | TEST-22 | T-101-02 / T-101-03 | No phase silently omitted; every verdict backed by a command actually run | record-shape | `for p in 79 81 82 83 84 85 87 92 94 95; do grep -qE "^\| $p \|" … \|\| exit 1; done` → `ALL TEN PHASES PRESENT` | ✅ | ✅ green |
| 101-01-03 | 01 | 1 | TEST-22 | T-101-17 | Deep-pass route confirmed against the *measured* flag count, not a presumed one | — (`checkpoint:decision`) | none — decision gate by task type | n/a | ➖ manual (see M-1) |
| 101-02-01 | 02 | 1 | DOC-17 | T-101-06 | Backtick-quoted `` `.planning/seeds/` `` literal survives the reword, keeping the closed enumeration satisfiable | guard suite | `grep -c '^\| \`.planning/seeds/\`' CLAUDE.md` (→ 2); `bash scripts/__tests__/archive-policy.test.sh` | ✅ | ✅ green |
| 101-02-02 | 02 | 1 | DOC-17 | T-101-05 / T-101-07 / T-101-20 | Exactly one seed moves; both guards proven in a clean checkout created *after* the commit | guard suite (worktree) | `git status --porcelain` gate → `git worktree add --detach` → `doc-links.test.sh` + `archive-policy.test.sh` | ✅ | ✅ green |
| 101-03-01 | 03 | 2 | DOC-17 | T-101-10 / T-101-13 | Claims sourced from the installed tree, not a changelog; probes write only to scratch | probe | `bash …/83-audit-count-sweep.sh`; `grep -nE "pending\|.*gaps found" …/milestone.cjs …/phase.cjs`; `query init.phase-op 87 --pick phase_dir`; `test -f ~/.claude/gsd-file-manifest.json` | ✅ | ✅ green |
| 101-03-02 | 03 | 2 | DOC-17 | T-101-09 / T-101-11 / T-101-12 / T-101-21 | Unverified claims marked, not restamped; no dead citation introduced | guard suite (worktree) | `grep -ci 'not re-checked\|unverified' CLAUDE.md`; `git status --porcelain` gate → worktree → `doc-links.test.sh` | ✅ | ✅ green |
| 101-04-01 | 04 | 2 | TEST-22 | T-101-15 | Deep pass produces verdicts only where it actually ran | record-shape | `grep -c '^## Triage Result$'`; `grep -cE '\b(GAP\|COVERED\|RESIDUAL)\b'` over SUMMARY + ledger | ✅ | ✅ green |
| 101-04-02 | 04 | 2 | TEST-22 | T-101-14 / T-101-16 / T-101-19 | Any new suite registered correctly; no guard built against owner sabotage | guard suite (worktree) | `npm --prefix frontend run lint\|test\|build`; `git status --porcelain` gate → worktree → both guards | ✅ | ✅ green (frontend leg vacuous — see note) |
| 101-04-03 | 04 | 2 | TEST-22 | T-101-18 / T-101-22 | Stale six-phase set corrected in MILESTONES.md while REQUIREMENTS.md's deliberate quotation of it survives | record-shape + guard | `grep -c '79, 81, 82, 84, 85, 87' .planning/MILESTONES.md` (→ 0); `… .planning/REQUIREMENTS.md` (→ 1); `git ls-files` loop; worktree → `doc-links.test.sh` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky · ➖ manual*

**Re-run evidence at HEAD `8ae20083` (this audit, not a quoted SUMMARY):**

| Check | Result |
|---|---|
| `archive-policy.test.sh` in clean worktree | `Results: 11 passed, 0 failed` · `self-count OK: archive-policy.test.sh — 11 == README` · `=== ARCHIVE-POLICY PASSED ===` |
| `doc-links.test.sh` in clean worktree | `Results: 6 passed, 0 failed` · `all 82 checkable cited paths resolve (skipped 5 gitignored, 5 allow-listed)` · `=== DOC-LINKS PASSED ===` |
| Ten-phase ledger coverage | `ALL TEN PHASES PRESENT` |
| Ledger data rows | 24 rows; 23 match `CLEAN\|FLAGGED\|RESIDUAL-VACUITY`, the 24th is Phase 83 / TOOL-02 carrying `RESIDUAL` (resolved from `FLAGGED` in plan 04). **Not a discrepancy** — the plan-time regex predates that verdict value. |
| Seeds rows split | `` `.planning/seeds/` (dormant) `` → `stays live`; `` `.planning/seeds/` (resolved) `` → `archive` |
| Stale-set correction | MILESTONES six-set → 0 hits; ten-set → 1 hit; REQUIREMENTS deliberate quotation → 1 hit (correctly retained) |
| `.planning/REQUIREMENTS.md` traceability | `TEST-22 \| 101 \| Complete`, `DOC-17 \| 101 \| Complete` |

**Note on the vacuous frontend leg (101-04-02).** `npm --prefix frontend run lint/test/build` passed,
but the phase changed zero files under `frontend/`. The gate's precondition never fired. Recorded as
green-but-vacuous rather than as coverage, consistent with how `101-02-SUMMARY.md` labels its own
vacuous `doc-links` pass.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. No framework install, no fixture scaffolding,
and no new test file was needed — `archive-policy.test.sh` and `doc-links.test.sh` both predate the
phase and already gate `test-scripts` in `.github/workflows/ci-cloudrun.yml` and `ci-railway.yml`.

---

## Manual-Only Verifications

| ID | Behavior | Requirement | Why Manual | Test Instructions |
|----|----------|-------------|------------|-------------------|
| M-1 | The D-101-03 deep-pass route was chosen against the measured flag count (1), not a presumed one | TEST-22 | A `checkpoint:decision` task is a human judgment gate by construction; there is no automatable assertion over "the operator confirmed the route". | Read `101-01-SUMMARY.md`'s decision record and `101-VALIDATION-LEDGER.md` `## Triage Result`; confirm the flag count recorded there (1) is the number the route was chosen against. |
| M-2 | **G1** — the ten-phase ledger stays complete and its verdicts stay backed by real commands | TEST-22 | No standing suite asserts the ledger's shape; verification was plan-time one-shot commands plus `101-VERIFICATION.md`'s independent re-runs of three CLEAN-row commands. A guard here would be a *checker for a one-time archived record* — CLAUDE.md calibration rule 5 ("don't build a checker for the checker") and rule 1 (no accident path: nothing re-derives this file, so any change to it is a deliberate edit). | Re-run the ten-phase loop and the row-count grep from `101-01-PLAN.md` Task 2's verify block; spot-check any CLEAN row by running the command in its `Command run` cell. |
| M-3 | **G2** — the seeds classification row stays *split* into dormant→stays-live and resolved→archive, and SEED-002 stays under `.planning/milestones/seeds/` | DOC-17 | `archive-policy.test.sh` group 2 asserts that a `` `.planning/seeds/` `` row exists (its closed-enumeration check matches the backticked literal), but **not** that there are two rows with distinct verdicts, and nothing asserts SEED-002's archive location. Left manual by the operator decision recorded below. | `grep -E '^\| \`.planning/seeds/\`' CLAUDE.md` → expect two rows, `stays live` and `archive`; `git ls-files -- .planning/milestones/seeds/` → expect `SEED-002-global-matches-view-rework.md`. |

**Operator decision, 2026-09-22 — G1 and G2 are recorded manual-only rather than closed with new
tests.** Phase 101's own `101-VALIDATION-LEDGER.md` Closing Summary records
`Gap-closure rounds run: 1`. Writing guards for G1/G2 now would be a second gap-closure round on the
very phase whose subject matter is round-counting, which CLAUDE.md calibration rule 2 makes the
operator's call; the operator declined it. G2's residual risk is bounded — a collapsed split costs a
re-litigated decision, not a red gate, since the enumeration check still reds if the row disappears
entirely.

**This is why `nyquist_compliant: false`.** Both requirements have real, re-runnable verification and
both are `Complete` in the traceability table; the flag records that two properties are checked by
hand rather than by a standing suite. It is not a failure signal.

---

## Manual Verification Run — 2026-09-22 (HEAD `36c9fad8`)

All three manual-only items **performed and green**. A manual-only verification is not an open task;
it is a check that must be run by hand and recorded. These are the records.

| ID | Command run | Result | Verdict |
|----|-------------|--------|---------|
| M-1 | `grep -n "^## Triage Result" 101-VALIDATION-LEDGER.md`; `grep -oE 'flag count[^.]*'` | `## Triage Result` at line 39; `flag count (1) is <= 3, so plan 101-04 audits the ...` | ✅ PASS — the D-101-03 route was chosen against the *measured* count (1), not a presumed one. The threshold and the measurement are both stated in the same sentence, so the reasoning is auditable rather than asserted. |
| M-2 | Ten-phase loop over {79,81,82,83,84,85,87,92,94,95}; then two CLEAN-row `Command run` cells re-executed verbatim | `ALL TEN PHASES PRESENT`; `npx vitest run --no-file-parallelism src/features/stats/StatsPage.test.tsx src/features/match/MatchesPage.test.tsx` → `Test Files 2 passed (2)` / `Tests 45 passed (45)` | ✅ PASS — **deliberately fresh rows.** `101-VERIFICATION.md` re-ran phase 84/83-era rows plus `ScrollToTop.test.tsx`; these two (92/STAT-15, 94/UX-15) were not among them, so this is independent confirmation rather than a repeat of the same three. |
| M-3 | `grep -E '^\| \`.planning/seeds/\`' CLAUDE.md`; `git ls-files -- .planning/milestones/seeds/`; `git ls-files -- .planning/seeds/` | Two rows: `(dormant)` → `stays live`, `(resolved)` → `archive`. `.planning/milestones/seeds/SEED-002-global-matches-view-rework.md` tracked; `.planning/seeds/SEED-001-gcp-identity-history-scrub.md` still live | ✅ PASS — the split holds, SEED-002 is archived, and SEED-001 was not collateral damage. |

### Archive-readiness check (run at the same time)

Archiving this phase directory at the v5.2 close moves it to
`.planning/milestones/v5.2-phases/101-validation-backfill-planning-hygiene/`. Per CLAUDE.md's close
procedure step 1, citation breakage must be handled *before* the move, so it was measured now:

- `doc-links.test.sh`'s `SCAN_FILES` set is `CLAUDE.md`, `README.md`, `.planning/ROADMAP.md`,
  `.planning/STATE.md`, `docs/*.md`, `.planning/todos/pending/*.md`, `.planning/seeds/*.md`,
  `.planning/quick/*.md`. **Phase-directory files are not scanned**, so this file's and
  `101-SECURITY.md`'s own citations cannot red the gate.
- **No live-scanned file cites a concrete `.planning/phases/100-*` or `101-*` path.** Every
  `.planning/phases/` citation in the scan set is a glob or placeholder form (`NN-*`,
  `*[X+1]*/*-CONTEXT.md`, `77-*`, `<padded>-*/`) which the suite's own candidate filter drops
  (`grep -v '[*?<>{}$]'`), or the bare `.planning/phases/` directory, which survives the move.
- **Conclusion: archiving Phases 100 and 101 needs no `ALLOW_ABSENT` entry and no citation
  repoint.** This is the check the v4.2 close skipped, which is how it broke 11 references across
  8 files.

### Residual forward risk after this run

| ID | Still live after the close? | Why |
|----|----------------------------|-----|
| M-1 | No | A one-time confirmation of a past decision. Once recorded it cannot regress — nothing re-derives it. |
| M-2 | No | The ledger is an archived record of a completed audit. Nothing regenerates it, so any change is a deliberate edit (calibration rule 1). Inert once archived. |
| M-3 | **Yes — and its accident window is the milestone close itself** | The two-row split is prose in CLAUDE.md's classification table, and a milestone close is precisely when that table gets edited. `archive-policy.test.sh` group 2 reds if the `` `.planning/seeds/` `` row disappears entirely, but not if the two rows are collapsed into one. Bounded harm: a re-litigated decision, not a red deploy gate. |

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies — 9/10; the exception is a `checkpoint:decision` task (M-1), which has no automatable assertion by type
- [x] Sampling continuity: no 3 consecutive tasks without automated verify — the single gap is one task deep
- [x] Wave 0 covers all MISSING references — none; existing infrastructure sufficed
- [x] No watch-mode flags — `vitest run` one-shot; bash suites are non-interactive
- [x] Feedback latency < 5s — measured ~1s combined
- [ ] `nyquist_compliant: true` set in frontmatter — **deliberately false**; three manual-only items (M-1 structural, M-2/M-3 by operator decision above)

**Approval:** approved 2026-09-22 (PARTIAL — validated; three manual-only verifications, all
performed and green on 2026-09-22 at HEAD `36c9fad8` — see the Manual Verification Run section above)
