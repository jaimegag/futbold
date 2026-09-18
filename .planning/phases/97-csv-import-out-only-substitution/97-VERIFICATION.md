---
phase: 97-csv-import-out-only-substitution
verified: 2026-09-18T02:55:00Z
status: passed
score: 14/14 must-haves verified
covered_files:
  - ".planning/REQUIREMENTS.md"
  - ".planning/phases/97-csv-import-out-only-substitution/97-01-PLAN.md"
  - ".planning/phases/97-csv-import-out-only-substitution/97-01-SUMMARY.md"
  - ".planning/phases/97-csv-import-out-only-substitution/97-02-PLAN.md"
  - ".planning/phases/97-csv-import-out-only-substitution/97-02-SUMMARY.md"
  - "backend/src/main/java/com/futbold/csvimport/CsvParser.java"
  - "backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java"
  - "backend/src/test/java/com/futbold/csvimport/CsvParserTest.java"
  - "backend/src/test/resources/csvimport/test-game-9v9.csv"
  - "frontend/src/features/match/MatchEventTable.test.tsx"
  - "frontend/src/features/match/MatchEventTable.tsx"
  - "frontend/src/features/match/MatchEventTimeline.test.tsx"
  - "frontend/src/features/match/MatchEventTimeline.tsx"
covered_digest: "v1:sha256:69ca725fb3f25a0590df5c70fb207c369756bd946f5ca534c89cfd58789bf0ac"
behavior_unverified: 0
overrides_applied: 0
behavior_unverified_items: []
decision_coverage:
  honored: 11
  total: 11
  not_honored: []
re_verification:
  previous_status: human_needed
  previous_score: 13/13
  previous_commit: de32c0a9
  reason: "Regenerated against HEAD. Commit a9298e35 (WR-01 fix) modified CsvParser.java and CsvParserTest.java — both inside the prior report's covered_files — so its covered_digest no longer matched HEAD. The three previously-deferred real-browser checks also completed and passed (97-UAT.md, commit aa1a89c0), plus a fourth (UC-5/D10) that had been missing from the UAT file entirely."
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  human_items_resolved:
    - "UC-3 (coverage D8) — long lone outgoing name wraps: PASSED in a real browser, 55-char name at ~400px (97-UAT.md test 1)"
    - "UC-4 (coverage D9) — long guest name renders '{name} (guest)' italic/muted and wraps: PASSED (97-UAT.md test 2)"
    - "D-97-04 (coverage D6) — OUT-only row keeps full opacity/indent beside a goal row: PASSED (97-UAT.md test 3)"
    - "UC-5 (coverage D10) — four OUT-only rows render independently in minute order, no grouping/count/summary: PASSED (97-UAT.md test 4, restored during that pass)"
