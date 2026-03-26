# Phase 15: Frontend UX Polish - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-25
**Phase:** 15-frontend-ux-polish
**Areas discussed:** Cup winner styling, Select-on-focus scope, Header link

---

## Cup Winner Styling

| Option | Description | Selected |
|--------|-------------|----------|
| Winner bold, loser muted | Winner name+score in font-bold text-foreground, loser in text-muted-foreground | ✓ |
| Winner bold only | Winner gets font-bold, loser stays font-medium | |
| Winner accent color | Winner gets text-primary or green | |

**User's choice:** Winner bold + loser muted
**Notes:** Both teams currently use font-medium. Clear contrast without adding color.

| Draw handling | Description | Selected |
|---------------|-------------|----------|
| No distinction — both display normally | Draw has no winner | ✓ |
| Both bold | Both teams get bold treatment | |

**User's choice:** No distinction for draws

| No score case | Description | Selected |
|---------------|-------------|----------|
| Only highlight when both scores present | Skip winner logic if either score is null | ✓ |
| You decide | Claude picks sensible default | |

---

## Select-on-Focus Scope

| Option | Description | Selected |
|--------|-------------|----------|
| On focus, always — select all regardless of value | Simpler and consistent | ✓ |
| Only when value is exactly 0 | Matches spec wording precisely | |

**User's choice:** Select all on focus always

| Scope | Description | Selected |
|-------|-------------|----------|
| All type=number inputs app-wide | 4 files: PlayerForm, MatchDetailPage, MatchEventTable, PlayerStatsTable | ✓ |
| Only score inputs on MatchDetailPage | Narrowest change | |

**User's choice:** All number inputs app-wide

| Implementation | Description | Selected |
|----------------|-------------|----------|
| Shared onFocusSelectAll helper in lib/utils.ts | Single source of truth | ✓ |
| Inline in each file | More verbose, no shared dependency | |

**User's choice:** Shared helper in lib/utils.ts

---

## Header Link

| Option | Description | Selected |
|--------|-------------|----------|
| Whole logo+name block as one Link | Wrap div in `<Link to="/">` | ✓ |
| Logo and name as separate links | Each gets its own Link | |

**User's choice:** Whole block as single Link

| Style | Description | Selected |
|-------|-------------|----------|
| Pointer cursor only, no color change | cursor-pointer, clean | ✓ |
| You decide | Claude picks | |

**User's choice:** cursor-pointer only

---

## Claude's Discretion

- Exact Tailwind class composition for the Link wrapper
- Whether to remove default underline with `no-underline`

## Deferred Ideas

None.
