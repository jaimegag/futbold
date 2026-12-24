---
gsd_state_version: "1.0"
milestone: v7.0
milestone_name: Go Public
current_phase: 153
status: completed
stopped_at: Phase 153 complete (UAT 1/1 passed); all v7.0 phases complete, milestone not yet audited
last_updated: "2026-12-24T22:50:17.740Z"
last_activity: 2026-12-24
last_activity_desc: Phase 153 complete
state_head: ce60892b810e7befae796b96c07f5a88ee3f8a27
progress:
  total_phases: 4
  completed_phases: 4
  total_plans: 14
  completed_plans: 14
  percent: 100
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-12-17 at v7.0 start)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 153 — Visibility Flip & Public Settings

---

## Current Position

Phase: 153 (Visibility Flip & Public Settings) — COMPLETE (verification passed, UAT 1/1)
Plan: 4 of 4
Status: All v7.0 phases complete — next is /gsd-audit-milestone, then /gsd-complete-milestone
Last activity: 2026-12-24 — Phase 153 complete; Phases 150–153 re-verified passed; main pushed


## Accumulated Context

### Open Items

Pending todos (the first two acknowledged at a milestone close, so `audit-open` suppresses them while unchanged; the third, filed 2026-12-22 by quick task 261222-vnw, and the last two, filed 2026-12-24 during Phase 153, are not yet acknowledged):

