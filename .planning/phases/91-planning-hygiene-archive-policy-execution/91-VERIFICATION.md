---
phase: 91-planning-hygiene-archive-policy-execution
verified: 2026-09-06T21:15:00Z
status: passed
score: 3/3 must-haves verified
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 2/3
  gaps_closed:
    - "bash scripts/__tests__/doc-links.test.sh passes (6 passed, 0 failed) in the same commit that moves the files (DOC-16 / ROADMAP SC3), against a genuine clean checkout"
  gaps_remaining: []
  regressions: []
human_verification: []
---

# Phase 91: Planning Hygiene — Archive Policy & Execution Verification Report

**Phase Goal:** The repo states, in writing, which planning directories are "finished" and
archived at milestone close versus which stay live, and that policy is executed against the
current backlog in the same change that repoints every link it breaks.

**Verified:** 2026-09-06 (re-verification)
**Status:** passed
**Re-verification:** Yes — after gap closure (commit `e5f4e5f`)

## Goal Achievement

### Observable Truths

| # | Truth (ROADMAP Success Criterion) | Status | Evidence |
|---|---|---|---|
| 1 | A written policy states which planning directories archive at milestone close, which stay live, which are deleted (SC1 / DOC-14) | ✓ VERIFIED | Unchanged since prior run. `CLAUDE.md:172` carries `## Planning Directory Archive Policy` with a 10-row `Entry \| Verdict \| Why` table covering all directory-shaped top-level `.planning/` entries plus one combined row for the 11 loose top-level files, and a numbered close procedure. All required verdicts present: `quick/`→archive, `research/`→delete, `ui-reviews/`→delete, `seeds/`→stays live (with reason). Re-read in full this run (see full section quote below) — content unchanged from prior verification pass except the loose-files row's `.planning/milestone.lock` citation now resolves (see Truth 3). |
| 2 | `.planning/quick/`'s completed tasks and stale `.planning/research/` are archived/removed, `.planning/ui-reviews/` deleted, `.planning/seeds/` untouched (SC2 / DOC-15) | ✓ VERIFIED | Unchanged since prior run. `git ls-files .planning/quick` → 0. `git ls-files .planning/milestones/quick` → 6 (5 archived files + README.md), re-confirmed this run. `.planning/research/` absent. `.planning/ui-reviews/` absent. `.planning/seeds/` untouched (`git ls-files .planning/seeds` → 2). |
| 3 | `doc-links.test.sh` passes in the same commit that moves the files; STATE.md's links resolve, never left dangling (SC3 / DOC-16) | ✓ VERIFIED | **Gap closed.** Reproduced independently in a fresh disposable `git worktree add --detach` checkout at HEAD (`e5f4e5f`), never touching the live working tree: `bash scripts/__tests__/doc-links.test.sh` → **"Results: 6 passed, 0 failed"**, with `(skipped 5 gitignored, 4 allow-listed)`. `git check-ignore -v .planning/milestone.lock` inside that same clean checkout → `.gitignore:57:.planning/milestone.lock`, confirming the skip is the new gitignore rule added by `e5f4e5f`, not an ALLOW_ABSENT growth (`ALLOW_ABSENT` array confirmed still exactly 4 entries by direct read of the script source). Contrast run: the same worktree procedure at the prior commit `86b8c69` reproduced the original failure — "Results: 5 passed, 1 failed", "FAIL: dead path: .planning/milestone.lock" — confirming the delta is real and attributable to `e5f4e5f`. STATE.md's three `./milestones/quick/*-SUMMARY.md` Directory links independently resolved by hand (`test -e` on all three targets, plus `git ls-files` confirming each is tracked) — doc-links.test.sh's `PATH_PREFIX_RE` cannot see this relative `./` form (finding F-5), so this is not covered by the gate's own green and had to be checked separately, as in the prior run. |

