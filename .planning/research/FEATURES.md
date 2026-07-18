# Feature Research

**Domain:** Amateur/youth soccer team-management app — redesign of existing roster, position, and match-view screens (v4.0)
**Researched:** 2026-07-18
**Confidence:** MEDIUM-HIGH (concrete position lists and layout conventions HIGH; UI-pattern recommendations MEDIUM — synthesized from web research + direct inspection of this codebase's existing components, which are themselves already good examples of the pattern)

This is not greenfield ecosystem research — Futbold already has a working roster, position-minutes pipeline, and match view. This document evaluates how the **specific v4.0 redesigns** should behave, against what comparable tools (TeamSnap, SubTime-adjacent scouting/coaching tools, FotMob/ESPN-style match centers, Football Manager-style role charts) and youth-soccer governing conventions (US Youth Soccer, US Club Soccer) actually do.

---

## 1. Position: Preferred vs Actual

### What exists today (do not re-propose)
- **Preferred** = manual, coach-declared, stored in `player_positions` (multi-select, no ranking/primary-secondary distinction currently).
- **Actual** = derived from `player_match_position_minutes` (minutes actually played at each position code, per match) — already aggregated and rendered in two places:
  - `PositionBars.tsx` (player detail view): horizontal bars, sorted by minutes desc, red-scale opacity gradient (`rgba(239,68,68,opacity)`, 0.10–0.90) scaled to that player's own max.
  - `PositionBreakdownTable.tsx` (stats page): one row per player, one column per position, same red gradient, scaled per-player-row.
- These are **not currently shown together/contrasted** for a single player — that's the actual v4.0 gap.

### Ecosystem findings
Two broad UI families exist across scouting/team-management tools for "declared role vs observed role":

1. **Geographic/heatmap-style** (TeamStats, Wyscout, Sportmonks, broadcast-style heatmaps) — a pitch outline with a color-density overlay showing *where* a player stood, sampled from continuous GPS/tracking-camera position data at regular time intervals.
2. **Categorical/tabular** (Football Manager's positional-familiarity stars, most amateur team-management apps, this app's own `PositionBars`) — a fixed vocabulary of named positions (GK/CB/LB/… ) with a scalar per position: star rating, %, or bar length. No continuous (x,y) coordinate is involved.

**Critical fit finding (HIGH confidence, from direct codebase inspection):** Futbold's only actual-position signal is `player_match_position_minutes` — minutes played while *labeled* with a discrete position code during a SubTime-tracked substitution window. There is no (x,y) tracking data, so a true heatmap is **not buildable from this data** without fabricating false precision. The categorical family (which the app already uses) is the correct fit, not a gap to close.

### Recommendation — what reads best at a glance for an amateur coach
- **Primary/secondary position chips + %-bar breakdown, side by side, not a heatmap.** Concretely: show the coach-declared "preferred" position(s) as badges (already exists — `PositionBadge.tsx`), and directly below/beside them the existing `PositionBars`-style %-breakdown of actual minutes, with the position(s) that overlap the preferred badges visually tied together (e.g., a subtle border/checkmark on the actual-bar row whose position matches a preferred badge). This reuses two already-shipped, already-good components instead of introducing a new visualization type.
- **Do not build a pitch/dot diagram.** It implies location precision the data doesn't have, and for a roster of ~15–20 amateur players it adds real design/complexity cost for no comprehension gain over a sorted bar list — a coach scans percentages faster than dots.
- **A single derived label ("Primary: CB", computed as the position with the plurality of minutes) is a nice small addition** for the roster grid/table where space is tight — cheap to compute from data already aggregated for `PositionBars`.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Show preferred position badges (existing) alongside actual %-breakdown bars (existing) on one player's view | Coach wants "declared vs reality" in one glance, not two page sections | LOW | Pure composition of two existing components; no new backend needed |
| Visually flag agreement/mismatch between preferred badge and top actual-minutes position | Answers "is this player playing where I think they play?" — the actual product question behind this feature | LOW–MEDIUM | Client-side derivation; compare preferred position set to `positionBreakdown` top entry |
| Derived "Actual primary position" chip (top position by minutes) on roster table/grid | Compact single-glance summary where a full bar chart doesn't fit (table row, card front) | LOW | `sort by minutes desc; take [0]`, reuse existing aggregation query |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Per-position minute trend across a season (is a player drifting from CB to CDM over time) | Speaks to the app's unique advantage: it already has match-by-match position-minutes no competitor amateur tool tracks this granularly from CSV import alone | MEDIUM | Needs a time-series read (group by match date), a genuinely new query, not just new UI — flag for phase research if pursued |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|------------------|-------------|
| Pitch heatmap / dot-density visualization | "Looks like what pro apps (Wyscout, FotMob) show" | No (x,y) tracking data exists in this app's schema; a heatmap would have to be faked from discrete position-minutes, misleading users into thinking it's spatial data | Keep the %-by-position bar list; it's the honest representation of the data that exists |
| Numeric position-fit "star rating" (FM-style 1–5 stars per position) | Familiar from Football Manager | Requires a subjective suitability model (attributes → role fit) this app has no data to compute; would just be a re-skin of the %-minutes bar with false precision | The %-minutes bar already conveys relative fit without inventing a rating algorithm |

---

## 2. 7v7 → 9v9 Transition

### Standard position sets (concrete, MEDIUM-HIGH confidence — multiple coaching-guide sources agree; US youth small-sided-game conventions are well established but not codified in a single authoritative spec, hence not HIGH)

**7v7 (US Youth Soccer: typically U9–U10), most common formation 2-3-1:**

| Slot | Position code |
|------|----------------|
| Goalkeeper | GK |
| 2 Backs | LB, RB (or 2×CB if flat back two) |
| 3 Midfielders | LM, CM, RM |
| 1 Forward | ST |

Total 7 on-field roles (incl. GK). Alternative common shapes: 3-2-1 (LB/CB/RB, LM/RM, ST), 2-2-2 (LB/RB, LM/RM/CM-ish, 2×ST), 1-4-1 diamond (1 back, 4 mid incl. CDM/CAM, 1 ST) — all still expressible with the existing 10-code vocabulary.

**9v9 (US Youth Soccer: typically U11–U12), most common formations 3-3-2 and 2-3-2 ("Christmas tree"), with 3-1-3-1 as the more tactically advanced option:**

| Formation | Slots |
|-----------|-------|
| 3-3-2 | GK, LB, CB, RB, LM, CM, RM, ST, ST |
| 2-3-2 | GK, LB, RB, LM, CM, RM, ST, ST (+1 withdrawn forward, often labeled CAM) |
| 3-1-3-1 | GK, LB, CB, RB, CDM, LM, CAM, RM, ST |
| 3-2-3 (most attacking) | GK, LB, CB, RB, CM×2 (or CDM/CM), LM, RM, ST |

Total 9 on-field roles (incl. GK).

**Sources:** [SoccerCoachLab — 9v9 formations](https://www.soccercoachlab.com/blog/9v9-soccer-formations), [Rondocoach — 9v9](https://rondocoach.com/9v9-soccer-formation/), [Soccerblade — 9v9 U12](https://soccerblade.com/9-v-9-soccer-formations-under-12s/), [Rondocoach — 7v7](https://rondocoach.com/7v7-soccer-formation/), [Soccer.com — 7v7 guide](https://www.soccer.com/guide/guide-to-7-v-7-soccer-formations), [Brant Wojack — 7v7](https://www.brantwojack.com/Lineups/7-v-7-Soccer-Football-Formations) / [9v9](https://www.brantwojack.com/Lineups/9-v-9-Soccer-Football-Formations).

### Key finding — the position **vocabulary already covers 9v9** (HIGH confidence, verified against `Position.java`)
Futbold's existing `Position` enum is `GK, CB, LB, RB, CDM, CM, CAM, LM, RM, ST` — 10 codes. Every slot in every 7v7 and 9v9 formation surveyed above maps onto this existing vocabulary (multiple players can share `ST`, e.g. two strikers in a 3-3-2). **No new position codes are required to "support 9v9."** The v4.0 goal-statement language ("expand the position set") is likely describing a perceived gap that direct inspection shows doesn't exist at the vocabulary level.

Also relevant history: `V7__rename_lw_rw_positions.sql` collapsed `LW`/`RW` into `LM`/`RM` — a prior decision to keep the vocabulary generic rather than formation-specific. Re-introducing `LW`/`RW` for a wider 9v9 attacking look is possible but should be a deliberate reversal, not an accidental regression.

### What actually needs to change
There is **no `format`/game-size column anywhere** in the schema (`matches`, `tournaments` have no 7v7/9v9 tag; `match_squads` has no squad-size field). The real data-model gap is not the position vocabulary — it's that:
1. Nothing distinguishes a 7v7-era match from a 9v9-era match, so a future formation-aware view (e.g., a lineup diagram that enforces exactly 7 or 9 on-pitch slots) has no field to key off.
2. `player_match_position_minutes` and `player_positions` rows already coexist across formats with zero schema change needed (both are just `(entity, position_code, minutes)` — format-agnostic by construction), so **historical 7v7 data is safe by default**; the risk is only in *new* features that assume a fixed slot count.

**How other apps handle the transition (MEDIUM confidence, e.g. TeamSnap/GameChanger-style tools, general youth-club practice):** they typically tag the *team/tournament/season* with a game format (a roster "plays 7v7 this season, 9v9 next season") rather than tagging each position value — the position vocabulary stays constant and only the **squad-size context** changes. This matches what direct codebase inspection above concluded.

Both `player_positions.position` and `player_match_position_minutes.position` are unconstrained `VARCHAR(10)` with no `CHECK` constraint (verified against `V1__create_schema.sql`) — the Java `Position` enum is the *only* restriction, entirely app-level. Adding a position code (if a genuine gap is ever found) is a one-line enum change, not a migration.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Continue using existing 10-code Position vocabulary for 9v9 rosters, unchanged | Coaches already know these labels; a second parallel vocabulary would double the badge/legend surface for no gain | LOW | No enum/migration change required — confirmed against `Position.java` and `V1__create_schema.sql` (position columns are unconstrained `VARCHAR(10)`, no CHECK constraint) |
| A format/game-size indicator at the tournament or season level (not per-position) | Needed for any future formation-aware rendering, and to explain historical data honestly ("this team played 7v7 through spring, 9v9 from fall") | MEDIUM | New nullable column + migration (`format` or `game_size` on `tournaments`, mirroring the existing `TournamentFormat` LEAGUE/CUP enum pattern); backfill existing rows as 7v7 (or leave null = "unspecified") |
| Historical position-minutes data renders correctly regardless of format | A coach must trust old stats aren't silently reinterpreted when the team moves to 9v9 | LOW | Already true by construction (position/minutes rows carry no format assumption) — a regression test locking this in is cheap insurance |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Format-aware lineup/formation diagram (correct slot count for 7v7 vs 9v9) | Visually communicates the shape of the team, not just a list — bigger differentiator than the position-vocabulary question | HIGH | Requires the format tag above *plus* new formation-shape UI (pitch layout component); likely out of scope for v4.0's stated goals (position labels + roster/match redesign), flag as a candidate follow-up milestone rather than squeezing into this one |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|------------------|-------------|
| A second, 9v9-specific Position enum/table | "9v9 is a different game, deserves its own positions" | Creates a parallel vocabulary that has to be reconciled every time a player's history spans both formats (mixed 7v7/9v9 seasons within one player's career, which is the *normal* case for an U10→U12 team) — directly the pitfall this milestone must avoid | One format-agnostic vocabulary (already exists); tag context (tournament/season), not the position code |

---

## 3. Roster Views — Table vs Card-Grid vs Hybrid

### What a coach actually scans a roster for
Based on the app's own existing data model plus how comparable tools (TeamSnap rostering, general youth-team admin practice) structure roster screens, a coach scanning a roster is answering a small, repeated set of questions: *Who's active? What's their number? What position(s)? Do they have a photo I can match to a face on the sideline?* Roster screens are consulted far more often for **quick lookup/scan** than for deep analysis (that's what the stats/cards pages are for).

