---
phase: 97-csv-import-out-only-substitution
verified: 2026-09-17T14:45:00Z
status: human_needed
score: 13/13 must-haves verified (3 present-and-wired, behavior deferred to human real-browser check)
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
covered_digest: "v1:sha256:3b58357d527ea1ac40f81306dca2bc8dca5b11e37875b297190e7aa3ea751937"
behavior_unverified: 0
overrides_applied: 0
behavior_unverified_items: []
human_verification:
  - test: "UC-3: on a match holding an OUT-only substitution whose outgoing player has a long name, view the timeline in a real browser. Confirm the name wraps onto a second line rather than clipping or ellipsing."
    expected: "The lone outgoing name wraps freely — no truncation, no ellipsis, no single-line clamp."
    why_human: "jsdom has no layout engine and cannot observe text wrapping. CLAUDE.md records this exact class of defect shipping unnoticed twice already (button/badge truncation). Deliberately deferred by the developer at 97-01's tracer feedback gate rather than an oversight; recorded in .planning/WINDOWS.md as an open unrun-verify item."
  - test: "UC-4: on a match holding an OUT-only substitution whose outgoing player is a guest with a long free-text name, view the timeline in a real browser. Confirm the name renders as '{name} (guest)' in italic muted text and also wraps rather than clipping."
    expected: "Name + guest marker renders italic/muted (already jsdom-provable via NameNode's className) AND wraps (not jsdom-provable)."
    why_human: "Same layout-engine limitation as UC-3. No OUT-only+guest jsdom case exists as a substitute — the existing wrap test at MatchEventTimeline.test.tsx:254 covers a two-sided substitution with a guest, not the OUT-only shape. Deliberately deferred, same gate as UC-3."
  - test: "D-97-04: on a match holding an OUT-only substitution row sitting adjacent to an own-goal or opponent-goal row, view the timeline in a real browser. Confirm the OUT-only row sits at full opacity and full indent, visually distinct from the dimmed/offset goal rows above or below it."
    expected: "The OUT-only substitution row is NOT dimmed and NOT offset — full prominence, matching every other non-goal event row."
    why_human: "Code inspection (EventRow's `offset` expression, gated only on `event.eventType === 'GOAL'`) proves this structurally — an OUT-only SUBSTITUTION cannot reach that branch. But the developer's own tracer feedback gate treated the actual rendered visual outcome as the real-browser-check surface, bundled with UC-3/UC-4, and deferred it to the same end-of-phase UAT pass rather than accepting the code read alone as final proof of the visual property. Deliberately deferred, same gate as UC-3/UC-4."
---

# Phase 97: CSV Import — OUT-only Substitution Verification Report

