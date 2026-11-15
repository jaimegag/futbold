---
phase: 134-head-scrub-counts-only-measurement
verified: 2026-11-15T05:07:19Z
status: passed
score: 8/8 must-haves verified
covered_files:
  - .planning/phases/134-head-scrub-counts-only-measurement/134-01-PLAN.md
  - .planning/phases/134-head-scrub-counts-only-measurement/134-01-SUMMARY.md
  - .planning/phases/134-head-scrub-counts-only-measurement/134-02-PLAN.md
  - .planning/phases/134-head-scrub-counts-only-measurement/134-02-SUMMARY.md
  - .planning/phases/134-head-scrub-counts-only-measurement/134-03-PLAN.md
  - .planning/phases/134-head-scrub-counts-only-measurement/134-03-SUMMARY.md
  - .planning/phases/134-head-scrub-counts-only-measurement/134-04-PLAN.md
  - .planning/phases/134-head-scrub-counts-only-measurement/134-04-SUMMARY.md
  - .planning/phases/134-head-scrub-counts-only-measurement/134-05-PLAN.md
  - .planning/phases/134-head-scrub-counts-only-measurement/134-05-SUMMARY.md
  - .planning/phases/134-head-scrub-counts-only-measurement/134-06-PLAN.md
  - .planning/phases/134-head-scrub-counts-only-measurement/134-06-SUMMARY.md
  - .planning/phases/134-head-scrub-counts-only-measurement/134-CONTEXT.md
  - .planning/phases/134-head-scrub-counts-only-measurement/134-MEASUREMENT.md
  - .planning/phases/134-head-scrub-counts-only-measurement/134-REVIEW-DISPOSITION.md
  - .planning/phases/134-head-scrub-counts-only-measurement/134-REVIEW.md
  - .planning/todos/pending/2026-11-05-fix-stale-archived-verification-reports.md
  - CLAUDE.md
  - frontend/src/features/import/ImportPreviewTable.test.tsx
  - frontend/src/features/roster/PlayerTable.test.tsx
  - frontend/src/features/tournament/LeagueStandingsTable.test.tsx
  - scripts/seed-demo.sql
covered_digest: "v4:sha256:ff2309a1490ac3acd50ffd7ed47f3877ca57ffc949cc3a29740140a86ebfc5c1"
behavior_unverified: 0
overrides_applied: 1
overrides:
  - must_have: "After the scrub, the measurement reads 0 in HEAD for the team name and its derived forms (abbreviations and the custom-domain slug); --scope head --expect-zero NAME,TEAM exits 0"
    reason: "TEAM_FULL, TEAM_W12 and TEAM_SLUG read 0 at HEAD. The only remaining TEAM hits are TEAM_ABBR: 1 hit inside an `integrity` hash value in frontend/package-lock.json and 12 of the repo's 14 tracked binary files (compressed image bytes). Both are byte coincidences of a short case-sensitive abbreviation, and editing either would corrupt the file. --expect-zero NAME,TEAM exiting 1 solely on TEAM_ABBR is an accepted, recorded deviation; --expect-zero NAME must exit 0 (it does)."
    accepted_by: "operator (close checkpoint)"
    accepted_at: "2026-11-07T00:00:00Z"
re_verification:
  previous_status: passed
  previous_score: 8/8
  reason: "Previous report read stale: CLAUDE.md and two covered test files changed after it (Phases 135/136 docs, quick task 261114-wwi review fixes); 134-REVIEW.md and 134-REVIEW-DISPOSITION.md are new."
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  human_items_resolved:
    - "Process-only judgment-tier prohibitions of plans 01-06: resolved by 134-UAT.md test 8 (operator, pass, two disclosed exceptions written nowhere)"
deferred:
  - truth: "GCP identity values at HEAD are measured, not scrubbed (83 HEAD files now; the three values Phase 135 D-01 keeps by design)"
    addressed_in: "Phase 135"
    evidence: "CONTEXT domain: GCP identity values are measured here but not scrubbed from HEAD (SEC-05, Phase 135); CLAUDE.md 'Git history: rewritten in v6.2' keeps SQL_INSTANCE, WIF_POOL, WIF_PROVIDER by design"
