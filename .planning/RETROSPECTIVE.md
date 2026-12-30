# Retrospective: Futbold

Living retrospective — one section per milestone, cross-milestone trends at bottom.

---

## Milestone: v7.1 — Post-Public Safety

**Shipped:** 2026-12-29
**Phases:** 3 (154–156) | **Plans:** 8

### What Was Built
- After 5 failed logins an address is refused for 15 minutes with a message that says so, while other
  addresses still log in; a login that arrives with a session gets a new session id (SEC-07, SEC-08)
- The `backend/.mvn/` check reds on the split, `--define` and failure-hiding flags; both Dockerfiles'
  CVE comments are current; the Maven Central download is accepted for good (TEST-32, DOC-39, DOC-40)
- 7-day log retention, secret scanning and push protection; the first public deploy, live from
  `f5abb712`, with both run logs audited by counts (OPS-36..38)
- Both live passwords rotated; player links, session cookie, CORS and the login lock confirmed on the
  live site (SEC-09..11)

### What Worked
- **Code first, one deploy last.** 154 and 155 were verified locally, and 156 took both live, so one push
  carried everything and the new password versions with it.
- **Settings before the first dispatch.** Retention, scanning and the audit helper were in place before
  the first public run existed.
- **An audit helper that proves itself.** It must count one planted copy of every private value, or it
  answers COULD NOT RUN, so a 0 means something.
- **A bounded extra round.** TEST-32 was approved as one round with later spellings accepted up front, and
  it stopped there.
- **Closing audit items the same day.** W1 to W3 were fixed before the close, so nothing is carried.

### What Was Inefficient
- **The first deploy run failed on infrastructure** (`security-scan` COULD NOT RUN), so the deploy needed a
  second approved run on the same commit.
- **Phase 156 was re-verified during the audit**, because the W2 runbook fix edited one of its covered files.
- **A table in `deferred-items.md` reopened fixed work.** The status line above it said "fixed", but the
  pre-close audit reads table rows on their own, so three resolved rows showed as open at the close.
- **`frontend/Dockerfile` had the same stale comments as the backend one**, but the requirement named only
  the backend, so it took a third plan (155-03).

### Patterns Established
- A public-log audit reports counts only and proves itself on planted values before its 0 is trusted.
- Rotate a secret before the deploy that reads it, and type it at a hidden prompt.
- In `deferred-items.md`, a fixed table row carries a cell that reads exactly `resolved`.

### Key Lessons
- What depends on the platform in front of the app (the client address, the cookie, CORS) has to be checked
  live; a local test cannot show it.
- When a requirement names one file, check its sibling for the same defect while scoping.
- Read setup docs against the deploy script: "optional" in the runbook was "required" in the workflow.

### Cost Observations
- Sessions: not recorded
- Notable: 64 commits over 5 days; 18 files outside `.planning/` changed (+613/−103).

---

## Milestone: v7.0 — Go Public

**Shipped:** 2026-12-25
**Phases:** 4 (150–153) | **Plans:** 14

### What Was Built
- A full sweep of the 3,600 rewritten pre-v6.2 commit ids reads 0 fetchable on GitHub, and the tracked
  planning tree, CLAUDE.md and `mockup/` were scanned and fixed by operator disposition (PUB-01, PUB-03)
- Branding moved from repository variables to secrets, CI masks the Cloud Run hosts, and SEED-001
  precondition 7 is recorded (PUB-02)
- A fail-closed `scripts/ci-check-maven-config.sh` step in `test-backend` of both workflows closes
  IN-03 (TEST-31)
- A root `SECURITY.md` and a README that opens for an outsider, with a `## Try It` path on synthetic
  data run verbatim in a throwaway clone (SEC-06, DOC-37)
- The repository went public on 2026-12-24 at an operator-approved step, and the public-only settings
  are set and read back: fork-PR approval, a `main` ruleset with no bypass, private vulnerability
  reporting, issues on, discussions off, description and topics (PUB-04, OPS-32..35, DOC-38)

### What Worked
- **Counts, not values.** Every exposure record (sweep, scan, log check, scrub measurement) carries
  counts and labels only, with values in untracked `local/`. The evidence could itself go public with
  the repository, and did.
- **Ordering the irreversible step last.** Everything that had to hold before the flip landed in
  150–152; 153 deleted every pre-flip run, showed one checklist, and only then flipped.
- **Read-back as proof.** Each public setting was set, then read back from the live API, and the
  integration check re-read them at the audit rather than trusting the SUMMARYs.
- **The audit's coverage flag paid for itself.** Writing Phase 150's missing VALIDATION.md re-ran its
  disposition check and caught a scratch path written by a later quick task.

### What Was Inefficient
- **Phase 150 shipped without VALIDATION.md or SECURITY.md**, so the audit had to run twice. Evidence
  phases run with local tools still need both records, written at the time.
- **Phase 150 was re-verified eight times**, mostly because its `covered_files` include CLAUDE.md and
  setup docs that later phases kept editing.
- **The close scan took three runs**: a transient Docker 500, then FOUND on two Spring CVEs published
  that day, then PASSED after triage (quick task 261224-jo5).

### Patterns Established
- Exposure evidence is counts and labels only; any value, id or hit row stays in gitignored `local/`.
- An irreversible platform change runs once, by the operator, at a one-screen checklist built from
  fresh evidence.
- A Spring Framework 6.2 finding whose only OSS fix is Framework 7 / Boot 4 is triaged not-affected
  with code evidence (which binding or endpoint shape the path needs, and that none exists), pinned
  to the exact versioned purl.

### Key Lessons
- Write VALIDATION.md and SECURITY.md during the phase, even for an evidence-only phase; reconstructing
  them at the audit works, but it costs a second audit.
- A newly public repository makes old "owner-only" accident classes real again (IN-03): re-screen
  rule 1 decisions when the audience changes.
- Re-run the scan's whole posture after any `.trivyignore.yaml` edit, so the recorded line matches
  the file that ships.

### Cost Observations
- Sessions: not recorded
- Notable: 131 commits over 8 days; 23 files outside `.planning/` changed (+576/−107).

---

## Milestone: v6.6 — Backend Hygiene

**Shipped:** 2026-12-16
**Phases:** 4 (146–149) | **Plans:** 12

### What Was Built
- A committed script-only Maven wrapper pins Maven 3.9.16 by URL and sha256 for local runs, both
  deploy workflows and the backend image (now `eclipse-temurin:21-jdk-alpine` + `./mvnw`); docs,
  scripts and CLAUDE.md say `./mvnw` (BLD-01..03, DOC-36)
- R2, manager/viewer credentials with the allowed origin, and the upload dir bind through
  `@ConfigurationProperties` records; a missing required value fails startup by key name, no
  `@Value` is left, and every yml key is read by code (CONF-04..07)
- Stale-cache invalidation wired from every writer through nine documented query-key prefix roots,
  after UAT found the player page stale for up to 60s after a save (147-03..05)
- `getStats` and the import-log list run in read-only service transactions; the player-view match
  history went from 2 + M statements to 3 (BE-01, BE-02, PERF-01)
- The "+N more" toggle has a 24px tap box, layout unchanged; closes R-143-01 (A11Y-02)

### What Worked
- **Measure first, then decide.** A read-only prod count (`0|0`) settled the lazy-init branch, and
  Hibernate statistics settled the N+1 (9 → 3 statements for a 7-match player). Neither change was
  argued from code reading alone, and neither left a permanent count assertion behind.
- **Closing a class, not an instance.** One stale player page in 147 UAT became a write-to-reader
  matrix of every mutation in `frontend/src`, which found nine more gaps of the same kind (S-01..S-09)
  and closed them in the same round.
- **Wrapper first.** Phase 146 landed before 147 and 148, so both verified on `./mvnw` and no doc
  had to be swept twice.
- **The close scan earned its place.** It caught a CRITICAL vite CVE published days after the last
  deploy, fixed in a quick task before the tag.

### What Was Inefficient
- **Phase 146 was verified four times.** Its `covered_files` include CLAUDE.md, the lockfile and the
  Dockerfile, which later work and the close itself kept editing (147 docs, a CLAUDE.md rule added at
  `63f08d10`, the scan fix). Each was a real content change, so each needed a re-verify, not a
  re-fingerprint. A phase that covers project-wide files pays this at every later edit.
- **A checkpoint hand-off dropped SUMMARY fields.** 149-01's executor wrote the SUMMARY at the
  browser checkpoint, and the interactive session that finished Task 2 never added
  `requirements-completed`, `key-files` and `key-decisions`. The audit caught it; CLAUDE.md now says
  who adds them.
- **147 needed three gap plans** (147-03..05) after UAT, more than the phase's two core plans.
- **The close-time scan ran FOUND first**, so step 0 needed its own quick task (261216-vov) mid-close.

### Patterns Established
- Config binds through one immutable record per concern, next to its consumer, with a fail-loud
  check that names the key and never prints the value.
- Stale-cache fixes go through documented query-key prefix roots that every writer invalidates;
  a new reader family gets a root, and a new writer invalidates the roots it touches.
- Performance changes start from a recorded measurement, and the numbers live in the SUMMARY, not in
  a test.
- A HIGH Alpine finding whose fix is not yet published is triaged not-affected with a
  version-pinned, arch-neutral purl, so the entry lapses by itself when the fix ships and matches
  both the arm64 local build and the amd64 CI build.

### Key Lessons
- A verification report that covers project-wide files (CLAUDE.md, lockfiles, Dockerfiles) will go
  stale whenever anything later touches them. Cover the phase's own files where the evidence allows.
- Whoever finishes a checkpointed plan owns its completion fields, not just its `status`.
- Run the close scan early in the close, not last: a FOUND result opens a quick task, which edits
  covered files and can re-stale a phase.

### Cost Observations
- Sessions: not recorded
- Notable: 160 commits over 8 days; 54 files outside `.planning/` changed (+1,700/−215).

---

## Milestone: v6.5 — Residuals & Publish Prep

**Shipped:** 2026-11-29
**Phases:** 3 (143–145) | **Plans:** 7

### What Was Built
- The `/stats` sort now lives in `StatsPage`, so clearing every tournament or season and reselecting
  keeps it; a column the new tab lacks still resets to Goals descending (STAT-28)
- The "+N more" / "Show less" toggle is named by its visible text alone, with the card and rank
  context as its accessible description, on `/stats` and `/tournaments/:id` (STAT-29, G-143-2)
- The five token tournament reads answer only for tournaments the token's player has a squad row in,
  and give the unknown-id 404 otherwise; closes AR-142-01 (VIEW-21)
- `backend/pom.xml` declares its own `<url>`, `<scm>` and one `<developer>` (LIC-4)
- The three importers refuse a too-new, header-less or pre-V18 dump before any database contact; CI
  and the migration test preflight fail on a client that is not major 16; one value in
  `scripts/lib/pg-major.sh` feeds all of it (OPS-30, OPS-31, DOC-35, TEST-29, TEST-30)

### What Worked
- **Residuals as scope.** Every phase started from a named residual with its source record, so
  discuss-phase only had to settle how, not what.
- **Independent phases.** No phase depended on another, so each closed against its own gate (the
  frontend suite, `mvn -B verify`, the script suites) without waiting.
- **A real assistive-tool check in UAT.** macOS Voice Control failed on 143-02's "starts with the
  visible text" name, which every jsdom test had accepted. 143-03 fixed it the same day.
- **Red-checks on every new assertion.** 145-01 neutralized each refusal and recorded which
  assertions actually go red. Exit status alone did not prove a refusal, and the notes say so.
- **A first-pass audit and a verified closeout**, with one named residual (R-143-01) carried with a
  written reason.

### What Was Inefficient
- **STAT-29 took two plans.** The 143-02 name followed WCAG 2.5.3's "starts with" wording, but Voice
  Control needs the name to equal the visible text. A gap-closure plan (143-03) reworked it.
- **The 143-01 browser checkpoint hit two environment snags:** `seed-demo.sh`'s `createdb` was
  refused by role permissions, and the manager login had to be done by hand.
- **A test-suite defect under `set -e`** (145-01, `cb742ed6`): a no-match ordering check aborted
  the suite instead of reporting a labelled FAIL. It was caught by its own red-check run.

### Patterns Established
- State that must outlive a conditionally rendered child is owned by the always-mounted parent and
  passed down as controlled props.
- An accessible name equals the visible text; extra context goes in `aria-describedby` through a
  `useId()`-derived hidden span.
- A shared operational constant (here, the Postgres major) is written once in a sourced library and
  read by every check, so a future upgrade is a one-line change.
- A destructive script's input checks read only the file and run before any connection or prompt.

### Key Lessons
- For voice control, test with the real assistive tool. "Label in name" in the spec is weaker than
  what Voice Control needs.
- In a red-check, record which assertions actually go red, not just that the suite went red. A
  non-zero exit can come from the very failure you are trying to prevent.

### Cost Observations
- Sessions: not recorded
- Notable: 82 commits over 5 days; 27 files outside `.planning/` changed (+1,154/−203).

---

## Milestone: v6.4 — Mobile Stats Sort & Tournament Top Performers

**Shipped:** 2026-11-24
**Phases:** 2 (141–142) | **Plans:** 5

### What Was Built
- Below `md` on `/stats`, a "Sort by" select and a direction button drive the same TanStack
  `SortingState` as the desktop headers, so the sort is never empty and survives crossing `md`;
  measured at 390 and 360px on synthetic data (STAT-25..27)
- `/tournaments/:id` ends with Top Scorers and Top Assisters scoped to that tournament, ranked by the
  `/stats` rules, with an empty-state line and deactivated scorers still ranked (TOUR-07..09)
- A token endpoint, `GET /api/player/{token}/tournaments/{id}/top-performers`, returns only id,
  name, goals and assists, so token holders see the same cards through one narrow row type
  (VIEW-19, VIEW-20)

### What Worked
- **Reuse over new paths.** The manager side reads `/api/stats` scoped by `tournamentIds`; the token
  endpoint wraps the same aggregate query. TOUR-09 needed no query change, only a pinning test.
- **One shared state, not two synced ones.** Lifting the existing `SortingState` to serve both the
  select and the headers made "the order survives crossing `md`" true by construction.
- **Discuss-phase settled placement before planning.** D-142-01 moved the section to the end of the
  page in both formats, so no existing section had to move.
- **A first-pass audit with no tech debt**, and a verified closeout with nothing newly acknowledged.

### What Was Inefficient
- **Phase 141's review warning (WR-01) needed two passes.** The `keepPreviousData` fix exposed two
  side effects (undimmed placeholder rows, a breakdown that vanished while loading), fixed in
  c0c489e6, plus a missing test closed by f6c3571f.
- **Phase 142's verification asked for an override decision.** Three Plan 02 must-have clauses had
  been superseded by later review fixes, and UAT had to accept that explicitly.

### Patterns Established
- A token-scoped view of manager data is the manager query plus a field projection, never a
  second ranking or aggregation path.
- An opt-in `variant` prop lets a shared card change its framing on a new page while the original
  page stays byte-identical.

### Key Lessons
- When a review fix changes behaviour a plan's must-haves describe, update or annotate the plan's
  clauses in the same fix, so verification doesn't have to raise them as an override.
- Check a "keep previous data" fix for what else still renders during the refetch: it changes what
  the user sees while loading, not only the final state.

### Cost Observations
- Sessions: not recorded
- Notable: 70 commits over 2 days; 22 backend/frontend source files changed (+1,373/−128).

---

## Milestone: v6.3 — Top 5 Performers, Import Fit & Housekeeping

**Shipped:** 2026-11-21
**Phases:** 4 (137–140) | **Plans:** 9

### What Was Built
- Top Scorers and Top Assisters on `/stats` list five places with tie-sharing kept, by widening
  `RANK_ORDINALS`; measured in Chrome at 1280, 390 and 360px on synthetic data (STAT-22..24)
- The CSV import dialog fits a phone: a card per CSV row below `md`, one scroll area capped to the
  viewport, and an `/import` history table that scrolls in its own box (IMPT-22, IMPT-23)
- MIT declared in `LICENSE`, `package.json`, `pom.xml` and the README, with an operator-confirmed
  asset-rights record and the unused `react.svg` removed (LIC-01..03)
- Five stale archived verification reports re-verified against today's code, and a six-place
  Postgres 16 → 18 assessment ending in NO-GO with a dated revisit trigger (VER-01, OPS-29)

### What Worked
- **Real-browser measurement for every layout claim.** Phase 138's check found three defects that
  no jsdom test could see, and they were fixed in the phase under rule 2(b).
- **A first-pass audit.** The audit returned `passed` on its first run (10/10, 4/4, 5/5, 3/3); its
  info-level tech debt was paid down by one quick task (261120-om4) before the close.
- **Assess-only scope for the Postgres move.** Writing it as one coordinated six-place change made
  a NO-GO cheap and gave it a concrete, dated revisit trigger instead of an open-ended todo.

### What Was Inefficient
- **Phase 138 needed a gap-closure plan (138-03).** UAT found the `/import` history table still
  clipped at 360px, a surface next to the dialog that the original scope did not name.
- **The close-time security scan went red** on a new libxml2 CVE (CVE-2026-86144) in the frontend
  nginx image. It was fixed at the close with the same `apk upgrade` line the libxslt fix uses.
- **Archiving left Phase 140's report stale.** It covers the revisit todo, and acknowledging that
  todo at the close writes a marker into its frontmatter, so the byte-identity proof fails and the
  report stays `stale` as archived history.

### Patterns Established
- The archive path-repoint is a close-procedure step (CLAUDE.md step 3): prove byte identity
  against the digest's own commit, then re-fingerprint; anything else stays archived history.
- A NO-GO assessment ends with a pending todo naming its triggers and a dated backstop.

### Key Lessons
- Don't list a todo you expect to acknowledge at the close in a report's `covered_files`: the
  acknowledge marker changes its bytes during that same close.
- A layout fix on one surface should name its neighbours in scope; UAT found the sibling table.

### Cost Observations
- Sessions: not recorded
- Notable: 101 commits over 6 days; 22 non-planning files changed (+857/−174), most of it the
  import dialog and its tests.

---

## Milestone: v6.2 — Minors' Data & Identity History Scrub

**Shipped:** 2026-11-15
**Phases:** 3 (134–136) | **Plans:** 17

### What Was Built
- A counts-only measurement engine and a pre-commit value gate in untracked `local/`, reporting
  hits by label across HEAD, every blob of every ref and every commit message, never a value
  (PRIV-02)
- HEAD scrubbed with ordinary green commits: 3 frontend tests, 84 planning docs and CLAUDE.md on the
  synthetic Riverbend FC set, every test count equal to the baseline (PRIV-01)
- A local `git filter-repo` rewrite from a verified mirror backup: names, team forms and 10 GCP
  values gone from every blob and message, old screenshots and CSV fixtures replaced by their HEAD
  blobs, SHA citations repointed through the commit-map, SEED-001 resolved (PRIV-03, SEC-05, DOC-33)
- One approved force-push of `main` and 43 tags, a green Cloud Run deploy from the rewritten `main`,
  every local old copy removed, and the GitHub-side exposure recorded (DOC-34, OPS-24..28)

### What Worked
- **Counts, never values.** Every gate, measurement and planning record named labels and numbers,
  so the work of removing the data never re-wrote it into a tracked file or commit message.
- **Scrub HEAD first.** Doing HEAD as ordinary commits kept the test gates meaningful (equal to the
  baseline line for line) and reduced the rewrite to making history agree with a green HEAD.
- **A restore-proven backup before an irreversible step**, and one atomic push preceded by a dry
  run. The only force-push in the repo's life went through in one attempt.

### What Was Inefficient
- **The first audit came back `tech_debt`** on missing process artifacts (134 code review never run,
  135/136 SECURITY.md absent, 135 VALIDATION draft, two stale reports). All were closed the same
  day, but they were skipped in-phase, not found late.
- **Two CI defects surfaced only on the rewritten `main`'s first dispatch** (a PostgreSQL 16 client
  in `test-scripts`, libxslt in the frontend image), costing a red run and a fix plan (136-06).
- **The `milestone.complete` task count read 2 for 17 plans**: the SUMMARYs mostly lack the task
  fields it reads, so the figure is left out here rather than guessed.

### Patterns Established
- Sensitive-data work runs on labels: the real values live only in `local/`, and tracked files
  carry labels, counts and paths.
- An irreversible history operation gets a restore-proven backup, a dry run, explicit operator
  approval at that step, and a counts-only re-measurement afterwards.
- What a host still serves after a force-push is measured and written down as a precondition,
  never assumed gone.

### Key Lessons
- A force-push removes refs, not the host's copies: GitHub kept serving 105 of 107 sampled old
  commits by SHA, so "private until the purge is confirmed" is the real boundary.
- Run code review, secure-phase and validate-phase inside each phase; leaving them to the audit
  turned three checks into a second pass over a finished milestone.

### Cost Observations
- Sessions: not recorded
- Notable: 103 commits over 12 days; only 15 non-planning files changed (+141/−57), while
  `.planning/` absorbed the replacement-only scrub of 84 files plus the phase records.

---

## Milestone: v6.1 — Security Posture & Dependency Upgrades

**Shipped:** 2026-11-01
**Phases:** 5 (129–133) | **Plans:** 20 | **Tasks:** 27

### What Was Built
- A trivy baseline of backend deps, the frontend lockfile and both runtime images, every finding
  triaged under one DB snapshot; SEED-001's identity exposure inventoried with a written NO-GO on a
  history scrub; CLAUDE.md rule 2 split so found defects are fixed by default (SEC-01, SEC-04, DOC-32)
- Backend on Spring Boot 3.5.16 with explicit bumps and BOM overrides, findings 125 → 2
  (both not-affected), live on Cloud Run (DEP-01, DEP-02)
- Frontend deps at the latest within-major release, lockfile 158 → 2 (dev-only), image 1 → 0,
  README leading with Node.js 24, live on Cloud Run (DEP-03, DOC-31)
- `scripts/security-scan.sh` as a `security-scan` job that `deploy` needs in both workflows, and a
  step 0 posture scan opening the close procedure (SEC-02, SEC-03)
- All 8 carried-forward residuals closed with re-checked reasons (DEBT-01)

### What Worked
- **Measure, fix, then gate.** Ordering the phases baseline → upgrades → gate meant the gate's
  first real run on Cloud Run CI passed on all four targets, instead of blocking a deploy.
- **The rule 2 split landed first.** Every later review finding was fixed in its own phase, and
  the carried-forward list went from 8 to 0. The first audit's `tech_debt` items were all closed the
  same day with no gap-closure phase, unlike v6.0's Phase 128.
- **Within-major upgrades.** Staying on Spring Boot 3.5.x and the current npm majors cleared every
  fixable finding without a migration project; the two leftover CRITICALs only affect Spring 7.
- **Before/after browser baselines.** Phase 131 captured six surfaces at desktop and 390px before
  touching a dependency, so "no visual regression" was a diff, not an impression.

### What Was Inefficient
- **Four verification reports went stale again** (129–132), re-verified at the audit. This time
  each was a real covered-file edit by a later phase, not a planning-file artifact.
- **SUMMARY frontmatter still drifts.** 131-04/05 lacked `requirements-completed`, and the Phase 130
  SUMMARYs carry no `one_liner`, so `summary-extract` read empty for them at the close.
- **IN-04 (a wrapped header gap) surfaced only at the audit** and needed its own fix commit plus a
  re-verification of 131.

### Patterns Established
- A security gate is a pinned, checksummed binary in one script that CI and the close both run;
  no third-party Action, no retry, three explicit verdicts (PASSED / FOUND / COULD NOT RUN).
- Each MILESTONES.md entry from v6.1 on carries a `**Security posture:**` line from the close scan.
- Not-affected triage lives in `.trivyignore.yaml`, scoped to CVE id and version-pinned purl with
  a written statement, and is re-reviewed at every close.

