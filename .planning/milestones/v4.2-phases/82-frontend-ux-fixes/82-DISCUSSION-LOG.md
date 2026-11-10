# Phase 82: Frontend UX Fixes - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-08-17
**Phase:** 82-frontend-ux-fixes
**Areas discussed:** UX-09 scope discrepancy, UX-09 technique, UX-10 origin mechanism, UX-10 back-link label, VIEW-06 test scope

---

## UX-09 scope discrepancy

| Option | Description | Selected |
|--------|-------------|----------|
| Fix /matches, prove /tournaments | Fix the match-card metadata line; add a long-name unit test asserting the tournament card's height stays bounded. Closes the requirement with evidence either way. | ✓ |
| Manual browser reproduction first | Seed a long name, view both pages at mobile width, decide scope from observation. Most faithful to the original report; costs a manual round-trip. | |
| Defensively harden all card stacks | Apply consistent overflow handling to all four stacks whether or not broken. Most uniform; widens the diff into components the requirement never named. | |

**User's choice:** Fix /matches, prove /tournaments
**Notes:** Raised because pre-question scouting contradicted the requirement text. All three primary names are already truncated (`MatchTable:186`, `TournamentTable:127`, `PlayerTable:97`), so the only unbounded free text found was `{match.tournamentName}` in the match-card metadata line — which renders only when `!hideTournamentColumn`, i.e. on `/matches` alone. The selected option avoids both failure modes: silently narrowing scope on my analysis, and silently widening it on the requirement's wording. Recorded as D-01, with the underlying finding as D-09.

---

## UX-09 technique

| Option | Description | Selected |
|--------|-------------|----------|
| Truncate the whole line | `truncate` + `min-w-0` on the metadata div. One class change; because `tournamentName` is last, the ellipsis lands on it while date and Home/Away survive. | ✓ |
| Truncate only the tournamentName span | Surgical by definition, but needs an arbitrary max-width on an inline element inside a text line — fiddly across viewport widths. | |
| `line-clamp-2` the metadata line | Allows two lines before clipping, so more of a long name is readable. Cards can still differ by a full line height. | |

**User's choice:** Truncate the whole line
**Notes:** The element ordering (`date · homeAway · tournamentName`) was surfaced before asking — it is what makes the one-class option land the ellipsis in exactly the right place. Consistent with the validated sketch-findings default (`implementation-constraints.md:15`: `nowrap; overflow:hidden; text-overflow:ellipsis`) and with how the primary name lines already work. Recorded as D-02.

---

## UX-10 origin mechanism

| Option | Description | Selected |
|--------|-------------|----------|
| `location.state` + pathname fallback | Entries pass `state={{from: location.pathname}}`; MatchDetailPage reads `state?.from ?? '/matches'`. Idiomatic, no URL pollution, degrades to today's behavior. | ✓ |
| `?from=` query param | Survives refresh/deep-link/sharing. Pollutes every match URL; an unvalidated value is an open-redirect-shaped surface needing a path allowlist. | |
| `navigate(-1)` | Smallest change. Dead-ends on direct entry; after the import flow it steps back into the import dialog rather than the tournament. | |

**User's choice:** `location.state` + pathname fallback
**Notes:** A fourth option — deriving the destination from `match.tournamentId` — was identified and **excluded before asking**, because it fails success criterion 3 outright: every match would return to its tournament, breaking "entry from `/matches` still returns to `/matches`." Also surfaced pre-question: `MatchTable` renders from both `MatchesPage:65` and `TournamentDetailPage:109`, so it cannot know its origin statically — `useLocation().pathname` at click time supplies it with no new prop. Recorded as D-03.

---

## UX-10 back-link label

| Option | Description | Selected |
|--------|-------------|----------|
| Generic `← Back` when origin is set | Keeps `← Matches` for the fallback; `← Back` whenever a from-origin exists. Always accurate, needs no extra data. | ✓ |
| Name the destination (`← Riverbend Cup`) | Most informative. Requires carrying the tournament name in `location.state`, where it can drift out of sync with the path and is lost on refresh alongside it. | |
| Always `← Back` | Simplest and uniform. Loses the orientation cue on the most common path. | |

**User's choice:** Generic `← Back` when origin is set
**Notes:** This question exists only because of D-03 — once back can lead to a tournament, the hardcoded `← Matches` label becomes factually wrong. Recorded as D-04.

---

## VIEW-06 test scope

| Option | Description | Selected |
|--------|-------------|----------|
| All three control groups | Viewer sees no Edit/Del, no `+ Add team`, no Save/Cancel; manager sees all. Mid-edit case reuses existing setup. | ✓ |
| Two headline states only | Matches the todo's stated minimum and definition of done. Leaves Save/Cancel gated but unasserted. | |
| Headline states + viewer-cannot-enter-edit | Strongest, but partly redundant — re-proves via behavior what the absent-Edit-button assertion establishes structurally. | |

**User's choice:** All three control groups
**Notes:** Cheap because the existing file already drives into edit mode (`:119-166`). For a viewer the Save/Cancel assertion is defense-in-depth — unreachable if Edit never renders — but it stops a later refactor from silently ungating that group. Recorded as D-05.

---

## Claude's Discretion

- Exact Tailwind class placement for D-02, provided the rendered result is a single non-wrapping line.
- Test file organisation for D-05 (new `describe` vs. extending an existing one).
- Whether `MatchTable` reads `useLocation()` once at component level or per click handler.
- How to construct the long-name fixture for D-01's tournament-card test.

## Deferred Ideas

- Defensive overflow hardening of `roster-cards` and `event-cards` — rejected under D-01; neither is named by UX-09 and neither shows a defect.
- Table restyling (TBL-F1/TBL-F2) — already tracked as Future Requirements in PROJECT.md.

## Raised but Not Decided

- **Import-dialog origin.** `ImportDialog.tsx:446` navigates to match detail post-import; under D-03's generic rule its `location.pathname` is `/import`, so back would return there. Offered as a fifth discussion area; the operator elected to proceed to context instead. Recorded in CONTEXT.md as a flagged assumption so the planner must either apply the generic rule and say so explicitly, or raise a checkpoint — but not silently special-case it.

## Questions Not Asked

Four candidate questions were closed by scouting rather than consuming a turn:

- **"Are other components missing the `useCanWrite()` gate?"** — the todo explicitly asked for this sweep. Ran it: all four other `*RowActions` call sites are properly gated (D-06). `LeagueStandingsTable` is the lone outlier.
- **"Does `TournamentDetailPage` need new plumbing to pass `canWrite`?"** — no; it already calls `useCanWrite()` at `:15` and passes it to a sibling at `:126` (D-07).
- **"Should we create `LeagueStandingsTable.test.tsx`?"** — it already exists (195 lines, Phase 75 `730e97d`) with manager-path coverage and zero authz coverage. The todo's step 3 is stale (D-08).
- **"Which entry paths need updating?"** — enumerated directly: four call sites, plus **two** hardcoded back links in `MatchDetailPage` (`:186` error branch and `:198` header), the first of which is easy to miss (D-10).
