# Phase 140: Verification Records & Postgres 18 Assessment - Pattern Map

**Mapped:** 2026-11-19
**Files analyzed:** 11 (5 regenerated reports, 1 new assessment, 2 todo moves/rewrites, 2 wording edits, plus an optional fix plan)
**Analogs found:** 10 / 11. No product code is touched, so there are no code analogs. The optional regression-test fix plan has none, because it only exists if D-02 fires.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match |
|---|---|---|---|---|
| `.planning/milestones/v5.1-phases/97-csv-import-out-only-substitution/97-VERIFICATION.md` | verification record | verifier-regenerated | `.planning/milestones/v6.2-phases/136-publish-cleanup-done-docs/136-VERIFICATION.md` (v4, re_verification block) | exact |
| `.planning/milestones/v5.2-phases/100-filter-defaults-roster-ordering/100-VERIFICATION.md` | verification record | verifier-regenerated | same | exact |
| `.planning/milestones/v5.7-phases/112-roster-avatar-link/112-VERIFICATION.md` | verification record | verifier-regenerated | 136 (frontmatter) + 124 (superseded section) | exact |
| `.planning/milestones/v6.0-phases/124-roster-rework/124-VERIFICATION.md` | verification record | verifier-regenerated | itself (already has superseded section, line 162) | exact |
| `.planning/milestones/v6.2-phases/136-publish-cleanup-done-docs/136-VERIFICATION.md` | verification record | verifier-regenerated | itself | exact |
| `.planning/phases/140-.../140-PG18-ASSESSMENT.md` | assessment doc | desk research | `.planning/milestones/v6.1-phases/129-security-baseline-review-policy/129-SEED-001-ASSESSMENT.md` | role-match |
| `.planning/todos/pending/2026-11-05-fix-stale-archived-verification-reports.md` | todo | `git mv` to `completed/` | `.planning/todos/completed/2026-11-03-scrub-minors-names-from-head-and-history.md` | exact |
| `.planning/todos/pending/2026-11-12-explore-coordinated-postgres-18-upgrade.md` | todo | close and replace, or rewrite in place | same | exact |
| `.planning/REQUIREMENTS.md` (VER-01, line 31) | requirements | text edit | n/a | n/a |
| `.planning/ROADMAP.md` (Phase 140 goal and criterion 1, lines ~437-451) | roadmap | text edit | n/a | n/a |

## Pattern Assignments

### The five VERIFICATION reports (verification record, verifier-regenerated)

The verifier writes these, and the digest comes from `gsd_run query verification.fingerprint <phaseDir> <files...>`. The planner must not hand-author them. The patterns below are the target shape for the verifier prompt and for reviewing its output.

**Analog:** `136-VERIFICATION.md` lines 1-48. This is a v4 digest with a `re_verification` block.

**Frontmatter shape** (136-VERIFICATION.md:1-5, 30-47):
```yaml
---
phase: 136-publish-cleanup-done-docs
verified: 2026-11-15T05:10:00Z
status: passed
score: 12/12 must-haves verified
covered_files:
  - .planning/phases/136-.../136-01-PLAN.md      # artifacts, sorted, one path per line
  - CLAUDE.md
  - scripts/deploy-cloudrun.sh
covered_digest: "v4:sha256:<64 hex>"              # from verification.fingerprint, never typed
covered_files_note: "Shared planning docs (REQUIREMENTS.md, ROADMAP.md, STATE.md) deliberately left out per CLAUDE.md § Verification fingerprints. ..."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 12/12
  reason: "<why the previous report read stale>"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---
```
Body headers to keep (136:50-62): `# Phase N: ... Verification Report`, `**Phase Goal:**`, `**Verified:**`, `**Status:**`, `**Re-verification:** Yes. The baseline is ...`.

