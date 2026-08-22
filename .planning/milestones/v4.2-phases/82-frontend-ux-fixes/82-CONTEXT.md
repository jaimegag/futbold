# Phase 82: Frontend UX Fixes - Context

**Gathered:** 2026-08-17
**Status:** Ready for planning

<domain>
## Phase Boundary

Close three carried UX defects with **no new product surface**:

1. **VIEW-06** — `LeagueStandingsTable` renders write controls to a `ROLE_VIEWER` session.
2. **UX-09** — a long name distorts mobile card-stack row height.
3. **UX-10** — match detail always backs out to `/matches`, regardless of where you entered from.

**Not in this phase:** any new capability, restyling beyond what these three fixes require, or the
wider table-restyling work tracked as TBL-F1/TBL-F2 in PROJECT.md.

**Security framing (VIEW-06):** this is a **UX consistency fix, not a security fix.** Writes are
already blocked server-side (`SecurityConfig.java:69-72`); a viewer clicking Del today gets a 403,
not a deletion. Per PROJECT.md's Key Decisions, "UI hiding is cosmetic; real enforcement must be
server-side and independent of the client." Nothing in this phase should be described as closing a
privilege-escalation hole.

</domain>

<decisions>
## Implementation Decisions

### UX-09 — mobile card-stack overflow

- **D-01:** Fix the **demonstrable** defect on `/matches`, and **prove** `/tournaments` rather than
  declaring the requirement stale. Add a long-name unit test asserting the tournament card's height
  stays bounded. If that test fails, `/tournaments` is fixed too; if it passes, the requirement is
  satisfied with evidence instead of an assertion. **Rejected:** defensively hardening all four card
  stacks (match, tournament, roster, event) — that widens the diff into components the requirement
  never named and that show no defect.
  — **Reversibility:** reversible.

- **D-02:** Handle overflow by adding `truncate` + `min-w-0` to the **whole metadata div**
  (`MatchTable.tsx:196-204`), not to the `tournamentName` span alone. `tournamentName` is the **last**
  element in `{date} · {homeAway} · {tournamentName}`, and the preceding parts are short and
  bounded, so truncating the line clips exactly the unbounded part while date and Home/Away survive.
  One class change, guarantees a single line. **Rejected:** truncating the span alone (needs an
  arbitrary max-width on an inline element inside a text line — fiddly across viewports);
  `line-clamp-2` (cards can still differ by a full line height, a weaker version of the exact
  symptom UX-09 describes).
  — **Reversibility:** reversible.

### UX-10 — match-detail back navigation

- **D-03:** Carry origin via **`location.state`**. Each entry path passes
  `state={{ from: location.pathname }}`; `MatchDetailPage` reads `useLocation().state?.from ?? '/matches'`.
  `useLocation().pathname` is what makes this work without a new prop — `MatchTable` is rendered from
  **both** `MatchesPage.tsx:65` and `TournamentDetailPage.tsx:109`, so it cannot know its origin
  statically, but it can read it at click time. **Rejected:** a `?from=` query param (more robust
  across refresh/sharing, but pollutes every match URL and an unvalidated value is an
  open-redirect-shaped surface needing a path allowlist); `navigate(-1)` (dead-ends on direct entry
  with no history, and after the import flow steps back **into the import dialog** rather than the
  tournament — wrong for one of the four named entry paths); deriving from `match.tournamentId`
  (**fails success criterion 3 outright** — every match would return to its tournament, breaking
  "entry from `/matches` still returns to `/matches`").
  — **Reversibility:** reversible.

  **Accepted degradation:** `location.state` is lost on refresh and deep-link, falling back to
  `/matches`. That fallback **is today's behavior**, so an unsupported case degrades to the current
  dead-end rather than to something newly broken.

