# Phase 92: Stats Page Defaults & Mobile Readability - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-09
**Phase:** 92-stats-page-defaults-mobile-readability
**Areas discussed:** Active-flag mechanics, Stats default seeding, Season list source, Mobile overlay form

---

## Active-flag mechanics

### How does the manager set the active tournament?

| Option | Description | Selected |
|--------|-------------|----------|
| Checkbox in the form | "Active tournament" checkbox in `TournamentForm`, carried in Create/UpdateTournamentRequest. Matches ROADMAP criterion 1's wording exactly, one round-trip. Cost: activation rides inside a full PUT rather than a standalone reversible verb. | |
| `PATCH /{id}/activate` | Dedicated endpoint following the existing deactivate/reactivate convention, triggered from a row action. Cleanest API shape, cheapest to test — but the roadmap criterion says "from the tournament form", so it needs restating in-phase. | ✓ |
| Both surfaces | Checkbox AND row action. Most discoverable, but two write paths into the same invariant. | |

**User's choice:** Option 2, with an explicit override of the roadmap text.
**Notes:** Operator, verbatim: *"Simplicity and better fit trumps whatever was said before in the
roadmap. Seems like #2 is a better fit than #1."* → CONTEXT.md D-01, which also commits to
restating ROADMAP criterion 1 in-phase on the Phase 90 D-08 precedent.

### How is "at most one active" enforced in the backend?

| Option | Description | Selected |
|--------|-------------|----------|
| Service clears + partial index | `@Transactional` service sets the new active and clears the old, PLUS a Postgres partial unique index in V15. The service makes it work; the index makes it impossible to break, including from `psql` or a bad import. | ✓ |
| Service logic only | The transactional clear-then-set, no index. Satisfies criterion 2 as written, less migration surface — but nothing stops a second row going true outside that method. | |
| Index only, 409 on conflict | No clear-others step; activating while another is active returns 409. Fewer moving parts, worse UX (two steps to switch). | |

**User's choice:** Service clears + partial index.
**Notes:** → D-05. Recorded there that this is not a guard-against-sabotage case under CLAUDE.md's
calibration rule 1 — one line of DDL closing an accident class, not a checker aimed at the repo owner.

### What does the V15 migration backfill?

| Option | Description | Selected |
|--------|-------------|----------|
| Nothing — all inactive | `is_active` defaults false everywhere; the Stats page falls back until one is flagged. The flag means "the manager said so", never "the migration guessed". | ✓ |
| Newest by `start_date` | Would pick tournament id 8 on the live data — seasonless, statless — reproducing the exact defect STAT-15 exists to fix. | |
| Newest with actual stats | Would pick id 7. Useful on day one, but bakes a heuristic into a migration whose purpose is to replace heuristics. | |

**User's choice:** Nothing — all inactive.
**Notes:** → D-03. The rejection of "newest by start_date" is grounded in the live dev-DB measurement
recorded in CONTEXT.md `<specifics>`.

### Is the active tournament visible outside the Stats page?

| Option | Description | Selected |
|--------|-------------|----------|
| Badge in the tournaments list | Marker on the active row in `TournamentTable` and its `md:hidden` card stack. Without it the flag is invisible state. | ✓ |
| Form checkbox state only | Smallest diff, but no at-a-glance answer to "which one is active?". | |
| You decide | Defer the marker's form to `/gsd-ui-phase 92`. | |

**User's choice:** Badge in the tournaments list.
**Notes:** → D-04. Badge is a status indicator only, not the control (see the next question).

### Can the manager clear the active flag entirely, leaving none active?

| Option | Description | Selected |
|--------|-------------|----------|
| Yes — `/deactivate` too | Mirrors the player convention exactly. Matches the "all inactive" backfill — otherwise the initial state becomes unreachable after the first click. | ✓ |
| No — activate only | Simpler surface, one fewer endpoint and test. But "none active" becomes a one-way door. | |

**User's choice:** Yes — `/deactivate` too.
**Notes:** → D-02.

### Where does the activate action live in `TournamentTable`?

| Option | Description | Selected |
|--------|-------------|----------|
| `TournamentRowActions` menu | "Set as active" / "Clear active" alongside edit/delete. Zero new UI pattern; keeps display and control separate. | ✓ |
| Clickable badge | Fewer clicks, state and control are one object. But a status chip that is also a click target is easy to hit by accident, and it is a new pattern here. | |
| You decide | Defer to `/gsd-ui-phase 92`. | |

**User's choice:** `TournamentRowActions` menu.
**Notes:** → D-01, D-04.

---

## Stats default seeding

