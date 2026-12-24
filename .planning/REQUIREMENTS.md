# Requirements: Futbold

**Defined:** 2026-12-17
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v7.0 Requirements

Milestone v7.0 Go Public: make the repository public safely, and make it presentable to a stranger.
Source of record: `.planning/todos/completed/2026-11-05-make-repo-public-with-license.md` (steps 3–5;
steps 1, 2 and 6 shipped in Phases 139 and 144). Unblocked 2026-12-17, when GitHub Support confirmed
the purge (garbage collection done).

### Publish

- [x] **PUB-01**: A full sweep of every rewritten commit id in `local/136-commit-map` (old id differs from new) reads 0 fetchable on GitHub, using `local/150-sweep.py`, which copies `local/136-probe.py`'s request, controls and 200 / 404-422 / error classification verbatim (`local/136-probe.py` can no longer start), recorded by counts only. Any 200 blocks the flip and the operator goes back to Support; a served commit's content is not judged.
- [x] **PUB-02**: SEED-001's preconditions are re-run against the then-current HEAD and recorded (seed precondition 7), starting from the v6.2 scrub record.
- [x] **PUB-03**: The tracked `.planning/`, `CLAUDE.md` and `mockup/` are scanned for content that should not be public beyond the v6.2 scrub list; every hit has an operator disposition (keep, fix or untrack), applied before the flip.
- [x] **PUB-04**: The repository's visibility is public, flipped with explicit operator approval at that step, and a logged-out request to the repo URL returns 200.

### Repo Settings

- [x] **OPS-32**: Workflows from fork pull requests require approval for all outside contributors, and no secret or variable reaches a fork-triggered run; both workflows stay `workflow_dispatch` only.
- [x] **OPS-33**: A ruleset on `main` blocks force-push and deletion, while the owner's direct pushes to `main` and milestone-close tag pushes still work.
- [x] **OPS-34**: Issues are enabled, discussions are disabled, and GitHub private vulnerability reporting is enabled.
- [x] **OPS-35**: The GitHub repository description and topics are set; the homepage stays blank, because the Cloud Run hostnames are among the values v6.2 scrubbed.

### Security & Docs

- [x] **SEC-06**: A root `SECURITY.md` directs reporters to GitHub private vulnerability reporting, publishes no email address, and names `main` as the supported version.
- [x] **DOC-37**: The README reads right for an outsider: what the app is (a single-team app run by one manager), and a try-it path on synthetic data (`scripts/seed-demo.sh`), with no reference to the real team.
- [x] **DOC-38**: CLAUDE.md and the live docs no longer describe the GitHub Support purge as pending, and the make-public todo moves to `todos/completed/`.

### Test Gate

- [x] **TEST-31**: CI's `test-backend` job in both workflows fails when `backend/.mvn/maven.config` carries a test-skipping flag, with one regression test proving it; CLAUDE.md's cannot-cover item 4 is retired and named residual IN-03 closes. Outside contributors are the new reason this passes calibration rule 1.

## Future Requirements

None deferred from this milestone.

## Out of Scope

| Feature | Reason |
|---------|--------|
| CONTRIBUTING.md, issue and PR templates | Operator call 2026-12-17: not taking structured outside contributions |
| GitHub homepage link | The Cloud Run hostnames were scrubbed in v6.2; publishing one would undo that |
| Judging a served old commit by its content | Operator call 2026-12-17: any 200 in the sweep blocks the flip outright |
| Postgres 16 → 18 upgrade | No revisit trigger has fired; todo stays pending |
| gsd-core `milestone_name` monitor | Standing monitor, not milestone work; todo stays pending |
| Discussions | Operator call 2026-12-17: issues only |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| PUB-01 | Phase 150 | Complete |
| PUB-02 | Phase 150 | Complete |
| PUB-03 | Phase 150 | Complete |
| PUB-04 | Phase 153 | Complete |
| OPS-32 | Phase 153 | Complete |
| OPS-33 | Phase 153 | Complete |
| OPS-34 | Phase 153 | Complete |
| OPS-35 | Phase 153 | Complete |
| SEC-06 | Phase 152 | Complete |
| DOC-37 | Phase 152 | Complete |
| DOC-38 | Phase 153 | Complete |
| TEST-31 | Phase 151 | Complete |

**Coverage:**
- v7.0 requirements: 12 total
- Mapped to phases: 12
- Unmapped: 0 ✓

---
*Requirements defined: 2026-12-17*
*Last updated: 2026-12-17 after roadmap creation*
