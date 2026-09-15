---
phase: 92
phase_name: "stats-page-defaults-mobile-readability"
project: "Futbold"
generated: "2026-09-11"
counts:
  decisions: 6
  lessons: 6
  patterns: 5
  surprises: 4
missing_artifacts: []
---

# Phase 92 Learnings: Stats Page Defaults & Mobile Readability

All optional artifacts were present (VERIFICATION.md, UAT.md, REVIEW.md, SECURITY.md, STATE.md), so
nothing below is inferred from an absent source.

## Decisions

### A reversible PATCH verb pair, not a form field, for the active-tournament flag
The active tournament is set from a row action in the tournaments list
(`PATCH /api/tournaments/{id}/activate` and `/deactivate`); neither `CreateTournamentRequest` nor
`UpdateTournamentRequest` gained a field.

**Rationale:** This codebase already uses a standalone reversible PATCH pair for player
deactivate/reactivate (CLAUDE.md § API Conventions). A form checkbox would bury a state toggle
inside a full `PUT`. The ROADMAP originally said "from the tournament form" and was restated
in-phase on the operator's ruling — *"Simplicity and better fit trumps whatever was said before in
the roadmap."*
**Source:** 92-CONTEXT.md D-01/D-02; ROADMAP.md Phase 92 success criterion 1 (restated in-phase)

### The at-most-one-active invariant lives in the database, not the service
V15 adds `CREATE UNIQUE INDEX tournaments_is_active_unique ON tournaments (is_active) WHERE
is_active` — a partial index — alongside the transactional clear-then-set in `TournamentService`.

**Rationale:** The index is a closed property that holds for every write path, including a future
service method, a bad import, or a manual `psql` UPDATE. The IT proves it by writing through the
**repository**, deliberately bypassing the service. This decision is why CR-01 was an error-contract
defect and never a data-integrity one.
**Source:** 92-CONTEXT.md D-05; 92-01-PLAN.md T-92-02; 92-SECURITY.md

### Delete the stat-sourced season query rather than union it
`PlayerMatchStatRepository`'s season query was removed outright when the season list moved to
`tournaments.season`, instead of being unioned with the new one.

**Rationale:** Stat rows always join back to a tournament, so a union is provably the tournament set
— strictly more code for the same answer. Underneath it is the semantic claim: *a season exists
because a tournament exists, not because a CSV was imported.*
**Source:** 92-CONTEXT.md D-10; 92-02-SUMMARY.md

### Seeding stays seed-once-per-mount; activation never re-seeds an open page
`defaultTournamentSelection` feeds the existing seed effect, and the `seededTournaments` ref guard
plus its comment were preserved verbatim.

**Rationale:** After the first seed, the manager's own selection is the source of truth. Re-seeding
on a background query invalidation would stomp a choice the manager made, without the manager
acting. This was recorded as a plan-level prohibition, not just a preference.
**Source:** 92-CONTEXT.md D-08/D-12; 92-03-PLAN.md `prohibitions`

### Delete the DialogContent width override rather than repair it
The `w-[50vw] max-w-[50vw] sm:w-[50vw] sm:max-w-[50vw]` override was removed and replaced by a
single `sm:max-w-3xl` desktop cap.

**Rationale:** shadcn's own `DialogContent` base already sizes correctly at phone widths; the local
override was the defect. Its `sm:` variants were byte-identical to the base, so there was no mobile
behaviour at all and the dialog rendered ~195px wide at 390px.
**Source:** 92-CONTEXT.md D-14; 92-04-PLAN.md

### The UX-14 proof must be a real browser, and the two cheap substitutes are rejected by name
D-16 requires the live `/stats` page driven in Chrome at 360px and 390px against the fabricated
`futbold_demo` seed, with screenshots — explicitly **not** a scratch Tailwind-CDN page and
**not** a jsdom assertion.

**Rationale:** A scratch page tests a *copy* of the markup, and jsdom has no layout engine so it
cannot observe overflow at all. This decision is what caught two shipped defects; see Surprises.
**Source:** 92-CONTEXT.md D-16; 92-04-SUMMARY.md "Task 3 — Completed"

---

## Lessons

### A `truncate` class is inert whenever an ancestor's computed layout defeats it — grid is the third mechanism
`min-w-0` was applied to the `sm+` table wrapper but not to the sibling grid child holding the card
stack. `DialogContent` is `display: grid`, so that container's default `min-width: auto` resolves to
its content's min-content width: a long unbreakable opponent name widened the grid item instead of
letting the span ellipsize.

