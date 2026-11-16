# Phase 136: Publish, Cleanup & Done Docs - Context

**Gathered:** 2026-11-10
**Status:** Ready for planning

<domain>
## Phase Boundary

Publish the history Phase 135 rewrote, and make it the only history the operator controls. The steps
run in order:

1. Re-add `origin` and force-push `main` and all 43 tags, with approval asked at the push step.
2. Check every remote ref against the rewritten history.
3. Run one Cloud Run `workflow_dispatch` deploy, then a live `/roster` check.
4. Probe GitHub for pre-rewrite SHAs and file a Support purge request.
5. Delete the Phase 135 mirror backup.
6. Clean up locally: reflog, unreachable objects, `.git/filter-repo/`.
7. Run a counts-only measurement over every local object.
8. Write the done-docs (CLAUDE.md, the SEED-001 assessment and the source todo).

The done-docs go up as an ordinary push on top of the rewritten `main`.

**Standing rule:** no real player name, real team name or GCP identity value goes into any tracked
file, commit message or planning artifact, including this file. Counts, paths and labels only.

</domain>

<decisions>
## Implementation Decisions

### GitHub-side exposure (OPS-28)
- **D-01:** **File the Support purge request and don't wait for it.** After the probe, file a GitHub
  Support request to purge cached views and dangling objects for the repo. The request goes in the
  record as **pending**, together with the probe counts. The phase closes on the written-down branch of
  OPS-28. A Support reply can take days, and the repo stays private with 0 forks, 0 PRs and only the
  operator with access.
- **D-02:** **Probe a sample now, sweep in full later.** The probe only measures. It purges nothing,
  and any purge acts on the whole repo at once, so the sample size changes how strong the record is
  and nothing else. Phase 136 probes about 100 pre-rewrite SHAs from the commit-map:
  - the old targets of the 35 tags already on GitHub
  - the old `main` tip
  - the 19 commits that changed a real name
  - about 50 random others

  Each probe is `gh api repos/<repo>/commits/<sha>` (or equivalent). The record holds counts only:
  how many returned 200, how many 404/422, and how many errored. It never holds a SHA paired with
  content. After the force-push, 200s are expected, and they are what justify the purge request.
- **D-03:** **The full sweep is a precondition in the make-public todo.** Add two preconditions to
  `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md`:
  - Support has confirmed the purge.
  - A sweep of every old SHA in the kept commit-map (D-07) reads 0 fetchable.

  Together they block going public until both hold. Nothing more lands in this milestone for OPS-28.
  The DOC-34 record states "purge pending" and points to the todo.

### Push step (OPS-25, OPS-27)
- **D-04:** **One atomic push, preceded by a dry run.**
  1. Re-add `origin` from the URL recorded in Phase 135. `main` is not protected (verified
     2026-11-10; the repo is private on the free plan, so there are no rulesets), so no protection
     needs lifting.
  2. Run `git push --dry-run --force --atomic origin main 'refs/tags/*:refs/tags/*'` (or equivalent).
     Its output is the approval screen. It shows each ref with its old remote SHA and its new SHA, and
     the counts: 1 branch, **35 tags overwritten, 8 tags new**. The remote holds 35 tags today and
     local holds 43, so 8 tags were never pushed.
  3. On the operator's explicit go, given at that step, run the same command without `--dry-run`.
     Either every ref moves or none does.

  Afterwards, `git ls-remote` must show 1 branch and 43 tags, all at rewritten commits. The remote has
  no other branch and no `refs/pull/*`, because there have been 0 PRs. — **Reversibility:** one-way —
  after the push the remote no longer holds the old history; until the backup is deleted, a restore
  from it could re-push, but GitHub's caches would hold both.
- **D-05:** **Claude dispatches; the operator checks `/roster`.** Claude runs `gh workflow run` for
  Cloud Run CI/CD on the rewritten `main`, after the push (the dispatch runs the remote workflow). It
  watches `test-backend`, `test-frontend`, `test-scripts`, `security-scan` and `deploy` to green. The
  operator then logs in on the live site and opens `/roster`, because the login needs the manager
  password. That is a human checkpoint.

