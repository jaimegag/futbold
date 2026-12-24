# Phase 153: Visibility Flip & Public Settings - Context

**Gathered:** 2026-12-24
**Status:** Ready for planning

<domain>
## Phase Boundary

The repository goes public, flipped only with the operator's explicit approval at that step and only
after a pre-flip gate holds. In the same sitting, the settings that only a public repository offers are
set and read back from the public repo: fork-PR workflow approval, a `main` ruleset, issues on,
discussions off, private vulnerability reporting on, Projects off, plus the description and topics
with the homepage left blank. The live docs stop calling the GitHub Support purge pending, and the
make-public todo moves to `.planning/todos/completed/` (PUB-04, OPS-32, OPS-33, OPS-34, OPS-35, DOC-38).

Measured on 2026-12-23, while the repo is still private: the rulesets and branch-protection APIs return
403 ("make this repository public"), fork-PR approval returns 422 ("not allowed for private
repositories"), and private vulnerability reporting returns 404. So the flip must come first and every
setting after it, as the ROADMAP note says. Already in place: `has_wiki` false, default workflow
permissions `read`, both workflows `workflow_dispatch` only.

Not in this phase: the commit-id sweep (Phase 150's record stands, D-05), moving the four `GCP_*`
variables to secrets (D-04), restricting the allowed Actions (D-13), CONTRIBUTING or issue templates
(REQUIREMENTS Out of Scope).

</domain>

<decisions>
## Implementation Decisions

### Pre-flip gate
- **D-01:** The SEED-001 measurement is re-run at the exact HEAD that will be flipped:
  `python3 -I local/134-measure.py --summary --format tsv --list-dir local/135-measure-cfg --values local/135-values-ten.txt --scope objects`
  (CLAUDE.md § "Git history: rewritten in v6.2"). It passes only at 0 in all 42 SCOPE rows. It is
  recorded counts only, in the same style as Phase 150's precondition 7 entry. Why: Phase 150 measured at
  `b4e75499`, and 66 commits since then changed 62 tracked files (Phases 151–152). Any non-zero row
  stops the flip, and the operator decides what happens next.
- **D-02:** Every workflow run that exists before the flip is deleted (4 on 2026-12-23: Cloud Run CI/CD
  on 12-20 twice, a failed run on 12-22, and one on 12-23). This applies Phase 150 D-10's rule again:
  the count is taken before and after, 0 is expected after, and the delete command runs only with the
  operator's explicit approval at that step. If any run is dispatched later in the phase before the
  flip, it is either deleted as well or recorded by id as created after the masking. The proof
  evidence that matters is already quoted in the 150–152 SUMMARYs. — **Reversibility:** one-way —
  deleted runs and logs cannot be restored
- **D-03:** The flip approval is one checkpoint showing a single-screen checklist: the HEAD SHA being
  flipped, the D-01 result line, the D-02 run count (0), a clean working tree, local HEAD equal to
  `origin/main`, and the exact command
  `gh repo edit --visibility public --accept-visibility-change-consequences`. The operator answers yes or
  no, and only on yes does the command run. The ROADMAP does not pre-approve it. — **Reversibility:**
  one-way — forks and caches survive a flip back to private
- **D-04:** `GCP_REGION`, `GCP_AR_REPO_NAME`, `GCP_BACKEND_SERVICE` and `GCP_FRONTEND_SERVICE` stay
  repository variables, so they print in clear text in public run logs after the flip. The phase
  records why: none of them is on the v6.2 scrub list (a counts-only check against
  `local/134-expressions.txt`, `local/134-expressions-broad.txt` and `local/135-values-ten.txt` found 0
  hits on 2026-12-23). The project ID and project number, which made the Cloud Run hostnames
  identifying, are already secrets and print as `***`.
- **D-05:** The PUB-01 commit-id sweep is not re-run. Phase 150's
  `SWEEP: probed=3600 ok200=0 gone=3600 errors=0 controls=ok` (2026-12-20) stands, and GitHub Support
  confirmed garbage collection on 2026-12-17.

### Moving the todo (DOC-38)
- **D-06:** `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md` moves to
  `.planning/todos/completed/` with `git mv` and **no content edit**, so the blob is byte-identical.
  Its body stays as written: a completed todo is a historical record. The resolution is recorded in
  153's SUMMARY, in CLAUDE.md (D-09) and in PROJECT.md.
- **D-07:** `150-VERIFICATION.md` lists the todo's old path in `covered_files`, and Phase 150 is in the
  active milestone. In the same commit as the move, that entry is repointed and the report is
  re-fingerprinted with `gsd_run query verification.fingerprint <phaseDir> --files <list>`, using the
  CLAUDE.md § "Verification fingerprints" → "Repoint after the archive move" proof: the base is the
  commit that wrote the current `covered_digest`, and its blob for every covered file must equal the
  blob at the new path. A `covered_files_note:` is added. If any other covered file differs, the
  report is re-verified instead. A digest is never hand-written.
- **D-08:** Repoint scope: every **live** citation of the old path. That means CLAUDE.md, live
  `.planning/PROJECT.md` current-state text, `.planning/ROADMAP.md`, `.planning/REQUIREMENTS.md`,
  `.planning/STATE.md`, and the v7.0 phase directories (150, 152 and this phase). Left as written:
  `.planning/milestones/**`, `.planning/STATE-ARCHIVE.md`, `.planning/MILESTONES.md`, and the other
  todos in `completed/`, because historical records narrate (the same line the doc-link gate draws).
  ROADMAP success criterion 5's "every citation of its old path repointed" is reworded to "every live
  citation" as a cheap prose fix (rule 2(b)). The doc-link gate is green in a clean-checkout worktree
  afterwards (close-procedure step 4 method).
- **D-09:** In CLAUDE.md § "Git history: rewritten in v6.2", the "GitHub-side exposure" bullet states
  the outcome. It keeps the v6.2 facts (105 of 107 sampled commits still served after the push) and
  adds that the purge was confirmed 2026-12-17, that the 2026-12-20 sweep read 0 of 3,600 fetchable,
  and that the repo went public on the flip date. The todo path is repointed to `completed/`. Other
  live docs that call the purge pending (STATE.md's Open Items line, PROJECT.md current-state lines)
  are corrected the same way. Historical narration in MILESTONES.md, PROJECT.md's per-milestone history
  and STATE-ARCHIVE.md stays as written.
- **D-10:** The ROADMAP note says the todo carries `resolves_phase: null`. Its frontmatter actually
  reads `resolves_phase: 153`. Correct the ROADMAP sentence (cheap prose fix). A phase that goes
  through UAT never runs `close_phase_todos` (CLAUDE.md § "Phase completion"), so the manual move in
  D-06 is still needed. If some step has already moved the todo, check that the moved blob is
  byte-identical, and don't move it a second time.

### Public settings (OPS-32..35)
- **D-11:** Every setting is made after the flip and **read back with `gh api` from the public repo**;
  the set call alone is never trusted. The read-back output is recorded (keys and values, no secrets).
  The settings and their read-backs:
  - fork-PR workflow approval set to all outside contributors
    (`actions/permissions/fork-pr-contributor-approval`);
  - a `main` ruleset;
  - issues on, discussions off, Projects off;
  - private vulnerability reporting on;
  - description and topics set, homepage blank;
  - a logged-out `curl` of the repo URL returning 200 (PUB-04).
  Anything `gh api` cannot reach falls back to an interactive `gh` or browser step (ROADMAP human
  checkpoint).
- **D-12:** The `main` ruleset targets `refs/heads/main` only, with two rules, deletion and
  non-fast-forward, and **an empty bypass list**. Tags are untouched, so forcing a moved version tag at
  a milestone close still works. Ordinary pushes are not blocked. Proof for OPS-33: the owner's next
  ordinary push to `main` succeeds (the phase's own doc commits are enough), and a read-back shows the
  ruleset is active. Force-push and deletion are not tested live against `main`. Either they are
  checked on a scratch branch that a temporary copy of the same ruleset covers, or the read-back is
  the evidence; the planner picks one. A deliberate rewrite later means disabling the ruleset on
  purpose (rule 1).
- **D-13:** Actions stays at `allowed_actions: all`. Only the owner can dispatch, so outside code cannot
  add an action to a run, and restricting the list would guard against nothing realistic (rule 1).
  Recorded as a decision, not a residual.
- **D-14:** GitHub Projects is turned off (`has_projects` false). The repo does not use it, and an empty
  tab invites a wrong reading.
- **D-15:** Forking stays allowed. A public repository owned by a personal account cannot disable it.
  Recorded so nobody tries.
- **D-16:** The description is exactly: *"Self-hosted web app for managing one soccer team: roster,
  tournaments, matches, stats and standings, with optional SubTime CSV import."* The homepage stays
  blank (OPS-35).
- **D-17:** There are 15 topics: `soccer`, `football`, `team-management`, `sports-stats`, `spring-boot`,
  `react`, `postgresql`, `typescript`, `java`, `self-hosted`, `google-cloud-run`, `tanstack-query`,
  `shadcn-ui`, `vite`, `flyway`.
- **D-18:** Once private vulnerability reporting is on, check that `SECURITY.md`'s Security-tab link and
  its click path match what the public repo actually shows. If the wording is wrong, fix it as cheap
  prose.

### Process steps and multi-rule decisions
- **D-19 [informational]:** Order inside the phase: the D-01 measurement first, then D-02 run
  deletion, then the D-03 approval and flip, then D-11's settings and read-backs in one sitting, then
  the DOC-38 doc work (D-06–D-10). The doc commits come after the flip, so the flip date can be written
  in, and they double as the ordinary-push proof for D-12. Both workflows are `workflow_dispatch` only,
  so in the window between the flip and fork-PR approval being set, a fork pull request triggers
  nothing.

### Claude's Discretion
- How the work splits into plans, including whether the pre-flip gate and the flip form one plan with
  a checkpoint.
- The exact `gh api` payloads and read-back queries for each setting.
- How OPS-33's force-push and deletion block is shown (scratch-branch ruleset or read-back only, D-12).
- The PROJECT.md lines to correct under D-09, using the rule that current-state text is live and
  per-milestone history narrates.

### Folded Todos
- `2026-11-05-make-repo-public-with-license.md`: "Make the repo public". The milestone's source of
  record. Steps 4 (the flip) and 5 (the settings) are this phase. Steps 1, 2, 3 and 6 were done in
  Phases 139, 150 and 144. The todo closes here (DOC-38, D-06).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase scope
- `.planning/ROADMAP.md` § "Phase 153: Visibility Flip & Public Settings": goal, SC1–5, the human-checkpoint line, and the scope note below them (the note's `resolves_phase: null` claim is corrected under D-10)
- `.planning/REQUIREMENTS.md`: PUB-04, OPS-32..35, DOC-38, and Out of Scope
- `.planning/todos/completed/2026-11-05-make-repo-public-with-license.md`: steps 4–5, and the file that moves (D-06)

### Pre-flip evidence (read, not edited, except the citation repoint)
- `.planning/phases/150-pre-flip-sweep-exposure-review/150-SWEEP.md`: the sweep record that D-05 relies on
- `.planning/phases/150-pre-flip-sweep-exposure-review/150-CONTEXT.md`: D-10 (run deletion) and D-11 (vars to secrets), the rules D-02 and D-04 follow
- `.planning/phases/150-pre-flip-sweep-exposure-review/150-VERIFICATION.md`: the `covered_files` entry that D-07 repoints
- `.planning/milestones/seeds/SEED-001-gcp-identity-history-scrub.md` § "Precondition record — 2026-12-20": counts-only style for D-01
- `.planning/phases/152-public-facing-docs/152-CONTEXT.md`: D-11–D-15 (SECURITY.md reporting route that D-18 checks)

### Files this phase edits
- `CLAUDE.md` § "Git history: rewritten in v6.2": the GitHub-side exposure bullet (D-09)
- `.planning/PROJECT.md`, `.planning/STATE.md`, `.planning/ROADMAP.md`, `.planning/REQUIREMENTS.md`: live citations and purge wording (D-08, D-09, D-10)
- `SECURITY.md`: only if D-18 finds the click path wrong

### Rules that bind the work
- `CLAUDE.md` § "Verification fingerprints" → "Repoint after the archive move" (D-07)
- `CLAUDE.md` § "Close procedure" step 4: the clean-checkout method for the doc-link gate (D-08)
- `CLAUDE.md` § "Phase completion": `close_phase_todos` does not run after UAT (D-10)
- `scripts/__tests__/doc-links.test.sh`: `SCAN_FILES` and `ALLOW_ABSENT`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `local/134-measure.py` with `local/135-measure-cfg/` and `local/135-values-ten.txt`: the D-01 measurement (untracked, this machine only)
- `gh api` calls: `repos/{o}/{r}/rulesets` (POST), `repos/{o}/{r}/actions/permissions/fork-pr-contributor-approval` (PUT/GET), `repos/{o}/{r}/private-vulnerability-reporting` (PUT/GET), plus `gh repo edit` for issues, discussions, projects, description and topics
- `gh run list` / `gh run delete` (or `gh api -X DELETE repos/{o}/{r}/actions/runs/<id>`): the Phase 150 D-10 method

### Established Patterns
- Counts-only records, never values (Phases 150 and 152)
- Outward-facing and one-way steps run only with operator approval at that step (memory: probe before re-running prod commands)
- Read a setting back instead of trusting the set call (ROADMAP note)

### Integration Points
- `.github/workflows/ci-cloudrun.yml` and `ci-railway.yml`: `workflow_dispatch` only, and not edited in this phase
- The repository's `production` environment exists and is not changed here

</code_context>

<specifics>
## Specific Ideas

- The flip approval is one screen of facts plus the exact command, then yes or no (D-03).
- The description is fixed verbatim (D-16), and the topics are fixed as a list (D-17).

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within the phase's scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: matched on keywords only; it is a standing gsd-core monitor.
- `2026-11-20-revisit-postgres-18-upgrade.md`: matched on keywords only; it waits for its own trigger.
- `2026-12-22-upgrade-spring-boot-4.md`: matched on keywords only; it gets weighed when the next milestone is scoped.

</deferred>

---

*Phase: 153-visibility-flip-public-settings*
*Context gathered: 2026-12-24*
