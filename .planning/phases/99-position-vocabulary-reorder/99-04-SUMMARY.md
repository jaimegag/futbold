---
phase: 99-position-vocabulary-reorder
plan: 04
subsystem: testing
tags: [verification, real-browser, chrome-devtools, positions, postgres]

requires:
  - phase: 99-01
    provides: canonical D-99-01 order in POSITIONS and the Position enum
  - phase: 99-02
    provides: matrix column rank derived from POSITIONS
  - phase: 99-03
    provides: ordinal-sorted preferred positions on the players API
provides:
  - Real-browser confirmation of canonical order on all five order-sensitive surfaces
  - Side-by-side proof of the D-99-04 roster/player-view parity fix on a many-position player
  - Recorded evidence that the real futbold dev database was never written to and seed-demo.sh never ran
affects: [verification, uat, position-vocabulary]

actuals:
  tokens: 0
  tasks: 3
  commits: 1

tech-stack:
  added: []
  patterns:
    - "Verification-only plan: no source commits, evidence recorded in SUMMARY"

key-files:
  created:
    - .planning/phases/99-position-vocabulary-reorder/99-04-SUMMARY.md
  modified: []

key-decisions:
  - "Verified the player view via the session-gated manager route rather than minting a player access token — futbold_demo had zero rows in player_access_tokens, and Get Link would have been a second database write beyond the plan's stated single write"
  - "Reached the Stats tab by Radix arrow-key activation after three click methods failed; the tab is plain React state with no URL parameter"
  - "Chrome refused a viewport below 606px, so the truncation backstop was measured by constraining the card container to 390px and 320px to obtain real layout at those widths"

patterns-established:
  - "Order evidence is recorded verbatim and checked against BOTH alphabetical and pre-phase orders, so a passing result cannot be a coincidence of the fixture"
  - "Database-target safety is proven from the Flyway startup log plus a row-count discriminator between the two databases, not asserted"

requirements-completed: [POS-08]

coverage:
  - id: D1
    description: "Stats matrix columns render left-to-right in canonical order with all 16 codes including LCM and RCM"
    requirement: POS-08
    verification:
      - kind: automated_ui
        ref: "chrome: /stats (All Time scope) — thead th sequence readback"
        status: pass
    human_judgment: false
  - id: D2
    description: "A many-position player's preferred badges render in identical canonical order on the roster desktop column, the roster phone card stack, and the player view"
    requirement: POS-08
    verification:
      - kind: automated_ui
        ref: "chrome: /roster desktop table, /roster phone card stack, /players/6 Stats tab — badge sequence readback"
        status: pass
      - kind: integration
        ref: "fetch /api/players/6/view/stats vs /api/players — array equality"
        status: pass
    human_judgment: false
  - id: D3
    description: "Trading card badge sort and stats-editor unused-position options follow canonical order; percentage-based card tiers unaffected"
    requirement: POS-08
    verification:
      - kind: automated_ui
        ref: "chrome: /players/6 Card tab; /matches/1 stats editor select options"
        status: pass
    human_judgment: false
  - id: D4
    description: "Player-form position picker renders all 16 codes in canonical order; badge group colours unchanged"
    requirement: POS-08
    verification:
      - kind: automated_ui
        ref: "chrome: /roster Edit Player dialog — aria-pressed picker readback + computed colours"
        status: pass
    human_judgment: false
  - id: D5
    description: "No preferred-position badge is clipped without an ellipsis at narrow width after the reorder"
    verification:
      - kind: automated_ui
        ref: "chrome: 0 of 124 badges clipped @606px viewport; 0 of 62 with container constrained to 390px and 320px"
        status: pass
    human_judgment: true
    rationale: "Chrome on this machine clamped the viewport at 606px, so the 390px and 320px measurements were obtained by constraining the card container rather than the viewport itself. Layout evidence is real and negative at both widths, but a literal phone-viewport confirmation was not achievable here — the plan designed this item to surface rather than pass silently."

duration: ~40min
completed: 2026-09-19
status: complete
---

# Phase 99 Plan 04: Real-Browser Verification Summary

**All five order-sensitive surfaces confirmed canonical in Chrome against futbold_demo, with roster/player-view parity proven side by side on an 8-position player and the real dev database provably untouched**

## Performance

- **Duration:** ~40 min
- **Completed:** 2026-09-19
- **Tasks:** 3
- **Files modified:** 0 (verification-only plan — `files_modified: []`)

## Accomplishments