---

# Phase 134: HEAD Scrub & Counts-Only Measurement Verification Report

**Phase Goal:** The operator can measure, by category and without printing a single value, how much real
player-name, team-name and GCP-identity data the repo holds in HEAD, in every blob of every ref and in every
commit message. The tracked files at HEAD then hold no real player name and no real team name, replaced with
the synthetic Riverbend FC set as ordinary commits on top of the existing history. No real value is written
into any tracked file, commit message or planning artifact along the way.
**Verified:** 2026-11-15T05:07:19Z (previous: 2026-11-08, passed 8/8, later read `stale`)
**Status:** passed
**Re-verification:** Yes. The previous report went stale because covered files changed after it, not because of a gap.

This report holds labels, counts and paths only. It is built from counts-only tool output (`local/134-measure.py`,
which checks its own output for leaked values). None of the following was opened: a names, expressions, labels,
exclusions or values file, `frontend/.env.local`, `frontend/dist`, or `local/136-*` data. No patch content over a
scrubbed file's history was printed. One `git show 69d0a9fe -- frontend` was piped straight into a count of
skip/only markers, with output `0`. That commit is post-scrub and gate-clean.

## What changed since the previous report

| Change | Commit(s) | Effect on Phase 134's must-haves |
|---|---|---|
| CLAUDE.md: Phase 135 SHA repoint, Phase 136 history-rewrite section and fixes | `1fc79182`, `1cb91dca`, `2ff721b2` | None on the D-15/D-16/D-19 passages; `--where CLAUDE.md` still prints nothing |
| CLAUDE.md IN-04 (branding sentence in plain prose) and IN-05 (carve-out says to run at the repo root from a clean working tree) | `69d0a9fe` | Confirmed at lines 758 and 568 |
| `LeagueStandingsTable.test.tsx` IN-06 (unused `teamName` override dropped, so the call reads `ourTeamRow()`) | `69d0a9fe` (1/1 lines) | Test count unchanged |
| `ImportPreviewTable.test.tsx` IN-07 (whole synthetic pair `C. Reeve` / `Caspian Reeve`, pool player in `scripts/seed-demo.sql`) | `69d0a9fe` (2/2 lines) | Test count unchanged |
| `134-REVIEW.md` (0 critical, 4 warning, 11 info) and `134-REVIEW-DISPOSITION.md` (15 rows: 13 fixed, 2 named residuals) | `f041c5b7`, `81dc9515` | New covered artifacts; both measure 0 (`--where` prints nothing) |
| Untracked `local/` tool fixes WR-01..04, IN-01/02/03/08/09 | none (gitignored) | Re-ran the tools below; all exit as expected, 0 tracebacks |
| Phase 135 history rewrite | (v6.2) | Every hash changed by design; see truth 6 |

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / PRIV-02: one command in `local/` prints counts only per category and scope; nonzero before any edit; an empty or missing list fails; neither script nor list is tracked | ✓ VERIFIED | Re-run at HEAD `04db5e47`: `python3 -I local/134-measure.py --scope all --summary` exit 0, NAME/TEAM/GCP rows across all 10 scopes, label and count only. The nonzero pre-edit baseline is still on record in `134-MEASUREMENT.md` (lines 1-494, unchanged since the last verification; covered by digest). `--validate` prints `VALIDATE: ok (186 expressions, 22 labels, 28 exclusion rows)`. `git ls-files local` is empty, and `git check-ignore` confirms `local/134-measure.py` is ignored. The engine's docstring still states the D-08 exit-2 contract for a missing or empty list. WR-01 hardened `batch_read` and IN-08 makes uncaught exceptions exit 2 without values. The missing/empty-list refusal was proven in the previous report and in UAT test 1; not re-run here |
| 2 | SC2 / PRIV-01: HEAD reads 0 for player names (live tests, CLAUDE.md, archived docs, this phase's own artifacts) | ✓ VERIFIED | `python3 -I local/134-measure.py --scope head --expect-zero NAME` prints `EXPECT-ZERO: ok`, exit 0. `--scope all`: the NAME row is 0 in every scope (head_files, head_binary_files, blobs, blobs_binary, commits, messages, tag_messages, ref_names, paths, stash_notes). Every P01..P18 form reads 0. `--where` prints nothing for CLAUDE.md, the three test files, `134-REVIEW.md`, `134-REVIEW-DISPOSITION.md` and `261114-wwi-SUMMARY.md`. UAT test 9 (operator's own full-name spot-check): pass |
| 3 | SC2 / PRIV-01: HEAD reads 0 for the team name and derived forms | PASSED (override) | TEAM_FULL 0, TEAM_W12 0, TEAM_SLUG 0 in every scope. `--expect-zero NAME,TEAM` prints `EXPECT-ZERO: FAILED TEAM` and exits 1, solely on TEAM_ABBR. TEAM_ABBR sits in 1 HEAD text file (1 hit) and 12 HEAD binary files. `--where frontend/package-lock.json` names line 11206, which matches the shape `"integrity": "sha512-<base64>"`. That is identical to the override's scope. In history, TEAM_ABBR is in 7 text blobs and 13 binary blobs, with 0 messages. That is the AR-134-01 by-design residue Phase 135 kept. The override is carried forward; it still applies exactly |
| 4 | SC2: every replacement comes from the synthetic Riverbend FC set in `scripts/seed-demo.sql` | ✓ VERIFIED | `--validate` ok (it checks replacements against the seed players block and the D-13 team family). The IN-07 pair `Caspian Reeve` occurs in `scripts/seed-demo.sql` (count 1). The last change to `scripts/seed-demo.sql` is still `3949165f` (D-20, pool widened before the baseline) |
| 5 | SC3: frontend gate, `mvn -B verify`, every `scripts/__tests__` suite green; no test deleted, skipped or weakened | ✓ VERIFIED | Regression check of what changed. `npx vitest run` on the 3 covered test files: `Test Files 3 passed (3)`, `Tests 72 passed (72)`. `--test-counts` over the 3 files matches `local/134/test-counts-baseline.tsv` byte for byte (3/10/0, 49/192/0, 17/54/0), so IN-06/IN-07 removed no test or assertion. `69d0a9fe` frontend numstat is symmetric (2/2, 1/1), with 0 added skip/only/todo markers. `npx eslint` on the 2 edited files: exit 0. `npm run build`: exit 0. `doc-links.test.sh` and `archive-policy.test.sh` both PASSED in a clean worktree at HEAD (CLAUDE.md changed). Phase-close gate (unchanged evidence): 53 files / 675 tests, Surefire 201 / Failsafe 119 equal to baseline. The quick task re-ran the full frontend suite: 53/675 |
| 6 | SC4: ordinary commits on `main`; every pre-phase hash unchanged; new commit messages measure 0 | ✓ VERIFIED (point-in-time; hashes superseded by Phase 135 by design) | At phase close, all 3679 pre-phase revs were reachable and nothing was pushed (previous report, against the `local/134-pre-phase/` snapshot). Phase 135 then rewrote every ref on purpose (CLAUDE.md "Git history: rewritten in v6.2"), and the citations were repointed through the commit-map. On the rewritten graph, the pre-phase main `221bc33f` (repointed) is an ancestor of HEAD, with 85 commits since and 0 merges. The messages scope reads NAME 0 and TEAM 0 over all history. This is not a regression: SC4 bounded the *scrub's* method, and the later rewrite is Phase 135's own goal |
| 7 | D-10: 134-MEASUREMENT.md holds the before and the after records (counts-only) | ✓ VERIFIED | The file is in the covered set, and nothing changed it since the last verification (that run confirmed both halves byte for byte against `83c66d47` / `ac52347e`). `--where` prints nothing. The value gate is clean on the tree |
| 8 | D-15/D-16/D-19: CLAUDE.md branding reword, re-fingerprint carve-out, v4 note; D-19 todo filed; 0 archived reports re-fingerprinted | ✓ VERIFIED | CLAUDE.md line 758 ends "still held the real team name." (IN-04 prose form). The carve-out is at line 564, with "run at the repo root from a clean working tree" at 568 (IN-05). `FINGERPRINT_VERSION = 4` is at 548. `--where CLAUDE.md` finds 0 hits. The todo `.planning/todos/pending/2026-11-05-fix-stale-archived-verification-reports.md` is present |

