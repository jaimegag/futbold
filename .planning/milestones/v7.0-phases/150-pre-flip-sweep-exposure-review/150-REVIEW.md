---
phase: 150-pre-flip-sweep-exposure-review
reviewed: 2026-12-20T00:00:00Z
depth: standard
files_reviewed: 10
files_reviewed_list:
  - .github/workflows/ci-cloudrun.yml
  - CLAUDE.md
  - docs/CLOUD-RUN-SETUP.md
  - docs/DB-MIGRATION.md
  - docs/RAILWAY-TEARDOWN.md
  - frontend/README.md
  - scripts/__tests__/README.md
  - scripts/__tests__/ci-verify-backend-origin.test.sh
  - scripts/__tests__/identity-scrub.test.sh
  - scripts/ci-verify-backend-origin.sh
findings:
  critical: 0
  warning: 3
  info: 4
  total: 7
  necessity: 1
status: issues_found
---

# Phase 150: Code Review Report

**Reviewed:** 2026-12-20
**Depth:** standard
**Files Reviewed:** 10
**Status:** issues_found

## Summary

Scope: the diff `bed15219..HEAD` over the ten listed files. The one code change is in
`.github/workflows/ci-cloudrun.yml`: the four `VITE_*` values are now read from `secrets.*`
instead of `vars.*` (job env, preflight and frontend build args), and a new "Mask Cloud Run
service hosts" step runs before the origin gate. The other nine files change only prose or
comments.

**Workflow: no defect found.** I traced the mask step under `set -euo pipefail`. Each
`desc="$(...)"` and `hosts+="$(...)"$'\n'` assignment takes the exit status of its command
substitution, so a failed `gcloud` or `jq` call fails the step, as the comment says. The `jq`
expression handles a missing `run.googleapis.com/urls` annotation (`// "[]"`) and null URLs. The
`sed` strips the scheme and path. The `while` loop runs in a pipeline subshell, which is fine
because it only writes `::add-mask::` lines to stdout. The step runs after authentication and
before the first step that prints a host: the origin gate's echo and the `Service URL:` line of
`gcloud run deploy`. Every `secrets.VITE_*` reference is valid in the job `env:`, the step `env:`
and the `run:` interpolations. No secret or host value is echoed in clear.

