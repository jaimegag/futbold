---
status: complete
phase: 73-readme-screenshot-refresh
source: [73-01-SUMMARY.md, 73-02-SUMMARY.md, 73-03-SUMMARY.md]
started: 2026-07-25T22:45:00Z
updated: 2026-07-25T22:45:00Z
---

## Current Test

[all tests complete]

## Tests

### 1. Cold Start Smoke Test — reproduce the demo dataset from scratch
expected: Dropping and rebuilding `futbold_demo` from scratch (createdb → backend/Flyway → `bash scripts/seed-demo.sh`) exits 0 and yields 13 players, 2 tournaments, 5 matches, 60 stats rows, 5 events.
result: pass (issue-then-fixed)
severity: high
run_by: claude
detail: |
  FAILED on first run. The documented sequence used a bare `createdb futbold_demo`, which
  makes the shell user (`jaime`) the database owner. Postgres 15+ revokes CREATE on schema
  public from PUBLIC, so the `futbold` app role could not create tables and Flyway aborted:
  "PSQLException: ERROR: permission denied for schema public". The original demo DB happened
  to be created with the right owner during execution, so this never surfaced then — exactly
  the class of bug a cold-start test exists to catch.

  Fixed in commit 49b0afd:
    - scripts/seed-demo.sh now prechecks has_schema_privilege(futbold,'public','CREATE') and
      fails early with the exact remedy, instead of letting Flyway fail opaquely later
    - the auto-create fallback message now says `createdb -O futbold futbold_demo`
    - 73-03-SUMMARY.md reproduction sequence corrected, with the reason stated

  Re-run after fix: PASS — 13 migrations (V1–V13), seed exit 0, 13 players / 2 tournaments /
  5 matches / 60 stats / 5 events, API returns Owen Marsh…Jasper Quinn and match 2 as
  `1(3):1(2) result=W status=COMPLETED`. Guard matrix re-verified intact; seed still idempotent.

### 2. README screenshots render correctly in the 2×2 grid
expected: Viewing README.md (GitHub or a markdown preview) shows the Screenshots section with four images in the same 2×2 layout as before — Roster / Global Stats on the first row, Player Card / Match View on the second. Nothing is stretched, cropped oddly, or visibly lower-resolution than before.
result: pass

### 3. Every screenshot shows only synthetic data
expected: Across all four images: the club is "Riverbend FC", the opponent is "Northgate Rovers", and every player name is invented (Owen Marsh, Jasper Quinn, Nico Brandt, …). No real player name, no real club/crest, no photo of a person, no URL bar or browser chrome, no player share link.
result: pass

### 4. Anonymous trading card (DOC-12)
expected: `player-card.png` shows the newest PlayerTradingCard design for a fully synthetic identity — Jasper Quinn #10, "JQ" initials in the photo zone (never a face), maroon radial-gradient background, tiered position badges (CAM 61% primary, CM 20%, RM 19%), frosted stats panel 0 GLS / 6 AST / 5 GP. The whole card is in frame with an even margin.
result: pass

### 5. Match view shows the P72 redesign with penalties (DOC-10)
expected: `match-view.png` shows the new MatchScoreboard — score centered as `1 (3) : 1 (2)`, "Riverbend FC" and "Northgate Rovers" side by side, green "Win" badge, and the match status relocated to the metadata row next to the date (not in the scoreboard header).
result: pass

### 6. Seed script refuses every unsafe target
expected: `bash scripts/seed-demo.sh` exits 1 with a clear message when pointed at the real `futbold` database, a remote host, a multi-host failover list, or a URL with a `?host=` query string — and still succeeds against local `futbold_demo`. Your real `futbold` database is untouched (12 players).
result: pass
run_by: claude
detail: |
  All four unsafe targets exit 1 with a reason-specific message; bare invocation (default
  target futbold_demo) exits 0 and seeds 5 matches / 60 stats / 5 events. Real futbold
  players: 12 before, 12 after.

## Summary

total: 6
passed: 5
issues: 1
pending: 0
skipped: 0

## Gaps

### G-01: Cold-start reproduction sequence was broken (RESOLVED in-session)
severity: high
found_by: UAT test 1
status: resolved
commit: 49b0afd
summary: |
  The documented `createdb futbold_demo` made the shell user the DB owner; Postgres 15+
  revokes CREATE on schema public from PUBLIC, so Flyway failed with "permission denied for
  schema public" and the demo dataset could not be rebuilt from the docs. D-04 (reproducible
  seed) was therefore unmet as shipped. Fixed by adding an ownership precheck to
  scripts/seed-demo.sh with the exact remedy, correcting the fallback message to
  `createdb -O futbold`, and fixing the reproduction sequence in 73-03-SUMMARY.md.
  Re-verified: full cold start passes end to end.

No open gaps.
