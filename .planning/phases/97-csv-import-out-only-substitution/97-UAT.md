---
status: testing
phase: 97-csv-import-out-only-substitution
source: [97-VERIFICATION.md]
started: 2026-09-17T14:50:00Z
updated: 2026-09-17T14:50:00Z
---

## Current Test

number: 1
name: Lone outgoing name wraps rather than clipping (UC-3)
expected: |
  On a match holding an OUT-only substitution whose outgoing player has a long name, the lone
  outgoing name wraps onto a second line — no truncation, no ellipsis, no single-line clamp.
awaiting: user response

## Setup Required Before Testing

All three tests need a match that holds an **OUT-only substitution event** (a SUBSTITUTION whose
`player_id` is null and whose `player_out_id` is set). No match in the dev database currently has
one — none of the demo/dev data was re-imported during this phase — so the tests are not runnable
until one exists. Either route works:

- **Import route:** import a 9v9 SubTime CSV containing an OUT-only `Sub:` line. The committed
  fixture `backend/src/test/resources/csvimport/test-game-9v9.csv` carries one at line 85
  (`53:49,  Sub: Bruno OUT`).
- **Direct route:** insert a `match_events` row with `player_out_id` set and `player_id` null.

For UC-3 and UC-4 the outgoing player needs a **long** name, and for UC-4 specifically a **guest**
(free-text) name, to exercise the wrap. A short name will not discriminate — it fits on one line
either way, so the test would pass without proving anything.

Dev servers were left running by the executor (backend :8080, frontend :5173). Confirm the backend
picked up the new parser before importing; restart it if an OUT-only line still 400s.

## Tests

### 1. Lone outgoing name wraps rather than clipping (UC-3)
expected: The lone outgoing name wraps freely — no truncation, no ellipsis, no single-line clamp.
why_human: jsdom has no layout engine and cannot observe text wrapping. CLAUDE.md records this exact class of defect shipping unnoticed twice (the `<button>` and the `inline-flex` `<Badge>` cases), where a test asserting an element merely *has* a `truncate` class stayed green through the whole bug. Deliberately deferred by the developer at 97-01's tracer feedback gate; recorded in `.planning/WINDOWS.md` as an open `unrun-verify` item.
result: [pending]

### 2. Long guest name renders with guest marker and wraps (UC-4)
expected: The name renders as `{name} (guest)` in italic muted text AND wraps rather than clipping. The italic/muted styling is already jsdom-provable via `NameNode`'s className; the wrapping is not.
why_human: Same layout-engine limitation as UC-3. No OUT-only + guest jsdom case exists as a substitute — the existing wrap test at `MatchEventTimeline.test.tsx:254` covers a two-sided substitution with a guest, not the OUT-only shape. Deliberately deferred at the same gate.
result: [pending]

### 3. OUT-only row keeps full prominence beside a goal row (D-97-04)
expected: An OUT-only substitution row sitting adjacent to an own-goal or opponent-goal row is NOT dimmed and NOT offset — full opacity, full indent, matching every other non-goal event row and visually distinct from the dimmed/offset goal rows.
why_human: Code inspection proves this structurally — `EventRow`'s `offset` expression is gated only on `event.eventType === 'GOAL'`, so a SUBSTITUTION cannot reach that branch, and the verifier confirmed it byte-unchanged. But the developer's tracer feedback gate treated the *rendered* visual outcome as the real-browser surface and bundled it with UC-3/UC-4, rather than accepting the code read alone as final proof. Deferred at the same gate.
result: [pending]

## Summary

total: 3
passed: 0
issues: 0
pending: 3
skipped: 0
blocked: 0

## Gaps

None recorded. Phase 97's verification found no gaps — 13/13 truths admitting automated or
code-level verification are VERIFIED (`97-VERIFICATION.md`). These three items are deferred human
checks, not gaps: they were never claimed as automatically proven, and none was auto-passed on a
jsdom class assertion.
