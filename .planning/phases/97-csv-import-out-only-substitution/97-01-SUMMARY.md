---
phase: 97-csv-import-out-only-substitution
plan: 01
subsystem: csv-import
tags: [csv-parser, substitution-events, match-timeline, testcontainers]

# Dependency graph
requires:
  - phase: 96
    provides: no shared vocabulary/coordinate/file overlap — this plan is independent of Phase 96's position-vocabulary work
provides:
  - "CsvParser.java Subs-block fork accepting an OUT-only substitution line (no incoming player) alongside the existing IN/OUT pair"
  - "MatchEventTimeline.tsx isOutOnlySubstitution render predicate threaded through SubstitutionLine, EventIcon and srLabel"
  - "Backend and frontend test pins for both sides of the D-97-07 grammar boundary (accept OUT-only, still throw on neither-marker and on the IN-only mirror shape)"
affects: [csv-import, match-timeline, plan 97-02]

actuals:
  tokens: 2932
  tasks: 2
  commits: 2
  plan_head_before: 8d49f8870dbb238a09316d2d950d3ec2a266238f

tech-stack:
  added: []
  patterns:
    - "Grammar fork gated on an explicit trailing-suffix regex (\\s+OUT$), reusing the same regex already applied on the two-sided path, rather than a new parsing mode"
    - "Single module-local render predicate (isOutOnlySubstitution) threaded through every render site that needs to discriminate the new case, instead of repeating the null-check condition"

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/csvimport/CsvParser.java
    - backend/src/test/resources/csvimport/test-game-9v9.csv
    - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
    - backend/src/test/java/com/futbold/csvimport/CsvParserTest.java
    - frontend/src/features/match/MatchEventTimeline.tsx
    - frontend/src/features/match/MatchEventTimeline.test.tsx

key-decisions:
  - "D-97-07: no-' IN '-separator Subs lines fork on a trailing ' OUT' suffix — match it and the line is a player-off event with null playerIn; match neither marker and it still throws IllegalArgumentException naming the missing separator"
  - "D-97-08: the IN-only mirror shape stays out of scope and still throws — pinned by a new test rather than silently accepted"
  - "D-97-10: missingInSeparatorThrowsIllegalArgument was repointed (not deleted) from the now-valid 'Bob OUT' literal to 'Bob' (neither marker), keeping it as the repo's only guard against a malformed Subs line importing as a silent half-event"
  - "Tracer feedback gate (Task 1) raised a checkpoint:human-verify because UC-3/UC-4 require real-browser layout proof jsdom cannot provide. Developer decision: defer that proof to end-of-phase UAT and proceed to Task 2 — matches this project's recorded precedent (Phases 90/92/94) and CLAUDE.md's explicit rule that a jsdom class assertion cannot stand in for a real-browser truncation/wrap check."

requirements-completed: [IMPT-14]

