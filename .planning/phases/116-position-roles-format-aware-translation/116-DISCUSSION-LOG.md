# Phase 116: Position Roles & Format-Aware Translation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-05
**Phase:** 116-position-roles-format-aware-translation
**Areas discussed:** Translation site, V16 + import collisions, 11v11 / null squad size, LW/RW on the pitch

---

## Translation site

| Option | Description | Selected |
|--------|-------------|----------|
| At confirm | Parse returns raw labels; confirm translates via the match's tournament squad_size; supersedes D-96-03 | ✓ |
| At parse, re-parse on change | Keep D-96-03; parse takes tournamentId; re-parse risks losing manual mappings | |
| In the frontend | Duplicate the map in TS, translate when building the confirm payload | |

| Option | Description | Selected |
|--------|-------------|----------|
| One site | All SubTime label translation (incl. LF/RF) in one function of (label, squadSize) | ✓ |
| Keep LF/RF at parse | Split format-independent and format-dependent translation | |

| Option | Description | Selected |
|--------|-------------|----------|
| No, keep as-is | Preview keeps showing no position labels | ✓ |
| Show translated positions | Preview shows translated positions, live with tournament choice | |

---

## V16 + import collisions

| Option | Description | Selected |
|--------|-------------|----------|
| Sum into one row | Merge LB minutes into the existing LCB row | |
| Fail the migration | Plain UPDATE; PK violation aborts V16 | |
| Pre-check, then decide | Read-only prod count first; zero → plain UPDATE | ✓ |

| Option | Description | Selected |
|--------|-------------|----------|
| Sum, same as V16 | Merge minutes per translated code on import | |
| Reject with a 400 | Confirm fails naming both labels | ✓ |

---

## 11v11 / null squad size

| Option | Description | Selected |
|--------|-------------|----------|
| Exclude 11v11 | V16 and import only touch squad_size 7 and 9 | ✓ |
| Every format, literally | Rewrite LB/RB everywhere per POS-10 text | |

**Notes:** Operator added that the new 9v9 1-3-2-3 formation will have real LB/RB — recorded as a
forward constraint on Phase 117 (formation-keyed map).

Null squad size: operator asked whether the question meant past tournaments or new imports, then
asked whether squad size should instead be calculated from the lineup ("the only thing that's new in
this milestone should be the squad formation"). Clarified that format is already stored per
tournament and lineup-counting fails on short-handed games.

| Option | Description | Selected |
|--------|-------------|----------|
| No, use tournament size | No tournament mixes formats; read squad_size, null → 7 defensively | ✓ |
| Yes, derive from lineup | Count starters per match | |

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, all 1-2-1-2-2-1 | V16 rewrites all 9v9 history unconditionally | ✓ |
| Some were 1-3-2-3 | Need a way to tell them apart | |
| Not sure | Add a per-match 9v9 listing to the pre-check | |

---

## LW/RW on the pitch

| Option | Description | Selected |
|--------|-------------|----------|
| Same line as ST | LW/RW at y=14 beside ST; order falls out of geometry | |
| Keep y=24, band in order | No visual move; banding over a 10-unit gap | |
| Slight arc (y≈18) | Wingers slightly behind ST; order needs banding | ✓ |

---

## Claude's Discretion

- Translation function shape/home; V16 SQL details; migration-IT fixtures; browser-verification data
  (D-99-10 precedent); 400 message wording.

## Deferred Ideas

- Manual stats editor offering CM/LB/RB in 9v9.
- Showing positions in the import preview.
