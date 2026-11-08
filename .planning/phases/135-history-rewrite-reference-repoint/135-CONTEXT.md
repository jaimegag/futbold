# Phase 135: History Rewrite & Reference Repoint - Context

**Gathered:** 2026-11-08
**Status:** Ready for planning

<domain>
## Phase Boundary

Rewrite this repo's history locally with `git filter-repo`. A mirror backup is made first, outside
the repo, and proven to restore. Afterwards no blob in any ref and no commit or tag message holds a
real player name, the real team name or a derived form, or any of the 10 project-specific GCP
identity values. Every older version of the four README screenshots and the pre-Phase-96 CSV
fixtures is replaced with today's synthetic file. Then, as ordinary commits on the rewritten `main`,
repoint every SHA citation in tracked docs through filter-repo's commit-map and archive SEED-001 as
resolved. The last steps are a final measurement and a clean-checkout `doc-links.test.sh` run.
Nothing is pushed (Phase 136).

**Standing rule:** no real player name, real team name or GCP identity value goes into any tracked
file, commit message or planning artifact, including this file. Counts, paths and labels only.

</domain>

<decisions>
## Implementation Decisions

### GCP identity scope (SEC-05)
- **D-01:** **Rewrite 10 identity values, keep 3.** The labels `SQL_INSTANCE`, `WIF_POOL` and
  `WIF_PROVIDER` are left out of the replacement list. They are short generic resource names derived
  from the repo name, and they are load-bearing at HEAD:
  - `.github/workflows/ci-cloudrun.yml:194`: the `workload_identity_provider:` path carries the
    pool and provider names as literals
  - `scripts/bootstrap-gcp.sh:19,24,25`: they are the `${VAR:-default}` defaults
  - `SQL_INSTANCE` also sits in `docs/CLOUD-RUN-SETUP.md`, `docs/DB-MIGRATION.md`,
    `scripts/__tests__/deploy-cloudrun-resolution.test.sh`, `identity-scrub.test.sh` and
    `db-migration.integration.test.sh` (container-name scaffolding, lines 32/33/188)

  Rewriting them would point deploy auth at a pool that does not exist. Once the project id and
  number are gone they identify nothing. The record states them by label, with this reason. SEC-05 in
  REQUIREMENTS.md, ROADMAP Phase 135 (goal, criterion 4, scope notes) and PROJECT.md were amended in
  this discuss commit to read "10 project-specific values". The measurement's GCP zero-check covers
  the 10, and the 3 are reported nonzero on purpose. — **Reversibility:** costly — scrubbing them later
  means a second history rewrite plus a de-hardcoding commit and new GitHub variables.
- **D-02:** **Same-shape fakes.** Each of the 10 values maps to a fake of the same shape: an
  example-style project id, a 12-digit zero-style project number, and service-account emails, the SQL
  connection name, the Artifact Registry path and the Cloud Run hosts built consistently from those
  fakes. Old runbooks then still read as valid commands. The planner picks the exact strings. Rules:
  - no fake may look like a real third-party project
  - compound values must agree with the parts they contain
  - replacement order must handle values that contain other values (the project id sits inside the
    SA emails, the connection name and the AR path), longest first or whole compound first
  - where a compound value contains `SQL_INSTANCE`, the instance part keeps its real generic name
    (D-01)

  The GCP lines go into the same `local/` expressions file as the Phase 134 names (Phase 134 D-09) and
  are generated from `local/seed-001-values.txt` without printing any value.

### Where the rewrite runs, branches, tags
- **D-03:** **In place on this repo**, with `git filter-repo --force`, after the backup has been
  proven to restore (D-05). Untracked `local/`, `frontend/.env.local`, `.claude/` and node_modules stay
  where they are. filter-repo removes `origin`, and Phase 136 re-adds it. The planner records which
  of reflog expiry and gc filter-repo does itself, and what is left for OPS-26 in Phase 136.
- **D-04:** **Delete all 21 non-main local branches before the rewrite.** 19 are merged into main.
  The 2 others, `worktree-agent-a19f968b` and `worktree-agent-aff61f90`, hold 1 unmerged commit each
  from March and April. The mirror backup keeps them until Phase 136 deletes it. The rewrite then
  covers `main` and the 43 tags only, and the branch half of OPS-26 is done early (Phase 136 still
  verifies it). The `origin/*` remote-tracking refs: whatever filter-repo does with them, the
  post-rewrite measurement must show no ref at a pre-rewrite commit except refs inside `.git/filter-repo/`.
- **D-05:** **Backup:** `git clone --mirror` to a path outside the repo. It is proven by restoring
  into a scratch directory and comparing `git for-each-ref` (every ref, all 43 tags) against the
  source. The path is the planner's choice, outside the repo and outside the session scratchpad,
  because it must survive until Phase 136. The path is recorded in the SUMMARY.
- **D-06:** **Tags keep their names** (all 43) and point at their rewritten commits. The 40
  annotated tag objects are rewritten and their messages go through `--replace-message`.

