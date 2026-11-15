---
phase: 135-history-rewrite-reference-repoint
verified: 2026-11-15T05:04:46Z
status: passed
score: 11/11 must-haves verified
covered_files:
  - .planning/milestones/seeds/SEED-001-gcp-identity-history-scrub.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-01-PLAN.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-01-SUMMARY.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-02-PLAN.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-02-SUMMARY.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-03-PLAN.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-03-SUMMARY.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-04-PLAN.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-04-SUMMARY.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-05-PLAN.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-05-SUMMARY.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-MEASUREMENT.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-REVIEW-DISPOSITION.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-REVIEW.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-SECURITY.md
  - .planning/phases/135-history-rewrite-reference-repoint/135-VALIDATION.md
  - CLAUDE.md
  - docs/DB-MIGRATION.md
  - frontend/src/features/match/MatchTable.test.tsx
  - frontend/src/features/tournament/LeagueStandingsTable.test.tsx
  - scripts/__tests__/doc-links.test.sh
covered_digest: "v4:sha256:ee5d1f66812f21809ff3f4d3dc51fbba6e8567533dc4ee5592ec374e205e854e"
covered_files_note: "Shared planning docs (REQUIREMENTS.md, ROADMAP.md, STATE.md) deliberately left out per CLAUDE.md § Verification fingerprints. Previous covered set kept; 135-SECURITY.md and 135-VALIDATION.md added."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 11/11
  reason: "previous report read stale: covered files changed after it by later work (CLAUDE.md in 1cb91dca, 7fbbcbd3/2ff721b2 and 69d0a9fe; docs/DB-MIGRATION.md in 7fbbcbd3; LeagueStandingsTable.test.tsx in 69d0a9fe); 135-SECURITY.md (b6adeaea) and 135-VALIDATION.md (1effa8e7) are new"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  superseded_by_design:
    - "Truth 1: the mirror backup was deleted in Phase 136 plan 04 after operator go (136-MEASUREMENT.md, Cleanup, OPS-24)"
    - "Truth 10: origin was re-added and the rewritten main plus 43 tags force-pushed in Phase 136 plan 01 on 2026-11-12 (136-MEASUREMENT.md, Publish)"
    - "Truth 11 (part): .git/filter-repo was removed in Phase 136 plan 04; the commit-map is kept untracked at local/136-commit-map (136-MEASUREMENT.md, Cleanup)"
---

# Phase 135: History Rewrite & Reference Repoint Verification Report

**Phase Goal:** The repo's history is rewritten locally, from a verified backup, so that no blob in any ref and no
commit message holds a real player name, the real team name or a derived form of it, or any of the 10
project-specific GCP identity values (3 generic resource names stay, Phase 135 D-01), and every commit SHA that a
tracked doc cites resolves against the rewritten history. Nothing is pushed. No real player name, real team name or
GCP identity value is written into any tracked file, commit message or planning artifact along the way: counts,
paths and labels only.
**Verified:** 2026-11-15T05:04:46Z, at HEAD `04db5e47`
**Status:** passed
**Re-verification:** Yes. The previous report (passed, 11/11, 2026-11-10 at `e0a7e497`, committed in `3d572c30`)
read `stale` because later work edited covered files. This run checks that those edits regressed no Phase 135
truth.

This report holds labels, counts, paths and short SHAs of rewritten commits only. Every figure marked "this run"
comes from a command this verifier ran in this session. No file under `local/` that holds a value was opened or
printed; the untracked tools print counts and labels only.

## What changed since the previous report

`git diff --numstat 3d572c30 HEAD` over the covered files (counts only, no diff content read):

