# Phase 126: Residuals Paydown - Context

**Gathered:** 2026-10-21
**Status:** Ready for planning

<domain>
## Phase Boundary

Close seven named residuals from v5.9 and v5.10 (IMPT-21, TEST-27, CARD-27, MATCH-16, TEST-28,
DOC-29, DOC-30), each with the smallest change that closes it and no new guard. The tournament
Edit form's squad-size field (MATCH-16) is the only UI change. CLAUDE.md calibration rules 1, 2
and 5 apply: one gap-closure round, then named residuals.

</domain>

<decisions>
## Implementation Decisions

### Import refusal wording (IMPT-21)
- **D-126-01:** The 9v9-CSV-into-7v7 refusal in `CsvImportService.reject9v9ColumnsInA7v7Tournament`
  words its remedy per mode. Create mode keeps today's text unchanged:
  `This CSV has minutes in its LF column, which only a 9v9 SubTime export has, but the tournament is 7v7 — pick a 9v9 tournament and import again.`
  Attach mode says:
  `This CSV has minutes in its LF column, which only a 9v9 SubTime export has, but the match's tournament is 7v7 — import it into a 9v9 tournament's match instead.`
  The method needs to know the mode (pass the mode or a boolean from `confirm`, which already
  branches on `"create".equals(req.mode())`). Update `reasonFor9v9ColumnIn7v7` in
  `CsvImportServiceTest` so each mode's test asserts its own exact string. This supersedes
  D-120-06's single wording for attach mode only.

### NULL squad size at confirm (TEST-27)
- **D-126-02:** Add `null` to the existing
  `confirm_attachMode_translatesByTheAttachedMatchTournament` parameterized source (its
  LB/RB/CM payload has no LF/RF), with the expectation that it translates as 7. It is not a new
  test. The source is currently `@ValueSource(ints = {7, 9})` with an `int` parameter, so it has
  to become `Integer` plus `@NullSource` (or an equivalent single-source change). That's the
  smallest change JUnit allows.

### Card tier tie-break (CARD-27)
- **D-126-03:** In `PlayerTradingCard.tsx`, `byPct` sorts by `b.pct - a.pct`, then
  `b.minutes - a.minutes`. Any remaining tie falls to pitch order, which the stable sort over
  `selectCardBadges`' pitch-ordered list already gives. The worked case from 121-REVIEW IN-02
  (CB 331 vs ST 334 out of 1000, both 33%) must make ST primary.

### Squad size locked once matches exist (MATCH-16)
- **D-126-04:** `TournamentResponse` gains a `hasMatches` boolean, computed from a
  `MatchRepository.existsByTournamentId` (or equivalent) query. The Edit form reads it from the
  tournament row it already receives. `TournamentPage` fetches only `tournaments.all`, so this
  avoids a new client query. — **Reversibility:** costly — it adds a field to a published API
  response that the frontend type and tests come to depend on.
- **D-126-05:** When `hasMatches` is true, the Edit form shows the same squad-size `Select`,
  disabled, so its label and position are unchanged. Below it, in muted helper text, is the
  exact note: `Squad size is fixed once matches exist — delete the matches to change it`. The
  Add form, and the Edit form with no matches, behave as today.
- **D-126-06:** `TournamentService.update` returns 409 Conflict only when the tournament has
  matches **and** the submitted squad size differs from the stored one. Submitting the same size
  is accepted, so editing other fields of a tournament with matches still works. The 409 goes
  through the canonical `ResponseStatusException` → `GlobalExceptionHandler` JSON path. The exact
  409 message is Claude's discretion (see below).
- **D-126-07:** Confirm MATCH-16 in a real browser: the Edit dialog for a tournament with
  matches and one without. This is required by ROADMAP success criterion 3.

### Now-unreachable formation path
- **D-126-08:** Keep `MatchService`'s read-time gate (`formation` returned only while the
  tournament is 9v9) as it is, since it still covers hand-written SQL. Reword only the two
  comments that describe a squad-size edit round trip as possible, at `TournamentService.java`
  around line 77 and `MatchService.java` around line 312. After MATCH-16 that round trip can only
  happen while no matches exist, i.e. with no formations to restore. No behavior change.

### Docs (DOC-29, DOC-30)
- **D-126-09:** DOC-29 is a prose-only edit to `docs/POSITION-MAPPING.md`. (a) Reword the two
  11v11 sentences so neither seems to contradict the other: "This page says nothing yet about
  11v11" (around line 94) should be explicitly about *mappings*, and "An 11v11 import has no
  format check" (around line 154) about *refusals*, per the v5.10 audit's integration-checker
  note. (b) State IMPT-15's carve-out: under 9v9 1-3-2-3, LB and RB are stored as LB and RB (the
  table already shows it). That differs from 7v7, where LB is stored as LCB. State no new 11v11
  mapping (D-122-04 still holds).
- **D-126-10:** DOC-30 renames the frontmatter key `requirements-addressed` to `requirements` in
  exactly these four files:
  `.planning/milestones/v5.9-phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-01-SUMMARY.md`,
  `118-02-SUMMARY.md`, `118-03-SUMMARY.md`, and
  `.planning/milestones/v5.10-phases/120-import-guard-for-non-9v9-tournaments/120-01-SUMMARY.md`.
  Check that `summary-extract` reads the requirements from each afterwards.
  **Amended 2026-10-21 at planning (operator decision, 126-05 Task 2 = option-a):** the target key
  is `requirements-completed`, not `requirements`. `summary-extract` reads only
  `requirements-completed`/`requirements_completed` (gsd-core `bin/lib/commands.cjs:2914`), so the
  literal rename would still read empty. Same four files only; 119-05 is not included. Change the one
  word in DOC-30's wording in `.planning/REQUIREMENTS.md` and `.planning/ROADMAP.md` to match.