**Per-report deltas (CONTEXT D-05):**
- **97 and 100:** drop `".planning/REQUIREMENTS.md"` from `covered_files`. 97 lists it at line 9, quoted-string style. 100's drift is only ROADMAP/REQUIREMENTS. Both currently carry v1 digests and move to v4.
- **112 and 124:** repoint dead `.planning/phases/NN-*/...` entries to `.planning/milestones/vX.Y-phases/NN-*/...` (v5.7 for 112, v6.0 for 124).
- **136:** keep `CLAUDE.md` (D-07). Add a sentence to the report and the `covered_files_note`: a later CLAUDE.md edit, including the v6.3 close, re-stales 136. Also keep `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md`.
- **All:** `covered_files` never lists REQUIREMENTS.md, ROADMAP.md or STATE.md. Put requirement evidence in the report body.

**Superseded-truth scoring analog (D-01).** Two precedents exist:

1. `124-VERIFICATION.md:162-170` is a standalone section. Copy this shape for 97, 112, 124 and 136:
```markdown
### Superseded Plan Clauses (intended later changes, not regressions)

Carried forward unchanged from the prior report:

- `RosterPage.tsx` byte-identity clauses (changed by Phase 127; the intent holds)
- the "two nulls unordered" assumption, which Phase 128 strengthened to jersey order

This round adds none.
```
Also `124-VERIFICATION.md:108`: `✓ VERIFIED (pattern superseded)` with the commit named (`Phase 128 commit 5c06c0ff`).

2. `110-VERIFICATION.md:20-45` uses the frontmatter `overrides:` list. Its `reason:` text names the superseding commit, for example "Superseded by the WR-01 fix (commit de254f77)", and each entry carries `accepted_by` and `accepted_at`. Set `overrides_applied: N` to match. Use this form when a must-have truth is changed on purpose. The status stays `passed`.

The CONTEXT specifics require each superseded truth to name the phase AND commit. Likely supersessions:
- 97's timeline: Phases 104 and 106.
- 112's avatar link: Phase 119, 44px tap target.
- PlayerTable comparator and deactivated-name rendering: Phases 124, 127 and 128.
- 124's `GetLinkDialog.test.tsx`: Phase 133 mock reset (a source change, not a supersession).

**Status verification command (D-05 pass condition):**
```bash
gsd_run query verification.status <archivedPhaseDir>   # run from a clean checkout of the final commit
# gsd_run = ~/.claude/gsd-core/bin/gsd_run
```
D-03 route probe: `git worktree add --detach "$(mktemp -d)/check" HEAD`, run, then `git worktree remove --force`.

**v4 reports with `covered_files_note` for comparison:** `110-VERIFICATION.md:~31` (digest recomputed at HEAD with the rationale), `139-VERIFICATION.md:1-24` (the newest v4, with a short frontmatter).

---

### `140-PG18-ASSESSMENT.md` (assessment doc, desk research)

**Analog:** `.planning/milestones/v6.1-phases/129-security-baseline-review-policy/129-SEED-001-ASSESSMENT.md`. Its H2 skeleton, by line, is:
`# Phase 129 — SEED-001 Assessment (SEC-04)` (1), `## Inventory` (87), `## Discovery` (509), `## Not measured: <surface>` (558), `## Options` (570, a table of remedies with costs), `## Go/no-go` (623), `### Preconditions` (637), `## Outcome` (687, appended later).

**Go/no-go block to copy** (lines 623-634):
```markdown
## Go/no-go

**Question:** If the repository goes public (a listed Future Requirement), which remedy, and is it a go?

**Decision:** NO-GO — going public is fine as-is for these 13 identifiers, subject to the preconditions below; no remedy in the Options table earns its cost.

**Why:** <one paragraph: the gain vs cost reasoning>

### Preconditions
1. Re-run ...
```
For 140, the Question is "Should Postgres 16 move to 18 as one coordinated change?". The bold `**Decision:**` line must be GO or NO-GO per D-10. On NO-GO, add a `### Revisit trigger` subsection (D-12). The assessment is a SELF-CONTAINED doc, so use the same H2 order: Inventory (the six places) → Evidence → Options → Go/no-go. Use placeholder project ids (`<PROJECT_ID>`) in the doc, never real values (memory `feedback-docs-portability-completeness`).

