---
phase: 116-position-roles-format-aware-translation
plan: 04
subsystem: verification
tags: [real-browser, real-database, futbold_demo, flyway-v16, csv-import, position-vocabulary, pitch-geometry]

requires:
  - phase: 116-position-roles-format-aware-translation
    provides: V16 and the fixed demo seed (116-01), confirm-time translation and the D-116-05 collision 400 (116-02), LW/RW as forwards, the LW-ST-RW order and the y 18 pitch arc (116-03)
provides:
  - Real-browser evidence for POS-09 (colour, order, pitch) on every named surface
  - Real-database evidence for V16 on futbold_demo, the fixed seed's load, the D-116-05 rollback, and IMPT-15/IMPT-16 end to end
affects: [116 verify-work / UAT]

actuals:
  tasks: 3
  commits: 1
plan_head_before: 08884ce69c60c44dcf89442d66939724f1a9e93a

tech-stack:
  added: []
  patterns:
    - "Phone width reached through a same-origin 390px iframe of /roster (real media queries, iframe innerWidth 386) after Chrome ignored a window resize"

key-files:
  created:
    - .planning/phases/116-position-roles-format-aware-translation/116-04-SUMMARY.md
  modified: []

key-decisions:
  - "No D-116-10 pitch nudge. No LW/RW dot visibly collides (circles clear on both surfaces at both widths), which is the UI-SPEC's nudge trigger. The plan's stricter bounding-rectangle truth fails for LW/LCM and RW/RCM, but no 1-2 point nudge can satisfy it (see Deviations)"
  - "Task 1 took branch a (futbold_demo absent): created, migrated V1-V16 on an empty schema, then seeded with the fixed seed"

requirements-completed: [IMPT-15, IMPT-16]

status: complete
---

# Phase 116 Plan 04: Real-browser and real-database verification Summary

**On a fresh futbold_demo at V16, LW/RW render as red forwards in LW, ST, RW order everywhere. The D-116-05 message wraps cleanly and leaves no row behind. The same SubTime rows save as CDM/LCB/RCB under 9v9 and as CM/LCB/RCB under 7v7, following the tournament selected at confirm. One must-have (pitch bounding rectangles never intersect) fails as written and goes to UAT.**

## Task 1: environment (branch a)

**Pre-plan state (verbatim):**

| Check | Result |
|---|---|
| `pg_isready -h localhost -p 5432` | `localhost:5432 - no response`; `brew services list`: `postgresql@16 none` |
| :8080 | no listener |
| :5173 | pid 88800 `node /Users/jaime/workspace/futbold/frontend/node_modules/.bin/vite`, parent 88758 `npm run dev`, cwd `frontend/`, no `VITE_`/`SPRING_` vars in its env. **Stopped by this plan** (restart command: `cd frontend && npm run dev`) |
| Verifier shell | no `SPRING_*`/`VITE_*` exported |
| Docker | 29.3.1 |

**This plan started Postgres** (`brew services start postgresql@16`), and stopped it again at the end.

**Real `futbold` dev DB version:** before `15`, after `15`. Read-only with `default_transaction_read_only=on`. V16 never ran there.

**futbold_demo probe:** `FATAL: database "futbold_demo" does not exist`. **Branch a.**

- `createdb -O futbold futbold_demo`, then `futbold_demo|futbold` (current_database, owner).
- Backend command, from `backend/`, as a one-shot prefix:
  `SPRING_DATASOURCE_URL='jdbc:postgresql://localhost:5432/futbold_demo' mvn spring-boot:run`
- Flyway log:
  ```
  FlywayExecutor : Database: jdbc:postgresql://localhost:5432/futbold_demo (PostgreSQL 16.13)
  DbMigrate      : Current version of schema "public": << Empty Schema >>
  DbMigrate      : Migrating schema "public" to version "16 - format aware position rewrite"
  DbMigrate      : Successfully applied 16 migrations to schema "public", now at version v16 (execution time 00:00.088s)
  FutboldApplication : Started FutboldApplication in 3.837 seconds
  ```
