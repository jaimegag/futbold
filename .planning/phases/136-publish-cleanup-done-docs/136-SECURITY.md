---
phase: "136"
slug: "publish-cleanup-done-docs"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-11-14"
---

# Phase 136 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Written retroactively at the v6.2 audit (2026-11-14) from the plan-time registers of plans 01–06. No
untrusted external input (calibration rule 4): the register covers realistic failure modes of the
publish, deploy, probe, cleanup and done-docs steps. Privacy rule observed: labels, counts and paths only.

Most mitigations are one-shot process controls. Their evidence is the recorded sentinel or operator
answer in `136-MEASUREMENT.md` or a SUMMARY; every durable after-state was re-checked read-only by the
auditor (1 remote, only `main`, 43 tags set-equal to the remote, 1 head + 43 tags on the remote, backup and
`.git/filter-repo` absent, workflow files JSON-equal to `7b7cbbfe` minus the one new step).

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| local repository → GitHub | the force-push and the done-docs push publish everything committed | history; any leaked value would be public to collaborators |
| GitHub Actions → Cloud Run | `workflow_dispatch` deploys the rewritten `main` | build artifacts; CI logs carry the public team name |
| `local/` → tracked files and agent output | probe rows, commit-map and measurement inputs stay untracked | old SHAs, owner/name, real values (must never cross) |
| CI runner → PGDG apt repo | `test-scripts` installs `postgresql-client-16` | signed packages; job is `contents: read`, no secrets |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-136-01 | Tampering | push misses a tag or leaves a remote ref at pre-rewrite history | high | mitigate | one `--atomic` push, set equality vs 44 local refs, `T3-REFS-OK` (136-MEASUREMENT.md:53-60); re-verified live | closed |
| T-136-02 | Information disclosure | origin URL or owner/name in record or output | medium | mitigate | URL held in a variable only; 0 occurrences in phase artifacts, done-docs and 26 phase commit messages | closed |
| T-136-03 | Information disclosure | a commit after 135's closing run publishes a value | high | mitigate | ten-label `--scope all` 30/30 zero at `7b7cbbfe` before the dry run (136-MEASUREMENT.md:26-34) | closed |
| T-136-04 | Elevation of privilege | push without approval or of a different commit | high | mitigate | blocking-human `go`; refspec pins the screened SHA; flag counts equal the approved PUSH-PLAN (136-MEASUREMENT.md:45-56) | closed |
| T-136-05 | Denial of service | deploy red, or green on a different commit | high | mitigate | run 43317352331 at `196d3957`, all five jobs success; the first red run stopped the phase with the backup kept (136-MEASUREMENT.md:68, 118-128) | closed |
| T-136-06 | Information disclosure | CI log content or live host copied into the record | medium | mitigate | Deploy section holds run id, short SHA, conclusions and wall time only; 0 URLs | closed |
| T-136-07 | Information disclosure | probe record pairs a SHA with content or names the owner | medium | mitigate | counts-only lines (136-MEASUREMENT.md:139-148); per-SHA rows only in untracked `local/` | closed |
| T-136-08 | Information disclosure | old commits still served by SHA on GitHub | high | transfer | Support purge filed 2026-11-13 (pending); repo private, 0 forks, 0 PRs; two blocking preconditions in `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md`; CLAUDE.md § "Git history: rewritten in v6.2" | closed |
| T-136-09 | Repudiation | vacuous probe understates exposure | medium | mitigate | positive control 200, negative control 404/422, `errors=0`, counts sum to 107 (136-MEASUREMENT.md:139-161) | closed |
| T-136-10 | Denial of service | backup deleted before the publish is verified | high | mitigate | blocking-human `go` listing the 01-03 sentinels; exact-path guard before `rm -rf` (136-MEASUREMENT.md:182-193) | closed |
| T-136-11 | Information disclosure | an unreachable object with a value survives gc | high | mitigate | reflog 0, `fsck --unreachable --no-reflogs` empty, `--scope objects` 42/42 zero with objects read = listed = store (136-MEASUREMENT.md:201-265) | closed |
| T-136-12 | Information disclosure | a forgotten scratch clone holds old objects | medium | mitigate | git-dir search of workspace, home, `/private/tmp`, `$TMPDIR`: 13 candidates, 0 holding old ids (136-MEASUREMENT.md:207-226) | closed |
| T-136-13 | Denial of service | commit-map lost with `.git/filter-repo` | medium | mitigate | sha256 of the kept copy matched before and after removal (136-MEASUREMENT.md:195-198); copy present | closed |
| T-136-14 | Tampering | operator working data in `local/` deleted or named | medium | mitigate | `rm` limited to listed paths; D-09 recorded by category only | closed |
| T-136-15 | Information disclosure | value, URL, owner/name or old SHA in done-docs, commit message or memory | high | mitigate | `--where` per edited file, value gate before/after, `--scope objects` 42/42 zero at `62e21667` (136-05-SUMMARY) | closed |
| T-136-16 | Denial of service | doc-links red in CI after the todo move | medium | mitigate | citations repointed in the move commit; doc-links 6/0 and archive-policy 11/0 in a clean worktree | closed |
| T-136-17 | Tampering | done-docs push forced or carrying the wrong commit | medium | mitigate | fast-forward only, remote `main` = `62e21667`, tags unchanged | closed |
| T-136-18 | Tampering | CI fix lands in one workflow only or disturbs a gate job | medium | mitigate | step node identical in both files; each file JSON-equal to base minus the step; ci-wiring 41/0, failsafe-binding 31/0 | closed |
| T-136-19 | Denial of service | client fix works in a container but not on the runner | medium | mitigate | ubuntu:26.04 red/green repro (136-MEASUREMENT.md:82-92); `test-scripts` green in run 43317352331 | closed |
| T-136-20 | Tampering | apt install of `postgresql-client-16` in CI | low | accept | see Accepted Risks Log | closed |
| T-136-21 | Denial of service | libxslt finding hidden, or the upgrade breaks the image | medium | mitigate | `.trivyignore.yaml` unchanged; `frontend/Dockerfile:19` upgrades libxslt; `SECURITY SCAN: PASSED`; live deploy and `/roster` check | closed |
| T-136-22 | Information disclosure | value, URL or owner/name reaches a commit, record or push | high | mitigate | value gate before/after; `T4-SCREEN-OK` 30/30 at the screened SHA; push output never printed (136-06-SUMMARY:85-91) | closed |
| T-136-23 | Elevation of privilege | push without approval, with force or tags, or of a different commit | high | mitigate | blocking-human `go`; refspec `refs/heads/main` only; one fast-forward line, `tags=0 force=no` (136-06-SUMMARY:91) | closed |
| T-136-SC | Tampering | npm/pip/cargo installs | low | accept | see Accepted Risks Log | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-136-01 | T-136-20 | `postgresql-client-16` comes from the official PostgreSQL apt repository via the setup script `postgresql-common` ships, signed with its key; `test-scripts` runs with `contents: read` and no secrets in either workflow | plan 136-06 (operator-approved plan) | 2026-11-12 |
| AR-136-02 | T-136-SC | the phase installs no npm, pip or cargo package: 0 changes to `backend/pom.xml`, `frontend/package.json` or `frontend/package-lock.json` since phase start | plans 136-01..06 | 2026-11-12 |

*Accepted risks do not resurface in future audit runs.*

Transfer note (T-136-08): the residual exposure (old commits fetchable by SHA until GitHub acts) is pending
by design (D-01). It blocks making the repo public, not this phase.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-14 | 24 | 24 | 0 | gsd-security-auditor (retroactive, at the v6.2 milestone audit) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-14
