---
phase: "91"
slug: "planning-hygiene-archive-policy-execution"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-09-07"
reconstructed_from: artifacts   # State B — no VALIDATION.md existed; rebuilt from 2 PLAN/SUMMARY pairs + 91-VERIFICATION.md
---

# Phase 91 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

`nyquist_compliant: false` here is **narrow and specific**, not a blanket gap: exactly one clause of
DOC-15 — the deletion of the gitignored `.planning/ui-reviews/` — is manual-only, because no
non-vacuous automated formulation exists (reasoned below). Every other clause of DOC-14, DOC-15 and
DOC-16 has automated verification wired into CI.

This phase's plans carried an explicit prohibition on new guards (D-04, citing CLAUDE.md calibration
rules 1, 3 and 5). The operator was shown that conflict at the validate-phase gate and chose to add
tests anyway; `scripts/__tests__/archive-policy.test.sh` is the result. It is deliberately small —
149 lines, 11 assertions, guarding one CLAUDE.md section plus a handful of directory-state facts.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Plain `bash` + the repo's own `scripts/__tests__/_helpers.sh` assertion harness (no runner framework) |
| **Config file** | none — `_helpers.sh` provides `assert_*`, `PASS_COUNT`/`FAIL_COUNT`, and `verify_own_assertion_count` |
| **Quick run command** | `bash scripts/__tests__/archive-policy.test.sh` |
| **Full suite command** | `bash scripts/__tests__/doc-links.test.sh && bash scripts/__tests__/archive-policy.test.sh` |
| **Estimated runtime** | ~2 seconds combined |
| **CI wiring** | `test-scripts` job in both `.github/workflows/ci-cloudrun.yml` and `ci-railway.yml`; both gate `deploy` |

**Run these in a disposable checkout, not the working tree.** Both suites decide verdicts by
whether files exist, so an untracked file in your tree changes the answer. Use
`git worktree add --detach "$(mktemp -d)/check" HEAD`, run inside it, then
`git worktree remove --force`. This phase shipped a defect precisely because a working-tree run
reported green while a clean checkout was red — see `91-SECURITY.md` § Materialized Threats.

---

## Sampling Rate

One automated check per requirement clause, run on every push via `test-scripts`. The subject is
static documentation and directory state, so there is no runtime behaviour to sample at a higher
rate — a single post-commit verdict is the Nyquist floor and the ceiling here.

---

## Per-Task Verification Map

| Plan | Task | Requirement | Automated verification | Status |
|---|---|---|---|---|
| 91-01 | T1 — simulated-absence probe proving the two new `ALLOW_ABSENT` entries load-bearing | DOC-16 | `doc-links.test.sh` (probe reproduced in-plan: 6/0 with the paths present, and again with them moved aside) | COVERED |
| 91-01 | T2 — write the policy section, extend `ALLOW_ABSENT`, create the archive destination | DOC-14, DOC-16 | `archive-policy.test.sh` groups 1–2; `doc-links.test.sh` | COVERED |
| 91-02 | T1 — blocking `checkpoint:decision` before the irreversible deletion | DOC-15 | none — a human gate, by design | MANUAL-ONLY |
| 91-02 | T2 — `rm -rf .planning/ui-reviews/` | DOC-15 | none possible — see Manual-Only below | MANUAL-ONLY |
| 91-02 | T3 — archive move, `research/` delete, STATE.md repoint, all in one commit | DOC-15, DOC-16 | `archive-policy.test.sh` groups 3–4; `doc-links.test.sh` | COVERED |

### What `archive-policy.test.sh` asserts (11 assertions)

| Group | Requirement | Assertion | Accident guarded |
|---|---|---|---|
| 1 | DOC-14 | `## Planning Directory Archive Policy` heading, `\| Entry \| Verdict \| Why \|` table header, and close-procedure step 1 all present in CLAUDE.md | Section mangled or dropped during an unrelated CLAUDE.md edit |
| 2 | DOC-14 | Every top-level `.planning/` entry from `git ls-tree HEAD` has a backtick-quoted row in the table | A new `.planning/` entry added without classifying it — silently reopening the judgment call DOC-14 closes |
| 3 | DOC-15 | No `*-SUMMARY.md` remains under `.planning/quick/`; the five known files are present under `.planning/milestones/quick/` | Finishing a quick task and forgetting to archive it |
| 4 | DOC-15 | No file under `.planning/research/` is byte-identical (`cmp`) to a `.planning/milestones/v*-RESEARCH-*.md` counterpart | A stale duplicate research copy reappearing |