**TeamSnap** (the closest analog product) keeps roster fields deliberately minimal by default — name, jersey number, position(s), photo — with everything else (contact info, custom fields) available but not front-and-center. [Source](https://www.teamsnap.com/teams/features/rosters).

### Table vs card-grid vs hybrid — recommendation
- **Table stays the right primary layout for a management/admin roster view** (this app's existing `/players` list): it's the fastest for scanning many rows, sorting by number/position/status, and it's what the canonical CRUD pattern (`DataTable + Dialog`) in this codebase already delivers well for other entities.
- **Card-grid is the right layout when photo recognition matters more than tabular scanning** — this app already has exactly that pattern for `/cards` (trading cards). The redesign should **not merge these into one hybrid view**; it should keep the table as the roster's structural/admin view and let the existing `/cards` grid remain the visual/recognition view. A single hybrid view trying to do both compromises the table's density and the grid's visual identity.
- If a hybrid is wanted specifically *within* the roster redesign, the safest hybrid pattern (seen across many admin UIs) is a table with a **small circular avatar as the leftmost cell** (not a full card) — recognition without sacrificing row density. That's a lower-risk "hybrid" than a literal table/card toggle.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Name, jersey number, active/inactive status | Baseline identity + roster-management fields; already exist | LOW | Already shipped |
| Position badges (preferred), small avatar/photo thumbnail | Fast visual scan/lookup — "which one is #7" | LOW | Already shipped (`PALETTE[index % PALETTE.length]` avatar convention already documented in CLAUDE.md) |
| Sort/filter by position, active status | Coach preparing a lineup filters "who plays CB" | LOW–MEDIUM | TanStack Table already in use elsewhere in the app; extending column filters is standard |
| Derived "actual primary position" column (see §1) | Ties the position-rework goal into the roster view directly, not just the player detail page | LOW | Reuses the same aggregation as §1's roster-table chip |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Preferred-vs-actual mismatch indicator directly in the roster table (not just player detail) | Coach preparing a squad sees at a glance who's drifted from their declared position without opening every player | LOW–MEDIUM | Same derivation as §1, surfaced as a column/badge instead of a page section |
| Quick-glance games-played / minutes total in the roster table | Answers "who hasn't played much lately" without leaving the roster | LOW | Data already exists via existing stats aggregation queries |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|------------------|-------------|
| Full merge of `/players` (admin table) and `/cards` (visual grid) into one toggle-able view | "Why maintain two views of the same players" | The two views serve different jobs (admin CRUD/scan vs. visual/shareable identity) and forcing one component to do both compromises density on one side or visual polish on the other; this app's own history shows `/cards` was deliberately split out as its own page (v2.3) for exactly this reason | Keep both; cross-link them (roster row → "View card") rather than merging |

---

## 4. Match-View Header ("Scoreboard") Patterns

### Convention across mainstream sports/match-center apps (MEDIUM confidence — pattern is extremely consistent across FotMob, ESPN, Flashscore, Sofascore, BBC Sport; verified against general knowledge of these products' current layouts, not a single cited spec since this is a well-established, largely undocumented UI convention)

The near-universal "match header" layout in football (soccer) apps is:

```
        [Competition / round name]        <- small, muted, top
[Crest]      Team A          3            <- side-by-side identity,
             Team B          1               centered score between
        [Status: FT / 62' / Postponed]    <- directly under or beside score
        [Date · Venue]                    <- small, muted, bottom or beside status
```

**What belongs at the top (the "must be visible without scrolling" zone):**
- Both team identities (name + crest/logo if available), placed symmetrically left/right of the score — this is the single most consistent convention across every major sports app.
- The score itself, centered, visually the largest element in the header.
- Match status *as it relates to the score* (FT, live minute, or — for this app's actual need — nothing extra if the match is simply completed; postponed/live states matter far more in pro apps with live matches than in an amateur single-page after-the-fact match record).

**What gets relegated (secondary zone, smaller type, often below or beside, not fighting the score for attention):**
- Competition/tournament name, round, date, venue — contextual metadata, useful but not what the eye needs first.
- **Status field, in this app's specific case** — the PROJECT.md context confirms this app's `status` field is "rarely used" (teams delete rather than cancel matches) — this is exactly the kind of low-signal field that belongs relegated to metadata, not the visual masthead, matching the milestone's own stated intent ("relocate the rarely-used status out of the top area... keep the data/feature").

### Recommendation for this app specifically
- Center the score, put team names (this app's single fixed team + configurable opponent name from CSV import) side-by-side flanking it — mirrors `VITE_TEAM_NAME`/team-logo conventions already in use elsewhere (nav bar, cards).
- Move `status`, `home_away`, and match date down into a metadata strip below or beside the header block — visible, just not competing with the score.
- Preserve the "single-page, all info included" quality explicitly called out in the milestone: this is a redesign of the *header block only*, not a move to tabs/multiple pages. The squad, stats, events, and position-minutes sections stay below, unchanged in scope.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Centered score, team names/crests flanking it | Matches near-universal sports-app convention; anything else reads as "unfinished" to a coach who's used FotMob/ESPN | LOW | Pure layout/CSS change; no new data — `home_away`, `goals_for`, `goals_against`, opponent name, team env vars all already exist |
| Existing penalty-shootout notation (`2 (4) : 2 (3)`) preserved in the new header | Already shipped (v3.0/v3.2/v3.3), must not regress | LOW | Reuse existing `formatMatchScore` helper — do not reimplement |
| Status, date, venue moved to a secondary metadata row, not removed | Milestone explicitly requires status stays as data, just relocated | LOW | Layout-only change |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| A small W/D/L or result-color accent (e.g., green/red edge) on the header | Fast visual "did we win" signal without reading the score, useful when scanning match history quickly | LOW | Purely derived from existing `goals_for`/`goals_against` (and penalty winner logic, already computed elsewhere) |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|------------------|-------------|
| Live/in-progress match state styling (pulsing "LIVE", minute ticker) | "That's what real match-center apps have" | This app records matches after the fact from CSV import/manual entry — there is no live data feed; building live-state UI for a state that structurally never occurs is wasted complexity | Keep the header static/post-match only; if a "live scoring" feature is ever wanted it's a distinct, much larger milestone (new data-entry workflow), not a header-styling add-on |
| Tabbed match-view (Summary / Stats / Lineup as separate tabs) | Common in pro match-center apps with far more sections | Milestone explicitly preserves the single-page "all info included" quality — this app's existing single-scroll match page is a deliberate, already-validated UX decision | Keep single-page; only redesign the header block |

---

## 5. README Screenshots

### Conventions for a compelling product README (MEDIUM confidence, general GitHub README best-practice sources)
- **Show the product in the first screenful** — a screenshot (or short GIF) near the top, not buried after paragraphs of setup instructions, is what makes a README land. [Source](https://dev.to/belal_zahran/the-github-readme-template-that-gets-stars-used-by-top-repos-4hi7).
- **Crop tightly to the relevant UI**, not full-browser-chrome screenshots — every extra pixel of browser/OS UI dilutes the signal. [Source](https://docs.github.com/en/contributing/writing-for-github-docs/creating-screenshots).
- **Keep images small and current** — screenshots of stable, shipped features only; update them in the same change as any visual redesign so docs never show a stale UI (directly relevant here: this milestone's README refresh is explicitly *sequenced after* the roster/match redesigns for this exact reason).
- **Where to store them:** for a handful of screenshots (this app's scale), root-level `docs/images/` (already the established convention in this repo per the v3.6 architecture-diagram work) is appropriate — no need for external image hosting.

### Anonymized demo card convention
No single authoritative "anonymization for README screenshots" spec exists in the sources found (general privacy-masking practice, not soccer/sports-specific) — this is genuinely a product-specific judgment call, flagged LOW confidence on any single "best" approach. Reasonable, low-effort options for this app specifically:
- Use a placeholder/generic name ("Jordan Smith" or similar clearly-fake name) and a generic/no photo (the app already has an empty-state avatar path via `PALETTE[index % PALETTE.length]`, so a palette-colored avatar with initials is a natural "no real photo" anonymized look).
- Use realistic-but-fake stats rather than zeros — a screenshot with all-zero stats looks broken/unfinished, not like a real card. Since the card component already renders from real aggregation queries, the simplest approach is to screenshot an actual seeded/demo player with a fictional name substituted, rather than trying to fabricate a stats object by hand.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| At least one hero screenshot near the top of the README (post-redesign roster or match view) | Baseline README expectation — "show, don't just tell" | LOW | Pure documentation task, no code |
| One anonymized player-card screenshot in the current (post-redesign) visual design | Milestone explicitly calls this out; must reflect the *newest* design, not a stale one — hence sequenced last | LOW | Depends on roster/position redesign landing first (sequencing dependency, not a technical one) |
| Screenshots stored under `docs/images/`, referenced with relative paths | Matches this repo's own established convention (architecture diagrams) | LOW | Consistency with existing repo pattern |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|------------------|-------------|
| Animated GIF walkthroughs of every flow | "More screenshots/GIFs = more impressive README" | Large file sizes, maintenance burden (must re-record on every UI change), and this is a small single-team tool, not a product marketing site | A small number of well-cropped static screenshots (roster, match view, player card) is proportionate to the project's scale |

---

## Feature Dependencies

```
[Position rework: preferred-vs-actual display]
    └──requires──> [existing player_match_position_minutes data] (already satisfied)
    └──requires──> [existing PositionBars / PositionBreakdownTable components] (already satisfied, reuse not rebuild)

[Roster redesign: derived "actual primary position" column]
    └──requires──> [Position rework's mismatch-derivation logic] (share the same client-side computation)

[9v9 position-set support]
    └──requires──> [confirming existing Position enum already covers 9v9 slots] (verified true — no schema change needed for vocabulary)
    └──optionally-enables──> [format/game-size tag on tournaments] (only needed if a formation-slot-aware diagram is pursued — treat as a separate, later feature, not a v4.0 blocker)

[Match-view header redesign]
    └──requires──> [existing formatMatchScore helper, goals_for/goals_against, home_away] (already satisfied, reuse not rebuild)
    └──enhances──> [nothing new architecturally — pure layout/CSS + relocation of the status field]

[README screenshot refresh]
    └──requires──> [Roster redesign SHIPPED] (screenshot must reflect final UI)
    └──requires──> [Match-view redesign SHIPPED] (same reason)
    └──requires──> [Position rework SHIPPED] (card/roster screenshots should show final position labels)

[DB-migration integration test] ──independent-of──> [all of the above] (carried-forward ops item, no product-surface dependency)
```

### Dependency Notes

- **Roster's derived-position column requires the position rework's comparison logic:** both features need "given a player's preferred set and their `positionBreakdown`, compute agreement/primary" — build this once (likely a small pure function/hook) and use it in both the player detail view and the roster table, rather than duplicating the logic.
- **9v9 support optionally enables a format tag, but doesn't require one:** the position *vocabulary* already works for 9v9 today (verified against `Position.java`); only a future formation-diagram feature would need the format tag. Don't let "expand the position set" language in PROJECT.md drive unnecessary schema work — the roadmap should confirm this finding and scope 9v9 support to squad-size/roster-count concerns, not new position codes.
- **README screenshot refresh is strictly sequenced after the other three product redesigns:** this is an ordering dependency, not a technical one — it's the reason PROJECT.md already lists it last in the target-feature list.

---

## MVP Definition

### Launch With (v4.0)

- [ ] Preferred-vs-actual position display combining existing `PositionBadge` + `PositionBars` on the player detail view, with a mismatch/agreement indicator — the core ask, low complexity, all data already exists.
- [ ] Derived "actual primary position" surfaced in the roster table/grid — cheap reuse of the same derivation.
- [ ] Confirm (not rebuild) that the existing Position vocabulary supports 9v9 formations; if any single gap position is found missing during roadmap/requirements refinement, add it as a plain enum value (no migration risk — `VARCHAR(10)`, no CHECK constraint).
- [ ] Match-view header redesign: centered score, side-by-side team identity, status/date/venue relocated to a secondary metadata row — layout-only change preserving the single-page structure.
- [ ] README screenshot refresh (sequenced last, after the above ship) including one anonymized player-card screenshot in the current design.
- [ ] DB-migration integration test against an ephemeral Postgres (carried-forward ops item, independent track).

### Add After Validation (v4.x)

- [ ] Season-long position-drift trend view (time-series of position-minutes) — genuinely new query work, not just UI; defer until the simpler preferred-vs-actual display is validated with the coach.
- [ ] Format/game-size tag on tournaments — only becomes necessary if a formation-aware lineup diagram is later pursued.

### Future Consideration (v5+)

- [ ] Formation-slot-aware lineup/pitch diagram (correct 7 vs 9 on-field slots, visual team shape) — a real differentiator but meaningfully larger scope (new UI component category) than this milestone's stated goals.
- [ ] Live-match scoring/status UI — not applicable while match data is entered after the fact via CSV import/manual entry.

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Preferred-vs-actual position display (player detail) | HIGH | LOW | P1 |
| Derived primary-position column (roster) | MEDIUM | LOW | P1 |
| Match-view header redesign (centered score, relocated status) | HIGH | LOW | P1 |
| 9v9 vocabulary confirmation / gap-fill | MEDIUM | LOW | P1 |
| README screenshot refresh | MEDIUM | LOW | P1 (sequenced last) |
| DB-migration integration test | LOW (ops, not user-facing) | MEDIUM | P1 (carried-forward debt) |
| Season position-drift trend | MEDIUM | MEDIUM | P2 |
| Format/game-size tournament tag | LOW (no consumer yet) | LOW–MEDIUM | P3 |
| Formation-slot pitch diagram | HIGH (if pursued) | HIGH | P3 |

## Competitor Feature Analysis

| Feature | TeamSnap (roster mgmt) | FotMob/ESPN (match center) | Football Manager (position fit) | Our Approach |
|---------|--------------------------|-----------------------------|-------------------------------------|--------------|
| Roster layout | Table-first, minimal columns (name/number/position/photo) | N/A | N/A | Keep table for `/players`, keep grid for `/cards` — don't merge |
| Position fit display | Not typically shown (no on-pitch tracking) | N/A | Star rating (1–5) from computed role-fit model | %-minutes bars (no synthetic fit score — we have real minutes data, no need to fake a rating) |
| Match header | N/A | Centered score, side-by-side crests/names, status/date secondary | N/A | Adopt directly — same convention, adapted to single-opponent-name context |
| Position vocabulary for small-sided games | Free-text/custom fields, no standard enum | N/A | Full 11v11 role taxonomy (CB, DM, CM, AM, ST, WB, etc.) | Existing 10-code enum already generalizes across 7v7/9v9 — no change needed |

## Sources

- [SoccerCoachLab — Best 9v9 Soccer Formations Explained](https://www.soccercoachlab.com/blog/9v9-soccer-formations)
- [Rondocoach — 9v9 Soccer Formation Guide](https://rondocoach.com/9v9-soccer-formation/)
- [Soccerblade — Best 9v9 Formations: U12 Positions & Systems](https://soccerblade.com/9-v-9-soccer-formations-under-12s/)
- [Rondocoach — 7v7 Soccer Formation Guide](https://rondocoach.com/7v7-soccer-formation/)
- [Soccer.com — Guide to 7v7 Soccer Formations](https://www.soccer.com/guide/guide-to-7-v-7-soccer-formations)
- [Brant Wojack — 7v7 Formations](https://www.brantwojack.com/Lineups/7-v-7-Soccer-Football-Formations) / [9v9 Formations](https://www.brantwojack.com/Lineups/9-v-9-Soccer-Football-Formations)
- [TeamStats — Using Heatmaps to Understand Player Movement](https://www.teamstats.net/blog/using-teamstats-heatmaps-to-understand-player-movement)
- [Sportmonks — Player Heat Map glossary](https://www.sportmonks.com/glossary/player-heat-map/)
- [MFL Knowledge Base — What is Positional Familiarity?](https://help.playmfl.com/en/article/what-is-positional-familiarity-1oh33e1/)
- [Passion4FM — Star Ratings Guide](https://www.passion4fm.com/football-manager-guide-star-ratings/)
- [TeamSnap — Roster Management Feature](https://www.teamsnap.com/teams/features/rosters)
- [GitHub Docs — Creating Screenshots](https://docs.github.com/en/contributing/writing-for-github-docs/creating-screenshots)
- [DEV Community — The GitHub README Template That Gets Stars](https://dev.to/belal_zahran/the-github-readme-template-that-gets-stars-used-by-top-repos-4hi7)
- Direct codebase inspection: `backend/src/main/java/com/futbold/player/Position.java`, `backend/src/main/resources/db/migration/V1__create_schema.sql`, `V7__rename_lw_rw_positions.sql`, `backend/src/main/java/com/futbold/stats/PlayerMatchPositionMinute.java`, `frontend/src/features/roster/PositionBadge.tsx`, `frontend/src/features/player-view/PositionBars.tsx`, `frontend/src/features/stats/PositionBreakdownTable.tsx`, `.planning/PROJECT.md`

---
*Feature research for: Futbold v4.0 — Roster, Positions & Match View redesign*
*Researched: 2026-07-18*