| File | Lines +/- | Changed by | Effect on a Phase 135 truth |
|---|---|---|---|
| `CLAUDE.md` | +28 / -6 | `1cb91dca` (136-05 done docs), `2ff721b2` (136 fix), `69d0a9fe` (quick 261114-wwi, IN-04/IN-05) | None. Its 9 hex tokens: 7 resolve to commits, 2 are the known gsd-core manifest file hashes (`74cd5c80`, `9a78f6aa`). The two `.planning/seeds/` rows and the Phase 134 D-16 carve-out paragraph are intact; archive-policy passes. |
| `docs/DB-MIGRATION.md` | +10 / -0 | `7fbbcbd3` (136-06, Postgres 16 client note) | None. Its 1 hex token resolves to a commit; doc-links passes. |
| `frontend/src/features/tournament/LeagueStandingsTable.test.tsx` | +1 / -1 | `69d0a9fe` (IN-06) | None. Its 1 hex token (the Phase 135 repointed SHA in a test title) still resolves; the test file passes. |
| `135-SECURITY.md` | new | `b6adeaea` | 18 threats, 18 closed, `threats_open: 0`. Its 2 hex tokens resolve. |
| `135-VALIDATION.md` | new content | `1effa8e7` | `status: validated`, `nyquist_compliant: true`, 14 tasks green, 0 gaps. Its 1 hex token resolves. |