**Score:** 8/8 truths verified (1 via override; 0 present, behavior-unverified)

### Deferred Items

| # | Item | Addressed In | Evidence |
|---|------|-------------|----------|
| 1 | GCP identity values in 83 HEAD files (436 blobs, 3 messages, 1 tag message) | Phase 135 (SEC-05 / D-01) | Measured, not scrubbed, by Phase 134's scope; the remaining values are the three Phase 135 kept by design |

The previous deferral "history still holds names and team forms" is now discharged. `--scope all` reads NAME 0 in
every scope, and TEAM_FULL/W12/SLUG read 0 in every scope.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `local/134-measure.py` / `.sh` (untracked) | Counts-only engine | ✓ VERIFIED | `--scope head`, `--scope all`, `--validate`, `--where`, `--test-counts` all run; 0 tracebacks; ignored by git |
| `local/134-value-gate.sh` (untracked) | D-11 gate | ✓ VERIFIED | Tree: `VALUE-GATE-134: clean (186 needles, 13 values checked)` exit 0; `--last-commit` same, exit 0 |
| `local/134-apply.py`, `local/134-gen.py` (untracked) | Apply / generator | ✓ VERIFIED (by record) | WR-02/WR-04 hardening red-checked in scratch repos per the disposition; not run here (apply writes; generator reads the names file) |
| `134-MEASUREMENT.md` | Before and after record | ✓ VERIFIED | Unchanged since the last verification |
| `frontend/src/features/roster/PlayerTable.test.tsx` | Swapped, same assertions | ✓ VERIFIED | 49 / 192 / 0 |
| `frontend/src/features/tournament/LeagueStandingsTable.test.tsx` | Swapped tracer | ✓ VERIFIED | 17 / 54 / 0 after IN-06 |
| `frontend/src/features/import/ImportPreviewTable.test.tsx` | Swapped | ✓ VERIFIED | 3 / 10 / 0 after IN-07 |
| `CLAUDE.md` | Swapped, reworded, carve-out, v4 note | ✓ VERIFIED | See truth 8 |
| `134-REVIEW.md`, `134-REVIEW-DISPOSITION.md` | Review and per-finding record | ✓ VERIFIED | 15 findings, 15 disposition rows; both measure 0 |
| D-19 todo | Filed | ✓ VERIFIED | Present in `pending/` |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `134-MEASUREMENT.md ## After` | baseline record | same tool and lists | ✓ WIRED | Unchanged file |
| `local/134-value-gate.sh` | `local/134-measure.py` needles | `exec ... --gate` | ✓ WIRED | Gate and measurement both report 186 needles / 13 values |
| HEAD replacements | `scripts/seed-demo.sql` | `--validate` replacement-source check | ✓ WIRED | ok; IN-07 pair present in the seed |

