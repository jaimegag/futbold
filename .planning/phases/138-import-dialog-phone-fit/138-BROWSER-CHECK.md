# Phase 138 — Browser Check (IMPT-22, IMPT-23)

## Setup

- HEAD measured: `9b6f7fa6` (all phase fixes, including the code review WR-01 gutter fix). Earlier sets: pre-fix rows on `8c0f43f6` plus the uncommitted backend fix; the superseded set on `3c5fa427`+`33f90e78`.
- Backend: pid 97215 on :8080 (pid 89349 for the earlier sets), started with a one-shot prefix. `ps eww -p 97215` carried:
  `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo`
- Vite: pid 97465 on :5173, `npm --prefix frontend run dev` started by the interactive session; stopped at teardown.
- Method: one Claude-in-Chrome tab; each width is a same-origin iframe (border 0) loading `/import` at 1280x900, 390x844 and 360x800. Measured `contentWindow.innerWidth`: 1280, 390, 360. The harness was loaded into each iframe realm by a script tag. Radix selects were driven by dispatched pointer events.
- Dataset (synthetic `futbold_demo`, counts only): 14 CSV rows, MATCHED 5, AMBIGUOUS 1, UNRECOGNIZED 8; one 51-character CSV name with a 38-letter unbroken token; one 45-character player name; one 40-character tournament name; match 5 a re-import with 2 CSV_IMPORT and 10 MANUAL stats, stored score different from the CSV score.
- Picks, pass A (create): one UNRECOGNIZED row to a player (the 45-character one), the AMBIGUOUS row to a player, the 51-character-name UNRECOGNIZED row to Guest, one MATCHED row to Skip. Pass B (attach): the AMBIGUOUS row to a player, the rest left as matched.
- Login: the setup task signed in with one `POST /api/auth/login` (curl, manager credentials from application.yml defaults, never written to a file); the tab reused that session cookie. No password entered in the browser.
- M fields:
  - width: iframe innerWidth
  - step: upload / preview / warning, from the dialog buttons
  - pageOverX: page scrollWidth minus clientWidth
  - list: open listbox edges vs the viewport, option count, options whose text spills (null when closed)
  - formation, hasDate, conflict: presence of the Formation field, the date input and the Keep existing button
  - dlg.w, dlg.overX: dialog width and horizontal scroll overflow
  - dlg.leftOut/rightOut/topOut/bottomOut: dialog edges past the viewport
  - dlg.overflowY, dlg.scrollsY: computed overflow-y and whether it scrolls
  - dlg.out: visible elements outside the dialog content box; dlg.spill: non-ellipsis elements whose text overflows
  - dlg.ellipsized, ellLong, ellDisplays, ellOnButton: ellipsized elements, those with 40+ characters, their computed display, those that are a BUTTON
  - dlg.innerScroll: inner vertical scroll boxes that scroll
  - cards: shown, n, oneTrigger, metaOk, badgeOut, badgeClipped, nameEll, nameLinesMax, trigDelta
  - table: shown, cols, trigW (trigger widths), maxH
  - foot: footer button count and their max overshoot after scrolling the dialog to the bottom

## Pre-fix measurements

Four rows failed on the first walk (`horizontal overflow`). 1280 list-open/preview/conflict: the name-matching table was 868px wide in an 844px box because TableCell is `whitespace-nowrap` and the 51-character CSV name could not wrap. 360 upload: the `w-fit` Tournament trigger was 320px in a 310px content box with the 40-character name. Fixed in `3c5fa427` (rule 2(b)), with three red-checked regression tests.