advisory: # Non-blocking named residuals — NOT gaps, NOT grounds for another gap-closure round (CLAUDE.md calibration rule 2)
  - finding: "SubEvent.playerIn gained a legitimate null case with no doc comment (IN-01 in 97-REVIEW.md, deliberately left open)"
    category: other
    reason: "Readability only. No behavior depends on it; the null case is pinned by three tests. Resolves with a one-line comment whenever CsvParser.java is next touched."
    evidence_status: "none provided — no test or reproducible command demonstrates a defect"
  - finding: "Subs-line loop has three exit points with duplicated j++ bookkeeping (IN-02 in 97-REVIEW.md, deliberately left open)"
    category: architectural
    reason: "Each path increments j exactly once today — verified by reading lines 209-263 and by 26/26 CsvParserTest green. Maintenance risk only."
    evidence_status: "none provided — no failing test; no infinite loop reproducible"
  - finding: "hasResidualSubMarker rejects an all-caps MULTI-WORD outgoing name (e.g. 'MARTIN Smith', 'Caspian Reeve')"
    category: other
    reason: "Known, documented tradeoff recorded in the code comment and in 97-REVIEW.md's WR-01 resolution. Fails the import loudly rather than importing a corrupted name — the safer direction for an operator-supplied file, per CLAUDE.md's fail-loud-over-silent-corruption preference. A single all-caps surname ('MARTIN') is unaffected: the glued check is gated on a multi-word candidate."
    evidence_status: "behavior confirmed by code read of CsvParser.java:362-370; no roster name in any committed fixture is affected (fixture parses green)"
  - finding: "No test exercises the empty-candidate path (a Subs line whose player text is bare ' OUT')"
    category: other
    reason: "Guarded in code by `!playerOut.isEmpty()` at CsvParser.java:248, and unreachable in practice: names is trimmed, so a bare 'OUT' fails the `.*\\s+OUT$` suffix match at :246 and throws anyway. Two independent guards, zero tests — named residual, not a gap."
    evidence_status: "none provided — no reachable failing input identified"
  - finding: "97-01-SUMMARY.md cites CsvParserTest as 23/23; HEAD is 26/26"
    category: other
    reason: "Not an error in the SUMMARY — it was accurate at its own commit, before a9298e35 added the three WR-01 regression tests. Recorded so a later reader does not mistake the drift for a lost test. No SUMMARY edit was made (verification pass only)."
    evidence_status: "n/a — bookkeeping note"
---

# Phase 97: CSV Import — OUT-only Substitution Verification Report

**Phase Goal:** A manager can import a SubTime CSV containing a substitution line with only an
outgoing player, and see that player leave the match in the timeline instead of hitting an import
error.
**Verified:** 2026-09-18T02:55:00Z (against HEAD `4536048e`, working tree clean)
**Status:** passed
**Re-verification:** Yes — regenerated against current HEAD. Every truth below was re-checked
against the code as it exists now, including the WR-01 hardening in `a9298e35`; no claim is
carried over from the superseded report or from either SUMMARY.

## Goal Achievement

### Observable Truths