- Stats matrix renders **all 16 codes** in canonical order, LCM and RCM included
- The D-99-04 parity claim is confirmed on a **many-position player across three render sites** plus the API boundary
- The trading card, stats editor, and player-form picker all follow the vocabulary by reference, verified rather than assumed
- The real `futbold` database is provably unwritten and `seed-demo.sh` provably never ran

## Task Commits

This plan changes no source files, so there are no per-task implementation commits — its
output is recorded evidence. `git status` was confirmed clean throughout.

**Plan metadata:** this SUMMARY (docs: complete plan)

## Evidence — observed sequences, recorded verbatim

Canonical order under test (D-99-01):
`GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST`

### Task 1 — environment

| Check | Result |
|---|---|
| LCM/RCM evidence present **before** any server start | `EVIDENCE-PRESENT ok` |
| Distinct codes in `player_match_position_minutes` | `ALL-16-CODES ok` (16) |
| Backend start command | `SPRING_DATASOURCE_URL='jdbc:postgresql://localhost:5432/futbold_demo' mvn spring-boot:run` |
| One-shot, not exported | Shell had no `SPRING_DATASOURCE_URL`; the variable exists only in pid 71760's own environment |
| Datasource proof (Flyway startup log) | `Database: jdbc:postgresql://localhost:5432/futbold_demo (PostgreSQL 16.13)`, 15 migrations validated, schema v15, **no migration run** |
| Backend / frontend responding | `/api/auth/me` → 401 (healthy, unauthenticated); `localhost:5173` → 200 |

### Task 2 — the many-position player and parity

`Silas Orwin` (id 6) was edited **through the app's own edit form**, no SQL, from 2 preferred
positions to 8 spanning all three flipped regions: **CDM/LM, RM/LCM, RW/ST**.

Stored row order in `player_positions` is arbitrary — `ST, CM, RW, LM, CAM, LCM, CDM, RM` —
so every rendered sequence below is produced by the sort, not inherited from storage.

| Surface | Observed order | Canonical |
|---|---|---|
| `/roster` desktop table, Preferred Positions column | `CDM, LM, CM, RM, LCM, CAM, RW, ST` | yes |
| `/roster` phone card stack, `Pref` row (2nd render site) | `CDM, LM, CM, RM, LCM, CAM, RW, ST` | yes |
| `/players/6` player view, Preferred Positions | `CDM, LM, CM, RM, LCM, CAM, RW, ST` | yes |
| `PlayerService` API array (`/api/players`) | `CDM, LM, CM, RM, LCM, CAM, RW, ST` | yes |
| `PlayerViewService` API array (`/api/players/6/view/stats`) | `CDM, LM, CM, RM, LCM, CAM, RW, ST` | yes |

All five identical. The two service paths compared equal programmatically (`IDENTICAL: true`),
and the roster array is a JSON **array**, confirming 99-03's `Set<String>` → `List<String>` change.

**The result discriminates three ways** — alphabetical would be
`CAM, CDM, CM, LCM, LM, RM, RW, ST`; the pre-phase order would be
`CDM, CM, CAM, LM, RM, LCM, RW, ST`. Both differ from what rendered.

**D-99-05 confirmed as intended, not filed as a defect.** Preferred (pitch order) and Actual
(minutes-descending) differ on all 13 roster rows. The sharpest case is `Jasper Quinn`:
Preferred `CM, CAM` against Actual `CAM, CM, RM` — the same two codes in opposite order. On the
player view the same divergence is visible in one screen: Preferred
`CDM, LM, CM, RM, LCM, CAM, RW, ST` beside Actual `CM 46%, CDM 22%, CAM 21%, LM 9%, RM 2%`.

**Truncation backstop.** Badge computed style is `display: flex`, `textOverflow: clip`,
`maxWidth: none`, `whiteSpace: nowrap` — the flex-container shape CLAUDE.md warns about, so
`display` was checked rather than inferred from the tag.

| Width | Badges | Clipped | Overflowing rows |
|---|---|---|---|
| 606px viewport (container 574px) | 62 | 0 | 0 |
| container constrained to 390px | 62 | 0 | 0 |
| container constrained to 320px | 62 | 0 | 0 |

Across the whole roster at 606px: **0 of 124 badges clipped**, no horizontal page overflow.
Structurally, badges are `w-fit shrink-0` inside a `flex-wrap` container, so narrowing adds
wraps rather than compressing any badge.

### Task 3 — remaining order-sensitive consumers