| Width | State | M line |
|-------|-------|--------|
| 1280 | pre-fix-list-open | {"width":1280,"step":"preview","pageOverX":0,"list":{"leftOut":-755.7,"rightOut":-144.6,"topOut":-453,"bottomOut":-10,"opts":14,"optSpill":0},"formation":false,"hasDate":true,"conflict":false,"dlg":{"w":896,"overX":0,"leftOut":-192,"rightOut":-192,"topOut":-169,"bottomOut":-169,"overflowY":"auto","scrollsY":false,"out":41,"spill":1,"ellipsized":1,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":1},"cards":{"shown":false,"n":0,"oneTrigger":0,"metaOk":0,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":0,"trigDelta":0},"table":{"shown":true,"cols":5,"trigW":[192],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 1280 | pre-fix-preview | {"width":1280,"step":"preview","pageOverX":0,"list":null,"formation":false,"hasDate":true,"conflict":false,"dlg":{"w":896,"overX":0,"leftOut":-192,"rightOut":-192,"topOut":-187,"bottomOut":-187,"overflowY":"auto","scrollsY":false,"out":41,"spill":1,"ellipsized":2,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":1},"cards":{"shown":false,"n":0,"oneTrigger":0,"metaOk":0,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":0,"trigDelta":0},"table":{"shown":true,"cols":5,"trigW":[192],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 1280 | pre-fix-conflict | {"width":1280,"step":"preview","pageOverX":0,"list":null,"formation":false,"hasDate":false,"conflict":true,"dlg":{"w":896,"overX":0,"leftOut":-192,"rightOut":-192,"topOut":-155,"bottomOut":-155,"overflowY":"auto","scrollsY":false,"out":41,"spill":1,"ellipsized":1,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":1},"cards":{"shown":false,"n":0,"oneTrigger":0,"metaOk":0,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":0,"trigDelta":0},"table":{"shown":true,"cols":5,"trigW":[192],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 360 | pre-fix-upload | {"width":360,"step":"upload","pageOverX":0,"list":null,"formation":true,"hasDate":false,"conflict":false,"dlg":{"w":360,"overX":0,"leftOut":0,"rightOut":0,"topOut":-150,"bottomOut":-150,"overflowY":"auto","scrollsY":false,"out":1,"spill":2,"ellipsized":0,"ellLong":0,"ellDisplays":[],"ellOnButton":0,"innerScroll":0},"cards":null,"table":null,"foot":{"n":2,"out":0}} |

A third defect blocked the attach pass before any row could be measured: attach-mode parse of a re-import with MANUAL stats returned 500 (`LazyInitializationException`). Fixed in `33f90e78` with `CsvImportReimportParseIT` (red-checked).

## Superseded measurements (before WR-01)

The first post-fix walk (`3c5fa427`+`33f90e78`) passed all fifteen rows, but with the dialog edge to edge on phones (`dlg.w` 390/360, `leftOut` 0): `max-w-4xl` had displaced the primitive gutter. Code review WR-01 caught it and `9b6f7fa6` fixed it, so these rows no longer describe what ships.

| Width | State | M line |
|-------|-------|--------|
| 1280 | pre-WR01-upload | {"width":1280,"step":"upload","pageOverX":0,"list":null,"formation":true,"hasDate":false,"conflict":false,"dlg":{"w":896,"overX":0,"leftOut":-192,"rightOut":-192,"topOut":-230,"bottomOut":-230,"overflowY":"auto","scrollsY":false,"out":0,"spill":0,"ellipsized":0,"ellLong":0,"ellDisplays":[],"ellOnButton":0,"innerScroll":0},"cards":null,"table":null,"foot":{"n":2,"out":0}} |
| 1280 | pre-WR01-list-open | {"width":1280,"step":"preview","pageOverX":0,"list":{"leftOut":-731.9,"rightOut":-168.4,"topOut":-453,"bottomOut":-10,"opts":14,"optSpill":0},"formation":false,"hasDate":true,"conflict":false,"dlg":{"w":896,"overX":0,"leftOut":-192,"rightOut":-192,"topOut":-169,"bottomOut":-169,"overflowY":"auto","scrollsY":false,"out":0,"spill":0,"ellipsized":1,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":1},"cards":{"shown":false,"n":0,"oneTrigger":0,"metaOk":0,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":0,"trigDelta":0},"table":{"shown":true,"cols":5,"trigW":[192],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 1280 | pre-WR01-preview | {"width":1280,"step":"preview","pageOverX":0,"list":null,"formation":false,"hasDate":true,"conflict":false,"dlg":{"w":896,"overX":0,"leftOut":-192,"rightOut":-192,"topOut":-187,"bottomOut":-187,"overflowY":"auto","scrollsY":false,"out":0,"spill":0,"ellipsized":2,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":1},"cards":{"shown":false,"n":0,"oneTrigger":0,"metaOk":0,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":0,"trigDelta":0},"table":{"shown":true,"cols":5,"trigW":[192],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 1280 | pre-WR01-conflict | {"width":1280,"step":"preview","pageOverX":0,"list":null,"formation":false,"hasDate":false,"conflict":true,"dlg":{"w":896,"overX":0,"leftOut":-192,"rightOut":-192,"topOut":-155,"bottomOut":-155,"overflowY":"auto","scrollsY":false,"out":0,"spill":0,"ellipsized":1,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":1},"cards":{"shown":false,"n":0,"oneTrigger":0,"metaOk":0,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":0,"trigDelta":0},"table":{"shown":true,"cols":5,"trigW":[192],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 1280 | pre-WR01-warning | {"width":1280,"step":"warning","pageOverX":0,"list":null,"formation":false,"hasDate":false,"conflict":false,"dlg":{"w":896,"overX":0,"leftOut":-192,"rightOut":-192,"topOut":-227,"bottomOut":-227,"overflowY":"auto","scrollsY":false,"out":0,"spill":0,"ellipsized":0,"ellLong":0,"ellDisplays":[],"ellOnButton":0,"innerScroll":0},"cards":null,"table":null,"foot":{"n":2,"out":0}} |
| 390 | pre-WR01-upload | {"width":390,"step":"upload","pageOverX":0,"list":null,"formation":true,"hasDate":false,"conflict":false,"dlg":{"w":390,"overX":0,"leftOut":0,"rightOut":0,"topOut":-172,"bottomOut":-172,"overflowY":"auto","scrollsY":false,"out":0,"spill":0,"ellipsized":0,"ellLong":0,"ellDisplays":[],"ellOnButton":0,"innerScroll":0},"cards":null,"table":null,"foot":{"n":2,"out":0}} |
| 390 | pre-WR01-list-open | {"width":390,"step":"preview","pageOverX":0,"list":{"leftOut":-36,"rightOut":0,"topOut":-401,"bottomOut":-10,"opts":14,"optSpill":0},"formation":false,"hasDate":true,"conflict":false,"dlg":{"w":390,"overX":0,"leftOut":0,"rightOut":0,"topOut":-16,"bottomOut":-16,"overflowY":"auto","scrollsY":true,"out":0,"spill":0,"ellipsized":1,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":0},"cards":{"shown":true,"n":14,"oneTrigger":14,"metaOk":14,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":3,"trigDelta":0},"table":{"shown":false,"cols":5,"trigW":[],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 390 | pre-WR01-preview | {"width":390,"step":"preview","pageOverX":0,"list":null,"formation":false,"hasDate":true,"conflict":false,"dlg":{"w":390,"overX":0,"leftOut":0,"rightOut":0,"topOut":-16,"bottomOut":-16,"overflowY":"auto","scrollsY":true,"out":0,"spill":0,"ellipsized":1,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":0},"cards":{"shown":true,"n":14,"oneTrigger":14,"metaOk":14,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":3,"trigDelta":0},"table":{"shown":false,"cols":5,"trigW":[],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 390 | pre-WR01-conflict | {"width":390,"step":"preview","pageOverX":0,"list":null,"formation":false,"hasDate":false,"conflict":true,"dlg":{"w":390,"overX":0,"leftOut":0,"rightOut":0,"topOut":-16,"bottomOut":-16,"overflowY":"auto","scrollsY":true,"out":0,"spill":0,"ellipsized":1,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":0},"cards":{"shown":true,"n":14,"oneTrigger":14,"metaOk":14,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":3,"trigDelta":0},"table":{"shown":false,"cols":5,"trigW":[],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 390 | pre-WR01-warning | {"width":390,"step":"warning","pageOverX":0,"list":null,"formation":false,"hasDate":false,"conflict":false,"dlg":{"w":390,"overX":0,"leftOut":0,"rightOut":0,"topOut":-147,"bottomOut":-147,"overflowY":"auto","scrollsY":false,"out":0,"spill":0,"ellipsized":0,"ellLong":0,"ellDisplays":[],"ellOnButton":0,"innerScroll":0},"cards":null,"table":null,"foot":{"n":2,"out":0}} |
| 360 | pre-WR01-upload | {"width":360,"step":"upload","pageOverX":0,"list":null,"formation":true,"hasDate":false,"conflict":false,"dlg":{"w":360,"overX":0,"leftOut":0,"rightOut":0,"topOut":-150,"bottomOut":-150,"overflowY":"auto","scrollsY":false,"out":0,"spill":0,"ellipsized":1,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":0},"cards":null,"table":null,"foot":{"n":2,"out":0}} |
| 360 | pre-WR01-list-open | {"width":360,"step":"preview","pageOverX":0,"list":{"leftOut":-24.6,"rightOut":0,"topOut":-379,"bottomOut":-10,"opts":14,"optSpill":0},"formation":false,"hasDate":true,"conflict":false,"dlg":{"w":360,"overX":0,"leftOut":0,"rightOut":0,"topOut":-16,"bottomOut":-16,"overflowY":"auto","scrollsY":true,"out":0,"spill":0,"ellipsized":1,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":0},"cards":{"shown":true,"n":14,"oneTrigger":14,"metaOk":14,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":3,"trigDelta":0},"table":{"shown":false,"cols":5,"trigW":[],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 360 | pre-WR01-preview | {"width":360,"step":"preview","pageOverX":0,"list":null,"formation":false,"hasDate":true,"conflict":false,"dlg":{"w":360,"overX":0,"leftOut":0,"rightOut":0,"topOut":-16,"bottomOut":-16,"overflowY":"auto","scrollsY":true,"out":0,"spill":0,"ellipsized":1,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":0},"cards":{"shown":true,"n":14,"oneTrigger":14,"metaOk":14,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":3,"trigDelta":0},"table":{"shown":false,"cols":5,"trigW":[],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 360 | pre-WR01-conflict | {"width":360,"step":"preview","pageOverX":0,"list":null,"formation":false,"hasDate":false,"conflict":true,"dlg":{"w":360,"overX":0,"leftOut":0,"rightOut":0,"topOut":-16,"bottomOut":-16,"overflowY":"auto","scrollsY":true,"out":0,"spill":0,"ellipsized":1,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":0},"cards":{"shown":true,"n":14,"oneTrigger":14,"metaOk":14,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":3,"trigDelta":0},"table":{"shown":false,"cols":5,"trigW":[],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 360 | pre-WR01-warning | {"width":360,"step":"warning","pageOverX":0,"list":null,"formation":false,"hasDate":false,"conflict":false,"dlg":{"w":360,"overX":0,"leftOut":0,"rightOut":0,"topOut":-115,"bottomOut":-115,"overflowY":"auto","scrollsY":false,"out":0,"spill":0,"ellipsized":0,"ellLong":0,"ellDisplays":[],"ellOnButton":0,"innerScroll":0},"cards":null,"table":null,"foot":{"n":2,"out":0}} |

## Measurements

Re-measured on `9b6f7fa6` after code review WR-01 restored the 1rem side gutter (dialog 358px at 390, 328px at 360, 896px at 1280). Every row passes.

| Width | State | M line |
|-------|-------|--------|
| 1280 | upload | {"width":1280,"step":"upload","pageOverX":0,"list":null,"formation":true,"hasDate":false,"conflict":false,"dlg":{"w":896,"overX":0,"leftOut":-192,"rightOut":-192,"topOut":-230,"bottomOut":-230,"overflowY":"auto","scrollsY":false,"out":0,"spill":0,"ellipsized":0,"ellLong":0,"ellDisplays":[],"ellOnButton":0,"innerScroll":0},"cards":null,"table":null,"foot":{"n":2,"out":0}} |
| 1280 | list-open | {"width":1280,"step":"preview","pageOverX":0,"list":{"leftOut":-731.9,"rightOut":-168.4,"topOut":-453,"bottomOut":-10,"opts":14,"optSpill":0},"formation":false,"hasDate":true,"conflict":false,"dlg":{"w":896,"overX":0,"leftOut":-192,"rightOut":-192,"topOut":-169,"bottomOut":-169,"overflowY":"auto","scrollsY":false,"out":0,"spill":0,"ellipsized":1,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":1},"cards":{"shown":false,"n":0,"oneTrigger":0,"metaOk":0,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":0,"trigDelta":0},"table":{"shown":true,"cols":5,"trigW":[192],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 1280 | preview | {"width":1280,"step":"preview","pageOverX":0,"list":null,"formation":false,"hasDate":true,"conflict":false,"dlg":{"w":896,"overX":0,"leftOut":-192,"rightOut":-192,"topOut":-187,"bottomOut":-187,"overflowY":"auto","scrollsY":false,"out":0,"spill":0,"ellipsized":2,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":1},"cards":{"shown":false,"n":0,"oneTrigger":0,"metaOk":0,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":0,"trigDelta":0},"table":{"shown":true,"cols":5,"trigW":[192],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 1280 | conflict | {"width":1280,"step":"preview","pageOverX":0,"list":null,"formation":false,"hasDate":false,"conflict":true,"dlg":{"w":896,"overX":0,"leftOut":-192,"rightOut":-192,"topOut":-155,"bottomOut":-155,"overflowY":"auto","scrollsY":false,"out":0,"spill":0,"ellipsized":1,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":1},"cards":{"shown":false,"n":0,"oneTrigger":0,"metaOk":0,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":0,"trigDelta":0},"table":{"shown":true,"cols":5,"trigW":[192],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 1280 | warning | {"width":1280,"step":"warning","pageOverX":0,"list":null,"formation":false,"hasDate":false,"conflict":false,"dlg":{"w":896,"overX":0,"leftOut":-192,"rightOut":-192,"topOut":-227,"bottomOut":-227,"overflowY":"auto","scrollsY":false,"out":0,"spill":0,"ellipsized":0,"ellLong":0,"ellDisplays":[],"ellOnButton":0,"innerScroll":0},"cards":null,"table":null,"foot":{"n":2,"out":0}} |
| 390 | upload | {"width":390,"step":"upload","pageOverX":0,"list":null,"formation":true,"hasDate":false,"conflict":false,"dlg":{"w":358,"overX":0,"leftOut":-16,"rightOut":-16,"topOut":-172,"bottomOut":-172,"overflowY":"auto","scrollsY":false,"out":0,"spill":0,"ellipsized":1,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":0},"cards":null,"table":null,"foot":{"n":2,"out":0}} |
| 390 | list-open | {"width":390,"step":"preview","pageOverX":0,"list":{"leftOut":-36,"rightOut":0,"topOut":-401,"bottomOut":-10,"opts":14,"optSpill":0},"formation":false,"hasDate":true,"conflict":false,"dlg":{"w":358,"overX":0,"leftOut":-16,"rightOut":-16,"topOut":-16,"bottomOut":-16,"overflowY":"auto","scrollsY":true,"out":0,"spill":0,"ellipsized":1,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":0},"cards":{"shown":true,"n":14,"oneTrigger":14,"metaOk":14,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":3,"trigDelta":0},"table":{"shown":false,"cols":5,"trigW":[],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 390 | preview | {"width":390,"step":"preview","pageOverX":0,"list":null,"formation":false,"hasDate":true,"conflict":false,"dlg":{"w":358,"overX":0,"leftOut":-16,"rightOut":-16,"topOut":-16,"bottomOut":-16,"overflowY":"auto","scrollsY":true,"out":0,"spill":0,"ellipsized":1,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":0},"cards":{"shown":true,"n":14,"oneTrigger":14,"metaOk":14,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":3,"trigDelta":0},"table":{"shown":false,"cols":5,"trigW":[],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 390 | conflict | {"width":390,"step":"preview","pageOverX":0,"list":null,"formation":false,"hasDate":false,"conflict":true,"dlg":{"w":358,"overX":0,"leftOut":-16,"rightOut":-16,"topOut":-16,"bottomOut":-16,"overflowY":"auto","scrollsY":true,"out":0,"spill":0,"ellipsized":1,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":0},"cards":{"shown":true,"n":14,"oneTrigger":14,"metaOk":14,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":3,"trigDelta":0},"table":{"shown":false,"cols":5,"trigW":[],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 390 | warning | {"width":390,"step":"warning","pageOverX":0,"list":null,"formation":false,"hasDate":false,"conflict":false,"dlg":{"w":358,"overX":0,"leftOut":-16,"rightOut":-16,"topOut":-137,"bottomOut":-137,"overflowY":"auto","scrollsY":false,"out":0,"spill":0,"ellipsized":0,"ellLong":0,"ellDisplays":[],"ellOnButton":0,"innerScroll":0},"cards":null,"table":null,"foot":{"n":2,"out":0}} |
| 360 | upload | {"width":360,"step":"upload","pageOverX":0,"list":null,"formation":true,"hasDate":false,"conflict":false,"dlg":{"w":328,"overX":0,"leftOut":-16,"rightOut":-16,"topOut":-150,"bottomOut":-150,"overflowY":"auto","scrollsY":false,"out":0,"spill":0,"ellipsized":1,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":0},"cards":null,"table":null,"foot":{"n":2,"out":0}} |
| 360 | list-open | {"width":360,"step":"preview","pageOverX":0,"list":{"leftOut":-24.6,"rightOut":0,"topOut":-379,"bottomOut":-10,"opts":14,"optSpill":0},"formation":false,"hasDate":true,"conflict":false,"dlg":{"w":328,"overX":0,"leftOut":-16,"rightOut":-16,"topOut":-16,"bottomOut":-16,"overflowY":"auto","scrollsY":true,"out":0,"spill":0,"ellipsized":1,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":0},"cards":{"shown":true,"n":14,"oneTrigger":14,"metaOk":14,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":4,"trigDelta":0},"table":{"shown":false,"cols":5,"trigW":[],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 360 | preview | {"width":360,"step":"preview","pageOverX":0,"list":null,"formation":false,"hasDate":true,"conflict":false,"dlg":{"w":328,"overX":0,"leftOut":-16,"rightOut":-16,"topOut":-16,"bottomOut":-16,"overflowY":"auto","scrollsY":true,"out":0,"spill":0,"ellipsized":2,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":0},"cards":{"shown":true,"n":14,"oneTrigger":14,"metaOk":14,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":4,"trigDelta":0},"table":{"shown":false,"cols":5,"trigW":[],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 360 | conflict | {"width":360,"step":"preview","pageOverX":0,"list":null,"formation":false,"hasDate":false,"conflict":true,"dlg":{"w":328,"overX":0,"leftOut":-16,"rightOut":-16,"topOut":-16,"bottomOut":-16,"overflowY":"auto","scrollsY":true,"out":0,"spill":0,"ellipsized":1,"ellLong":1,"ellDisplays":["block"],"ellOnButton":0,"innerScroll":0},"cards":{"shown":true,"n":14,"oneTrigger":14,"metaOk":14,"badgeOut":0,"badgeClipped":0,"nameEll":0,"nameLinesMax":4,"trigDelta":0},"table":{"shown":false,"cols":5,"trigW":[],"maxH":"288px"},"foot":{"n":2,"out":0}} |
| 360 | warning | {"width":360,"step":"warning","pageOverX":0,"list":null,"formation":false,"hasDate":false,"conflict":false,"dlg":{"w":328,"overX":0,"leftOut":-16,"rightOut":-16,"topOut":-105,"bottomOut":-105,"overflowY":"auto","scrollsY":false,"out":0,"spill":0,"ellipsized":0,"ellLong":0,"ellDisplays":[],"ellOnButton":0,"innerScroll":0},"cards":null,"table":null,"foot":{"n":2,"out":0}} |

Verdict: PASS — the import dialog fits 1280, 390 and 360 in every measured state: no horizontal overflow, every row readable and settable, footer reachable by vertical scroll

Confirm completed ("Import complete" seen), final set: pass A (create) yes at 1280, 390 and 360 (true, true, true); pass B Overwrite and Import yes at 360 (true); at 1280 and 390 pass B backed out by design. The superseded set completed the same confirms.

Screenshots were viewed in-session only (360 card stack: long CSV name wraps, long player name ends in an ellipsis, badges inside cards) and none were saved.

## Teardown

- After each walk, the futbold_demo backend (pids 89349, then 97215), Vite and the harness file server were stopped; :8080 and :5173 are free, as recorded before the check.
- futbold_demo was dropped and `local/138` removed after each walk (recreated by `createdb` + `scripts/seed-demo.sh` + the guarded scratch SQL for the re-measure). TEARDOWN-OK both times.

## G-138-4: Import history table (Plan 03)

### Setup

- HEAD: `6a4370cb` (the Task 1 fix), measured on the working tree served by Vite.
- Backend: pid 58128, read from `ps eww`: SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo (DATASOURCE_OK printed before /import opened). Started with a one-shot prefix, never exported.
- Vite: pid 45970 (`node .../frontend/node_modules/.bin/vite`), already running before the check.
- Method: one Claude-in-Chrome tab; same-origin iframes (border 0) loading http://localhost:5173/import at 1280x900, 390x844 and 360x800, each confirmed by `contentWindow.innerWidth` = 1280, 390 and 360. The import dialog stayed closed. The harness ran in each iframe's realm.
- Dataset (counts only): the demo seed plus 3 import_log rows from a guarded scratch SQL file (DATA_OK `3,70,1`); file name lengths 20, 70 and 68; one 64-letter unbroken token; 1 row with no match.
- M fields:
  - width: window.innerWidth
  - pageOverX: documentElement scrollWidth − clientWidth
  - n: tbody row count
  - minW: computed min-width of the table's shell (table.parentElement)
  - tableOver: table width − shell clientWidth (positive = the shell clips the table)
  - scroll: overflow box (shell.parentElement) scrollWidth − clientWidth
  - lastColOut: max over rows of last cell right − box right, with the box scrolled fully right
  - nameDisplay: sorted unique computed display of the File cells
  - nameEll: File cells where the cell or a descendant computes text-overflow ellipsis
  - nameSpill: File cells whose text Range rects pass the cell's left or right edge by more than 0.5px
  - longLines: distinct rounded line tops of the longest File cell's text
- Login: one `POST /api/auth/login` by curl with the manager defaults from application.yml (never written to a file or typed in the browser); the tab reused that session cookie.

### Measurements

| Width | State | M line |
|-------|-------|--------|
| 1280 | history | {"width":1280,"pageOverX":0,"n":3,"minW":"560px","tableOver":0,"scroll":0,"lastColOut":-1,"nameDisplay":["table-cell"],"nameEll":0,"nameSpill":0,"longLines":1} |
| 390 | history | {"width":390,"pageOverX":0,"n":3,"minW":"560px","tableOver":0,"scroll":202,"lastColOut":-1,"nameDisplay":["table-cell"],"nameEll":0,"nameSpill":0,"longLines":3} |
| 360 | history | {"width":360,"pageOverX":0,"n":3,"minW":"560px","tableOver":0,"scroll":232,"lastColOut":-1,"nameDisplay":["table-cell"],"nameEll":0,"nameSpill":0,"longLines":3} |

Verdict (G-138-4): PASS — at 1280, 390 and 360 every import file name reads in full without hover; on phones the table scrolls inside its own box with no column cut off, and the page never scrolls sideways

### Teardown

- The futbold_demo backend (pid 58128) was stopped; :8080 was restarted with no prefix (pid 59025, `/api/auth/me` → 401, `ps eww` carries no futbold_demo), matching servers-before (listening on the default database).
- :5173 Vite (pid 45970) was left running, as before the check; this task did not start it.
- `dropdb futbold_demo` succeeded and `local/138` was removed. TEARDOWN-OK.