Merged from ROADMAP Success Criteria (the contract) and both plans' `must_haves.truths`.
All line citations were re-derived at HEAD — the prior report's `CsvParser.java:234-246`
citation is stale because the WR-01 fix shifted the fork to `:234-256`.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | **ROADMAP SC1** — a CSV line such as `53:49, Sub: Archie OUT` (no incoming player) imports instead of failing with `missing ' IN '` | ✓ VERIFIED | Fork at `CsvParser.java:234-256`: no-`' IN '` lines are accepted only when `names.matches(".*\\s+OUT$")` AND the stripped remainder is non-empty and carries no residual marker (`:246-253`). `CsvParserTest#outOnlySubstitutionParsesWithNullPlayerIn` (`:256-272`) asserts minute 8, **null** `playerIn`, `playerOut` `"Bob"`. Re-run at HEAD: `mvn -B test -Dtest=CsvParserTest` → 26/26, BUILD SUCCESS. |
| 2 | **ROADMAP SC2** — the timeline shows that player going off alone, no incoming player on the entry | ✓ VERIFIED | `isOutOnlySubstitution` (`MatchEventTimeline.tsx:76-78`) gates `SubstitutionLine:172-178` to render the outgoing name alone through `NameNode` — no arrow character, no incoming-name branch reachable. jsdom case at `MatchEventTimeline.test.tsx:271-290` asserts exactly one listitem, the name present, `'←'` absent, `.lucide-arrow-down` present, `.lucide-arrow-left-right` absent, `'Player off'` present. Re-run: 24/24 green. Additionally observed in a real browser on match 25 (97-UAT.md tests 1-4). |
| 3 | **ROADMAP SC3** — a normal IN/OUT line still imports and renders exactly as today | ✓ VERIFIED | The WR-01 change is confined **inside** the `inOut.length < 2` fork; the two-sided path at `CsvParser.java:257-260` is untouched. The 7v7 13-sub pin at `CsvParserTest.java:109` passes unmodified; `test-game.csv` shows zero diff (`git status --porcelain` clean). The 9v9 fixture's two-sided lines (`:60` `Milo IN Bruno OUT`, `:67` `Bruno IN Kasper OUT`) still parse — `CsvImportServiceTest` 10/10. Two-sided jsdom case at `MatchEventTimeline.test.tsx:235` passes unmodified. |
| 4 | A Subs line with neither `' IN '` nor a trailing `' OUT'` still throws, naming the missing separator | ✓ VERIFIED | `missingInSeparatorThrowsIllegalArgument` (`:237-253`) feeds `8:42,  Sub: Bob` and asserts the message contains `missing ' in '` — a message assertion, not a bare type assertion. Passes at HEAD. **Strengthened since the prior report:** three further shapes that merely *look* OUT-only now also throw with the same message — `gluedInMarkerThrowsInsteadOfImportingCorruptedName` (`:296`, `BobIN Alice OUT`), `lowercaseInMarkerThrows…` (`:315`, `Bob In Alice OUT`), `doubleOutMarkerThrows…` (`:333`, `Bob OUT Alice OUT`). |
| 5 | The IN-only mirror shape stays out of scope and still throws | ✓ VERIFIED | `inOnlySubstitutionStillThrowsIllegalArgument` (`:275-286`) feeds `8:42,  Sub: Bob IN`; passes. Mechanism at HEAD: `hasResidualSubMarker` (`:366`) rejects a candidate retaining a standalone `IN` in any case. |
| 6 | A normal two-sided substitution keeps the ArrowLeftRight glyph and the `Substitution` sr-label — the branch discriminates rather than replaces | ✓ VERIFIED | `EventIcon:56-59` is a ternary on `outOnly`, defaulting to `ArrowLeftRight`; `srLabel:128-129` returns `'Player off'` only under the predicate, `'Substitution'` otherwise. Both branches carry passing jsdom cases (`:235` two-sided, `:271` OUT-only, the latter asserting `.lucide-arrow-left-right` is *absent*). |
| 7 | **UC-1 full prominence** — an OUT-only row never receives the offset/dimmed treatment reserved for own and opponent goals (D-97-04) | ✓ VERIFIED | Structural: `EventRow`'s `offset` (`:221`) is `event.eventType === 'GOAL' && (isOwnGoal \|\| opponent)` — a SUBSTITUTION cannot reach it; byte-unchanged from the plan's stated pre-image. **Behavioral (new since the prior report):** 97-UAT.md test 3 — the 42' OUT-only row on match 25 renders at full opacity and un-indented, visibly distinct from the faded, indented 37' opponent goal. Real-browser observation, which jsdom structurally cannot supply. |
| 8 | **UC-2** — the OUT-only branch is per-row with no list-level state | ✓ VERIFIED | `isOutOnlySubstitution(event)` (`:76-78`) reads only `eventType`/`playerName`/`guestPlayerName` off its single argument. Full-file read confirms no module- or component-level mutable state; the render loop is a plain `{timed.map(event => <EventRow key={event.id} event={event} />)}` (`:299-301`, `:310-312`). |
| 9 | **UC-3** — the lone outgoing name wraps freely, no truncate and no line-clamp on any name span | ✓ VERIFIED | Code: full read of `MatchEventTimeline.tsx` finds **no** `truncate`, `line-clamp-*`, `whitespace-nowrap` or fixed-width class on any name span; the OUT-only wrapper is `text-sm font-semibold` (`:174`) inside `flex-1 min-w-0`. **Behavioral:** 97-UAT.md test 1 — a 55-char lone outgoing name at a ~400px viewport wraps onto a further line with no ellipsis, no clipping and no horizontal scroll. Per CLAUDE.md this is exactly the class of property a jsdom class assertion may **not** be cited for, so the real-browser result is the evidence of record. |
| 10 | **UC-4** — a long free-text guest name renders as `{name} (guest)`, italic and muted, and wraps | ✓ VERIFIED | Code: `NameNode:133-139` emits `<span className="text-muted-foreground italic">{name} (guest)</span>`, reached from the OUT-only branch via `offIsGuest` (`:168-175`). **Behavioral:** 97-UAT.md test 2 — the `(guest)` marker present, text visibly italic/muted against the plain name directly above, and wrapping rather than clipping at ~400px. |
| 11 | **UC-5** — several OUT-only events in one match each render as an independent row in minute order, with no grouping, counting or summary logic | ✓ VERIFIED | Code: no dedup/group/count/aggregate path exists anywhere in the component (full-file read); ordering comes from `sortEventsForTimeline`'s stable timed sort (`:100-111`). **Behavioral:** 97-UAT.md test 4 — four OUT-only rows on match 25 (24', 42', 50', 51') each rendered as a separate row in correct minute order with identical glyph, alignment and prominence, and no badge, count or summary tally. This checkpoint had been **missing** from the UAT file and was restored and tested during that pass; it is the one item the prior report classified on code-read alone. |
| 12 | **UC-7 / 97-02 SC1** — a match holding an imported OUT-only substitution has a saveable event grid; a player-off-only row is valid and saves as-is | ✓ VERIFIED | `validate()` (`MatchEventTable.tsx:430-442`) now contains exactly one SUBSTITUTION rule — the player-off check. `hasPlayerOn` and `Player on is required` have **zero** occurrences in the file (grep, empty result). Test at `MatchEventTable.test.tsx:274-303` drives a real save and asserts `mutateSpy` called once and no `/Player on/` text. Re-run: 16/16 green. |
| 13 | **97-02 SC2 (MATCH-09 no-regression)** — a substitution row with neither player-off nor player-off guest name still blocks the save | ✓ VERIFIED | Existing test at `MatchEventTable.test.tsx:243-272` unmodified; asserts `'Player off is required for substitution.'` renders and `mutateSpy` is **not** called. The message string at `MatchEventTable.tsx:436` is byte-unchanged. |
| 14 | **UC-6 / 97-02 SC3** — an intentionally empty `On:` selection renders the `None` placeholder through the same `SelectValue` slot the Assist select uses | ✓ VERIFIED | `placeholder="None"` at `MatchEventTable.tsx:202` (the shared `EventPlayerField` `On:` call site, serving both desktop table and mobile card stack), mirroring the Assist select at `:312`. Test at `MatchEventTable.test.tsx:166-185` asserts the text renders on a substitution card with no incoming player. |