All other previously covered files are byte-identical to `3d572c30`.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: a mirror backup of every ref and all 43 tags exists outside the repo and restored with the same refs before the rewrite | ✓ VERIFIED (at phase close; superseded by design) | The previous verifier inspected the backup directly on 2026-11-10 (67 refs: 22 heads, 2 remote-tracking, 43 tags, mode 700) and the restore proof `RESTORE-PROOF: ok refs=67 heads=22 tags=43` is recorded in 135-MEASUREMENT.md, taken before the rewrite. This run: the backup path no longer exists, deleted in Phase 136 plan 04 after the operator's `go` (136-MEASUREMENT.md, Cleanup, OPS-24: 3,710 commits, 22 heads, 43 tags at deletion). The roadmap states this precondition does not close here, so its later deletion is the planned end state, not a regression. |
| 2 | SC2/PRIV-03: the measurement over the rewritten repo reads 0 for player names and the team name and its derived forms in every blob of every ref and every commit message | ✓ VERIFIED | This run: `python3 -I local/134-measure.py` at HEAD `04db5e47` (scope all; refs heads 1, remotes 1, tags 43, stash 0, notes 0; 186 expressions, 13 values). NAME reads 0 in all 10 scopes; every player label and form reads 0. In the TEAM category the only nonzero label is `TEAM_ABBR` (accepted residual AR-134-01), and `python3 -I local/135-checks.py abbr` this run gives `off_integrity_blobs=0 off_integrity_hits=0` (integrity 7 blobs/12 hits, binary 13 blobs/38 hits, equal to the previous run). Latest recorded all-objects run: 136-MEASUREMENT.md, 42 of 42 SCOPE rows at 0 over 26,771 objects; re-run by the Phase 136 verifier at `128a690d` over 26,841 objects, 42/42 at 0 (136-VERIFICATION.md truth 5). |
| 3 | SC3: every historical version of the pre-Phase-96 CSV fixtures and the `docs/images/` screenshots is gone or is the synthetic replacement; images checked by eye | ✓ VERIFIED | This run: `python3 -I local/135-checks.py versions --subst local/135-subst.tsv`: the 4 screenshots, `test-game.csv` and `csv-cleanup-dirty.csv` each have 1 version and `all_versions_equal_head_blob=yes`; `test-game-9v9.csv` keeps 2 (D-08 verdict recorded); `IMAGES distinct=15`, the same 15 the operator judged at checkpoint 2 (`approve — all synthetic or diagram`, 135-MEASUREMENT.md). |
| 4 | SC4/SEC-05: the measurement reads 0 for the 10 project-specific GCP values; the 3 kept labels are recorded by label | ✓ VERIFIED | Same run as truth 2: in the GCP category the only nonzero labels are `SQL_INSTANCE`, `WIF_POOL` and `WIF_PROVIDER`, the three kept by D-01; each of the 10 project-specific labels reads 0 in every scope. 136-MEASUREMENT.md's all-objects ten-label run reads GCP 0 in all 14 columns. |
| 5 | SC4: straight after the rewrite the HEAD tree matched the pre-rewrite tree except in files that held an identity value | ✓ VERIFIED (point-in-time) | A one-time property of the rewrite. The previous verifier reproduced it from the backup (2,310 entries each side, 78 paths changed, 0 outside `.planning/`); the backup is now gone, so it cannot be re-derived. 135-SECURITY.md T-135-05 re-checked blob equality since `a720573c` for the deploy and lockfile paths. `a720573c` still resolves and is an ancestor of HEAD (this run). |
| 6 | SC4: SEED-001 marked resolved and archived to `.planning/milestones/seeds/` | ✓ VERIFIED | This run: `git ls-files -- .planning/seeds` is empty; `.planning/milestones/seeds/` tracks SEED-001 and SEED-002; SEED-001 has `status: resolved` and a `resolved:` block (`milestone: v6.2`, `by: Phase 135 ..., requirement SEC-05`). CLAUDE.md still carries exactly 2 `.planning/seeds/` rows (dormant/stays live, resolved/archive). `doc-links.test.sh` still allow-lists `.planning/seeds/` with its written reason. |
| 7 | SC5/DOC-33: every SHA citation in tracked docs that named a pre-rewrite commit now names a rewritten commit | ✓ VERIFIED | `local/135-repoint.py --verify` can no longer run (it reads `.git/filter-repo/commit-map`, removed by design in 136-04); its recorded result stands: `stale_old=0`, `REPOINT-RESIDUAL: occurrences=0` (135-MEASUREMENT.md). Regression check this run: every 7–12-hex token across all tracked files at HEAD versus at `3d572c30` (perl-bounded, lockfiles excluded): 1,729 then, 1,750 now, 21 new; 19 of them resolve to commits, the other 2 are fragments of a session-scratchpad UUID in an archived quick-task plan, not SHA citations. Phase 135's own anchors `a720573c`, `dcc576ff`, `77d7266d`, `ee9f111f`, `e0a7e497`, `3d572c30` all resolve and are ancestors of HEAD. No history rewrite happened after Phase 135 (the 136 push sent the same SHAs), so every citation the repoint fixed still resolves. |
| 8 | SC5: any citation that never resolved is listed by count and reason | ✓ VERIFIED | Unchanged record: 583 unresolved tokens, 581 `dead-citation` and 2 `deleted-branch-commit`, listed by reason in 135-04-SUMMARY; the previous verifier cross-checked them against the backup. No later edit touched that list. |
| 9 | SC5: after the last post-rewrite commit, `doc-links.test.sh` passes in a clean checkout | ✓ VERIFIED | This run, in a throwaway `git worktree add --detach` of HEAD `04db5e47` (removed afterwards): `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`; `archive-policy.test.sh`: `Results: 11 passed, 0 failed`, `=== ARCHIVE-POLICY PASSED ===`. |
| 10 | Nothing is pushed (during Phase 135) | ✓ VERIFIED (at phase close; superseded by design) | Every Phase 135 execution commit is dated 2026-11-08 or 2026-11-09 (`git log` over the phase directory; only the retroactive SECURITY and VALIDATION commits are dated 2026-11-14). The first push was Phase 136 plan 01's force-push, approved by the operator on 2026-11-12 (136-MEASUREMENT.md, Publish). The previous verifier confirmed on 2026-11-10 that the remote held 0 rewritten objects. This run: 1 remote, `origin/main` is an ancestor of HEAD (15 commits behind), 1 local head, 43 tags. That is the published state Phase 136 was meant to reach. |
| 11 | No value written into any tracked file, commit message or planning artifact; the rewrite left no old object or ref | ✓ VERIFIED | This run: `bash local/134-value-gate.sh` and `--last-commit` both print `VALUE-GATE-134: clean (186 needles, 13 values checked)`; the all-scope run in truth 2 covers HEAD files, blobs, commit and tag messages, ref names and paths; `git ls-files -- local` is empty. The old-object half is now proven more strongly than at phase close: 136-MEASUREMENT.md's all-objects run (every object, reachable or not) reads 0, and the Phase 136 verifier found 0 old ids in the store. `.git/filter-repo` is absent by design (136-04). |

