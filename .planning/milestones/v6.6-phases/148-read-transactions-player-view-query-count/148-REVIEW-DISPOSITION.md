---
phase: 148
review: 148-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "Import-log label depends on the JVM default locale, and the new unit test assumes it is English"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "The per-match event grouping that PERF-01 introduced has no committed test that would catch a regression"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "Impossible-state guard — `.distinct()` on the player's match ids"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "The empty case in the regression IT does not check that its status PATCH succeeded"
---

# Phase 148: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | `a28b9019` (red-checked: `ImportLogServiceTest` under `-Duser.language=es` failed with `mar 10` before the fix, passed after) |
| WR-02 | warning | fixed | `e58e90a1` (new `PlayerViewServiceTest`, red-checked against a swapped grouping key and a removed involvement filter; no query-count assertion, per D-12) |
| IN-01 | info | fixed | `b49b2f52` (`UNIQUE (match_id, player_id)` on `player_match_stats` confirmed in V1, not dropped later) |
| IN-02 | info | fixed | `5cb53e1c` |

One review round (review at `3bd5c895`). Fixer pass: `148-REVIEW-FIX.md` (`40ec5e6b`). Rule 2(b) of CLAUDE.md: all findings fixed in-phase; no residuals.
Post-fix gate: `./mvnw -B verify` BUILD SUCCESS (217 surefire, 130 failsafe, 0 failures).
