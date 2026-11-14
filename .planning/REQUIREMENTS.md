# Requirements: Futbold

**Defined:** 2026-11-05
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

**Milestone:** v6.2 Minors' Data & Identity History Scrub. Source todo:
`.planning/todos/completed/2026-11-03-scrub-minors-names-from-head-and-history.md` (exposure
measurement and shape of the work). Phases start at **134**; no schema change, so **V19** stays free.

**Standing rule for every phase:** no real player name, real team name or GCP identity value is
written into any tracked file, commit message, plan, summary or review while doing this work.
Counts, paths and labels only. The replacement expressions and measurement live in `local/`.

## v1 Requirements

### Privacy scrub

- [x] **PRIV-01**: No real player name and no real team name — including abbreviations and derived forms such as the custom-domain slug, where SEC-05 does not already cover them — appears in any tracked file at HEAD; each is replaced with the synthetic Riverbend FC set (`scripts/seed-demo.sql`), and the frontend gate, `mvn -B verify` and every `scripts/__tests__` suite stay green
- [x] **PRIV-02**: Operator can re-run a counts-only measurement from `local/` that reports hits by category (player names, team name and derived forms, GCP identity values) across HEAD, every blob of every ref, and every commit message, without printing any value; neither it nor its expressions list is ever tracked
- [x] **PRIV-03**: After the history rewrite, no blob in any ref and no commit message contains a real player name, the real team name or a derived form of it (including the pre-Phase-73 screenshots and pre-Phase-96 CSV blobs)

### Identity

- [x] **SEC-05**: After the history rewrite, no blob in any ref and no commit message contains any of the 10 project-specific GCP identity values inventoried in Phase 129 (the other 3, labels `SQL_INSTANCE`, `WIF_POOL` and `WIF_PROVIDER`, are generic resource names derived from the repo name that the live deploy workflow and `scripts/bootstrap-gcp.sh` use; they identify nothing once the project id and number are gone, so they stay, recorded by label; operator call 2026-11-08, Phase 135 D-01); SEED-001 is marked resolved and archived to `.planning/milestones/seeds/`

### Docs & references

- [x] **DOC-33**: SHA citations in tracked docs (STATE.md Quick Tasks links, SUMMARY provenance, CLAUDE.md citations) resolve against the rewritten history, repointed via filter-repo's commit-map, and `doc-links.test.sh` passes in a clean checkout
- [x] **DOC-34**: CLAUDE.md, the SEED-001 assessment and the source todo describe the scrub as done: what was rewritten, that pre-rewrite SHAs no longer exist, and the remaining GitHub-side exposure

### Publish & cleanup

- [x] **OPS-24**: A pre-rewrite mirror backup exists outside the repo until the publish is verified, then is deleted
- [x] **OPS-25**: Rewritten `main` and all 43 tags are force-pushed with explicit operator approval at that step, and no remote ref points to pre-rewrite history
- [x] **OPS-26**: The 22 local branches, the local reflog and unreachable objects, and any other clone are deleted or rewritten, so no operator-controlled copy holds the old objects
- [x] **OPS-27**: One Cloud Run `workflow_dispatch` from the rewritten `main` deploys green
- [x] **OPS-28**: Operator knows whether old commits remain reachable on GitHub by SHA after the push; either a GitHub Support purge is requested and confirmed, or the remaining exposure is written down as a precondition to going public

## Future Requirements

Deferred to a later milestone. Tracked but not in this roadmap.

- **Make the repo public** — add a LICENSE (none exists today), re-check asset rights, run SEED-001's preconditions against the then-current HEAD, flip visibility with operator approval, and set fork-PR/branch-protection settings. Todo `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md`.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Making the repo public, plus a LICENSE | Operator call 2026-11-05: a later milestone (Future Requirements above) |
| A tracked CI guard against re-introducing names | It would have to list the names; calibration rules 1 and 5. PRIV-02's `local/` measurement covers it |
| `VITE_TEAM_NAME` repo variable and GitHub Actions logs | Every tracked reference is `${{ vars.VITE_TEAM_NAME }}` or a placeholder; the value is public on the live site; logs read clean 2026-11-04 (SEED-001 precondition 5) |
| gsd-core monitor todo (`2026-08-03-…`) | Standing upstream monitor, D-10 |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| PRIV-01 | Phase 134 | Complete |
| PRIV-02 | Phase 134 | Complete |
| PRIV-03 | Phase 135 | Complete |
| SEC-05 | Phase 135 | Complete |
| DOC-33 | Phase 135 | Complete |
| DOC-34 | Phase 136 | Complete |
| OPS-24 | Phase 136 | Complete |
| OPS-25 | Phase 136 | Complete |
| OPS-26 | Phase 136 | Complete |
| OPS-27 | Phase 136 | Complete |
| OPS-28 | Phase 136 | Complete |

OPS-24 is mapped to Phase 136, not 135: Phase 135 makes the backup, but the requirement (the backup
exists until the publish is verified, then is deleted) is only true after the deletion.

PRIV-01 is Complete with one accepted deviation (operator, 2026-11-07; `134-SECURITY.md` AR-134-01):
the team abbreviation still matches one `integrity` value in `frontend/package-lock.json` and 12 of
the 14 tracked binary files. These are coincidental byte matches that cannot be edited without
corrupting the files. Phase 135's history rewrite must not apply that needle to binary blobs or to
lockfile `integrity` lines.

**Coverage:**
- v1 requirements: 11 total
- Mapped to phases: 11
- Unmapped: 0

---
*Requirements defined: 2026-11-05*
*Last updated: 2026-11-05 after roadmap creation (traceability mapped, Phases 134–136)*