### What does "By Tournament" seed when no tournament is flagged active?

| Option | Description | Selected |
|--------|-------------|----------|
| Keep `tournaments[0]` fallback | Today's behaviour when no flag is set. Nothing regresses on day one, the page is never blank, flagging one is a strict improvement. Cost: the STAT-15 symptom stays reachable until the first click. | ✓ |
| Seed empty, show a prompt | Makes the missing flag visible; costs a blank Stats page immediately after deploy. | |
| Newest tournament that has stats | A better guess than today's, but a second ranking rule living beside the flag that replaces it. | |

**User's choice:** Keep the `tournaments[0]` fallback.
**Notes:** → D-06. The accepted consequence (landing on id 8 until a flag is set) is recorded in the
decision.

### Should "By Season" follow the active tournament's season, or stay "newest season"?

| Option | Description | Selected |
|--------|-------------|----------|
| Newest season, per STAT-16 | Keep the tabs independent: By Tournament follows the flag, By Season sorts descending and seeds `[0]`. Stays correct when the active tournament is deliberately an older one. | ✓ |
| Follow the active tournament's season | One flag drives both tabs — but reverses STAT-16's stated outcome, needs another restatement, and breaks when the active tournament has a null season (id 8 does). | |
| Active season if set, newest otherwise | Handles both, at the cost of two seeding rules in one dropdown. | |

**User's choice:** Newest season, per STAT-16.
**Notes:** → D-12.

### Should activating a tournament change what an already-open Stats page shows?

| Option | Description | Selected |
|--------|-------------|----------|
| No — seed once per mount | Keeps the existing `seededTournaments` ref semantics so "Clear" stays empty. `StatsPage.tsx:35-36` already commits to this in a comment. | ✓ |
| Yes — re-seed on flag change | More "live", but stomps a hand-made selection and fights the deliberate seed-once design. | |

**User's choice:** No — seed once per mount.
**Notes:** → D-08.

### How does the frontend learn which tournament is active?

| Option | Description | Selected |
|--------|-------------|----------|
| `isActive` on `TournamentResponse` | Add the boolean to the existing DTO and `types/tournament.ts`. `StatsPage` and `TournamentTable` already hold these rows, so seeding and the badge both come free with no extra requests. | ✓ |
| Dedicated `GET /api/tournaments/active` | Explicit, cheap for an id-only caller — but a second request on the Stats page, and the table still needs the per-row flag. | |

**User's choice:** `isActive` on `TournamentResponse`.
**Notes:** → D-07.

---

## Season list source

### Once diagnosed, where should the season list come from?

| Option | Description | Selected |
|--------|-------------|----------|
| `tournaments.season`, distinct | A season exists because a tournament exists, not because stats were imported. Directly delivers STAT-16's wording. Cost: a season can now be selected and show nothing. | ✓ |
| Union of both sources | Belt-and-braces, but stat rows always join back to a tournament, so the union is provably the tournament set — more code, same answer. | |
| Keep `PlayerMatchStat`, fix elsewhere | Kept on the table because the roadmap scopes this reproduce-then-fix; the live diagnosis outranks this answer. | |

**User's choice:** `tournaments.season`, distinct.
**Notes:** → D-10, explicitly recorded as conditional on the D-09 diagnosis.

### What does the page show for a selectable season with no imported stats?

| Option | Description | Selected |
|--------|-------------|----------|
| Normal empty state | Honest and actionable ("go import a CSV"), and it is the state a manager occupies at the start of every season. | ✓ |
| Disable/annotate the option | More informative up front, but needs a per-season stat count from the backend — a new query for a cosmetic gain. | |
| You decide | Defer to `/gsd-ui-phase 92` or the planner. | |

**User's choice:** Normal empty state.
**Notes:** → D-11. The rejected option is preserved in CONTEXT.md `<deferred>` as cheap to revisit.

### How is the diagnosis proven before the fix lands?

| Option | Description | Selected |
|--------|-------------|----------|
| Seed the gap, then reproduce | The dev DB cannot currently show the defect — id 8 has a NULL season, so it is excluded by the WHERE clause regardless of source. Create a seasoned statless tournament, confirm the season is absent from `/api/stats/seasons`, fix, confirm it appears. | ✓ |
| Query the live DB and reason | Show that the `PlayerMatchStat` join is what drops the season, without staging a repro row. | |
| Failing IT first | Strongest evidence and it stays in CI — but a synthetic DB, not "live data" as ROADMAP criterion 4 words it. | |

**User's choice:** Seed the gap, then reproduce.
**Notes:** → D-09. The IT is retained in CONTEXT.md as optional *additional* regression cover, not as
the diagnosis.

