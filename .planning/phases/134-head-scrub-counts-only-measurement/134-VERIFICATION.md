---
phase: 134-head-scrub-counts-only-measurement
verified: 2026-11-07T22:05:00Z
status: gaps_found
score: 7/8 must-haves verified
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
  - .planning/todos/pending/2026-11-05-fix-stale-archived-verification-reports.md
  - CLAUDE.md
  - frontend/src/features/import/ImportPreviewTable.test.tsx
  - frontend/src/features/roster/PlayerTable.test.tsx
  - frontend/src/features/tournament/LeagueStandingsTable.test.tsx
  - scripts/seed-demo.sql
covered_digest: "v4:sha256:5839afa26c7b3a933cc497408b58337d1591490414ae72d4f9c74592d5473d7b"
behavior_unverified: 0
overrides_applied: 1
overrides:
  - must_have: "After the scrub, the measurement reads 0 in HEAD for the team name and its derived forms (abbreviations and the custom-domain slug); --scope head --expect-zero NAME,TEAM exits 0"
    reason: "TEAM_FULL, TEAM_W12 and TEAM_SLUG read 0 at HEAD. The only remaining TEAM hits are TEAM_ABBR: 1 hit inside an `integrity` hash value in frontend/package-lock.json and 12 of the repo's 14 tracked binary files (compressed image bytes). Both are byte coincidences of a short case-sensitive abbreviation, and editing either would corrupt the file. --expect-zero NAME,TEAM exiting 1 solely on TEAM_ABBR is an accepted, recorded deviation; --expect-zero NAME must exit 0 (it does)."
    accepted_by: "operator (close checkpoint)"
    accepted_at: "2026-11-07T00:00:00Z"
gaps:
  - truth: "D-10: 134-MEASUREMENT.md holds both the before (baseline) and the after results as a committed counts-only record (Plan 03 must_have: category x scope table, per-label x form table, D-02 classification counts and exclusion rows, HEAD worklist, cross-checks, identity note, pre-edit test counts, map by label and pool id; Plan 06 must_have: fill ## After)"
    status: failed
    reason: "Plan 06's commit 67d138f0 was meant to fill `## After` but replaced most of the file instead (173 insertions, 440 deletions). At HEAD the record has no Setup, Map (D-12), Baseline category x scope, Baseline per-label x form, Classification (D-02), HEAD worklist, Cross-checks, Identity category or Pre-edit test counts section. Line 8 breaks off mid-sentence inside an unclosed code span and line 13 cites 'the baseline table of 30 rows above', which no longer exists. 134-06-SUMMARY.md does not mention the deletion. The baseline survives only in git history (c5bebf4d, 77337f9e), so the HEAD record no longer shows a before next to its after, and the D-02 exclusion record by label and path that CONTEXT asks to hand to Phase 135 is gone from HEAD."
    artifacts:
      - path: ".planning/phases/134-head-scrub-counts-only-measurement/134-MEASUREMENT.md"
        issue: "Baseline, map, classification, worklist, cross-check, identity and pre-edit test-count sections deleted by 67d138f0; header sentence truncated; dangling 'above' reference"
    missing:
      - "Restore lines 9-494 of the 77337f9e version (Setup through Pre-edit test counts; that content already passed the D-11 value gate when it was committed) above the current After subsections, repair the header sentence, and keep the After content as written"
      - "Run `bash local/134-value-gate.sh` before the commit and `--last-commit` after, per D-11"
deferred:
  - truth: "No blob in any ref and no commit message holds a real player name or team form (history NAME 76 blobs / 55 commits / 4 messages; TEAM 418 blobs / 22 binary blobs / 79 commits / 1 message)"
    addressed_in: "Phase 135"
    evidence: "PRIV-03: After the history rewrite, no blob in any ref and no commit message contains a real player name, the real team name or a derived form of it"
  - truth: "GCP identity values at HEAD (116 files) are measured, not scrubbed"
    addressed_in: "Phase 135"
    evidence: "CONTEXT domain: GCP identity values are measured here but not scrubbed from HEAD (SEC-05, Phase 135)"
---

# Phase 134: HEAD Scrub & Counts-Only Measurement Verification Report

**Phase Goal:** The operator can measure, by category and without printing a single value, how much real
player-name, team-name and GCP-identity data the repo holds in HEAD, in every blob of every ref and in every
commit message. The tracked files at HEAD then hold no real player name and no real team name, replaced with
the synthetic Riverbend FC set as ordinary commits on top of the existing history. No real value is written
into any tracked file, commit message or planning artifact along the way.
**Verified:** 2026-11-07
**Status:** gaps_found
**Re-verification:** No, initial verification

