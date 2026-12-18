# Phase 150: Pre-Flip Sweep & Exposure Review - Context

**Gathered:** 2026-12-18
**Status:** Ready for planning

<domain>
## Phase Boundary

Before Phase 153 flips the repository public, the operator holds counted evidence and a reviewed tree:

- **PUB-01:** a full sweep of every rewritten commit id reads 0 fetchable on GitHub.
- **PUB-02:** SEED-001's preconditions are re-run at the then-current HEAD and recorded as precondition 7.
- **PUB-03:** the tracked `.planning/`, `CLAUDE.md` and `mockup/` are reviewed, every hit has an operator
  disposition, and each one is applied before the phase closes.

Every record holds counts and labels only. It never holds a name, an identity value, a SHA list or a
served commit's content.

Not in this phase: the visibility flip and the repository settings (Phase 153), `SECURITY.md` and the
README (Phase 152), and the skip-flag CI check (Phase 151).

</domain>

<decisions>
## Implementation Decisions

### Sweep tool (PUB-01)
- **D-01:** The full sweep runs from a new untracked script, `local/150-sweep.py`. Two of its parts are
  copied verbatim from `local/136-probe.py`: the `probe()` request (`gh api repos/<slug>/commits/<sha> --silent`)
  and the 200 / 404-422 / `err` classification. The same two controls run before any count: the pushed
  head reads 200 and an all-`f` id reads 404 or 422, or the script stops as a setup error. Its only
  input is `local/136-commit-map`, every old id whose new id differs (3,600 ids). The script first checks
  the map's sha256 against `local/136/commit-map.sha256` and refuses on a mismatch.
  `local/136-probe.py` is not edited. It can't start anymore (it reads `local/135/backup-path.txt` and
  the bare backup, which Phase 136 deleted), and it stays exactly as Phase 136's record cites it.
- **D-02:** The sweep reports one total, in the form
  `SWEEP: probed=N ok200=N gone=N errors=N controls=ok`. The `tags`/`main`/`names`/`random`
  categories and the `PROBE-REMOTE yes/no` split are dropped. They came from the deleted backup's
  objects, and any 200 blocks the flip whichever category it falls in. The record says the split was
  dropped and why.
- **D-03:** The sweep is clean only when `ok200=0` AND `errors=0`. Ids that come back as `err` are
  re-probed in a second pass, with both controls re-run before it, and both passes' count lines are
  recorded. **Any 200 stops the milestone:** the operator goes back to GitHub Support, and the content
  of a served commit is not judged (REQUIREMENTS, Out of Scope). — **Reversibility:** one-way — a 200
  blocks Phases 151–153's flip path until Support acts again
- **D-04:** Outputs go to `local/150/`: the per-id rows in `sweep-raw.tsv` and the count lines in
  `sweep-summary.txt`. The count lines are copied verbatim into a tracked Phase 150 record.
  `local/136/` is never written.
- **D-05:** PUB-01's requirement text names `local/136-probe.py --all`. A cheap prose fix (rule 2(b))
  rewords it, in REQUIREMENTS.md and in Phase 150's ROADMAP success criterion 1, to the D-01 script with
  the same request, controls and classification, so the record and the requirement agree.

### History vs HEAD (PUB-03 reach)
- **D-06:** A PUB-03 disposition (fix or untrack) applies to HEAD only. Content outside the v6.2 scrub
  list that is still in earlier commits is accepted as published once the repo is public. The PUB-03
  record says this in plain words, so no fix is ever read as having removed text from history.
