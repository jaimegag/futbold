---
phase: 142
review: 142-REVIEW.md
titles: json
findings:
  - id: CR-01
    severity: critical
    disposition: fixed
    title: "Anonymous callers can read or mint any player's share token (pre-existing; this phase's new endpoint hands out the player ids)"
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "The manager's Top Performers data stays stale for up to 60s after goal, assist or import edits"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "The comment saying the manager query shares the `/stats` cache entry is false in practice"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "The StatsDto comment says the token row carries \"names, goals and assists only\", but it also carries playerId"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "An expired or invalid token also logs \"Failed to load top performers\""
open: 0
total: 5
recorded: 2026-11-24T15:43:07.660Z
---

# Phase 142: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| CR-01 | critical | fixed | fixed in 325a454f (user approved fixing in 142; ViewerAuthorizationTest 401/403 pins, red-checked) |
| WR-01 | warning | fixed | fixed in 7b6a303a (aggregate-stats root key invalidated; red-checked test) |
| WR-02 | warning | fixed | fixed in 58347033 (comment) |
| IN-01 | info | fixed | fixed in 1763701b (comment) |
| IN-02 | info | fixed | fixed in 58347033 (red-checked test) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