- `.planning/todos/pending/2026-11-20-revisit-postgres-18-upgrade.md`: Phase 140's OPS-29 no-go revisit trigger.
- `.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: standing gsd-core monitor (`milestone_name` defect), re-probed at every upgrade.
- `.planning/todos/pending/2026-12-22-upgrade-spring-boot-4.md`: unscheduled; weigh a Spring Boot 3.5 to 4.x upgrade (retires the four pom BOM overrides) when scoping the next milestone.
- `.planning/todos/pending/2026-12-24-audit-first-public-deploy-log-and-short-retention.md`: post-flip follow-up, not mapped to a phase; set short Actions log retention now that the repository is public, and audit the first `Cloud Run CI/CD` dispatch log after the flip for scrubbed values before any further run.
- `.planning/todos/pending/2026-12-24-app-hardening-after-public-source.md`: post-flip follow-up, not mapped to a phase; check the live app's login and player-link protection now that the source is public (the player token is a random UUID, and no login rate limiting or lockout was found).

Closed in Phase 153 (DOC-38): `.planning/todos/completed/2026-11-05-make-repo-public-with-license.md`. GitHub Support confirmed the purge on 2026-12-17, Phase 150's sweep read 0 of 3,600 old ids fetchable on 2026-12-19, and the repository went public on 2026-12-24.

Standing facts (test posture, deploy gates, migrations, next Flyway version) live in CLAUDE.md, not here.
Older carried-forward notes and milestone history: `.planning/STATE-ARCHIVE.md`.

## Session Continuity

Last session: 2026-12-24T16:35:52.597Z
Stopped at: Phase 153 complete (UAT 1/1 passed); all v7.0 phases complete, milestone not yet audited
Resume file: None

## Operator Next Steps

- All v7.0 phases (150–153) are complete and verified passed: run `/gsd-audit-milestone`, then `/gsd-complete-milestone`.
- v7.0 Go Public: make-public steps 3–5, public polish and IN-03 are in scope (Phases 150–153).
- Two post-flip follow-ups are filed and still pending, outside Phase 153: set short Actions log retention and audit the first `Cloud Run CI/CD` dispatch log after the flip for scrubbed values (`2026-12-24-audit-first-public-deploy-log-and-short-retention.md`), and check the live app's login and player-link protection now that the source is public (`2026-12-24-app-hardening-after-public-source.md`).
- The next `Cloud Run CI/CD` dispatch runs `security-scan` on an amd64 build, which re-proves the arch-neutral sqlite-libs ignore entry (quick task 261216-vov proved it on arm64 locally). A push alone runs no workflow.


### Quick Tasks Completed

| # | Description | Date | Commit | Directory |
|---|-------------|------|--------|-----------|
| 260906-eey | F-2 (90-SECURITY.md) investigated and **dissolved** — mutation proof showed the matrix NaN risk is unreachable (`pct > 0` implies `maxPct > 0`) and the cited `not.toContain('NaN')` assertion cannot fail for style values in jsdom; the regression is already pinned by Test A. No code change; SECURITY.md F-2 amended (after Phase 90 secure-phase) | 2026-09-06 | `87c36f5` | [260906-eey-pin-matrix-nan-safety](./milestones/quick/260906-eey-SUMMARY.md) |
| 260823-d7k | Archived-phase link rot — repoint 11 dead refs after the v4.2 archive, add CI-gating `doc-links.test.sh` + milestone-close rule; de-race `assert_contains` (SIGPIPE/pipefail false FAILs) and guard it (after Phase 83, post-v4.2-close) | 2026-08-23 | `c82f91d`..`939efc3` | [260823-d7k-archived-phase-link-rot](./milestones/quick/260823-d7k-SUMMARY.md) |
| 260809-0rz | Cloud Run runbook region literals — replace 8 hardcoded `us-central1` command-block literals with `${REGION}`/`${SQL_INSTANCE_CONN}`, fix C-1 single-quoting defect (after Phase 79) | 2026-08-08 | `1d365bb` | [260809-0rz-runbook-region-literals](./milestones/quick/260809-0rz-SUMMARY.md) |
| 261002-0rt | v5.7 audit tech debt: CI frontend type-check now `npx tsc -b` in both workflows (old `tsc --noEmit` checked 0 files); README Testing/Prereq/Deploy prose WR-01..05 + IN-01..03; CLAUDE.md V13 backfill note | 2026-10-02 | 276bb6c0 | [261002-0rt-fix-v5-7-audit-tech-debt-readme-prose-wr](./milestones/quick/261002-0rt-SUMMARY.md) |
| 261004-5ta | Phase 115 review WR-01 + IN-01: rename CupBracketSection.test.ts -> cupBracketPenaltyGuard.test.ts (no same-basename .ts/.tsx pair; tsconfig.test.json files entry dropped) and type GetLinkDialog fixtures as Player (after Phase 115) | 2026-10-05 | 8d08b31c | — |
| 261023-tb3 | v6.0 re-audit items 2 and 3: new PlayerLastSeasonTieBreakIT pins the 127 last-season minutes tie-break by position code (red-checked twice), CLAUDE.md now lists ten ITs, 124-VERIFICATION `verified:` corrected to true UTC; 125 re-verified after the CLAUDE.md edit (after the v6.0 re-audit) | 2026-10-23 | `ad22cc7e`..`2441aaef` | [261023-tb3-v6-0-audit-items-2-3](./milestones/quick/261023-tb3-SUMMARY.md) |
| 261114-wwi | v6.2 audit: fix Phase 134 code-review findings (13 fixed: IN-04..07 tracked in CLAUDE.md and two frontend tests, WR-01..04 and IN-01/02/03/08/09 in the untracked local/ tools, red-checked 11/11; IN-10/IN-11 named residuals); 134-REVIEW-DISPOSITION.md | 2026-11-14 | `69d0a9fe`..`81dc9515` | [261114-wwi-fix-phase-134-code-review-findings](./milestones/quick/261114-wwi-SUMMARY.md) |
| 261120-om4 | v6.3 audit tech-debt paydown: archive path-repoint close step and stale-report standing note in CLAUDE.md; 106 repointed (11 others failed the byte-identity proof and stay historical); CsvParser 97-REVIEW IN-01/IN-02 fixed; 139 IN-02 tracked as make-public todo step 6; 139 and 140 re-fingerprinted (before the v6.3 close) | 2026-11-20 | `1acb3b4b`..`1df380f8` | [261120-om4-v6-3-audit-tech-debt-paydown](./milestones/quick/261120-om4-SUMMARY.md) |
| 261122-wwu | Trim STATE.md 927 to ~120 lines: state prune moved 177 Decisions to the new STATE-ARCHIVE.md; hand-written history, Carried Forward, old metrics rows and v4.2-v6.2 Deferred Items moved there verbatim; prune-dropped percent restored; auto_prune_state on; CLAUDE.md classification row (between milestones, after the v6.3 close) | 2026-11-22 | `3cb37764` | [261122-wwu-trim-state-md](./milestones/quick/261122-wwu-SUMMARY.md) |
| 261216-vov | v6.6 close step 0 scan fixes: vite 7.3.8 (CVE-2026-140097); sqlite-libs CVE-2026-119586 triaged not-affected (r1 not on Alpine v3.24 yet, no sqlite3 CLI in the image); posture scan PASSED (during the v6.6 close) | 2026-12-16 | `73dbc138`..`43c698bb` | [261216-vov-close-scan-findings](./milestones/quick/261216-vov-SUMMARY.md) |
| 261222-vnw | Security-scan FOUND on run 51080861084 fixed: tomcat 10.1.63 (CVE-2026-118028), parse5 8.1.1 (CVE-2026-133245), spring-web CVE-2026-47889 triaged not-affected, scan image builds --no-cache; Spring Boot 4 upgrade todo filed (after the Phase 151 close) | 2026-12-23 | `7c93ee07`..`8151c2a2` | [261222-vnw-fix-security-scan-found-bump-tomcat-over](./milestones/quick/261222-vnw-SUMMARY.md) |

## Performance Metrics

| Plan | Duration | Tasks | Files |
|------|----------|-------|-------|
| Phase 138 P01 | 2 min | 2 tasks | 4 files |
| Phase 138 P03 | interactive+headless (untimed) | 2 tasks | 3 files |
| Phase 139 P01 | 5min | 2 tasks | 6 files |
| Phase 139 P02 | n/a (continuation) | 2 tasks | 2 files |
| Phase 141 P01 | 6 min | 3 tasks | 2 files |
| Phase 141 P02 | interactive | 2 tasks | 1 files |
| Phase 142 P01 | 4 min | 2 tasks | 5 files |
| Phase 142 P02 | 4 min | 3 tasks | 7 files |
| Phase 142 P03 | interactive checkpoint | 2 tasks | 1 files |
| Phase 143 P02 | 6 min | 2 tasks | 3 files |
| Phase 143 P01 | interactive checkpoint + 2 sessions | 3 tasks | 6 files |
| Phase 144 P01 | 6min | 2 tasks | 4 files |
| Phase 144 P02 | 10min | 2 tasks | 2 files |
| Phase 145 P01 | 45 min | 3 tasks | 7 files |
| Phase 145 P02 | 35 min | 3 tasks | 9 files |
| Phase 147 P01 | 5 min | 2 tasks | 9 files |
| Phase 147 P02 | 4 min | 2 tasks | 6 files |
| Phase 147 P03 | 2 min | 2 tasks | 2 files |
| Phase 147 P04 | 8min | 2 tasks | 6 files |
| Phase 147 P05 | 55 min | 3 tasks | 9 files |
| Phase 148 P01 | 20min | 2 tasks | 2 files |
| Phase 148 P02 | n/a | 3 tasks | 1 files |
| Phase 148 P03 | 20min | 2 tasks | 4 files |
| Phase 150 P01 | 30 min | 2 tasks | 4 files |
| Phase 150 P02 | 70min | 3 tasks | 255 files |
| Phase 150 P03 | 35min | 3 tasks | 8 files |
| Phase 150 P05 | 40min | 2 tasks | 2 files |
| Phase 151 P01 | 4min | 3 tasks | 9 files |
| Phase 152 P01 | 14 min | 2 tasks | 3 files |
| Phase 152 P02 | 1 min | 2 tasks | 1 files |
| Phase 152 P03 | 11 min | 3 tasks | 1 files |
| Phase 153 P02 | 3 sessions | 3 tasks | 1 files |
| Phase 153 P03 | 2 min | 3 tasks | 0 files |
| Phase 153 P04 | 8 min plus interactive Task 3 | 3 tasks | 8 files |

## Decisions

- [Phase 151]: Phase 151: new test-backend check step omits shell: bash because failsafe-binding's wf-drop-shell-bash mutation deletes the first literal shell: bash line in the file
- [Phase 152]: SECURITY.md reporting link is an absolute advisories URL plus the click path in words; Scope links README.md#try-it, a heading Plan 152-03 must add
- [Phase 152]: README opening is self-hosted/single-team/manager-run with SubTime optional; First Login viewer sentence rewritten to match application-local.yml; docker-compose.yml viewer comment then fixed by review WR-03 (02f1869a) and accepted at UAT
- [Phase 152]: Try It seeds Compose Postgres via the unchanged seed script run inside the container (option-a); host psql creates/drops futbold_demo
- [Phase 153]: D-02 approved by the operator on 2026-12-24 for 4 runs; all pre-flip workflow runs deleted, recount 0; D-01 reads 0 in 42 of 42 SCOPE rows at the recorded HEAD
- [Phase 153]: D-03: operator answered yes on 2026-12-24; repository made public once at FLIP-HEAD 90234628 (D-01 0 in 42 of 42, 0 runs); executor flip call denied by auto-mode classifier, operator ran the command; PUB-04 read back public by owner API, logged-out HTML 200 and logged-out API
- [Phase 153]: D-12: force-push and deletion block on main evidenced by ruleset read-back only (no scratch-branch test); D-13 Actions stays allowed_actions all; D-15 allow_forking stays true; D-18 SECURITY.md route matches public Security tab, unchanged
- [Phase 153]: 153-04: the todo move and repoints landed in one commit, Phases 150 and 151 were re-verified (not re-fingerprinted) and read passed, and the ordinary push of main was accepted with the ruleset active (OPS-33).
- [Phase 153]: 153-04: a wrong Phase 150 sweep date (2026-12-20, actually 2026-12-19) found by re-verification was fixed in-phase as cheap prose under rule 2(b).

## Deferred Items — Acknowledged at Milestone Close

Items acknowledged and deferred at milestone close, most recent first. This records items
deferred *out of* a milestone; items pulled *into* one live in that milestone's archived
REQUIREMENTS.md under `.planning/milestones/`.

Acknowledgement suppresses an item from `audit-open` only while its observed state is unchanged;
edit the artifact and it resurfaces at the next scan and must be acknowledged again.

**v6.3 close (2026-11-21):** **1 item newly acknowledged**, the Postgres 18 revisit-trigger todo
that Phase 140's OPS-29 no-go filed (`resolves_phase: null`). It is a standing trigger, not a v6.3
deliverable, and stays in `todos/pending/`. 2 previously acknowledged items are still suppressed
and carried forward. The `override_closeout` verdict comes **only** from this one acknowledgement.
Verification freshness was clean: all four phases (137–140) read `passed` in `init.manager`.

| Category | Item | Status | Deferred At | Milestone |
|----------|------|--------|-------------|-----------|
| todos | 2026-11-20-revisit-postgres-18-upgrade.md | (presence-only); OPS-29 no-go revisit trigger | 2026-11-21 | v6.3 |

Earlier closes (v4.2 to v6.2), whose item names MILESTONES.md cites as "STATE.md Deferred Items",
were moved verbatim to `.planning/STATE-ARCHIVE.md` on 2026-11-22 (quick task 261122-wwu).

### Roadmap Evolution

### Blockers

None.
