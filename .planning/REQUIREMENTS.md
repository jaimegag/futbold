# Requirements: Futbold

**Defined:** 2026-12-25
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v7.1 Requirements

Milestone v7.1 Post-Public Safety: harden the live app and repository now that the source is public,
and close the v7.0 debt. No new features. Sources of record:
`.planning/todos/completed/2026-12-24-app-hardening-after-public-source.md`,
`.planning/todos/completed/2026-12-24-audit-first-public-deploy-log-and-short-retention.md` and
`.planning/milestones/v7.0-MILESTONE-AUDIT.md` (tech debt).

### App Security

- [x] **SEC-07**: After repeated failed logins, further attempts are refused for a short period; failures from one source do not lock the manager out from another. A regression test proves the Nth failed attempt is refused.
- [x] **SEC-08**: A successful login issues a new session id instead of keeping one the browser already had, proven by a regression test.
- [x] **SEC-09**: The live Cloud Run manager and viewer passwords are confirmed long, random and absent from the repository, or rotated. The record says pass or rotated, never a value.
- [x] **SEC-10**: Regenerating a player link stops the old link at once, and the response to an unknown token does not reveal whether a player exists.
- [x] **SEC-11**: On the live site the session cookie is `Secure`, `HttpOnly` and carries the intended `SameSite`, and CORS allows only the frontend origin.

### Repository & Deploy

- [x] **OPS-36**: GitHub Actions log and artifact retention is 7 days, set and read back before the first workflow dispatch after the public flip.
- [x] **OPS-37**: GitHub secret scanning and push protection are enabled and read back, and every alert is triaged.
- [x] **OPS-38**: The first `Cloud Run CI/CD` run after the flip, dispatched with operator approval, has its log audited by counts only with 0 scrubbed values, and `test-backend` is green on a commit containing `bab25d2a`.

### Test Gate

- [x] **TEST-32**: `scripts/ci-check-maven-config.sh` also fails on `--define=test=…`, a split `-D test=…` (and the `it.test` forms), `--fail-never` / `-fn`, and `-Dmaven.test.failure.ignore`, while a harmless token such as `-Dfoo.latest=1` passes. R-151-01 and R-151-02 close; any later spelling is accepted, not carried.

### Docs

- [x] **DOC-39**: The comments in `backend/Dockerfile` describe the current sqlite-libs state: 3.54.1-r1 is published and no `.trivyignore.yaml` entry covers CVE-2026-119586.
- [x] **DOC-40**: The Maven Central download in every backend image build is recorded as a permanently accepted decision with its reason: the same build fetches every dependency from Central, so removing it would not let a deploy survive an outage.

## Future Requirements

- Spring Boot 3.5 → 4.x: the operator runs it after this milestone, elsewhere, with a commercial tool, and brings the result back. Todo stays pending.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Spring Boot 4 upgrade | Operator call 2026-12-25: done after this milestone, outside this setup |
| Building images without Maven Central | Needs a dependency cache or mirror; out of proportion for this app (DOC-40) |
| Further skip-flag spellings | TEST-32 is the one approved round (CLAUDE.md rule 2(a)) |
| Postgres 16 → 18 upgrade | No revisit trigger has fired; todo stays pending |
| gsd-core `milestone_name` monitor | Standing monitor, not milestone work; todo stays pending |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| SEC-07 | Phase 154 | Complete |
| SEC-08 | Phase 154 | Complete |
| SEC-09 | Phase 156 | Complete |
| SEC-10 | Phase 156 | Complete |
| SEC-11 | Phase 156 | Complete |
| OPS-36 | Phase 156 | Complete |
| OPS-37 | Phase 156 | Complete |
| OPS-38 | Phase 156 | Complete |
| TEST-32 | Phase 155 | Complete |
| DOC-39 | Phase 155 | Complete |
| DOC-40 | Phase 155 | Complete |

**Coverage:**
- v7.1 requirements: 11 total
- Mapped to phases: 11
- Unmapped: 0 ✓

---
*Requirements defined: 2026-12-25*
*Last updated: 2026-12-25 after roadmap creation*