**On the `GCP_*` variables (the question raised in the coordinator session):** I found no reason
to move them. The four values are region, two service names and the Artifact Registry repository
name. None of them is in the v6.2 scrubbed value set (CLAUDE.md § "Git history: rewritten in
v6.2" lists ten GCP values, and region, service names and AR repository name are not among them).
Their documented defaults already appear in `docs/CLOUD-RUN-SETUP.md` A-8 as literals. Every
composite the logs print that pairs them with a scrubbed value is still covered:
- AR_PATH (`<region>-docker.pkg.dev/<project>/<repo>`) prints with the project-id secret masked.
- The run.app hosts (RUN_HOST_*) are masked whole by the new step, and their project-number part
  is also a secret.

The docs do not explain this choice, though (IN-02).

The problems are in the docs. The new A-8 migration path in `docs/CLOUD-RUN-SETUP.md` can still
lead an operator into the placeholder overwrite that its own callout warns about (WR-01). Two
sentences in the reviewed files were already wrong before this phase and are wrong now, and both
touch what this phase is about (WR-02, WR-03).

The necessity rubric (`necessity-review.md`) was read and applied.

## Warnings

### WR-01: The "Fresh setup only" gate is satisfied by a repository that has not migrated yet, so the operator lands on the placeholder overwrite

**File:** `docs/CLOUD-RUN-SETUP.md:401`, `docs/CLOUD-RUN-SETUP.md:408`
**Issue:** The branding block's guard now reads "run this block only when `gh secret list` shows
these are absent". A repository deployed before Phase 150 holds the four `VITE_*` values as
variables, so `gh secret list` shows them absent there too. That repository meets the
fresh-setup condition and gets the placeholder `gh secret set` lines. The callout at line 382
describes exactly this failure: the deploy succeeds and the wrong team name ships with no error.
The migration loop does not close the gap either:
- `v="$(gh variable get "$n" 2>/dev/null)" || continue` swallows every failure of
  `gh variable get`, not only "variable absent".
- With an unauthenticated or under-privileged `gh`, the loop skips all four names silently.
- The closing `gh secret list` then shows no `VITE_*` secret, which again reads as "fresh setup".

Only the preflight protects `VITE_API_URL`, `VITE_TEAM_NAME` and `VITE_TEAM_LOGO_URL`, and it checks
emptiness, not placeholder values. `VITE_CARD_TEMPLATE_URL` is not checked at all.
**Fix:** Gate the fresh-setup block on both lists, and stop the loop from hiding real errors:
```markdown
**Fresh setup only** — run this block only when **neither** `gh secret list` **nor**
`gh variable list` shows these names. If `gh variable list` still shows any `VITE_*` name, run the
migration loop above first.
```
```bash
for n in VITE_API_URL VITE_TEAM_NAME VITE_TEAM_LOGO_URL VITE_CARD_TEMPLATE_URL; do
  gh variable list --json name --jq '.[].name' | grep -qx "$n" || continue   # absent: skip
  v="$(gh variable get "$n")" || { echo "could not read $n, stopping"; break; }
  [ -n "$v" ] || continue
  gh secret set "$n" --body "$v" && gh variable delete "$n"
done
```

### WR-02: "`gh variable list` and `gh secret list` both list names only" is false for variables

**File:** `docs/CLOUD-RUN-SETUP.md:450`
**Issue:** `gh variable list` prints a NAME, VALUE, UPDATED table, so variable values are shown.
Only `gh secret list` is names-only. This phase's own rationale, added at line 309, is that
variable values are readable in clear. A sentence telling the operator that listing variables
shows names only is known to be wrong, and it sits in the section the phase rewrote. CLAUDE.md
rule 2 ("a known-wrong sentence is never left in place") applies.
**Fix:**
```markdown
> Verify with `gh variable list` (prints names **and values**, which is why no identity or branding
> value is stored as a variable) and `gh secret list` (names only; secret values are never readable
> back once set, by design).
```

### WR-03: frontend README marks `VITE_TEAM_LOGO_URL` "Required: No" for Cloud Run, but both Cloud Run deploy paths refuse to run without it

**File:** `frontend/README.md:26`
**Issue:** This row was rewritten in this phase and still says `No` under Required. CI fails
without it: `ci-cloudrun.yml:187,201` adds `VITE_TEAM_LOGO_URL (secret)` to `missing` and exits 1.
The local script fails without it too: `scripts/deploy-cloudrun.sh:58` uses
`: "${VITE_TEAM_LOGO_URL:?...}"`. `docs/CLOUD-RUN-SETUP.md` A-8 lists it as required by the
preflight. An operator who believes this table leaves it unset, and the deploy then stops at the
preflight.
**Fix:** Set the GCP Cloud Run row's Required cell to `Yes (both deploy paths refuse to run
without it)`, or `Yes`. The Railway row at line 17 can stay `No`, because Railway has no such
preflight.

## Info

### IN-01: The mask step makes CI fail when the frontend service does not exist yet, and the docs do not say so

**File:** `.github/workflows/ci-cloudrun.yml:225-238`
**Issue:** The step runs `gcloud run services describe` on `FRONTEND_SERVICE` under `set -e`. A CI
run against a frontend service that does not exist yet now fails before any build. That happens
on a fresh environment, or after `GCP_FRONTEND_SERVICE` is pointed at a new name. Before this
phase, the `Deploy frontend to Cloud Run` step (line 285) would have created that service. The
backend was already bound by the origin gate. Failing closed is the intended behavior, and A-7
already routes the first deploy through the local script. But A-8 and B-1 never state that both
services must exist before the first CI deploy. They only mention the backend domain mapping, at
the end of the `VITE_API_URL` note.
**Fix:** Add one sentence to the A-8 `VITE_API_URL` note: "CI also requires both Cloud Run services
to exist already: it masks their hosts before any step prints them, and a missing service fails
that step. Create them with the A-7 local deploy first."

### IN-02: A-8 says variables print in clear but does not say why the four `GCP_*` variables may

**File:** `docs/CLOUD-RUN-SETUP.md:306-310`
**Issue:** The new rationale says secrets hold branding "because run logs print repository
variables in clear". The next table keeps four values as variables, and nothing says why those
are fine in a public log. A reader is left with the question this session raised. The answer
traced in the Summary is that none is a scrubbed value, and that every composite printing them
next to a scrubbed value is masked. Without that answer in the doc, a later edit could move a
scrubbed-class value into a variable "like the others".
**Fix:** One line under the Variables table: "These four print in clear in run logs by design: none
is a value scrubbed from history, and the composites that embed them (the Artifact Registry path,
the run.app hosts) are masked through `GCP_PROJECT_ID`/`GCP_PROJECT_NUMBER` and the workflow's
mask step."

### IN-03: Two nearby sentences now read wrong after the move

**File:** `docs/CLOUD-RUN-SETUP.md:302`, `docs/CLOUD-RUN-SETUP.md:382-384`
**Issue:** These are cheap prose fixes.
- Line 302 says "configure the repository Variables and Secret it reads". There are nine secrets,
  not one. This was already wrong before the phase and is still wrong.
- The callout at line 382 says "Everything above this line is new configuration introduced in
  v4.2". The block above it now includes `gh secret set VITE_API_URL`, which is Phase 150
  configuration.
- The callout also says the branding values "predate this phase", where "this phase" now sits
  next to "Phase 150" and reads ambiguously.

**Fix:** Change "Secret" to "Secrets". Change the callout's opening to "Everything above this line
is safe to re-run on an existing deployment" (or similar), and "predate this phase" to "predate
v4.2".

### IN-04: Phantom requirement — the variable-to-secret migration loop has no remaining instance

**File:** `docs/CLOUD-RUN-SETUP.md:395-406`
**Category:** necessity
**Issue:** The loop exists for "a repository deployed before Phase 150". The only such deployment
is this project's own, and per the phase context its four variables are already deleted. The
repository is still private, so no outside fork can have deployed before Phase 150. Once the
repository is public, every new deployment follows the fresh-setup path. Whether a pre-150 private
copy exists anywhere is a judgment the repository cannot prove, so this is Info. If the loop
stays, WR-01 still applies to it.
**Fix:** Removing it is the operator's call. Alternatively, keep it and fold the WR-01 guard into it.

---

_Reviewed: 2026-12-20_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