**Score:** 3/3 truths verified. All ROADMAP-level success criteria met.

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `CLAUDE.md` § Planning Directory Archive Policy | Closed classification table + numbered close procedure | ✓ VERIFIED | Section present, substantive, correctly positioned. Its "loose top-level files" row still backtick-cites `.planning/milestone.lock`, but that citation now resolves via `.gitignore` in a clean checkout. |
| `.gitignore` | `.planning/milestone.lock` entry | ✓ VERIFIED | Line 57, added by `e5f4e5f`, directly modeled on the existing `.planning/state.json` precedent (line 50) one block above it, with a comment explaining the rationale and citing the Phase 91 gap it closes. |
| `scripts/__tests__/doc-links.test.sh` `ALLOW_ABSENT` | 4 entries: `.planning/phases/`, `.planning/REQUIREMENTS.md`, `.planning/quick/`, `.planning/research/` | ✓ VERIFIED (unchanged) | Exactly 4 elements, confirmed by direct read of `scripts/__tests__/doc-links.test.sh` this run — the fix correctly used the gitignore-skip path instead of growing this array, as the prior report's recommended fix suggested. |
| `.planning/milestones/quick/README.md` + 5 archived quick-task files | Tracked, present in clean checkout | ✓ VERIFIED (unchanged) | `git ls-files .planning/milestones/quick/` → `260809-0rz-PLAN.md`, `260809-0rz-SUMMARY.md`, `260823-d7k-SUMMARY.md`, `260906-eey-PLAN.md`, `260906-eey-SUMMARY.md`, `README.md`. |
| `.planning/STATE.md` | 3 repointed Directory links, header/data otherwise unchanged | ✓ VERIFIED (unchanged) | Header `| # | Description | Date | Commit | Directory |` byte-identical. All 3 links resolve to real, tracked files on disk (re-checked this run). |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `CLAUDE.md`'s `.planning/milestone.lock` citation | the file's absence being expected | `.gitignore:57` skip rule, read by `doc-links.test.sh`'s `git check-ignore -q` check | ✓ WIRED | Verified directly: `git check-ignore -v .planning/milestone.lock` inside the clean-checkout worktree returns `.gitignore:57:.planning/milestone.lock`, and the gate's own "skipped 5 gitignored" count (up from 4 pre-fix) confirms this specific path is the one now being skipped via that path, not via ALLOW_ABSENT. |
| `ALLOW_ABSENT` entries `.planning/quick/`, `.planning/research/` | their citations in `ROADMAP.md` / pending todo | doc-links skip logic | ✓ WIRED (unchanged) | Same 4-entry array, still functioning; total pass count now 6/0 rather than the previous run's simulated-absence-only 6/0. |
| `STATE.md`'s 3 `Directory` cells | archived SUMMARY files | `./milestones/quick/...` relative links | ✓ WIRED (unchanged) | Resolved directly by hand (gate's `PATH_PREFIX_RE` cannot see this relative form — F-5, still correctly noted as a gate blind spot, not a defect). |

### Probe Execution

| Probe | Command | Result | Status |
|---|---|---|---|
| doc-links gate at HEAD (`e5f4e5f`), fresh disposable clean checkout | `git worktree add --detach <scratch> HEAD && bash scripts/__tests__/doc-links.test.sh` | "Results: 6 passed, 0 failed" — `(skipped 5 gitignored, 4 allow-listed)` | PASS |
| `git check-ignore -v .planning/milestone.lock` in the same clean checkout | `git check-ignore -v .planning/milestone.lock` | `.gitignore:57:.planning/milestone.lock` | PASS — confirms gitignore-skip mechanism, not ALLOW_ABSENT |
| Contrast: doc-links gate at prior commit `86b8c69` (before the fix), fresh disposable clean checkout | `git worktree add --detach <scratch> 86b8c69 && bash scripts/__tests__/doc-links.test.sh` | "Results: 5 passed, 1 failed" — `FAIL: dead path: .planning/milestone.lock` | FAIL (expected — reproduces the pre-fix defect for contrast) |
| `ALLOW_ABSENT` array size, direct source read | `grep -A6 'readonly ALLOW_ABSENT' scripts/__tests__/doc-links.test.sh` | 4 entries, unchanged | PASS |
| STATE.md's 3 Quick Tasks `Directory` targets exist and are tracked | `test -e` + `git ls-files` on each of the 3 target paths | All 3 present, all 3 tracked | PASS |
| Sweep for the same defect class elsewhere in the new policy section's citations | `sed -n '/## Planning Directory Archive Policy/,/^## /p' CLAUDE.md` read in full; cross-checked every backtick-cited loose-top-level path (`WINDOWS.md`, `config.json`, `estimation-calibration.json`, `PROJECT.md`, `MILESTONES.md`, `RETROSPECTIVE.md`, `ROADMAP.md`, `STATE.md`, `REQUIREMENTS.md`, `state.json`, `milestone.lock`) for tracked/gitignored status | All 9 non-lock/non-state.json files are tracked and present; `state.json` and `milestone.lock` are both gitignored (lines 50, 57) | PASS — no sibling instance of this defect class found |