- **D-07:** Two kinds of hit escalate instead of getting a HEAD-only fix: personal data about a minor
  (for example a real player's name) and a live credential. Either one stops the phase and reopens the
  history-rewrite question with the operator before the flip. This is the same bar v6.2 and Phase 129's
  NO-GO used. A credential is rotated first.
- **D-08:** The PUB-03 review reads HEAD. History is covered for the v6.2 scrub list by re-running the
  v6.2 measurement as part of PUB-02 (CLAUDE.md § "Git history: rewritten in v6.2"): the pass condition
  is 0 in all 42 SCOPE rows. The new D-14 categories are judged at HEAD only.

### SEED-001 preconditions & GitHub-side surfaces (PUB-02)
- **D-09:** Preconditions 1–5 of `129-SEED-001-ASSESSMENT.md` are re-run against the then-current HEAD,
  starting from the 2026-11-03 record in the seed. They are recorded in SEED-001 as a new dated
  precondition 7 entry, counts and labels only. Precondition 1 includes the D-08 measurement.
  Preconditions 3 and 4 are read-only `gcloud` reads. Precondition 2 covers credentials over HEAD and
  all reachable blobs.
- **D-10:** All existing workflow runs are deleted before the flip (121 on 2026-12-17: `CI/CD` 43,
  `Cloud Run CI/CD` 60, `Railway CI/CD` 18). That covers their logs and any artifacts. The count is
  taken before and after, with 0 expected after (apart from any run the D-11 proof creates after the
  deletion, which is masked). The deletion command runs only with the operator's explicit approval at
  that step. — **Reversibility:** one-way — deleted runs and logs can't be restored; the CI evidence
  that matters is already quoted in the phase records
- **D-11:** Repository variables print in clear text in run logs, and those logs become public.
  `VITE_TEAM_NAME`, `VITE_API_URL`, `VITE_TEAM_LOGO_URL` and `VITE_CARD_TEMPLATE_URL` therefore move from
  repository variables to repository secrets, so they print as `***`. The seven `vars.VITE_*`
  references in `.github/workflows/ci-cloudrun.yml` become `secrets.`, and that includes the deploy job's
  config-presence check, which names each missing item as a variable. `ci-railway.yml` reads no
  `VITE_*` value (checked 2026-12-18), so it needs no change. Docs that tell the operator to set these
  as variables are corrected the same way: `docs/CLOUD-RUN-SETUP.md`, plus `docs/RAILWAY-SETUP.md` and
  `docs/RAILWAY-TEARDOWN.md` where they say so. One dispatched `Cloud Run CI/CD`
  run proves both the masking and the deploy, which means pushing first (memory:
  workflow_dispatch runs the remote file). This is the v6.2 intent applied to logs, done under PUB-02.
- **D-12:** The precondition 5 record also recounts issues, pull requests and releases with `gh`, plus
  the workflow-run count before and after D-10. Counts only.

### Review shape (PUB-03)
- **D-13:** Dispositions are given per category, plus named exceptions. The review gives the operator
  each category's file and hit counts, with a few examples whose sensitive part is redacted. The
  operator gives one keep / fix / untrack per category and names any exceptions. The record holds the
  category, counts and disposition, never the values.
- **D-14:** These categories are scanned, beyond the v6.2 scrub list:
  1. **Operator machine setup:** `/Users/jaime/...` home paths (197 files on 2026-12-17),
     `/private/tmp/claude-*` session paths, hostnames, local tool layout, and `local/` file names (export
     dumps, CSV exports named after opponents, the Support ticket file).
  2. **Opponent clubs and schedule:** real opponent club and tournament names together with match
     dates and venues, which can place a youth team at a time and place.
  3. **Contact and identity:** email-like strings (3 files), phone numbers, and personal names other
     than the maintainer already credited in `LICENSE` and `backend/pom.xml`.
  4. **Security detail:** accepted-risk registers, threat models, live-infrastructure posture (IAM,
     Cloud SQL) and Support ticket references. These lean keep, but the operator decides each with the
     detail in front of them.
- **D-15:** `.planning/` stays tracked, and fixes are made category by category. It is the project's
  record: CLAUDE.md, the doc-link gate and VERIFICATION `covered_files` cite into it, and untracking it
  hides nothing from history (D-06). An "untrack" disposition for a narrower path is still allowed.
- **D-16:** `CLAUDE.md` goes through the same category review. GSD tooling notes and local-setup notes
  are presumed keep unless they hit a D-14 category. Trimming it down to public-facing content was
  considered and not chosen.
- **D-17:** `mockup/` (one file, `mockup/card-design-phase40.html`, no external URLs) is reviewed
  under the same categories.
- **D-18:** Each fix and untrack is applied before the phase closes. When a disposition moves or
  untracks a path that a live doc cites, its `SCAN_FILES`/`ALLOW_ABSENT` handling in
  `scripts/__tests__/doc-links.test.sh` is part of that same change. Any VERIFICATION report whose
  `covered_files` changes follows CLAUDE.md § "Verification fingerprints". An archived report that
  turns `stale` because a covered file got a PUB-03 fix is history, not debt (same section). The
  doc-link gate is green in a clean-checkout worktree before the phase closes.

### Process steps and multi-rule decisions
- **D-19 [informational]:** Inside the phase, the sweep (D-01–D-04) runs first. A 200 costs a Support
  round trip that everything else can only wait out, so it's surfaced before any other work is spent.

### Claude's Discretion
- How the work splits into plans and orders after the sweep, including where D-11 (vars to secrets
  plus its proof run) sits relative to D-10 (run deletion). One sensible order is D-11 first, then the
  proof run, then delete every run older than it.
- Which pushed head the sweep's 200 control uses: Phase 136's `local/136/pushed-head.txt` or the
  current `origin/main`. Either is a commit GitHub must serve.
- The scan mechanics for D-14, as long as the categories, counts-only records and per-category
  dispositions hold. The scan's patterns and value lists live in `local/`, never in a tracked file.
- Where the tracked record lives (for example a `150-EXPOSURE-REVIEW.md` alongside a
  `150-SWEEP.md`), as long as SEED-001 gets its precondition 7 entry.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Milestone scope
- `.planning/REQUIREMENTS.md` — PUB-01, PUB-02, PUB-03 and the Out of Scope table (no judging a served commit; no homepage)
- `.planning/ROADMAP.md` § "Phase 150: Pre-Flip Sweep & Exposure Review" — success criteria 1–4 and the phase notes
- `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md` — source of record (step 3 and the two OPS-28 preconditions); it closes in Phase 153 (DOC-38), not here

### Sweep (PUB-01)
- `.planning/milestones/v6.2-phases/136-publish-cleanup-done-docs/136-MEASUREMENT.md` § "GitHub-side exposure (OPS-28)" — the Phase 136 probe design, controls, classification and the counts-only format
- `local/136-probe.py` (untracked) — `probe()`, the controls and the tally to copy (D-01); not to be edited
- `local/136-commit-map` and `local/136/commit-map.sha256` (untracked) — the sweep's only input and its checksum

### SEED-001 (PUB-02)
- `.planning/milestones/seeds/SEED-001-gcp-identity-history-scrub.md` — the 2026-11-03 precondition record to start from; precondition 7 is written here
- `.planning/milestones/v6.1-phases/129-security-baseline-review-policy/129-SEED-001-ASSESSMENT.md` § "Preconditions" — the criteria and the measurement and Discovery passes to re-run
- `CLAUDE.md` § "Git history: rewritten in v6.2" — the measurement command (`local/134-measure.py`, 42 SCOPE rows) and what was kept by design

### Exposure review (PUB-03)
- `CLAUDE.md` § "Planning Directory Archive Policy" and § "Verification fingerprints" — how a moved or untracked path and its citations and digests are handled
- `scripts/__tests__/doc-links.test.sh` — `SCAN_FILES`/`ALLOW_ABSENT`; must stay green in a clean checkout
- `.github/workflows/ci-cloudrun.yml` — the seven `vars.VITE_*` references for D-11 (`ci-railway.yml` reads none)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `local/136-probe.py`: `probe()`, the two-control preflight and the `tally()` shape are reused verbatim by `local/150-sweep.py`.
- `local/134-measure.py` with `local/135-measure-cfg` and `local/135-values-ten.txt`: the v6.2 measurement for D-08 and precondition 1.
- Phase 129's Discovery passes (P1–P8) and the trivy `--scanners secret` pass: preconditions 1–2.

### Established Patterns
- Counts-only records: values, names and SHAs stay in untracked `local/`. Tracked records copy summary lines verbatim (Phases 134–136).
- Outward or irreversible steps (run deletion, the proof dispatch) run only at an explicit operator approval step (Phase 136 D-06 pattern).
- Prove a workflow change with a dispatched run after the push, never a local or pre-push green.

### Integration Points
- Deploy job (`ci-cloudrun.yml`, around lines 160–245): the config-presence check (`CHECK_VITE_TEAM_NAME`, the `missing+=` message) and the `--build-arg VITE_*` lines read the four variables.
- `gh run list` / `gh run delete`, plus `gh api` for the issue, PR and release counts.

</code_context>

<specifics>
## Specific Ideas

- A 200 in the sweep is a hard stop, never a judgment call (operator call 2026-12-17, restated).
- "Untrack" never means "hidden": the review record has to say that history keeps the content.

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within the phase scope. D-10 and D-11 sit under PUB-02 precondition 5 (the GitHub-side surfaces), not under a new capability.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: a standing gsd-core monitor, out of scope per REQUIREMENTS.
- `2026-11-20-revisit-postgres-18-upgrade.md`: no revisit trigger has fired, out of scope per REQUIREMENTS.
- `2026-11-05-make-repo-public-with-license.md`: already the milestone's source of record; it closes in Phase 153 (DOC-38), so it isn't folded here.

</deferred>

---

*Phase: 150-pre-flip-sweep-exposure-review*
*Context gathered: 2026-12-18*
