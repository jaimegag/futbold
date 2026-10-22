# Requirements: Futbold

**Defined:** 2026-10-17
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v6.0 Requirements

Requirements for milestone v6.0 Roster Rework, Residuals & Railway Off. Each maps to one roadmap phase.

### Preferred Positions Removal

- [x] **POS-12**: A manager can add or edit a player without choosing any positions — the "Main positions" field is gone from the player form
- [x] **POS-13**: Preferred positions no longer appear on `/roster` (desktop table and mobile card stack) or in the player view's Stats tab, and the player API no longer returns a `positions` field
- [x] **POS-14**: Existing preferred-position data is exported to a local file, then Flyway V18 drops the `player_positions` table; the app boots on V18 and both backend and frontend suites pass

### Roster

- [x] **ROST-19**: "Actual Positions" badges carry the GK/DEF/MID/FWD group color coding that preferred positions used to have
- [x] **ROST-20**: Row actions are labeled text pills (Edit, Deactivate or Reactivate, Get Link, Delete) instead of icon buttons, and the mobile card stack still fits at 360px with no horizontal scroll
- [x] **ROST-21**: The Actions header is centered over the action pills
- [x] **ROST-22**: A sortable "Last appeared" column shows the date of the player's most recent match, blank for a player who has never played
- [x] **ROST-23**: A season tag shows the season of the earliest tournament the player was in a squad for, blank until their first squad
- [x] **ROST-24**: A deactivated player's name cannot be reached by keyboard — it is not in the tab order and is not exposed as a link
- [x] **ROST-25**: Each player's "Actual Positions" badges are computed from their own last season played (the latest season in which they have recorded minutes), not from all time

### Railway Off

- [x] **OPS-21**: A teardown runbook (`docs/RAILWAY-TEARDOWN.md`) covers deleting the Railway project, its services and its Postgres, removing the `RAILWAY_TOKEN` GitHub secret, downgrading or cancelling the plan so cost reaches $0, and how to restart later
- [x] **OPS-22**: The teardown runbook deletes the Railway project through the Railway dashboard, which asks for the project name, and removes the `RAILWAY_TOKEN` GitHub secret with one `gh secret delete` command; no teardown script is shipped, since the operator has no Railway CLI installed (amended at Phase 125 discuss, 2026-10-19)
- [x] **OPS-23**: `ci-railway.yml`, `docs/RAILWAY-SETUP.md`, README and CLAUDE.md describe Railway as paused, with Cloud Run as the only live deploy target

### Residuals

- [x] **IMPT-21**: When a 9v9 CSV is attached to a match in a 7v7 tournament, the refusal message tells the operator to use a 9v9 tournament's match (120 IN-01)
- [x] **TEST-27**: A confirm-level test again proves a NULL squad size is treated as 7, by adding `null` to an existing parameterized case rather than a new test (120 IN-02)
- [x] **CARD-27**: When the trading card ranks positions for its tiers, a rounded-percentage tie is broken by raw minutes before pitch order, so a position with fewer minutes cannot take the primary tier (121 IN-02)
- [x] **MATCH-16**: A tournament's squad size can be edited only while it has no matches; once it has one, the Edit form shows squad size read-only with a note ("Squad size is fixed once matches exist — delete the matches to change it") and the backend refuses a changed size with 409 (closes the v5.9 `matches.all` cache window and leftover-formation residuals)
- [x] **TEST-28**: A committed test covers a Get Link Regenerate that fails within the same session (v5.9, Phase 119)
- [x] **DOC-29**: The position-mapping doc's two 11v11 sentences are reworded, and IMPT-15's 1-3-2-3 LB/RB carve-out is written down
- [x] **DOC-30**: The four archived SUMMARY files that use the `requirements-addressed` key use `requirements-completed` instead, so `summary-extract` reads them

## Future Requirements

None carried. SEED-001 (GCP identity history scrub) stays dormant until the repo leaves private.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Photo-missing marker on the roster | The initials avatar already makes a missing photo obvious (operator, 2026-10-17) |
| Share-link status on the roster | Not useful enough to earn a column (operator, 2026-10-17) |
| Manager notes / unavailable flag | Offered at scoping, not selected |
| Re-translating existing match positions after a squad-size change | MATCH-16 removes the edit path instead; a wrong size on a tournament with matches is fixed by delete and recreate |
| Deleting the Railway repo artifacts | Kept dormant and marked paused so a restart needs no rebuild (operator, 2026-10-17) |
| Exporting Railway Postgres before teardown | Cloud SQL holds the real data (operator, 2026-10-17) |
| Podium toggle label-in-name (WCAG 2.5.3) | Declined in v5.4 with a recorded reason (D-04); removed from the carried list |
| Phase 121 one-row headroom (5px on macOS system-ui, A-04) | Closed by record: measured and passed in a real browser at UAT |
| 116 IN-04 (V16 collision pre-check measured on prod only) | Closed by record: the pre-check fails loudly by design |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| POS-12 | Phase 123 | Complete |
| POS-13 | Phase 123 | Complete |
| POS-14 | Phase 123 | Complete |
| ROST-19 | Phase 124 | Complete |
| ROST-20 | Phase 124 | Complete |
| ROST-21 | Phase 124 | Complete |
| ROST-22 | Phase 124 | Complete |
| ROST-23 | Phase 124 | Complete |
| ROST-24 | Phase 124 | Complete |
| ROST-25 | Phase 127 | Complete |
| OPS-21 | Phase 125 | Complete |
| OPS-22 | Phase 125 | Complete |
| OPS-23 | Phase 125 | Complete |
| IMPT-21 | Phase 126 | Complete |
| TEST-27 | Phase 126 | Complete |
| CARD-27 | Phase 126 | Complete |
| MATCH-16 | Phase 126 | Complete |
| TEST-28 | Phase 126 | Complete |
| DOC-29 | Phase 126 | Complete |
| DOC-30 | Phase 126 | Complete |

**Coverage:**
- v6.0 requirements: 20 total
- Mapped to phases: 20
- Unmapped: 0

---
*Requirements defined: 2026-10-17*
*Last updated: 2026-10-19 after amending OPS-22 at Phase 125 discuss (no Railway CLI, no script)*