### Data-Flow Trace (Level 4)

Not applicable: no rendered dynamic data. The measurement itself was re-run instead (see spot-checks).

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| NAME zero at HEAD | `python3 -I local/134-measure.py --scope head --expect-zero NAME` | `EXPECT-ZERO: ok`, exit 0 | ✓ PASS |
| NAME,TEAM zero at HEAD | `... --expect-zero NAME,TEAM` | `FAILED TEAM`, exit 1, TEAM_ABBR only (1 file / 1 hit) | accepted deviation (override) |
| All scopes | `python3 -I local/134-measure.py --scope all --summary` | exit 0; NAME 0 in all 10 scopes; TEAM 1/12/7/13/9/0/0/0/0/0 (all TEAM_ABBR) | ✓ PASS |
| Lists valid | `--validate` | `VALIDATE: ok (186 expressions, 22 labels, 28 exclusion rows)` | ✓ PASS |
| Value gate | `bash local/134-value-gate.sh` and `--last-commit` | clean / clean, exit 0 / 0 | ✓ PASS |
| Test counts | `--test-counts <3 files>` vs baseline tsv | byte-identical | ✓ PASS |
| Changed tests | `npx vitest run <3 test files>` | 3 files / 72 tests passed | ✓ PASS |
| Lint, type-check | `npx eslint <2 files>`; `npm run build` | exit 0; exit 0 | ✓ PASS |
| Doc links, archive policy | both suites in a clean worktree at HEAD | PASSED / PASSED | ✓ PASS |
| Untracked | `git ls-files local` | empty | ✓ PASS |

