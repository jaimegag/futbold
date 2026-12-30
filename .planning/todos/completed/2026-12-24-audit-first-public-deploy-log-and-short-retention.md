---
created: 2026-12-24T00:00:00.000Z
title: Audit the first deploy log after the flip for scrubbed values, and set short Actions log retention
area: ops
resolves_phase: 156  # OPS-36, OPS-38; the 7-day retention was set 2026-12-25
status: >-
  RESOLVED in Phase 156 on 2026-12-29 (see Results). As filed:
  Filed 2026-12-24 at the operator's request during Phase 153, after Plan 153-01 deleted all
  4 workflow runs from before the flip. Not part of any Phase 153 plan: Plans 02–04 flip the
  repository and set the public-only settings, but none checks a run log made after the flip,
  and none changes log retention.
do_at: >-
  Retention: as soon as the repository is public (after Plan 153-03). Log audit: right after the
  first `Cloud Run CI/CD` dispatch after the flip, before any further run.
audit_acknowledged:
  milestone: v7.0
  at: 2026-12-25
---

## Why

Run logs are public once the repository is. `ci-cloudrun.yml` masks the Cloud Run service and
domain-mapping hosts (step "Mask Cloud Run service hosts", added in Phase 150), and GitHub masks
secrets. Masking is best-effort, though: it hides only exact matches of a registered value. A
value that a tool reformats, splits across lines or prints before the mask step runs is not
hidden. The four `GCP_*` repository variables print in clear text by design (D-04, T-153-05:
none is a scrubbed value). The first deploy after the flip is the first public log, so it is
the test of whether the masking holds.

## 1. Short log and artifact retention

The GitHub default is 90 days. Set it short so that an accidental leak in a future log expires on
its own:

```bash
gh api -X PUT 'repos/{owner}/{repo}/actions/permissions/artifact-and-log-retention' -F days=7
gh api 'repos/{owner}/{repo}/actions/permissions/artifact-and-log-retention' --jq .days   # want 7
```

7 days still leaves time to debug a failed deploy. GitHub's floor is 1 day if that is preferred.
Check the endpoint against the current REST docs before running it. If it is not available for
this account type, set the value in Settings → Actions → General → "Artifact and log retention".

## 2. Audit the first post-flip deploy log, counts only

1. Download the log of the first run into the gitignored `local/` directory. Never print it:
   `gh run view <id> --log > local/first-public-run.log` (the id stays in local/).
2. Count hits against the same lists the D-01 measurement uses (`local/135-values-ten.txt`, and
   the names and team-forms lists under `local/135-measure-cfg`). Print counts per label only,
   never a value. Want 0 for every label.
3. Any non-zero count: delete that run at once (`gh api -X DELETE repos/{owner}/{repo}/actions/runs/<id>`),
   then fix the workflow (mask earlier, or move the value to a secret) before the next dispatch.
4. Record the result, counts only, in this todo and close it.

This run is also the first CI run of commit `bab25d2a`, the Phase 151 fix that has no CI run on
record (open point in `151-VERIFICATION.md`, carried in `v7.0-MILESTONE-AUDIT.md` tech debt item 5).
If `test-backend` is red there, read the classification banner first. A TEST FAILURE that traces to
`bab25d2a` is a found defect under rule 2(b), not new debt. A green run closes the open point;
record that here too.

## Rule for future workflow edits

Any new step that prints a GCP value runs after the mask step. Anything new and sensitive
becomes a secret, not a variable.

## Results

Phase 156, 2026-12-29. Counts and pass or fail only.

- **Retention:** 7 days, read back before each dispatch.
- **Run 1:** failure (`security-scan` ended with COULD NOT RUN, nothing deployed), 0 private values, not deleted.
- **Run 2:** success, both services deployed, 0 private values, not deleted.
- Each log was audited as soon as its run ended, and run 1 before run 2 started. Both times the audit counted
  41 of 41 planted values.
- **`bab25d2a`:** `test-backend` was green on a commit that contains it, in both runs. That closes the open
  point carried from Phase 151.
