---
phase: 91-planning-hygiene-archive-policy-execution
verified: 2026-09-06T23:55:00Z
status: gaps_found
score: 2/3 must-haves verified
behavior_unverified: 0
overrides_applied: 0
gaps:
  - truth: "bash scripts/__tests__/doc-links.test.sh passes (6 passed, 0 failed) in the same commit that moves the files (DOC-16 / ROADMAP SC3), against a genuine clean checkout"
    status: failed
    reason: >
      CLAUDE.md's new "Planning Directory Archive Policy" classification table (landed in
      commit 8192d66, part of plan 91-01) backtick-cites `.planning/milestone.lock` inside the
      combined "loose top-level files" row. That file is an untracked, machine-written runtime
      lock (created by gsd-core's phase-lock mechanism) that is NOT covered by .gitignore
      (unlike its sibling `.planning/state.json`, which the same row also cites and which IS
      gitignored at .gitignore:50) and is not in doc-links.test.sh's ALLOW_ABSENT array. In a
      genuine clean checkout the file does not exist, so the gate fails.

      Verified independently at BOTH commits, via disposable `git worktree add --detach`
      checkouts (never touching the working tree):
        - at af6ca24 (the commit plan 91-02's SUMMARY claims is "6 passed, 0 failed"):
          "Results: 5 passed, 1 failed" — "FAIL: dead path: .planning/milestone.lock
          cited in: CLAUDE.md .planning/STATE.md"
        - at HEAD (e873fd1): identical failure, byte-for-byte same output.

      The SUMMARY's and code review's "6 passed, 0 failed" claims are not fabricated — they were
      genuinely measured — but against the executor's own working directory, where this session's
      lock file happened to physically exist (untracked) at the moment the check ran. This is
      exactly the local-vs-clean-checkout trap the new policy section itself documents in its
      "Note on local vs. clean-checkout state" paragraph, applied here to a citation nobody
      thought to isolate in a scratch clone before trusting the local green.
    artifacts:
      - path: "CLAUDE.md"
        issue: "Line ~197 (loose top-level files row) backtick-cites `.planning/milestone.lock`, a path absent from any clean checkout and not allow-listed or gitignored"
    missing:
      - "Add `.planning/milestone.lock` to `.gitignore` (matching the existing `.planning/state.json` precedent one line above it — both are described in that same .gitignore block as GSD machine-readable state that should never be tracked). This is the cleanest fix: it reuses doc-links.test.sh's existing gitignore-skip mechanism with zero code change and no new ALLOW_ABSENT entry, and needs no `<verify>` rewording since ALLOW_ABSENT's own comment already says 'keep this list tiny.'"
      - "Alternative if .gitignore is judged out of scope: add `.planning/milestone.lock` to ALLOW_ABSENT with a written reason (it is created only for the duration of an active phase lock and absent otherwise), following the same shape as the four existing entries."
      - "Re-run `bash scripts/__tests__/doc-links.test.sh` inside a disposable `git worktree` (not the live tree) to confirm the fix holds in the clean-checkout state before closing the phase."
human_verification: []
---

# Phase 91: Planning Hygiene — Archive Policy & Execution Verification Report

**Phase Goal:** The repo states, in writing, which planning directories are "finished" and
archived at milestone close versus which stay live, and that policy is executed against the
current backlog in the same change that repoints every link it breaks.

**Verified:** 2026-09-06
**Status:** gaps_found
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth (ROADMAP Success Criterion) | Status | Evidence |
|---|---|---|---|
| 1 | A written policy states which planning directories archive at milestone close, which stay live, which are deleted (SC1 / DOC-14) | ✓ VERIFIED | `CLAUDE.md:172` carries `## Planning Directory Archive Policy` with a 10-row `Entry \| Verdict \| Why` table covering all directory-shaped top-level `.planning/` entries plus one combined row for the 11 loose top-level files, and a numbered close procedure whose step 1 states the allow-list/repoint-FIRST ordering rule. All required verdicts present: `quick/`→archive, `research/`→delete, `ui-reviews/`→delete, `seeds/`→stays live (with reason). Two code-review warnings (WR-01, WR-02) assessed below — both cosmetic, neither reopens a judgment call on any of the four ROADMAP-named entries. |
| 2 | `.planning/quick/`'s completed tasks and stale `.planning/research/` are archived/removed, `.planning/ui-reviews/` deleted, `.planning/seeds/` untouched (SC2 / DOC-15) | ✓ VERIFIED | `git ls-files .planning/quick` → 0. `git ls-files .planning/milestones/quick` → 6 (5 archived files + README.md). `test -e .planning/research` → absent; all 5 deleted files confirmed byte-identical to `.planning/milestones/v4.0-RESEARCH-*.md` via `diff -q` against the pre-deletion git blob (`af6ca24^:.planning/research/*.md`) — zero diffs. `find .planning/ui-reviews -type f` → 0, `test -e .planning/ui-reviews` → absent. `git status --porcelain .planning/seeds` → silent; `git ls-files .planning/seeds` → 2 (unchanged). |
| 3 | `doc-links.test.sh` passes in the same commit that moves the files; STATE.md's links resolve, never left dangling (SC3 / DOC-16) | ✗ FAILED | See gap below. `git show --stat af6ca24` confirms all 11 path changes (5 renames, 5 deletions, 1 modification) are in that one commit — the same-commit mechanics of DOC-16 are correctly executed. STATE.md's three `./milestones/quick/*-SUMMARY.md` links do resolve (checked directly, since F-5 correctly notes doc-links.test.sh's `PATH_PREFIX_RE` cannot see the `./` relative form). **But the gate itself is measurably RED in a clean checkout** at both af6ca24 and HEAD, due to an unrelated citation (`.planning/milestone.lock`) added to CLAUDE.md by the same commit — so the literal criterion "doc-links.test.sh passes... in the same commit" is not met. |

**Score:** 2/3 truths verified (roadmap-level); the one failure is narrow and mechanically fixable, not a design defect.

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `CLAUDE.md` § Planning Directory Archive Policy | Closed classification table + numbered close procedure | ✓ VERIFIED (content) / ⚠️ carries the defect | Section present, substantive, correctly positioned (line 172, between Testing & Verification and Claude Code / GSD Setup). Its own "loose top-level files" row is the source of the gate failure (see gap). |
| `scripts/__tests__/doc-links.test.sh` `ALLOW_ABSENT` | 4 entries: `.planning/phases/`, `.planning/REQUIREMENTS.md`, `.planning/quick/`, `.planning/research/` | ✓ VERIFIED | Exactly 4 elements, in that order, each with a written justification in the comment block above. Confirmed load-bearing under simulated absence (re-derived independently, matches SUMMARY's probe). |
| `.planning/milestones/quick/README.md` | Tracked file making the archive directory exist in a clean checkout | ✓ VERIFIED | `git ls-files .planning/milestones/quick` includes `README.md`; content matches the plan's charter-not-index requirement (no filename enumeration). |
| `.planning/milestones/quick/{260809-0rz,260823-d7k,260906-eey}-*.md` | 5 archived quick-task files | ✓ VERIFIED | All 5 present and tracked; corresponding source paths under `.planning/quick/` return zero tracked files. |
| `.planning/STATE.md` | 3 repointed Directory links, header/data otherwise unchanged | ✓ VERIFIED | Header `| # | Description | Date | Commit | Directory |` byte-identical (still parseable by `markdown-table.cjs`). All 3 links resolve to real files on disk. |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `CLAUDE.md`'s `.planning/milestones/quick/` citation | the directory's existence | `README.md` tracked file | ✓ WIRED | `git ls-files` confirms tracked; resolves in a clean checkout. |
| `ALLOW_ABSENT` entries `.planning/quick/`, `.planning/research/` | their citations in `ROADMAP.md` / pending todo | doc-links skip logic | ✓ WIRED | Reproduced the simulated-absence probe result independently (6 passed, 0 failed) at both commits, when quick/research citations are the only absent paths. |
| `CLAUDE.md`'s `.planning/milestone.lock` citation | the file's existence | (none — no ALLOW_ABSENT entry, no .gitignore rule) | ✗ NOT_WIRED | Untracked, ungitignored, absent in clean checkout → dead path. This is the gap. |
| `STATE.md`'s 3 `Directory` cells | archived SUMMARY files | `./milestones/quick/...` relative links | ✓ WIRED | Resolved directly (doc-links.test.sh's `PATH_PREFIX_RE` cannot see this form — F-5, confirmed correct) — checked by hand, all 3 resolve. |

### Probe Execution

| Probe | Command | Result | Status |
|---|---|---|---|
| doc-links gate at commit af6ca24, clean checkout | `git worktree add --detach <scratch> af6ca24 && bash scripts/__tests__/doc-links.test.sh` | "Results: 5 passed, 1 failed" — dead path `.planning/milestone.lock` | FAILED |
| doc-links gate at HEAD (e873fd1), clean checkout | `git worktree add --detach <scratch> HEAD && bash scripts/__tests__/doc-links.test.sh` | Identical failure | FAILED |
| doc-links gate at HEAD, live working tree (matches SUMMARY/REVIEW methodology) | `bash scripts/__tests__/doc-links.test.sh` (run in-place) | "Results: 6 passed, 0 failed" (not independently re-run here, but consistent with SUMMARY/91-REVIEW.md's reported output given `.planning/milestone.lock` is physically present, untracked, in this working tree) | PASS (vacuous — working tree only, not a clean checkout) |
| `git show --stat af6ca24` — DOC-16's core claim of 11 path changes in one commit | `git show --stat af6ca24` | 5 renames (`{ => milestones}/quick/*`), 5 `delete mode` lines under `.planning/research/`, 1 STATE.md modification — 11 total | PASS |
| research byte-identity re-check | `diff -q` of `af6ca24^:.planning/research/*.md` vs `.planning/milestones/v4.0-RESEARCH-*.md` for all 5 files | No output, exit 0 for all 5 | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| DOC-14 | 91-01 | Written archive policy, closed enumeration | ✓ SATISFIED | Section present and substantively complete; two cosmetic clarity warnings noted, not blocking. |
| DOC-15 | 91-02 | Policy executed against current backlog | ✓ SATISFIED | quick/ archived, research/ deleted, ui-reviews/ deleted, seeds/ untouched — all directly confirmed on disk. |
| DOC-16 | 91-01, 91-02 | doc-links.test.sh green in the same commit; STATE.md links resolve, never dangling | ✗ BLOCKED | Same-commit mechanics correct; STATE.md links resolve; but the gate itself fails in a clean checkout due to the `.planning/milestone.lock` citation. REQUIREMENTS.md currently marks this `Complete` — that status is not yet earned. |

No orphaned requirements: REQUIREMENTS.md maps only DOC-14/15/16 to Phase 91, matching both plans' frontmatter.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| `CLAUDE.md` | ~197 | Backticked path citation (`.planning/milestone.lock`) that resolves only on the author's own machine, never in a clean checkout or CI | 🛑 Blocker | Reds `bash scripts/__tests__/doc-links.test.sh`, which gates `deploy` in both `.github/workflows/ci-cloudrun.yml` and `ci-railway.yml` via the `test-scripts` job — a real deploy-blocking regression, not a documentation nit. |

No `TBD`/`FIXME`/`XXX` markers found in the phase's modified files. No stub patterns, no placeholder implementations — this is a prose/data-only phase and the content is genuinely substantive.

### Code Review Findings (91-REVIEW.md) — Assessed Against DOC-14

**WR-01** (close-procedure step 2 doesn't call out that `.planning/quick/`'s row is typically
already empty by close time, since it archives continuously per-task): **Cosmetic.** It concerns
the close *procedure's* wording, not the classification table's verdict. The verdict for
`.planning/quick/` (`archive`) is unambiguous and correctly stated elsewhere in the same row; a
reader following step 2 at a literal empty directory would not face a judgment call about what to
do (there's nothing there to move), only mild surprise. Does not reopen DOC-14's no-judgment-call
property for any of the ROADMAP-named entries.

**WR-02** (`.planning/todos/` itself has no row, only its two children `completed/` and
`pending/`): **Cosmetic.** Both children agree on verdict (`stays live`), so no live classification
decision is actually missing — a reader asking "does `.planning/todos/` archive?" can answer
correctly by reading either child row. The section's own intro claim ("every top-level entry") is
technically imprecise for this one case, but it does not produce an incorrect or ambiguous verdict.

Neither warning is treated as a gap; both are accurately characterized as documentation-clarity
issues in 91-REVIEW.md itself, which the reviewer explicitly declined to escalate.

### Human Verification Required

None. The one gap found (dead-path citation) is objectively falsifiable and was confirmed by
direct command execution, not by judgment.

### Gaps Summary

One gap, narrow in scope: CLAUDE.md's new archive-policy table (landed in plan 91-01's commit
`8192d66`, itself an ancestor of the same commit lineage that plan 91-02's `af6ca24` and current
HEAD `e873fd1` build on) cites `.planning/milestone.lock` — a genuine, untracked, non-gitignored
runtime lock file — as a plain backticked path. `scripts/__tests__/doc-links.test.sh` correctly
flags this as a dead path in any real clean checkout, which was independently reproduced here
at both `af6ca24` and `HEAD` using disposable `git worktree` checkouts (never touching the
project's actual working tree). This means **DOC-16's literal criterion — "doc-links.test.sh
passes ... in the same commit that moves the files" — is not met**, despite the SUMMARY and the
prior code review both reporting "6 passed, 0 failed." Both of those runs were executed against
the live working directory, where the lock file happened to physically exist (as an untracked,
in-progress session artifact) at the moment of measurement — precisely the local-vs-clean-checkout
trap that the new policy section's own "Note on local vs. clean-checkout state" paragraph warns
against, here applied to a citation nobody isolated in a scratch clone before trusting the local
green.

The fix is small and does not require touching any of the guarded arrays (`SCAN_FILES`,
`MIN_EXPECTED_PATHS`, `EXCLUDED_HISTORICAL`, `PATH_PREFIX_RE`) or growing `ALLOW_ABSENT` beyond
its existing shape: add `.planning/milestone.lock` to `.gitignore`, following the exact precedent
already set one line above it for `.planning/state.json` (both are machine-owned runtime state
that should never be tracked). That single line lets doc-links.test.sh's existing
gitignore-skip mechanism absorb the citation for free — no new code, no new array entry, no
change to any file this phase already touched except `.gitignore` itself. The alternative —
adding a fifth `ALLOW_ABSENT` entry — also works and matches the phase's stated pattern, but
is a slightly worse fit since the file isn't cyclically archived/recreated the way the other
four entries are; it is simply absent except during an active lock.

Everything else in the phase — the written policy's substance, its coverage of every ROADMAP-named
entry, the actual archival/deletion execution, the byte-identity safety check before deleting
research/, the STATE.md repoint, and the same-commit mechanics DOC-16 asks for — is real,
substantive, and independently verified against the actual git history and filesystem state,
not against SUMMARY prose.

---

_Verified: 2026-09-06_
_Verifier: Claude (gsd-verifier)_