**On the "any other cited path with this defect class?" question:** the clean-checkout worktree run is the empirical answer — it extracted 87 concrete paths from the full scan set (not just the archive-policy section) and reported zero dead paths. The explicit sweep above additionally names and checks every individual citation inside the new policy section by hand, since that section is this phase's specific subject and a purely aggregate "6 passed, 0 failed" could in principle mask one bad citation compensated by an unrelated fix elsewhere (it doesn't — every citation independently resolves).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| DOC-14 | 91-01 | Written archive policy, closed enumeration | ✓ SATISFIED | Unchanged from prior run — section present and substantively complete. |
| DOC-15 | 91-02 | Policy executed against current backlog | ✓ SATISFIED | Unchanged from prior run — quick/ archived, research/ deleted, ui-reviews/ deleted, seeds/ untouched. |
| DOC-16 | 91-01, 91-02 | doc-links.test.sh green in the same commit; STATE.md links resolve, never dangling | ✓ SATISFIED | **Now earned.** Gate passes 6/0 in a genuine clean checkout at HEAD. REQUIREMENTS.md's `Complete` status for this row (set before this gap was found) is now factually accurate. |

No orphaned requirements: REQUIREMENTS.md maps only DOC-14/15/16 to Phase 91, matching both plans' frontmatter.

### Anti-Patterns Found

None found in the fix commit (`e5f4e5f`, `.gitignore` only) or re-scanned in `CLAUDE.md`'s archive-policy section. No `TBD`/`FIXME`/`XXX` markers.

### Human Verification Required

None.

### Gap History (for the record — resolved, not open)

**Original gap (found in the initial verification pass, commit `86b8c69`):** CLAUDE.md's new
"Planning Directory Archive Policy" classification table backtick-cited `.planning/milestone.lock`
in its combined "loose top-level files" row. That file is an untracked, machine-written runtime
lock created by gsd-core's phase-lock mechanism — unlike its sibling `.planning/state.json` (cited
in the same row), it was not covered by `.gitignore` and not in `doc-links.test.sh`'s
`ALLOW_ABSENT` array. In a genuine clean checkout the file does not exist, so
`bash scripts/__tests__/doc-links.test.sh` failed: "Results: 5 passed, 1 failed" —
"FAIL: dead path: .planning/milestone.lock". This was independently reproduced at both `af6ca24`
(plan 91-02's own claimed-green commit) and `86b8c69`/`e873fd1` via disposable `git worktree`
checkouts, in contrast to the SUMMARY's and code review's "6 passed, 0 failed" claims, which were
genuinely measured but only against the executor's own working directory, where the lock file
happened to physically exist (untracked) at the moment of the check.

**Fix (commit `e5f4e5f`):** Added `.planning/milestone.lock` to `.gitignore`, directly modeled on
the existing `.planning/state.json` precedent one line above it, with a comment explaining the
rationale and naming the Phase 91 gap it closes. This reuses `doc-links.test.sh`'s existing
gitignore-skip mechanism (`git check-ignore -q`) with zero code change to the test script and no
growth of `ALLOW_ABSENT` — exactly the "cleanest fix" option the original gap report identified.

**Re-verification (this pass):** Reproduced clean in a fresh disposable `git worktree` at HEAD —
6 passed, 0 failed — and confirmed via `git check-ignore -v` that the skip is attributable to the
new `.gitignore:57` line specifically, with `ALLOW_ABSENT` unchanged at 4 entries. Also swept every
other citation in the same policy section for the identical defect class (tracked-vs-clean-checkout
mismatch) and found no sibling instance. STATE.md's three relative-form Quick Tasks links were
checked by hand, since the gate's own `PATH_PREFIX_RE` cannot see that form (F-5) — all three
resolve. This is the kind of local-vs-clean-checkout gap the phase's own new policy text now
explicitly documents ("Note on local vs. clean-checkout state"), so the project both wrote the rule
and, in the same phase, needed the rule applied to itself before it could close.

---

_Verified: 2026-09-06 (re-verification)_
_Verifier: Claude (gsd-verifier)_