**Context:** CLAUDE.md already documents two instances of this family — a `<button>`'s UA anonymous
box, and a flex `<Badge>`'s anonymous flex item. This is the **third**, reached by a third
mechanism, and it was predicted in the abstract by D-15 and still half-implemented. Measured at
360px: `scrollWidth == clientWidth == 537`, overhanging the dialog by **353px**; after `min-w-0`,
537 → 159 and 17px inside the edge.
**Source:** 92-04-SUMMARY.md "Task 3 — Completed"; 92-REVIEW.md "Resolution"

### A `@Transactional` method's try/catch cannot see a constraint violation that flushes at commit
`TournamentService.activate` caught `DataIntegrityViolationException`, but the target write used
plain `save()` on an already-managed entity — a no-op merge whose UPDATE flushed at transaction
commit, *after* the method and its catch had returned. `GlobalExceptionHandler` has no handler for a
bare `DataIntegrityViolationException`, so a concurrent-activation race surfaced as an unhandled
**500**, not the 409 the requirement specified.

**Context:** The fix is `saveAndFlush` on the target, which brings the violation back inside the
catch — matching CLAUDE.md's canonical CRUD pattern (catch in the service, re-throw 409) rather than
adding a global handler that would change behaviour for every endpoint.
**Source:** 92-REVIEW.md CR-01; 92-SECURITY.md "Corrections to the plan-time register"

### Hibernate's flush order is not method-call order
The same method's *first* half had already been bitten: plain `save()` for both the cleared row and
the target let Hibernate flush them in either order, so the target's `true` could land before the
clear and trip the partial unique index — surfacing as an unexpected 409 on the **second**
activation in a session (switching tournaments), not the first.

**Context:** Found while writing the invariant test, which is the test doing its job. Both halves of
this method ultimately needed `saveAndFlush`, for two different reasons, found by two different
gates.
**Source:** 92-01-SUMMARY.md Deviations

### A plan asserting a "single blast radius" is a claim to verify, not a fact
92-02's `key_links` stated `AggregateStatsController` was the only caller of
`StatsService.getDistinctSeasons()`. There are two: the second is
`PlayerViewController.getSeasons()`, the **public token-gated player view**.

**Context:** The acceptance still holds — seasons were already reachable by a token holder via
`/api/player/{token}/tournaments` — but the register's stated scope was incomplete and the second
surface changed behaviour with no test. Filed as a todo so it survives milestone archival rather
than being archived out of sight with the phase.
**Source:** 92-REVIEW.md WR-01; 92-02-SUMMARY.md "Correction"; `.planning/todos/pending/2026-09-10-player-view-season-list-untested-after-source-swap.md`

### The dev database drifts behind migrations that exist on disk
`INSERT` failed with `column "is_active" ... does not exist`: Flyway history topped out at v13 while
V14/V15 had been on disk since 92-01, because the backend had not been started against that DB since.

**Context:** The project has no Maven Flyway plugin, so booting the app under the `local` profile
**is** the migration-application path. Worth expecting whenever a plan's first action touches a
column a previous plan added.
**Source:** 92-02-SUMMARY.md Deviations

### A plan's acceptance criterion can contradict the plan's own action instruction
Task 1 required `grep -c 'font-medium'` to be unchanged, while the same task's action (and the
UI-SPEC) mandated reusing the chip markup **verbatim** — and that markup contains `font-medium`.
The two could not both hold.

**Context:** Resolved toward the more specific, independently corroborated instruction, then proven
narrowly: `git diff --unified=0 | grep '^+' | grep -c 'font-medium'` returns exactly 1, and that
line is the reused chip span. A count-based criterion is brittle when another rule mandates
duplication.
**Source:** 92-04-SUMMARY.md Deviations

---

## Patterns

### Reproduce-then-fix with a decoy discriminator
Before implementing the season-source swap, stage a row in the live dev DB designed to tell the
*suspected* cause apart from a plausible decoy — here, a tournament with a real season string and
zero stat rows, because the current data was excluded by the `season IS NOT NULL` predicate rather
than by the stat join. Carry an explicit halt condition: if the staged case does **not** reproduce,
the recorded decision is falsified and the fix is not implemented as written.

**When to use:** Any "fix the query" plan where more than one mechanism could explain the symptom.
The live finding outranks the recorded decision.
**Source:** 92-CONTEXT.md D-09; 92-02-SUMMARY.md