This report holds labels, counts and paths only, built from counts-only tool output
(`local/134-measure.sh`, SELF-LEAK guarded). No list, names file, map, exclusions file or `frontend/.env.local`
was opened.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / PRIV-02: one command in `local/` prints counts only per category and scope; nonzero before any edit; an empty or missing list fails; neither script nor list is tracked | ✓ VERIFIED | Re-run at HEAD `246a5577`, `--scope all --summary`: NAME/TEAM/GCP rows across head_files, binary, blobs, commits, messages, tag_messages, ref_names, paths, stash_notes. Baseline at `c5bebf4d` (before the first scrub edit `a14e7d7b`): NAME 44 HEAD files / 53 commits / 4 messages, TEAM 47 / 76 / 1, GCP 116 / 146 / 5. `--list-dir <empty dir>` exits 2 "expressions list missing"; empty list and labels files exit 2 "expressions list empty". `git ls-files local` empty; `git check-ignore` confirms `local/` and every `local/134-*` tool and list ignored. `--validate`: `VALIDATE: ok (186 expressions, 22 labels, 28 exclusion rows)` |
| 2 | SC2 / PRIV-01: HEAD reads 0 for player names (live tests, CLAUDE.md, archived docs, this phase's own artifacts) | ✓ VERIFIED | `bash local/134-measure.sh --scope head --expect-zero NAME` exit 0; `--broad` variant exit 0. Per-label rows P01..P18: 0 files, 0 hits for every form. HEAD worklist `[NAME] (none)`. `--where CLAUDE.md` prints nothing |
| 3 | SC2 / PRIV-01: HEAD reads 0 for the team name and derived forms | PASSED (override) | TEAM_FULL 0, TEAM_W12 0, TEAM_SLUG 0. TEAM_ABBR: 1 text file (`frontend/package-lock.json`, `--where` names line 11206, and that line matches the shape `"integrity": "sha512-<base64>"`) plus 12 HEAD binary files. `--expect-zero NAME,TEAM` exits 1 solely on TEAM_ABBR. Override: operator decision at the close checkpoint 2026-11-07 (see frontmatter) |
| 4 | SC2: every replacement comes from the synthetic Riverbend FC set in `scripts/seed-demo.sql` | ✓ VERIFIED | `--validate` checks every player replacement against the seed players block and every team replacement against the D-13 family; prints ok. `scripts/seed-demo.sql` and `seed-demo.sh` byte-identical since the baseline commit `191ef799` |
| 5 | SC3: frontend gate, `mvn -B verify`, every `scripts/__tests__` suite green; no test deleted, skipped or weakened | ✓ VERIFIED | Re-run: `npm run lint` exit 0, `npm run build` exit 0, `npx vitest run --no-file-parallelism` `Test Files 53 passed (53)`, `Tests 675 passed (675)` (equals baseline). `--test-counts` over the 3 edited test files reproduces `local/134/test-counts-baseline.tsv` byte for byte (3/10/0, 49/192/0, 17/54/0). Edited tests' numstat is symmetric (1/1, 21/21, 1/1); 0 added lines carry `.skip(`, `.only(`, `xit(`, `@Disabled` or `it.todo`. `doc-links.test.sh` and `archive-policy.test.sh` PASSED in a clean worktree at HEAD. Backend: not re-run (operator: optional); no `backend/` file changed during the phase, and 134-06 recorded Surefire 201 / Failsafe 119 equal to the baseline |
| 6 | SC4: ordinary commits on `main`; every pre-phase hash unchanged; new commit messages measure 0 | ✓ VERIFIED | All 3679 pre-phase revs still reachable; 66 non-main refs unchanged (origin/main at `92e4005d`, so nothing pushed); pre-phase main `0461a12d` is an ancestor of HEAD; 17 commits since, 0 merges. Messages column NAME 4 / TEAM 1 at HEAD equals the baseline, so the 17 new messages add 0 |
| 7 | D-10: 134-MEASUREMENT.md holds the before and the after records (counts-only) | ✗ FAILED | `67d138f0` deleted the baseline record (440 lines) while filling `## After`; see Gaps |
| 8 | D-15/D-16/D-19: CLAUDE.md branding reword, re-fingerprint carve-out, v4 note; D-19 todo filed; 0 archived reports re-fingerprinted | ✓ VERIFIED | CLAUDE.md: carve-out paragraph (lines 564-572), `v4:sha256` / `FINGERPRINT_VERSION = 4` note (547-548), branding line 757 holds `the real team name`; `--where CLAUDE.md` 0 hits. Todo `.planning/todos/pending/2026-11-05-fix-stale-archived-verification-reports.md` present. Reports 100, 112, 124 byte-unchanged since the plan commit; report 97 changed only by token swap, 0 `covered_digest` lines changed |

**Score:** 7/8 truths verified (1 via override; 0 present, behavior-unverified)

### Deferred Items

| # | Item | Addressed In | Evidence |
|---|------|-------------|----------|
| 1 | History blobs and commit messages still carry names and team forms (NAME 76 blobs / 4 messages; TEAM 418 blobs / 22 binary blobs / 1 message) | Phase 135 | PRIV-03 |
| 2 | GCP identity values in 116 HEAD files | Phase 135 | SEC-05, CONTEXT domain |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `local/134-measure.sh` / `.py` (untracked) | Counts-only engine | ✓ VERIFIED | Runs all scopes; fail-loud on missing/empty list; ignored by git |
| `local/134-value-gate.sh` (untracked) | D-11 gate | ✓ VERIFIED | `VALUE-GATE-134: clean (186 needles, 13 values checked)` |
| `local/134-gen.py`, lists, exclusions (untracked) | Generator, frozen lists | ✓ VERIFIED (by `--validate`) | Not opened (privacy constraint); `--validate` ok |
| `.planning/phases/134-.../134-MEASUREMENT.md` | Before and after record | ✗ PARTIAL | After present and consistent with a fresh `--scope all` run; baseline sections deleted at HEAD |
| `frontend/src/features/roster/PlayerTable.test.tsx` | Swapped, same assertions | ✓ VERIFIED | 49 tests / 192 assertions / 0 skips, unchanged |
| `frontend/src/features/tournament/LeagueStandingsTable.test.tsx` | Swapped tracer | ✓ VERIFIED | 17 / 54 / 0, unchanged |
| `frontend/src/features/import/ImportPreviewTable.test.tsx` | Swapped | ✓ VERIFIED | 3 / 10 / 0, unchanged |
| `CLAUDE.md` | Swapped, reworded, carve-out, v4 note | ✓ VERIFIED | See truth 8 |
| `.planning/todos/pending/2026-11-05-fix-stale-archived-verification-reports.md` | D-19 todo | ✓ VERIFIED | Present |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `134-MEASUREMENT.md ## After` | baseline record | same tool and lists, compared row for row | ✗ NOT_WIRED at HEAD | The After compares against a baseline the file no longer contains (comparison exists only in 134-06-SUMMARY.md and in history) |
| `local/134-value-gate.sh` | `local/134-measure.py` needles | shared engine | ✓ WIRED | Gate and measurement report the same 186 needles / 13 values |
| HEAD replacements | `scripts/seed-demo.sql` | `--validate` replacement-source check | ✓ WIRED | ok |

### Data-Flow Trace (Level 4)

Not applicable: no rendered dynamic data. The record's after-tables were checked against a fresh run instead:
`--scope all --summary` at HEAD `246a5577` reads NAME 0/0/76/0/55/4/0/0/0/0, TEAM 1/12/418/22/79/1/0/0/0/0,
GCP 116/0/617/0/146/5/1/0/0/0, identical to the After category x scope table.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| NAME zero at HEAD | `bash local/134-measure.sh --scope head --expect-zero NAME` (and `--broad`) | exit 0 / exit 0 | ✓ PASS |
| NAME,TEAM zero at HEAD | `... --expect-zero NAME,TEAM` | exit 1 on TEAM_ABBR only | accepted deviation (override) |
| Lists valid | `bash local/134-measure.sh --validate` | `VALIDATE: ok (186 expressions, 22 labels, 28 exclusion rows)` | ✓ PASS |
| Fail loud | `--list-dir <empty scratch dir>` and empty list files | exit 2 both | ✓ PASS |
| Untracked | `git ls-files local` | empty | ✓ PASS |
| Value gate | `bash local/134-value-gate.sh` | clean, exit 0 | ✓ PASS |
| Test counts | `bash local/134-measure.sh --test-counts <3 files>` | byte-identical to baseline tsv | ✓ PASS |
| Frontend gate | `npm run lint && npm run build && npx vitest run --no-file-parallelism` | exit 0; 53 files / 675 tests | ✓ PASS |
| Doc links, archive policy | both suites in a clean worktree at HEAD | PASSED / PASSED | ✓ PASS |

### Probe Execution

No `scripts/*/tests/probe-*.sh` is declared by the phase. Step 7c: not applicable.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| PRIV-01 | 01-06 | No real player or team name (incl. derived forms) in any tracked HEAD file; Riverbend FC replacements; gates green | ✓ SATISFIED (with accepted TEAM_ABBR deviation) | Truths 2-5; override recorded |
| PRIV-02 | 01-03, 06 | Counts-only re-runnable measurement in `local/`, by category and scope, never printing a value, never tracked | ✓ SATISFIED | Truth 1. The D-10 record gap concerns the committed record, not the tool |

No orphaned requirement: REQUIREMENTS.md maps only PRIV-01 and PRIV-02 to Phase 134.

### Prohibitions (all judgment-tier)

| Prohibition | Verdict | Evidence |
|---|---|---|
| Nothing under `local/` added; no tracked guard, test or CI job for the tooling | holds | `git ls-files local` empty; since `0461a12d` the only `scripts/` change is `c7b35755` (seed pool widened to 19, D-20); no `.github/` or `backend/` change |
| No push, no amend or rewrite of a pre-phase commit | holds | SC4 evidence (truth 6) |
| No value in a record, todo, SUMMARY or commit message | holds | Value gate clean; NAME 0 at HEAD; message counts equal baseline |
| No assertion deleted, skipped or loosened | holds | Truth 5 |
| `scripts/seed-demo.*` not edited by the scrub | holds | Byte-identical since `191ef799` |
| Reports 97/100/112/124 not re-fingerprinted | holds | 0 `covered_digest` lines changed |
| Archived docs token-swapped only (no reword) | LLM-judge holds, non-authoritative | 134-05 SUMMARY records `--verify-replacement-only` ok for 84 paths; not re-run here |
| Process-only: no agent read `frontend/.env.local`, viewed pre-swap bytes, or opened a names/expressions file | unverifiable after the fact, flagged for human review | No artifact can show what was read; the observable outputs (records, messages) are clean |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `134-MEASUREMENT.md` | 8-13 | Truncated sentence; reference to a deleted "baseline table ... above" | 🛑 Blocker (D-10 record) | Record no longer self-contained; see Gaps |

0 `TBD`/`FIXME`/`XXX` markers on lines added during the phase.

### Human Verification Required

None beyond the gap. The two process-only prohibitions in the table above are flagged for the operator's
end-of-phase review and are not a separate blocker.

### Gaps Summary

One gap, one root cause. Plan 06's edit to `134-MEASUREMENT.md` (`67d138f0`) was supposed to fill the
`## After` placeholder. It replaced the baseline record as well: Setup, Map (D-12), both baseline tables,
the D-02 Classification rows, the HEAD worklist, Cross-checks, the Identity note and the Pre-edit test counts
are gone from HEAD, the header sentence is cut off mid-line, and the After text points to a baseline "above"
that is no longer there. The numbers themselves are right: a fresh `--scope all` run matches the After
tables, and the baseline is intact in `77337f9e`. The fix is docs-only and small, which makes it a fixed-by-default
defect under CLAUDE.md rule 2(b): restore the deleted sections from `77337f9e` above the After
subsections, mend the header sentence, and commit through the D-11 gate. No test is needed.

Everything else holds. The counts-only tool works and fails loud. NAME reads 0 at HEAD. Three of the four
team forms read 0, and the TEAM_ABBR residue is the accepted coincidence. The frontend gate equals the
baseline, the edited tests keep identical counts, and the history and refs are untouched.

### Named Residuals (carried forward)

1. **TEAM_ABBR coincidence (accepted, operator 2026-11-07).** 1 hit in a `frontend/package-lock.json`
   `integrity` value and 12 of 14 tracked binary files at HEAD (22 binary blobs in history). **Phase 135's
   history rewrite must not apply the TEAM_ABBR needle to binary blobs or to lockfile `integrity` lines**:
   `--replace-text` would corrupt them. Express TEAM_ABBR so a global apply cannot reach those bytes, or
   exclude it there by path and blob type.
2. **Stale archived VERIFICATION reports for phases 97, 100, 112, 124 (D-19).** 0 of 42 eligible for the
   D-16 carve-out; tracked by `.planning/todos/pending/2026-11-05-fix-stale-archived-verification-reports.md`.
3. **History still holds names, team forms and identity values.** Deferred to Phase 135 (PRIV-03, SEC-05).
4. **Scrub commits are local.** They are not pushed until Phase 136, so that HEAD without names is not
   published on top of history that still holds them.
5. **Backend `mvn -B verify` and the 13 script suites were not re-run by this verifier.** The phase
   changed no `backend/` file, and its only `scripts/` change came before the baseline. 134-06 recorded the
   counts equal to the baseline.
6. **Phase 134 code review not yet run.** No `134-REVIEW.md` exists. When it runs, it goes through the
   D-11 gate as well.

---

_Verified: 2026-11-07_
_Verifier: Claude (gsd-verifier)_