### Cleanup reach (OPS-24, OPS-26)
- **D-06:** **The old history has no copies anywhere else.** The operator confirmed on 2026-11-10 that
  no other machine, clone or backup holds it. The OPS-26 "other clones" item records "none, operator
  statement 2026-11-10". The local copies are this repo and `/Users/jaime/futbold-pre-135.git`. No
  worktree exists, and `local/` holds no git clone (checked 2026-11-10). Delete the backup only after
  D-04's ref check and D-05's green deploy and `/roster` check both hold. After the backup is gone
  there is no rollback. — **Reversibility:** one-way — deleting the mirror removes the only copy of
  the pre-rewrite history.
- **D-07:** **Keep the commit-map in `local/`.** Copy `.git/filter-repo/commit-map` into untracked
  `local/` (for example `local/135-commit-map`). It holds only old→new SHA pairs, no content, and
  D-03's full sweep needs it. Delete the rest of `.git/filter-repo/`.
- **D-08:** **Local object cleanup, then a full-object measurement.**
  1. Expire the reflog.
  2. Prune unreachable objects, for example with `git reflog expire --expire=now --all` followed by
     `git gc --prune=now`.
  3. Confirm that no local branch other than `main` exists. Phase 135 D-04 already deleted the
     other 21 branches.
  4. Run the counts-only measurement over **every object in the local object store**, unreachable
     objects included, not only reachable refs. Every category must read 0. The 3 Phase 135 D-01
     labels stay nonzero by design.

  `local/134-measure.sh` may need an all-objects scope, for example over
  `git cat-file --batch-all-objects`.
- **D-09:** **The real data in `local/` is out of scope.** The SubTime CSVs, the Cloud SQL `.sql`
  exports and the `129-pre-phase`/`134-pre-phase` snapshots are the operator's working data. They are
  untracked by design and are not git objects. The record notes that OPS-26 covers git objects only,
  and does not touch these files.

### Done-docs (DOC-34)
- **D-10:** **One short new section in CLAUDE.md**, for example "## Git history: rewritten in v6.2",
  about 10–15 lines. It covers:
  - what was rewritten: names, team-name forms, the 10 GCP values, images and CSV fixtures, by label
  - that pre-rewrite SHAs no longer exist, so an old SHA in external notes or chat won't resolve
  - the force-push as the one-time exception to "only push main + tags, never force"
  - the GitHub-side exposure: purge pending, the probe counts, the make-public precondition (D-03)
  - how to re-run the `local/` measurement
- **D-11:** **The Phase 129 SEED-001 assessment gets an appended Outcome section.** The original
  text of `129-SEED-001-ASSESSMENT.md` stays as written. A dated "Outcome (v6.2, Phases 134–136)"
  section at the end points to the CLAUDE.md section and the OPS-28 status.
- **D-12:** **The source todo is closed by hand** (folded, see below). Its `resolves_phase: 136` is
  not acted on by any automated close, so add a short "done" note and `git mv` it to
  `.planning/todos/completed/` in the DOC-34 commit.
- **D-13:** **The DOC-34 commit is an ordinary push.** Measure it counts-only before pushing, and run
  `doc-links.test.sh` green in a clean throwaway worktree of the final `main`. Only the D-04 push is
  forced.

### Claude's Discretion
- The exact probe script and random-sample seed (D-02). The exact CLAUDE.md wording (D-10).
- How the push memory note is updated: the user memory `feedback-git-push-policy.md` gets the
  one-time exception noted after the push lands.
- The failure-mode register stays short (calibration rule 4), because there is no untrusted input.
  The realistic failures are:
  - a push that misses a tag
  - a deploy that goes red on the rewritten tree
  - a backup deleted too early
  - an unreachable object that survives gc
  - a value leaking into the done-docs or the probe record
- The frontend gate is not required unless `frontend/` is touched. The dispatch's own jobs are the
  deploy gate.

### Folded Todos
- **`2026-11-03-scrub-minors-names-from-head-and-history.md`** (the source todo, `resolves_phase: 136`).
  DOC-34 describes the scrub as done in it and moves it to `completed/` by hand (D-12).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope and requirements
- `.planning/ROADMAP.md` § "Phase 136: Publish, Cleanup & Done Docs": goal, 5 success criteria, scope
  notes (order of work, approval at the push step, protection check, origin re-add, dispatch after
  push, the OPS-28 branches)