### Assert the negative, and assert *which element* carries the class
Tests assert the truncating element is **not** the flex container
(`expect(el.getAttribute('data-slot')).not.toBe('badge')`, `not.toBe('BUTTON')`) rather than
asserting it *is* some expected element — the positive form stayed green through the entire Phase 87
defect.

**When to use:** Any text-bounding assertion in jsdom. It guards the structure; it never proves
truncation, which only a real browser can.
**Source:** CLAUDE.md § UI Components; 92-04-PLAN.md; PlayerMatchBreakdownDialog.test.tsx

### Capture under a fabricated identity using one-shot env prefixes
Point the backend at a throwaway seeded DB and the frontend at a fabricated team name via
command-prefix env vars — never `export`, never an edit to a committed config file — then confirm by
inspecting the **live process environment** (`ps eww -p $(lsof -ti :8080)`), not by reading a config
file.

**When to use:** Any screenshot or demo capture. Shell env beats `.env.local` and is invisible to
file inspection, so a config file can read correctly while the running process disagrees. Verified
here by `git status --porcelain` staying empty throughout.
**Source:** CLAUDE.md § UI Components / § Database; 92-04-SUMMARY.md "Task 3 — Completed"

### Get an exact mobile viewport by framing the live app, not by resizing the window
Chrome would not resize below ~729px on this machine (`resize_window` reported success while
`innerWidth` stayed 1728). Rendering the running dev-server app in a same-origin frame sized exactly
360/390px yields a true CSS viewport — confirmed by `innerWidth === 360` and
`matchMedia('(min-width:640px)').matches === false` — and allows measuring the real dialog's
`scrollWidth` vs `clientWidth`.

**When to use:** Any responsive proof at a width the host window cannot reach. It is the real
application, not a copy of its markup, so it does not fall foul of D-16's rejections.
**Source:** 92-04-SUMMARY.md "Task 3 — Completed"

### Record a corrected threat-register row rather than re-wording it
Two plan-time rows (T-92-03's accepted risk, T-92-05's scope) were wrong or incomplete. Both were
kept verbatim with a Corrections section explaining what changed and why.

**When to use:** Any audit artifact. A quietly-corrected register cannot be audited — the correction
is itself the evidence.
**Source:** 92-SECURITY.md "Corrections to the plan-time register"

---

## Surprises

### The browser check found defects that a 361-test suite, a code review, and the executor's own gate all missed
D-16 was written as a proof obligation for work believed complete. It found two live defects: the
missing `min-w-0`, and the dialog title running underneath the close button at 360px. The code
review, run *afterward*, reported the dialog work as "correctly applies `min-w-0` to both grid
children" — true only because the browser check had already fixed it.

**Impact:** UX-14 would have shipped broken in exactly the way CLAUDE.md warns about. It also means
a review's clean verdict can be an artifact of an earlier fix rather than evidence the code was
always right — noted explicitly in the REVIEW so the record is not misleading.
**Source:** 92-04-SUMMARY.md "Task 3 — Completed"; 92-REVIEW.md "Resolution"

### The operator caught a defect from the screenshot that no check looked for
The title/close-button overlap at 360px was spotted by the operator reading the captured image, not
by any automated or scripted check.

**Impact:** Reinforces that the *artifact* of a visual proof has value beyond its pass/fail — the
screenshot is reviewable by a human in a way a green assertion is not.
**Source:** 92-04-SUMMARY.md "Task 3 — Completed"

### The phase's own concurrency test proved the invariant by bypassing the code path that was broken
`secondActiveRowIsRejectedByTheDatabase` writes through the repository to prove the partial index —
deliberately, and correctly, since the index is the thing under test. But that meant **nothing
exercised the real HTTP activate path**, which is precisely where CR-01's 500-instead-of-409 lived.

**Impact:** A test that proves a database invariant can leave the application's error contract for
that same invariant completely unverified. The two halves of D-05 needed two different tests.
**Source:** 92-REVIEW.md CR-01; 92-01-PLAN.md must_haves

### Editing a phase document after verification correctly invalidates the verification
Adding todo cross-references to `92-02-SUMMARY.md` and `92-REVIEW.md` after the verifier ran flipped
`verification.status` from `passed` to `stale` — the report carries a `covered_digest` sha256 over
its `covered_files`, and `92-UAT.md` was a new artifact the list never covered.

**Impact:** Re-ran the verifier rather than hand-editing the digest, which would have forged a
machine gate. Worth knowing the fingerprint exists: any post-verification documentation edit inside
the phase directory costs a re-verification.
**Source:** 92-VERIFICATION.md frontmatter (`covered_digest`); git history (`f054eb6`)
