---
phase: quick-261120-om4
plan: 01
subsystem: planning-records, csvimport
tags: [verification-fingerprint, archive-repoint, tech-debt, claude-md]
status: complete
requirements-completed: [V6.3-AUDIT-TECH-DEBT, 97-REVIEW-IN-01, 97-REVIEW-IN-02, 139-REVIEW-IN-02]
key-files:
  modified:
    - .planning/milestones/v5.4-phases/106-match-timeline-substitution-accessibility-refactor/106-VERIFICATION.md
    - .planning/todos/pending/2026-11-05-make-repo-public-with-license.md
    - .planning/phases/139-license-asset-rights/139-REVIEW-DISPOSITION.md
    - .planning/phases/139-license-asset-rights/139-VERIFICATION.md
    - .planning/phases/140-verification-records-postgres-18-assessment/140-01-SUMMARY.md
    - .planning/phases/140-verification-records-postgres-18-assessment/140-VERIFICATION.md
    - .planning/v6.3-MILESTONE-AUDIT.md
    - backend/src/main/java/com/futbold/csvimport/CsvParser.java
    - CLAUDE.md
actuals:
  tokens: 7300
  tasks: 3
  commits: 4
plan_head_before: 4b0f029c8af686bd63b2931ea46f31baf348f4fc
plan_head_after: 1df380f89303516a5784ac521a7fb562759897ef
completed: 2026-11-20
---

# Quick 261120-om4: v6.3 audit tech-debt paydown Summary

One archived report repointed behind a byte-identity proof (106 only), the other 11 left byte-unchanged and recorded, CsvParser's Subs loop turned into a for loop with the null `playerIn` documented, the archive-repoint close rule plus a standing note in CLAUDE.md, the make-public todo's step 6, and corrected 140-01-SUMMARY and v6.3 audit.

## Premise correction

