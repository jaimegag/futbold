# Phase 96: Position Vocabulary & Import Translation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-15
**Phase:** 96-Position Vocabulary & Import Translation
**Areas discussed:** Historical LF/RF rows, Where translation happens, LCM/RCM placement, Unknown position codes

All four offered gray areas were selected for discussion.

---

## Historical LF/RF rows

**Q1 — Does the production database actually hold LF/RF position-minute rows today?**

| Option | Description | Selected |
|--------|-------------|----------|
| Yes — 9v9 already imported | Rows sitting in `player_match_position_minutes` now | |
| No — all imports are 7v7 | Matches local dev; LF/RF only from future imports | ✓ |
| Not sure — help me check | Claude supplies a read-only counts-only psql query | |

**User's choice:** No — all imports are 7v7
**Notes:** Local dev independently corroborates — `player_match_position_minutes` holds only `GK`, `LB`, `RB`, `CM`, `LM`, `RM`, `ST`.

**Q2 — Given prod has no LF/RF rows, does Phase 96 still ship a V16 backfill migration?**

| Option | Description | Selected |
|--------|-------------|----------|
| Yes — V16 as insurance | ~4 lines mirroring V14's shape, documented as a verified no-op | |
| No migration — forward-only | Translate new imports only; V16 stays free for a future phase | ✓ |
| Yes, and guard it | V16 plus an anti-reentry assertion | |

**User's choice:** No migration — forward-only
**Notes:** Claude flagged that the V7/V14 precedent is weaker than it looks — those renamed codes that *had been* valid vocabulary (`LWB`/`RWB` were in the enum), whereas `LF`/`RF` were never valid and can only arrive via the unvalidated import path. Claude also noted the "guard it" option would likely be red-flagged by CLAUDE.md calibration rule 1, since re-entry requires deliberately removing the translation layer.

---

## Where translation happens

**Q1 — Where should the LF→LCM / RF→RCM translation live?**

| Option | Description | Selected |
|--------|-------------|----------|
| Write time (`CsvImportService:246`) | Translate when building `PlayerMatchPositionMinute`; respects the `PositionMinuteRaw` naming | |
| Parse time (`CsvParser:135`) | Translate as header cells are read; one chokepoint for the whole chain | |
| Own translator, called once | A named testable unit invoked from one of the above | |
| **Preview-DTO build (`CsvImportService:154`)** | **Surfaced during the discussion, not in the original option set** | ✓ |

