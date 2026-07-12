# Phase 63: League Standings-First Reorder - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-08
**Phase:** 63-league-standings-first-reorder
**Areas discussed:** Empty/new-league behavior, Test coverage, Visual treatment, Stale hint text

---

## Empty/new-league behavior

| Option | Description | Selected |
|--------|-------------|----------|
| Always lead with standings | Standings first for LEAGUE even when empty (graceful "No standings data yet." on top); no data-dependent branch | ✓ |
| Only lead when data exists | Keep Matches on top until standings has rows, then promote | |

**User's choice:** Always lead with standings
**Notes:** `LeagueStandingsTable` already renders its own empty state, so leading with an empty league is graceful. Order gated only on format, not on data.

---

## Test coverage

| Option | Description | Selected |
|--------|-------------|----------|
| Add RTL order test (both formats) | New TournamentDetailPage.test.tsx asserting DOM section order: league = standings-before-matches, cup = matches-before-bracket | ✓ |
| Skip — rely on UAT + build gate | No new test; manual UAT + lint/build only | |

**User's choice:** Add RTL order test (both formats)
**Notes:** No TournamentDetailPage test exists today (only TournamentTable.test.tsx). Regression lock against future accidental reorder.

---

## Visual treatment

| Option | Description | Selected |
|--------|-------------|----------|
| Pure reorder, no restyle | Headings + spacing unchanged, only order swaps | ✓ (with UAT caveat) |
| Emphasize standings as hero | Larger heading / distinct treatment for the leading standings | |

**User's choice:** Lean pure reorder, no restyle — but validate during UAT that it looks good enough
**Notes:** Ship pure-reorder first. If the reordered layout reads awkward during UAT, a light visual tweak may be revisited then.

---

## Stale hint text (Matches empty-state)

| Option | Description | Selected |
|--------|-------------|----------|
| Leave untouched | "Create matches from the Matches tab." stays (still valid — /matches kept) | |
| Simplify to drop the tab pointer | Reword to "No matches in this tournament yet." | ✓ |
| Reword (user specifies) | Custom text | |

**User's choice:** Simplify to drop the tab pointer
**Notes:** Copy cleanup — remove the "Matches tab" cross-reference for a cleaner standalone message.

---

## Claude's Discretion

- Exact JSX arrangement of the relocated standings block.
- New RTL test's QueryClient/render harness and how it stubs `LeagueStandingsTable` / `CupBracketSection` / the matches query — follow `TournamentTable.test.tsx` / `MatchTable.test.tsx` patterns.

## Deferred Ideas

- Global `/matches` view rework (remove/scope + relocate "Add match") — declined for v3.5; tracked in REQUIREMENTS.md Future Requirements.
- RUN-04 (always-warm cost measurement) and DOC-09 (runbook collapse) — separate v3.5 phases (65, 64).