**Score:** 11/11 truths verified (0 present, behavior-unverified)

### Plan must-haves (merged)

Carried from the previous report and regression-checked:

| Plan truth | Status | Evidence |
|---|---|---|
| 01: rewrite list = 10 GCP `literal:` lines + 186 Phase 134 lines; kept labels have no line | ✓ VERIFIED | Recorded `GEN:` line; the effect re-measured this run (truths 2, 4). |
| 01: prediction changed only `.planning/` ten-value files | ✓ VERIFIED | Truth 5. |
| 01: baseline nonzero where the rewrite must act | ✓ VERIFIED | Recorded Before table; now 0 (truth 2). |
| 02: refs main + 43 tags, origin removed, commit-map one row per reachable commit, old HEAD gone | ✓ VERIFIED (at phase close) | Previous report; origin re-added in 136-01 by design. Refs today: 1 head, 43 tags. |
| 02: one filter-repo run, never stacked | ✓ VERIFIED (at phase close) | Previous report (`already_ran` single); `.git/filter-repo` since removed in 136-04, its 6 entries listed in 136-MEASUREMENT.md. |
| 03: TEAM_ABBR residual only on lockfile integrity lines and binary blobs | ✓ VERIFIED | This run: `off_integrity_blobs=0 off_integrity_hits=0`. |
| 04: repoint commits change only SHA tokens; frontend tests still pass | ✓ VERIFIED | This run: `npx vitest run` on `LeagueStandingsTable.test.tsx` and `MatchTable.test.tsx`: 2 files, 57 tests passed. The full frontend gate for the later IN-06 edit belongs to quick task 261114-wwi. |
| 04: D-16 re-fingerprint only with the mechanical proof | ✓ VERIFIED | Recorded in 135-MEASUREMENT.md; CLAUDE.md still states the carve-out (§ Verification fingerprints). |
| 05: archive commit carries A, D and M via `--files-removed` | ✓ VERIFIED | Truth 6. |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `/Users/jaime/futbold-pre-135.git` | mirror backup kept until Phase 136 | ✓ VERIFIED (superseded) | Kept through Phase 136 as required; deleted in 136-04 (OPS-24) |
| `.git/filter-repo/commit-map` | old-to-new map | ✓ VERIFIED (superseded) | Removed in 136-04 after a sha256 match; kept untracked at `local/136-commit-map` (not opened) |
| `135-MEASUREMENT.md` | counts-only record | ✓ VERIFIED | Unchanged since the previous report |
| `135-SECURITY.md` | threat register | ✓ VERIFIED | 18/18 closed, `threats_open: 0` |
| `135-VALIDATION.md` | validation contract | ✓ VERIFIED | `validated`, `nyquist_compliant: true` |
| `.planning/milestones/seeds/SEED-001-gcp-identity-history-scrub.md` | resolved, archived seed | ✓ VERIFIED | Truth 6 |
| `scripts/__tests__/doc-links.test.sh` | `.planning/seeds/` allow-listed with reason | ✓ VERIFIED | Unchanged since the previous report; passes in a clean checkout |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| filter-repo run | expressions, callback, substitution map | `--replace-text`, `--replace-message`, `--file-info-callback` | ✓ WIRED | Effect re-measured this run (truths 2–4) |
| repointed citations | rewritten commits | short SHA tokens | ✓ WIRED | Truth 7 regression check |
| pending scrub todo | archived SEED-001 path | backticked citation | ✓ WIRED | Clean-checkout doc-links green this run |