**User's choice:** `CsvImportService.java:154` (the preview-DTO build)
**Notes:** The user did not pick from the original three, instead asking for the pros and cons of write time vs parse time. Working through that comparison surfaced the decisive fact — position labels **round-trip through the browser** (`/api/import/parse` → browser → `ConfirmRequest` → write at `:246`), so the write does not read parser output directly. That made a third site, the preview-DTO build at `:154`, dominate both originals: the parser stays verbatim (preserving the `PositionMinuteRaw` contract *and* keeping the `:183-185` error message naming the code the manager's own file contains), while a single edit carries translated codes to browser, confirm payload and DB.

Rejection rationale recorded: parse time would make a malformed-9v9 error report `LCM`, a code absent from the user's file; write time would let the manager preview and confirm `LF`/`RF` while the DB stored `LCM`/`RCM`.

---

## LCM/RCM placement

**Q1 (first attempt) — pitch placement.** No option selected. User note: *"and make LM and RM wider than LCM and RCM."*

**Process note — Claude's error.** The ASCII preview art was misleading: because `LCM` is three characters and `LM` is two, the art made `LCM`/`RCM` appear to sit *outside* `LM`/`RM`. The actual coordinates were already the opposite (`LM`/`RM` at x=17/83 vs every `LCM`/`RCM` candidate at 32/68, 30/70 or 26/74), so the user's constraint was satisfied by all three options. Claude acknowledged the defect and re-presented with the width relationship made explicit.

**Q1 (re-asked) — Where should LCM/RCM sit on the pitch diagram?**

| Option | Description | Selected |
|--------|-------------|----------|
| Flank CAM on one line | `LCM [32,31]`, `RCM [68,31]`; mirrors the back three's 34/50/66 | ✓ |
| Own band below CAM | `LCM [30,38]`, `RCM [70,38]`; never 3 circles on one line | |
| Flank CAM, wider | `LCM [26,31]`, `RCM [74,31]`; more headroom, crowds LW/RW | |

**User's choice:** Flank CAM on one line
**Notes:** Claude flagged that Phase 98's STAT-17 will enlarge these circles on phones, making a shared line a mild crowding risk — but that the back three (`LCB/CB/RCB` at 34/50/66) already ships in exactly that shape, so it is precedent rather than a new risk.

**Q2 — Where do LCM/RCM go in the two ordered lists (`COLUMN_RANK` and canonical `POSITIONS`)?**

| Option | Description | Selected |
|--------|-------------|----------|
| Flank CAM (matches pitch) | `LM, CDM, CM, LCM, CAM, RCM, RM` — reads left-to-right like the pitch | ✓ |
| Pair after CAM | `LM, CDM, CM, CAM, LCM, RCM, RM` — CAM unmoved, new codes appended | |

**User's choice:** Flank CAM (matches pitch)
**Notes:** Claude noted that for a player with no `LCM`/`RCM` minutes the rendered column order is identical under either option, since the matrix renders only positions actually present — so minimal-diff was not a real differentiator and the choice was purely about the reading order. Badge group (`mid`/green) was not asked: already locked by REQUIREMENTS.md POS-07.

---

## Unknown position codes

**Q1 — After LF/RF are translated, what should happen to any OTHER unrecognized code from a CSV?**

| Option | Description | Selected |
|--------|-------------|----------|
| Stay permissive | Translate the two known codes, change nothing else | ✓ |
| Reject with a descriptive 400 | Validate headers against the vocabulary, fail loudly | |
| Accept, but fix the editor | Permissive import, but make `saveStats` tolerate unknown codes | |

**User's choice:** Stay permissive
**Notes:** Claude surfaced the argument *for* rejecting — v3.4's IMPT-11/IMPT-12 established a posture of turning malformed-CSV paths into descriptive 400s — but set against it that the repo has never captured a real 9v9 SubTime file (its only fixture is 7v7, header `GK,CB,LM,RM,ST`), so a strict check risks blocking an import over an unanticipated code. Recorded as residual R-96-01 in CONTEXT.md: a stored unknown code still 400s the manual stats editor via `StatsService.java:64`.

**Q2 — Can you supply a real 9v9 SubTime CSV export as the test fixture?**

| Option | Description | Selected |
|--------|-------------|----------|
| Yes — I have one | Real export proves the actual header SubTime emits | ✓ |
| No — synthesize one | Hand-build from the 7v7 fixture | |
| Not sure — I'd have to check | Note as open item, default to synthesizing | |

**User's choice:** Yes — I have one
**Notes:** Recorded in CONTEXT.md as an **Open Prerequisite**: obtain the file before planning. If its header carries codes beyond `LF`/`RF`, the two-entry mapping (D-96-04) and IMPT-13's wording must both be revisited.

---

## Closing check

Asked which gray areas remained unclear, with the alternative of exploring further areas (e.g. how the 16-code vocabulary interacts with `tournaments.squad_size`, or which of the three `POSITIONS`-order consumers need test coverage). User selected **"I'm ready for context."**

---

## Post-discussion: CSV fixture (prerequisite resolution)

The operator supplied the real 9v9 export (`local/Home-Ironbound-09132026_2.csv`), discharging the
open prerequisite. Its canonical header carries `GK,LB,RB,LM,CM,RM,LF,RF,ST` — confirming `LF`/`RF`
as the only out-of-vocabulary codes, so the two-entry mapping stood unchanged.

**Operator correction, and a Claude error worth recording.** Claude initially reported the `Number`
column in the detail-block header as a 9v9-vs-7v7 structural difference and flagged it as a parsing
risk. The operator corrected this: the `Number` column is a **SubTime version** difference,
orthogonal to squad size, and they had already imported 7v7 files carrying it. They supplied
`local/GreenAsphalt.csv` (7v7, current format, `Number` present) as evidence. Claude had reached the
wrong conclusion by comparing against the only available sample — the committed `test-game.csv` —
without a second data point. The correction surfaced a finding neither party started with: the
committed fixture is an **older SubTime format**, so the repo had **zero** coverage of the format
SubTime emits today.

**Q — How should the 9v9 CSV become the committed IMPT-13 test fixture?**

| Option | Description | Selected |
|--------|-------------|----------|
| Anonymize the 9v9 file | Fabricated names/opponent/date, structure preserved; closes 9v9 coverage | |
| Anonymize both files | Also refresh `test-game.csv` from the real 7v7 export — closes the coverage gap on both axes and removes the real first names already committed; wider than Phase 96's stated scope | ✓ |
| Commit the 9v9 file verbatim | Simplest; permanently adds minors' names, jersey numbers, opponent and date to git history | |

**User's choice:** Anonymize both files
**Notes:** Recorded as D-96-09/D-96-10 with an explicit **scope note** — refreshing `test-game.csv`
is not in the ROADMAP entry or REQUIREMENTS.md, and neither was edited to match. Blast radius was
measured before recording, not estimated: one consuming file (`CsvParserTest.java`), fixture-keyed
assertions confined to `:27-140`, inline-synthetic error-path tests from `:144` unaffected, no IT or
service test involved. Two coverage facts carried forward — the 9v9 export has no opponent goals, so
`parseOppGoal` must stay covered by the refreshed 7v7 fixture (which has nine); and the real 7v7
export is better fixture material than the committed one, having two players sharing a first name
and an empty `Number` cell. One question was deliberately left open for the planner rather than
resolved here: whether the anonymized fixture preserves or normalizes the `Jasper.S` / `Jasper. S`
spelling inconsistency in the real 9v9 file.

---

## Claude's Discretion

- Exact home of the two-entry mapping constant (inline vs. a small named unit) — implementation detail for the planner.
- Updating the stale "14-code"/"Fourteen" wording at the four sites identified during the codebase scout.

## Deferred Ideas

- **Show position labels in the CSV import preview**, so the manager can watch `LF` become `LCM` before confirming. The preview renders no position labels today, so this is a new capability rather than a clarification — its own phase.

## Todos Reviewed, Not Folded

- `2026-09-14-tradingcard-tournament-filter-auth-divergence.md` (matched 0.9) — already scoped to Phase 98 as CARD-20.
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` (matched 0.6) — unrelated gsd-core tooling monitor.