### Images and CSV fixtures (PRIV-03)
- **D-07:** **Every older version of the 4 screenshot paths becomes today's HEAD file:**
  `docs/images/roster.png`, `match-view.png`, `player-card.png`, `global-stats.png`, with 2, 2, 3 and
  2 older versions. This is done by blob substitution keyed by path, not by deletion, so old READMEs at
  old tags still render. HEAD bytes stay identical. Old READMEs at old tags will show today's
  screenshots, which is accepted.
- **D-08:** **Every older version of the pre-Phase-96 CSV fixtures becomes today's HEAD file:**
  `backend/src/test/resources/csvimport/test-game.csv` and `scripts/__tests__/csv-cleanup-dirty.csv`,
  1 older version each. The text list is not relied on, because those files may hold players outside
  the 18. The planner checks whether the older version of `test-game-9v9.csv` (2 versions) was
  fabricated. If it was not, it gets the same treatment.
- **D-09:** **The other images are checked by eye only, not substituted.** That is `arch-*.png`,
  `futbold-arch.png`, `match-timeline.png`, `pitch-view.png` and the 5 archived phase 92/93 PNGs:
  diagrams, single-version files, or files already recorded as synthetic.
- **D-10:** **AR-134-01 carries over unchanged.** The team abbreviation must not be applied to binary
  blobs or to lockfile `integrity` lines. Confirm in the installed filter-repo release whether
  `--replace-text` skips binary blobs (Phase 134 assumption A2: re-read `get_replace_text` in the
  installed source). If it does not, add context rules. The criterion-4 tree comparison is the
  backstop.

### Stop points and failure handling
- **D-11:** **Operator checkpoints, in order:**
  1. **Before filter-repo runs.** The backup has restored with identical refs and the 21 branches are
     deleted. Show the exact command and wait for the operator's go.
  2. **After the post-rewrite measurement.** Present the category × scope table (NAME, TEAM and the 10
     GCP labels at 0, the 3 D-01 labels nonzero by design) and the HEAD tree comparison. The operator
     then does the image check by eye (D-12) before any repoint commit lands.
  3. **Before the SEED-001 archive.** The operator approves the `resolved:` record and the move.

  The SHA-repoint commit needs no separate approval. Its counts and its list of SHAs that never
  resolved go in the SUMMARY.
- **D-12:** **The eye check covers the rewritten history.** Export every distinct image blob
  reachable from any ref after the rewrite into the session scratchpad, so the operator opens what
  Phase 136 will actually publish. Each is recorded by path, version count and verdict (synthetic or
  diagram). Delete the exports afterwards.
- **D-13:** **If the measurement is not 0, restore and redo.** Add the missing expression to
  `local/`, restore the repo from the mirror backup, re-delete the branches and run the rewrite again
  from original history. Never stack a second filter-repo pass. That keeps one commit-map for the
  repoint. — **Reversibility:** reversible — the backup exists until Phase 136.

### Carried forward (not re-decided)
- Phase 134 D-09/D-12/D-15: one expressions file and one frozen real→synthetic map, so history
  blobs equal the HEAD bytes Phase 134 already produced for those files.
- Phase 134 D-11: the per-commit value gate (`local/134-value-gate.sh`) and the commit-message check
  apply to every commit in this phase.
- Phase 134 D-16: the CLAUDE.md carve-out allows re-fingerprinting reports whose only change is a
  commit-map SHA repoint. Phase 134 D-19 found 0 archived reports eligible, so expect the same here
  apart from v6.2 reports.

### Claude's Discretion
- The SHA repoint mechanics (DOC-33):
  - a prefix lookup into `.git/filter-repo/commit-map`, keeping each citation's length (7 or 8)
    and lengthening only if a prefix would be ambiguous
  - SHA-shaped strings that are not commits (digests, fingerprints, integrity) stay untouched
  - citations that never resolved are listed by count and reason
  - scope is every tracked file, `.planning/milestones/**` included
  - filter-repo already rewrites abbreviated hashes inside commit messages; confirm that, don't
    redo it
- Exact fake strings (D-02), the backup path (D-05) and commit granularity after the rewrite.
- The failure-mode register stays short (calibration rule 4). The phase takes no untrusted input.
  Realistic failure modes are a missed spelling, a corrupted binary or lockfile, a dangling or
  wrongly repointed SHA, a value leaking into a record or message, and a deploy-file change from the
  rewrite (guarded by D-01 and the criterion-4 tree comparison).
- After the repoint, run the frontend gate, `mvn -B verify` and every `scripts/__tests__` suite,
  including `archive-policy.test.sh`. HEAD files holding an identity value changed, so the suites
  must still pass.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope and requirements
- `.planning/ROADMAP.md` § "Phase 135: History Rewrite & Reference Repoint": goal, 5 success
  criteria, scope notes (order of work, filter-repo behavior, commit-map, archive-policy re-run)
- `.planning/REQUIREMENTS.md`: PRIV-03, SEC-05 (amended per D-01), DOC-33, the standing rule, the
  AR-134-01 note under Traceability
