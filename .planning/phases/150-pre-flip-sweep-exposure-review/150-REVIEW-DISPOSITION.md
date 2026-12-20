---
phase: 150
review: 150-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "The Fresh setup only gate is satisfied by a repository that has not migrated yet, so the operator lands on the placeholder overwrite"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "gh variable list and gh secret list both list names only is false for variables"
  - id: WR-03
    severity: warning
    disposition: fixed
    title: "frontend README marks VITE_TEAM_LOGO_URL Required No for Cloud Run, but both Cloud Run deploy paths refuse to run without it"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "The mask step makes CI fail when the frontend service does not exist yet, and the docs do not say so"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "A-8 says variables print in clear but does not say why the four GCP_* variables may"
  - id: IN-03
    severity: info
    disposition: fixed
    title: "Two nearby sentences now read wrong after the move"
  - id: IN-04
    severity: info
    disposition: skipped
    title: "Phantom requirement: the variable-to-secret migration loop has no remaining instance"
open: 0
total: 7
---

# Phase 150 — Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | `92921ef6`. The stop callout and the Fresh setup gate now name both `gh secret list` and `gh variable list`. The migration loop lists the variables once and stops on a list or read error instead of reading it as "absent". Exercised against a stubbed `gh`: normal run migrates only present names, a list failure migrates nothing and says so, a read failure stops the loop. The list guard is an `if`/`else`, not a top-level `return`/`exit`, so pasting it into an interactive shell neither runs the loop on an empty list nor closes the terminal (verifier gap, Phase 150 verification). |
| WR-02 | warning | fixed | `92921ef6`. The verify note now says `gh secret list` shows names only and `gh variable list` also prints values. |
| WR-03 | warning | fixed | `92921ef6`. `frontend/README.md` Cloud Run row marks `VITE_TEAM_LOGO_URL` required, naming the CI preflight and `scripts/deploy-cloudrun.sh`. |
| IN-01 | info | fixed | `92921ef6`. A-7's closing paragraph says the first deploy runs through `scripts/deploy-cloudrun.sh`, since the mask step describes both services and fails until they exist. Docs-only; the workflow failing closed is the intended behaviour. |
| IN-02 | info | fixed | `92921ef6`. A paragraph under the Variables table gives the reason the four `GCP_*` values stay variables (operator decision during Plan 150-04). |
| IN-03 | info | fixed | `92921ef6`. "Variables and Secret" is plural, and the stop callout no longer dates the block above it to v4.2. |
| IN-04 | info | skipped | The loop stays. It is the documented route for any deployment restored from notes that set the values as variables (the operator's own external setup notes did until Phase 150), costs no maintenance, and was hardened under WR-01. The review itself marks it a judgment call. |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