- `.planning/REQUIREMENTS.md`: OPS-24…OPS-28, DOC-34, the standing rule, the Future Requirements
  make-public entry

### Phase 135 outputs (inputs here)
- `.planning/phases/135-history-rewrite-reference-repoint/135-CONTEXT.md`: D-01 (the 3 kept labels),
  D-04 (branches deleted), D-05 (the backup), D-13 (restore-and-redo)
- `.planning/phases/135-history-rewrite-reference-repoint/135-02-SUMMARY.md`: the backup path, the
  filter-repo run (origin removed, reflog expired, gc run), "Left for Phase 136"
- `.planning/phases/135-history-rewrite-reference-repoint/135-MEASUREMENT.md`: the post-rewrite
  measurement layout to repeat over all objects
- `.planning/phases/135-history-rewrite-reference-repoint/135-05-SUMMARY.md`: the clean-checkout
  doc-links lesson (an emptied directory left behind in a worktree)
- Untracked, in `local/`: `134-measure.sh`/`134-measure.py`, `135-measure-cfg`, `134-value-gate.sh`,
  `135-expressions.txt`

### Docs to update (DOC-34)
- `CLAUDE.md`: new section (D-10)
- `.planning/milestones/v6.1-phases/129-security-baseline-review-policy/129-SEED-001-ASSESSMENT.md`:
  Outcome section (D-11)
- `.planning/todos/pending/2026-11-03-scrub-minors-names-from-head-and-history.md`: close (D-12)
- `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md`: preconditions (D-03)
- `.planning/milestones/seeds/SEED-001-gcp-identity-history-scrub.md`: the archived seed, for context

### Rules this phase obeys
- `CLAUDE.md` § "Planning Directory Archive Policy" step 4: the clean-checkout doc-links run
- `CLAUDE.md` § "`gsd commit --files` drops deletions": use `--files-removed` for the todo move
- `CLAUDE.md` § "Testing & Verification": calibration rules; the deploy gate is the dispatch
- `CLAUDE.md` § "Temp / scratch files": probe output and dry-run captures go in the session scratchpad
- User memory `workflow-dispatch-runs-remote-not-local.md`: dispatch only after the push

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `local/134-measure.sh` with `local/135-measure-cfg`: the counts-only measurement with per-label
  expect-zero. It needs an all-objects scope for D-08.
- `local/134-value-gate.sh`: the per-commit value gate (`--last-commit`), applied to the DOC-34 commit.
- `scripts/__tests__/doc-links.test.sh`: run in a clean throwaway worktree after the last commit.
- `.github/workflows/ci-cloudrun.yml`: the `workflow_dispatch` deploy (4 gate jobs plus `deploy`).

### Established Patterns
- Labels-only records with values in `local/` (Phase 129 D-08, Phase 134 D-10).
- Operator checkpoints at every irreversible step (Phase 135 D-11). Here those are the push (D-04),
  the `/roster` check (D-05) and the backup deletion (D-06).

### Integration Points
- Repo state on 2026-11-10: no remote (filter-repo removed `origin`); local has `main` only, 43 tags
  and 17 reflog entries (all after the rewrite); no worktree; the backup is at
  `/Users/jaime/futbold-pre-135.git` (mode 700).
- GitHub on 2026-11-10: private, 0 forks, default branch `main` unprotected, no rulesets (free plan),
  remote refs are 1 head and 35 tags.

</code_context>

<specifics>
## Specific Ideas

- The operator asked whether a sampled probe would leave parts unpurged. It would not: the probe only
  measures, and the purge is repo-wide. The record should say this plainly, so that "sample" is not
  read as "partial purge".

</specifics>

<deferred>
## Deferred Ideas

- The full post-purge sweep, and going public: in the make-public todo (D-03), a later milestone.
- The real data in `local/` (D-09): the operator's own housekeeping, not this milestone.

### Reviewed Todos (not folded)
- `2026-11-05-make-repo-public-with-license.md`: a later milestone. Only its preconditions are edited
  here (D-03).
- `2026-11-05-fix-stale-archived-verification-reports.md`: a later phase.
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: standing upstream monitor
  (Phase 133 D-10).

</deferred>

---

*Phase: 136-publish-cleanup-done-docs*
*Context gathered: 2026-11-10*