### Key Lessons
- Add a gate only once the tree it gates is clean, so its first run is a pass.
- Fix found defects in the phase that finds them; a residual list that only grows is the cost of
  not doing so.
- Run close step 0 during the audit: the posture line was ready before the archive step.

### Cost Observations
- Sessions: not recorded
- Notable: 183 commits over 9 days; only 17 non-planning files changed (+3,173/−2,098, most of it
  `frontend/package-lock.json`), while `.planning/` grew by the four committed trivy JSON baselines.

---

## Milestone: v6.0 — Roster Rework, Residuals & Railway Off

**Shipped:** 2026-10-23
**Phases:** 6 (123–128) | **Plans:** 20 | **Tasks:** 51

### What Was Built
- Preferred positions removed end to end. Prod rows were exported to an untracked CSV, then
  Flyway V18 dropped `player_positions` in one Cloud Run deploy (POS-12, POS-13, POS-14)
- `/roster` rebuilt around actual positions: group-coloured badges, labeled action pills under a
  centred header, sortable Last appeared and Joined columns, and a deactivated name with no keyboard
  route (ROST-19 to ROST-24). Badges are scored on each player's own last season (ROST-25)
- Railway torn down by runbook with no script, every doc marked paused, Cloud Run the only live
  deploy (OPS-21, OPS-22, OPS-23)
- The v5.9/v5.10 residuals closed (squad-size lock, 7v7 attach wording, card tie-break, two tests,
  two doc fixes), then Phase 128 cleared the v6.0 review residuals and three stale verifications

### What Worked
- **UAT turned into scope at the right moment.** Phase 124's UAT showed that all-time badges
  misdescribe a player who has moved position. That became Phase 127 (ROST-25), not a patch inside 124.
- **Export before drop, proven by counts.** The operator's `\copy` export was cross-checked
  against row counts and proven gitignored before the one-way deploy was approved.
- **Teardown with no script.** Amending OPS-22 at discuss (the operator has no Railway CLI) made
  the whole teardown a dashboard delete plus one `gh secret delete`, with nothing new to guard.

### What Was Inefficient
- **The first audit came back `tech_debt`, and a whole phase (128, 4 plans) followed.** 126 WR-01
  (list caches stale after match writes) and untriaged info findings were left open across three
  phases, and three verification reports went stale as later phases edited files they cover.
- **V18 raced the old revision.** The table was dropped in the same deploy that stopped reading
  it, so a tab holding the old bundle threw until reloaded. Harmless for one manager. The lesson is
  in CLAUDE.md, because the migration is checksum-pinned.
- **The archiver could not find the milestone.** On 1.17.0, `milestone.complete` refused with "no
  phases found for milestone v6.0" until a `### 🚧 v6.0 …` heading was added above the active
  phase list. A bold `**Active milestone: …**` line is no longer enough.
- **The CLI task tally undercounts again** (43 vs 51 `<task>` blocks), because Phases 123-03/04,
  125 and 128 SUMMARYs carry no one-liner.

### Patterns Established
- A removal that a running client still reads ships as two deploys: stop reading, then drop.
- Per-player derived data rides the existing list endpoint from one aggregate query, picked
  server-side, instead of a second client request.
- Lock an edit that would invalidate stored data (409 plus a disabled field) rather than
  re-deriving that data.

### Key Lessons
- Triage every review finding to a disposition in the phase that raised it. Leaving them open
  costs a whole gap-closure phase at the audit.
- Keep a `### <emoji> vX.Y …` milestone heading in ROADMAP.md while a milestone is active, so
  `milestone.complete` can find it.

### Cost Observations
- Sessions: not recorded
- Notable: the largest milestone since v5.9 (20 plans, 210 commits over 7 days); 79 non-planning
  files changed, one of them a schema-dropping migration with an operator export and approval gate.

---

## Milestone: v5.10 — Import Guard, Card Badges & Position Map

**Shipped:** 2026-10-16
**Phases:** 3 (120–122) | **Plans:** 3 | **Tasks:** 11

### What Was Built
- A 9v9 SubTime CSV (non-zero LF/RF minutes) confirmed into a 7v7 tournament is refused with a 400
  before any write, naming the format; a real 7v7 export imports as before (IMPT-19, IMPT-20)
- The trading card caps position badges at 6 via a pure `selectCardBadges` helper: most minutes,
  GK→ST order, pitch-order tie-break, no "+N", tiers computed after the cap (CARD-25, CARD-26)
- `docs/POSITION-MAPPING.md`: one table per observed scenario, every row proven against the
  translator, the merge, pass-through and refusals documented, linked from README (DOC-27, DOC-28)

### What Worked
- **One plan per phase, zero gap-closure plans.** Each phase was small enough that the
  discuss → plan → execute → verify chain ran once, with review fixes landing as single commits.
- **Choosing the signature against real data.** The 9v9 guard keys on LF/RF only after a real 7v7
  export's columns were read, so the IMPT-20 "never refuse a genuine 7v7 game" requirement was met
  by construction and pinned by one unit test.
- **A real-browser proof for a layout claim.** The one-row badge fit was measured in headless
  Chrome and confirmed by UAT; jsdom tests cover only selection, order and tiers.

### What Was Inefficient
- **A stale verification header survived into the audit.** 121's body still read `human_needed`
  after UAT passed; the audit's first pass caught it and the report needed a re-fingerprint.
- **SUMMARY frontmatter keys still drift.** `120-01-SUMMARY.md` used `requirements-addressed`, so
  `summary-extract` and the CLI tally (3 tasks vs the real 11) undercounted again, as in v5.9.

### Patterns Established
- A format guard keys on a column signature the other format's real export cannot carry, read
  through the existing effective-format helper.
- Extract display selection logic into a pure helper so the cap is unit-testable without layout.
- A reference doc's rows are proven against the code once by a scratch run, not by a new guard.

### Key Lessons
- Write `requirements-completed` in every SUMMARY; the CLI tallies depend on that one key.
- Correct a verification report's header when UAT closes its human items, not at the audit.

### Cost Observations
- Sessions: not recorded
- Notable: the smallest milestone since v5.8 (3 plans, 71 commits); most commits were planning
  artifacts, with 8 non-planning files changed.

---

## Milestone: v5.9 — Position Roles, Formation Import & gsd-core 1.16

**Shipped:** 2026-10-09
**Phases:** 4 (116–119) | **Plans:** 19 | **Tasks:** 69

### What Was Built
- Flyway V16 rewrites match history per format (LB/RB → LCB/RCB in 7v7 and 9v9, CM → CDM in 9v9
  only). SubTime labels are translated once at confirm by squad size, and LW/RW read as forwards
  (POS-09..11, IMPT-15, IMPT-16)
- A Formation picker on the 9v9 import upload step, stored on `matches.formation` (V17), with
  per-formation translation and a 400 when the CSV contradicts the picked formation (IMPT-17, IMPT-18)
- gsd-core 1.16.0 installed, standing probes re-run, every touched CLAUDE.md section re-verified, and
  `gates.confirm_transition: false` set (TOOL-03, TOOL-04, DOC-25)
- A fresh GCP bootstrap proven on a throwaway project after a bounded WIF-permission wait, README's
  CI paragraph corrected, a 44px avatar tap target, and a Get Link dialog that cannot mint a second
  token on reopen (OPS-20, DOC-26, ROST-17, ROST-18)

### What Worked
- **Assess, then build.** Phase 117 opened with a written options assessment and an operator pick
  (Option B) before any code. The plans executed against a decision, not a guess.
- **A read-only prod pre-check before a history rewrite.** Measuring V16's collision count on prod
  first (zero) meant the migration needed no merge logic.
- **Proving on real infrastructure.** OPS-20's first throwaway-project run failed at the WIF pool
  create, a failure v5.8's source-read evidence could never have shown. The bounded wait was then
  proven by a second live run.
- **The audit cleanup re-verified rather than re-stamped.** 116 went stale on Phase 117's real
  source changes, and the close re-ran the verifier (18/18) instead of recomputing the digest.