### Get Link Regenerate failure (TEST-28)
- **D-126-11:** Add one case to the existing `GetLinkDialog.test.tsx`: a Regenerate whose POST
  fails, within the same session, leaves the confirm step with "Yes, regenerate" re-enabled (the
  119-04 UC E4 error behavior). Red-check it against a deliberately broken gate before trusting
  green (see memory note on red-checking regression tests).

### Claude's Discretion
- The exact 409 message text for MATCH-16 (keep it consistent with the UI note, e.g. "Squad size
  is fixed once matches exist — delete the matches to change it.").
- How the mode reaches `reject9v9ColumnsInA7v7Tournament` (an extra parameter vs. two message
  constants).
- Exact DOC-29 sentence wording, within D-126-09.
- Whether the frontend surfaces a 409 from a stale form (e.g. a match added in another tab) via
  the form's existing root-error path. No new error UI.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements and scope
- `.planning/REQUIREMENTS.md` — IMPT-21, TEST-27, CARD-27, MATCH-16, TEST-28, DOC-29, DOC-30, and
  the Out of Scope row "Re-translating existing match positions after a squad-size change"
- `.planning/ROADMAP.md` § "Phase 126: Residuals Paydown" — success criteria and scope notes (gates)

### Residual origins
- `.planning/milestones/v5.10-phases/120-import-guard-for-non-9v9-tournaments/120-REVIEW.md` — IN-01 (attach-mode remedy), IN-02 (NULL coverage removed)
- `.planning/milestones/v5.10-phases/120-import-guard-for-non-9v9-tournaments/120-CONTEXT.md` — D-120-04, D-120-05, D-120-06 (the wording D-126-01 partly supersedes)
- `.planning/milestones/v5.10-phases/121-trading-card-badge-cap/121-REVIEW.md` — IN-02 (rounded-pct tie, fix sketch)
- `.planning/milestones/v5.10-phases/122-position-mapping-doc/122-REVIEW.md` and `122-REVIEW-DISPOSITION.md` — 11v11 wording history, D-122-04 constraint
- `.planning/milestones/v5.10-MILESTONE-AUDIT.md` — the integration-checker note on the two 11v11 sentences
- `.planning/milestones/v5.9-phases/119-residuals-paydown/119-04-SUMMARY.md` — the Get Link per-player regenerate gate and UC E4 error behavior TEST-28 pins

### Project rules
- `CLAUDE.md` § "Calibration" (rules 1, 2, 5), § "Canonical CRUD Pattern", § "Form Patterns"
  (Dialog reset with `open` in deps), § "Testing & Verification" (frontend gate, `mvn -B verify`,
  doc-links gate in a clean checkout)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `PositionLabelTranslator.effectiveSquadSize`: already maps NULL to 7; TEST-27 exercises it through `confirm`.
- `CardBadge.minutes` is already on each badge, so CARD-27 needs no new data.
- The shadcn `Select` in `TournamentForm.tsx` (~line 223) takes `disabled` on `SelectTrigger`.

### Established Patterns
- Refusals are `ResponseStatusException(BAD_REQUEST, ...)` with exact-string assertions (`assertExactBadRequest`).
- Conflicts are `ResponseStatusException(CONFLICT, ...)`; see `TournamentService.activate`.
- `TournamentForm` resets in a `useEffect` keyed on `open` and `editingTournament`; `hasMatches` comes in through `editingTournament`.

### Integration Points
- `backend/src/main/java/com/futbold/csvimport/CsvImportService.java:304` (`reject9v9ColumnsInA7v7Tournament`), `:347` call site
- `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java:409` (`reasonFor9v9ColumnIn7v7`), `:498-500` (attach-mode source)
- `backend/src/main/java/com/futbold/tournament/TournamentService.java:64` (`update`), `TournamentDto.TournamentResponse`, `toResponse`
- `backend/src/main/java/com/futbold/match/MatchRepository.java` (new exists query), `MatchService.java:312` (comment)
- `frontend/src/features/tournament/TournamentForm.tsx`, the tournament type in `frontend/src/types/`, `TournamentForm.test.tsx`; `TournamentControllerIT` for the 409
- `frontend/src/features/player-detail/PlayerTradingCard.tsx:232` (`byPct`), its tests
- `frontend/src/features/roster/GetLinkDialog.test.tsx`
- `docs/POSITION-MAPPING.md`

</code_context>

<specifics>
## Specific Ideas

- The UI note text is fixed by the requirement: `Squad size is fixed once matches exist — delete the matches to change it`.
- Attach-mode refusal text is fixed by D-126-01.

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within the phase scope.

### Reviewed Todos (not folded)
Reviewed with the operator on 2026-10-21. None of the three belongs in Phase 126:
- `2026-10-19-roster-actual-positions-from-each-players-last-season.md`: **scheduled, not
  deferred.** It is ROST-25, Phase 127 of this milestone (`resolves_phase: 127`). Phase 127 goes
  through UAT, which does not close its own todos (CLAUDE.md), so move it to `completed/` by hand
  when 127 closes.
- `2026-10-28-confirm-railway-billing-shows-no-plan.md`: **deferred past the v6.0 close.** The
  check can't be made before the cancelled plan lapses on 2026-10-28, and the milestone closes
  sooner. The operator decided not to hold any phase or the milestone close for it. It stays
  pending as a dated todo.
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: **stays a standing monitor**
  for as long as defect 2 is unfixed upstream (operator, 2026-10-21, reaffirming 2026-08-22).

</deferred>

---

*Phase: 126-residuals-paydown*
*Context gathered: 2026-10-21*
