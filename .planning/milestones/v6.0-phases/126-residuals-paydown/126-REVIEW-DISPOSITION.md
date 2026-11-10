---
phase: 126
review: 126-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "`hasMatches` goes stale after a match is created, deleted or imported, because no match mutation invalidates `tournaments.all`"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "The comments say the read-time formation gate \"matters only for a hand-written SQL change\", but data written before MATCH-16 also relies on it — RESOLVED by `00252bb1`"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "The tier comparator's minutes tie-break makes the pct key redundant"
  - id: IN-03
    severity: info
    disposition: fixed
    title: "The lock message exists in two hand-copied versions"
  - id: IN-04
    severity: info
    disposition: fixed
    title: "The `00252bb1` rewrap left a 148-character comment line in the IT"
open: 0
total: 5
recorded: 2026-10-22T02:57:00.665Z
---

# Phase 126: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | commits `cc984e23`, `eb72321f`, `d8914da0` |
| IN-01 | info | fixed | commit `00252bb1` |
| IN-02 | info | fixed | commit `22a8b2f3` |
| IN-03 | info | fixed | commit `16758a76` |
| IN-04 | info | fixed | commit `f2d32deb` |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