### Null-season tournaments — anything to do about them?

| Option | Description | Selected |
|--------|-------------|----------|
| Nothing — out of scope | Season is optional in the schema and the form; making it required is a separate change with its own backfill. | ✓ |
| Note it as a deferred idea | Same behaviour, recorded so it is not rediscovered later. | |

**User's choice:** Nothing — out of scope.
**Notes:** Recorded in CONTEXT.md `<deferred>` anyway, since the fact surfaced during D-09's
measurement and is cheap to preserve.

---

## Mobile overlay form

### What replaces the `w-[50vw] …` override on `DialogContent`?

| Option | Description | Selected |
|--------|-------------|----------|
| Drop the override, add a wider `sm:` cap | shadcn's own `w-full max-w-[calc(100%-2rem)]` base is already correct at 390px; the override is what breaks it. Set only the desktop width at `sm:`. | ✓ |
| Explicit responsive ladder | Keep an override but make the `sm:` variants actually differ. Minimal diff, closest to author intent — but hand-rolls a width the component already gets right. | |
| You decide | Settle the exact ladder in `/gsd-ui-phase 92`. | |

**User's choice:** Drop the override, add a wider `sm:` cap.
**Notes:** → D-14. The exact cap value is left to the UI phase (CONTEXT.md Discretion).

### What should the 6-column table do at ~340px of usable width?

| Option | Description | Selected |
|--------|-------------|----------|
| Card stack below `sm` | Mirror the `PlayerTable` `md:hidden` pattern — one card per match. Phase 90 D-09 already called side-scrolling a grid "the canonical example of not usable". | ✓ |
| Clipped horizontal scroll | Smallest diff, satisfies UX-14 literally — but you side-scroll a six-column grid on a phone. | |
| Fewer columns below `sm` | Middle ground, but invents a per-breakpoint column policy that exists nowhere else in the app. | |
| You decide | Defer the narrow form to `/gsd-ui-phase 92`. | |

**User's choice:** Card stack below `sm`.
**Notes:** → D-13, which also commits to restating ROADMAP criterion 5 in-phase, since below the
breakpoint there will be no table for it to describe.

### Is `min-w-0` still needed if the table becomes a card stack below `sm`?

| Option | Description | Selected |
|--------|-------------|----------|
| Yes — fix both causes | The table still renders at `sm+` inside the same `grid` `DialogContent`, so the bug is live there too. REQUIREMENTS.md is explicit that fixing either cause alone leaves the defect. | ✓ |
| No — the card stack makes it moot below `sm` | Smaller diff, leaves a known latent layout bug in the file. | |

**User's choice:** Yes — fix both causes.
**Notes:** → D-15.

### What proves it at 360px and 390px?

| Option | Description | Selected |
|--------|-------------|----------|
| Live `/stats` in Chrome, screenshots | Phase 90 D-10 exactly: seed `futbold_demo`, log in, open the dialog at both widths. Real component tree, real class lists. | ✓ |
| Live page + a `scrollWidth` assertion | Same session, plus comparing container `scrollWidth` against dialog `clientWidth` so the verdict is a number. | |
| Scratch Tailwind CDN page | Quickest, no auth — but Phase 90 rejected it for this surface: it tests a copy of the markup. | |

**User's choice:** Live `/stats` in Chrome, screenshots.
**Notes:** → D-16. The `scrollWidth` measurement is carried forward as a Discretion item — judged
better evidence, not made mandatory.

---

## Claude's Discretion

- The exact `sm:` width cap in D-14.
- Whether D-16's browser session also captures `scrollWidth` vs `clientWidth`.
- Whether `is_active` appears on the Create/Update request records at all, or only via the two PATCH
  verbs.
- Whether the active tournament sorts first in `findAllByOrderByCreatedAtDesc()`.
- The vitest layer's shape for the new surfaces, bounded by CLAUDE.md's calibration rules and Phase
  90 D-12.
- Whether the D-05 invariant gets an `*IT.java` test (the partial index only fails under a real
  Postgres).

## Deferred Ideas

- Making `season` required on tournaments — surfaced by D-09's measurement; needs its own backfill.
- Driving other surfaces off the active flag (a `/matches` default filter, active-first sorting) —
  `/matches` is Phase 94's subject.
- Per-season stat counts in the season dropdown — rejected as D-11, cheap to revisit.

## Reviewed Todos (not folded)

- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — gsd-core defect 2, tooling not
  application code, standing monitor-only. Matched at 0.6 on generic keywords, the same non-match
  Phase 90 recorded.