coverage:
  - id: D1
    description: "A CSV whose Subs section holds an OUT-only line (e.g. '53:49,  Sub: Bruno OUT') imports without error and yields a sub event with a null incoming player (ROADMAP criterion 1, IMPT-14, D-97-07)"
    requirement: "IMPT-14"
    verification:
      - kind: unit
        ref: "CsvParserTest#outOnlySubstitutionParsesWithNullPlayerIn"
        status: pass
      - kind: unit
        ref: "CsvImportServiceTest — new fixture-backed case, minute-53 Bruno entry, playerInCsvName null"
        status: pass
    human_judgment: false
  - id: D2
    description: "A normal 'Sub: X IN Y OUT' line still parses to the same incoming/outgoing pair — no regression to the existing two-sided path (ROADMAP criterion 3)"
    verification:
      - kind: unit
        ref: "CsvParserTest#parseSubs (13-sub count pin on the 7v7 fixture, byte-unchanged)"
        status: pass
      - kind: unit
        ref: "MatchEventTimeline.test.tsx sibling two-sided substitution case (unmodified, still green)"
        status: pass
    human_judgment: false
  - id: D3
    description: "A Subs line with neither the ' IN ' separator nor a trailing ' OUT' suffix still throws IllegalArgumentException naming the missing separator (D-97-07, D-97-10)"
    verification:
      - kind: unit
        ref: "CsvParserTest#missingInSeparatorThrowsIllegalArgument"
        status: pass
    human_judgment: false
  - id: D4
    description: "An IN-only Subs line still throws — the mirror-image shape stays out of scope (D-97-08)"
    verification:
      - kind: unit
        ref: "CsvParserTest#inOnlySubstitutionStillThrowsIllegalArgument"
        status: pass
    human_judgment: false
  - id: D5
    description: "UC-1 core render: an OUT-only SUBSTITUTION shows the outgoing name alone via NameNode, an ArrowDown glyph, and a 'Player off' sr-only label — and a normal two-sided substitution keeps ArrowLeftRight and 'Substitution' (D-97-01, D-97-02, D-97-03)"
    verification:
      - kind: unit
        ref: "MatchEventTimeline.test.tsx#'renders an OUT-only substitution as the outgoing name alone with an ArrowDown glyph and \"Player off\" label (D-97-01..04)'"
        status: pass
    human_judgment: false
  - id: D6
    description: "UC-1 full prominence: an OUT-only substitution never receives the offset/dimmed treatment reserved for own and opponent goals (D-97-04)"
    verification: []
    human_judgment: true
    rationale: "EventRow's offset expression is gated only on eventType === 'GOAL' and was verified byte-unchanged by code read, so an OUT-only SUBSTITUTION structurally cannot receive it — but the actual rendered opacity/offset outcome is a real-browser visual check. Deferred to end-of-phase UAT per the developer's 2026-09-17 checkpoint-resolution decision, not substituted with a jsdom class assertion (CLAUDE.md: a passing jsdom class assertion is not proof of a real layout/visual property)."
  - id: D7
    description: "UC-2: the OUT-only branch is per-row and carries no list-level state, so the populated-list case is exactly the single-row case"
    verification:
      - kind: other
        ref: "isOutOnlySubstitution(event) in MatchEventTimeline.tsx — reads only eventType/playerName/guestPlayerName off the single MatchEvent argument passed in; no shared or list-level state introduced (code-verified)"
        status: pass
    human_judgment: false
  - id: D8
    description: "UC-3: the lone outgoing name wraps freely with no truncate and no line-clamp class on any name span — verified in a real browser, not jsdom"
    verification: []
    human_judgment: true
    rationale: "jsdom has no layout engine and this project has already shipped a truncation defect that a jsdom class-assertion passed through for its entire life (CLAUDE.md, UI Components). Real-browser check deferred to end-of-phase UAT per the developer's 2026-09-17 checkpoint-resolution decision."
  - id: D9
    description: "UC-4: a long free-text guest name on an OUT-only row renders through NameNode as the name followed by a guest marker, italic and muted, and wraps rather than clipping — verified in a real browser, not jsdom"
    verification: []
    human_judgment: true
    rationale: "Same real-browser requirement as D8. No OUT-only+guest jsdom case was authored as a substitute — the existing D-09 wrap test at MatchEventTimeline.test.tsx:254 covers a two-sided substitution with a guest, not the OUT-only shape. Deferred to end-of-phase UAT per the developer's 2026-09-17 checkpoint-resolution decision."
  - id: D10
    description: "UC-5: several OUT-only events in one match each render as an independent row with identical treatment under the existing minute sort, with no grouping, counting or summary logic"
    verification: []
    human_judgment: true
    rationale: "No automated test exercises two or more OUT-only events in a single timeline. D7's statelessness proof makes multi-row independence a structural corollary, but this specific must-have was not directly exercised by a test at authoring time — routed to human review rather than an unproven auto-pass."

duration: ~65min (Task 1 + operator checkpoint pause + Task 2; Task 2 active time ~25min)
completed: 2026-09-17
status: complete
---

# Phase 97 Plan 01: CSV Import — OUT-only Substitution Summary

**Parser fork accepts a `Sub: X OUT` line with no incoming player as a null-playerIn substitution event, rendered in the match timeline as a downward-arrow "Player off" row, with both grammar boundaries (neither-marker, IN-only) pinned by tests.**

## Performance