- `bash scripts/seed-demo.sh`, loaded at V16 (**the fixed seed's real-database load, branch a**):
  ```
  Seed applied to futbold_demo. Row counts:
  players: 13
  tournaments: 2
  matches: 5
  player_match_stats: 60
  match_events: 5
  ```
- After seeding, collision query 1 read `0`, and `player_match_position_minutes` held `164` rows (116-01's `rows=164`).
- Branch c's fail-loud boot did not happen: no old-seed database existed, so there was no collision pair to fail on.

Automated checks:
```
nine_v_nine_legacy_rows=0
DEMO_ON_V16_OK
pid=11878
backend up 401
frontend up 200
DATASOURCE_OK
```
(`DATASOURCE_OK` reads pid 11878's own environment for `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo` and asserts that the verifier shell exports nothing.)

## Task 2: colour, order and pitch (real Chrome, Claude-in-Chrome)

Logged in as manager at http://localhost:5173. Edited Nico Brandt (#9, id 9, previously `ST`) through the roster Edit dialog, adding LM, RM, LCM, CAM, RCM, LW and RW.

**Picker (Edit Player dialog), option order and classes. Selected state after adding:**
```
GK [bg-yellow-100 text-yellow-700 border-yellow-300]
LB, LCB, CB, RCB, RB [bg-blue-100 text-blue-700 border-blue-300]
CDM [bg-green-100 text-green-700 border-green-300]
LM [bg-green-500 text-white border-green-600]
CM [bg-green-100 text-green-700 border-green-300]
RM [bg-green-500 text-white border-green-600]
LCM, CAM, RCM [bg-green-500 text-white border-green-600]
LW [bg-red-500 text-white border-red-600]
ST [bg-red-500 text-white border-red-600]
RW [bg-red-500 text-white border-red-600]
```
Before selection, LW and RW read `[bg-red-100 text-red-700 border-red-300]` (the default state). Selected-state computed bg for LW/ST/RW: `oklch(0.637 0.237 25.331)` (red-500); for LM/RM: `oklch(0.723 0.219 149.579)` (green-500).

**Roster desktop Preferred column (Nico Brandt):**
`LM, RM, LCM, CAM, RCM` `[bg-green-100 text-green-700 border-green-300]`, then `LW, ST, RW` `[bg-red-100 text-red-700 border-red-300]`.

**Roster phone card stack** (`[data-testid=roster-cards]` in a 390px same-origin iframe, so iframe innerWidth is 386 and the stack's display is `block`):
`PREF | LM | RM | LCM | CAM | RCM | LW | ST | RW | ACTUAL | ST | CAM | CDM`. LM-RCM are green-100, with computed bg `oklch(0.962 0.044 156.743)`. LW/ST/RW are red-100, with computed bg `oklch(0.936 0.032 17.717)`.

**Player view /players/9, Stats tab:** the Preferred Positions row reads `LM RM LCM CAM RCM` (green-100) `LW ST RW` (red-100). Actual: `ST CAM CDM`.

**Trading card:**
- /players/9 card: `CDM, CAM, ST`.
- /players/3 (Adrian Vale), All Time: `LCB(34%), CB(16%), LM(26%), LCM(3%), LW(21%)`.

Both are canonical order (by vocabulary, not by %).

**Match stats editor /matches/2 (Riverbend Autumn Cup, 9v9), unused-position options:**
- Adrian Vale (holds CB, LM, LW): `GK,LB,LCB,RCB,RB,CDM,CM,RM,LCM,CAM,RCM,ST,RW`
- Theo Blackwood (holds RCB, RM, RW): `GK,LB,LCB,CB,RB,CDM,LM,CM,LCM,CAM,RCM,LW,ST`

Added through the editor's select and minute inputs only (no squad picker): LCM 8 to Adrian, and RCM 8 to Theo. Saved, then read back: `14|Theo Blackwood|RCB:42,RCM:8,RM:6,RW:12` and `15|Adrian Vale|CB:6,LCM:8,LM:12,LW:42`.

**/stats, All Time, Matrix header:**
`Player, GK, LCB, CB, RCB, CDM, LM, RM, LCM, CAM, RCM, LW, ST, RW`

**/stats Pitch, desktop** (the grid lays out 169.6px cards with 143.6px pitches):
```
Adrian Vale   LW top=18% left=16% fill=rgba(220, 38, 38, 0.55) rect=[436.3,1103,32.8x32.8]
   vs LM  top=47% rect=[436.6,1156.8,34.9x34.9] intersects=false
   vs LCM top=31% rect=[462.6,1131.3,25.4x25.4] intersects=true
Felix Amory   LW top=18% left=16% fill=rgba(220, 38, 38, 0.55) rect=[983.6,1105.5,27.7x27.7]
   vs LM  top=47% rect=[980.9,1156.4,35.8x35.8] intersects=false
Theo Blackwood RW top=18% left=84% fill=rgba(220, 38, 38, 0.55) rect=[717.4,1647.7,26.2x26.2]
   vs RM  top=47% rect=[715,1701.6,28.3x28.3] intersects=false
   vs RCM top=31% rect=[695.5,1673,24.8x24.8] intersects=true
circles: Adrian LW-LM dist 55.0 / radsum 33.9 clear; LW-LCM dist 33.5 / radsum 29.1 clear;
         Felix LW-LM 55.0 / 31.8 clear; Theo RW-RM 55.0 / 27.2 clear; RW-RCM 33.5 / 25.5 clear
ST dots (Nico Brandt, Otto Lindqvist): top=14% fill=rgba(220, 38, 38, 0.55)
```

**/stats Pitch, cards constrained to 168px** (142.0px pitch):
```
Adrian Vale   LW rect=[436.2,1102.8,32.4x32.4]  vs LM false   vs LCM [462.2,1130.8,25.1x25.1] true
Felix Amory   LW rect=[983.5,1105.3,27.4x27.4]  vs LM false
Theo Blackwood RW rect=[716.2,1643.2,25.9x25.9] vs RM false   vs RCM [694.5,1668.2,24.5x24.5] true
circles: Adrian LW-LCM dist 33.1 / radsum 28.8 clear; Theo RW-RCM 33.1 / 25.2 clear; all LM/RM clear
```

**Player page /players/3, Pitch tab, All Time:**
```
default (pitch 331.0px, outer 357.0px)
  LW  top 18% left 16% fill rgba(220, 38, 38, 0.55) rect [714.0,376.5,76.2x76.2]
  LCM top 31% left 32%                              rect [775.3,442.2,59.0x59.0]
  LM  top 47% left 17%                              rect [714.8,501.4,81.2x81.2]
  LW vs LM  rectIntersects false centreDist 127.4 radSum 78.7 circles clear
  LW vs LCM rectIntersects true  centreDist 77.7  radSum 67.6 circles clear
constrained to 168px
  LW rect [706.8,356.2,38.4x38.4]  LCM rect [737.7,389.4,29.8x29.8]  LM rect [707.2,419.4,41.0x41.0]
  LW vs LM  rectIntersects false centreDist 64.4 radSum 39.7 circles clear
  LW vs LCM rectIntersects true  centreDist 39.2 radSum 34.1 circles clear
```
Screenshots (outside the repo) show LW and LCM visibly separate: `scratchpad/screenshot-1791337720950-0.png` (/stats) and `scratchpad/screenshot-1791337788313-1.jpg` (player Pitch). The scratchpad is deleted at plan end, as the plan requires.

Automated: `NO_STRAY_EDITS_OK`. `git diff --quiet -- frontend/src/features/stats/PositionBreakdownTable.tsx` exits 0 (no nudge).

## Task 3: import flows (real app, file_upload tool)

Scratch CSVs went to the session scratchpad and were uploaded with the browser's file_upload tool, not the API. In-app setup:
- Player **Bartholomew Maximilian Featherstonehaugh-Worthington**: 52 characters, #99, id 14, preferred CM.
- Tournament **Seven-a-side Check**: League, 2026, squad size 7, id 3.

**Counts before the collision attempt:** `matches=5 import_log=0 collision=0`.

**Collision (E4, D-116-05).** Create mode, Seven-a-side Check, collision.csv, Upload & Preview (the row read MATCHED), then Confirm Import. The paragraph rendered:
> Position labels LB and LCB both map to LCB for Bartholomew Maximilian Featherstonehaugh-Worthington in this 7v7 match — remove one column from the CSV and re-import.

```
class: text-sm text-destructive
p scrollWidth 846 clientWidth 846 height 40.0 lineHeight 20px whiteSpace normal overflow visible textOverflow clip
dialog scrollWidth 894 clientWidth 894
doc scrollWidth 1728 innerWidth 1728
```
The text wraps to two lines with nothing clipped, and the dialog has no horizontal scroll. The only overflowing descendants are the Roster Player Select trigger's value span (`371/142`) and an `sr-only` span. Both are the existing Select's own value clipping, not the error paragraph. Backend log: `Resolved [...ResponseStatusException: 400 BAD_REQUEST "Position labels LB and LCB both map to LCB for Bartholomew ... re-import."]`. Screenshot: `scratchpad/collision-error.jpg`.

**Counts after:** `matches=5 import_log=0 collision=0`, identical, so the rollback held (T-116-05). Match id 6 was never visible, because its sequence value was consumed by the rolled-back insert. The next import got id 7.

**Tournament follows (criterion 4, IMPT-16), as performed:**
1. New Import, create mode, Seven-a-side Check, nine.csv, then Upload & Preview. The preview showed opponent "Format Check Nine", 10/07/2026, Bartholomew MATCHED.
2. Back. The file input then read "No file chosen", but the dialog kept the parsed file in state.
3. Switched the tournament to Northgate Spring League, then Upload & Preview again (a re-parse, same preview).
4. Confirm Import showed "Import complete. 1 player stat imported, 0 events recorded.", then View Match.
5. `/matches/7`, badge Northgate Spring League. Chips: **LCB 8, RCB 7, CDM 10, LCM 6, ST 9**.

**7v7 (IMPT-15):** New Import, Seven-a-side Check, seven.csv, Upload & Preview, Confirm. `/matches/8`, badge Seven-a-side Check. Chips: **LCB 8, RCB 7, CM 10, LCM 6, ST 9**. In both matches the chips read in canonical order.

**Read-back:**
```
Format Check Nine|9|CDM:10,LCB:8,LCM:6,RCB:7,ST:9
Format Check Seven|7|CM:10,LCB:8,LCM:6,RCB:7,ST:9
IMPORT_E2E_OK
NO_SCRATCH_IN_REPO_OK
```
Final demo counts: `matches=7 import_log=2`.

## End state

- Backend (pid 11878, futbold_demo) and Vite (pid 12072) are stopped. Nothing listens on 8080 or 5173.
- The original pre-plan Vite (pid 88800) was stopped and **not** restarted. Restart it with `cd frontend && npm run dev`.
- Postgres was started by this plan and **stopped again** (`postgresql@16 none`, `pg_isready` gets no response).
- futbold_demo is left in place for UAT. It holds the edits above: Nico's 8 preferred positions, the LCM/RCM minutes on match 2, player 14, tournament 3, and matches 7 and 8. Drop it after UAT per CLAUDE.md.
- `git status --porcelain` is clean apart from this SUMMARY and the planning-state files.

## Deviations from Plan

**1. Must-have truth "no LW/RW dot's bounding rectangle intersects an LCM/RCM/LM/RM dot's" FAILS as written. No nudge was applied, and this is routed to UAT.**

- LW vs LCM (Adrian Vale) and RW vs RCM (Theo Blackwood) rectangles intersect at the corner on /stats and the player Pitch view, at desktop width and at 168px.
- The circles are clear in every case. For example, the desktop centre distance is 33.5px against a radius sum of 29.1px, and the screenshots show visible separation.
- The UI-SPEC permits the nudge only "if a LW/RW dot visibly collides". That condition is not met.
- The rectangle criterion also cannot be met by any permitted nudge. Dot size is pure cqw (17-27) and positions are %, so the overlap test is width-invariant (it holds identically at 168px and 357px). LW (16, 18) to LCM (32, 31) is dx 16cqw. That is below the smallest possible half-sum of two diameters (17cqw), so the rectangles always overlap horizontally. Vertically, dy at y 18 is 17.3cqw, and even the full 2-point nudge (y 16, dy 20cqw) leaves Adrian's player-page rectangles intersecting (half-sum 67.6px against dy 66.2px).
- No source file changed. The UAT question is whether the rectangle wording should be read as "visible overlap" (which passes), or whether a geometry change beyond the UI-SPEC's 1-2 point allowance is wanted.

**2. Phone width came from an iframe, not a window resize.** `resize_window` to 606px left `innerWidth` at 1728, because the window did not resize. The roster phone stack was therefore read from a 390px same-origin iframe of `/roster`, which applies real media queries (iframe innerWidth 386, stack display `block`). That is a stronger signal than 99-04's container constraint. The pitch 168px checks used a container constraint as planned.

**3. Branch a, not c.** futbold_demo did not exist, so V16's fail-loud on old-seed collision pairs was not observed on a real database in this phase. The only evidence for D-116-04's abort-and-rollback remains the reasoning in 116-01 (Flyway runs a Postgres migration in one transaction). This is acceptable per the plan's branching. Branch a did exercise the fixed seed against a real database, at V16.

**4. Browser automation notes, no impact on results.** Ref-based clicks did not open Radix dialogs or tabs, so coordinate clicks or JS-dispatched pointer events were used. The picker buttons were toggled with element `.click()` inside the dialog. Two JS reads were blocked by the extension's output filter (cookie-like `key=value;` text) and were re-run with neutral formatting. One of the blocked calls had already applied the 168px card constraint, so the first "desktop" circle reading was discarded and re-measured after removing the constraint. The values above are the clean re-measurements.

## Flagged assumptions carried forward for UAT

- **Pitch rectangle criterion** (Deviation 1): needs an operator reading.
- **futbold_demo was created fresh**, so no Phase 98/99 hand-made state existed to lose. The FLAGGED re-seed loss did not occur.
- **D-116-05 zero-minute interpretation** (from 116-02): collision.csv's zero columns (RB, CM) did not collide, as designed.
- **Fail-loud on a real database** was not exercised (Deviation 3).
- **Rollback is proven at the row-count level** (matches/import_log unchanged). The consumed sequence value (id 6) is the expected Postgres behaviour.

## Self-Check: PASSED
