---
created: 2026-11-03T00:00:00.000Z
title: Full scrub of real players' (minors') names and the real team name from HEAD and all git history
area: privacy
resolves_phase: 136  # v6.2 (Phases 134–136); closes when Phase 136 (DOC-34) records the scrub as done
---

## Ask

Operator decision 2026-11-03: **full scrub**, as next-milestone work. Real players' names are
personal data about children, and the repo must not carry them in HEAD or in any reachable git
object before it can ever go public. This is the blocker SEED-001's precondition record names
("Not covered by this decision: minors' personal data",
`.planning/milestones/seeds/SEED-001-gcp-identity-history-scrub.md`).

## What is exposed (measured 2026-11-03 at `cda22c36`, tag `v6.1`)

Measured against the real roster in the local database (12 players; confirmed real because 8 of 12
first names match the operator's untracked SubTime exports in `local/`). Counts and paths only; no
name is written here, and none may be written into any tracked file while doing this work.

- **HEAD:** 9 of 12 real full names in 18 tracked files: one live test,
  `frontend/src/features/roster/PlayerTable.test.tsx` (20 lines), and 17 archived planning docs
  under `.planning/milestones/` (phases 04, 06, 29, 97, 100, 112, 124, and
  `v5.7-RESEARCH-ARCHITECTURE.md`). The real team name is in 8 HEAD files, including `CLAUDE.md`
  (§ UI Components, the branding-drift note) and
  `frontend/src/features/tournament/LeagueStandingsTable.test.tsx`.
- **History only:** all 12 full names (19 commits change one, `git log --all -S`); the pre-Phase-96
  blobs of `backend/src/test/resources/csvimport/test-game.csv` and
  `scripts/__tests__/csv-cleanup-dirty.csv` (fabricated in HEAD since Phase 96, TEST-21); the
  pre-Phase-73 `docs/images/roster.png` and `docs/images/match-view.png` (kept in history by Phase 73
  D-13, "replace-forward only"; check the earliest `player-card.png` / `global-stats.png` blobs
  too); and commit messages: 2 with a full name, at least 1 with a first name in the subject
  (`f2d9dafc`), and 1 with the team name.
- **Clean:** the five PNGs under `.planning/milestones/v5.0-phases/92-*` and `93-*` (synthetic
  Riverbend FC data, checked by eye).
- **Not in git, read 2026-11-04 and clean:** GitHub Actions run logs. 61 of 111 are expired
  (HTTP 410); the 50 readable ones carry no player name (SEED-001 precondition 5). They show the
  real team name from the `VITE_TEAM_NAME` repo variable, which the live site shows publicly
  anyway, so no `gh run delete` is needed. 0 issues, 0 PRs, 0 releases.

## Shape of the work

1. **HEAD first, as an ordinary commit:** replace every real name and the team name with the
   synthetic Riverbend FC set (`scripts/seed-demo.sql` is the existing fabricated roster), tests
   still green. Re-measure: 0 real full names, 0 team-name hits.
2. **Then the history rewrite** with `git filter-repo` (not installed: `brew install
   git-filter-repo`): a `--replace-text` expressions file for names and team name, blob removal or
   replacement for the old screenshots and CSVs, and `--replace-message` for commit messages. Keep
   the expressions file in `local/` only; it is a list of the names.
3. **Re-measure on the rewritten repo** with the same counts-only method: 0 hits in every blob
   from every ref and in every commit message.
4. **Publish:** force-push `main` and all 43 tags (re-created by the rewrite). This deliberately
   breaks the "only push main + tags, never force" policy once; get explicit operator approval at
   that step. Delete or rewrite the 22 local branches, and any other clone.

## Costs to plan for (decide at discuss)

- **Every SHA changes.** Tracked docs cite at least ~166 distinct SHA-shaped strings (commit
  links in STATE.md's Quick Tasks table, SUMMARY provenance such as `pushed_sha:`, CLAUDE.md's own
  citations like `272d458` and `baf0bb7`). Decide whether to map old→new (filter-repo writes
  `.git/filter-repo/commit-map`) and repoint, or accept historical SHAs as dead references, and
  how `scripts/__tests__/doc-links.test.sh` and the failsafe ledger react.
- **Verification fingerprints** (`covered_digest`) hash file bytes; a HEAD rewrite of an archived
  planning doc makes its phase's VERIFICATION read `stale`. Archived phases are history; decide
  whether that matters (CLAUDE.md § "Verification fingerprints").
- **Deploy:** Cloud Run deploys run on `workflow_dispatch` against a ref, so no pipeline pins a
  SHA, but confirm after the force-push with one dispatch.
- **Scope check:** whether to fold in the 13 GCP identifiers while history is being rewritten
  anyway. SEED-001's NO-GO says they do not need it; doing both in one rewrite costs little extra.
  Operator call.

## Done

Closed 2026-11-14 by Phase 136 (DOC-34). Counts only.

- HEAD scrubbed: Phase 134 (PRIV-01).
- History rewritten: Phase 135 (PRIV-03, SEC-05), 0 hits in every blob, commit message and tag message.
- Published and old copies deleted: Phase 136 force-pushed `main` and the 43 tags once (2026-11-12),
  then deleted the backup and the filter-repo state, expired the reflog and pruned. The all-objects
  measurement reads 0 in 42 of 42 rows.
- GitHub-side: 105 of 107 sampled pre-rewrite commits were still served by SHA after the push. A
  Support purge was requested on 2026-11-13 and is pending (OPS-28); going public stays gated on the
  make-public todo (`2026-11-05-make-repo-public-with-license.md`).
- Record: CLAUDE.md § "Git history: rewritten in v6.2".