The "10 path-only + 2 path-plus-REQUIREMENTS.md" list came from a classifier whose base was the LAST commit to touch each report (f4851412, Phase 135's DOC-33 repoint for every v5.x report). Measured from the commit that WROTE each report's current `covered_digest`, only 106 differs solely by the archive move plus DOC-33 SHA repoints. The operator rule applied: a report that fails the proof is left unchanged and recorded. Outcome: 1 repointed, 11 recorded. The orchestrator confirmed this (for example 121's PlayerTradingCard.tsx changed in 9187801c after 121 was verified).

## Task 1: proof-gated repoint (commits 1acb3b4b, a16aaf50)

repoint_proof.py over 93 94 103 104 106 108 109 110 111 114 115 121 gave one `ok` and 11 `FAIL`:

| Phase | Result | Base | Detail |
|-------|--------|------|--------|
| 106 | ok | 3adcf76c | identical=5 repoint=3, other=0. Repointed to the archive path, `v4:sha256:d22f53e3...` from `verification.fingerprint`, reads `passed` from a clean checkout |
| 93 | FAIL | 9d6c7be1 | 11 OTHER; first two: backend/.../match/MatchService.java, backend/.../playerview/PlayerViewController.java |
| 94 | FAIL | 9d6c7be1 | 9 OTHER; first two: frontend/.../cards/CardsPage.test.tsx, frontend/.../cards/CardsPage.tsx |
| 103 | FAIL | 14f84866 | 4 OTHER; first two: frontend/.../player-detail/PlayerTradingCard.test.tsx, PlayerTradingCard.tsx |
| 104 | FAIL | 14f84866 | 3 OTHER; first two: frontend/.../match/MatchEventTimeline.test.tsx, MatchEventTimeline.tsx |
| 108 | FAIL | b8454013 | 2 OTHER; first two: frontend/.../player-detail/PlayerDetailPage.test.tsx, PlayerDetailPage.tsx |
| 109 | FAIL | fd12d1c5 | 7 OTHER; first two: frontend/.../player-detail/PlayerDetailPage.test.tsx, PlayerDetailPage.tsx |
| 110 | FAIL | c815f00f | 4 OTHER; first two: frontend/.../player-detail/PlayerDetailPage.test.tsx, PlayerPitchView.test.tsx |
| 111 | FAIL | 75867e11 | 2 OTHER; first two: frontend/.../roster/GetLinkDialog.test.tsx, GetLinkDialog.tsx |
| 114 | FAIL | 43131a70 | 2 OTHER; first two: docs/CLOUD-RUN-SETUP.md, scripts/bootstrap-gcp.sh |
| 115 | FAIL | 79929403 | 6 OTHER; first two: frontend/.../player-detail/PlayerTradingCard.test.tsx, player-view/MatchHistoryTab.test.tsx |
| 121 | FAIL | e8faec42 | 2 OTHER; first two: frontend/.../player-detail/PlayerTradingCard.test.tsx, PlayerTradingCard.tsx |

All 11 FAIL reports are byte-unchanged since 4b0f029c (`UNCHANGED_11` printed). 93 and 94 keep REQUIREMENTS.md: dropping it would not make their proofs pass.

139-REVIEW IN-02: step 6 appended to the make-public todo (append-only: `git diff --numstat 0d7833dd` showed 8 added, 0 deleted; the "Done in Phase 139" marker count stays 2). The 139 disposition's IN-02 row cites step 6 and stays `deferred`. 139 was re-fingerprinted (`v4:sha256:276afa4c...`) after the diff proof showed only the todo changed; it reads `passed`, body unchanged.

## Task 2: CsvParser (commit 11f68834)

97-REVIEW IN-01: doc comment above `SubEvent` (null `playerIn` for an OUT-only line). IN-02: the Step 6 loop is `for (int j = subsIdx + 1; j < lines.size(); j++)` with no manual `j++`; every `continue`, `break`, throw and message kept. All region gates met (for=1, while(j=0, `j++;`=0, continue=2, break=1, file `while (`=2, OUT-only comment present). `cd backend && mvn -B test`: 201 tests, 0 failures, 0 errors, BUILD SUCCESS. Pure refactor, so no new test (CsvParserTest's Swap, OUT-only, malformed cases are the proof).

## Task 3: CLAUDE.md, 140, audit (commit 1df380f8)

- CLAUDE.md § "Verification fingerprints": new "Repoint after the archive move" paragraph (base = digest-writing commit, blob equality, fingerprint, never hand-write) and "An archived report that reads `stale` is history, not debt" with the census; the stale-report paragraph's `<verification-commit>` now says it is the digest-writing commit; Close procedure step 3 gets the sentence pointing at the repoint rule (steps 0-7 not renumbered, 8 numbered lines).
- 140-01-SUMMARY § Named residuals: first bullet corrected, third bullet notes the fix (`11f68834`). 140 re-fingerprinted (`v4:sha256:9e336cbd...`) after the diff proof showed only 140-01-SUMMARY changed (2 lines in, 2 out, inside Named residuals).
- v6.3 audit: tech_debt rewritten per plan, 140 code-review cell, Tech Debt section and close-time notes updated; `status: passed` kept.

Census (census.py, 2026-11-20, after Task 1): `CENSUS archived=133 passed=65 not_passed=68 no_digest=27 (pre_v5=26 unparseable=['01'])`. repoint_proof.py over the digest-bearing list: 39 FAIL, 0 ok. The plan expected 67/66; the 2-report difference is explained below.

## Deviations from Plan

**1. [Census difference, no fix needed] 68 not passed, not the expected 66.** Two archived reports went stale from this task's own edits, verified against a clean worktree at 4b0f029c where both read `passed`: Phase 97 (its covered files include CsvParser.java, changed by Task 2: real content change) and Phase 136 (D-07 accepted exposure: covers the make-public todo, changed by step 6; the CLAUDE.md edit would stale it anyway). Both are accurate staleness, history under the new standing note, and neither was re-fingerprinted. The CLAUDE.md note uses the start-of-day figures (67 = 27 + 39 + 1) and says the same day's edits staled 97 and 136; the audit already says 136 re-stales.

No other deviations. repoint_proof.py errors on 97 and 136 individually ("no commit wrote the current digest at the pre-archive path"), which is expected: neither was repointed.

## Clean-checkout gate (throwaway worktree at 1df380f8)

```
106-match-timeline-substitution-accessibility-refactor passed
137-top-5-performers passed
138-import-dialog-phone-fit passed
139-license-asset-rights passed
140-verification-records-postgres-18-assessment passed
doc-links: Results: 6 passed, 0 failed
archive-policy: Results: 11 passed, 0 failed
identity-scrub: Results: 45 passed, 0 failed
```

`git worktree list` shows only the main checkout. No scratch file was written inside the repo (helpers and proof/census output live in the session scratchpad).

## Commits

- 1acb3b4b docs(261120-om4): repoint archived 106 report after the archive move
- a16aaf50 docs(261120-om4): add POM project-info step to the make-public todo; re-fingerprint 139
- 11f68834 refactor(261120-om4): CsvParser Subs loop as a for loop; document null playerIn
- 1df380f8 docs(261120-om4): archive repoint close step, stale-report standing note, record corrections

## Known Stubs

None.

## Self-Check: PASSED

All four commits resolve (`git log 4b0f029c..HEAD`), the 9 modified files exist, and every plan gate met its EXPECT.
