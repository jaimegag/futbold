---
created: 2026-08-03T00:00:00.000Z
title: Add @Builder.Default to Player.positions and Player.active (and audit PlayerMatchStat.positionMinutes)
area: backend
resolves_phase: 81
do_at: Any time — small, self-contained. Good candidate for /gsd-quick or to fold into the next backend phase.
files:

  - backend/src/main/java/com/futbold/player/Player.java
  - backend/src/main/java/com/futbold/stats/PlayerMatchStat.java
  - backend/src/test/java/com/futbold/player/PlayerServiceTest.java (or wherever a guard test lands)

audit_acknowledged:
  milestone: v4.2
  at: 2026-08-22
---

## Problem

Surfaced by CI warnings on the first post-v4.1 run (2026-08-03, both workflows green).

`Player` is annotated `@Builder`, and two fields carry initializing expressions that Lombok
**silently discards**:

```java
// backend/src/main/java/com/futbold/player/Player.java
private Set<Position> positions = new HashSet<>();   // line 28
private boolean active = true;                        // line 34
```

Lombok's own warning:

> `@Builder` will ignore the initializing expression entirely. If you want the initializing
> expression to serve as default, add `@Builder.Default`. If it is not supposed to be settable
> during building, make the field final.

So `Player.builder().name("X").jerseyNumber(7).build()` produces:

| Field | Reading the source suggests | Builder actually produces |
|---|---|---|
| `positions` | empty `HashSet` | **`null`** |
| `active` | `true` | **`false`** |

The `active` case is the dangerous one: a player created through the builder without an explicit
`.active(...)` is **inactive**, and nothing — not the compiler, not a test — says so.

## There is no live bug today

Verified 2026-08-03. `Player.builder()` has exactly two call sites:

- `backend/src/main/java/com/futbold/player/PlayerService.java:40` (the only production one) sets
  **both** explicitly — `.positions(parsePositions(req.positions()))` and `.active(true)`

- `backend/src/test/java/com/futbold/stats/AggregateStatsControllerIT.java`

So the discarded defaults are never relied on. This is a latent trap, not a defect — which is
exactly why it is easy to leave in place and then trip over later.

## Fix

```java
@Builder.Default private Set<Position> positions = new HashSet<>();
@Builder.Default private boolean active = true;
```

Note `@Builder.Default` + `@NoArgsConstructor` + JPA: Lombok moves the initializer into the
builder's default, and the no-args constructor still applies it, so Hibernate hydration is
unaffected. Confirm with the existing Testcontainers ITs (`mvn --batch-mode verify` — a bare
`mvn -B test` does **not** run `*IT.java` in this pom; there is no Failsafe plugin).

**Worth adding alongside the fix:** a guard test asserting
`Player.builder().name("x").jerseyNumber(1).build().isActive()` is `true` and `getPositions()` is
non-null. Without it the fix is silently revertible — the same class of gap the D-09 structural
assertions close on the bash side.

## Also audit while in here

`backend/src/main/java/com/futbold/stats/PlayerMatchStat.java:47` has the identical collection
exposure:

```java
private List<PlayerMatchPositionMinute> positionMinutes = new ArrayList<>();
```

It did not appear in the CI warnings, but the mechanism is the same — a builder-constructed
`PlayerMatchStat` gets `null`, not an empty list. Check its call sites before deciding whether it
needs `@Builder.Default` too.

**The other four `@Builder` entities are fine** and need no change — `MatchEvent.ownGoal = false`,
`TeamStanding.{played,won,drawn,lost,goalsFor,goalsAgainst} = 0`, and
`PlayerMatchPositionMinute.minutes = 0` all initialize to values identical to Java's primitive
defaults, so Lombok discarding them changes nothing observable.

## Related

- [[2026-08-03-migrate-mockbean-to-mockitobean]] — the other warning from the same CI run; both are
  small backend-hygiene items that could share a phase.

---

## Closed 2026-08-23 (v4.3 scoping)

The underlying fix shipped in **v4.2** and is enforced by a guard test; this file was simply never
moved out of `pending/`, which made the v4.3 backlog look larger than it was. Verified against the
live repo at scoping, not assumed. A proposed Phase 87 "Backend Hygiene Regression Lock" was
dropped rather than run as ceremony over already-guarded code — see `.planning/ROADMAP.md`'s
v4.3 structure note.
