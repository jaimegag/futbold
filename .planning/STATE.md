---
gsd_state_version: "1.0"
milestone: v7.0
milestone_name: Go Public
current_phase: 150
current_phase_name: Pre-Flip Sweep & Exposure Review
status: verifying
stopped_at: Completed 150-05-PLAN.md
last_updated: "2026-12-20T14:45:48.283Z"
last_activity: 2026-12-20
last_activity_desc: Plan 150-05 complete (SEED-001 precondition 7 recorded)
state_head: a25314b4ffb6a02a36c17e36d253d2064253f29a
progress:
  total_phases: 4
  completed_phases: 0
  total_plans: 5
  completed_plans: 5
  percent: 100
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-12-17 at v7.0 start)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 150 — Pre-Flip Sweep & Exposure Review

---

## Current Position

Phase: 150 (Pre-Flip Sweep & Exposure Review) — EXECUTING
Plan: 5 of 5
Status: Phase complete — ready for verification
Last activity: 2026-12-20 — Plan 150-04 complete


## Accumulated Context

### Open Items

Pending todos (all three acknowledged at a milestone close, so `audit-open` suppresses them while unchanged):

- `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md`: unblocked 2026-12-17 (GitHub Support confirmed the purge: garbage collection done); steps 3–5 are v7.0 scope.
- `.planning/todos/pending/2026-11-20-revisit-postgres-18-upgrade.md`: Phase 140's OPS-29 no-go revisit trigger.
- `.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: standing gsd-core monitor (`milestone_name` defect), re-probed at every upgrade.

Standing facts (test posture, deploy gates, migrations, next Flyway version) live in CLAUDE.md, not here.
Older carried-forward notes and milestone history: `.planning/STATE-ARCHIVE.md`.

## Session Continuity

Last session: 2026-12-20T14:45:48.255Z
Stopped at: Completed 150-05-PLAN.md
Resume file: None

## Operator Next Steps

- `/gsd-discuss-phase 150`: Phase 150 (Pre-Flip Sweep & Exposure Review) has no CONTEXT.md, and its UI hint is no, so there is no UI-SPEC. Its PUB-01 sweep goes first: any 200 stops the milestone and goes back to GitHub Support. Phase 153 carries the visibility flip and needs the operator's explicit approval at that step.
- v7.0 Go Public: make-public steps 3–5, public polish and IN-03 are in scope (Phases 150–153).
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

## Decisions

- [Phase 147]: UploadProperties.dir defaults to uploads/photos via @DefaultValue; WebConfig enables UploadProperties itself for @WebMvcTest slices
- [Phase 147]: Prod app.r2 block deleted in the same commit as the app.r2 binding (research pitfall 5)
- [Phase 147]: D-01 check is a compact-constructor helper (RequiredProperty), not @Validated: the binder keeps unresolved placeholders as literal text and jakarta messages echo values
- [Phase 147]: ViewerProperties carries no check and no placeholder test (D-02): no yml can produce an unresolved viewer value
- [Phase 147]: G-147-1: per-player mutation hooks invalidate players.all, detail(id) and detailStats(id) through one module-private invalidatePlayerQueries helper; queryKeys.ts unchanged; create and delete stay on players.all only
- [Phase 147]: 147-04: queryKeys.players.detailAll prefix root invalidated by nine match/stats/import hooks beside players.all (G-147-4)
- [Phase 147]: 147-05: only the match-delete path has a behavioural test; tournament-edit, player-rename and import paths are verified by presence/count checks (rules 2(b), 5)
- [Phase 147]: 147-05: nine <reader>All prefix roots in queryKeys.ts; tournament hooks keep returning the tournaments.all promise so mutateAsync still waits for the list refetch
- [Phase 148]: PERF-01: player-view match history fixed (3 statements for any player, was 2 + M); no count assertion committed (D-12)
- [Phase 148]: D-02/D-03: prod count 0|0 on 2026-12-14 (operator-run); D-03 not triggered, 148-03 may delete the getStats lazy-init branch
- [Phase 148]: 148-03: ImportLogService owns import-log read-only transaction; getStats read-only with lazy-init branch deleted (prod count 0|0)
- [Phase 150]: 150-01: sweep 200 control is the remote main tip read at run time; category and PROBE-REMOTE split dropped (D-02); PUB-01 met, 0 of 3600 fetchable
- [Phase 150]: Categories 1, 2 and 3 fix with default methods, category 4 keep; six Trivy dumps the one named category 3 exception
- [Phase 150]: Non-contact email-shaped matches (coordinates, noreply trailer, github SSH, placeholders) classified out of scope in the scan, not exceptions
- [Phase 150]: Operator commit author email accepted as public with history; no author-email rewrite
- [Phase 150]: 150-03: the four VITE branding values are repository secrets; a Mask Cloud Run service hosts step masks every Cloud Run host before the origin gate
- [Phase 150]: 150-05: SEED-001 precondition 7 recorded at HEAD b4e75499, preconditions 1-5 pass; two empty WIF pools noted as counts (operator may delete)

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
