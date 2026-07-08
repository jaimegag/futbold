---
phase: 64-runbook-indirection-collapse
plan: 01
subsystem: docs
tags: [docs, runbook, cloud-run, readme]
requires: []
provides:
  - "Root README links directly to docs/CLOUD-RUN-SETUP.md for the Cloud Run runbook (single hop)"
affects:
  - README.md
tech-stack:
  added: []
  patterns:
    - "Root README deploy sections link directly to the canonical setup runbook + cite service READMEs for env vars (mirrors the Railway section pattern)"
key-files:
  created: []
  modified:
    - README.md
decisions:
  - "D-01: root README §Deploy to GCP Cloud Run links directly to docs/CLOUD-RUN-SETUP.md as the full runbook; backend/README no longer labeled 'the full runbook'; backend + frontend env-var pointers preserved"
  - "D-02: backend/README.md left untouched (valid secondary entry point next to the env-var table)"
  - "D-03: Railway deploy path left untouched (already one hop, out of scope)"
  - "D-04: verified via docs link-sanity check (direct-link grep + negative-label guard + test -f on all targets + Railway-untouched assertion)"
metrics:
  duration: ~3m
  completed: 2026-07-08
requirements: [DOC-09]
---

# Phase 64 Plan 01: Runbook Indirection Collapse Summary

Collapsed the `README → backend/README → docs/CLOUD-RUN-SETUP.md` two-hop Cloud Run runbook indirection down to a single hop from the root README. Docs-only; one reworded pointer line in `README.md`.

## What Was Built

- **Task 1 — Rewrite Cloud Run pointer (commit 1591cef):** In `README.md` §"Deploy to GCP Cloud Run", changed the pointer line from `See **[backend/README.md](backend/README.md)** for the full runbook and **[frontend/README.md](frontend/README.md)** for frontend env vars.` to `See **[docs/CLOUD-RUN-SETUP.md](docs/CLOUD-RUN-SETUP.md)** for the full runbook, **[backend/README.md](backend/README.md)** for backend env vars, and **[frontend/README.md](frontend/README.md)** for frontend env vars.` The trailing `The runbook covers:` clause and its bullet list, and the section intro sentence, are unchanged. Structure mirrors the Railway section directly above (runbook link first, then env-var pointers).

Net effect: a reader now reaches the operational Cloud Run runbook in one hop from the root README, and `backend/README.md` is no longer mislabeled as "the full runbook" — it is cited only for backend env vars.

## Verification

Docs link-sanity check (D-04) — passed:
- README.md §"Deploy to GCP Cloud Run" contains a direct link to `docs/CLOUD-RUN-SETUP.md`.
- That section no longer describes `backend/README.md` as "the full runbook" (negative-grep guard).
- Both `backend/README.md` (backend env vars) and `frontend/README.md` (frontend env vars) pointers preserved.
- Link targets `docs/CLOUD-RUN-SETUP.md`, `backend/README.md`, `frontend/README.md` all exist on disk.
- Railway section (`docs/RAILWAY-SETUP.md` pointer) unchanged; `backend/README.md` untouched (git status showed only README.md modified).

No frontend/backend test gate applies — no `frontend/` or `backend/` source was touched (repo-root docs edit only).

## Deviations from Plan

None — plan executed as written. Executed inline by the orchestrator (single one-line docs edit; a subagent spawn was disproportionate), following the execute-plan protocol (edit → verify → summary → atomic commit → tracking).

## Deferred Issues

None.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: README.md (modified — direct CLOUD-RUN-SETUP.md link present)
- FOUND commit: 1591cef (docs — link root README directly to CLOUD-RUN-SETUP runbook)
- CONFIRMED: link-sanity verify block exits PASS
- CONFIRMED: backend/README.md and Railway section unchanged