- `.planning/todos/pending/2026-11-03-scrub-minors-names-from-head-and-history.md`: source todo
  (closes in Phase 136)

### Phase 134 outputs (inputs here)
- `.planning/phases/134-head-scrub-counts-only-measurement/134-CONTEXT.md`: D-01…D-20 (forms, map,
  exclusions constraint D-02, expressions syntax D-09, value gate D-11, carve-out D-16)
- `.planning/phases/134-head-scrub-counts-only-measurement/134-MEASUREMENT.md`: baseline and after
  tables, the map by label and pool id, the GCP finding for `SQL_INSTANCE`, the TEAM_ABBR binary and
  lockfile finding
- `.planning/phases/134-head-scrub-counts-only-measurement/134-SECURITY.md`: AR-134-01
- `.planning/phases/134-head-scrub-counts-only-measurement/134-01-SUMMARY.md`: assumption A2
  (re-read `get_replace_text` in the installed filter-repo)
- Untracked, in `local/`: `134-expressions.txt`, `134-labels.tsv`, `134-map.tsv`,
  `134-exclusions.tsv`, `134-measure.sh`/`134-measure.py`, `134-apply.py`
  (`--verify-replacement-only`), `134-value-gate.sh`, `seed-001-values.txt`

### Identity work
- `.planning/seeds/SEED-001-gcp-identity-history-scrub.md`: the seed to resolve and archive. It
  holds identity values in its own text, which the rewrite replaces.
- `.planning/milestones/v6.1-phases/129-security-baseline-review-policy/129-SEED-001-ASSESSMENT.md`:
  the 13-label inventory

### Rules this phase obeys
- `CLAUDE.md` § "Planning Directory Archive Policy": the `.planning/seeds/` (resolved) row, close
  procedure steps 1, 3–5 and 7 (citation repoint in the same commit as the move, the clean-checkout
  doc-links run)
- `CLAUDE.md` § "Verification fingerprints": the v6.2 carve-out (Phase 134 D-16)
- `CLAUDE.md` § "`gsd commit --files` drops deletions": use `--files-removed` for the seed move
- `CLAUDE.md` § "Testing & Verification": frontend gate, `mvn -B verify`, `scripts/__tests__`,
  calibration rules
- `CLAUDE.md` § "Temp / scratch files": image exports and raw output go in the session scratchpad

### Load-bearing files that must not change (D-01)
- `.github/workflows/ci-cloudrun.yml` (line 194), `scripts/bootstrap-gcp.sh` (lines 19, 24, 25)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `local/134-measure.sh`: the counts-only measurement over HEAD, every blob of every ref, commit and
  tag messages, paths and ref names. It is re-run against the rewritten repo as-is. It needs a way to
  report the 3 D-01 labels without failing a GCP zero-check (for example `--expect-zero` per label).
- `local/134-apply.py --verify-replacement-only`: proves a diff is a pure expressions-file swap. It
  backs the D-16 re-fingerprint proof, and the repoint needs the matching proof for its own edits.
- `scripts/__tests__/doc-links.test.sh`: must pass in a throwaway clean worktree after the last
  commit.

### Established Patterns
- Labels-only records, with values kept in `local/` (Phase 129 D-08, Phase 134 D-10). The phase's
  measurement record follows `134-MEASUREMENT.md`.
- Phase 134 applied the exact list Phase 135 feeds to `--replace-text`, so for the 84+ swapped
  planning docs HEAD bytes should not change in the rewrite. Only files holding one of the 10 identity
  values change at HEAD.

### Integration Points
- Repo state on 2026-11-08: 22 local branches (main plus 21, see D-04), 43 tags (40 annotated), no
  stash or notes, no other worktree, `.git` is 25 MB, `origin` is the only remote, git-filter-repo is
  not installed.
- HEAD files holding one of the 10 values are under `.planning/` (the milestones archive,
  PROJECT/MILESTONES/RETROSPECTIVE, SEED-001 and 4 completed todos). No live code or deploy file holds
  one of the 10.

</code_context>

<specifics>
## Specific Ideas

- The operator asked what the `WIF_POOL`/`WIF_PROVIDER` finding meant, since those words don't appear
  in the workflow. They are Phase 129 labels for literal values. Records keep using labels, but should
  say "the literal value labelled X" when pointing at a line, so a reader isn't confused.

</specifics>

<deferred>
## Deferred Ideas

None raised in discussion.

### Reviewed Todos (not folded)
- `2026-11-03-scrub-minors-names-from-head-and-history.md`: source todo, `resolves_phase: 136`.
- `2026-11-05-fix-stale-archived-verification-reports.md`: a later phase, after this phase's repoint
  (Phase 134 D-19).
- `2026-11-05-make-repo-public-with-license.md`: a later milestone.
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: standing upstream monitor.

</deferred>

---

*Phase: 135-history-rewrite-reference-repoint*
*Context gathered: 2026-11-08*
