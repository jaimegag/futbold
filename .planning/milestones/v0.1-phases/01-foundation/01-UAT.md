---
status: complete
phase: 01-foundation
source: [01-01-SUMMARY.md, 01-02-SUMMARY.md, 01-03-SUMMARY.md, 01-04-SUMMARY.md, 01-05-SUMMARY.md]
started: 2026-02-28T05:30:00Z
updated: 2026-03-01T17:50:00Z
note: "Re-test of 4 gap-closure items after executing plans 01-04 and 01-05. Original 8 tests passed on 2026-02-28."
---

## Current Test
<!-- OVERWRITE each test - shows where we are -->

[testing complete]

## Tests

### 1. Re-activate a deactivated player
expected: After deactivating a player, there should be a Reactivate action visible on that player's row. Clicking it restores the player to active status — the row returns to normal styling (no longer faded/greyed out) and the Reactivate button disappears (replaced by Deactivate again).
result: pass

### 2. Delete a player permanently
expected: Every player row should have a Delete action. Clicking it shows a confirmation prompt. Confirming permanently removes the player from the table — they do not come back as inactive or faded, they are fully gone.
result: pass

### 3. Add Player form opens as clean slate
expected: Open the Add Player dialog once, fill in a name, jersey number, and select some positions. Submit or close. Then open Add Player again — all fields should be empty: no name, no jersey number, no positions selected, no previous photo. Zero carry-over from the previous open.
result: pass

### 4. Player avatar color variety
expected: Add 6 players with common names (e.g. "John Smith", "Carlos Lopez", "Erik Larsson", "Ahmed Hassan", "Luca Ferrari", "Tom Brown"). Each of the 6 avatars should show a different background color — no two should share the same color.
result: pass (was: issue — fixed; see Gap Resolution)
reported: "Added 7 players, got 5 different colors"
severity: minor

## Summary

total: 4
passed: 3
issues: 1
pending: 0
skipped: 0

## Gaps

- truth: "Different players get visually distinct avatar colors (palette large enough for 6+ players)"
  status: resolved
  reason: "User reported: Added 7 players, got 5 different colors"
  severity: minor
  test: 4
  root_cause: "Birthday-paradox collision — 12 palette slots and 7 names means 89% probability of at least one collision. Hash quality is fine; the fundamental problem is that any name-hash approach cannot guarantee uniqueness. Fix requires assigning colors by player list position (index prop) rather than hashing the name."
  artifacts:
    - path: "frontend/src/features/roster/PlayerAvatar.tsx"
      issue: "colorForName() hashes name to 1 of 12 slots — collisions are statistically expected for 7+ players regardless of hash quality"
  missing:
    - "Pass index prop to PlayerAvatar and use PALETTE[index % PALETTE.length] instead of colorForName(name)"
    - "Remove dead colorForName function"
    - "Thread index from columns.tsx (row index available via TanStack Table) down to PlayerAvatar"
  debug_session: ""

---

## Gap Resolution (verified 2026-08-22, during v4.2 close)

The single diagnosed gap is **resolved in current code**:

- **"Different players get visually distinct avatar colors"** (minor) — root cause was name-hashing
  and the birthday paradox. Now fixed: avatar colors are assigned positionally, not by hash. Current
  implementation uses `PALETTE[(id >>> 0) % PALETTE.length]`, and
  `frontend/src/features/roster/PlayerAvatar.test.ts` asserts the behavior with the birthday-paradox
  reasoning recorded inline. The rule is also codified in CLAUDE.md ("Avatar colors").

Status moved `diagnosed` → `complete`. No gaps remain open for this phase.