### What Was Inefficient
- **Two of four phases needed extra closure plans.** 117-05/06 closed review WR-01/IN-01, and
  119-04/05 closed a missed Regenerate path and the failed bootstrap. Each was justified, but the
  Regenerate case (ROST-18's second mutation) was visible at planning time.
- **A toolchain upgrade's validation change was found only at the close.** 1.16.0's `audit-open`
  rejects `status: verified`, and two archived reports used it. Phase 118 re-verified behaviour
  claims but never ran `audit-open` over the full archive.
- **SUMMARY frontmatter keys drifted** (`requirements-addressed` vs `requirements`), so
  `summary-extract` read empty for four requirements and the CLI task tally (25) undercounted the
  real 69.

### Patterns Established
- A format-dependent translation runs at one site, at confirm, as a pure function of
  `(label, squadSize, formation)`.
- A value captured at import (positions, formation) is a snapshot. Show the format at import time
  rather than re-deriving history when the tournament changes later.
- After a gsd-core upgrade, run `audit-open` over the whole archive, not just the live phases.

### Key Lessons
- A source read is evidence about the code, not about a cloud provider's timing. For bootstrap
  changes, a throwaway-project run is the proof.
- A mutation-in-flight fix must cover every mutation the dialog owns: create *and* Regenerate.

### Cost Observations
- Sessions: not recorded
- Notable: the largest milestone since v5.0 (166 commits, 2 migrations).
  Most of the cost was in 117 and 119, each needing a second round.

---

## Milestone: v5.8 — Backups & Test Types

**Shipped:** 2026-10-04
**Phases:** 2 (114–115) | **Plans:** 3 | **Tasks:** 6

### What Was Built
- `bootstrap-gcp.sh` creates `futbold-db` with `--backup-start-time=10:00`, so a rebuilt GCP project
  comes up with daily backups on. `CLOUD-RUN-SETUP.md` documents it, gives a verify step, and carries
  the flag in the manual `create` fallback and a `patch` row (OPS-19, DOC-24)
- A third `tsc -b` reference, `frontend/tsconfig.test.json`, type-checks all 46 frontend test files.
  The 17 latent errors in 7 files were fixed with intent-matching fixtures (TEST-24, TEST-25)
- CI's `Type-check` step proven green on a cold runner, first at `a5c3d33a` and again over the final
  tree at `79929403` (run 37257715183) (TEST-26)

### What Worked
- **Widening an existing gate instead of adding one.** The test-file check rides the `tsc -b` step
  CI already runs. There was no workflow edit and no new suite, in line with calibration rules 1 and 5.
- **Code review caught what the compiler could not.** WR-01 found a same-basename `.ts`/`.tsx` test
  pair. TypeScript resolves both to one module, so the wildcard include silently dropped one file.
- **The audit refused a stale proof.** ADV-1 flagged that the first green CI run predated the quick
  task's tsconfig change. The close waited for a second dispatch over the final tree.

### What Was Inefficient
- **The post-review quick task staled Phase 115 again.** It changed real source files after
  verification, so 115 had to be re-verified. That is the same shape as v5.6 and v5.7. It was cheap,
  but it is now three milestones running.
- **The scoping figure did not match what the phase found.** The v5.7 probe counted 27 errors in 8
  files, and the phase found 17 in 7. Harmless, but a scoping count is worth re-deriving at plan time
  rather than carrying forward.

### Patterns Established
- A CI proof is tied to a SHA. Any later change to what it proves needs a new dispatch, not a note
  saying the earlier one still applies.
- Keep test files free of a same-basename `.ts`/`.tsx` pair under a wildcard include. A comment in
  `tsconfig.test.json` carries the rule, deliberately not a checker.

### Key Lessons
- An include glob can be green while it silently skips a file. "All N files are checked" needs a
  count against `tsc --listFiles`, not only a passing build.
- Live operational fixes (the 2026-10-04 `patch` on the instance) still need the repo-side change.
  Otherwise the next rebuild silently reverts them.

### Cost Observations
- Sessions: not recorded
- Notable: the smallest code diff yet (+4 script lines, a new tsconfig and test-fixture edits). Most
  of the cost was proving the result: two CI dispatches and one re-verification.

---

## Milestone: v5.7 — Roster Photo Link & Docs Refresh

**Shipped:** 2026-10-02
**Phases:** 2 (112–113) | **Plans:** 4 | **Tasks:** 5

### What Was Built
- An active player's avatar on `/roster` opens `/players/{id}` in the desktop table and the phone
  card stack. `PlayerAvatarLink` is aria-hidden and tab-skipped, so there is still one tab stop per
  player, and a deactivated player's avatar is not a link (ROST-13 to ROST-16)
- Six README screenshots retaken or added on the synthetic Riverbend FC dataset, each one
  name-checked against the seed allowlist, with `futbold_demo` dropped afterwards (DOC-19, DOC-20)
- README intro, Features, Prerequisites, Testing and Deploy brought up to date, and CLAUDE.md's
  public route and migration note corrected (DOC-21 to DOC-23)
- CI's frontend type-check now checks the app: `tsc -b` instead of a `tsc --noEmit` that checked
  zero files (audit WR-01, quick task 261002-0rt)

### What Worked
- **Recording the live env before a capture session.** 113-01 recorded the pre-phase dev servers,
  ran the demo stack from one-shot env prefixes proven with `ps eww`, and restored the servers after.
  The "Riverbend FC leaks into the dev shell" failure from 2026-07-29 did not recur.
- **One operator approval gate over the whole screenshot set before any commit.** The six images
  landed in one replace-forward commit with the README row that cites them.
- **Taking a docs claim literally.** Checking whether "these are the suites CI runs" was true found
  a CI step that had been green while checking nothing.

### What Was Inefficient
- **The debt paydown staled the phase it fixed.** The quick task edited README/CLAUDE.md, which are
  113's covered files, so the close had to re-verify 113. Same shape as v5.6's lesson: post-verification
  edits to covered source files cost a verification run.
- **A todo filed at the end broke a CI-gating suite.** The type-check todo cited a file it proposes as
  a backticked path, and `doc-links.test.sh` went red at HEAD. Nothing local caught it until the
  close's re-verification ran the suite in a clean worktree.

### Patterns Established
- A todo that proposes a new file names it in prose, not as a backticked path, or the doc-links scan
  treats it as a dead citation.
- When `.planning/research/` holds the current milestone's research with no `milestones/` copy,
  archive it as `vX.Y-RESEARCH-*.md` (the v4.0 shape). The policy's "delete" verdict assumes a
  copy already exists.

### Key Lessons
- A test or CI step that is green is not the same as one that checks anything. Red-check the gate
  itself (here, a deliberate type error) whenever a doc asserts what CI covers.
- After a phase's verification, route any doc or code fix through a re-verification. That is cheap
  when it is one phase, but plan for it rather than finding it at the close.

### Cost Observations
- Sessions: not recorded
- Notable: the smallest product diff in some time (4 frontend files). Most of the effort went into
  the screenshot capture discipline and the docs, and the most valuable find was a CI defect.

---

## Milestone: v5.6 — Player Page Responsive Polish

**Shipped:** 2026-09-30
**Phases:** 2 (110–111) | **Plans:** 5 | **Tasks:** 11

### What Was Built
- The `/players/{id}` filter row stacks below `md`, so the Tournament and Season menus open fully
  at 320/360/390px in every layout, with the shared `MultiSelectDropdown` untouched (VIEW-16)
- One card-relative (cqw) sizing for the position pitch card at every width, on the player page and
  `/stats`; the viewport gate, sizing prop and desktop px formula were deleted (VIEW-17/18)
- Copy in the Get Link dialog shows a checkmark and "Copied" for 2 seconds, or an inline error with
  the link selected; the dialog fits at 360px in both label states, long unbroken names included
  (SHARE-03)

### What Worked
- **A UAT reversal was absorbed as one plan that deleted code.** The operator reversed "/stats
  unchanged" at 110 UAT. SC-4 was amended into VIEW-18 in the same commit, and 110-03 removed the
  gate instead of adding a second branch. The earlier truths were recorded as overrides, not failures.
- **The debug session's counterfactual sweep made G-111-4 a one-line fix.** It reproduced the
  developer's 362px threshold exactly and tested three candidate fixes before any plan was written.
- **Measuring against the content box, not reading a one-liner.** 111-01's UAT one-liner read green
  while the button stuck out 2px; 111-02 was accepted only on measured `rowOver`/`buttonOver` of 0.

### What Was Inefficient
- **The artifact-coverage gap recurred on the user-facing phase.** Phase 111 reached the audit with
  no VALIDATION.md, SECURITY.md or UI-REVIEW.md, although all three capabilities are on. Only the
  milestone audit saw it, for the third time (v4.1 P76, v5.2 P100, v5.6 P111).
- **Each post-verification change re-opened the report.** The review fixes and then the Nyquist
  tests each staled 111-VERIFICATION, so it was re-verified twice in one afternoon. Doing the tests
  and fixes first and re-verifying once would have cost one run.

### Patterns Established
- A debug session left at `diagnosed` after its fix ships blocks a verified closeout: resolve it
  into `.planning/debug/resolved/`, don't acknowledge it. `.planning/debug/` now has policy rows.
- "Suggested, not strict": after the one gap-closure round, cheap info-level review notes can still
  be fixed at the close if the operator asks, each red-checked and browser-proven where layout-bound.

### Key Lessons
- The v5.5 lesson "a wrapping fix needs a test with an unbroken word" recurred in a different
  element: IN-05 reopened G-111-4 through the *header* grid item for an unbroken name. When one grid
  item gets `min-w-0`, check its siblings in the same track.
- Batch post-verification work (fixes, then tests) before re-verifying, so a phase is re-verified
  once rather than once per commit.

### Cost Observations
- Sessions: not recorded
- Notable: the first audit read tech_debt and the re-audit read passed within one session; the
  closing work (5 fixes, 5 tests, 3 artifacts, 2 re-verifications) outweighed Phase 111's own diff.

---

## Milestone: v5.5 — Player View Polish & Pitch

**Shipped:** 2026-09-27
**Phases:** 2 (108–109) | **Plans:** 3 | **Tasks:** 7

### What Was Built
- The token view's player name is the page `<h1>` at the manager weight, with the jersey beneath
  it. The nav control moved to the player row, so the team name wraps instead of truncating at
  360/390px (VIEW-10/11)
- A Stats / Card / Pitch toggle on every player page. Pitch reuses the `/stats` pitch card at
  trading-card width, with separate empty and nothing-selected states (VIEW-12/14)
- One page-level By Tournament / By Season / All Time filter shared by all three views, Stats
  included, and one selection survives every view switch (VIEW-13/15)

### What Worked
- **Discussion bounded the scope, and extended it once where it paid.** Both phases waived the
  UI-SPEC in CONTEXT (108 D-12, 109 D-14). 109's discussion added VIEW-15 (Stats filtered too) as
  one more plan instead of leaving the one inconsistent view.
- **Real-browser checks at 360px found what jsdom could not.** A long unbroken team name overflowed
  (WR-01, fixed with a red-checked test and a `scrollWidth` 468 → 360 proof). The dropdown crop was
  found outside the phase.
- **Freshness held through the close.** 108 went stale when 109 legitimately edited two of its
  covered files. It was re-verified 14/14 before the close rather than re-stamped, so both phases
  read `passed` at readiness.

### What Was Inefficient
- **Post-verification residuals trickled in as separate commits.** 109 needed WR-01..03 fixes and an
  R-109-1 test after its first verification, then a re-verify. 108 needed WR-01 after the audit.
  Each is small, but each re-opened a report.

### Patterns Established
- Same visual weight, different element: when a layout already owns the page `<h1>`, the shared
  component takes a heading-level choice instead of emitting a second `<h1>`.
- A defect found in UAT that predates the phase and touches a shared component is filed as a todo
  with `resolves_phase: null`, not fixed in scope.

### Key Lessons
- When a phase edits another phase's covered source files, schedule the earlier phase's
  re-verification inside the milestone, not at the close.
- A wrapping fix needs a test with an unbroken word, not just a long spaced name. Spaces hide the
  overflow case.

### Cost Observations
- Sessions: not recorded
- Notable: smallest product milestone since v5.2 (3 plans), with 10 frontend files and no backend
  change.

---

## Milestone: v5.4 — v5.3 Residuals & GSD Notes Refresh

**Shipped:** 2026-09-26
**Phases:** 3 (105–107) | **Plans:** 5 | **Tasks:** 9

### What Was Built
- Accessible names (card and rank value) plus `aria-expanded` on every podium "+N more"/"Show less"
  toggle. The dead `PerformerRank.place` is gone, and the name-sort test has an honest title
  (STAT-20/21, TEST-23)
- A polite `sr-only` live region announcing "N substitutions hidden". The timeline's two message
  early returns were folded into one `TimelineMessage` sub-component (MATCH-13/15)
- A real-browser check of the substitutions-only, toggle-off state at 1280px and 390px on throwaway
  data, removed afterwards and proven gone with psql counts (MATCH-14)
- CLAUDE.md's gsd-core notes re-probed against the installed 1.14.0 source, with every "not
  re-checked" marker gone (DOC-18)

### What Worked
- **A residuals-only milestone stayed small.** Seven requirements from six todos plus one doc
  remainder. Only four product files changed. The audit passed with 0 blockers, and every phase had
  its full artifact set.
- **The one-round rule held under pressure.** Phase 107's verifier found a new wrong clause after
  the single gap-closure round. The rule sent it to the user as a one-clause UAT decision rather
  than a second planned round.
- **Resolving at the close instead of acknowledging.** The audit's two residual todos were a
  six-line job, so the close ended verified rather than override. That is the first
  verified_closeout since v5.0.

### What Was Inefficient
- **Phase 107 needed a gap-closure round for a docs-only change.** Three of its re-probed claims
  were restated wrongly on the first pass. The last over-scoped clause was introduced by that
  round's own fix, partly copied from the verifier's gap prescription.
- **Fixing residuals at the close staled two verifications.** The comment and wording fixes touched
  covered files, so 106 and 107 needed a recorded re-verification before re-fingerprinting.

### Patterns Established
- A knowingly accepted accessibility gap gets pinned twice: as a decision (D-04) and as a code
  comment where the next editor looks.
- Throwaway browser-check data needs a before/after database snapshot, not an absence in the UI.
- When a close-time fix touches a covered file, re-verify the diff in the report *then*
  re-fingerprint through the CLI. Never re-stamp blind.

### Key Lessons
- A "re-checked by source read" stamp certifies only what was actually read. Stamp the clause, not
  the paragraph.
- A verifier's gap prescription is a draft, not a spec. Wording lifted from one reintroduced the
  defect class it described.

### Cost Observations
- Sessions and model mix were not captured at the time; left blank rather than reconstructed.

---

## Milestone: v5.3 — Stats Podium, Timeline Filter & Card Cleanup

**Shipped:** 2026-09-24
**Phases:** 3 (102–104) | **Plans:** 4 | **Tasks:** 11

### What Was Built
- A three-place Top Scorer/Top Assister leaderboard on `/stats`, ranked by distinct value, with
  "+N more" past three ties (STAT-18/19)
- One `useStatsFilterDefaults` hook replacing three copy-pasted seeding blocks, which fixed the
  cached-player-switch defect WR-02 (CARD-23/24)
- A per-view "Show substitutions" toggle on the match events timeline (MATCH-12)
- ROST-12 closed by real-browser diagnosis as documented Radix behaviour, with no code change

### What Worked
- **Carried debt paid alongside new product work.** CARD-F1 and WR-02 had been deferred since v5.2.
  Paired with the podium, they touched the same filter/stat surfaces, so one milestone covered both.
- **Fix-or-close scoping for an unknown-severity item.** ROST-12 allowed either outcome. The
  diagnosis took one plan and produced an evidence trail rather than a speculative fix.
- **Milestone audit came back tech_debt with zero blockers.** Every phase had its full artifact
  set (SECURITY, VALIDATION, UAT, VERIFICATION). That is the v5.2 lesson applied.

### What Was Inefficient
- **Verification staleness nearly forced a third override closeout in a row.** 102 and 103 read
  `stale` with untouched code. This time the cause was traced to a single mechanism instead of
  being diagnosed and accepted again (see the trend note below).

### Patterns Established
- Keep milestone-wide planning files out of `covered_files`. This is now a CLAUDE.md rule that
  `gsd-verifier` reads.
- A staleness repair is legitimate only when `git diff <verification-commit> HEAD` over the covered
  set shows planning files alone. Recompute with `verification.fingerprint` and record a
  `covered_files_note:`.

### Key Lessons
- A symptom that is "diagnosed and accepted" three closes running has a root cause worth chasing.
  The v5.1 and v5.2 notes both named REQUIREMENTS.md in `covered_files`, and both stopped there.

### Cost Observations
- Sessions and model mix were not captured at the time; left blank rather than reconstructed.

---

## Milestone: v5.0 — Player-Facing Views, Stats Defaults & Matches Rework

**Shipped:** 2026-09-14
**Phases:** 4 (92–95) | **Plans:** 16 | **Requirements:** 9/9

### What Was Built

The first milestone to put a manager-built surface in front of players. A token holder now browses
tournaments read-only — list, detail, standings, matches, bracket — with no path to match detail,
and the list is scoped to tournaments they actually played in. The Stats page opens on a
manager-flagged active tournament (V15, at-most-one enforced by a Postgres partial unique index),
and its season list reads from `tournaments.season` rather than import history. `/matches` gained
Season × Tournament multi-selects AND'd together, tournament options constrained to the season
slice, with a filtered-to-zero empty state. `failsafe-binding.test.sh` shed 85 lines with every
verdict function byte-identical.

### What Worked

- **Proving the paydown by diff, not assertion.** Phase 95's goal contained its own trap — "smaller"
  is trivially achievable by deleting rules — so extracting each verdict function from the pre-phase
  blob and diffing byte-for-byte is what made the reduction trustworthy. Cheap, and it converts an
  argument into a fact.
- **Discharging a CI claim with a real CI run.** D-13 was settled by `workflow_dispatch` run
  34917989419 against the pushed commit, not a local simulation. The prior milestone's lesson
  (a local green is not evidence) held.
- **The cross-phase integration audit earned its keep.** It found the one defect no phase
  verification could have seen, because the defect lived *between* phases.

### What Was Inefficient

- **Phase 94 needed two gap-closure plans (94-04, 94-05)** after its accessible-name approach
  shipped broken — the `truncate`-on-a-flex-container trap in a new guise, where the plan had
  explicitly prohibited the fix that was actually needed, reasoning from the element's tag rather
  than its computed `display`.
- **Two review residuals were carried as pending todos for a full phase** before being closed at
  the milestone close. Both were small; IN-01 was a one-line comment. Filing them was correct per
  the calibration rules, but they could have been swept sooner.
- **Three phases needed fingerprint re-verification at close.** Not wasted work, but predictable —
  any milestone whose phases share files will produce it, and budgeting for it up front beats
  discovering it at the close gate.

### Patterns Established

- **When a phase reverses a contract, grep every consumer — not just the ones it claims.** Phase 93
  reversed an endpoint from global to player-scoped and silently changed `PlayerTradingCard`, built
  against the old contract by an earlier phase. This is now a standing check.
- **A `verification: stale` phase is a fingerprint question, not a verdict question.** Diagnose what
  drifted and why before re-stamping; record the finding in the VERIFICATION.md itself.
- **Prove a regression test non-vacuous by reverting the fix and watching it red.** IN-03's merge
  test would have passed against the defect if written carelessly.

### Key Lessons

1. **Defects between phases are invisible to per-phase verification.** Every phase here verified
   green and the milestone still contained a real cross-phase side effect. The integration audit is
   not a formality.
2. **A named residual is a promise, not a disposal.** Both v5.0 residuals were closed — but only
   because the close went looking for them.
3. **"Stale" is not "failed."** Reading a staleness flag as a blocker would have forced a
   needless override_closeout; reading it as automatically benign would have hidden real drift.
   The answer required looking.

### Cost Observations

- Sessions: milestone spanned 2026-09-07 → 2026-09-14 (7 days), 140 commits.
- Notable: the close itself did real work rather than bookkeeping — two todo fixes with tests,
  three re-verifications, one integration finding filed, one stale comment corrected.

## Milestone: v4.4 — Stats Product Pass & Guard Right-Sizing

**Shipped:** 2026-09-07
**Phases:** 4 (88–91) | **Plans:** 15 | **Tasks:** 40
**Timeline:** 2026-09-01 → 2026-09-07 (7 days, 137 commits, 123 files, +21,556 / −1,960)

### What Was Built

Two halves that barely touched each other. The **product half** gave `/stats` a real design pass:
per-player position minutes now read as a heat matrix or a pitch diagram behind a view toggle,
encoding percentage of that player's *own* minutes coloured to that player's *own* row maximum,
with a `%` / `% + min` value toggle and a static defense→offense column order that never
reshuffles between tabs. Top Performers went from a bare three-column `<table>` to a row of
weighted stat cards with ties stacked as avatar rows. All three stats tables took the app-wide
roster treatment — `AggregateStatsTable` through `BrandTable` plus an `md:hidden` stack, the other
two through the app-light chrome tokens directly. The position vocabulary swapped `LWB`/`RWB` for
`LW`/`RW` (V14).

The **debt half** made the guard suite portable and right-sized. `require_parser()` decides `yq`
usability by capability probe rather than a version-banner substring, so a `brew upgrade` can no
longer red both deploy workflows before a single assertion runs. The bypass corpus now asserts the
*exact* offender set each id must produce — which is what let 48 ids reduce to 26, one per
distinct rule signature, as a measurement rather than an argument. `scripts/__tests__/` is bounded
per-suite against what each file guards instead of by one global number. And `.planning/` got a
closed archive-policy classification table, executed against the backlog.

### What Worked

- **Sketch-gating a requirement that was deliberately outcome-shaped.** STAT-11 named no form.
  Four throwaway sketches were judged against real data before a line of production code, and the
  comparison *falsified the requirement's own premise* — the original report called per-row opacity
  scaling "the defect" and demanded cross-player comparability. Sketching showed per-row was right.
  The criterion was amended with the rationale recorded in a REQUIREMENTS footnote rather than
  quietly reinterpreted at implementation time. An outcome-shaped requirement is what made that
  correction cheap instead of a re-plan.
- **Structural sequencing beat a written warning.** TEST-16 (the per-id assertion) had to land
  strictly before TEST-17 (retiring ids), because retiring first to buy line-count headroom is
  precisely the failure mode. That was enforced by `depends_on: [89-01]` across waves, not by a
  note in the plan. It held.
- **The calibration rules bound, and this is the milestone that tested them.** v4.3 wrote them and
  explicitly deferred the question of whether they'd change behaviour. Phase 89 *removed*
  assertions and lines, added no checker-for-the-checker, and demoted a drafted negative-control
  test to a one-off manual check recorded in VERIFICATION.md — exactly what rule 5 asks for.
- **Fixing the metric's shape rather than its value.** The retired `scripts/__tests__/` line
  ceiling was replaced with per-suite proportionality and **no number**, on the reasoning that any
  ratio loose enough for the small suite exempts on day one the file most needing discipline. That
  is a rarer move than raising or lowering a threshold.
- **Cheap close, second milestone running.** `verified_closeout` with 0 newly acknowledged items.
  The v4.2 inherited-artifact debt stayed one-time, as v4.3 predicted.

### What Was Inefficient

- **Phase 90 needed as many gap-closure plans as planned ones — 4 and 4.** Every gap came from
  phone-width UAT in a real browser: pitch bubbles hardcoded red instead of position-grouped,
  matrix columns reshuffling by magnitude, an unreadable `% + min` line, and a WCAG contrast
  failure. None were reachable from jsdom, so no amount of unit testing would have caught them
  earlier. The lesson is scheduling, not method: for a visual phase, the browser pass belongs
  *inside* the plan sequence, not after it.
- **Three wrong contrast measurements before the right one.** The first estimated the label colour
  instead of resolving it; the second resolved it through a probe returning a raw `oklch(...)`
  string, whose parser read the hue `264.695` as a blue channel and reported 3.17 — a number that,
  taken at face value, would have sent the work chasing a second fix for a problem already solved.
  Recorded in `90-08-SUMMARY.md` so the method is not repeated.
- **Phase 91 shipped a defect in exactly its own subject.** The phase writing the archive policy
  shipped a `doc-links.test.sh` citation reading 6/0 in the working tree and 5/1 in a clean
  checkout, past both an executor verify step and a code review. `git rm` leaves the emptied
  directory on local disk; a fresh clone has nothing there. That suite gates `deploy` in both
  workflows, so the local-only green would have blocked both deploys on push.
- **An executor without browser-tool access still ran a plan whose criterion needed a browser.**
  90-04 got as far as reseeding `futbold_demo` and standing up a demo-datasource backend, then
  deferred the actual capture to phase-end UAT. The work was not wasted, but the plan was
  mis-assigned.

### Patterns Established

- **Probe a tool's capability, never its version banner.** A version string is something the tool
  is free to change; the constructs whose failure mode is a silent wrong answer are what actually
  matter. Applies to any preflight gate over a third-party binary.
- **Assert the exact expected outcome per corpus entry, never "at least one."** Under `>= 1` an
  entry passes by tripping the wrong rule while the rule it targets has a hole. The exact-set
  assertion is also what *funds* a reduction — it turns "these look redundant" into a measurement.
- **Verify an archival or doc-link gate in a throwaway `git worktree add --detach`, never the
  working tree.** Now step 4 of CLAUDE.md's close procedure, and followed by this close.
- **Make a policy table *closed* — every entry gets a row, including "stays live."** An unwritten
  verdict is the silent default that left `.planning/research/` stale for four milestones. The
  table carries a rule requiring a row for any new top-level entry.
- **Criteria state outcomes; plans choose mechanisms.** STAT-13 named card-stacks below `md` for
  all three tables — a mechanism two of them cannot use meaningfully. Restated in-phase against
  the same outcome, with the rationale footnoted.

### Key Lessons

1. **A working-tree run is not evidence for anything that reasons about a clean checkout.** This
   is the milestone's most expensive single lesson and it got past two independent gates.
2. **Sketching can falsify the requirement, not just choose its form.** Budget for that outcome —
   it is a feature of sketch-gating, not a failure of scoping.
3. **When a metric gets gamed, check whether its *shape* is the defect before tuning its value.**
   Both the retired line ceiling and the `offenders >= 1` assertion failed this way: each was a
   correct-looking number or predicate that could not distinguish the case it existed to catch.
4. **For visual work, the browser pass is part of the plan sequence, not a phase-end gate.** Phase
   90's four gap-closure plans are the cost of learning that the other way round.

### Cost Observations

- Model mix: predominantly opus for planning/discussion and verification, sonnet for execution.
- 137 commits over 7 days across 4 phases — roughly 9 commits per plan, consistent with v4.3's
  atomic-commit discipline.
- Notable: Phase 88 was 2 plans and the cheapest item in the milestone, sequenced first on purpose
  because it protected the guard suite Phase 89 then edited. That ordering cost nothing and
  removed a whole class of mid-milestone breakage.

---

## Milestone: v4.3 — Test Gate Integrity & Debt Paydown

**Shipped:** 2026-08-31
**Phases:** 4 (84–87) | **Plans:** 28 | **Tasks:** 77
**Timeline:** 2026-08-22 → 2026-08-31 (9 days, 208 commits, 143 files, +31,825 / −439; 35
non-planning files, +4,347 / −210)

### What Was Built

One defect shape, named and closed: **gates that do not gate.** The seven `*IT.java`
Testcontainers classes had not run in CI since 2026-08-17 — Failsafe is now bound to
`integration-test`+`verify` with `failIfNoTests=true`, so all seven execute under
`mvn --batch-mode verify`, gate both deploy workflows, and a zero-IT run fails loudly instead of
reporting a silent green. The guard pinning that decides every `backend/pom.xml` and workflow
verdict by **parsing** with `yq` v4 rather than matching text (D-08), backed by a 48-id bypass /
16-id healthy corpus that mutates copies of the live files and runs them through the same shipped
verdict functions the live check calls. Every `*.test.sh` on disk is invoked by both workflows,
executable, and self-checks its **runtime** assertion count — replacing a static count-vs-count
check that had already drifted three times without noticing. The two deploy paths can no longer
drift on backend origin or Cloud Run min-instances, and the importers reject the five libpq
connection-overriding query parameters before opening a connection. Three carried frontend defects
closed. No new product surface, by design.

### What Worked

- **Adversarial proof over observation.** 85-05 did not assert that suites were wired — it
  *unwired* a probe suite and *stripped* an exec bit, watched `[D-07(1)]`/`[D-11]` and `[D-07(2)]`
  fail **by name**, then reverted clean. That replaced an inherited "already satisfied" claim in
  REQUIREMENTS.md with a real RED/GREEN observation.
- **Closed key sets instead of one more grep pattern.** Migrating `failsafe-binding.test.sh` onto
  the D-08 parser spine collapsed 50 text assertions into 19 with zero coverage lost, because
  whole-program equality and closed key sets subsume every spelling *by construction* — the thing
  an enumeration of spellings can never do.
- **Measuring the refactor threshold from a cold CI runner, not locally.** `test-backend` went 30s
  → 108s adding all seven ITs: a +78s delta against an agreed +180s bar, so the shared-container
  refactor was correctly declined rather than done on instinct.
- **Restating invalidated ROADMAP criteria in-phase, with provenance.** Phase 84 rewrote an
  unfalsifiable absolute ("can never again") into the bounded, property-scoped claim the guard
  actually supports; 85, 86 and 87 then applied the same discipline. The milestone audit named this
  the most reusable process outcome.
- **Refusing the auto-retry.** Container startup under seven containers is genuinely flaky (two of
  three pre-phase local runs failed on infrastructure), and the tempting fix is a re-run. A
  classification banner was built instead, because masking a real regression is worse than a slow
  diagnosis.

### What Was Inefficient

- **Phase 84 took 17 plans and four adversarial rounds.** Every bypass closed after round 2
  required deliberately editing `backend/pom.xml` or a workflow file to defeat your own deploy
  gate — that is a decision by the one person holding commit rights, not a threat model. Roughly
  half that phase defended against the repo owner.
- **The guard outgrew what it guards, and nothing noticed until the close.**
  `failsafe-binding.test.sh` is 2,266 lines — 38% of the entire `scripts/__tests__/` budget —
  against a ~30-line pom stanza. Measured at close: 48 corpus ids exercise only 26 distinct rule
  signatures, and the driver asserts `offenders >= 1` without ever checking *which* rule fired, so
  an id can pass by tripping an unrelated rule while the rule it targets has a hole.
- **Phase 87 shipped a broken fix by reasoning instead of measuring.** The plan *explicitly
  prohibited* the working inner-span pattern, arguing "Badge renders a `<span>`, not a `<button>`,
  so the ordinary route works" — true about the tag, wrong about the computed `display`. The
  original test asserted the truncating element *is* the Badge and stayed green through the entire
  defect.
- **A global line cap coupled unrelated suites.** Closing a real production-safety residual
  (R-86-01-a: both prod importers validating a connection URL *before* opening a connection) cost
  8 lines, and the only alternatives offered were "leave it a named residual" or "fund it by
  deleting rules from an unrelated suite." That trade-off was manufactured by the metric's shape.

### Patterns Established

- **Parse, don't grep, for structural verdicts (D-08).** A text-matching guard closes one spelling
  at a time and can always be respelled around.
- **The corpus is the guarantee, not any single assertion.** The `[self] D-08` check *looks* like
  proof the technique class is closed but is not — five of eight tested reintroduction spellings
  pass it unnoticed. New bypasses get one `BYPASS_CORPUS` entry, never a new grep pattern and never
  another review round.
- **Test/guard calibration, written into CLAUDE.md and overriding generic exhaustiveness.** Guard
  accidents and regressions, never owner sabotage; one gap-closure round per phase, then named
  residuals; a guard may not outgrow what it guards; threat registers scale to the app; don't build
  a checker for the checker.
- **Assert the negative.** Where a positive assertion can stay green through the whole defect,
  assert what the element must *not* be: `expect(el.getAttribute('data-slot')).not.toBe('badge')`
  plus an ancestor check.
- **Self-checking suites over a central checker.** The 98-line `[D-14]` re-run loop (~28.6s) was
  deleted in favour of one `verify_own_assertion_count` call per suite (~1.8s) — the composed
  per-suite property genuinely replaces the centralized one.

### Key Lessons

- **Adversarial review is unbounded by construction.** A motivated reviewer can always find one
  more spelling, so "the last review found something" is never a stopping condition. Without an
  explicit stopping rule, the guard grows until it dwarfs the thing it guards.
- **Check the computed `display`, not the tag name.** Both known instances of the truncation defect
  were reached by different mechanisms — a `<button>`'s UA anonymous box, and a flex container's
  anonymous flex item — and neither is predictable from the element name.
- **A metric that cannot see complexity cannot govern it.** 100 lines of flat `assert_eq` and 100
  lines of corpus machinery score identically under a line cap, and only one of them is the
  problem. Per-file proportionality, not a shared global number.
- **The cheapest risk was the one nobody scoped.** `require_parser()`'s hard `yq` v4 pin can be
  tripped by a `brew upgrade` — accident-class, three-ways-plausible, and it blocks both deploy
  workflows before a single assertion runs. It sat as a named residual through four adversarial
  rounds spent on owner-sabotage spellings.
- **Documentation drift is worth recording, not silently fixing.** `87-01-PLAN.md` still describes
  the mechanism that shipped broken. Rewriting it would erase the evidence of how the defect got
  approved; naming it keeps the lesson legible.

### Cost Observations

- Model mix: opus for planning and orchestration, sonnet for executors, reviewers, verifiers and
  auditors — the standard profile, unchanged.
- **Cost was concentrated almost entirely in Phase 84**: 17 of 28 plans and 64 of 208 commits, for
  three of twelve requirements. Phases 85–87 together took 11 plans. The calibration rules exist
  precisely so the next phase of that shape stops after round one.
- The close itself was cheap by comparison — 3 items acknowledged versus v4.2's 10, and no
  inherited-artifact sweep, because v4.2 had already absorbed that one-time debt.

---

## Milestone: v4.2 — Debt Paydown, Ops Hardening & UX Fixes

**Shipped:** 2026-08-22
**Phases:** 6 (78–83) | **Plans:** 18 | **Tasks:** 49
**Timeline:** 2026-08-05 → 2026-08-22 (17 days, 166 commits, 145 files, +22,461 / −583)

### What Was Built

Six independent debt tracks, no new product surface by design. The import guard moved off
regex-only enforcement to a runtime `CONFIRM_TARGET_DB_OK` sentinel checked at the danger site
before `TRUNCATE`; all four degenerate-URL shapes fell to one shared `_parse_db_url` decomposition
landed test-first. GCP identity was parameterized out of the deployment path and pinned by a
regression gate, proven by a real `workflow_dispatch` deploy. Every `*.test.sh` suite is now wired
into both CI workflows, plus a new backend-origin gate that closes the silent-success case where a
stale `VITE_API_URL` deployed green and only broke in the browser. `@MockBean` → `@MockitoBean`
unblocked Spring Boot 4. `LeagueStandingsTable` gained its `useCanWrite()` gate — the last ungated
write surface. Match-detail back-navigation now returns where you came from. And gsd-core's own
`audit-open` count cap was patched in the live toolchain.

### What Worked

- **Test-first on the URL parser.** Phase 78-02 landed the four expected-value changes as a red
  suite before touching the parser, so the red→green transition is itself the proof that the
  parser caused the change. Much stronger than asserting the end state.
- **Teeth proofs.** Several phases didn't just add an assertion — they reverted the fix and watched
  the assertion fail, then restored. Phase 80 caught a README count drift this way; Phase 78 proved
  its ordering assertion could distinguish a correct file from a broken one.
- **Live deploys as verification.** Phase 79-05 and 80-03 both ran real Cloud Run deploys rather
  than trusting stubs. Each surfaced defects a stub could not have: three runbook errors and a
  missing `roles/run.viewer` IAM permission.
- **Honest partial flags.** Phase 80 recorded `nyquist_compliant: false` with a documented,
  empirically-tested reason rather than rounding up to true. That single decision is why the
  milestone audit could be trusted.

### What Was Inefficient

- **The `audit-open` count cap hid work for months.** Nine pending todos reported as five, so the
  backlog looked smaller than it was at every prior close. Fixing the tool (Phase 83) was the
  precondition for seeing the real state — the milestone that cleared the backlog first had to fix
  the instrument measuring it.
- **A validation strategy written at plan time and never reconciled.** Phase 78's `VALIDATION.md`
  had a full strategy but sat at `status: draft` with `TBD` task ids and an inverted wave↔requirement
  mapping. Reconciling it at close took minutes; leaving it would have been a permanent
  NOT-VALIDATED. Reconcile at phase end, not at milestone close.
- **Requirement text broader than delivered scope.** OPS-16 reads "no real GCP project id in the
  repo" but the delivered guarantee covers 9 deployment-facing files. The narrowing was recorded,
  but the requirement text was never amended to match — so the audit had to carry a warning.

### Patterns Established

- **Runtime sentinel over source pattern-matching** for guard enforcement. A regex can only assert
  what the source looks like; a sentinel asserts what actually ran.
- **`ci-wiring.test.sh` as a meta-suite** — it enumerates every `*.test.sh` on disk and asserts each
  is wired into both workflows plus the README. Adding a suite without wiring it now turns the gate
  red rather than silently orphaning it.
- **Ownership relocation over deletion.** Phase 80 moved static wiring checks out of the
  integration suite into the meta-suite and left an anti-circularity backstop, rather than
  deleting them. The assertion count dropped; coverage did not.
- **Acknowledge vs resolve is a real distinction at close.** 13 inherited artifacts were resolved
  with evidence; 10 backlog items were acknowledged. Conflating the two would have hidden which was
  which.

### Key Lessons

- **Fix the instrument before trusting the measurement.** The backlog "shrank" only after the
  counter stopped lying.
- **A private repo changes the remediation, not the finding.** The OPS-16 residue is in 97 commits;
  scrubbing 40 working-tree files would have looked like a fix while changing nothing. It became a
  dormant seed with a trigger instead of a todo that would have been done wrong.
- **Superseded ≠ violated.** Phase 78's D-14 required a file to stay byte-identical; Phase 80
  deliberately changed it. Recording *which* is the difference between a clean history and a
  phantom regression for the next reader.
- **A test asserting a class exists is not a test that the behavior works.** Carried from Phase 82
  into CLAUDE.md: jsdom has no layout engine, so `truncate`-on-button had to be verified in a real
  browser.

### Cost Observations

- Model mix: opus for planning and orchestration, sonnet for executors, reviewers, verifiers and
  auditors — the standard profile, unchanged.
- The close itself was disproportionately expensive: resolving 13 inherited artifacts and running
  four live browser verifications cost more than several of the phases. Most of that was one-time
  debt from milestones that closed without the visibility 1.11.0's wider scan now provides.

---

## Milestone: v4.1 — Design Consistency, Match Events UX & Guard Extraction

**Shipped:** 2026-08-03
**Phases:** 3 (75–77) | **Plans:** 13

### What Was Built

- **Phase 75 — Table design rollout.** `BrandTable` + `PageShell` extracted *from* the shipped roster and consumed by all seven manager pages; `/matches`, `/tournaments`, and tournament detail restyled onto them with card-stacks below `md`. The open row-tint question resolved to Retuned Pass A; the standings our-team row to tinted+bold. The app's last duplicate matches table deleted via cross-feature `<MatchTable>` reuse.
- **Phase 76 — Match events timeline.** `MatchEventTimeline` makes events read-first for every viewer, surfacing the assists, subs-off, and own/opponent goals the old read-only table dropped. Managers toggle to the grid behind a dirty-discard confirm; the read-only branch deleted. Mobile card-stack plus the codebase's first sticky bottom action bar.
- **Phase 77 — DB import guard extraction.** `scripts/lib/confirm-target.sh` is now the single definition, extracted only after a 77-assertion DB-free suite closed the `db-import-cloudsql.sh` coverage gap. The Phase 74 integration suite passed **unmodified** at 67/0 as the behavior-identical proof.

### What Worked

1. **Extracting shared components *from* shipped, human-approved code rather than ahead of it.** `BrandTable`/`PageShell` were lifted out of the roster after it shipped, then the roster was refactored back onto them with byte-identical output — `PlayerTable.test.tsx` passed unmodified. The abstraction was validated against a real second and third consumer instead of guessed at.
2. **Writing the characterization test before the refactor — v4.0's D-13 lesson, actually applied.** The 77-assertion suite froze the shipped guard's behavior *first*. This gave the extraction a falsifiable proof: the Phase 74 suite passing unmodified. A relaxed assertion would have been evidence of behavior change, not a test to fix.
3. **The manual verification requirement earned its keep.** OPS-12's mandated real Cloud SQL run found a defect no automated suite would have — the completion line named production instead of the actual target. It also hit a guard branch (`no tables found in target database`) that neither bash suite reaches, because both seed a schema first.
4. **Three parallel, genuinely independent tracks.** No shared files between the two UI tracks and the bash track. The integration check later confirmed zero collisions — parallelism here cost nothing in coordination.
5. **Allowing partial adoption of a shared component.** `LeagueStandingsTable` imports `BRAND_TABLE_HEADER_CLASS` but not `BrandTable` — forcing full adoption would have meant a structural rewrite for what was a restyle. Documented as D-11 rather than left as an inconsistency.

### What Was Inefficient

1. **Phase 76 shipped with no `VERIFICATION.md` and nobody noticed until milestone close.** UAT, security, and UI review were all green, which read as "verified." The milestone audit caught it; the verifier then returned 5/5 with no defect — so the cost was a late detour, not rework. But the audit had to score five requirements as orphaned and return `gaps_found` on a milestone that was substantively complete.
2. **Three successive regex tightenings of the anti-re-inlining assertion, each believed complete.** CR-01 fixed whitespace/backtick bypasses; a follow-up found `$(` + newline; the re-audit then found `$(` + interposed token. Each round passed a review. The fourth round was declined in favor of documenting AR-01 — arguably the right call two rounds earlier.
3. **The Nyquist decision from v4.0's retrospective did not stick, for the second milestone running.** v4.0 shipped 2-of-5 phases un-audited and the lesson was written into PROJECT.md. v4.1 then shipped 2-of-3 un-audited.
4. **Only `SUMMARY.md` was being archived from `.planning/research/`.** Four other files (~131 KB) existed in exactly one place, one research pass away from silent overwrite. Caught by a direct question at close, not by any process step.

### Patterns Established

- **Extract-from-shipped**: build it once concretely, get it approved, *then* factor out the shared piece and prove byte-identical output on the original consumer.
- **Characterization-test-first for destructive refactors**: freeze current behavior in assertions before touching the code, and treat a needed assertion change as evidence of a behavior change.
- **Delete the second rendering rather than keep two read paths** (D-14): the edit grid imports `isOpponentGoal` from the timeline instead of re-deriving it, so the two cannot disagree about which events are the opponent's.
- **Document an accepted risk with a concrete revisit trigger** rather than iterating a partial control indefinitely (AR-01: revisit if bash 4+ or `shfmt` becomes available for another reason).

### Key Lessons

1. **The four phase-closure artifacts are independent — passing three proves nothing about the fourth.** UAT asks "does it work for a human," security asks "can it be abused," UI review asks "does it match the contract," verification asks "does the codebase deliver what the phase promised." Phase 76 had three of four and read as complete.
2. **Writing a lesson into PROJECT.md is not a control.** The Nyquist item failed twice in a row despite being documented after the first failure. If it matters, it needs to be a gate somewhere executable — not a reminder in a file that gets read at milestone boundaries.
3. **Static matching over free-form shell is open-ended.** Three tightenings each closed the shape that had just been found and left the next one. The auditor's own conclusion — stop patching, either change enforcement class or document what isn't covered.
4. **A manual verification step is worth its cost precisely where automation can't reach.** Both defects found by hand this milestone (the completion line, the empty-schema branch) were in territory no suite covered.
5. **Archival conventions silently under-cover.** The memory note said "archive SUMMARY.md" and that is exactly what happened for several milestones — while four sibling files accumulated with no archive at all.

### Cost Observations

- Model mix: opus (orchestration, planning, milestone close), sonnet (executors, verifier, integration checker, auditors)
- Notable: the milestone audit's integration checker ran the real gates (`npm run build`, `vitest`, both bash suites) rather than reasoning statically, and its numbers matched the phase SUMMARYs exactly — cheap corroboration that made the later Phase 76 verification's `passed` outcome predictable before it ran.
- Notable: closing the Phase 76 gap took one verifier pass producing one file. Inserting a closure phase — the workflow's default suggestion for `gaps_found` — would have been disproportionate for a missing artifact with no code defect behind it.

---

## Milestone: v4.0 — Product Redesign: Roster, Positions & Match View

**Shipped:** 2026-07-26
**Phases:** 5 (70–74) | **Plans:** 18

### What Was Built

Position vocabulary expanded to 14 codes and centralized to one source per side with independent drift guards; `tournaments.squad_size` (V13) for the 7v7 → 9v9 transition; actual on-pitch role derived at read time from `player_match_position_minutes`. Sketch-first redesigns of `/roster` (maroon-headed table, id-seeded platinum avatars, icon row actions, mobile card-stack) and the match view (centered-score `MatchScoreboard`, status relocated to a header pill). All README screenshots recaptured against a committed synthetic seed, fixing a real PII leak of minors. The carried-forward v3.6 debt item closed: DB-migration scripts integration-tested end-to-end against ephemeral `postgres:16`, CI-gated in both workflows.

### What Worked

- **The sketch-first gate.** Two open-ended visual phases (71, 72) each ran a throwaway HTML mockup to human approval *before* any React, with the approved sketch recorded as the binding contract the implementation plan was checked against. Zero rework on either. This is the pattern to reach for whenever a phase's output is "make it look better."
- **Drift guards that hardcode the canonical list independently on each side.** POS-06's centralization claim was the thing most likely to silently regress, and the guards are non-vacuous by construction — each side asserts against its own copy, so either diverging breaks its own test. Verified at milestone audit rather than assumed.
- **Deferring the guard refactor (D-13).** Phase 74 tested the destructive scripts *byte-for-byte unmodified* and proved it with an empty `git log`. Refactoring in the same phase that first tests something means the test never validates the shipped version. The discipline cost nothing and the extraction is now safely deferred with a real regression net.
- **Asserting on surviving row data, not exit codes.** For the abort-before-`TRUNCATE` case, a non-zero exit cannot distinguish "aborted safely" from "truncated, then failed." Requiring the rows to still be there is what makes it a safety test.

### What Was Inefficient

- **Nyquist audits ran at milestone close instead of phase close.** Two of five phases (70, 73) reached the milestone audit un-audited. Both contained real gaps — Phase 70's POS-05 was entirely untested and its V13 backfill unasserted; Phase 73 had shipped a destructive `TRUNCATE` script with ~12 rejection branches and zero tests, hidden behind a "docs phase" label. Catching these at close meant six test artifacts landing after the milestone was already audited `passed` once.
- **Two orchestrator predictions were wrong, and both would have cost coverage.** The V13 backfill test was called "likely infeasible" (Flyway's Java `target()` API handles it cleanly), and Phase 73 was predicted to resolve "mostly manual-only" (it contained the milestone's least-audited safety-critical code). Both were overruled by the user, correctly.
- **Bookkeeping drift across phase closures.** `phase.complete` reported success while updating only the ROADMAP progress table, leaving the checkbox unflipped. PROJECT.md was missing Validated entries for Phases 70 and 73 — their own transitions skipped them. Both were found and fixed at Phase 74 closure; had they not been, the milestone audit would have reported orphans.

### Patterns Established

- **`assert_ephemeral_target(url)`** — a pre-destructive guard that queries the **live connection** and never parses the URL string, requiring a `COMMENT ON DATABASE` marker that `pg_dump --data-only` cannot carry. Copy verbatim for any future destructive-script harness.
- **`state_signature(url)`** — row counts + `max(id)` + sequence `last_value` + a named field, joined. Catches duplicate-append (moves `max(id)`) and partial-truncate (moves counts) that a bare row count misses.
- **Testing a guard that calls `exit 1`** — invoke in a subshell, capture the code, then grep the guard's own stderr to prove it rejected for the *right* reason.
- **`mktemp -d` subshell isolation** for scripts that write to CWD.
- **Positive assertions for PII guards** — a denylist test would have to commit the very names it guards against. Assert the synthetic roster is present instead.

### Key Lessons

1. **A guard called only on its happy path is untested, no matter how many times it runs.** `assert_ephemeral_target` was invoked at 9 sites and passed every time — all against legitimate targets, so the abort branch never executed. A refactor could have disarmed it with every assertion still green.
2. **Security review and coverage review ask different questions.** The security audit examined that same guard closely, scrutinized its mid-execution amendment, and passed it — then the Nyquist audit found it had no rejection test. "Is this correct?" and "is this protected from regression?" need separate gates.
3. **A success criterion can be written against a repo state that no longer exists.** SC-3's "the CI backend job" assumed a topology two milestones stale; satisfying it literally would have left the primary deploy path ungated.
4. **A "docs phase" label can hide safety-critical code.** Phase 73's real risk was a destructive seeding script, not the screenshots.

### Cost Observations

- Model mix: opus (orchestration, planning), sonnet (executors, auditors, checkers)
- Notable: the milestone audit was re-run after closing the Nyquist gaps, but the integration check was **carried forward rather than re-derived** — `git diff` proved zero implementation files had changed between runs, so re-spawning the checker would have re-derived an identical 8/8 at full cost. Worth doing whenever a re-audit follows test-only changes.

---

## Milestone: v3.6 — Cloud-Primary Transition & Architecture Docs

**Shipped:** 2026-07-16
**Phases:** 4 (66–69) | **Plans:** 4

### What Was Built
- Phase 66: renamed the Railway workflow (`ci.yml` → `ci-railway.yml`, `name: Railway CI/CD`) and dropped its `on.push` trigger so both platforms deploy `workflow_dispatch`-only; repositioned the README so Cloud Run reads as the primary target and Railway a maintained secondary. (CD-01/02/03)
- Phase 67: added the reverse Cloud SQL → Railway data-copy direction (proxy exporter + direct-psql importer), `git-mv`'d `db-export.sh` → `db-export-railway.sh`, and hardened both prod-target imports with a type-to-confirm guard (`TARGET_DB` derived from the connection URL); `DB-MIGRATION.md` bidirectionally restructured. (OPS-09)
- Phase 68: replaced the single stale `futbold-arch` diagram with a three-diagram set (platform-agnostic logical + Google Cloud + Railway), each an editable Excalidraw source + rendered PNG embedded in the correct README section. (DIAG-01/02/03)
- Phase 69: formally closed the two carried-forward Phase 58 null-date UAT items as test-covered — documentation/verification only, backed by a fresh green frontend suite run. (DEBT-01)

### What Worked
- **Sequencing the one soft dependency (68 → 66) explicitly** — landing the README repositioning before the diagram embeds meant the diagrams dropped into stable sections instead of fighting a concurrent rewrite; the integration checker confirmed the embeds sit under exactly the headings Phase 66 established.
- **`git mv` for both renames** (`ci.yml`, `db-export.sh`) preserved unbroken history back to the original creation commits, verified via `git log --follow` — no delete+recreate churn.
- **A clean 3-source requirements cross-reference** (VERIFICATION status + SUMMARY frontmatter + traceability table) made the milestone audit fast and unambiguous: 8/8 satisfied, 0 orphans, with the SUMMARY `requirements-completed` frontmatter present on every phase.

### What Was Inefficient
- **All script verification was static-only** (`bash -n` + grep + git) by deliberate scope decision — live runs perform a destructive `TRUNCATE` against prod. Correct call, but it leaves a real coverage gap that only an ephemeral-Postgres integration test can close; that test was captured as a deferred todo rather than built this milestone.
- **PNG rendering fell back to manual excalidraw.com export** because browser automation of the app proved unreliable — a documented fallback, but it means the diagram-render step isn't reproducible in CI.

### Patterns Established
- **Type-to-confirm guard for destructive prod-DB ops** — derive the target DB name from the live connection URL (`sed` on `${URL}`) and require the operator to type it, beyond a y/N; reserve plain y/N for non-prod (local) targets.
- **A docs/ops/CI milestone still earns a full audit** — even with zero application code, the integration checker's value is cross-artifact coherence (no stale `ci.yml` refs, no dangling diagram assets, diagram claims matching deploy reality), not code wiring.
- **Nyquist is legitimately N/A when a milestone changes no runtime surface** — record it explicitly rather than flagging missing VALIDATION.md as a gap.

### Key Lessons
- When a phase's verification is intentionally static-only because a live run is destructive, log the resulting coverage gap as a first-class deferred item at close — don't let "verified passed (static)" quietly stand in for "tested."
- Front-loading the SUMMARY `requirements-completed` frontmatter per phase pays off at milestone close: the audit's status-determination matrix resolves cleanly instead of requiring manual back-fill.

### Cost Observations
- Small, low-risk milestone (docs/ops/CI). Executed largely inline; the only subagent spend was one `gsd-integration-checker` (sonnet) at close. No application-code review/regression cycles were needed.

---

## Milestone: v3.5 — Cloud Cost Finalize & Tournament Polish

**Shipped:** 2026-07-12
**Phases:** 3 (63–65) | **Plans:** 3

### What Was Built
- Phase 63: LEAGUE tournament detail pages lead with the League Standings table above Matches (CUP order unchanged); empty-state copy cleanup; RTL section-order regression test. (UX-08)
- Phase 64: collapsed the README → backend/README → CLOUD-RUN-SETUP two-hop runbook chase to a single hop from the root README. (DOC-09)
- Phase 65: measured always-warm cost (deploy-free `min-instances=1` window) at ~$0/mo (free-tier-absorbed; ~$2–3/mo steady-state) and — on the user's decision — kept the backend warm instead of reverting, pinning `--min-instances=1` in both deploy files. (RUN-04)

### What Worked
- **Date-gating the measurement phase** paid off: sequencing Phase 65 last let the 63/64 docs/UI work proceed while the billing window elapsed, and keeping the window deploy-free finally produced a clean read after prior botched attempts.
- **Surfacing the keep-warm fork at the checkpoint** (a parked memory flagged it) turned a rote record-only phase into the right ops decision — the measured cost made the original Scenario-B-framed "keep scale-to-zero" reasoning obsolete.
- **Human-input gate** for the billing figures worked exactly as intended — the headless path couldn't fabricate numbers, and the actual data (a $0 read) reshaped the outcome.

### What Was Inefficient
- The original plan's threat model + verify gate assumed docs-only ("only CLOUD-RUN-COST.md changes"), which the keep-warm deviation invalidated mid-execution — requiring retroactive reconciliation (SECURITY T-65-03, REQUIREMENTS scope-deviation note, this audit). A phase whose decision is genuinely open at a checkpoint should scope its threat model / verify gate for both branches up front.

### Patterns Established
- **Persist a Cloud Run autoscaling setting by editing BOTH deploy files in sync** (`scripts/deploy-cloudrun.sh` + `ci-cloudrun.yml`) — otherwise the next `workflow_dispatch` silently reverts it.
- **Short measurement windows read low because monthly free tiers absorb them** — record the steady-state floor alongside the measured delta so the number isn't misread.

### Key Lessons
- When a phase is scoped "record-only" but the record could flip a decision, treat the decision as a first-class checkpoint output — pre-authorize the scope expansion (deploy-file edits, decision reversal) so the deviation is clean rather than retrofitted.
- A milestone audit earns its keep even on a 3-phase docs milestone: here it caught that two Out-of-Scope items had shipped, forcing an honest reconciliation of the scope docs.

### Cost Observations
- Small milestone; executed largely inline (orchestrator-driven) rather than via parallel subagents, since Phase 65 hinged on a human-input gate and a live decision. Low subagent spend.

---

## Milestone: v3.4 — Tech Debt & Sharing Explorations

**Shipped:** 2026-07-05
**Phases:** 4 (59–62) | **Plans:** 14

### What Was Built
- Phase 59: `CsvParser` guard-then-parse + `parseIntOrThrow` closes every raw-500 path (score/sub/numeric-cell) → descriptive 400. (IMPT-11, IMPT-12)
- Phase 60: hierarchical `queryKeys` factory as the single source for all 22 cache-key paths, 28 parity tests, ESLint guardrail banning raw array-literal keys. (DX-01)
- Phase 61: client-side `html-to-image` card export (card-only, `pixelRatio: 3`, `cacheBust: true`), shared `slugify`, adaptive mobile-share/desktop-download; scoped prod R2 CORS. (SHARE-01)
- Phase 62: fully client-side share-link QR (`qrcode.react`, 180px, ECC-M, 4-module quiet zone) + Download-QR PNG; token never leaves the browser. (SHARE-02)

### What Worked
- The milestone-audit integration checker traced each requirement end-to-end in code (CSV 400 chain parser→service→handler→frontend; queryKeys factory adoption by the later Phase 62; shared `slugify` across both share features) rather than existence-checking — high-confidence "5/5 wired, 3/3 flows" verdict.
- Running `/gsd-ui-review` on the tiny QR surface caught a genuine **functional** bug (zero quiet zone → printed QR can fail to scan), not just aesthetics — worth running even for small UI.
- The exploratory short-URL item resolved cleanly to **declined** (research showed shortening solves a non-problem; QR covers the real need) — the "research → go/no-go" milestone framing worked.

### What Was Inefficient
- `gsd-sdk query commit --files` failed with a `pathspec did not match` error on **every** commit that included a new/untracked file (CONTEXT/PLAN/SUMMARY/SECURITY/audit docs) — fell back to plain `git add && git commit` throughout. New recurring friction (memory: `gsd_commit_helper_untracked_files`).
- The premature phase-complete anti-pattern recurred: `roadmap.update-plan-progress ... complete` rolled the ROADMAP phase checkbox to `[x]` before verification ran; had to revert and re-mark only after UAT + secure-phase passed.
- `milestone.complete` again extracted noisy accomplishments (mid-summary fragments like "Task 1 —", "1. [Rule 3 - Blocking issue]") — MILESTONES.md entry rewritten by hand (same failure in v3.1/v3.3 retros; still unreliable).
- The 62 summaries used a non-canonical `requirements:` frontmatter field instead of `requirements-completed:`, which would have false-flagged SHARE-02 "partial" in the audit — fixed during the audit.

### Patterns Established
- **Rounded-card image export** needs BOTH a transparent background AND `style: { boxShadow: 'none' }` on the html-to-image clone — an opaque bg paints the corner triangles black, and the drop shadow then bleeds through transparent corners (light-top/dark-bottom grey). Discovered post-UAT from a user report.
- **Client-side QR** = `qrcode.react` SVG mode + `XMLSerializer` → off-screen canvas → PNG; always set a `marginSize` (quiet zone) for print scannability.
- The plan decision-coverage gate only scans plan front-matter (`truths`/`must_haves`), so `D-NN` ids must be cited there (recurring, per memory).

### Key Lessons
- Export-fidelity edge cases (rounded corners + drop shadow) aren't caught by jsdom unit tests — they surfaced only from a user viewing the real PNG. Real-artifact eyeballing remains necessary for canvas/image features.
- UI review earns its keep on functional-adjacent visual defects (quiet zone), not just brand polish.

### Cost Observations
- Model mix: planner opus, executor/checker/verifier/auditor/reviewer sonnet.
- 4 phases, 14 plans; two pure-frontend (60, 62), one full-stack-ish frontend+infra (61), one backend (59). Single long session for Phases 61 (prior) + 62 + milestone close.

---

## Milestone: v3.3 — Player View Fixes & Polish

**Shipped:** 2026-07-01
**Phases:** 3 (56–58) | **Plans:** 7

### What Was Built
- Phase 56: token-scoped `/api/player/{token}/seasons` + `/tournaments` endpoints (delegating to the manager `StatsService`/`TournamentService`) so token viewers can use the card filters without a `/login` bounce; frontend 401-redirect exemption generalized to `/api/player/{token}/*`; distinct invalid-token message via a three-way error branch. (AUTH-06, AUTH-07)
- Phase 57: Card-first player detail with a labeled Stats/Card toggle and Match History on its own collapsible control; `MatchHistoryTab` penalty scores via the shared `formatMatchScore`. (UX-07, CUP-07)
- Phase 58: shared `SortableHeader` (button-in-th + `aria-sort`) making sort headers keyboard-operable across Match/Tournament/Player/Aggregate-stats tables; null-date rows sort deterministically last. (A11Y-01, SORT-01)

### What Worked
- The regression framing paid off: Phase 56 was scoped precisely as a v3.2 fallout (the global 401 redirect bounced token card filters), and reusing the manager services via thin token-auth entry points avoided a duplicated codepath — the explicit "no parallel token codepath" Out-of-Scope line held.
- The milestone audit caught the one real gap the phase gates couldn't: A11Y-01 named "stats" tables but Phase 58 deliberately scoped only Match/Tournament/Player (CONTEXT.md D-05), so every phase passed its own verification while the milestone requirement was only partially met. The gap was closed inline (e8cdb73, AggregateStatsTable) before archive.

### What Was Inefficient
- The sandbox blocked the Phase 56-01 executor's persistence steps; the orchestrator had to part-recover the plan inline (a recurring GSD-executor-permissions friction on this box, per CLAUDE.md).
- `milestone.complete` again extracted poor/empty accomplishments ("MatchTable.tsx:") from SUMMARY one-liners — the MILESTONES.md entry was filled in manually (same failure noted in the v3.1 retrospective; the one-liner parse is still unreliable).
- Two Phase 58 UAT scenarios were untestable via the manual UI (a dateless match isn't creatable — Date is a mandatory form field; nulls arrive only via CSV/external import), leaving them `blocked` and relying on automated coverage. The related CSV null-date crash surfaced during UAT and was fixed (f59ec17: descriptive 400 instead of a 500).

### Patterns Established
- `SortableHeader` (button-in-th + `aria-sort`) is now the app-wide sortable-header contract; raw-`<table>` tables (AggregateStatsTable) mirror it inline rather than refactoring structure.
- `sortDescFirst: true` is required on `accessorFn` date columns (TanStack v8 only auto-infers direction for `accessorKey`) — carried forward as a codebase gotcha.
- Requirement text that enumerates surfaces ("stats, matches, tournaments") must be reconciled against the phase's own scoping decisions at audit time — a phase can pass while a milestone requirement is partial.

### Key Lessons
- Milestone-level audits are worth running even when every phase is green: cross-phase requirement wording (A11Y-01 "stats") is exactly the kind of gap invisible to per-phase verification.
- Stale REQUIREMENTS.md bookkeeping recurs (AUTH-06/07 left "Pending" after passing UAT) — reconcile checkboxes/traceability against VERIFICATION.md before archiving.

### Cost Observations
- Model mix: planner opus, executor/checker/verifier/auditor sonnet.
- 3 phases, 7 plans, ~75 commits since v3.2; one backend phase (56), two pure-frontend (57, 58).

---

## Milestone: v3.1 — Deployment Doc Fixes

**Shipped:** 2026-06-25
**Phases:** 2 (53–54) | **Plans:** 2

### What Was Built
- Phase 53: opt-in `VIEWER_USERNAME`/`VIEWER_PASSWORD` documented across 7 surfaces and wired into the Cloud Run deploy pipeline (`--set-secrets`) with a "create the secret first" prerequisite.
- Phase 54: `docs/CLOUD-RUN-COST.md` corrected — scenarios reordered A→B→C→D, GCP Console steps point at the real "Startup CPU boost" checkbox, and the §8 flag block reflects Scenario D semantics.

### What Worked
- Tight, well-fenced CONTEXT.md (exact line anchors + locked decisions D-01..D-04) made Phase 54 a clean single-plan, single-wave execution — no replanning, plan-checker passed first iteration, verifier passed 8/8 first try.
- Running the code-review gate even on a doc-only phase caught a real contradiction (CR-01: intro line still pinned always-warm to `--no-cpu-throttling`), which was fixed before verification rather than shipping stale.
- The milestone audit's cross-phase check earned its keep: it confirmed Phase 54's factual claims about the deploy files still held after Phase 53's `--set-secrets` edits.

### What Was Inefficient
- The UI-SPEC gate false-positived on Phase 54 ("UI" matched the GCP *Console* UI in the doc, not app frontend) — required orchestrator judgment to skip.
- `milestone.complete` extracted empty accomplishments ("One-liner:") — the SUMMARY one-liner field wasn't parsed; MILESTONES.md entry was filled in manually.
- SUMMARY `requirements_completed` frontmatter was empty `[]` for both phases, forcing the audit to rely on VERIFICATION.md + traceability table instead of the 3-source cross-reference as designed.

### Patterns Established
- For doc-only phases: UAT = read the file and confirm observable facts; "threats_open: 0" via the plan-time threat-model short-circuit (no auditor spawn needed).

### Key Lessons
- Even documentation milestones benefit from the full gate chain (review → verify → secure → audit) — the gates are cheap on a doc phase and the review gate caught a genuine accuracy bug.

### Cost Observations
- Model mix: planner opus, executor/checker/verifier/auditor sonnet.
- Small milestone: 2 doc-only phases, ~12 commits total.

---

## Milestone: v3.0 — Viewer Access & Cup Penalties

**Shipped:** 2026-06-23
**Phases:** 3 (50–52) | **Plans:** 11

### What Was Built
- Read-only **viewer role** (Phase 50): optional env-var account with `ROLE_VIEWER`, writes blocked at the API (Spring Security → 403) and hidden in the UI via a single `useCanWrite()` gate, Import route-guarded, "Read-only" nav badge.
- **Cup penalty shootouts** (Phase 51): V12 penalty columns, penalty-aware result derivation, live-on-tie entry with Zod validation, "2 (4) – 2 (3)" notation across detail/table/history/bracket with winner highlight.
- **Full-roster /cards + direct player route** (Phase 52): all active players in the grid with a distinct empty-state cue, deactivated excluded, manager-only "Deactivated" badge, deactivated-resolvable `/players/:id` via session and token, locked by a regression IT.

### What Worked
- **Scout-then-scope on Phase 52.** The CONTEXT phase flagged that most of the work was already implemented ("verify + two small gaps, not a rebuild") and explicitly called out a stale STATE.md note. That framing kept the plans lean (3 plans, mostly verify tasks) and avoided a needless rebuild.
- **Pattern-mapper caught a real wiring bug before it shipped.** It found that `PlayerViewDto.PlayerInfo` carries no `active` field, so the badge had to gate on `playerQuery.data.active`, not the stats DTO — and this corrected a stale line in the UI-SPEC. A pre-execution agent prevented a runtime bug.
- **Per-phase gate sequence held.** Every phase ran plan-check → execute → goal-backward verify → UAT → secure-phase. Phase 52's verifier returned `human_needed` for one visual item; UAT confirmed it; secure-phase closed 9/9 threats. No gate was skipped.

### What Was Inefficient
- **Executor pre-flips ROADMAP to Complete** before verification (known issue `feedback_executor_premature_phase_complete`) — required a manual revert to "Needs Review" until UAT + security passed.
- **gsd-security-auditor wrote `SECURITY.md` without the phase prefix**, which doesn't match the `*-SECURITY.md` detection glob — needed a `git mv` to `52-SECURITY.md` (now captured as a recurring fix-up memory).
- **summary-extract one-liners were unusable** at milestone close (returned `"One-liner:"` headers), so the MILESTONES.md accomplishments had to be rewritten by hand.

### Patterns Established
- Single `useCanWrite()` hook as the one source of truth for write-control visibility (role-gating threaded from one place).
- Penalty-aware result derivation in the service layer (a decided knockout is never a "Draw"); equal-penalty rejected server-side.
- Empty-state vs real-zero distinction keyed on `appearances === 0` (a player who appeared but scored 0 still shows real zeros).

### Key Lessons
- A cheap scouting pass in CONTEXT that says "this is mostly already built" is worth more than a thorough plan — it changes the whole shape of the phase.
- Pre-execution agents (pattern-mapper) earn their cost when they catch a data-contract mismatch the plan would otherwise encode as a bug.

### Cost Observations
- Model mix: planning/orchestration on opus; executors, researchers, checker, verifier, auditor on sonnet.
- Phases small and independent (50/51/52 had no cross-dependencies) — verify-heavy Phase 52 was the cheapest.

---

## Milestone: v2.9 — Ops Docs & Local DB Migration

**Shipped:** 2026-06-19
**Phases:** 3 (47–49) | **Plans:** 3

### What Was Built
- **Phase 47:** `docs/CLOUD-RUN-COST.md` Scenario D (warm-but-throttled `min-instances=1 --cpu-throttling`) + a runnable always-warm cost-experiment appendix.
- **Phase 48:** local Postgres import path — `scripts/db-import-local.sh` (no proxy/ADC, `LOCAL_DATABASE_URL` w/ localhost default), `db-import.sh`→`db-import-cloudsql.sh` rename, dual-target `docs/DB-MIGRATION.md`.
- **Phase 49:** default date-descending sort + clickable sort headers on `/matches` and `/tournaments`, with per-table unit tests.

### What Worked
- Tight discuss→plan→execute loops on small, well-scoped phases. CONTEXT.md pinned the exact analog to mirror (`db-import.sh` for 48, `AggregateStatsTable.tsx` for 49), so research was justifiably skipped on all three.
- Per-phase code review caught a real regression: Phase 48 CR-01 (the destructive-TRUNCATE prompt hardcoded the target host while `LOCAL_DATABASE_URL` was overridable) was fixed before completion.
- Phase 49's discuss step surfaced that MatchTable's default sort was *already* correct, narrowing the change to clickable headers + TournamentTable's default.

### What Was Inefficient
- The decision-coverage gate is a literal token matcher over specific plan sections; both phases needed a small adjustment (cite `D-NN` in `truths`; tag the no-op D-05 `[informational]`) before it passed. Worth knowing the gate only scans frontmatter `must_haves`/`truths`/`objective` + matching body headings.
- SUMMARY.md `requirements_completed` frontmatter came through empty for 48-01 and 49-01 — required a manual MILESTONES.md accomplishment fix at close.

### Patterns Established
- Clickable sort headers are now a 3-table convention (AggregateStatsTable + MatchTable + TournamentTable) — `getCanSort()`/`getToggleSortingHandler()`/`getIsSorted()` with `↑`/`↓`.
- Ops scripts split by target: `db-export.sh` (shared) + `db-import-cloudsql.sh` + `db-import-local.sh`; env-var-with-default for the fixed local DB creds.

### Key Lessons
- Mirroring an already-shipped in-app pattern is a strong reason to skip both research and UI-SPEC for a frontend phase.
- Advisory code-review findings that propagate a pre-existing pattern (e.g. sort-header a11y) belong in a dedicated follow-up phase, not scope-crept into the current one.

### Deferred (tracked in v2.9 audit)
- RUN-04 measured-cost placeholder (awaits live experiment); sort-header a11y (WR-01); null-date sort ordering (WR-03).

---

## Milestone: v2.8 — Filters & Cloud Ops Cleanup

**Shipped:** 2026-06-17
**Phases:** 3 (44–46) | **Plans:** 6 | **Timeline:** 2026-06-13 → 2026-06-17

### What Was Built
- Multi-select filtering across all four stats/card surfaces with combined totals (backend JPQL IN-clause aggregation + per-player weighted %Min, no double-counting) and a reusable `MultiSelectDropdown` (Phase 44).
- Cloud Run cost re-estimate doc — scale-to-zero (~$0/mo) vs always-warm (~$44.71/mo); decision: keep `min-instances=0` (Phase 45).
- Standalone GCP setup runbook `docs/CLOUD-RUN-SETUP.md` + README pointer; corrected DB-creation mechanism, password-rotation runbooks (Phase 46).

### What Worked
- **Grounding docs in execution records.** Phase 46 corrected stale psql DB-creation steps by anchoring to `36-02-SUMMARY.md` (the actual gcloud-sql commands run during bootstrap) rather than memory — caught and fixed a real inaccuracy.
- **Decision rule held under a surprising result.** Phase 45 research found the warm premium (~$44.71/mo) was ~4.5× the locked ~$10/mo bar; the pre-agreed D-03 rule cleanly produced "don't apply" without re-litigation.
- **Code review + human UAT caught real defects late.** Code review flagged a BLOCKER in the Phase 46 runbook (false "you'll be prompted for the password" → empty-password user); UAT surfaced two more (hardcoded project id, missing GitHub Actions vars/secrets). All fixed before milestone close.

### What Was Inefficient
- The decision-coverage gate required a manual plan edit in Phase 45 (planner used parenthetical `(D-01)` prose; gate only matches bare `D-NN` ids in must_haves) — fixed by instructing the planner explicitly in Phase 46.
- Spurious UI/AI gate keyword matches on docs phases ("reqUIrements", "embedding the runbook") needed manual override each time.

### Patterns Established
- For setup/ops docs: parameterize tenant identifiers and document every external prerequisite (GitHub repo vars/secrets) with CLI + browser steps — captured as a feedback memory.
- Doc-only phases: skip research, skip pattern-mapper, treat regression/schema gates as N/A; rely on grep-based acceptance criteria + code-review-as-doc-review + human UAT.

### Key Lessons
- A documentation phase still benefits from code review and UAT — the highest-severity find of the milestone (empty-password runbook bug) was in a Markdown file.
- "Document what was actually done" beats "document the plan" — the execution SUMMARY is the ground truth for ops runbooks.

### Cost Observations
- Model mix: planning on opus; researcher/executor/checker/verifier/reviewer subagents on sonnet.
- Two of three phases were pure documentation; worktree isolation + verifier overhead is heavy for single-doc phases but kept the process uniform.

---

## Milestone: v2.6 — Documentation & Card Redesign

**Shipped:** 2026-06-08
**Phases:** 3 (39–41) | **Plans:** 6 | **Commits:** 65 | **Timeline:** 2026-06-01 → 2026-06-08 (7 days)

### What Was Built

1. Developer onboarding docs — `frontend/.env.example` as single onboarding template; root README with Configuration section + GCP Cloud Run section; `frontend/README.md` with Railway + GCR env var tables; `backend/README.md` with 12-var unified table and GCP Cloud Run runbook
2. Throwaway HTML card design mockup (`mockup/card-design-phase40.html`) — two-state comparison (image vs. fallback), dark maroon + platinum palette, frosted glass stats panel; human-approved before React code touched
3. PlayerTradingCard full rewrite — 3-layer absolute stack, `VITE_CARD_TEMPLATE_URL` background/fallback, platinum `#b8b8c8` palette replacing yellow-gold, frosted-glass stats panel replacing SVG wave, text-shadow on name and jersey number; UAT 6/6 passed
4. `VITE_CARD_TEMPLATE_URL` wired end-to-end across all 7 build/deploy paths (README, frontend/README, RAILWAY-SETUP, ci-cloudrun.yml, Dockerfile, docker-compose.yml, deploy-cloudrun.sh)

### What Worked

- **Mockup-first gate (Phase 40).** Building a throwaway HTML mockup before touching React locked all CSS values before a single component line was written. Phase 41 porting was mechanical — no design decisions made during implementation, no iteration. The HTML mockup was also a useful reference during code review to verify values matched.
- **7-day milestone pace.** 3 phases, 6 plans, 61 files, 65 commits in 7 days. Documentation + a focused UI redesign is a naturally scoped milestone — concrete deliverables, clear done state.
- **Phase 39-02 root README option A bug caught.** The `cp` command was missing the `frontend/` prefix. Phase 39 verification caught it. Verification prevents docs from shipping with broken onboarding steps.
- **VITE_CARD_TEMPLATE_URL end-to-end wiring commit (95e2ca5).** Phase 41 added the var to all 7 downstream config files in a single commit. Clean artifact — one commit, all config surfaces updated.

### What Was Inefficient

- **Root `.env` local file gap.** Phase 39 Plan 01 Task 3 was to delete the root `.env` file. The SUMMARY claimed it was "already absent." The verifier caught it (14/15). The file was gitignored so it had no impact, but the SUMMARY claim was false — a gap between what the agent said it did and what it actually did. Should have verified the deletion in the same task execution.
- **REQUIREMENTS.md stale checkboxes.** CARD-11 through CARD-14 remained `[ ]` unchecked after Phase 41 completed. Requirements should be marked in the same commit that delivers the work — not left for milestone close to clean up.

### Patterns Established

- **Throwaway HTML mockup before UI component rewrite** — locks design decisions before code; cheaper to iterate on HTML than React; creates a reference spec for verification
- **Module-level const for Vite env vars in components** — `const cardBgUrl = import.meta.env.VITE_CARD_TEMPLATE_URL as string | undefined;` at module top-level, not in component body
- **3-layer absolute-position card shell** — `position: relative` container; Layer 0 bg (z:0), Layer 1 overlay (z:1, conditional), Layer 2 content (z:2)
- **`--env-file frontend/.env.local` pattern** for docker-compose — Docker Compose v5.1.1 rejects top-level `env_file`; CLI flag is the correct workaround

### Key Lessons

1. **Verify deletions in the task that performs them.** A task that says "delete X" should `test -f X` in its acceptance criteria. Don't rely on the SUMMARY's self-report — the verifier found this gap.
2. **Mark requirements at ship time.** CARD-11–14 should have been marked `[x]` in REQUIREMENTS.md in the same commit as the implementation. Leaving checkbox updates for milestone close creates a stale data window.
3. **Documentation phases benefit from Wave 2 blocking.** Phase 39's wave structure (Wave 1: env file cleanup → Wave 2: all READMEs) meant all README authors had the correct `--env-file` pattern before writing. No rework.

### Cost Observations

- Sessions: ~4 sessions across 7 days (audit, documentation phase, design mockup, React implementation)
- Notable: Phase 41 implementation took ~25 minutes (SUMMARY), which reflects the value of the Phase 40 design gate — no UI iteration during implementation

---

## Milestone: v2.5 — Cloud Run & Bug Fixes

**Shipped:** 2026-06-01
**Phases:** 4 (35–38) | **Plans:** 8 | **Commits:** 91 | **Timeline:** 2026-05-04 → 2026-06-01 (27 days)

### What Was Built

1. PlayerTradingCard BUG-03/04/05 fixed: token discriminant in queryKey, `enabled: !isControlled` on secondary queries, `isFetching` opacity-50 dim on tab switch — with 6 TDD behavior tests
2. GCP infrastructure bootstrapped: Cloud Run, Artifact Registry, Cloud SQL, Secret Manager APIs; WIF keyless auth for GitHub Actions; Cloud SQL db-f1-micro Postgres 16 instance; domain ownership verified
3. Full stack deployed to Cloud Run: Spring Boot backend with 9 Secret Manager secrets + Cloud SQL JDBC connector; React/Nginx frontend with envsubst PORT injection; Flyway V1–V11 applied to fresh Cloud SQL
4. Custom domains mapped via `gcloud beta run domain-mappings` with GCP-managed TLS; CORS updated; full app verified at custom domains
5. GitHub Actions `workflow_dispatch` workflow (`ci-cloudrun.yml`) — WIF auth, build+push+deploy both services — independent of Railway `ci.yml`

### What Worked

- **WIF (keyless auth) worked cleanly.** No stored service account keys in GitHub secrets. Short-lived OIDC tokens exchanged for GCP access tokens. The attribute condition pinning to the exact repo is a simple, effective security control.
- **Bootstrap script as executable artifact.** `scripts/bootstrap-gcp.sh` with `set -euo pipefail` gave confidence that GCP prerequisites were fully and reproducibly set up. Fail-loud beats silent success.
- **Phase 35 fixed bugs with TDD.** Writing 6 failing tests first (cache key isolation, controlled-mode suppression, isFetching dim) then making them pass gave a crisp validation signal — no manual UI testing needed for correctness.
- **`--platform linux/amd64` in deploy script.** Encoding this in the script (not just known in someone's head) prevented a subtle Apple Silicon pitfall before it could cost time.

### What Was Inefficient

- **D-07 envsubst reversal.** Phase 37-01 introduced `nginx.conf.template` + envsubst CMD for Cloud Run's dynamic PORT. This pattern then caused Railway 502s (Railway and Cloud Run disagree on PORT semantics). Phase 37-01 was effectively reverted — the nginx.conf.template was created but the `--port=80` flag was added to Cloud Run deploys instead. The root cause was not verifying Railway behavior before committing to a dynamic-port pattern.
- **`futbold-deployer` missing `serviceAccountUser` binding on `futbold-runtime`.** The bootstrap script never granted this IAM binding. Discovered during Phase 38-02 when the frontend deploy failed. The bootstrap script's IAM section didn't enumerate all cross-SA bindings.
- **Frontend `--service-account` not in original deploy script.** Same root cause as above — the deployer SA's trust relationship with the runtime SA was incomplete. Required a fix commit to both `deploy-cloudrun.sh` and `ci-cloudrun.yml`.

### Patterns Established

- **`gcloud beta run domain-mappings`** — non-beta track fails; use beta for domain mapping commands
- **`--platform linux/amd64`** required in Docker build on Apple Silicon for Cloud Run targets
- **WIF attribute condition:** `attribute.repository == 'owner/repo'` pins keyless auth to exact repo
- **Secret version pin (`:1`)** in `--set-secrets` prevents rotation-induced auth failures
- **`nginx.conf` static port 80 + `--port=80` on Cloud Run** — do NOT use envsubst/dynamic PORT on Railway; encode `--port=80` in Cloud Run deploy commands instead (CLAUDE.md D-07 reversal)

### Key Lessons

1. **Verify cross-platform behavior before committing to a port-injection pattern.** Railway and Cloud Run handle PORT differently. A 5-minute test of both platforms before implementing envsubst would have prevented the Phase 37-01 reversal.
2. **Enumerate all IAM bindings in bootstrap scripts.** Cross-SA `serviceAccountUser` bindings are easily overlooked — they're asymmetric (A grants actAs on B, not automatically mutual). List all expected bindings and verify each in the script.
3. **Phase 35 TDD approach was the right call for bug fixes.** Writing tests that encode expected behavior (cache isolation, network suppression, loading feedback) gives a clean regression guard — especially valuable for a component used in 3 different contexts.

### Cost Observations

- Sessions: ~8 sessions (discuss, plan, execute ×4 phases, plus verification and retrospective)
- Notable: Phase 36 (GCP bootstrap) was the most manual phase — all infrastructure tasks, no automated verification. Phase 37-01 reversal added a fix cycle that could have been avoided with cross-platform PORT testing.

---

## Milestone: v2.4 — Cards UI Polish

**Shipped:** 2026-05-04
**Phases:** 2 (33–34) | **Plans:** 2 | **Commits:** 32 (including planning docs)

### What Was Built

1. AppNav globally sticky (`sticky top-0 z-20`) — filter bar on /cards docks flush below nav at all breakpoints
2. PlayerTradingCard enlarged — photo 144px → 176px, icons 13→20px, stat numbers text-xl→text-2xl, labels text-xs→text-sm, padding py-1.5→py-3, badge fonts tuned (primary 14→18px, secondary/tertiary 11→15px)

### What Worked

- **Minimal surgical fixes** — Phase 33 was a single-line CSS change; Phase 34 touched one component file. Scoping tightly to the symptom (sticky behavior broken, card undersized) avoided scope creep and kept execution fast.
- **Controlled human verify checkpoints** — Phase 34 used a Task 3 human-gated checkpoint mid-execution to tune font balance iteratively. The checkpoint caught a visual imbalance (`text-3xl` too large relative to badge fonts) before it shipped. Deviation was captured in SUMMARY and AUDIT — clean paper trail.
- **Single-component reach** — both /cards and /players/:id benefit from Phase 34 changes automatically because they share PlayerTradingCard. No duplication, no divergence risk.

### What Was Inefficient

- **Pre-existing query bugs not caught earlier** — SUMMARY for Phase 34 captured pre-existing PlayerTradingCard query bugs as todos. These were always there but only surfaced during this close look at the component. Could have been caught at v2.3 close.
- **Stat number deviation required re-documentation** — the text-3xl → text-2xl pullback is recorded in three places (SUMMARY decisions table, SUMMARY one-liner, AUDIT) with slight inconsistency. A single source of truth for deviations would be cleaner.

### Patterns Established

- `sticky top-0 z-20` on the root layout nav — always prepend (don't reorder) to preserve specificity
- z-layer vocabulary: AppNav z-20, filter bars z-10, Radix overlays z-50 — keep this hierarchy consistent
- Human visual balance checkpoint mid-task for iterative UI tuning — works well for typography changes where "correct" is subjective

### Key Lessons

- For layout stickiness bugs, the fix is almost always on the wrong ancestor. Check the nav/container first, not the sticky element.
- Typography is subjective — plan the target sizes but build in a human-gated tuning checkpoint. It always needs iteration.
- Small milestones (2 phases, 2 files changed) close fast. The overhead is in planning docs, not implementation.

### Cost Observations

- Sessions: 2 focused sessions across 2 days
- Notable: Phase 33 < 10 minutes execution; Phase 34 ~20 minutes — entire milestone shipped in under an hour of active work

---

## Milestone: v2.3 — Mobile UX & Cards Grid

**Shipped:** 2026-04-27
**Phases:** 3 (30–32) | **Plans:** 5 | **Commits:** 54

### What Was Built

1. Mobile hamburger nav drawer in AppNav.tsx — Sheet primitive, all 5 nav links + Logout, desktop unchanged at ≥768px
2. Responsive layout fixes across 4 pages — overflow-x-auto on tables, px-4 py-6 md:p-6 padding, full-width Radix Select
3. PlayerTradingCard controlled mode — optional props enable external filter state without breaking PlayerDetailPage
4. CardsPage at /cards — 1/2/3-col responsive grid, sticky shared filter bar, max-w-[357px] card cap

### What Worked

- **Single-component responsive nav** — keeping desktop and mobile in AppNav.tsx (with Tailwind md: guards) avoided creating a sibling component with prop drilling. Simple and clean.
- **Controlled/uncontrolled component pattern** — extending PlayerTradingCard with optional props rather than forking it kept backwards compatibility at zero cost. The `isControlled = controlledTab !== undefined` idiom is clean TypeScript.
- **overflow-x-auto strategy** — adding a scroll wrapper rather than hiding columns means all data is accessible on mobile without trade-offs. No columns hidden, no media query logic in component JS.
- **UAT-driven refinement** — the max-w-[357px] card cap was found and fixed during Phase 32 UAT. Having a UAT checkpoint baked into the plan caught a real visual regression before shipping.

### What Was Inefficient

- **Radix Select full-width failure** — the plan specified `SelectTrigger className="w-full md:w-48"` which silently failed (Radix Select renders inline). Required a second commit after human verification. Pattern is now documented; shouldn't recur.
- **aria-describedby warning in Phase 30** — the SheetContent console warning wasn't anticipated in the plan and needed a fix commit. Minor, but adds to commit noise.
- **Verification files stuck at `human_needed`** — all 3 phases ended with `human_needed` status because the verifier can't confirm interaction behaviors statically. This is expected for UI phases but means milestone close always requires a manual "I verified this" step.

### Patterns Established

- `overflow-x-auto` outer div wrapping `rounded-md border` inner div — standard pattern for shadcn Table on mobile
- Full-width Radix Select: wrapper `<div className="w-full md:w-XX">` + `SelectTrigger className="w-full"` — documented in CLAUDE.md
- Controlled component mode: optional prop presence as isControlled signal; `null` (not `undefined`) for inactive filter values
- `max-w-[357px]` as card width cap for consistent sizing across grid breakpoints

### Key Lessons

- For Radix primitives that render inline, always put responsive width on a wrapper div — not on the trigger/content element.
- UI phases always produce `human_needed` verification. Accept it, verify manually, close cleanly.
- The Card controlled-mode pattern (optional props → dual behavior) generalizes well to any component that needs both standalone and page-driven modes.

### Cost Observations

- Model mix: primarily Sonnet for research/checking, Opus for planning
- Sessions: ~3 focused sessions across 4 days
- Notable: Phase 31 shipped in ~25 min — responsive CSS fixes are fast when patterns are clear from prior phases

---

## Milestone: v0.1 — Roster Management

**Shipped:** 2026-03-02
**Phases:** 1 | **Plans:** 6 | **Tasks:** ~15

### What Was Built

1. Spring Boot + React + Postgres full-stack scaffold — 9-table Flyway schema covering all 5 phases
2. Player REST API — entity, repository, service, controller, DTOs, integration tests
3. Roster UI — TanStack Table, React Hook Form + Zod dialog, TanStack Query mutation hooks
4. Full roster lifecycle — add, edit, deactivate, reactivate, permanent delete
5. UX polish — form resets on every dialog open, avatar colors distinct for 12+ players

### What Worked

- **Schema-first approach paid off immediately.** All 9 tables in V1 migration means Phase 2 starts with a ready schema — no migration debt.
- **Canonical CRUD pattern established.** DataTable + Dialog + TanStack Query mutations is now the template for every future CRUD feature. Consistent and discoverable.
- **Wave-based parallel execution.** Plans 01-04 and 01-05 ran in parallel in ~3 min combined. The executor pattern scales well.
- **UAT-first gap closure.** Running verify-work before calling phase "done" caught 4 real issues. The diagnosis-then-plan cycle was efficient — root causes were precise, fixes were surgical.
- **Upfront research on constraints.** Knowing Docker wasn't installed before writing tests saved a broken CI story.

### What Was Inefficient

- **Avatar color fix needed two attempts.** djb2-XOR was verified for 6 specific names, but birthday-paradox probability was never checked. A 10-second calculation would have shown that 6/12 slots with 7 players still collides 89% of the time. Should validate statistical properties before calling hash improvements "fixed."
- **UAT gaps were preventable by spec.** Reactivate and delete were in the success criteria on the roadmap but not in the original plan scope. Earlier requirement-to-plan traceability check would have caught the omission before UAT.
- **Roadmap Phase Overview table broke** during plan completion updates — the table row format for Phase 1 ended up malformed. CLI should guard against this.

### Patterns Established

- `open` in useEffect deps for Radix Dialog form reset — canonical pattern for all future dialog forms
- `PALETTE[index % PALETTE.length]` for avatar colors — index-based, not name-hash
- `z.number()` + `valueAsNumber` for numeric form inputs (Zod v4 + RHF v5 compatibility)
- `disabledWithoutDocker=true` on `@Testcontainers` for dev-machine-safe tests
- `ResponseStatusException` at service layer → GlobalExceptionHandler → JSON error — no custom exception classes
- `DataIntegrityViolationException` caught at service layer for 409 Conflict on unique constraints

### Key Lessons

1. **Verify statistical properties of hash functions, not just happy-path samples.** P(all distinct) = Π(n-i)/n for i=0..k-1 — compute this before declaring a hash fix sufficient.
2. **Trace roadmap success criteria to plan tasks before execution.** "Manager can reactivate" was in the phase goal but not in any plan's task list. Run a 30-second diff.
3. **The canonical CRUD pattern (DataTable + Dialog + TanStack Query) should be documented in CLAUDE.md** so future executors inherit it automatically without re-discovering it.

### Cost Observations

- Model mix: 100% sonnet (balanced profile)
- Sessions: ~4 distinct sessions (plan-phase, execute-phase, verify-work, complete-milestone)
- Notable: Parallel wave execution (~3 min for 2 plans) vs sequential would have been ~6 min

---

## Milestone: v1.0 — Full Product

**Shipped:** 2026-03-08
**Phases:** 3 (2–4) | **Plans:** 20 | **Tasks:** ~60
**Timeline:** Mar 2 → Mar 8, 2026 (6 days)

### What Was Built

1. **Tournament + Match management** — full CRUD for tournaments (league/cup) and matches; Flyway V2 event model; W/D/L derived at read time; squad picker; GOAL/YELLOW_CARD/RED_CARD/SUBSTITUTION events with assists and own-goals
2. **Stats + Standings** — per-match stats, position minutes, manual override; season aggregate stats page (three-tab filter); live league standings + cup bracket; Flyway V3 migration (EVENT_DERIVED source, round column, team_standings, external_matches)
3. **CSV Import Pipeline** — pure static CsvParser with TDD (8 tests); two-phase parse/confirm API; MATCHED/AMBIGUOUS/UNRECOGNIZED player name matching; selective re-import wipe (only CSV_IMPORT-sourced data wiped); Flyway V4 migration
4. **CSV Import UI** — 3-step ImportDialog (upload → preview → re-import warning); ImportPreviewTable with per-row name-mapping dropdowns; AMBIGUOUS gate; editable opponent/date pre-filled from CSV

### What Worked

- **Canonical CRUD pattern scaled cleanly.** DataTable + Dialog + TanStack Query established in v0.1 was used without modification through Phase 4. Zero re-invention.
- **Schema-first investment from v0.1 paid forward.** Phases 2–4 never blocked on missing tables or FK constraints — just migrations for new columns and computed-at-read-time patterns.
- **Read-time computation for standings and aggregate stats.** Avoiding cached totals eliminated all sync bugs upfront. Standings always correct after any result change.
- **Two-phase CSV import design.** parse/confirm separation naturally prevented accidental writes. Preview-first matches user mental model perfectly.
- **Pure static CsvParser.** Zero Spring context overhead in unit tests. TDD red/green cycle confirmed the parser before any integration work. The 8 tests caught the verbose-block-skip logic early.
- **SUMMARY.md per plan.** Rich context hand-off between plans — especially valuable across 20 plans where earlier decisions (e.g. ConfirmRequest structure) needed to be visible in later plans without re-reading all code.

### What Was Inefficient

- **Phase 3 ROADMAP plan list was stale.** ROADMAP showed 6 plans for Phase 3 but the phase had 8 (plans 07, 08 were added during execution). The progress table became inconsistent. Phase plans added mid-execution should update ROADMAP immediately.
- **Human verification checkpoint left as WIP.** Phase 4 was code-complete but the "human verification pending" checkpoint was never formally closed — the complete-milestone was deferred. The previous complete-milestone attempt exhausted context before completing. A lighter-weight human verification marker (not a full WIP commit) would be cleaner.
- **No milestone audit performed.** The `/gsd:audit-milestone` step was skipped. For a 20-plan milestone this is a real risk — cross-phase integration assumptions (e.g., CSV import correctly hitting the stats written in Phase 3) were not formally verified end-to-end.
- **STATE.md phase status was stale.** State showed Phase 3 as "◑ In progress | 2/6 plans" even after all 8 plans completed. STATE.md fell out of sync during execution and was not updated by the executor.

### Patterns Established

- `source` column on stats and events tables — `CSV_IMPORT | MANUAL | EVENT_DERIVED` — enables selective wipe on re-import without touching manually-entered data
- Two-phase import API (parse → confirm) as the standard for any bulk write operation requiring preview
- Pure static parser class (no Spring) as the standard for format-specific parsing logic — unit testable in isolation
- `resolveNameToId` as module-level function (not inside component) to avoid stale closure bugs when called from event handlers
- Multi-step Dialog state machine: `step` useState drives conditional rendering over a single Dialog component

### Key Lessons

1. **Audit cross-phase integration before calling a multi-phase milestone done.** `/gsd:audit-milestone` exists for exactly this — don't skip it when 20 plans span 3 phases with data flowing between them.
2. **Update ROADMAP plan counts immediately when plans are inserted.** Stale plan counts in ROADMAP create confusion in progress tracking and make the complete-milestone readiness check unreliable.
3. **Human verification checkpoints should be lighter-weight.** A "pending human verification" WIP commit creates ambiguous state. Better: note it in SUMMARY.md, close the plan, and let the manager verify at their own pace without blocking the milestone.
4. **STATE.md phase status needs an executor update step.** The executor closes plans but doesn't always update the STATE.md phase status table. Add this as an explicit step in the execute-phase workflow.

### Cost Observations

- Model mix: 100% sonnet (balanced profile)
- Sessions: ~10 distinct sessions across 3 phases + complete-milestone
- Notable: 20 plans across 6 days — averaged ~3 plans/day including planning overhead

---

## Milestone: v1.1 — Player Views

**Shipped:** 2026-03-13
**Phases:** 1 (Phase 5) | **Plans:** 5
**Timeline:** Mar 9 → Mar 13, 2026 (4 days)

### What Was Built

1. **TDD scaffold** — 11 @Disabled JUnit 5 stubs as red-test anchors before any production code; establishes verify commands for all subsequent plans
2. **Backend token system** — V5 Flyway migration; `PlayerAccessToken` entity; custom `HandlerInterceptor` for UUID token auth; `PlayerViewService` with token generation/regeneration (delete + flush pattern); stats and match history endpoints
3. **Frontend foundation** — `playerViewApi` client with EXPIRED error code; TanStack Query hooks; `GetLinkDialog` pre-populating from server with copy/regenerate flow; "Get Link" wired into roster table
4. **Player-facing UI** — `/p/:token` standalone route outside `ManagerLayout`; `PlayerViewHeader` with team identity (env vars) and player photo; `StatsTab` and `MatchHistoryTab` with position badges

### What Worked

- **Single-phase milestone moved fast.** 5 plans, 4 days, no cross-phase coordination overhead. Clean scope helped.
- **TDD scaffold as Wave 0.** Having test stubs in place before any production code meant Wave 2 could confidently fill them in. The "compile and run green (skipped) before production code" pattern is worth repeating.
- **Sequential wave design was clear.** Each wave had an obvious dependency on the previous one — no ambiguity about execution order. The five-wave structure (scaffold → backend → frontend foundation → player UI → verify) told a complete story.
- **Human verification caught a real bug.** The `LazyInitializationException` from `FetchType.LAZY` on `PlayerAccessToken.player` would not have been caught by any automated test — it required a real browser hitting a real running app. The checkpoint design paid off.

### What Was Inefficient

- **`FetchType.LAZY` on the token→player association.** The executor chose `LAZY` (the JPA default) without considering that the `HandlerInterceptor` runs outside a transaction — making the proxy uninitializable at the controller layer. A production-path code review would have caught this. The bug only surfaced during live human verification.
- **MILESTONES.md auto-generated entry was empty.** The `gsd-tools milestone complete` CLI couldn't extract accomplishments from SUMMARY.md files (field extraction returned null). The accomplishments had to be written manually. The summary-extract tool needs a fix or the SUMMARY.md format needs to be more consistent.
- **No audit step.** Skipped `/gsd:audit-milestone` again. For a single-phase milestone with human verification, the risk was low — but the pattern of skipping it is worth noting.

### Patterns Established

- `HandlerInterceptor` (not Spring Security) for token-scoped auth — lightweight, no framework overhead, sufficient for UUID token check
- `FetchType.EAGER` on join associations used in interceptors — interceptors run outside transactions; lazy proxies become unusable by the time they reach the controller
- `deleteByPlayerId + flush()` before insert for UNIQUE constraint enforcement at service level (JPA one-per-player pattern)
- Standalone layout route pattern in React Router — `ManagerLayout` wraps all manager routes; player-facing routes placed outside it at router root level

### Key Lessons

1. **Consider transaction scope when choosing fetch type.** `HandlerInterceptor.preHandle()` runs before the controller and outside any `@Transactional` context. Any lazy association accessed after `preHandle` returns will fail. Rule of thumb: if an entity is loaded in an interceptor and its associations are used in the controller, make those associations `EAGER`.
2. **Live human verification is irreplaceable for auth flows.** Token validation, clipboard copy, expired link error states — none of these are realistically unit-testable in a meaningful way. The checkpoint pattern (run app, follow steps, approve/report) is the right tool for this class of feature.
3. **SUMMARY.md one-liner field needs consistent population.** The `gsd-tools summary-extract` command returned null for all 5 summaries in this phase. Either the field name is inconsistent or the YAML extraction logic has a bug. Worth investigating before the next milestone.

### Cost Observations

- Model mix: 100% sonnet (balanced profile)
- Sessions: 2 (execute-phase, complete-milestone)
- Notable: 5 plans across 4 days — the single-phase scope and clean wave dependencies made this the smoothest milestone yet

---

## Milestone: v1.2 — Polish & Enhancements

**Shipped:** 2026-03-19
**Phases:** 3 (6–8) | **Plans:** 7 | **Files:** 73 | **Timeline:** 2026-03-14 → 2026-03-16

### What Was Built

1. Stats table gains Min/Game and % Min computed columns; position breakdown table with per-player red gradient coloring
2. Tournament game duration field (V6 migration + form) powers the % Min computation
3. Team name and logo displayed in manager nav bar via existing `VITE_TEAM_NAME`/`VITE_TEAM_LOGO_URL` env vars
4. "Apps" renamed to "Games" throughout; match breakdown modal widened to max-w-5xl
5. Cup round structured dropdown (Round of 16 → Final) on MatchForm — conditional on CUP format, hidden for LEAGUE
6. Import history log: V9 migration + ImportLog entity + `GET /api/import-log` + read-only `ImportHistoryTable` on ImportPage

### What Worked

- **Phase independence:** Phases 7 and 8 both depend only on Phase 5 — they were planned/executed independently in parallel without blocking each other
- **Existing pattern reuse:** Nav branding reused `import.meta.env` pattern already established in `PlayerViewHeader.tsx`; sentinel `'none'` for CupRound Select reused the homeAway pattern
- **Checkpoint quality:** The Phase 06 checkpoint surfaced real feedback (modal too narrow, Min/Game column placement) before it became tech debt

### What Was Inefficient

- **Modal width iteration:** UX-01 required 7 commits to find the right modal width (`max-w-4xl` → `max-w-5xl`, then 6 CSS overrides for the narrower dialog variant). Better upfront context on target viewport would have saved back-and-forth
- **LazyInitializationException:** `ImportLogController.list()` threw a `LazyInitializationException` at runtime — caught at verification rather than planning. The lazy-load risk for `@ManyToOne` associations accessed outside transactions should be a standard planning checklist item

### Key Lessons

- When a controller maps lazy-loaded associations in a stream, add `@Transactional(readOnly=true)` by default — don't wait for the runtime exception
- Plain `<table>` (not TanStack Table) is the right call for read-only log-style data — avoid the abstraction when there's no sorting/filtering need
- `form.watch()` for conditional field visibility is cleaner than `useEffect` to clear fields — Phase 7 pattern worth carrying forward

### Cost Observations

- Model mix: 100% sonnet (balanced profile)
- Sessions: 3 (plan, execute phases 6–8, complete-milestone)
- Notable: 3 phases in 2 calendar days; Phase 06 checkpoint feedback loop added ~1 day of refinement

---

## Milestone: v1.3 — Fixes & Improvements

**Shipped:** 2026-03-24
**Phases:** 3 (9–11) | **Plans:** 4 (incl. gap closure) | **Files:** ~9 | **Timeline:** 2026-03-19 → 2026-03-24

### What Was Built

1. HikariCP connection pool explicitly configured in `application.yml` — eliminates thread starvation warnings under normal load
2. Cup bracket and league standings now source team name from `VITE_TEAM_NAME` env var (no hardcoded "Us")
3. Player form positions field labelled "Main positions"; stats tabs reordered Tournament → Season → All Time
4. CSV import opponent parsing switched to `split(",")[0].trim()` — more robust than `" , Time:"` split; zero-minute players and position stats filtered before DB write
5. **Gap closure (Plan 10-02):** UAT found 2 bugs in Phase 10 — `isHome=false` in null `homeAway` branch (frontend showed "Us" for opponent) and roster column header still said "Positions". Both fixed as surgical one-liners.

### What Worked

- **Surgical precision:** 3 phases, clear acceptance criteria, fast execution — no ambiguity about what "done" meant.
- **discuss-phase for small bugs:** Even for tiny fixes, discuss-phase captured the exact filter location (service layer, not parser), the exact method (`matchNames()` vs `confirm()`), and edge cases. This prevented executor guesswork.
- **Backend-only phase (9) was simplest execution:** Single file changed, HikariCP config, tests already passing. The pattern of separating infrastructure fixes from display/UX fixes made wave dependencies trivial.
- **UAT-driven gap closure worked well:** Running UAT after execute-phase caught 2 real runtime bugs that static analysis missed (inverted `isHome` flag, untouched `columns.tsx`). The gap plan was tiny (2 lines total) but crucial for correctness.

### What Was Inefficient

- **Milestone tagged before UAT.** The first `complete-milestone` ran before UAT was done — required a re-tag and additional commits after UAT found bugs. UAT should always happen before `complete-milestone`.
- **Phase 10 plan list was stale in ROADMAP during execution** — plan checkboxes showed `[ ]` even for completed plans. Executor updates plan progress but ROADMAP plan-level checkboxes are not consistently updated.
- **`isHome=false` bug in null homeAway branch:** The executor set `homeTeam="Us"` but then `isHome=false` — contradictory, but syntactically valid. Static analysis passed. Only caught at runtime with live data.

### Patterns Established

- `spring.datasource.hikari.*` explicit config as standard for any Spring Boot app with Postgres — don't rely on HikariCP defaults
- Service-layer filtering (not parser filtering) for data quality in CSV import — parser stays pure, service owns business rules
- `split(",")[0].trim()` as the robust opponent-extraction pattern for SubTime CSV row 2
- **UAT must happen before `complete-milestone`** — runtime bugs survived static analysis; human testing is the final gate

### Key Lessons

1. **Even small phases benefit from discuss-phase.** The 3-line backend fix in Phase 11 had 3 non-obvious decisions (where to filter, what to do with UNRECOGNIZED 0-min players, rowCount behavior). Without discuss-phase capturing them, an executor would have made 2/3 wrong.
2. **Bug-fix phases have the best plan-to-execution ratio** — but still need UAT. 3 plans → 3 surgically precise changes → 8 requirements closed; gap closure added 1 plan but caught 2 real bugs.
3. **Don't tag early.** A v1.3 tag was created before UAT was complete. UAT revealed 2 bugs. Tag should reflect the true shipped state, not just "plans executed".

### Cost Observations

- Model mix: 100% sonnet (balanced profile)
- Sessions: ~3 (plan/execute per phase, UAT + gap closure, complete-milestone)
- Notable: 3 phases in 5 days including UAT cycle; gap closure added 2 days but caught runtime correctness bugs

---

## Milestone: v1.4 — Fixes & Tweaks

**Shipped:** 2026-03-25
**Phases:** 2 | **Plans:** 6 | **Tasks:** 7

### What Was Built

1. CsvParser detects "Starting Lineup" section in SubTime CSV; isStarter flows end-to-end through DTOs to SquadRole.STARTER/SUB in confirm()
2. Import preview table shows a Role column (Starter/Sub badge) as the 3rd column; isStarter sent in confirm request
3. THIRD_PLACE added to CupRound enum, frontend type system (CUP_ROUNDS/CUP_ROUND_LABELS/CUP_ROUND_CAPACITY), and V10 DB constraint
4. Per-round capacity enforcement: bracket hides add button when full; MatchForm disables at-capacity rounds with edit-mode adjustment
5. Free-text round Input replaced with capacity-aware Select dropdown in bracket new-round form (gap closure)
6. Bracket section headings now display human-readable labels via CUP_ROUND_LABELS (fast fix)

### What Worked

- **UAT caught a real structural gap before archiving.** UAT test 3 found the new-round form used a free-text Input that completely defeated capacity enforcement for new rounds. The gap closure cycle (diagnose → plan → execute → re-verify) worked cleanly and was identified before the milestone was archived.
- **DB constraint gap was caught early.** V10 migration was added as plan 13-03 after TypeScript verification passed but before any browser testing — the constraint violation would have appeared only at runtime. Integration verification between backend enum and DB constraint is worth doing explicitly.
- **Pure static CsvParser pattern paid off.** 9 unit tests ran instantly without application context overhead. TDD catch: `parseStartingLineup` test was written first, caught the null sentinel edge case before it became a prod bug.
- **Fast task for cosmetic fix.** The bracket heading raw enum string issue was caught during the audit and fixed in under 2 minutes inline — exactly what `/gsd:fast` is for.

### What Was Inefficient

- **SUMMARY.md frontmatter requirements-completed was missing on 13-01 and 13-03.** The 3-source cross-reference in the audit caught this as a "partial" status for CUP-02. Plans that claim requirements in their PLAN.md frontmatter should consistently include `requirements-completed` in their SUMMARY.md frontmatter. The executor agents need a more reliable reminder to do this.
- **5 human verification items outstanding at phase completion.** Items 1, 2, and 4 had already passed UAT but were re-listed in the VERIFICATION.md. Better separation between "previously verified, no regression risk" and "needs fresh retest" would reduce noise in the human_verification section.

### Patterns Established

- **Radix Select placeholder requires `value={state || undefined}`, not `value={state}`** — empty string does not trigger the placeholder; Radix needs `undefined` explicitly. Documented in CLAUDE.md.
- **Postgres CHECK constraint modification requires DROP + ADD, not incremental ALTER.** V10 migration drop-and-recreate is the canonical pattern for updating enum-style check constraints.
- **Capacity-aware Select pattern:** compute counts Map from data before JSX, apply `disabled={count >= capacity}` per SelectItem — works in both MatchForm and bracket new-round form.

### Key Lessons

- Always verify DB constraint compatibility when adding enum values — backend enum + frontend types passing TypeScript is not sufficient proof that the DB will accept the value.
- `disabledWithoutDocker=true` on Testcontainers means integration tests never ran locally. Consider setting up CI or a lightweight DB container for periodic integration test runs.
- The audit's 3-source cross-reference (VERIFICATION + SUMMARY frontmatter + REQUIREMENTS.md traceability) is worth running — it caught the CUP-02 tracking gap and the bracket heading cosmetic issue that wouldn't have surfaced otherwise.

### Cost Observations

- Model mix: sonnet executor throughout; opus planner not used (v1.4 requirements were clear, no discussion phase needed)
- Sessions: ~3 sessions across 2 days
- Notable: 6 plans executed, 2 gap closure plans (13-03, 13-04) added mid-milestone after UAT

---

## Milestone: v1.5 — UX Polish & Fixes

**Shipped:** 2026-03-27
**Phases:** 4 (14–17) | **Plans:** 6

### What Was Built

1. HikariCP `minimum-idle: 0` — eliminates idle pool housekeeper warnings; `.claude/` added to `.gitignore`
2. Select-all on focus for all 8 numeric inputs app-wide via `onFocusSelectAll` helper in `utils.ts`
3. Cup bracket winner/loser visually distinguished (bold + foreground vs muted); header logo/name navigates home via `<Link>`
4. CSV import Skip correctly drops all events for skipped players; Guest option keeps events with CSV player name, no stats attributed to roster players; V11 Flyway migration adds three guest name columns to `match_events`
5. Phase 17 (gap closure): `MatchEventTable validate()` exempts guest rows; `rowToRequest()` + `MatchEventRequest` + backend `bulkReplaceEvents` pass guest name fields through the manual save path

### What Worked

- **Milestone audit caught a real integration bug post-verification.** Phase 16 passed its phase verifier, but the cross-phase integration check found that `validate()` blocked guest substitution rows and `rowToRequest()` dropped guest names on manual save. The audit's integration analysis layer caught what the phase verifier missed.
- **Gap closure was clean and fast.** Phase 17 was scoped precisely (3 success criteria, 1 plan), executed in one session, and closed the gap fully. The pattern of adding a decimal-numbered gap closure phase is working well.
- **Vitest scaffold from Phase 15 pays forward.** Wave 0 established `vitest.config.ts` + jsdom + @ alias in one short plan. The cup bracket winner logic test is now a regression guard.
- **Denormalized guest name columns were the right call.** Guest players have no Player record, so a FK would have been semantically wrong. The raw string columns on `match_events` cleanly model "a name we know from CSV but don't have a roster entry for."

### What Was Inefficient

- **Phase 16 SUMMARY.md missing `requirements_completed` frontmatter.** IMPT-09 and IMPT-10 were not extractable via `summary-extract`, complicating the MILESTONES.md entry. Executor agents need a more reliable reminder to include this field.
- **Inline MatchEventRequest type caused the v1.5 gap.** The type defined inline in `useMatchMutations.ts` drifted from the backend DTO — guest name fields were added to the backend but the frontend type never updated. Centralizing types in `match.ts` (Phase 17 fix) eliminates this class of drift entirely.
- **Two phases (14, 16) had no Nyquist research.** Both were planned directly without research. Phase 14 (config-only) was fine; Phase 16 (multi-file feature) would have benefited from research to identify the inline type drift risk before execution.

### Patterns Established

- **`onFocusSelectAll` helper in `utils.ts`** — spread after RHF props so handler wins over `isTouched` tracking; applied to 8 numeric inputs app-wide. Pattern to reuse for any new numeric input.
- **Guest sentinel values in resolvedOverrides:** `null` = skip, `'guest'` = guest, `number` = roster player ID — discriminated union maps cleanly to backend ConfirmRequest behavior.
- **`minimum-idle: 0` for HikariCP** — cleaner than logback suppression; drains pool completely on idle; no ghost connections for housekeeper to warn about.

### Key Lessons

1. **Phase-level verification is insufficient for integration correctness.** A feature (IMPT-10) can pass its own VERIFICATION.md checks but still have a broken integration path that only surfaces when cross-phase analysis is run. Always run `/gsd:audit-milestone` before archiving.
2. **Inline types in hooks are a drift vector.** If a type is shared between frontend hook and backend DTO, define it once in `types/` — not inline in the hook file. One definition, one place to update.
3. **Research phases 14 and 16 were skipped; 14 was safe (config change), 16 was not (multi-file feature with cross-cutting type contract).** Heuristic: skip research for pure config/fix phases; always run research for features that touch multiple files or introduce new data contracts.

### Cost Observations

- Model mix: sonnet executor throughout
- Sessions: ~4–5 sessions across 3 days (Mar 25–27)
- Notable: 1 gap closure phase (17) added after audit; audit ROI positive — caught a real bug that would have silently corrupted guest names on every manual event save

---

## Milestone: v1.6 — Auth & Stats

**Shipped:** 2026-04-02
**Phases:** 3 (18–20) | **Plans:** 6 | **Tasks:** 13
**Timeline:** 2026-03-29 → 2026-04-02 (4 days)
**Files changed:** 59 | +7,584 / -63 lines

### What Was Built

1. **Spring Security session auth** (Phase 18) — SecurityConfig + AuthController; BCrypt credentials from env vars; JSESSIONID cookie; 7-day session timeout; `maximumSessions(1)`
2. **React auth layer** (Phase 18) — LoginPage + AuthContext + ProtectedRoute + AppNav user menu; all manager routes guarded; blank-screen wait during session check (no content flash)
3. **Unified `/players/:id` + dual-auth** (Phase 19) — single route serves both manager (session) and external user (token); manager sees Edit + Get Link; external sees read-only; `PlayerDetailPage` branches on `useAuth()` result
4. **Top performers mini-table** (Phase 19) — client-side derivation from already-fetched `aggregateStats` query data; top scorer + top assister; reactive to existing tournament filter with no extra API call
5. **Stats filter endpoint extension** (Phase 20) — JPQL `(:param IS NULL OR ...)` pattern for optional `tournamentId`/`season` filter params on manager stats endpoint
6. **Trading card view** (Phase 20) — `PlayerTradingCard.tsx` with dark gradient design, circle photo + team logo overlay + jersey number, red-scale position badges normalized to player's actual % range, All Time / By Season / By Tournament stats selector; toggle visible to both manager and external users

### What Worked

- **Spring Security integration was clean.** Session-based auth required no schema changes and minimal configuration. InMemoryUserDetailsManager + BCrypt from env vars is exactly right for a single-manager app. Phase 18 delivered in under 35 minutes total.
- **Dual-auth page design.** `PlayerDetailPage` branching on `useAuth().user` + `token` query param cleanly consolidated two access patterns into one route. `authLoading` spinner prevents flash. Pattern is reusable.
- **Client-side top performers derivation.** No backend changes needed — `aggregateStats` is already sorted by goals desc. One `[...data].sort()` for assists. Zero extra API calls. Clean and fast.
- **JPQL `IS NULL OR` pattern.** Consistent with `findAggregateStats`. One filtered query, one branch at service layer. Readable and regression-safe.
- **Audit before milestone.** The pre-completion audit caught the orphaned `PlayerViewPage.tsx` and fixed duplicate/stale traceability rows before archival. Clean milestone record.

### What Was Inefficient

- **Pre-hashed bcrypt in config caused login failures.** Storing `$2a$...` in `application.yml` instead of plaintext caused Spring Security to double-encode the hash, making every login fail. This required a fix commit after Task 3 verification. Should have been caught by reading the Spring Security credential encoding docs before writing the plan.
- **Trading card required multiple post-UAT fix passes.** Phase 20 needed 5 fix commits after the initial implementation: badge gradient, badge text color, badge range normalization, photo layout, logo clipping. The UI-SPEC was detailed but visual verification is inherently iterative — this is expected, not a failure.

### Patterns Established

- **AuthContext + ProtectedRoute** — `createContext` Provider fetches `/api/auth/me` on mount; `ProtectedRoute` returns `null` during loading, redirects on no user; `AuthProvider` inside `BrowserRouter`
- **Dual-auth page pattern** — single route handles two access modes; `useAuth()` + query param determines layout branch; `authLoading` spinner prevents external layout flash for managers
- **`'card-stats'` queryKey prefix** — separate TanStack Query cache namespace when the same logical data is fetched in two different contexts on the same page

### Key Lessons

1. **Read Spring Security credential encoding docs before writing auth plans.** The `{noop}` prefix vs plaintext-in-InMemoryUserDetailsManager vs runtime BCryptEncoder distinctions are not obvious. The fix was simple once diagnosed but cost a debugging round.
2. **Visual components need UAT budget.** Trading card fix rounds were productive but expected. Plan for 1–2 iteration cycles on any phase that ships a novel visual component.
3. **Client-side derivation of secondary stats is often sufficient.** Top performers required no backend endpoint changes because the primary data was already fetched. Check existing query data before adding endpoints.

### Cost Observations

- Model mix: sonnet executor throughout (balanced profile)
- Sessions: ~6 sessions (discuss, plan, execute ×2, verify, complete-milestone)
- Notable: Phase 18 shipped in ~35 min total (2 plans). Phase 19 in ~20 min. Phase 20 in ~20 min + post-UAT fix rounds. Auth integration was the fastest phase type in the project.

---

## Milestone: v2.0 — Production Deployment

**Shipped:** 2026-04-11
**Phases:** 3 (21–23) | **Plans:** 6 | **Tasks:** 10
**Timeline:** 2026-04-04 → 2026-04-11 (7 days)
**Files changed:** 66 | +4,541 / -101 lines

### What Was Built

1. **Docker containers** (Phase 21) — `VITE_API_URL` wired across all frontend API calls; CORS locked to explicit origins; multi-stage Dockerfiles for backend (Maven → JRE) and frontend (Node → Nginx); docker-compose with team branding vars baked in via build args
2. **Production configuration** (Phase 22) — `application-prod.yml` reads all secrets from env vars (DATABASE_JDBC_URL, ALLOWED_ORIGIN, MANAGER_USERNAME, MANAGER_PASSWORD); fail-fast on missing config; `disabledWithoutDocker` removed; `docker-java.properties` with `api.version=1.40`; TestSecurityConfig @Profile("it") permits all in test context; SecurityConfig @Profile("!it") excluded from IT context; 37 ITs pass
3. **CI/CD pipeline** (Phase 23) — GitHub Actions 3-job workflow (test-backend ‖ test-frontend → deploy); deploy gated by both test jobs; 9-section Railway setup runbook; both services deployed with custom domains; Railway auto-deploy disabled so GHA is the sole trigger; test-gating verified end-to-end in production

### What Worked

- **Infrastructure phases stayed in tight scope.** 3 phases, 6 plans, no scope creep. Each phase had a clear end state that was easy to verify.
- **Railway runbook approach.** Documenting every manual step in `docs/RAILWAY-SETUP.md` as the plan was executed turned trial-and-error Railway configuration into a reusable reference. The multiple fix commits during Phase 23 drove runbook corrections, not code changes.
- **TestSecurityConfig @Profile("it") pattern.** Isolating the permit-all test chain to the IT profile while excluding the real SecurityConfig with `@Profile("!it")` is clean and safe — real security applies to prod/local; ITs get unobstructed access. Zero test changes needed.
- **docker-java API version pin.** A single-line `api.version=1.40` property in `docker-java.properties` resolved version negotiation failures with Docker Engine 29.3.1. No Testcontainers version upgrade needed.

### What Was Inefficient

- **REQUIREMENTS.md had 2 stale unchecked items at milestone completion.** CONF-03 and TEST-01 were both delivered in Phase 22 but the checkboxes were never updated. The traceability table showed "Pending" for both. Requirement status should be updated in the SUMMARY.md close-out or immediately after plan execution.
- **Railway UI changed mid-runbook.** The "Deploy from GitHub repo" option was replaced by a GitHub App install flow between when the plan was written and when it was executed. 4 fix commits were needed to keep the runbook accurate. For third-party UIs, runbooks should be written during execution (not upfront) to capture the actual flow.
- **DATABASE_JDBC_URL interpolation required multiple iterations.** `jdbc:${{Postgres.DATABASE_URL}}` produced a malformed URL; the fix was to use individual PG vars and construct the JDBC URL manually. A 5-minute test of Railway variable interpolation patterns before writing the plan would have caught this.

### Patterns Established

- **`application-prod.yml` reads all config from env vars; fail-fast if missing** — no committed secrets, clear startup failure on misconfiguration. Standard pattern for any future Spring Boot prod profile.
- **Railway variable interpolation:** `${{Postgres.PGHOST}}`, `${{Postgres.PGPORT}}` etc. — individual vars compose more reliably into JDBC URLs than `${{Postgres.DATABASE_URL}}`
- **GHA as sole deploy trigger:** Railway auto-deploy disabled on both services; `railway up --service` called from the GHA deploy job after tests pass — clean gate between testing and deployment

### Key Lessons

1. **Close requirement checkboxes at plan execution time, not milestone time.** Stale REQUIREMENTS.md is hard to reconcile at archival. Executor should update the traceability table as the final step of each plan.
2. **Write runbooks during execution for third-party UIs.** Railway's UI changed between planning and execution. Writing the runbook while doing the steps avoids documenting a UI that no longer exists.
3. **Test infrastructure config assumptions early.** Railway variable interpolation, docker-java API compatibility, and Testcontainers profile isolation were all non-obvious. Spending 10 minutes verifying these assumptions before planning would have saved several fix-and-retry cycles.

### Cost Observations

- Model mix: sonnet executor throughout (quality profile)
- Sessions: ~5 sessions (research, discuss, plan, execute ×2, complete-milestone)
- Notable: Phase 23 required the most iterative runbook corrections (5 fix commits) — all documentation, zero code regressions. The CI/CD work was inherently manual-verification-heavy.

---

## Milestone: v2.1 — Fixes & Polish

**Shipped:** 2026-04-15
**Phases:** 3 | **Plans:** 5 | **Tasks:** 7

### What Was Built

1. CI GitHub Actions bumped to v5 — Node.js 20 deprecation warnings eliminated from all jobs
2. Bracket query invalidated on match create/edit — view auto-refreshes without manual reload
3. Top performers table shows all tied players, pluralizes labels, hides zero-value rows
4. Match detail page has single "Edit match ✎" entry point — MatchForm reused as-is, no duplication
5. Match list is now view-only (Delete only) — edit path consolidated to detail page
6. Score and Status merged into one inline Result section — score left, status right

### What Worked

- **Tight scope paid off.** All 3 phases were surgical fixes/refactors with no backend changes. Execution was fast — 4 days for 3 phases.
- **CONTEXT.md with locked decisions made planning trivial.** Phase 26's discuss-phase produced D-01 through D-06 with enough specificity that the planner had no ambiguity to resolve. Plan checker passed first time.
- **Reusing MatchForm without modification.** Rather than duplicating or refactoring the form, moving `editingMatch` state to MatchDetailPage was the right call — zero risk, zero duplication.
- **UAT caught a real layout preference.** Status-above-score was technically correct but felt wrong. The inline layout tweak (2 edits) was caught in the same session — zero rework cycle.

### What Was Inefficient

- **CORS issue blocked UAT.** `allowed-origin: http://localhost` didn't include `:5173` — login failed with no clear error. A misconfigured local dev default wasted time diagnosing what should have been obvious. Multi-origin CORS support should have been set up at Phase 18 (auth).
- **`application.yml` had a leading space** that broke YAML parsing. Small but avoidable — a linter would catch this instantly.
- **Milestone audit was stale before completion.** Audit ran at v2.1 start (phases 25–26 not started), so `status: gaps_found` at completion was misleading. Running audit after all phases complete (not before) gives a more useful signal.

### Patterns Established

- `app.allowed-origin` comma-separated for multi-origin CORS — documented in CLAUDE.md-equivalent notes.
- Match editing: detail page is the canonical hub; list is view-only. This pattern generalises — lists should not be edit entry points.

### Key Lessons

- **Multi-origin CORS for local dev should be set up when auth ships**, not discovered during UAT of a later phase.
- **Short milestones (3 phases, 4 days) complete cleanly.** No carry-over issues, no stale context. v2.1 scope was well-calibrated.
- **UAT layout feedback is fast to act on** when the change is a CSS restructure (flex order swap) — don't defer these to a follow-up phase.

### Cost Observations

- Sessions: ~3 (plan+execute per phase, milestone wrap)
- Notable: Phase 25 and 26 executed in parallel worktrees cleanly — no merge conflicts on disjoint file sets.

---

## Milestone: v5.1 — Positions, Import Fixes & Mobile Polish

**Shipped:** 2026-09-19
**Phases:** 4 (96–99) | **Plans:** 11 | **Tasks:** 25 | **Requirements:** 8/8

### What Was Built

The position vocabulary now fits the team's 9v9 reality and reads in one pitch-faithful order
everywhere. `LCM`/`RCM` joined as advanced midfielders flanking CAM, taking the vocabulary to 16
codes; the whole list was then permuted to `GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM,
RCM, LW, RW, ST` across both stacks and both drift guards, with the stats matrix's column rank
switched from a hand-maintained parallel map to `POSITIONS.indexOf()`. SubTime CSV imports
translate `LF`/`RF` into `LCM`/`RCM` forward-only, and accept an OUT-only substitution line,
rendering it as a player-off timeline row. The trading card's By Tournament filter is player-scoped
for both manager and token viewers through one shared query. Phone pitch dots size in `cqw`, and
both committed CSV fixtures were anonymized — closing a real PII exposure of minors.

### What Worked

- **Deriving a contested ordering from data.** The requested position order was checked against the
  live `PITCH` coordinates — y descending, then x ascending, back line as one band — and reproduced
  exactly. That converted "the operator prefers this order" into a geometric fact, which is what
  made superseding a locked decision (D-96-07) defensible rather than a reversal.
- **Deriving the rank instead of mirroring it.** `columnRank()` now reads from `POSITIONS`, so the
  picker and the matrix cannot disagree by construction. The class of bug where two hand-maintained
  lists drift apart is gone, not guarded against.
- **Re-fixturing the order test on codes that actually flip.** The D-13 matrix-order test's four
  fixtures ranked identically under both orders — it was blind to the permutation and would have
  passed against a broken reorder. Rebuilt on the three real flip pairs and proven RED by a
  transient revert-and-restore.
- **Declining meta-work on evidence.** The close's staleness question was settled by checking
  v5.0's archived phases rather than by argument, which turned four proposed verification runs into
  one command.

### What Was Inefficient

- **Phase 98 needed a gap-closure round for a fix that had already "passed."** 98-02 met its stated
  relative goal and still regressed the absolute one; the failure was only visible because STAT-17
  named a measurable floor.
- **A success criterion shipped that could never be satisfied.** ROST-10's "on a phase" wording
  survived scoping, discussion, planning and execution before anyone noticed the roster table does
  not render at phone width at all.
- **Phase 99 existed because of a change of mind found at UAT.** Both Phase 96 UAT tests *passed*;
  seeing the picker and matrix rendered for the first time is what produced the reorder. Cheap here,
  but it is a whole extra phase that earlier rendering would have folded into Phase 96.
- **STATE.md's progress block was corrupted four separate times** across this milestone, by
  `state.begin-phase`, the sequential executor, `phase.complete` and finally `milestone complete`.
  Every one was hand-corrected. That is bookkeeping tax paid four times for a known defect.

### Patterns Established

- **A relative improvement must still clear the absolute bar.** State absolute floors in the
  criterion, not just relative ones — a metric like "dot share of container width" can improve at
  every width while legibility regresses.
- **Amend an unsatisfiable criterion in writing, at the moment it is found.** ROST-10 was amended to
  ≥768px with the reason recorded inline, not reinterpreted silently at verification time.
- **Supersede a locked decision with an append-only pointer.** D-96-07's original text stays
  verbatim in `96-CONTEXT.md` with the supersession appended beneath it.
- **Check the worst case, not the narrowest viewport.** The 390px two-column grid produced a
  *narrower* pitch card than 360px did. "Smallest screen" and "worst case" are not the same thing.

### Key Lessons

1. **A fix that achieves its stated goal can still make the product worse.** 98-02 did exactly what
   it promised and dropped the smallest label to 5.11px. The goal was underspecified, not the fix.
2. **"Unsatisfiable" is a distinct verdict from "unmet."** A criterion naming an observation that
   cannot exist needs amending, and the amendment belongs in writing before verification, not after.
3. **A test can be blind to the very change it guards.** Four fixtures that rank identically under
   both orderings prove nothing about a reorder. Proving a test non-vacuous is not optional.
4. **Diagnose staleness before paying to clear it.** Four verification runs would have bought
   freshness that this same command destroys minutes later.

### Cost Observations

- Sessions: milestone spanned 2026-09-16 → 2026-09-19 (4 days), 115 commits.
- Notable: 34 non-planning files against 101 total — the planning-to-code ratio stays high for a
  milestone whose product surface was four small fixes and one vocabulary permutation.
- One gap-closure plan (98-03) out of 11, plus one whole phase (99) added mid-milestone from UAT.

## Milestone: v5.2 — Filter Defaults, Roster Ordering & Validation Backfill

**Shipped:** 2026-09-22
**Phases:** 2 (100–101) | **Plans:** 7 | **Tasks:** 16 | **Requirements:** 5/5

### What Was Built

The three-way stats filter now reads and defaults identically on every surface that has one. The
`/cards` tab bar and the trading card's uncontrolled `Select` both render **By Tournament / By
Season / All Time** and open on By Tournament with the manager-flagged active tournament
preselected — order from one shared `STATS_FILTER_OPTIONS` module, selection from the existing
`defaultTournamentSelection()` helper, and an empty tournament list falling back to All Time. That
matches `/stats`'s reference implementation, which was left unmodified. CARD-22 was verified in
both the token and manager-session paths, because those are two separate implementations rather
than one shared component.

On `/roster`, deactivated players now sit below every active player under every sort state, on the
desktop `BrandTable` and the `md:hidden` card stack alike. The mechanism is a hidden `active`
column (`columnVisibility: false`) carrying an explicit `sortingFn`, composed ahead of the user's
own `SortingState` on every render, with an `onSortingChange` wrapper stripping the pinned key back
out so persisted user intent stays clean.

The Nyquist traceability ledger carried since v4.2 is closed. All ten phases lacking a
`VALIDATION.md` — 79, 81, 82, 83, 84, 85, 87, 92, 94, 95 — were mechanically triaged, producing
exactly one flag (Phase 83 / TOOL-02); that one was deep-audited and judged a **named residual**,
not a closeable gap. `SEED-002` moved to `.planning/milestones/seeds/` and CLAUDE.md's archive
policy gained two deliberately-disagreeing `.planning/seeds/` rows. Four CLAUDE.md gsd-core claims
were re-probed against the installed 1.14.0 tree, correcting a REQUIREMENTS Status allowlist
overclaim into a real asymmetry between `milestone.cjs` (two accepted values) and `phase.cjs`
(three).

### What Worked

- **The milestone audit as a real gate.** It returned `gaps_found` with three blockers — all on
  Phase 100, all retroactive coverage gaps — and all three closed in place with
  `/gsd-secure-phase`, `/gsd-validate-phase` and a verifier re-run. No closure phase, no new
  requirement, no scope growth. This is the audit earning its keep in the most direct way it can.
- **Confirming the mechanism from the source before planning.** ROST-11's hidden-column approach
  was not discovered during implementation: `100-PATTERNS.md` established pre-planning that
  TanStack v8's sorted row model silently drops a `SortingState` entry whose id matches no column
  def, which rules out the obvious wrap-`onSortingChange`-alone design outright.
- **Correcting the requirement in writing, mid-phase.** CARD-21/CARD-22 were scoped
  By-Season-first. The operator's real preference is By-Tournament-first. Recorded as D-100-10 with
  a REQUIREMENTS footnote — not reinterpreted quietly at verification time. Third consecutive
  milestone this pattern has paid (v4.4's STAT-11, v5.1's ROST-10).
- **Combining a move and its citation repoint in one commit** (101-02's `SEED-002` archival), then
  proving both gates green inside a throwaway worktree created *after* the commit — the v4.4
  DOC-16 procedure, followed as written.

### What Was Inefficient

- **Phase 100 closed without its coverage artifacts and nobody noticed for two days.** No
  `SECURITY.md` (a 10-threat register with two `high` entries, authored at plan time and never
  verified), no `VALIDATION.md`, and a `VERIFICATION.md` measured against a tree that commit
  `cf2c6623` had already replaced. Three separate gaps on the one phase that shipped frontend code.
- **STATE.md actively pointed the wrong way.** It listed "TWO OPEN ITEMS before
  `/gsd-complete-milestone`" and **both were about Phase 101**. A reader checking STATE.md before
  the close — the intended use — would have concluded everything else was clean.
- **A working-tree gate run is still not evidence, and it bit again at this very close.** The
  doc-link gate read 6/0 locally while a clean checkout read 5/1: `.planning/STATE.md` still cited
  `.planning/v5.2-MILESTONE-AUDIT.md` after the archive moved it. Exactly the Phase 91 failure
  shape, caught this time because the throwaway-worktree step is now mandatory rather than optional.
- **The PlayerForm dialog finding nearly archived untracked.** It was recorded in
  `100-03-SUMMARY.md`, never investigated, and no todo was filed — so its only home was a file
  about to move into `milestones/`. The audit flagged it; a todo was filed at the close.

### Patterns Established

- **A grouped/pinned sort in TanStack v8 needs a real hidden column**, not a synthetic
  `SortingState` id. First instance of this shape in the codebase.
- **Re-probe installed-tooling claims against the installed tree, never a changelog — and stamp
  what you did not check.** Phase 101-03 produced five explicit *not re-checked against 1.14.0*
  markers rather than leaving stale version numbers unmarked (D-101-14).
- **Delete an overclaiming sentence outright rather than reword it vaguer** (D-101-15).

### Key Lessons

- **Phase-level verification cannot see a missing artifact.** A phase that never wrote a
  `SECURITY.md` has nothing to fail. Only a cross-phase audit notices the absence — which makes
  `/gsd-audit-milestone` load-bearing, not ceremonial, and makes running it *before* the close the
  whole point.
- **The phase that ships the user-facing code is the one whose coverage artifacts go missing.**
  Phase 101, a docs-and-ledger phase, had a complete artifact set. Phase 100, the one with two
  `high` threats in its register and a live DoS-shaped defect in its own history, had none.
- **Verification staleness is now diagnosable in one command.** `git diff --name-only <digest
  commit>..HEAD` against `covered_files` settles it. Here it named exactly one file, a planning
  doc, and that ended the question.

### Cost Observations

- Small milestone: 2 phases, 7 plans, 60 commits over 3 days, 9 non-planning files changed
  (+866/−58). The planning-to-code ratio is high (+7,556 total insertions) because one of the two
  phases *was* planning work.
- Three of the milestone's four post-hoc closures (`secure-phase`, `validate-phase`, re-verify)
  plus UAT and a UI audit all ran on Phase 100 after it was already marked complete — real cost
  that a correctly-ordered phase close would not have incurred.


## Cross-Milestone Trends

> **Note:** this table lapsed after v2.5 — v2.6 through v3.6 were not recorded. v4.0 is appended
> below; the gap is left visible rather than back-filled from memory.

| Metric | v0.1 | v1.0 | v1.1 | v1.2 | v1.3 | v1.4 | v1.5 | v1.6 | v2.0 | v2.1 | v2.5 | … | v4.0 | v4.1 | v4.2 | v4.3 | v4.4 |
|--------|------|------|------|------|------|------|------|------|------|------|------|---|------|------|------|------|------|
| UAT pass rate (first run) | 8/12 (67%) | n/a | 1 bug caught (LazyInit) | 1 bug caught (LazyInit on new controller) | 2/4 tests had bugs (inverted isHome, missing column header rename) | 3/4 passed; 1 gap (free-text Input bypassing capacity) | Audit caught integration gap (inline type drift) missed by phase verifier | Login fix needed (bcrypt double-encode); trading card 5 post-UAT fix commits | No UAT — infra milestone; production verification via GHA logs | 2/3 passed; layout preference (score/status order) caught + fixed inline | Infra milestone; verification via browser session at custom domains + GHA workflow run | … | 5 phases all UAT-passed; issues fixed inline (P70 1, P71 2, P72 4 change-requests) — no gap-closure phase | 3 phases all UAT-passed first run (8/8, 12/12, 6/6), 0 issues — but Phase 76 shipped with no VERIFICATION.md, caught at milestone audit | 6 phases UAT-passed (16/16, 21/21, 4/4, 1/1); 0 issues. Close also resolved 13 *inherited* artifacts from v0.1–v2.7, newly visible after gsd-core 1.11.0 widened audit-open | 3 phases UAT-passed (85, 86, 87); 84 had no human-verification items. Phase 87's single UAT item discharged 2026-08-31. But code review caught a **shipped-broken** UX-11 fix (CR-01) that UAT and a green test had both let through | 4 phases UAT-passed. Phase 90's phone-width UAT found **4 real gaps** no jsdom test could reach (hardcoded dot colour, magnitude-ordered columns, unreadable minutes line, a 3.90:1 WCAG failure on the *largest* dots) — the first milestone where UAT earned its keep on visual defects rather than confirming a green suite |
| Gap closure plans needed | 3 | 0 | 0 | 0 | 1 (plan 10-02) | 2 (13-03 DB constraint, 13-04 Select dropdown) | 1 (phase 17 — MatchEventTable guest save fix) | 0 | 0 | 0 | 0 | … | 0 | 0 (one verifier pass, no closure phase) | 0 | 0 formally — but Phase 84 ran **four adversarial gap-closure rounds** (17 plans for 3 requirements), which is the same cost under a different name. The calibration rules exist to stop this recurring | **4** — all in Phase 90, matching its 4 planned plans 1:1, every one from browser UAT. Zero in the three non-visual phases |
| Avg plan duration | ~5 min | ~8 min | ~7 min | ~8 min | ~3 min | ~4 min | ~5 min | ~13 min | ~20 min | ~10 min | ~25 min | … | ~20 min | ~20 min | ~15 min | ~12 min | ~15 min |
| Phases | 1 | 3 | 1 | 3 | 3 | 2 | 4 | 3 | 3 | 3 | 4 | … | 5 | 3 | 6 | 4 | 4 |
| Plans | 6 | 20 | 5 | 7 | 4 | 6 | 6 | 6 | 6 | 5 | 8 | … | 18 | 13 | 18 | 28 | 15 |
| Files changed | 78 | 113 | 40 | 73 | 9 | ~15 | 30 | 59 | 66 | 37 | 86 | … | 159 | 189 (36 excl. .planning/) | 145 (~30 excl. .planning/) | 143 (35 excl. .planning/) | 123 |

| Nyquist coverage | — | — | — | — | — | — | — | — | — | — | — | … | 5/5 (2 filled retroactively) | 1/3 (P76, P77 have no VALIDATION.md) | 1/6 compliant, 1 deliberate partial, 4 no VALIDATION.md | 0/4 compliant, 1 deliberate partial (86), 3 no VALIDATION.md | **4/4 have a VALIDATION.md** — first time. 0/4 `nyquist_compliant`, but 3 are deliberate and decision-backed under the calibration rules; 90's was reconstructed from artifacts, 91's added post-audit |
| Milestone audit | — | — | — | — | — | — | — | — | — | — | — | … | passed 17/17 | passed 14/14 (after closing one artifact gap) | passed 14/14, integration 14/14, flows 4/4 | passed 12/12, integration 6/6, flows 3/3, 0 orphans | passed 12/12, 4/4 phases, integration clean, 0 broken flows, 0 orphans |

**Addendum — v5.0 onward.** The wide table above still ends at v4.4; rather than back-fill it
from memory (the same norm the header note sets), the most recent milestones are recorded here
with first-hand figures only, and `—` where a metric was never captured at the time.

| Metric | v5.0 | v5.1 | v5.2 | v5.3 | v5.4 | v5.5 | v5.6 | v5.7 | v5.8 | v5.9 | v5.10 | v6.0 | v6.1 | v6.2 | v6.3 | v6.4 | v6.5 | v6.6 | v7.0 | v7.1 |
|--------|------|------|------|------|------|------|------|------|------|------|------|------|------|------|------| ------ | ------ |------|------|------|
| Phases | 4 (92–95) | 4 (96–99) | 2 (100–101) | 3 (102–104) | 3 (105–107) | 2 (108–109) | 2 (110–111) | 2 (112–113) | 2 (114–115) | 4 (116–119) | 3 (120–122) | 6 (123–128) | 5 (129–133) | 3 (134–136) | 4 (137–140) | 2 (141–142) | 3 (143–145) | 4 (146–149) | 4 (150–153) | 3 (154–156) |
| Plans | 16 | 11 | 7 | 4 | 5 | 3 | 5 | 4 | 3 | 19 | 3 | 20 | 20 | 17 | 9 | 5 | 7 | 12 | 14 | 8 |
| Tasks | 41 | 25 | 16 | 11 | 9 | 7 | 11 | 5 | 6 | 69 | 11 | 51 | 27 | — | — | 10 | 25 | 29 | 38 | 20 |
| Requirements | 9/9 | 8/8 | 5/5 | 6/6 | 7/7 | 6/6 | 4/4 | 9/9 | 5/5 | 14/14 | 6/6 | 20/20 | 10/10 | 11/11 | 10/10 | 8/8 | 9/9 | 12/12 | 12/12 | 11/11 |
| Commits / span | 140 over 7 days | 115 over 4 days | 60 over 3 days | 65 over 3 days | 68 over 3 days | 45 over 2 days | 86 over 4 days | 53 over 3 days | 47 over 2 days | 166 over 5 days | 71 over 3 days | 210 over 7 days | 183 over 9 days | 103 over 12 days | 101 over 6 days | 70 over 2 days | 82 over 5 days | 160 over 8 days | 131 over 8 days | 64 over 5 days |
| Files changed | 51 code files (+4,476/−779) | 34 non-planning files (+1,335/−208); 101 total | 9 non-planning files (+866/−58); 44 total | 16 non-planning files (+1,743/−293); 67 total | 4 frontend files (+307/−61) plus CLAUDE.md; 53 total before the close | 10 frontend files (+1,424/−134); 39 total before the close | 8 frontend files (+920/−99) | 4 frontend files (+173/−8) plus README, CLAUDE.md, six screenshots and two one-line workflow edits | 11 frontend files (+32/−16), `bootstrap-gcp.sh` +4, `CLOUD-RUN-SETUP.md` +35/−3 | 33 non-planning files (+2,520/−114); 127 total | 8 non-planning files (+605/−34); 50 total before the close | 79 non-planning files (+2,585/−630); 190 total before the close | 17 non-planning files (+3,173/−2,098; +537/−91 without the npm lockfile); 125 total before the close | 15 non-planning files (+141/−57); 849 total before the close | 22 non-planning files (+857/−174); 97 total before the close | 22 backend/frontend source files (+1,373/−128) | 27 non-planning files (+1,154/−203); 79 total before the close | 54 non-planning files (+1,700/−215); 128 total before the close | 23 non-planning files (+576/−107); 350 total before the close | 18 non-planning files (+613/−103); 68 total before the close |
| Gap closure plans needed | 2 (94-04, 94-05) | 1 (98-03) — plus Phase 99 added mid-milestone from Phase 96 UAT | 0 — but three audit blockers closed post-hoc on Phase 100 (secure/validate/re-verify), which is the same cost under a different name | 0 | 1 (107-02, docs-only) | 0 — but review and audit residuals (109 WR-01..03, R-109-1, 108 WR-01) landed as separate commits with re-verification | 1 (111-02, G-111-4) — plus post-audit closing work on 111: 5 review fixes, 5 Nyquist tests, 3 missing artifacts | 0 — audit debt (5 README warnings, the zero-file CI type-check) paid down by quick task 261002-0rt before the close | 0 (114 fixed WR-01/IN-01 in its one round), plus quick task 261004-5ta for 115 WR-01/IN-01 after review | 4 (117-05, 117-06, 119-04, 119-05) — plus the post-audit cleanup (116 WR-01/IN-01..03) and re-verification of 116–118 | 0 — review fixes landed in each phase's one round; 121 IN-01 was a post-audit docstring fix | 4 (Phase 128, inserted from the first audit) | 0 — the first audit's tech_debt items (IN-04, two SUMMARY keys, four stale verifications) were closed in place the same day | 1 (136-06, the two CI defects) — plus the first audit's process artifacts closed same-day by option B | 1 (138-03, G-138-4 from UAT) — plus quick task 261120-om4 for the audit's info-level debt | 0 | 1 (143-03, G-143-2 from UAT) | 3 (147-03..05, stale-cache class from UAT) | 0 — Phase 150's missing VALIDATION.md and SECURITY.md were written after the first audit, which caught one regression (`d2fe2bcf`) | 0 — one rule 2(b) fix plan (155-03, the `frontend/Dockerfile` comments) |
| Milestone audit | passed 9/9, integration 9/9, flows 4/4, 0 blockers | tech_debt 8/8, phases 4/4, integration 8/8, flows 4/4, **0 blockers** | **gaps_found — 3 blockers**, all Phase 100 coverage artifacts, all closed in place; re-scored 5/5, 2/2, 3/3, 4/4 | tech_debt 6/6, phases 3/3, integration 6/6, flows 3/3, **0 blockers** | **passed** 7/7, phases 3/3, integration 4/4, flows 2/2, 0 blockers | tech_debt 6/6, phases 2/2, integration 7/7, flows 4/4, 0 blockers | tech_debt → **passed** after closing in-session: 4/4, phases 2/2, integration 5/5, flows 4/4 | tech_debt 9/9, phases 2/2, integration 5/5, flows 4/4, 0 blockers | tech_debt 5/5, phases 2/2, integration 5/5, flows 2/2, 0 blockers; both pre-close items resolved | tech_debt → **passed** after a same-day cleanup: 14/14, phases 4/4, integration 5/5, flows 2/2 | tech_debt 6/6, phases 3/3, integration 5/5, flows 4/4, **0 blockers** | tech_debt → **passed** after Phase 128: 20/20, phases 6/6, integration 5/5, flows 5/5 | tech_debt → **passed** after a same-day cleanup: 10/10, phases 5/5, integration 5/5, flows 2/2 | tech_debt → **passed** after option B: 11/11, phases 3/3, integration 7/7, flows 3/3 | **passed** first run: 10/10, phases 4/4, integration 5/5, flows 3/3 | passed 8/8, integration 9/9, flows 4/4, no tech debt | **passed** first run: 9/9, phases 3/3, integration 3/3, flows 3/3; one named residual (R-143-01) | **passed**: 12/12, phases 4/4, integration 12/12, flows 6/6; two records fixes in-session; one named residual (IN-03) | tech_debt 12/12, phases 4/4, integration 10/10, flows 3/3, **0 blockers**; re-audited after Phase 150's records; four named residuals from 151 carried | **passed** 11/11, phases 3/3, integration 10/10, flows 3/3; first read tech_debt with three items, all closed the same day; no residuals |
| Closeout | verified_closeout (0 new, 3 carried) | override_closeout (0 new, 2 carried) — four stale digests, diagnosed not re-stamped | override_closeout (3 new, 2 carried) — one stale digest, cause narrowed to a single planning file | override_closeout (6 new, 3 carried) — acknowledgements only; **verification freshness clean** after the `covered_files` root-cause fix | **verified_closeout** (0 new, 2 carried) — two residual todos fixed at the close; 106/107 re-verified and re-fingerprinted | override_closeout (1 new, 2 carried) — one pre-existing todo acknowledged; **verification freshness clean** (108 re-verified 14/14 before close) | **verified_closeout** (0 new, 2 carried) — one debug session resolved, not acknowledged | override_closeout (1 new, 2 carried) — one post-audit todo acknowledged; 113 **re-verified** (not re-stamped) after the paydown staled it | **verified_closeout** (0 new, 2 carried). 115 **re-verified** after the quick task; ADV-1 closed by a second CI run | **verified_closeout** (0 new, 2 carried) — after normalizing two archived `status: verified` reports that crashed 1.16.0's `audit-open` | verified_closeout (0 new, 2 carried) | override_closeout (1 new, 2 carried). Only the dated Railway billing todo; **verification freshness clean** | **verified_closeout** (0 new, 2 carried). Posture: 0 fixable HIGH/CRITICAL, 3 accepted not-affected | verified_closeout (0 new, 3 carried) | verified_closeout (0 new, 3 carried). Posture: 0 fixable HIGH/CRITICAL, 3 accepted not-affected | verified_closeout (0 new, 3 carried). Posture: first scan FOUND (vite, sqlite-libs), fixed in quick task 261216-vov; then 0 fixable HIGH/CRITICAL, 4 accepted not-affected | override_closeout (3 new, 2 carried). Posture: first scan could not run (Docker 500), second FOUND (two Spring CVEs), triaged in quick task 261224-jo5; then 0 fixable HIGH/CRITICAL, 6 accepted not-affected | verified_closeout (0 new, 3 carried). Posture: PASSED on the first scan; 0 fixable HIGH/CRITICAL, 6 accepted not-affected |
| UAT | 4 phases UAT-passed | 96 (4/4), 97 (4/4), 99 (1/1); **98 has no UAT file** — its two human checks were discharged in-session and recorded in 98-VERIFICATION.md | 100 (13/13, 0 issues) and 101 (10/10) — but 100's ran *after* the phase was marked complete, prompted by the audit | 102, 103, 104 all `complete` | 105 (4/4), 106 (3/3), 107 (1/1), 0 issues | 108 (5/5), 109 (6/6); 109 UAT found one pre-existing defect outside the phase | 110 (3/3, after the G-110-4 reversal), 111 (4/5; the one issue, G-111-4, closed by 111-02) | 112 (7/7), 113 (5/5), 0 issues | 114 (3/3), 115 (1/1), 0 issues | 116 (6/6), 117 (2/2), 119 (4/4), 0 issues; 118 docs-only, no UAT | 120 (2/2), 121 (3/3), 122 (4/4), 0 issues | 123 (6/6), 124 (7/7), 126 (5/5), 127 (2/2), 128 (1/1), 0 issues; 125 operator-run, no UAT | 129 (3/3), 131 (2/2), 132 (2/2), 133 (1/1), 0 issues; 130 operator-approved at its deploy checkpoint, no UAT file | 141 (3/3), 142 (2/2) | 143 (2 pass + 1 issue, G-143-2, closed by 143-03), 144 (4/4), 145 (2/2) | 146 (1/1), 147 (4 pass + 2 issues, closed by 147-03..05), 148 (4/4), 149 (5/5) | 151 (2/2), 152 (3/3), 153 (1/1, logged-out); 150 evidence-only, no UAT file | No UAT files; the browser and live checks are recorded in 154 and 156 |

**Trend confirmed in v5.1 — the staleness question is now a solved procedure, not a judgment call.**
v5.0 established that `verification: stale` is a fingerprint question; v5.1 closed the loop by
measuring what re-verification actually buys. Every phase's `covered_files` includes
`.planning/REQUIREMENTS.md` and its own PLAN/SUMMARY — both of which the close itself edits or
moves — so freshness cannot survive the archive step. Proven by checking v5.0's archived phases,
all re-verified at their own close and all reading DEAD covered paths today. The procedure is now:
diagnose, record the cause, close as `override_closeout`. Do not spend verification runs on it.

**Trend extended in v5.2 — staleness diagnosis is now a one-command check.**
`git diff --name-only <digest-refresh commit>..HEAD` intersected with `covered_files` settles the
question outright. At this close it named exactly one file, `.planning/v5.2-MILESTONE-AUDIT.md`,
with zero source files and zero phase artifacts — so the verdict took minutes, not a verification
run. The v5.1 conclusion holds unchanged and for the same structural reason.

**Trend resolved in v5.3 — the staleness had one root cause, and it is now fixed.** The v5.1 and
v5.2 entries above concluded that freshness "cannot survive the close" and that the right procedure
was diagnose, record, override. At the v5.3 close, `git diff` against each verification commit
showed that the **only** changed covered file was `.planning/REQUIREMENTS.md`. It is milestone-wide,
and every later plan close edits it, so it staled every earlier phase within the milestone. Dropping it
from `covered_files` and recomputing the digest made all three phases read `passed`. CLAUDE.md now
tells `gsd-verifier` not to list it. Archival still moves covered paths, so digests of *archived*
phases go dead after the close. Nothing gates on that. What mattered was freshness *at* the close,
and that is now achievable.

**New trend to watch — the artifact-coverage gap lands on the phase that ships the code.** v4.1's
Phase 76 shipped with no `VERIFICATION.md`. v5.2's Phase 100 shipped with no `SECURITY.md`, no
`VALIDATION.md`, *and* a verification measured against a superseded tree. In both cases the
milestone audit was the only layer that could see it, because a phase that never wrote an artifact
has nothing to fail. In both cases the affected phase was the user-facing one. Worth a standing
pre-close check of each phase's artifact set against the active `workflow.*` capabilities, rather
than trusting STATE.md's own list of open items — which at this close named two items and got the
phase wrong on both.

**Trend worth naming:** Nyquist coverage has now degraded **four** milestones running (v4.0: 3/5 at
audit time, filled retroactively; v4.1: 1/3, not filled; v4.2: 1/6 compliant; v4.3: **0/4
compliant**, its one partial deliberate). Documenting the
rule in PROJECT.md after v4.0 demonstrably did not change behavior, and neither did restating it
after v4.1. v4.2 reconciled exactly one phase (78) and only because the milestone audit surfaced
it at close. v4.3 reconciled none — the first milestone with zero compliant phases, and the fourth
consecutive one where a documented rule changed nothing.

The pattern is now clear enough to name precisely: **`VALIDATION.md` gets seeded at plan time and
abandoned, because nothing forces reconciliation at phase end.** `audit-open` has no validation
category, so a missing or draft file is invisible between milestone closes. Any real fix has to
put the check somewhere that runs per-phase — a documented rule has failed three times.

**Second trend, new in v4.2:** the close cost more than several phases, because gsd-core 1.11.0
widened `audit-open` to scan archived phases and surfaced 13 inherited artifacts from v0.1–v2.7
that no prior close could see. That is one-time debt, not a recurring cost — but it is a reminder
that "clean at close" was previously a statement about the scanner's reach, not about the repo.

That second trend resolved as predicted: **v4.3's close was cheap** — 3 acknowledged items against
v4.2's 10, and no inherited-artifact sweep. The one-time debt stayed one-time.

**Third trend, new in v4.3 — guard mass is now growing faster than the code it guards.**
`scripts/__tests__/` is 6,027 lines against a 4,451-line backend, and a single suite
(`failsafe-binding.test.sh`, 2,266 lines) is 38% of that against a ~30-line pom stanza. The
mechanism is visible and repeatable: adversarial review has no natural stopping point, a
non-vacuity floor commented as "the one number that should only go up" ratchets, and enumerated
spellings are never retired once the technique they enumerated is replaced by a closed property.
v4.3 wrote the calibration rules that name this; whether they bind is a v4.4 observation, not a
v4.3 claim.

**v4.4 verdict on that third trend: the rules bind — partially, and the honest reading matters.**
Phase 89 *removed* corpus ids and assertions rather than adding them, demoted a drafted
negative-control test to a one-off manual check (rule 5), and replaced the global ceiling with
per-suite proportionality. `scripts/__tests__/` is now **5,873 lines** against a 4,451-line backend
(re-derived at close), down from 6,027 — the first milestone in this project's history where guard
mass *shrank*. But `failsafe-binding.test.sh` is 2,136 lines and still ~36% of the suite total:
TEST-18 changed how its size is *judged*, not the size. That was the correct order — a metric whose
shape is wrong should be fixed before anyone pays it down — and it is also why "right-sizing"
overstates what shipped. The recorded paydown direction is the corpus machinery, never the verdict
functions.

**v4.4 verdict on the Nyquist trend: the artifact gap closed, the underlying question did not.**
All four phases have a `VALIDATION.md` — the first time in five milestones — which ends a
four-milestone slide. But 0/4 read `nyquist_compliant: true`: three record `false` *deliberately*,
as a direct consequence of calibration rules that bound guard growth, and 90's file was
reconstructed from artifacts after the fact rather than written during the phase. So the
per-phase reconciliation habit did improve, while the diagnosis from v4.3 stands unchanged:
nothing forces reconciliation at phase end, `audit-open` still has no validation category, and 91's
file only landed because the *milestone audit* flagged its absence. Documented rules have now
failed to fix this five milestones running; the fix has to run per-phase.

**New trend, first observable in v4.4 — a phase can ship a defect in exactly its own subject.**
Phase 91 wrote the archive policy *and* shipped a doc-link citation that was green in the working
tree and red in a clean checkout. Phase 87 (v4.3) prohibited the working `truncate` fix in its own
plan and shipped the broken one. Both passed a code review. The common shape is reasoning from a
model of the mechanism instead of measuring it — a tag name instead of computed `display`, a local
`ls` instead of a fresh clone — and being *the phase about that mechanism* is no protection at all.
Worth watching whether a third instance appears.