- **D-04:** Back-link label is `← Matches` on the fallback path and `← Back` whenever a `from`
  origin is set. The current hardcoded `← Matches` would otherwise become factually wrong the moment
  back leads to a tournament. **Rejected:** naming the destination (`← Riverbend Cup`) — would require
  carrying the tournament name in `location.state` alongside the path, where it can drift out of sync
  and is lost on refresh with it; always-`← Back` — loses the orientation cue on the most common path.
  — **Reversibility:** reversible.

### VIEW-06 — viewer-role write affordances

- **D-05:** New authz tests cover **all three control groups**: per-row Edit/Del, the `+ Add team`
  button and its form, and the inline **Save/Cancel** that appear mid-edit. Viewer sees none; manager
  sees all. The mid-edit case reuses setup the existing test file already has
  (`LeagueStandingsTable.test.tsx:119-166` already drives into edit mode), so it is nearly free. For a
  viewer this is defense-in-depth — they cannot reach edit mode if Edit never renders — but asserting
  it prevents a later refactor from silently ungating it.
  — **Reversibility:** reversible.

### Verified findings (not open questions)

- **D-06 — `LeagueStandingsTable` is the lone ungated write surface.** The todo asked for "a wider
  sweep for other ungated mutation controls"; it was run and came back clean. All four other
  `*RowActions` call sites are properly gated: desktop via conditional column construction
  (`MatchTable.tsx:127` `canWrite && !hideActions ? [...] : baseColumns`, `TournamentTable.tsx:69`
  `canWrite ? [...] : baseColumns`, `columns.tsx:79` `if (canWrite) cols.push(...)`) and mobile via
  `{canWrite && …}` (`MatchTable.tsx:206`, `TournamentTable.tsx:134`, `PlayerTable.tsx:105`).
  **Do not re-run this sweep.**

- **D-07 — the `canWrite` plumbing already exists.** `TournamentDetailPage.tsx:15` already calls
  `useCanWrite()` and already passes the result to the sibling on the same page —
  `<CupBracketSection tournamentId={tournamentId} canWrite={canWrite} />` at `:126`.
  `LeagueStandingsTable` is rendered from the same component with `tournamentId` only. The fix is to
  pass the identical prop its sibling already receives.

- **D-08 — the todo is STALE: `LeagueStandingsTable.test.tsx` EXISTS.** The todo's step 3 says "Add
  the missing test file … does not exist". It does: **195 lines**, added by Phase 75's Nyquist pass
  (commit `778ad61`), already covering the inline-edit state machine, Save/Cancel, the delete
  `confirm()` guard, the horizontal-scroll shell, and header treatment. It has **zero** `canWrite`
  coverage. Two consequences: (a) the work is **adding authz cases to an existing file**, not creating
  one; (b) D-10's original "unguarded stateful code" rationale for staying conservative in Phase 75 is
  **obsolete** — that code is now test-covered, so the manager path has a regression net.

- **D-09 — UX-09's requirement text is partly stale; the primary names are ALREADY truncated.** All
  three card stacks handle their primary name today: `MatchTable.tsx:186` (opponent),
  `TournamentTable.tsx:127` (tournament name), `PlayerTable.tsx:97` (player name) — each `truncate`
  inside a `flex-1 min-w-0` parent. The one genuinely unbounded free text is `{match.tournamentName}`
  in the match card's metadata line (`MatchTable.tsx:196-204`): no `truncate`, no `min-w-0`, no clamp.
  It renders **only when `!hideTournamentColumn`**, i.e. on `/matches` — `TournamentDetailPage.tsx:113`
  passes that flag, so it is suppressed on tournament detail. The tournament card's own second line is
  bounded content (format Badge + season + formatted date), and `LeagueStandingsTable` has **no mobile
  card stack at all** (plain table, 190 lines). So the requirement's "on `/matches` **and**
  `/tournaments`" and its "player, team, or opponent names" framing both over-state what is actually
  broken. D-01 resolves this with evidence rather than by rewriting the requirement.