**Suggested sections beyond the mandated closing one (Claude's discretion):** `## Inventory (the six places)`, `## Cloud SQL` (read-only `gcloud sql instances describe` and `gcloud sql tiers list` evidence, and whether POSTGRES_18 is offered for db-f1-micro ENTERPRISE in us-central1), `## Tooling support` (Flyway, pgJDBC, Testcontainers, Homebrew, Docker Hub), `## Options`, `## Go/no-go`.

---

### Todo close and replace (todo, git mv)

**Analog:** `.planning/todos/completed/2026-11-03-scrub-minors-names-from-head-and-history.md`. A completed todo keeps its original frontmatter (`created`, `title`, `area`, `resolves_phase: 136  # ...`) unchanged. No `resolved:` field is added. The move itself is the state change.

**Frontmatter shape of the pending todos** (2026-11-12-explore-...md:1-9):
```yaml
---
created: 2026-11-12T00:00:00.000Z
title: Explore a coordinated Postgres 16 → 18 upgrade ...
area: infrastructure
resolves_phase: 140  # v6.3 OPS-29 (assessment only; no upgrade ships)
audit_acknowledged:
  milestone: v6.2
  at: 2026-11-15
---
```
**Procedure** (CLAUDE.md, "A phase that needs UAT never closes its own todos"):
```bash
git mv .planning/todos/pending/<todo>.md .planning/todos/completed/
# commit message: docs(phase-140): close K resolved todo(s)
```
- The VER-01 todo (`2026-11-05-fix-stale-archived-verification-reports.md`) moves once all five read non-stale.
- The PG18 todo moves on either decision. On NO-GO, create a new pending todo with `resolves_phase: null` and the revisit trigger in the body, or rewrite in place. For a replacement, copy the frontmatter shape above and drop `audit_acknowledged`. Use `resolves_phase: null  # <reason>` as in `2026-11-13-review-local-scratch-after-v6-2-close.md`. On GO, plant a seed (planner to look under `.planning/seeds/` for the SEED format; not mapped here).
- Do not reference `.planning/todos/` paths from live docs without a check: `doc-links.test.sh` scans live docs.

---

### Wording edits (REQUIREMENTS.md, ROADMAP.md)

Text only (D-06). Do not touch the traceability Status cell, which must stay in the `Pending`/`Complete` enum.

- `.planning/REQUIREMENTS.md:31`, current text:
  `- [ ] **VER-01**: The archived VERIFICATION reports of phases 97, 100, 112 and 124 are re-verified so ...`
  becomes "phases 97, 100, 112, 124 and 136".
- `.planning/ROADMAP.md:439-440` (goal says "The four archived verification reports") and `:448` (criterion 1 says "phases 97, 100, 112 and 124 ... any of the four"). Change these to five and add 136.
- The table row `| VER-01 | Phase 140 | Pending |` (REQUIREMENTS.md:68) is unchanged.
- The ROADMAP progress table header (`Phase | Plans Complete | Status | Completed`) must not change.

---

## Shared Patterns

### Fingerprint discipline (all five reports)
**Source:** CLAUDE.md § "Verification fingerprints". Never hand-write a digest. Never list REQUIREMENTS/ROADMAP/STATE in `covered_files`. New digests carry the `v4:sha256:` prefix.

### Regression fix route (D-02)
**Source:** CLAUDE.md Calibration rule 2(b), and memory `regression-test-red-check-rq-act-flush`. A genuine regression gets a fix plan with one regression test, red-checked by reverting the fix. Run `cd frontend && npm run lint && npm run test && npm run build` for any `frontend/` change. Memory `frontend-vitest-parallel-flakiness`: use `--no-file-parallelism` if the full run flakes.

### Scratch
Scratch work for the PG18 trial goes in the session scratchpad, never in the repo.

## Postgres 16 pin locations (read-only citations for the assessment)

**Matches the six coordinated places in D-09:**

| # | Place | file:line |
|---|---|---|
| 1 | Cloud SQL create | `scripts/bootstrap-gcp.sh:143` (`--database-version=POSTGRES_16`; `--edition=ENTERPRISE` at :145; backup flag comment at :139) |
| 1 | Cloud SQL doc | `docs/CLOUD-RUN-SETUP.md:586` ("`db-f1-micro` on Postgres 16 requires `--edition=ENTERPRISE`") |
| 2 | Homebrew | `CLAUDE.md:7`; `README.md:51`, `:101`; `docs/DB-MIGRATION.md:51`, `:57`, `:96`, `:98`, `:532`, `:550`, `:597`, `:613`; `scripts/db-export-cloudsql.sh:6`; `scripts/__tests__/db-migration.integration.test.sh:62` |
| 3 | compose | `docker-compose.yml:3` (`image: postgres:16`) |
| 4 | Testcontainers (11 occurrences) | `backend/src/test/java/com/futbold/`: `playerview/PlayerViewDeactivatedResolutionIT.java:39`, `tournament/TournamentControllerIT.java:33`, `csvimport/CsvImportReimportParseIT.java:41`, `stats/V16PositionRewriteMigrationIT.java:40`, `playerview/PlayerViewControllerIT.java:44`, `tournament/V13BackfillMigrationIT.java:37`, `match/V17MatchFormationMigrationIT.java:39`, `player/PlayerLastSeasonTieBreakIT.java:29`, `match/MatchControllerIT.java:31`, `stats/AggregateStatsControllerIT.java:62`, `player/PlayerControllerIT.java:27`. Each is `new PostgreSQLContainer<>("postgres:16")`. The count is 11, matching the eleven ITs. |
| 5 | CI client | `.github/workflows/ci-cloudrun.yml:83-93` (comment at 83-86, step name :87, `postgresql-client-16` and `/usr/lib/postgresql/16/bin` in the step body); `.github/workflows/ci-railway.yml:92-102` (step name :96) |
| 6 | Script harness | `scripts/__tests__/db-migration.integration.test.sh:7`, `:34` (`readonly PG_IMAGE="postgres:16"`), `:57` (client-major comment) |

**Docs and comments that also say 16 (will need edits if GO, not part of the six):**
- `README.md:28`, `backend/README.md:3`, `docs/DB-MIGRATION.md:62` and `:289`, `scripts/__tests__/README.md:128`, `.planning/PROJECT.md:1141`.
- `scripts/ci-classify-backend-failure.sh:11` and `scripts/__tests__/ci-classify-backend-failure.test.sh:103,111,161,230,242` use "postgres:16" in captured-log fixtures and comments. These are real captured logs, so they should NOT be edited on an upgrade.
- Comments in `V16PositionRewriteMigrationIT.java:29` and `V17MatchFormationMigrationIT.java:29`.

**Driver and Flyway evidence** (for the "re-check" part of D-09): `backend/pom.xml:43-44` (`<postgresql.version>42.7.14</postgresql.version>` override, with a comment above at ~:40), `:84-89` (`flyway-core` and `flyway-database-postgresql`; versions are managed by the Spring Boot parent).

## No Analog Found

| File | Reason |
|---|---|
| Optional D-02 regression-fix plan and test | It only exists if a genuine regression is found. If so, the analog is the nearest existing test next to the broken file (for example `PlayerTable.test.tsx`). |
| A "seed" file (only on GO) | Not mapped. The planner should look under `.planning/seeds/` (archived: `.planning/milestones/seeds/SEED-002`). |

## Metadata

**Analog search scope:** `.planning/milestones/*-phases/*VERIFICATION.md`, `.planning/phases/13[7-9]-*`, `.planning/todos/{pending,completed}`, `.planning/milestones/v6.1-phases/129-*`, repo-wide grep for the Postgres pins (excluding `.planning/milestones`, `.planning/phases`, `target`, `node_modules`).
**Tracked-source gate:** all analog paths are under `.planning/` or tracked source. No gitignored mirror paths are named.
**Pattern extraction date:** 2026-11-19
