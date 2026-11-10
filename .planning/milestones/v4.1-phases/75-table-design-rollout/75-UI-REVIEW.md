# Phase 75 — UI Review

**Audited:** 2026-07-30
**Baseline:** `.planning/phases/75-table-design-rollout/sketch/APPROVED-SKETCH.md` (human-approved design contract, primary), supplemented by abstract 6-pillar standards. `tables-desktop.html` / `tables-mobile.html` used as the exact-value reference.
**Screenshots:** captured (dev server was live on `localhost:5173` / backend on `localhost:8080`). Authenticated as MANAGER (`admin`) and, for one gating check, VIEWER (`viewer`) via Playwright against real local data. Screenshots were written only to the session scratchpad (never the repo) and deleted after review because the seeded local dataset contains real minors' names/photos — this is noted so a future reviewer doesn't try to recreate the exact same capture from repo history.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | Empty/error strings extended verbatim and consistently to all three new tables; no generic labels introduced. |
| 2. Visuals | 3/4 | Desktop hierarchy is strong and matches the sketch closely; `/matches` mobile card crowds Delete inline with score+badge, deviating from D-13/D-18's two-row layout. |
| 3. Color | 4/4 | Retuned Pass A rgba values match the contract byte-for-byte in `MatchTable.tsx`; standings Tinted+Bold matches D-12 exactly; confirmed visually in both. |
| 4. Typography | 3/4 | 4 sizes / 3 weights in phase-touched files — reasonable, but `font-medium`/`font-semibold`/`font-bold` all in play with no declared scale. |
| 5. Spacing | 2/4 | **Screenshot-verified defect:** `LeagueStandingsTable`'s mobile "horizontal scroll" (D-16) doesn't scroll — the `<table>` has no `min-width`, so it shrink-wraps, wrapping the Team column onto 5 lines and pushing the Delete link off-screen. |
| 6. Experience Design | 2/4 | **Screenshot-verified defect:** a `Read-only` (viewer) session still renders `Edit`/`Del`/`+ Add team` on `LeagueStandingsTable` — no `useCanWrite` gate, contradicting this contract's own explicit No-Regress Convention. |

**Overall: 18/24**

---

## Top 3 Priority Fixes

> **Resolution status (2026-07-31):** #1 FIXED (`2b71045`), #3 FIXED (`097e8fe`), #2 DEFERRED to
> its existing todo. Both fixes are now covered by regression tests added in `730e97d`; the #1
> guard was mutation-tested (reverting the fix turns it red). See the Resolution section below.

1. **`LeagueStandingsTable` mobile view doesn't actually scroll — it breaks.** — A manager or viewer on a phone sees the Team column wrap across 5 lines per row and the Delete link pushed past the visible edge with no way to reach it (confirmed via a real 375×812 screenshot of `/tournaments/4`). — Add a `min-width` to the `<table>` inside the `overflow-x-auto` wrapper (the sketch specifies `min-width: 620px` — see `tables-mobile.html` `.standings-scroll table`), e.g. `<table className="w-full min-w-[620px] text-sm border-collapse">` in `LeagueStandingsTable.tsx` line 79. This is a one-line fix that restores the explicitly-approved D-16 behavior.

2. **A read-only viewer can still see (and click) Edit / Delete / Add team on the standings table.** — Confirmed via a live screenshot logged in as `viewer`/`viewer`: the nav shows a "Read-only" badge, yet the standings table still renders `Edit`, `Del`, and `+ Add team`. This directly contradicts `APPROVED-SKETCH.md`'s own No-Regress Convention ("a viewer must not gain any write control... through the restyle") and is already filed as a known todo (`2026-07-30 docs(todo): file LeagueStandingsTable missing useCanWrite gate` per project history) but remains unfixed in the shipped code touched by this exact phase (75-05 restyled this file's header/row classes without adding the gate). — Thread `canWrite` from `TournamentDetailPage` into `LeagueStandingsTable` and wrap the per-row Edit/Del buttons, the Save/Cancel pair, and the "+ Add team" button/form in `{canWrite && (...)}`, mirroring the pattern already used everywhere else in this phase (`PlayerRowActions`, `MatchRowActions`, `TournamentRowActions`).

