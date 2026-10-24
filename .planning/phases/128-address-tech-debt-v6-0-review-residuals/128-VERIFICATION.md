---
phase: 128-address-tech-debt-v6-0-review-residuals
verified: 2026-10-24T01:43:41Z
status: human_needed
score: 28/29 must-haves verified
covered_files:
  - ".planning/phases/124-roster-rework/124-REVIEW-DISPOSITION.md"
  - ".planning/phases/126-residuals-paydown/126-REVIEW-DISPOSITION.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-01-PLAN.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-01-SUMMARY.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-02-PLAN.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-02-SUMMARY.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-03-PLAN.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-03-SUMMARY.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-04-PLAN.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-04-SUMMARY.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-CONTEXT.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-REVIEW-DISPOSITION.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-REVIEW-FIX.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-REVIEW.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-SECURITY.md"
  - ".planning/phases/128-address-tech-debt-v6-0-review-residuals/128-VALIDATION.md"
  - "backend/src/main/java/com/futbold/player/PlayerService.java"
  - "backend/src/main/java/com/futbold/tournament/TournamentService.java"
  - "backend/src/test/java/com/futbold/player/PlayerControllerIT.java"
  - "frontend/src/features/import/useImportMutations.test.ts"
  - "frontend/src/features/import/useImportMutations.ts"
  - "frontend/src/features/match/useMatchMutations.test.ts"
  - "frontend/src/features/match/useMatchMutations.ts"
  - "frontend/src/features/match/useStatsMutations.test.ts"
  - "frontend/src/features/match/useStatsMutations.ts"
  - "frontend/src/features/player-detail/PlayerTradingCard.tsx"
  - "frontend/src/features/roster/PlayerRowActions.tsx"
  - "frontend/src/features/roster/PlayerTable.test.tsx"
  - "frontend/src/features/roster/PlayerTable.tsx"
  - "frontend/src/features/roster/RosterPage.test.tsx"
  - "frontend/src/features/roster/columns.tsx"
  - "frontend/src/features/tournament/TournamentForm.test.tsx"
  - "frontend/src/features/tournament/TournamentForm.tsx"
  - "frontend/src/features/tournament/TournamentTable.test.tsx"
  - "frontend/src/features/tournament/TournamentTable.tsx"
  - "frontend/src/features/tournament/useTournamentMutations.test.ts"
  - "frontend/src/features/tournament/useTournamentMutations.ts"
covered_digest: "v3:sha256:4c669572ca97c733a2916295f43abb79a65707eccfd6012ea7f16dd9e420f60e"
covered_files_note: "Copied verbatim from verification.fingerprint. The four regenerated 123/124/126/127-VERIFICATION.md reports were passed to the command but it drops every *-VERIFICATION.md from the hashed set, so their state is evidenced in the report body (verification.status per phase, digest recomputed per report), not here. REQUIREMENTS.md, ROADMAP.md and STATE.md stay out, per CLAUDE.md § Verification fingerprints."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 27/29
  gaps_closed:
    - "D-128-11 / phase goal: verification.status reads passed for all five of Phases 123-127 (123, 124, 126, 127 regenerated at 03e54689, 4a3ec2fb, 3d904912, 48db51bd against the final code)"
    - "Cheap prose fixes: 128-VALIDATION.md last-green-run note and 128-SECURITY.md T-128-07 evidence corrected in cfe36b1e"
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "WHERE: http://localhost:5173/roster, logged in as the manager, Chrome DevTools device toolbar at 360x740, then responsive mode at exactly 768px wide. (1) At 360px look at each card's pill row (Edit, Deactivate or Reactivate, Get Link, divider, Delete) for an active and a deactivated player. (2) At 768px look at each desktop row's Actions cell where the pills wrap. (3) At 360px scroll sideways."
    expected: "Wherever a pill row wraps, the thin divider and the Delete pill sit on the same line, divider first; no line ends on a lone divider; the divider-to-Delete spacing looks as before; no horizontal scroll at 360px (ROST-20 holds)."
    why_human: "D-128-07 / 124 IN-04 is a wrapping behavior. jsdom has no layout engine (CLAUDE.md § UI Components); P3 proves the DOM grouping only."
---

# Phase 128: Address tech debt: v6.0 review residuals Verification Report

