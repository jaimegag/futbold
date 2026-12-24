---
phase: 152
review: 152-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "SECURITY.md says every deploy runs security-scan; a manual scripts/deploy-cloudrun.sh run does not"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "SECURITY.md understates what the private player link can read"
  - id: WR-03
    severity: warning
    disposition: fixed
    title: "docker-compose.yml viewer comment contradicts the local profile's built-in viewer account"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "SECURITY.md does not say a real deployment must set SPRING_PROFILES_ACTIVE=prod"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "Try It points to Prerequisites for versions, but Prerequisites lists neither psql nor Docker Compose v2"
open: 0
total: 5
---

# Phase 152 — Code Review Disposition

All five findings are cheap prose fixes, fixed in the phase under CLAUDE.md rule 2(b), in one commit, `02f1869a`.

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | SECURITY.md now says CI deploys run `security-scan` and a manual `scripts/deploy-cloudrun.sh` run does not, and tells the reader to run `bash scripts/security-scan.sh` before one. Confirmed: `grep -c security-scan scripts/deploy-cloudrun.sh` reads 0. |
| WR-02 | warning | fixed | SECURITY.md's bearer-token line now lists the tournament views the link also opens: details, standings, bracket, full fixture list and top performers, including other players' names, goals and assists. This is intended behavior, so only the wording changed. |
| WR-03 | warning | fixed | The `docker-compose.yml` comment now says the default local profile already creates `viewer` / `viewer`, and that uncommenting the variables chooses a different account. Env vars override `application-local.yml` through Spring relaxed binding, so that sentence is true. This also closes the named residual carried in 152-02-SUMMARY. D-01 kept `docker-compose.yml` unchanged so the Try It proof ran against the shipped file. The edit changes a comment only, no service or env value, so the proof still holds. 152-03's plan-time `PHASE_BOUNDARY_OK`, which diffs this file against `a00a6305`, now reads this one comment change. Per CLAUDE.md ("the rules win" over a written plan), the defect fix takes precedence. |
| IN-01 | info | fixed | SECURITY.md now says the backend image starts on the `local` profile, so a real deployment must set `SPRING_PROFILES_ACTIVE=prod`, and points to `backend/README.md`. |
| IN-02 | info | fixed | README Prerequisites now lists `psql`, and notes that Try It needs Docker Compose v2 (`--wait`, `compose cp`), which Docker Desktop includes. |

Re-checked after the fix, at `02f1869a`: `SCRUB_ZERO_OK`, `SEC_CORE_OK`, `SEC_FULL_OK`, `README_OUTSIDER_OK` and `TRY_IT_TEXT_OK` printed. doc-links in a clean worktree gave scan set 16 files, `Results: 7 passed, 0 failed`.

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