**Group 2 derives from `git ls-tree`, never `ls`.** Tracked state is the right source: `ls` also
sees untracked runtime files (`.planning/milestone.lock`, `.planning/state.json`) that were never
meant to carry a classification row, and enumerating from the filesystem instead of the index is the
exact mistake that shipped this phase's defect.

**Group 2 matches versioned entries by placeholder.** `.planning/v4.4-MILESTONE-AUDIT.md` is covered
by a `.planning/<vX.Y>-MILESTONE-AUDIT.md` row — the angle-bracket form the table already uses for
`<vX.Y>-phases/`. A literal match would have gone stale at v4.5 and redded the suite the moment
`/gsd-audit-milestone` ran for the next milestone: a false-positive treadmill rather than an
accident guard.

**Groups 3 and 4 assert the policy, not a snapshot.** Neither asserts a directory is empty or
absent: a quick task mid-flight (PLAN written, SUMMARY not yet) legitimately lives under
`.planning/quick/`, and a fresh research pass after the next `/gsd-new-milestone` legitimately
repopulates `.planning/research/`. Asserting absence would red on correct behaviour.

**Negative cases were exercised, not assumed.** Each of groups 1, 3 and 4 was proved able to fail by
temporarily reintroducing the condition it guards (a stale quick-task SUMMARY, a byte-identical
research duplicate), and group 2 by committing an unclassified probe file. All four flipped to FAIL
and were reverted. A guard never observed failing is not known to work.

---

## Manual-Only

| Item | Requirement | Why no automated check |
|---|---|---|
| `.planning/ui-reviews/` was deleted (4 directories, 21 files, 1.0 MB) | DOC-15 | The directory is gitignored, so an absence assertion **passes trivially in every clean checkout whether or not the deletion happened** — a guard that cannot fail, which is the vacuity failure `doc-links.test.sh`'s non-vacuity floor exists to prevent. Worse, it would red locally the moment someone legitimately re-runs `/gsd-ui-review`. No non-vacuous formulation was found. Evidence is the measured pre-state recorded in `91-02-SUMMARY.md` per D-13, and the human checkpoint answer. |
| The Task 1 checkpoint was answered by a person | DOC-15 | A human decision gate on an irreversible deletion. Automating it would defeat its purpose. Recorded verbatim ("approve", no salvage location) in `91-02-SUMMARY.md` and as accepted risk R-91-02 in `91-SECURITY.md`. |
| STATE.md's three Quick Tasks `Directory` links resolve | DOC-16 | The links use a `./quick/` relative form that `doc-links.test.sh`'s `PATH_PREFIX_RE` does not match (finding F-5), so a green suite is a **vacuous pass** for this clause. Left manual rather than widening the regex, which would pull unrelated relative paths across the repo into scope. Checked by hand in `91-VERIFICATION.md`. |

---

## Validation Audit 2026-09-07

| Metric | Count |
|--------|-------|
| Gaps found | 2 (DOC-14, DOC-15) |
| Resolved | 2 — one new suite, 11 assertions, wired into both CI workflows |
| Escalated | 1 clause (DOC-15's `ui-reviews` deletion) → Manual-Only |

The suite went **red on its first run** and was right to: `.planning/v4.4-MILESTONE-AUDIT.md`, added
an hour earlier by `/gsd-audit-milestone`, had no classification row. Closed in commit `4b54ad0`,
which adds the row and teaches the matcher the placeholder form.

**Clean-checkout results at `4b54ad0`:** `archive-policy` 11/0, `doc-links` 6/0, `ci-wiring` 41/0,
`failsafe-binding` 31/0.

---

## Sign-Off

- [x] Every requirement clause has automated verification or a written manual-only reason
- [x] New suite registered in `scripts/__tests__/README.md` (`**11 assertions.**`) and self-count-checked
- [x] Wired into `test-scripts` in both workflow files, as a matched pair
- [x] Each assertion group observed failing on its own negative case
- [x] Verified in a clean checkout, not the working tree
- [x] `status: validated` set in frontmatter

**Approval:** validated 2026-09-07 — PARTIAL (`nyquist_compliant: false`, scoped to the one
manual-only DOC-15 clause named above).