**Phase Goal:** v6.0 closes with a clean slate. The review findings and the stale verification reports that the v6.0 milestone audit carried as tech debt are fixed, or deferred with a written reason.
**Verified:** 2026-10-24T01:43:41Z (HEAD `cfe36b1e`)
**Status:** human_needed
**Re-verification:** Yes. The prior report (`e697ecc9`, gaps_found 27/29) failed one truth: four of the five 123-127 reports read `stale` after Phase 128's review-fix round changed files they cover.

## Goal Achievement

Both halves of the goal now hold at HEAD. The **review findings** half was already verified and has not regressed: no `frontend/` or `backend/` file changed after `6903e25c`. The **stale verification reports** half is closed. 123, 124, 126 and 127 were regenerated against the final code, and `verification.status` reads `passed` for all five of 123-127. The one open item is the D-128-07 real-browser wrap check, which jsdom cannot see. It routes to human verification.

### What changed since the prior report

`git diff --stat e697ecc9 HEAD` touches exactly six files: the four regenerated reports (`03e54689`, `4a3ec2fb`, `3d904912`, `48db51bd`, one file each) and `128-SECURITY.md` and `128-VALIDATION.md` (`cfe36b1e`). Specifically:

- `git diff --stat 6903e25c HEAD -- frontend backend` is empty (exit 0).
- `git diff --quiet f97bf314 HEAD -- backend` exits 0.
- `git diff --quiet e697ecc9 48db51bd -- .planning/ROADMAP.md .planning/STATE.md .planning/REQUIREMENTS.md` exits 0, and so does the same check over `e697ecc9..HEAD`.
- The working tree is clean.

### Observable Truths

Regression-checked truths carry their prior evidence. That evidence still applies because the code it reads is byte-identical at HEAD (see above). Full rows are in the prior report at `e697ecc9`.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| G1 | Goal: the audit's review findings (126 WR-01, 124 IN-01..05, 126 IN-02/03) are fixed or deferred with a reason | ✓ VERIFIED (regression) | Disposition files unchanged since `e697ecc9`. `124-REVIEW-DISPOSITION.md` shows 6× `\| fixed \|` and `open: 0`. `126-REVIEW-DISPOSITION.md` shows 5× `\| fixed \|` and `open: 0`. |
| G2 | Goal: the stale v6.0 verification reports are fixed (all five of 123-127 read passed) | ✓ VERIFIED | `verification.status` at HEAD reads `passed` for 123, 124, 125, 126 and 127. For each regenerated report I recomputed the digest with `verification.fingerprint` over that report's own `covered_files`, and it equals the stored `covered_digest` (all four MATCH, all `v3:sha256:`). The covered sets include the files that went stale before: `PlayerTable.tsx` and `columns.tsx` for 123/124/127, and `TournamentTable.tsx` and `TournamentTable.test.tsx` for 126. Each report's frontmatter reads `status: passed`. Each body records a re-verification against `e697ecc9` naming the review-fix commits (`b3ea027a`, `ad967817`, `d5c9e122`, `6903e25c`), with the code unchanged since then. |
| G3 | Phase 128's own review findings (128 WR-01, IN-01..05) are fixed; `128-REVIEW-DISPOSITION.md` reads open: 0 | ✓ VERIFIED (regression) | `open: 0` at line 30. Code unchanged since `6903e25c`. |
| 1-6 | D-128-01..03 invalidations, exclusions, spy tests, no generic guard, frontend gate green | ✓ VERIFIED (regression) | Code unchanged since the prior run at `dc3b9795`, which ran lint, build and `vitest --no-file-parallelism`: 53 files, 673 tests passed. |
| 7-11 | D-128-04 comparator, missing-last order, jersey tiebreak, click cycle; D-128-07 DOM grouping | ✓ VERIFIED (regression) | Same as above. |
| 12 | D-128-07: no wrapped pill row ends on a lone divider in a real browser at 360px/768px | ? UNCERTAIN (human) | jsdom cannot show wrapping. See Human Verification. |
| 13-14 | D-128-08 destructive tests; D-128-13 no UI-SPEC | ✓ VERIFIED (regression) | Same as above. |
| 15-18 | D-128-05 NO_ACTIVITY, D-128-06 RETURNING-id seeds, backend green | ✓ VERIFIED (regression) | `backend/` unchanged since `f97bf314`. The prior targeted `mvn -B verify` (PlayerControllerIT 17/0/0, TournamentControllerIT 32/0/0, Surefire 201/0/0) stands. |
| 19-21 | D-128-09 comment only; D-128-10 byte-identical lock note; gates green | ✓ VERIFIED (regression) | Same as above. |
| 22 | D-128-11: Plan 04 ran after Plans 01-03 landed, with both gates green | ✓ VERIFIED | Unchanged. The repeat refresh also ran after the last code commit `6903e25c`: the four report commits come after it, and no code commit follows them. |
| 23 | Dispositions read fixed with commits for all eight; YAML agrees; open: 0 | ✓ VERIFIED (regression) | See G1. |
| 24 | Stale phases refreshed "through the route the tool names" (`/gsd-execute-phase NNN`) | ✓ VERIFIED (outcome; literal route deviated, operator-recorded) | Judgement kept from the prior report. The repeat refresh used the same verifier-core procedure (operator-approved). The digests are tool-computed: each recomputes to its stored value. The suggested override below is still not applied. |
| 25 | All five of 123-127 read passed at the end | ✓ VERIFIED | Same evidence as G2. The status was read at HEAD, after the last commit of the phase. |
| 26 | No regenerated report lists REQUIREMENTS/ROADMAP/STATE in `covered_files`; no hand-written digest | ✓ VERIFIED | Frontmatter grep: 0 hits for each of 123, 124, 126 and 127. Digests recompute exactly (G2). |
| 27 | The refresh leaves ROADMAP/STATE/REQUIREMENTS unchanged; 123-127 `[x]`, 128 `[ ]` | ✓ VERIFIED | `git diff --quiet e697ecc9 48db51bd` over the three files exits 0. ROADMAP lines 64-68 show `[x]` for 123-127 and line 69 shows `[ ]` for 128. |
| 28 | D-128-12: a regression found by a refresh is recorded; otherwise a named residual | ✓ VERIFIED | All four regenerated reports read `passed` and record no gaps. 127 stays 15/16 with the backstop tie-break truth accepted in 127-UAT, the same as before the refresh, so this is not a regression. |