**Score:** 14/14 truths verified (0 present-but-behavior-unverified).

Every truth that asserts a runtime visual or layout property (7, 9, 10, 11) carries real-browser
evidence from `97-UAT.md`, not a code read and not a jsdom class assertion. Nothing in this report
is deferred.

### Deferred Items

None. Phases 98 and 99 cover unrelated scope (trading-card tournament filter / mobile polish;
position vocabulary reorder) — no item from this phase is addressed downstream.

### Advisory (New Scope, Unevidenced)

Named residuals, reported and not blocking. Per CLAUDE.md calibration rule 2 the phase has already
had its one gap-closure round (WR-01); none of these justifies a second.

| # | Finding | Category | Why Advisory |
|---|---------|----------|--------------|
| 1 | `SubEvent.playerIn` nullable with no doc comment (IN-01, left open by decision) | other | readability only; no failing test, no behavior depends on it |
| 2 | Subs loop has three exit points with duplicated `j++` (IN-02, left open by decision) | architectural | functionally correct today (26/26 green); maintenance risk only |
| 3 | All-caps **multi-word** outgoing name (`MARTIN Smith`) is rejected by `hasResidualSubMarker` | other | known documented tradeoff; fails loud, never corrupts. Single all-caps surname (`MARTIN`) unaffected — glued check gated on a multi-word candidate |
| 4 | Empty-candidate path (`Sub:  OUT`) has no test | other | doubly guarded (`:246` suffix match on a trimmed string, `:248` `isEmpty()`); no reachable failing input found |
| 5 | 97-01-SUMMARY cites 23/23 for `CsvParserTest`; HEAD is 26/26 | other | SUMMARY was accurate at its own commit, predating `a9298e35`; noted so the drift is not misread as a lost test |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/java/com/futbold/csvimport/CsvParser.java` | OUT-only fork in the Subs block | ✓ VERIFIED | Fork at `:234-256` plus the `hasResidualSubMarker` helper at `:362-370`. Substantive, wired (called by `CsvImportService`), exercised by 26 passing tests. `verify.artifacts` → passed. |
| `backend/src/test/resources/csvimport/test-game-9v9.csv` | Real captured OUT-only line at its faithful slot | ✓ VERIFIED | `53:49,  Sub: Bruno OUT` at line 85, between the two 53:49 Swap lines (`:84`, `:86`). Still parses at HEAD after the WR-01 tightening — proven by the fixture-backed service test, not assumed. |
| `frontend/src/features/match/MatchEventTimeline.tsx` | OUT-only branch across SubstitutionLine / EventIcon / srLabel | ✓ VERIFIED | `isOutOnlySubstitution` defined once (`:76`), used at exactly three sites (`:128`, `:172`, `:239`). Wired: `MatchEventsSection.tsx:3,91` → `MatchDetailPage.tsx:16,440`. Not orphaned. |
| `frontend/src/features/match/MatchEventTimeline.test.tsx` | jsdom case pinning name-alone, ArrowDown, Player off | ✓ VERIFIED | `:271-290`, passing; assertions are value-level and include two negative assertions (no `←`, no `lucide-arrow-left-right`). |
| `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` | Fixture-backed null `playerInCsvName` assertion | ✓ VERIFIED | `:227-240` locates the minute-53 / `Bruno` entry via a filtered stream with `orElseThrow` — fails loudly if the entry is absent rather than passing vacuously. |
| `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` | Strict-parse boundary tests | ✓ VERIFIED | Six boundary tests at HEAD: repointed throw test, OUT-only success, IN-only throw, plus three WR-01 lookalike-rejection tests. 7v7 13-sub pin untouched. |
| `frontend/src/features/match/MatchEventTable.tsx` | Validation aligned to backend contract + `None` placeholder | ✓ VERIFIED | `validate():430-442` single rule; `placeholder="None"` at `:202`. Wired via `MatchEventsSection.tsx:4,83`. |
| `frontend/src/features/match/MatchEventTable.test.tsx` | Invariant pin for player-off-only save + `None` placeholder | ✓ VERIFIED | `:166` and `:274`, both passing; the save test asserts on the mutation spy, so it proves the save fired rather than merely that no message rendered. |

`gsd_run query verify.artifacts` at HEAD: 97-01 → 6/6 passed; 97-02 → 2/2 passed.

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `CsvParser.java` | `CsvImportService.java` | `SubEvent.playerIn()` → `ParsedSubEvent.playerInCsvName` | ✓ WIRED | `CsvImportService.java:102` byte-unchanged: `.map(s -> new CsvImportDto.ParsedSubEvent(s.minute(), s.playerIn(), s.playerOut()))`. The null flows through untouched — proven by the fixture-backed assertion, not by reading the map alone. |
| `MatchEventTimeline.tsx` | `types/match.ts` | `MatchEvent.playerName` / `guestPlayerName` already nullable | ✓ WIRED | No type change made or needed; the predicate reads existing nullable fields. |
| `MatchEventTimeline.tsx` | `MatchEventsSection.tsx` → `MatchDetailPage.tsx` | Component mount chain | ✓ WIRED | `MatchEventsSection.tsx:3` imports and `:91` renders the timeline; `MatchDetailPage.tsx:16` imports and `:440` renders the section. |
| `MatchEventTable.tsx` `validate()` | `MatchService.java` bulk-replace validation | Grid rule matches server rule | ✓ WIRED (contract match) | Server (read-only this phase) rejects a SUBSTITUTION only when `playerOutId == null` **and** `playerOutGuestName` is null/blank — read at HEAD, lines 214-220. The grid's sole rule is now identical. Client and server agree; neither requires an incoming player. |

`gsd_run query verify.key-links` at HEAD: 97-01 → 2/2 verified; 97-02 → 1/1 verified.

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `MatchEventTimeline.tsx` | `events` | `useQuery(queryKeys.matches.events(matchId), matchesApi.getEvents)` (`:262-266`) | Yes — live API fetch, no static fallback; loading and error states are distinct from the empty state (`:275-292`) | ✓ FLOWING |
| `MatchEventTable.tsx` | `rows` | seeded from `existingEvents` (the same fetched events), saved through `useBulkReplaceEvents` | Yes — the UAT pass confirmed all four real OUT-only events reach the browser through `GET /api/matches/25/events` | ✓ FLOWING |
| `CsvImportService` | `subEvents` | `CsvParser.parse` over the uploaded file; fixture path exercised by `CsvImportServiceTest` | Yes — real fixture file read from the classpath, not a mock | ✓ FLOWING |

### Behavioral Spot-Checks

All commands run by this verifier at HEAD, in its own process. No result below is taken from
SUMMARY.md, from 97-REVIEW.md, or from the superseded report.

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| OUT-only parse + fixture-backed null `playerInCsvName` + WR-01 lookalike rejection | `mvn -B test -Dtest=CsvParserTest,CsvImportServiceTest` | `CsvParserTest` 26/26, `CsvImportServiceTest` 10/10, 36 total, BUILD SUCCESS | ✓ PASS |
| Whole backend unit suite — no regression from the WR-01 fix | `mvn -B test` (full suite, run once) | Tests run: 75, Failures: 0, Errors: 0, BUILD SUCCESS | ✓ PASS |
| OUT-only render + grid validation + `None` placeholder | `npx vitest run src/features/match/MatchEventTimeline.test.tsx src/features/match/MatchEventTable.test.tsx` | 40/40 (24 + 16) | ✓ PASS |
| CLAUDE.md mandatory frontend gate (phase touches `frontend/`) | `npm run lint && npm run test && npm run build` | lint clean; 443/443 across 42 files; build ✓ in 2.03s | ✓ PASS |
| Working tree matches HEAD (report reflects committed state) | `git status --porcelain` | empty | ✓ PASS |
| 7v7 fixture untouched by the phase | `git status --porcelain backend/src/test/resources/csvimport/test-game.csv` | empty | ✓ PASS |

`mvn -B verify` (the seven Testcontainers ITs) was **not** re-run by this pass: no IT was added or
modified by this phase, the phase touches no Spring-context or persistence code, and the full ITs
ran green during execution (97-01-SUMMARY) and again after the WR-01 fix (97-REVIEW: 75 unit +
90 IT). The backend change since then is confined to `CsvParser`, which is a pure parser with no
Spring context — covered exhaustively by the 26 unit tests re-run above.

### Probe Execution

N/A — this phase declares no probes, touches no `scripts/`, and no `scripts/*/tests/probe-*.sh`
path is referenced anywhere in its PLAN or SUMMARY files (grep: no matches).

### Test Quality Audit

| Test File | Linked Req | Active | Skipped | Circular | Assertion Level | Verdict |
|-----------|-----------|--------|---------|----------|-----------------|---------|
| `CsvParserTest.java` | IMPT-14 | 26 | 0 | No | Value (minute/null/name equality) + message-content assertions on every throw case | ✓ Sufficient |
| `CsvImportServiceTest.java` | IMPT-14 | 10 | 0 | No | Value, on a specifically located entry with `orElseThrow` — cannot pass vacuously | ✓ Sufficient |
| `MatchEventTimeline.test.tsx` | IMPT-14 | 24 | 0 | No | Value + negative assertions (glyph absent, arrow char absent) | ✓ Sufficient |
| `MatchEventTable.test.tsx` | IMPT-14 | 16 | 0 | No | Behavioral — drives a real save and asserts on the mutation spy in both directions | ✓ Sufficient |

**Disabled tests on requirements:** 0 (grep for `it.skip`/`describe.skip`/`xit(`/`@Disabled` across
all four files and the whole `csvimport` test package: no matches).
**Circular patterns detected:** 0 — every expected value is either a hand-written literal or an
entry independently located in a committed fixture; no script generates expected values from the
system under test.
**Expected-value provenance:** VALID. The fixture line originates from a real SubTime export under
the Phase 96 anonymization mapping, not from parser output. The three WR-01 tests have the strongest
provenance in the phase: 97-REVIEW records they were written **first and run RED** against the
unfixed parser (all three reported "Expected IllegalArgumentException to be thrown, but nothing was
thrown"), so they demonstrably discriminate.
**Insufficient assertions:** 0.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| IMPT-14 | 97-01, 97-02 | Manager can import a CSV containing an OUT-only substitution line without an error, and the match timeline shows that player going off with no one coming on | ✓ SATISFIED | All 14 truths above, end to end: parser fork → `SubEvent(null playerIn)` → `ParsedSubEvent` → persisted event → `MatchDetailPage` → `MatchEventsSection` → `MatchEventTimeline` row, plus the editable-grid regression closed in 97-02. `.planning/REQUIREMENTS.md:54` reads `Complete`; both plans declare the ID. |

No orphaned requirements — `REQUIREMENTS.md` maps only IMPT-14 to Phase 97, and both plans claim it.

### Decision Coverage

All trackable CONTEXT.md decisions are honored by shipped artifacts — **11/11 honored, 0 not
honored** (`check.decision-coverage-verify`, non-blocking gate).

### Prohibitions

Both plans author their prohibitions descriptor-less (`status: unverified`, `flagged: true`, no
`verification:` key), so all five are **judgment-tier**. Each is recorded below with deterministic
enforcement evidence re-derived at HEAD, and each has been through the end-of-phase human
checkpoint: the UAT pass completed (`97-UAT.md`, 4/4 passed, 0 issues) and the code review's one
warning against these very prohibitions (WR-01 / threat T-97-01) was reproduced, fixed, and the
resolution accepted by the developer (`9b4ebb5d`). None is silently passed.

| Statement | Plan | Status | Enforcement evidence at HEAD |
|-----------|------|--------|------------------------------|
| MUST NOT convert a malformed Subs line into a silent half-event | 97-01 | ✓ Resolved (wired enforcement) | Four passing tests, all message-asserting: `missingInSeparatorThrowsIllegalArgument` plus the three WR-01 lookalike shapes (glued `IN`, lowercase `In`, double `OUT`). This prohibition was **materially violated** by the code the prior report verified — the ` OUT` suffix alone was the gate — and is enforced only as of `a9298e35`. |
| MUST NOT fabricate an incoming player name or id for an OUT-only line | 97-01 | ✓ Resolved (wired enforcement) | `new SubEvent(minute, null, playerOut)` (`:249`) → `CsvImportService.java:102` maps straight through → `CsvImportServiceTest:239` asserts `playerInCsvName` is null on the located entry. |
| MUST NOT render an OUT-only substitution with an exchange glyph or a half-empty arrow pair | 97-01 | ✓ Resolved (wired enforcement) | `SubstitutionLine:172-178` emits the name alone; jsdom test asserts `'←'` absent and `.lucide-arrow-left-right` absent. |
| MUST NOT commit real player names from the gitignored `local/` captures into a repo fixture | 97-01 | ✓ Resolved (evidence) | The committed line uses `Bruno`, an identity **already present** in the fixture before this phase (lines 5, 21, 46, 55, 60, 67, 69, 84) under the Phase 96 mapping — so the phase introduced no new name at all. No `local/` path is referenced by any committed file in `csvimport/` or `features/match/` (grep: no matches). |
| MUST NOT reintroduce a required-player-on rule in the event grid | 97-02 | ✓ Resolved (wired enforcement) | `hasPlayerOn` and `Player on is required` have zero occurrences in `MatchEventTable.tsx`; the invariant test at `:274` goes red if the rule returns. |

### Anti-Patterns Found

None. All seven files this phase modified were grepped for
`TBD|FIXME|XXX|TODO|HACK|PLACEHOLDER|not yet implemented|coming soon` — **zero matches**, so the
debt-marker gate does not fire. No stub, hollow-prop, empty-implementation or console-log-only
pattern is present; `EventIcon`, `SubstitutionLine` and `validate()` all return real, tested output.

### Human Verification Required

**None outstanding.** All four human checkpoints ran in a real browser on 2026-09-17 and passed
with zero issues (`97-UAT.md`, commit `aa1a89c0`):

1. **UC-3 / coverage D8** — 55-char lone outgoing name at ~400px wraps; no ellipsis, no clipping, no horizontal scroll. **PASS**
2. **UC-4 / coverage D9** — long guest name renders `{name} (guest)`, italic and muted, and wraps. **PASS**
3. **D-97-04 / coverage D6** — OUT-only row keeps full opacity and un-indented alignment beside a dimmed/offset opponent-goal row. **PASS**
4. **UC-5 / coverage D10** — four OUT-only rows in one match each render independently in minute order, no grouping/count/summary. **PASS** (this checkpoint had been missing from the UAT file and was restored during that pass)

The corresponding `.planning/WINDOWS.md` `unrun-verify` item (id 2, phase 97) now reads
`status: fixed`, `resolved_at: 2026-09-18T02:41:07Z`. The UAT pass also seeded and then **deleted**
its throwaway subjects (player 25, events 640/641), verified back to zero rows — the dev database is
at its pre-UAT state, so nothing about this phase depends on temporary data.

### Gaps Summary

No gaps. Every ROADMAP success criterion and every plan-level must-have truth, artifact, key link
and prohibition resolves to VERIFIED on evidence this verifier produced at HEAD — six commands run
in its own process, plus code read in full at re-derived line numbers, plus the completed
real-browser UAT for the four properties no automated check in this stack can observe.

The phase goal — *a manager can import a SubTime CSV containing a substitution line with only an
outgoing player, and see that player leave the match in the timeline instead of hitting an import
error* — is achieved and wired end to end: `CsvParser` fork → `SubEvent(playerIn=null)` →
`ParsedSubEvent` → persisted event → `MatchDetailPage` → `MatchEventsSection` →
`MatchEventTimeline` row with an `ArrowDown` glyph and a "Player off" screen-reader label. The
companion regression that would have made such a match's event grid unsaveable is independently
closed and pinned in 97-02.

**What actually changed since the superseded report, and why this is not a rubber stamp.** The
prior report verified a parser whose OUT-only gate was the trailing ` OUT` suffix *alone*. That code
violated this phase's own first prohibition: `BobIN Alice OUT`, `Bob In Alice OUT` and
`Bob OUT Alice OUT` were all silently imported as one-sided subs with corrupted outgoing names —
threat T-97-01, reproduced red before the fix. `a9298e35` closed it with `hasResidualSubMarker`, and
this pass re-derived that behavior from three RED-proven tests rather than from the review's
narrative. Separately, the three checks the prior report deferred to a human have now been performed
and passed, and a fourth that had gone missing from the UAT file was restored and tested. The score
moves from 13/13-with-3-deferred to a clean 14/14 because the behavioral evidence now exists — not
because the bar moved.

---

_Verified: 2026-09-18T02:55:00Z_
_Verifier: Claude (gsd-verifier)_