3. **`/matches` mobile card crowds Delete into the same line as opponent, score, and the W/L/D badge**, deviating from the approved sketch. — `tables-mobile.html`'s match card puts a dedicated `.match-actions-row` (right-aligned, `margin-top: 8px`) below `card-top` for the Delete icon; the shipped `MatchTable.tsx` (lines 184–199) instead packs `<MatchRowActions>` into the same flex row as the opponent name, score, and badge. On real data this visibly truncates longer opponent names harder than necessary and tightens the Delete tap target against the badge. — Move the `canWrite && !hideActions && <MatchRowActions>` block out of the `card-top` flex row into its own `mt-1.5 flex justify-end` row underneath the metadata line, matching the sketch's two-row card structure.

---

## Resolution (2026-07-31)

| # | Status | Commit | Notes |
|---|--------|--------|-------|
| 1 | ✓ FIXED | `2b71045` | **Not applied as suggested.** The review proposed `min-w-[620px]` on the `<table>`; that would have been clipped, not scrolled. The implementation has an intermediate `rounded-md border overflow-hidden` shell div (added by 75-05 for radius clipping) that the sketch has no equivalent of — a min-width on the table inside an `overflow-hidden` parent gets cut off. The class went on the shell div instead, so the shell overflows the `overflow-x-auto` parent and produces real scroll. |
| 2 | ○ DEFERRED | — | Pre-existing since Phase 3 (`2301998`), not introduced by this phase; D-10 scoped 75-05 to classes-only. Tracked in `.planning/todos/pending/2026-07-29-standings-inline-edit-missing-canwrite-gate.md` and recorded as `AR-75-03` in `75-SECURITY.md`. **Severity note:** the todo records that these writes are blocked server-side by Spring Security, so a viewer sees affordances that fail rather than gaining write access — cosmetic, not privilege escalation. |
| 3 | ✓ FIXED | `097e8fe` | Delete moved into its own `flex justify-end mt-2` row per the sketch's `.match-actions-row`. The `stopPropagation` guard moved with it, so a Delete tap still doesn't navigate. The metadata line was left as one middot-separated row (the sketch splits `.match-meta` / `.match-tournament`) — out of scope for this finding, and a test queries the tournament name in its own span. |

**Test coverage added** (`730e97d`, via `/gsd-validate-phase`): `LeagueStandingsTable.test.tsx`
(new — first tests for this component, covering the 620px scroll shell, the D-12 tinted+bold
our-team row, the inline-edit state machine and the `confirm()` guard) plus a card-layout
placement test in `MatchTable.test.tsx`. Suite went 206 → 230 tests.

Both pillar scores that drove findings #1 and #3 (Spacing 2/4, Visuals 3/4) reflect the
pre-fix state and were deliberately not rescored — this file is the audit record as taken.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)

- Empty states are specific and actionable, and the pattern was extended identically to every new table:
  - `features/roster/PlayerTable.tsx:57,75` — "No players yet. Add your first player."
  - `features/match/MatchTable.tsx:158,173` — "No matches yet. Create one to get started."
  - `features/tournament/TournamentTable.tsx:104,117` — "No tournaments yet. Create one to get started."
- Error states are consistent and diagnostic across all three list pages: "Failed to load {matches|tournaments|roster}. Is the backend running?" (`MatchesPage.tsx:46`, `TournamentPage.tsx:55`, `RosterPage.tsx:97`) — appropriate register for a local admin tool.
- Delete confirmations are specific to the entity, not generic ("Permanently delete match vs \"{opponent}\"? This cannot be undone." — `MatchesPage.tsx:25`; equivalent in `TournamentPage.tsx:31`), matching CLAUDE.md's Delete-confirm convention.
- No generic "Submit"/"OK"/"Click here" labels found in any phase-75 file.
- Not scored down for it (pre-existing, `D-10`-preserved, untouched by this phase), but worth flagging for a future pass: `LeagueStandingsTable.tsx:143-144` still uses terse abbreviations ("Edit", "Del") inconsistent with the "Delete" convention used everywhere else in the app.

### Pillar 2: Visuals (3/4)