**Score:** 28/29 truths verified. Rows are counted as before: G2 and row 25 are one truth, and G1 restates rows 1-21. That leaves 0 failed, 1 uncertain (human) and 0 present-but-behavior-unverified.

**Suggested override for row 24 (still not applied; only the operator can accept it).** Row 24 is VERIFIED on outcome, so this changes no score. To record the deviation formally:

```yaml
overrides:
  - must_have: "D-128-11: every phase that read stale was refreshed through the route the tool names, /gsd-execute-phase NNN"
    reason: "Verifier-core refresh (regression gate, threats_open read, gsd-verifier, verification.fingerprint) avoids state.begin-phase rewinding STATE.md and fresh code reviews over closed phases (calibration rules 2 and 5); recorded in 128-04-SUMMARY § Deviations; repeated after the review-fix round with operator approval"
    accepted_by: "{operator}"
    accepted_at: "{ISO timestamp}"
```

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| Plan 01-03 source and test files | invalidations, comparator, tiebreak, grouping, NO_ACTIVITY, seeds, lock note | ✓ VERIFIED (regression) | byte-identical to the prior verification's HEAD |
| `124-REVIEW-DISPOSITION.md`, `126-REVIEW-DISPOSITION.md` | open: 0 | ✓ VERIFIED | unchanged |
| `123/124/126/127-VERIFICATION.md` | regenerated reports, passed, tool digest | ✓ VERIFIED | previously ✗ stale; now `passed`, and each digest recomputes exactly |
| `128-VALIDATION.md`, `128-SECURITY.md` | prose matches reality | ✓ VERIFIED | `cfe36b1e`: the last-green-run note now names `f97bf314` (backend) and `6903e25c` (frontend), and T-128-07 cites the second refresh commits. Both statements check out against git. `threats_open: 0`. |

### Key Link Verification

Unchanged from the prior report: all links are WIRED, and the code is byte-identical. The `/gsd-execute-phase` pseudo-link stays N/A, replaced by the verifier-core procedure (row 24).