### Data-Flow Trace (Level 4)

Not applicable: the phase renders no dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Names, team forms and 10 GCP values absent from every ref | `python3 -I local/134-measure.py` (scope all, HEAD `04db5e47`) | NAME 0; only `TEAM_ABBR` and the 3 kept GCP labels nonzero | ✓ PASS |
| TEAM_ABBR residual confined | `python3 -I local/135-checks.py abbr` | 0 off-integrity | ✓ PASS |
| Substituted paths and images | `python3 -I local/135-checks.py versions --subst local/135-subst.tsv` | 6 of 6 `=yes`, `IMAGES distinct=15` | ✓ PASS |
| Value gate | `bash local/134-value-gate.sh` and `--last-commit` | clean, both | ✓ PASS |
| SHA citations in edited files | `git cat-file -e <t>^{commit}` per token | CLAUDE.md 7/9 (2 manifest hashes), DB-MIGRATION 1/1, two test files 1/1 each, SECURITY 2/2, VALIDATION 1/1 | ✓ PASS |
| Clean-checkout doc-links and archive-policy | throwaway worktree of HEAD | 6/0 and 11/0, PASSED | ✓ PASS |
| Repointed test titles still run | `npx vitest run` on the two test files | 57 passed | ✓ PASS |

### Probe Execution

Step 7c: no `scripts/*/tests/probe-*.sh` is declared by the phase; not applicable.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| PRIV-03 | 135-01, 02, 03, 05 | No blob in any ref and no commit message holds a real player name, the team name or a derived form, incl. pre-Phase-73 screenshots and pre-Phase-96 CSV blobs | ✓ SATISFIED | Truths 2, 3 |
| SEC-05 | 135-01, 02, 03, 05 | No blob in any ref and no commit message holds any of the 10 GCP values; 3 kept by label; SEED-001 resolved and archived | ✓ SATISFIED | Truths 4, 5, 6 |
| DOC-33 | 135-04, 05 | SHA citations resolve against the rewritten history via the commit-map; doc-links passes in a clean checkout | ✓ SATISFIED | Truths 7, 8, 9 |

No orphaned requirements: REQUIREMENTS.md maps exactly PRIV-03, SEC-05 and DOC-33 to Phase 135 (all `Complete`).

### Anti-Patterns Found

None. No `TBD`, `FIXME` or `XXX` in any covered file at HEAD. The Phase 135 review findings stay fixed
(`135-REVIEW-DISPOSITION.md`, `dcc576ff`).

### Accepted residuals (by decision, not gaps)

- The 3 kept GCP labels read nonzero by design (D-01, SEC-05).
- `TEAM_ABBR` matches only inside lockfile `integrity` strings and binary blobs (AR-134-01, D-10).
- GitHub's cached views of old SHAs belong to Phase 136 (T-136-08, OPS-28; Support purge pending).

### Human Verification Required

None outstanding. The two human-only judgments (the D-12 image eye check and the SEED-001 resolved record) were
answered at blocking checkpoints and are recorded verbatim; the plans hold no deferred `<human-check>` items.

### Gaps Summary

None. The later edits to CLAUDE.md, `docs/DB-MIGRATION.md` and `LeagueStandingsTable.test.tsx` cite only commits
that resolve (or the 2 known manifest hashes), leave the seeds rows and the D-16 carve-out intact, and keep
doc-links and archive-policy green in a clean checkout. The measurement at HEAD still reads 0 for names, team forms
and the 10 GCP values in every ref. The backup, `.git/filter-repo` and the "nothing pushed" state changed in Phase
136, as that phase was planned to do (136-MEASUREMENT.md, Publish and Cleanup).

---

_Verified: 2026-11-15T05:04:46Z_
_Verifier: Claude (gsd-verifier)_
