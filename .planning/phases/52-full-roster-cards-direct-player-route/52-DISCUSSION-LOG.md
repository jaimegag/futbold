# Phase 52: Full-Roster Cards & Direct Player Route - Discussion Log

> **Audit trail only.** Not consumed by downstream agents — decisions are in CONTEXT.md.

**Date:** 2026-06-23
**Phase:** 52-full-roster-cards-direct-player-route
**Areas discussed:** Zero-state card, Deactivated badge, Public token view

---

## Zero-state card (CARD-02)

| Option | Description | Selected |
|--------|-------------|----------|
| Distinct empty-state | Render the card but add a muted "No stats for this selection" cue + dimmed stat block. | ✓ |
| Plain zeros (current) | Leave as a normal card showing 0 / —. | |

**User's choice:** Distinct empty-state
**Notes:** PlayerTradingCard already degrades to 0/— without crashing; gap is purely the visual cue distinguishing no-data from a real 0.

---

## Deactivated badge (CARD-04 — manager view)

| Option | Description | Selected |
|--------|-------------|----------|
| Show 'Deactivated' indicator | Manager's view of a deactivated player's card/detail shows a clear badge. | ✓ |
| Render identically | No badge; status only on the roster screen. | |

**User's choice:** Show 'Deactivated' indicator
**Notes:** Cross-cutting — badge gated to manager session only (see public-view decision).

---

## Public token view (CARD-05)

| Option | Description | Selected |
|--------|-------------|----------|
| Render identically | Public token view unchanged; link keeps working; no status wording to the recipient. | ✓ |
| Mirror the manager badge | Show 'Former player' on the public view too. | |

**User's choice:** Render identically
**Notes:** Implies the badge must be conditional on viewer context — shown in manager session, hidden on token/public view.

## Claude's Discretion

- Empty-state copy/styling; deactivated badge placement/styling; manager-vs-token context detection mechanism in the shared components.

## Deferred Ideas

None — stayed within phase scope.