- **D-10 — the four entry paths into match detail.** `MatchTable.tsx:160` (desktop row click),
  `MatchTable.tsx:182` (mobile card click), `ImportDialog.tsx:446` (post-import navigate), and
  `CupBracketSection.tsx:120` (cup bracket "View" `<Link>`). `MatchDetailPage` currently has **no**
  `useNavigate` and **no** `location.state` — only the two hardcoded `<Link to="/matches">` at `:186`
  (error branch) and `:198` (header). **Both** must be updated; the error branch is easy to miss.

### Claude's Discretion

- Exact Tailwind class placement for D-02, provided the rendered result is a single non-wrapping line.
- Test file organisation for D-05 — new `describe` block vs. extending an existing one.
- Whether `MatchTable` reads `useLocation()` once at component level or per click handler.
- How to construct the long-name fixture for D-01's tournament-card test.

### Flagged Assumption — import-dialog origin (raised, deliberately not discussed)

`ImportDialog.tsx:446` navigates to match detail after a confirmed import. Under D-03's generic rule
its `location.pathname` at that moment is **`/import`** (the dialog is rendered from
`ImportPage.tsx:32`, routed at `App.tsx:52`), so back would return the user to the import page.
That may be desirable (returning to where they were) or undesirable (the import is finished; the
tournament may be the more useful destination). **This was surfaced during discussion and the
operator elected not to decide it.** The planner should either apply the generic rule and state that
choice explicitly in the plan, or raise it as a checkpoint — but must not silently special-case it.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

ROADMAP.md declares no `Canonical refs:` line for Phase 82. The references below are the in-repo
sources of truth this phase must not contradict.

### Phase scope
- `.planning/ROADMAP.md` § Phase 82 — goal and the four Success Criteria (note criterion 4 is the frontend gate)
- `.planning/REQUIREMENTS.md` — VIEW-06 (`:93-96`), UX-09 (`:98-100`), UX-10 (`:102-106`)
- `.planning/todos/pending/2026-07-29-standings-inline-edit-missing-canwrite-gate.md` — folded; **read D-08 first**, its step 3 is stale

### Design precedent
- `.claude/skills/sketch-findings-futbold/references/implementation-constraints.md:15` — **validated
  name-overflow rule**: default `white-space: nowrap; overflow: hidden; text-overflow: ellipsis`,
  with wrap + font-reduction reserved for extreme lengths. Established by stress-testing three name
  lengths (`sources/005-card-edge-cases/`). This is the house default D-02 follows.
- Invoke the full skill with `Skill("sketch-findings-futbold")` during UI implementation, per CLAUDE.md.

### Subject files
- `frontend/src/features/tournament/LeagueStandingsTable.tsx` — 190 lines; write controls at `:119`
  (edit input), `:148` (Edit button), `:171`/`:181` (add-team form + button)
- `frontend/src/features/tournament/LeagueStandingsTable.test.tsx` — **exists**, 195 lines; extend, do not create
- `frontend/src/features/tournament/TournamentDetailPage.tsx` — `useCanWrite()` at `:15`, sibling prop
  pass at `:126`, `LeagueStandingsTable` call site, `MatchTable` at `:109` with `hideTournamentColumn` at `:113`
- `frontend/src/features/match/MatchTable.tsx` — metadata line `:196-204`; entry paths `:160`, `:182`
- `frontend/src/features/match/MatchDetailPage.tsx` — hardcoded back links at `:186` and `:198`
- `frontend/src/features/tournament/CupBracketSection.tsx:120` — cup-bracket "View" entry path
- `frontend/src/features/import/ImportDialog.tsx:446` — post-import entry path (see flagged assumption)
- `frontend/src/hooks/useCanWrite.ts` — the single source of truth since Phase 50

### Project constraints
- `CLAUDE.md` § Testing & Verification — **frontend gate is mandatory**: `cd frontend && npm run lint
  && npm run test && npm run build`. Do not mark any plan complete while it is red.