- Desktop hierarchy matches the approved contract closely — confirmed by direct screenshot of `/matches`, `/tournaments`, and `/tournaments/4` against real data: maroon `#8b1c1c` header, radius-clipped shell, retuned W/L/D row tints readable but quiet next to the header, standings' our-team row visibly bold+tinted vs. its neighbors.
- All icon-only row actions carry both `aria-label` and `title` (`PlayerRowActions.tsx`, `MatchRowActions.tsx`, `TournamentRowActions.tsx`) — meets D-18 and general a11y expectations.
- **Deviation:** `/matches` mobile card (`MatchTable.tsx:184-199`) renders opponent name, score, W/L/D badge, and (when `canWrite`) the Delete icon all in one flex row. The approved `tables-mobile.html` mock explicitly separates these: `card-top` (opponent + score + badge) then a distinct `.match-actions-row` below for Delete. On the live screenshot this reads as cramped for longer opponent names ("Philadelphia Surf Azzu..." truncates harder than the tournament card's equivalent name, which has more room because its actions are already isolated). This is a real, resolvable layout regression against D-13/D-18, not a nitpick — see Priority Fix #3.
- Tournament mobile card (Candidate A) matches the approved sketch exactly: name + Edit/Delete icons top row, format badge + season + date on the metadata line underneath.

### Pillar 3: Color (4/4)

- `MatchTable.tsx:35-37` — the three row tints are the literal Retuned Pass A values from the contract: `rgba(34,197,94,0.05)` / `rgba(239,68,68,0.05)` / `rgba(245,158,11,0.05)`, hover states darken proportionally to `0.1`/`0.1`/`0.1` per the plan's discretion clause. Confirmed visually: tints are visible but quiet next to the maroon header, exactly the effect the contract intended.
- `LeagueStandingsTable.tsx:106` — `bg-muted/50 font-bold` on `row.isOurTeam`, the literal D-12 (d) "Tinted + Bold" pick; no left-marker, no badge chip (the two explicitly-rejected variants are absent, confirmed by grep — no `border-l-` or "Our Team" badge markup anywhere in the file).
- `BRAND_TABLE_HEADER_CLASS` (`brand-table.tsx:17`) and `PAGE_TITLE_CLASS` (`PageShell.tsx:9`) are the sole definitions of `#8b1c1c`/`#fdecec`/`#f8fafc` consumed by every touched table and page — D-01/D-03's centralization goal was actually achieved, not just claimed. `LeagueStandingsTable` imports `BRAND_TABLE_HEADER_CLASS` only (the one documented D-11 exception), not a second copy of the hex values.
- W/L/D badge colors (`bg-green-100`/`bg-red-100`/`bg-amber-100` etc., `resultBadgeClass` in `MatchTable.tsx:42-47`) are untouched by the row-tint retune, exactly as D-12 specifies.
- No accent overuse: maroon appears only on header rows, title underlines, and (implicitly, via `BRAND_TABLE_HEADER_CLASS`) is not applied to any data cell or button — 60/30/10 discipline holds (white/neutral majority, maroon as a genuine minority accent, semantic W/L/D tints as the small remainder).

### Pillar 4: Typography (3/4)

- Font sizes in phase-touched files: `text-2xl` (page titles), `text-lg` (section headers), `text-sm`, `text-xs` — 4 distinct sizes, at the abstract-standard ceiling but not over it.
- Font weights: `font-medium` (26 occurrences, mostly inherited shadcn `Badge`/label defaults), `font-semibold` (5), `font-bold` (6) — 3 distinct weights in play with no single declared type scale documented anywhere in the contract or code. Not a contract violation (the sketch never specifies a weight scale), but it's the one abstract-standard guideline (≤2 weights) this phase doesn't meet. Not severe enough to score below 3 given it's inherited from the already-shipped roster pattern rather than newly introduced.
- `MatchScoreboard.tsx` (`text-3xl`/`text-4xl`/`text-xl`) sits outside this phase's touched-file set (Phase 72) and was not re-scored here.

### Pillar 5: Spacing (2/4)

- Cell padding matches the contract exactly: `[&_td]:py-3` (12px vertical) is the `BrandTable` default (`brand-table.tsx:20`) and is applied uniformly across `PlayerTable`, `MatchTable`, `TournamentTable`.
- Radius-clipped shell (`rounded-md border overflow-hidden`) is present verbatim in `BrandTable` (line 46) and replicated by hand in `LeagueStandingsTable.tsx:78` per the documented D-11 exception.
- **Blocker-level defect, screenshot-verified:** `LeagueStandingsTable.tsx:77-79` wraps the table in `overflow-x-auto` (correct per D-16) but the `<table>` itself carries only `className="w-full text-sm border-collapse"` — no `min-width`. The approved `tables-mobile.html` reference (`.standings-scroll table { width: 100%; min-width: 620px; }`) requires a `min-width` wider than a phone viewport specifically so the table is forced to overflow and scroll, preserving column layout. Without it, the table instead shrinks to fit the 375px viewport: on a live capture of `/tournaments/4` at 375×812, the Team column text ("Riverbend FC") wraps across 5 lines, row heights become uneven, and the trailing Edit/Del actions column is squeezed to the point the Delete link is clipped at the screen edge with no way to scroll to it. This is exactly the kind of "the summary claims it, the rendered page doesn't do it" gap this audit exists to catch — 75-05-SUMMARY.md's Task 2 claims D-16 was preserved, and structurally (`overflow-x-auto` present) it looks preserved, but the missing `min-width` means the scroll never actually triggers at real mobile widths.
- Mobile card `p-3` / `space-y-2` sizing (roster/match/tournament stacks) is consistent and matches Compact A density (~96–104px), confirmed by screenshot.

### Pillar 6: Experience Design (2/4)

- Loading/error/empty coverage is thorough and consistent: every list page (`RosterPage`, `MatchesPage`, `TournamentPage`, `TournamentDetailPage`) wraps all three states in `PageShell` so the page background/title never flashes unstyled — confirmed by reading all four page components.
- `confirm()` guards are present on every Delete path introduced or touched by this phase (`RosterPage.tsx:76`, `MatchesPage.tsx:25`, `TournamentPage.tsx:31`) — matches CLAUDE.md's API convention.
- Sortable headers are keyboard-operable (`<button>` inside `<th>`, `aria-sort` reflects live state) per `SortableHeader.tsx` — verified against `MatchTable`, `TournamentTable`; date-desc/nulls-last defaults and `sortDescFirst: true` are present in both (`MatchTable.tsx:66-75`, `TournamentTable.tsx:54-66`).
- `useCanWrite()` gating is correctly threaded through every new/touched component **except one**: `PlayerRowActions`, `MatchRowActions`, `TournamentRowActions`, and `<MatchTable hideActions>` on tournament detail are all correctly conditioned.
- **Blocker-level defect, screenshot-verified:** `LeagueStandingsTable.tsx` never imports or checks `useCanWrite` anywhere in the file (confirmed by grep — zero matches). A live screenshot of `/tournaments/4` while logged in as `viewer`/`viewer` (nav bar shows the "Read-only" badge) still renders `Edit` and `Del` links on every non-our-team row and an active `+ Add team` button below the table. This is an explicit violation of this exact contract's own No-Regress Convention list ("a viewer ... must not gain any write control (Edit/Delete/Add team/inline standings edit) through the restyle"). This is a pre-existing gap (not introduced by 75-05, whose stated scope was "classes only, state machine untouched") and is already filed as a todo, but it remains live in the app today in a file this phase directly restyled across three separate tasks — worth closing now rather than carrying forward.

---

## Registry Safety

`components.json` exists (shadcn initialized), but this phase deliberately has no `UI-SPEC.md` (sketch-first gate instead of the standard spec workflow), so there is no Registry Safety table to parse for third-party registries. Registry audit skipped — nothing to check against.

---

## Files Audited

- `.planning/phases/75-table-design-rollout/sketch/APPROVED-SKETCH.md`, `tables-desktop.html`, `tables-mobile.html`
- `.planning/phases/75-table-design-rollout/75-CONTEXT.md`, `75-05-SUMMARY.md`
- `frontend/src/components/ui/brand-table.tsx`
- `frontend/src/components/layout/PageShell.tsx`
- `frontend/src/components/SortableHeader.tsx`
- `frontend/src/features/roster/RosterPage.tsx`, `PlayerTable.tsx`, `PlayerRowActions.tsx`
- `frontend/src/features/match/MatchTable.tsx`, `MatchRowActions.tsx`, `MatchesPage.tsx`
- `frontend/src/features/tournament/TournamentTable.tsx`, `TournamentRowActions.tsx`, `TournamentPage.tsx`
- `frontend/src/features/tournament/TournamentDetailPage.tsx`, `LeagueStandingsTable.tsx`
- `frontend/src/features/stats/StatsPage.tsx`, `frontend/src/features/cards/CardsPage.tsx`, `frontend/src/features/import/ImportPage.tsx`
- `frontend/src/components/ui/button.tsx` (size/variant tokens referenced by all row-action components)
- Live app: authenticated screenshots of `/matches`, `/tournaments`, `/tournaments/4`, `/roster` at 1440×900 and 375×812 (MANAGER role), plus `/tournaments/4` at 1440×900 as VIEWER role, against the real local Postgres dataset (screenshots viewed only, not retained — deleted from the session scratchpad after review since the seeded data includes real minors' names/photos, per this project's PII handling norm).