- **Duration:** ~65 min wall clock across two tasks (includes an operator checkpoint pause between Task 1 and Task 2 while the tracer feedback gate's real-browser-check deferral was decided — not active execution time). Task 2 alone: ~25 min.
- **Started:** 2026-09-17T09:05:40-04:00 (Task 1 commit)
- **Completed:** 2026-09-17T14:12:28Z
- **Tasks:** 2
- **Files modified:** 6

## Accomplishments

- `CsvParser.java`'s Subs block now forks on the trailing `\s+OUT$` suffix when there's no `' IN '` separator, emitting a `SubEvent` with `playerIn=null` for a player-off line, while a line matching neither marker still throws `IllegalArgumentException` naming the missing separator.
- The real anonymized line `53:49,  Sub: Bruno OUT` is restored to `test-game-9v9.csv` at its faithful slot between the two 53:49 Swap lines, proven end to end by a new `CsvImportServiceTest` case.
- `MatchEventTimeline.tsx` gained one module-local predicate, `isOutOnlySubstitution`, used at all three render sites (`SubstitutionLine`, `EventIcon`, `srLabel`) to render the outgoing name alone with an `ArrowDown` glyph and a "Player off" screen-reader label, with the existing two-sided path and `EventRow`'s `offset` expression left untouched.
- Both sides of the D-97-07 grammar boundary are now pinned in `CsvParserTest.java`: `missingInSeparatorThrowsIllegalArgument` repointed to the one shape still rejected (neither marker), plus two new tests — `outOnlySubstitutionParsesWithNullPlayerIn` and `inOnlySubstitutionStillThrowsIllegalArgument` (D-97-08, the deferred IN-only mirror shape).
- Full gates green: backend unit suite (72/72), `mvn -B verify` with all seven Testcontainers ITs (Docker confirmed running — PlayerViewControllerIT, PlayerViewDeactivatedResolutionIT, MatchControllerIT, V13BackfillMigrationIT, TournamentControllerIT, AggregateStatsControllerIT, PlayerControllerIT, all green, no eighth IT added), and the CLAUDE.md frontend gate (lint + 441 unit tests across 42 files + build).

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end OUT-only substitution — one line, one path** - `0f5aaad1` (feat) — committed by the prior executor, verified independently on disk by the orchestrator before this continuation began.
2. **Task 2: Pin the strict-parse boundary and run the full gates** - `0ac2ecf5` (test)

**Plan metadata:** committed together with this SUMMARY, STATE.md and ROADMAP.md (this SUMMARY's own commit).

## Files Created/Modified

- `backend/src/main/java/com/futbold/csvimport/CsvParser.java` - Subs-block fork accepting an OUT-only line
- `backend/src/test/resources/csvimport/test-game-9v9.csv` - Restored the real anonymized `53:49,  Sub: Bruno OUT` line at its faithful slot
- `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` - New fixture-backed assertion for the minute-53 `Bruno` entry's null `playerInCsvName`
- `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` - Repointed `missingInSeparatorThrowsIllegalArgument`; added `outOnlySubstitutionParsesWithNullPlayerIn` and `inOnlySubstitutionStillThrowsIllegalArgument`
- `frontend/src/features/match/MatchEventTimeline.tsx` - `isOutOnlySubstitution` predicate threaded through `SubstitutionLine`, `EventIcon`, `srLabel`; `ArrowDown` added to the `lucide-react` import
- `frontend/src/features/match/MatchEventTimeline.test.tsx` - New jsdom case pinning the OUT-only render (name alone, `lucide-arrow-down` present, `lucide-arrow-left-right` absent, "Player off" label)

## Decisions Made

- D-97-07/D-97-08/D-97-09/D-97-10 implemented exactly as locked in `97-CONTEXT.md` — no deviation from the planned grammar boundary.
- Tracer feedback gate (raised by the prior executor after Task 1, `gate="blocking"`) resolved by the developer: defer the UC-3/UC-4 real-browser layout proof to end-of-phase UAT and proceed to Task 2, per this project's recorded precedent (STATE.md, Phases 90/92/94) for the same class of jsdom-cannot-observe-layout check.

## Deviations from Plan

None — plan executed exactly as written. Task 2 touched only the one file (`CsvParserTest.java`) named in its `files_modified`.

## Issues Encountered

None. Docker was confirmed running (server 29.3.1) before Task 2's `mvn -B verify` leg, so the plan's Docker-unavailable contingency did not apply — all seven Testcontainers ITs ran and passed.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 97-01 is complete. Plan 97-02 (per the frontmatter `affects` list) can proceed independently.
- **Not yet resolved:** the real-browser human-check for UC-3, UC-4 and D-97-04 (wrap behavior, guest-marker styling, full-prominence/no-dimming for an OUT-only substitution row) is deferred to end-of-phase UAT, per the developer's explicit checkpoint decision. Recorded in `.planning/WINDOWS.md` (kind: `unrun-verify`) so it stays visible through to `/gsd-ship`. Do NOT mark IMPT-14's UI-facing UC-3/UC-4 truths as independently verified until that UAT pass runs.
- Phase 97's ROADMAP checkbox and REQUIREMENTS.md IMPT-14 row should only flip to `Complete` after that end-of-phase UAT pass, per CLAUDE.md's "Phase completion is NOT automatic" rule — this SUMMARY intentionally does not claim phase-level completion.

---
*Phase: 97-csv-import-out-only-substitution*
*Completed: 2026-09-17*

## Self-Check: PASSED

- FOUND: backend/src/main/java/com/futbold/csvimport/CsvParser.java
- FOUND: backend/src/test/resources/csvimport/test-game-9v9.csv
- FOUND: backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
- FOUND: backend/src/test/java/com/futbold/csvimport/CsvParserTest.java
- FOUND: frontend/src/features/match/MatchEventTimeline.tsx
- FOUND: frontend/src/features/match/MatchEventTimeline.test.tsx
- FOUND commit 0f5aaad1 (Task 1) in `git log --oneline --all`
- FOUND commit 0ac2ecf5 (Task 2) in `git log --oneline --all`
- Re-ran acceptance criteria: `CsvParserTest` 23/23 pass, `mvn -B test` 72/72 pass, `mvn -B verify` all 7 Testcontainers ITs pass, frontend lint/test(441)/build all green, `test-game.csv` shows zero diff.