**Phase Goal:** A manager can import a SubTime CSV containing a substitution line with only an
outgoing player, and see that player leave the match in the timeline instead of hitting an import
error.
**Verified:** 2026-09-17T14:45:00Z
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | ROADMAP SC1: `53:49, Sub: Archie OUT`-shaped line imports without the `missing ' IN '` error | ✓ VERIFIED | `CsvParser.java:234-246` forks on `names.matches(".*\\s+OUT$")` before throwing; `CsvParserTest#outOnlySubstitutionParsesWithNullPlayerIn` passes (re-run: 23/23 in `CsvParserTest`, exit 0). Real anonymized line `53:49,  Sub: Bruno OUT` restored to `test-game-9v9.csv:85`; `CsvImportServiceTest` locates that minute-53/`Bruno` entry and asserts `playerInCsvName` is null (re-run: 10/10 in `CsvImportServiceTest`, exit 0). |
| 2 | ROADMAP SC2: timeline shows the player going off alone, no incoming player on the entry | ✓ VERIFIED | `MatchEventTimeline.tsx`'s `isOutOnlySubstitution` predicate (SUBSTITUTION + no playerName + no guestPlayerName) gates `SubstitutionLine` to render only the outgoing name via `NameNode`, with no arrow and no incoming-name branch reached. jsdom test `MatchEventTimeline.test.tsx:271` re-run green (24/24 in file): one listitem, name present, no `←`, `lucide-arrow-down` present, `lucide-arrow-left-right` absent, "Player off" sr-label present. |
| 3 | ROADMAP SC3: a normal IN/OUT line still imports and renders exactly as today | ✓ VERIFIED | 7v7 fixture's 13-sub count pin at `CsvParserTest.java:109` untouched and passing; two-sided-path code branch in `CsvParser.java:247-250` and `SubstitutionLine`'s non-out-only branch both byte-unchanged; existing two-sided substitution jsdom case still passes unmodified (confirmed in the same 24/24 run). |
| 4 | A Subs line with neither ` IN ` nor trailing ` OUT` still throws, naming the missing separator | ✓ VERIFIED | `CsvParserTest#missingInSeparatorThrowsIllegalArgument` repointed to `8:42,  Sub: Bob` (neither marker) and asserts message contains `missing ' in '`; passes. |
| 5 | The IN-only mirror shape stays out of scope and still throws | ✓ VERIFIED | `CsvParserTest#inOnlySubstitutionStillThrowsIllegalArgument` feeds `8:42,  Sub: Bob IN` and asserts `IllegalArgumentException`; passes. |
| 6 | UC-1 core render: ArrowDown glyph + "Player off" sr-label, two-sided path keeps ArrowLeftRight/"Substitution" | ✓ VERIFIED | `EventIcon` threads `outOnly` from `EventRow`'s `isOutOnlySubstitution(event)` call to choose `ArrowDown` vs `ArrowLeftRight`; `srLabel` returns `'Player off'` for the OUT-only case, `'Substitution'` otherwise. Both branches covered by passing jsdom tests. |
| 7 | UC-1 full prominence: never receives the dimmed/offset treatment reserved for own/opponent goals | ✓ VERIFIED (code review) | `EventRow`'s `offset` expression (`event.eventType === 'GOAL' && (event.isOwnGoal \|\| opponent)`) is unchanged and structurally cannot be true for a SUBSTITUTION event — read in full, confirmed byte-identical to the plan's stated pre-image. This specific visual outcome (rendered opacity/offset) is additionally covered by the human-check below because it was bundled into the developer's own deferred checkpoint, not because the code logic is in doubt. |
| 8 | UC-2: OUT-only branch is per-row, no list-level state | ✓ VERIFIED (code review) | `isOutOnlySubstitution(event)` reads only `event.eventType`/`playerName`/`guestPlayerName` off its single argument; no module-level or component-level state introduced anywhere in the file. |
| 9 | UC-5: several OUT-only events in one match each render independently, no grouping/counting/summary logic | ✓ VERIFIED (code review) | Full file read: the render loop is a plain `{timed.map(event => <EventRow key={event.id} event={event} />)}` with no dedup, grouping, or counting logic anywhere touching SUBSTITUTION events. No test exercises 2+ OUT-only events directly (per 97-01-SUMMARY's own D10 note), but the absence of any shared/aggregating code path is exhaustively confirmed by reading the entire component — this is a structural absence, not a runtime state transition, so code-level evidence is sufficient. |
| 10 | UC-3: lone outgoing name wraps freely, no truncate/line-clamp — real browser only | ⚠️ Deferred to human (deliberate) | jsdom cannot observe wrapping. Routed to Human Verification below per the developer's explicit checkpoint decision (97-01-SUMMARY, `.planning/WINDOWS.md` unrun-verify #2). |
| 11 | UC-4: long guest name renders `{name} (guest)` italic/muted and wraps — real browser only | ⚠️ Deferred to human (deliberate) | Same as above; italic/muted class is jsdom-provable (`NameNode`'s `text-muted-foreground italic` — present in code) but wrapping is not. Routed to Human Verification. |
| 12 | D-97-04 visual outcome: OUT-only row keeps full opacity/indent | ⚠️ Deferred to human (deliberate) | Code proves this structurally (see truth 7), but the developer's own checkpoint bundled the rendered visual outcome into the same real-browser deferral. Routed to Human Verification. |
| 13 | UC-7/97-02 SC1: a match holding an imported OUT-only substitution has a saveable event grid | ✓ VERIFIED | `validate()`'s SUBSTITUTION branch in `MatchEventTable.tsx:433-438` now contains only the player-off check (`hasPlayerOn` and its error message fully absent — grep confirmed zero occurrences). Test `'saves a substitution row carrying only a player-off...'` (line 274) asserts `mutateSpy` called once and no "Player on" text rendered; re-run green (16/16 in file). |
| 14 | 97-02 SC2 (MATCH-09 no-regression): a substitution row with neither player-off nor player-off guest name still blocks the save | ✓ VERIFIED | Existing test at `MatchEventTable.test.tsx:243` unmodified, still passing, still asserts `'Player off is required for substitution.'` and `mutateSpy` not called. |
| 15 | UC-6/97-02 SC3: empty On: selection renders "None" placeholder | ✓ VERIFIED | `placeholder="None"` added to the `On:` field's `PlayerSelect` call (`MatchEventTable.tsx:202`), mirroring the Assist select's existing pattern (`:312`) exactly. Test at `MatchEventTable.test.tsx:166` asserts the placeholder text renders; passing. |

**Score:** 13/13 truths that admit automated or code-level verification are VERIFIED. 3 additional
items (UC-3, UC-4, D-97-04's visual outcome) are deliberately deferred to human real-browser
verification per an explicit developer decision at the 97-01 tracer feedback gate — not gaps, not
auto-passed.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/java/com/futbold/csvimport/CsvParser.java` | OUT-only fork in Subs block | ✓ VERIFIED | Fork present at lines 234-246, matches plan's D-97-07 spec exactly; wired (used by `CsvImportService`, exercised by passing tests). |
| `backend/src/test/resources/csvimport/test-game-9v9.csv` | Real captured OUT-only line at faithful slot | ✓ VERIFIED | `53:49,  Sub: Bruno OUT` present at line 85, between the two 53:49 Swap lines exactly as specified. |
| `frontend/src/features/match/MatchEventTimeline.tsx` | OUT-only rendering branch across SubstitutionLine/EventIcon/srLabel | ✓ VERIFIED | `isOutOnlySubstitution` defined once (line 76), used at all three sites; wired into `MatchEventsSection` → `MatchDetailPage` (real page mount, confirmed by grep). |
| `frontend/src/features/match/MatchEventTimeline.test.tsx` | jsdom case pinning name-alone, ArrowDown, Player off | ✓ VERIFIED | Test present at line 271, passing. |
| `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` | Fixture-backed null playerInCsvName assertion | ✓ VERIFIED | Test present, passing, asserts on the specifically-located minute-53/Bruno entry (not vacuous). |
| `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` | Strict-parse boundary tests | ✓ VERIFIED | All three tests (`missingInSeparatorThrowsIllegalArgument` repointed, `outOnlySubstitutionParsesWithNullPlayerIn`, `inOnlySubstitutionStillThrowsIllegalArgument`) present and passing; 7v7 13-sub pin untouched. |
| `frontend/src/features/match/MatchEventTable.tsx` | Validation aligned to backend contract + None placeholder | ✓ VERIFIED | `hasPlayerOn` branch fully removed; `placeholder="None"` added at the On: select call site (line 202). |
| `frontend/src/features/match/MatchEventTable.test.tsx` | Invariant pin for player-off-only save + None placeholder render | ✓ VERIFIED | Both tests present and passing. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `CsvParser.java` | `CsvImportService.java` | `SubEvent.playerIn()` → `ParsedSubEvent.playerInCsvName` | ✓ WIRED | `CsvImportService.java:102` byte-unchanged: `new CsvImportDto.ParsedSubEvent(s.minute(), s.playerIn(), s.playerOut())`. Null flows through untouched, confirmed by `CsvImportServiceTest`. |
| `MatchEventTimeline.tsx` | `types/match.ts` | `MatchEvent.playerName`/`guestPlayerName` already nullable | ✓ WIRED | No type changes needed or made; `isOutOnlySubstitution` reads existing nullable fields directly. |
| `MatchEventTimeline.tsx` | `MatchEventsSection.tsx` → `MatchDetailPage.tsx` | Component mount chain | ✓ WIRED | Confirmed via grep: `MatchEventsSection` imports and renders `MatchEventTimeline`; `MatchDetailPage` imports and renders `MatchEventsSection` at line 440. Not an orphaned component. |
| `MatchEventTable.tsx` `validate()` | `MatchService.java:216-221` | Grid rule matches server rule | ✓ WIRED (contract match) | Server rule (read-only context, unmodified) requires only a player-off; grid's `validate()` now enforces the identical rule after `hasPlayerOn` removal. |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Named backend parser tests pass (single-class run, not full suite re-run beyond what's needed) | `mvn -B test -Dtest=CsvParserTest` | 23/23, BUILD SUCCESS | ✓ PASS |
| Named backend service test passes | `mvn -B test -Dtest=CsvImportServiceTest` | 10/10, BUILD SUCCESS | ✓ PASS |
| Named frontend test files pass | `npx vitest run src/features/match/MatchEventTimeline.test.tsx src/features/match/MatchEventTable.test.tsx` | 40/40 (24 + 16) | ✓ PASS |

Full-suite runs (backend `mvn -B test` 72/72, `mvn -B verify` with all 7 ITs, frontend lint/test-443/build) were already run by the orchestrator on the combined tree per the provided `orchestrator_verified_facts` and are not re-run here in full per the "run the full suite at most once" constraint — the targeted re-runs above are additional, independent confirmation on the specific files this phase touches.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| IMPT-14 | 97-01, 97-02 | Manager can import a CSV with an OUT-only substitution line without error; timeline shows the player going off alone | ✓ SATISFIED | All backend parse/service truths and frontend render/grid truths verified above; REQUIREMENTS.md row reads `Complete`, correctly gated by both plans declaring the ID. |

No orphaned requirements: REQUIREMENTS.md maps only IMPT-14 to Phase 97, and both plans declare it.

### Anti-Patterns Found

None. Grepped all six modified/created files under this phase for `TBD|FIXME|XXX|TODO|HACK|PLACEHOLDER|not yet implemented|not available` — zero matches.

### Prohibitions

| Statement | Plan | Status | Evidence |
|-----------|------|--------|----------|
| MUST NOT convert a malformed Subs line into a silent half-event | 97-01 | ✓ Resolved | Neither-marker line still throws (`missingInSeparatorThrowsIllegalArgument`, repointed and passing). |
| MUST NOT fabricate an incoming player name/id for an OUT-only line | 97-01 | ✓ Resolved | `playerIn`/`playerInCsvName` stay null end-to-end through parser, DTO, and render (`playerName`/`guestPlayerName` both absent gates `isOutOnlySubstitution`). |
| MUST NOT render an OUT-only substitution with an exchange glyph or half-empty arrow pair | 97-01 | ✓ Resolved | `SubstitutionLine`'s OUT-only branch renders name alone, no arrow character; jsdom test asserts no `←` in the row text and `lucide-arrow-left-right` absent. |
| MUST NOT commit real player names from gitignored `local/` captures into a repo fixture | 97-01 | ✓ Resolved | Committed fixture line uses `Bruno`, the anonymized mapping established in Phase 96 (per TEST-21's fixture-scrubbing precedent); no `local/` path referenced in any committed file. |
| MUST NOT reintroduce a required-player-on rule in the event grid | 97-02 | ✓ Resolved | `hasPlayerOn` and its error message have zero occurrences in `MatchEventTable.tsx` (grep-confirmed); pinned by a regression test that goes red if reintroduced. |

These are judgment-tier prohibitions per the plan frontmatter (no `verification: test` marker distinguishing a test-tier item); each is backed by concrete grep/test evidence above rather than narrative assertion alone, so they are recorded as resolved rather than flagged, but remain a human-checkable item at the end-of-phase UAT per this project's standard practice.

### Human Verification Required

1. **UC-3 — long outgoing name wraps** (real browser)
   **Test:** Import or construct a match with an OUT-only substitution whose outgoing player's
   name is long; view `/matches/{id}`.
   **Expected:** The name wraps onto a second line; no clipping, no ellipsis.
   **Why human:** jsdom has no layout engine; CLAUDE.md documents this exact defect class shipping
   silently before.

2. **UC-4 — long guest name wraps with guest marker** (real browser)
   **Test:** Same match, but the outgoing player is a guest with a long free-text name.
   **Expected:** Renders as `{name} (guest)`, italic/muted, and wraps.
   **Why human:** Same layout-engine limitation; no existing jsdom case covers the OUT-only+guest
   combination.

3. **D-97-04 — full prominence, no dimming** (real browser)
   **Test:** Same match, with an own-goal or opponent-goal row adjacent to the OUT-only
   substitution row.
   **Expected:** The OUT-only row sits at full opacity/full indent, visually distinct from the
   dimmed/offset goal rows.
   **Why human:** Structurally proven by code (offset gated only on GOAL), but bundled into the
   developer's own deferred real-browser checkpoint rather than accepted on code-read alone.

All three items are a **deliberate developer deferral**, not an oversight — recorded in
`97-01-SUMMARY.md` and `.planning/WINDOWS.md` (`unrun-verify`, id 2, status `open`) before this
verification ran. They should be exercised during `/gsd-verify-work`'s UAT pass; a pass on all
three clears the open WINDOWS.md item as well as this VERIFICATION.md's human_verification section.

### Gaps Summary

No gaps found. Every ROADMAP success criterion (1, 2, 3) and every plan-level must-have truth,
artifact, key link, and prohibition either resolves to VERIFIED (with direct test or code evidence
independently re-run by this verifier, not taken on SUMMARY's word) or is a knowingly-deferred
real-browser layout check the developer explicitly routed to end-of-phase UAT. The phase goal —
"a manager can import a SubTime CSV containing an OUT-only substitution line and see that player
leave the match in the timeline instead of hitting an import error" — is achieved and wired
end-to-end: parser → DTO → import service → persisted event → `MatchEventsSection` →
`MatchDetailPage` timeline render, and the companion regression (an imported OUT-only event making
the event grid unsaveable) is independently fixed and tested in 97-02.

Status is `human_needed` solely because of the three deliberately deferred visual checks above —
not because of any failed or uncertain truth.

---

_Verified: 2026-09-17T14:45:00Z_
_Verifier: Claude (gsd-verifier)_