### Data-Flow Trace (Level 4)

Unchanged from the prior report: `squadSizeLocked`, the roster activity fields and the POST activity fields all FLOW. No source changed.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| No code change since the last gate run | `git diff --stat 6903e25c HEAD -- frontend backend` | empty | ✓ PASS |
| Stale reports refreshed | `verification.status` for 123-127 | passed, passed, passed, passed, passed | ✓ PASS |
| Regenerated digests tool-computed | `verification.fingerprint <dir> <report's covered_files>` for 123/124/126/127 | 4/4 equal to the stored `covered_digest` | ✓ PASS |
| covered_files hygiene | frontmatter grep for REQUIREMENTS/ROADMAP/STATE | 0 hits each | ✓ PASS |
| Planning docs untouched by the refresh | `git diff --quiet e697ecc9 48db51bd -- ROADMAP STATE REQUIREMENTS` | exit 0 | ✓ PASS |

I did not re-run the frontend gate or the ITs this round. The prior run at `dc3b9795` (673 tests; the targeted ITs green) already covered the final code, and git shows no code change since.

### Probe Execution

Not applicable. No probe is declared, and this is not a migration or tooling phase.

### Requirements Coverage

All four plans declare `requirements: []`, and REQUIREMENTS.md maps no ID to Phase 128, so nothing is orphaned. Tracking by decision:

| Decision | Status | Evidence |
|----------|--------|----------|
| D-128-01..03 | ✓ SATISFIED | rows 1-6 |
| D-128-04, 07 (structure), 08, 13 | ✓ SATISFIED | rows 7-11, 13-14 |
| D-128-07 (browser) | ? NEEDS HUMAN | row 12 |
| D-128-05, 06, 09, 10 | ✓ SATISFIED | rows 15-21 |
| D-128-11 | ✓ SATISFIED | rows G2, 22, 24-27 (previously BLOCKED) |
| D-128-12 | ✓ SATISFIED | row 28 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| changed source/test files | - | TBD/FIXME/XXX/TODO/HACK | none found (unchanged since prior scan) | - |
| `128-SECURITY.md`, `128-VALIDATION.md` | - | TBD/FIXME/XXX | none found | - |
| `124-VERIFICATION.md` | frontmatter `verified:` | `2026-10-23T21:45:00Z` looks like local EDT labelled as UTC. The report was committed at 21:41 -04:00, which is 01:41Z on 10-24. | ℹ️ Info | Cosmetic. A future evidence gate comparing git history against it would read it as earlier than it is, which fails closed. Editing it does not stale the report, because v3 never hashes a report into its own digest. |
| `columns.tsx` | `buildColumns` signature | required `sorting` after a defaulted `actualRoleByPlayerId` | ℹ️ Info | carried from the prior report; harmless |

The two ⚠️ prose warnings from the prior report (128-VALIDATION.md, 128-SECURITY.md T-128-07) are resolved by `cfe36b1e`.

### Human Verification Required

### 1. Divider and Delete wrap together (D-128-07, 124 IN-04)

**Test:** WHERE: `http://localhost:5173/roster`, logged in as the manager, in the Chrome DevTools device toolbar at 360x740, then in responsive mode at exactly 768px wide.
1. At 360px, check each card's pill row (Edit, Deactivate or Reactivate, Get Link, divider, Delete) for an active and a deactivated player.
2. At 768px, check each desktop row's Actions cell where the pills wrap.
3. At 360px, scroll sideways.

**Expected:** Wherever a row wraps, the divider and Delete stay on the same line, divider first. No line ends on a lone divider, the spacing looks as before, and there is no horizontal scroll at 360px.
**Why human:** jsdom has no layout engine. P3 proves the DOM grouping, not where the row breaks.

### Gaps Summary

No gaps remain. The prior root cause was that the D-128-11 refresh ran before Phase 128's last code landed. That is closed: the refresh was repeated after `6903e25c`, no code changed afterwards, and all five 123-127 reports read `passed` with tool-computed digests that recompute exactly. ROADMAP, STATE and REQUIREMENTS are untouched by the refresh. The two prose lines are corrected. The phase now waits only on the D-128-07 real-browser wrap check.

---

_Verified: 2026-10-24T01:43:41Z_
_Verifier: Claude (gsd-verifier)_