Logs are under `/private/tmp/claude-501/-Users-jaime-workspace-futbold/5d66afb5-f2e6-4d6c-a453-a13aa4c81fb3/scratchpad/`
(counts and labels only).

### Probe Execution

No `scripts/*/tests/probe-*.sh` is declared by the phase. Step 7c: not applicable.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| PRIV-01 | 01-06 | No real player or team name (incl. derived forms) in any tracked HEAD file; Riverbend FC replacements; gates green | ✓ SATISFIED (with accepted TEAM_ABBR deviation, AR-134-01) | Truths 2-6; override carried forward |
| PRIV-02 | 01-03, 06 | Counts-only re-runnable measurement in `local/`, by category and scope, never printing a value, never tracked | ✓ SATISFIED | Truth 1; re-run at every scope with 0 tracebacks after the WR/IN tool fixes |

No orphaned requirement: REQUIREMENTS.md maps only PRIV-01 and PRIV-02 to Phase 134, and both are declared in the plans.

### Prohibitions (all judgment-tier)

| Prohibition | Verdict | Evidence |
|---|---|---|
| Nothing under `local/` added; no tracked guard, test or CI job for the tooling | holds | `git ls-files local` empty; the WR/IN tool fixes stayed untracked |
| No value in a record, todo, SUMMARY, review or commit message | holds | Value gate clean (tree and last commit); NAME 0 and TEAM messages 0 over all history; new review/disposition/quick SUMMARY measure 0 |
| No assertion deleted, skipped or loosened | holds | Truth 5 (test counts byte-identical after IN-06/IN-07) |
| `scripts/seed-demo.*` not edited by the scrub | holds | Last change `3949165f` (pre-baseline, D-20) |
| Process-only: no agent read `frontend/.env.local`, viewed pre-swap bytes, or opened a names/expressions file | holds (human-resolved) | `134-UAT.md` test 8, `result: pass`, which resolves the previous report's only human-verification item. The operator accepted two disclosed exceptions, written nowhere: CLAUDE.md auto-load put the real team name in the orchestrator's context, and the 134-03 executor saw the full team string once while diagnosing TEAM_FULL |

### Anti-Patterns Found

None. 0 `TBD`/`FIXME`/`XXX` markers in the two edited test files, `134-REVIEW-DISPOSITION.md`, or the CLAUDE.md
carve-out region.

### Human Verification Required

None. The previous report's only item (the process-only prohibitions) was resolved by `134-UAT.md` test 8
(`status: complete`, 10/10 pass).

### Gaps Summary

No gaps. Covered files changed after the previous report, but none of the changes regressed the phase. The
current measurement still reads NAME 0 everywhere, and every TEAM residual is TEAM_ABBR, which the carried
override covers. The value gate is clean. The three edited tests keep their exact test and assertion counts and
pass. The CLAUDE.md passages Phase 134 owns are intact and now include the IN-04/IN-05 wording fixes.

### Named Residuals (carried forward / updated)

1. **TEAM_ABBR coincidence (accepted, operator 2026-11-07, AR-134-01).** 1 lockfile `integrity` hit and 12 HEAD
   binary files. In history: 7 text blobs and 13 binary blobs, 0 messages, all kept by design by Phase 135.
2. **Stale archived VERIFICATION reports for phases 97, 100, 112, 124 (D-19).** Still tracked by the pending todo.
3. **Review residuals IN-10, IN-11 (rule 2(a)).** Recorded in `134-REVIEW-DISPOSITION.md` with reasons.
4. **Backend `mvn -B verify` and the full `scripts/__tests__` set were not re-run by this verifier.** The
   re-verification window changed no `backend/` file and no script. The two script suites a CLAUDE.md change can
   affect (doc-links, archive-policy) were re-run green in a clean worktree.

---

_Verified: 2026-11-15T05:07:19Z (re-verification; previous 2026-11-08)_
_Verifier: Claude (gsd-verifier)_