- Unit suite is flaky under default parallelism on this box — run with `--no-file-parallelism` for the
  true result; `npm run build` is the deterministic type-check signal.
- `CLAUDE.md` § UI Components — existing conventions (avatar palette indexing, position badges) must
  not be disturbed.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `useCanWrite()` (`hooks/useCanWrite.ts`) — the established gate; four components already consume it correctly
- `MatchTable.test.tsx` — carries the `hideActions` authz test added in Phase 75 (75-03); the nearest
  analog for the authz cases D-05 needs
- `LeagueStandingsTable.test.tsx:119-166` — already drives the component into edit mode; reuse this
  setup for the mid-edit Save/Cancel assertions rather than writing new machinery
- `CupBracketSection.tsx` — the in-repo example of the correct `canWrite`-as-prop pattern on this exact page

### Established Patterns
- **Write-control gating has two idioms, both valid:** desktop TanStack columns are gated by
  *conditionally constructing the column array*; mobile card branches are gated by `{canWrite && …}`.
  `LeagueStandingsTable` is a plain table, so it needs the inline-conditional idiom.
- **Card-stack layout:** `<div className="md:hidden space-y-2" data-testid="...-cards">`, one card per
  row, primary name in a `flex-1 min-w-0` wrapper with `truncate block`. Four stacks follow this:
  `match-cards`, `tournament-cards`, `roster-cards`, `event-cards`.
- 32 frontend test files; `data-testid` on card stacks makes them directly targetable in tests.

### Integration Points
- `test-frontend` job gates `deploy` in **both** workflows — this phase's gate failure blocks both deploy paths.
- No backend surface. No API change. No new route.

</code_context>

<specifics>
## Specific Ideas

- UX-10's fallback should be `/matches` specifically (not `-1`, not `/`), because that is the current
  behavior — the change must not regress the common path while fixing the uncommon ones.
- Criterion 3 names three tournament-side entry paths (tournament matches table, cup bracket "View",
  import dialog) plus the `/matches` path. D-10 maps these to four concrete call sites; the plan
  should treat that mapping as the checklist.
- Success criterion 4 explicitly requires `--no-file-parallelism` for the unit suite. A green run
  under default parallelism is not sufficient evidence on this box.

</specifics>

<deferred>
## Deferred Ideas

- **Defensive overflow hardening of `roster-cards` and `event-cards`** — considered under D-01 and
  rejected for this phase. Neither is named by UX-09 and neither shows a defect; their primary names
  are already truncated. If a future phase touches those stacks, apply the same D-02 treatment.
- **Table restyling (TBL-F1/TBL-F2)** — `AggregateStatsTable`, `TopPerformersTable`,
  `PositionBreakdownTable`, `ImportHistoryTable`, `ImportPreviewTable`. Already tracked as Future
  Requirements in PROJECT.md; explicitly out of scope.

### Reviewed Todos (not folded)

- `2026-08-02-orphaned-bash-test-files-not-in-ci.md` (ci, 0.6) — closed by Phase 80.
- `2026-08-08-new-test-suites-missing-exec-bit.md` (ci, 0.6) — closed by Phase 80 D-12.
- `2026-08-07-backend-origin-named-twice-across-deploy-paths.md` (ops, 0.6) — closed by Phase 80 D-13.
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` (tooling, 0.6) — Phase 83's scope.
- `2026-08-03-player-builder-default-annotations.md` / `2026-08-03-migrate-mockbean-to-mockitobean.md`
  (backend, 0.6/0.4) — both closed by Phase 81.
- `2026-08-17-no-failsafe-binding-its-never-run-in-ci.md` (backend, 0.6) — filed 2026-08-17, flagged
  `do_at: its own phase`. Backend-only; no interaction with this phase.

*The first three above are candidates for moving to `todos/completed/` — assessed against shipped
work, not exhaustively verified.*

</deferred>

---

*Phase: 82-frontend-ux-fixes*
*Context gathered: 2026-08-17*
