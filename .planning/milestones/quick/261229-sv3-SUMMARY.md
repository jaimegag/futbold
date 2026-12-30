---
phase: quick-261229-sv3
plan: 01
subsystem: docs
tags: [cloud-run, runbook, secrets, v7.1-audit]
milestone_context: "v7.1, after the milestone audit and before the close"
requires: []
provides:
  - runbook A-4 that names all eleven secrets as needed before a deploy
affects: [docs/CLOUD-RUN-SETUP.md, backend/README.md, README.md, 156-VERIFICATION.md]
key-files:
  modified:
    - docs/CLOUD-RUN-SETUP.md
    - backend/README.md
    - README.md
key-decisions:
  - "Going without R2 means one space in each of the five secrets: R2Properties counts a blank value as unset, while a non-blank placeholder turns R2 on"
requirements-completed: []
status: complete
completed: 2026-12-29
actuals:
  tasks: 1
  commits: 2
plan_head_before: 45118b1c09b23729a597e2a684242a2806c59ce9
plan_head_after: 161a208e253c023ef22954cc639a6516159cc85f
---

# Quick 261229-sv3: runbook A-4 secrets

Closes W2 of the v7.1 milestone audit. Docs only, so no test (CLAUDE.md rule 2(b)).

- The table no longer calls the `R2_*` secrets optional or says to omit the `VIEWER_*` ones, and the line
  above it says all eleven must exist. `--set-secrets` in `scripts/deploy-cloudrun.sh` references eleven.
- A new note says how to deploy without R2. It rests on `R2Properties.java` and `StorageConfig.java`: five
  blank values select local storage, five non-blank ones select R2, a mix fails startup.
- The A-4 prompt keeps a single space (checked in zsh). The no-R2 setup itself was not deployed.

The Phase 156 re-verification found the first version of that note misleading: it implied photos work until
a restart. They never show on Cloud Run without R2, because `LocalStorageService` returns a path on the
backend and the frontend uses it as the image address on its own host. The second commit corrects the note,
the same gap in `README.md`, and the W2 contradiction in the `backend/README.md` table.

The viewer opt-out paragraph was already right and is unchanged.

## Commits

- `c28a66df` docs(quick-261229-sv3): say every runbook secret must exist before a deploy (v7.1 audit W2)
- `161a208e` docs(quick-261229-sv3): photos need R2 on Cloud Run; backend README secrets match the runbook
