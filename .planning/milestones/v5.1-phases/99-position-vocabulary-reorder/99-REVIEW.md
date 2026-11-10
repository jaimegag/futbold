---
phase: 99-position-vocabulary-reorder
reviewed: 2026-09-20T01:16:08Z
depth: standard
files_reviewed: 9
files_reviewed_list:
  - backend/src/main/java/com/futbold/player/PlayerDto.java
  - backend/src/main/java/com/futbold/player/PlayerService.java
  - backend/src/main/java/com/futbold/player/Position.java
  - backend/src/test/java/com/futbold/player/PlayerControllerIT.java
  - backend/src/test/java/com/futbold/player/PositionTest.java
  - frontend/src/features/stats/PositionBreakdownTable.test.tsx
  - frontend/src/features/stats/PositionBreakdownTable.tsx
  - frontend/src/types/player.ts
  - frontend/src/types/position.test.ts
findings:
  critical: 0
  warning: 0
  info: 0
  total: 0
status: clean
---

# Phase 99: Code Review Report

**Reviewed:** 2026-09-20T01:16:08Z
**Depth:** standard
**Files Reviewed:** 9
**Status:** clean

## Summary

Phase 99 reorders the 16-code position vocabulary to a pitch-faithful order (GK, LB, LCB, CB,
RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST) and propagates that order through its three
consumers: the backend `Position` enum, `PlayerService.toResponse()`'s serialization order, and
the frontend stats matrix's static column rank. The diff against `39db319^` is narrow and
mechanical — a pure reorder of two literal lists plus one derivation change (`COLUMN_RANK` →
`POSITIONS.indexOf`) — with no unrelated logic touched.

Traced and confirmed, each against the three explicit scrutiny points in the phase context:

- **`PlayerService.toResponse()` sorts before mapping to name**, not after: `p.getPositions().stream().sorted().map(Position::name)`. `Position` gets natural (ordinal) `Comparable` ordering for free from being a Java enum, so `.sorted()` here is exactly the enum-declaration order, i.e. the new pitch order. `PlayerControllerIT.createPlayer_returnsPositionsInCanonicalOrder` pins this precisely (input `Set.of("ST","GK","CDM","LB")` → output `["GK","LB","CDM","ST"]`, which is not the alphabetical order and would only coincide with it by accident) and passes.
- **The two drift guards' EXPECTED lists are byte-identical** to each other and to their own vocabulary source: `PositionTest.EXPECTED`, `position.test.ts`'s `EXPECTED`, `Position.java`'s enum declaration, and `player.ts`'s `POSITIONS` const all read `GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST` in that exact order. Ran both suites directly: `mvn -q -B test -Dtest=PositionTest` (backend) and `vitest run src/types/position.test.ts src/features/stats/PositionBreakdownTable.test.tsx` (frontend) — both green, 20/20 frontend assertions passing.
- **`columnRank()`'s unknown-code fallback holds under all inputs.** `POSITIONS.indexOf(position as Position)` returns `-1` for any code outside the vocabulary, which the function maps to `99` — always greater than any real index (0–15), so an unmapped code always sorts last, never produces `NaN`/`undefined`, and ties between multiple unmapped codes fall back to a deterministic `localeCompare`. Test E's four fixtures (the D-99-07 "flip pairs": CDM/LM, RM/LCM, RW/ST, plus the unmapped-code-with-most-minutes case) exercise exactly the codes whose relative order actually changed in this phase and would catch a regression to any minutes-derived ordering.

Additional cross-file checks performed, none surfacing a defect:

- `Player.positions` is `@Enumerated(EnumType.STRING)` (confirmed in `Player.java`), so reordering the enum's *declaration* order does not corrupt already-persisted rows — persistence is by name, not ordinal.
- The two other `.sorted().map(Enum::name)` call sites for `Position` (`PlayerViewService.java:90,140`, cited by name in `Position.java`'s own comment) automatically pick up the new order via ordinal — no separate list to update there, and none was found to have drifted.
- No other hardcoded copy of the position vocabulary or a parallel rank table exists anywhere in `frontend/src` or `backend/src/main/java` — grepped for literal `'GK', 'CB'`-shaped sequences and `COLUMN_RANK`/`POSITION_ORDER`-shaped names; the only hits are the two canonical sources and their own drift-guard tests. `PlayerForm.tsx`'s position picker iterates `POSITIONS` directly (not a separate array), so the picker UI order updates for free.
- `PlayerDto.PlayerResponse.positions` changing from `Set<String>` to `List<String>` while the request DTOs keep `Set<String>` is the documented, intentional asymmetry (order matters on the way out, not on the way in) — confirmed both request records are untouched by this diff.

The three items the phase context explicitly flags as deliberate (dual-source vocabulary with
independent guards, the `Set`/`List` DTO asymmetry, and the static-never-magnitude-derived column
order with required unknown-code fallback) are all present as designed and are not reported here.

No bugs, security issues, or quality defects found. All reviewed files meet quality standards.

---

_Reviewed: 2026-09-20T01:16:08Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
