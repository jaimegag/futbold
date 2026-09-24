# Phase 102: Stats Podium - Context

**Gathered:** 2026-09-22
**Status:** Ready for planning

<domain>
## Phase Boundary

Change the two Top Performers cards on `/stats` (`TopPerformersTable.tsx`) from "single leader
value + tied leaders" to a ranked leaderboard of up to three distinct-value ranks each
(STAT-18, STAT-19). Frontend-only: `aggregateStats` already carries every player's goals and
assists, so no backend, API or migration change.

Locked by ROADMAP/REQUIREMENTS, not re-discussed: ranks by distinct value (8, 5, 5, 3 → 8 / 5 / 3);
players on 0 never ranked; only ranks that exist are shown (no placeholders); a rank with more than
3 tied players shows 3 names plus "+N more"; no horizontal overflow at 360px, verified in a real
browser. Ranks beyond 3rd are out of scope.

</domain>

<decisions>
## Implementation Decisions

### Rank hierarchy
- **D-01:** All three ranks have equal visual weight — one row per rank (rank marker, value, names).
  The 44px dominant numeral from sketch 007 is retired for this card.
- **D-02:** Every player row, on every rank, keeps its initials avatar (same markup as today's tie
  rows, colour from `avatarColorClass(playerId)`).
- **D-03:** Tied players within a rank stack as separate name rows under that rank (existing
  pattern, never comma-joined); the rank marker and value sit on the first name row only.

### Rank marker and value
- **D-04:** Rank marker is the ordinal text `1st` / `2nd` / `3rd` in muted-foreground, in a
  fixed-width column so values and names align down the card. No medal colours, no numbered badge,
  no maroon block (the rejected podium from sketch 008 stays rejected).
- **D-05:** The unit word ("goals"/"assists") is dropped from rows; the card title carries it.
- **D-06:** The value is a bold tabular numeral, slightly larger than the name text (on the order of
  `text-lg font-bold tabular-nums`), in its own fixed-width column.

### Card titles
- **D-07:** Card titles are fixed plural — "Top Scorers" and "Top Assisters". The singular/plural
  flip is removed; the existing "renders singular labels" test changes accordingly.
- **D-08:** Section heading "Top Performers" and `SECTION_HEADING_CLASS` are unchanged. The empty
  state (`TOP_PERFORMERS_EMPTY_COPY`, return `null` on empty data, hiding a card whose stat is all
  zeros) is unchanged.

### "+N more" overflow
- **D-09:** Within a rank, players are sorted alphabetically by name; the first 3 are shown.
- **D-10:** "+N more" is an interactive control that expands the rank in place to show every tied
  player, and then toggles to "Show less" to collapse it again.
- **D-11:** Expansion is per rank — each overflowing rank has its own control and state.
- **D-12:** Expansion state resets to collapsed whenever the underlying data changes (tournament or
  season filter change). Not persisted anywhere.
- **D-13:** The control must be a real button (keyboard-reachable); it must not carry `truncate`
  itself (standing CLAUDE.md rule on buttons).

### Claude's Discretion
- Exact spacing, font sizes and column widths within the D-04/D-06 constraints.
- How to reset expansion on data change (component `key`, derived state, effect) — whichever is
  simplest and testable.
- Exact "+N more" / "Show less" styling (muted link-style text is the expected default).
- Whether the ranking logic is extracted into a pure helper for unit testing.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements
- `.planning/REQUIREMENTS.md` — STAT-18, STAT-19
- `.planning/ROADMAP.md` §"Phase 102: Stats Podium" — the five success criteria

### Design
- `.claude/skills/sketch-findings-futbold/references/stats-top-performers.md` — card form, tie
  rows, what to avoid (maroon podium, `truncate` on the flex row); D-01 deliberately overrides its
  "value as the dominant figure" decision
- `.claude/skills/sketch-findings-futbold/references/implementation-constraints.md` — truncation
  and avatar-colour constraints
- `CLAUDE.md` §"UI Components" — `truncate` inert on `<button>` and flex containers; real-browser
  verification of truncation/overflow; assert the negative in tests

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/src/features/stats/TopPerformersTable.tsx` — the only file whose rendering changes;
  already has card chrome, `SECTION_HEADING_CLASS`, `BRAND_ACCENT_TEXT_CLASS` title, avatar + inner
  truncating `<span>` name row.
- `frontend/src/features/roster/PlayerAvatar.tsx` — `avatarColorClass`, `initials` (shared source
  for avatar colour outside a table).
- `frontend/src/features/stats/TopPerformersTable.test.tsx` — 9 existing tests (tie stacking,
  zero-hiding, empty state, truncating-element shape D-12, avatar colour WR-01) to extend/adjust.

### Established Patterns
- Truncating element is an inner `<span className="truncate block min-w-0">`, never the flex row or
  a button; tests assert the negative (`tagName` not `BUTTON`, not the flex row).
- Card row is `grid-cols-[repeat(auto-fit,minmax(240px,1fr))]` — stacks natively at phone width.

### Integration Points
- `frontend/src/features/stats/StatsPage.tsx:177` — `<TopPerformersTable data={aggregateStats} />`,
  rendered after `AggregateStatsTable` and before `PositionBreakdownTable`; `aggregateStats` changes
  when the tournament/season filter changes (drives D-12).

</code_context>

<specifics>
## Specific Ideas

Target shape per card (from discussion preview):

```
TOP SCORERS
1st  8  (AB) Alex Brown
2nd  5  (CD) Chris Doe
        (EF) Eli Fox
3rd  3  (GH) Gus Hall
```

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `2026-09-21-tradingcard-guard-reset-effect-order-wr-02.md` — belongs to Phase 103 (`resolves_phase: 103`)
- `2026-09-22-playerform-dialog-remains-mounted-after-close.md` — belongs to Phase 104
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`,
  `2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md` — tooling monitors, out of milestone scope

</deferred>

---

*Phase: 102-stats-podium*
*Context gathered: 2026-09-22*