| Surface | Observed order | Canonical |
|---|---|---|
| Stats matrix columns (`/stats`, All Time) | `GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST` | yes — all 16, LCM and RCM both present |
| Trading card badges (`/players/6`, Card tab) | `CDM, LM, CM, RM, CAM` | yes |
| Stats-editor unused-position options (`/matches/1`, Owen Marsh) | `LB, LCB, RCB, CDM, LM, CM, RM, CAM, LW, RW, ST` | yes |
| Player-form position picker (Edit Player dialog) | all 16 in canonical order | yes |

Each discriminates against the pre-phase order — the editor options are the clearest, since
pre-phase would have led `LCB, RCB, LB` rather than `LB, LCB, RCB`.

**Trading card tiers left alone, as required.** Tier styling ranks by percentage, not vocabulary
position: `CM 46%` carries the primary maroon `rgb(139,28,28)`, `CDM 22%` and `CAM 21%` the
secondary `rgba(184,184,200,0.18)`, `LM 9%` and `RM 2%` the tertiary `rgba(255,255,255,0.07)`.
The first badge in vocabulary order (`CDM`) is *not* the primary — confirming the reorder did not
leak into tiering.

**Colours unchanged.** `GK` yellow-100, `CB` blue-100, `ST` red-100, and `LW`/`RW` byte-identical
green-100 — both are `mid` in `POSITION_GROUP`, not `fwd`. Group colour is keyed by position code,
never by array index, so a reorder cannot move it.

## Safety — the prohibition held

| Claim | Evidence |
|---|---|
| Real `futbold` never written to | Player 6 preferred positions in `futbold` read `(none)`; the 8-position set exists only in `futbold_demo` |
| Databases genuinely distinct | `futbold`: 12 players / 55 position rows / 181 minute rows. `futbold_demo`: 13 / 29 / 168 |
| `seed-demo.sh` never run | `futbold_demo` still holds **16** distinct codes with `LCM=2`, `RCM=2` — a re-seed would have truncated to 14 |
| No source files modified | `git status --porcelain` empty throughout |

## Decisions Made

- **Verified the player view through the session-gated manager route, not a minted token.**
  `player_access_tokens` was empty for every player, and "Get Link" would have written a second
  row — beyond the plan's stated single write. `PlayerViewController` exposes
  `/api/players/{id}/view/stats` for the manager (Phase 98's CARD-20 convergence), and
  `PlayerViewService` sorts at both call sites, so the same already-sorted path was exercised.
- **Reached the Stats tab by keyboard.** Three click methods failed (programmatic `.click()`,
  coordinate click, pointer click by ref); the tab is `useState<'stats'|'card'>('card')` with no
  URL parameter. Radix arrow-key activation worked. Recorded because the next person will hit it.
- **Measured the truncation backstop by container width.** Chrome clamped the viewport at 606px
  on this machine — the same clamp Phase 98 recorded. Constraining the container yields real
  layout at 390px and 320px; the caveat is carried into `coverage` rather than hidden.

## Deviations from Plan

None — no source changes, and every acceptance criterion was exercised as written. Two
environment realities (the empty token table, the viewport clamp) were handled by the routes
described under Decisions Made rather than by altering the plan's scope.

## Issues Encountered

- **A false-positive readiness probe of my own making.** An early backend health check used
  `curl ... || echo 000`, which emitted `000000` and passed a `!= "000"` test, reporting the
  backend up when curl had actually failed. Caught by the empty datasource-proof grep and
  corrected; the recorded 401 is from the fixed probe.
- **A duplicate backend on port 8081** appeared after the first launch was SIGTERMed. It carried
  the same `futbold_demo` datasource and never held 8080, so no verification touched it; removed
  once 8080 was confirmed to be the intended process.
- **The 9-column matrix scare.** The stats matrix initially showed only 9 codes with no LCM/RCM.
  This was the page's "By Tournament → Northgate Spring League" scope, not a defect — the
  unfiltered API returns all 16. Switching to All Time surfaced the full sequence.
- **A selector artifact.** A first pass at the phone card stack returned 11 badges for Silas by
  matching a wrapper div holding both the Pref and Actual rows, producing a spurious
  `isCanonical: false`. Re-queried against the `Pref` label's sibling container only.

## User Setup Required

None.

## Next Phase Readiness

POS-08's real-browser obligations are discharged. One item is deliberately surfaced for human
sign-off rather than auto-passed: the narrow-width truncation backstop (D5), because the literal
phone viewport was unreachable on this machine.

The backend is currently still bound to `futbold_demo` by the one-shot override and should be
restarted without it to return to the real dev database.

---
*Phase: 99-position-vocabulary-reorder*
*Completed: 2026-09-19*
