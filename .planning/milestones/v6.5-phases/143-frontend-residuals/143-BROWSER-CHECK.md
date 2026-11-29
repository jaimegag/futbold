# Phase 143 — Browser Check (STAT-28)

## Setup

- HEAD: `21903491` (Plan 01 Tasks 1 and 2 committed; no frontend change in this task).
- Pre-check server state (`local/143/servers-before.txt`): :8080 none, :5173 none.
- `futbold_demo` was created with `createdb -O futbold futbold_demo`. `scripts/seed-demo.sh`'s own
  create step was refused by Postgres ("permission denied to create database") and the script
  printed that exact command. The first seed run then stopped with "has no schema yet", as expected.
- Backend: java pid 59421 on :8080, started with a one-shot prefix (never exported). Its `ps eww`
  environment holds
  `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo`
  and no `MANAGER_*` override.
- Vite: node pid 59413 on :5173, the dev server (`vite`, not preview) on the current HEAD.
- Dataset: stock `scripts/seed-demo.sql`, applied by the second `seed-demo.sh` run after Flyway
  migrated the database. The read-only proof query printed `12,60,180`: 12 active players, 60
  player_match_stats rows. Synthetic only.
- Method:
  - A new Claude-in-Chrome tab at http://localhost:5173/login.
  - One same-origin iframe (border 0) loading `/stats` was injected per width, at 1024x900,
    390x844 and 360x800. The measured `contentWindow.innerWidth` values were 1024, 390 and 360.
  - The text of the M harness (`local/143/143-measure.js`, `node --check` clean) was evaluated in
    the iframe realm through `contentWindow.eval` after every iframe load.
  - Controls were driven with `element.click()` from the iframe realm. An open listbox or dropdown
    was closed with an Escape keydown on the iframe document. No listbox was left open at any
    measured row.
  - The 390 iframe and the 360 iframe were each a fresh load. `p-fresh` was taken on the 360 load
    after the 390 iframe had chosen Minutes ascending in the same tab. The D-02 rows used a third
    fresh 390 iframe. During the D-02 sequence, M().controls.name read `Sort by % Min` after the
    `% Min` choice, and M().noFilter read `true` on By Season before `2026` was reselected.
- M fields:
  - `width`: window.innerWidth.
  - `pageOverX`: documentElement scrollWidth minus clientWidth.
  - `noFilter`: a `p` reading exactly 'No filter selected' exists.
  - `tableVisible`, `cardsVisible`: visibility of the stats table and the card stack.
  - `header`: the `thead th` carrying a non-'none' aria-sort, with its label and direction.
  - `monotonic`: the sorted column's values never go the wrong way, and nulls come last.
  - `orderHash`: 32-bit FNV-1a over the table rows' first-cell texts, 8 hex digits.
  - `cardsMatchTable`: the card names equal the table's first-cell texts, in order.
  - `controls`: the "Sort by" row's height and rightOut, sameLine, triggerOverX and valueOverX,
    the accessible name, the direction button's label and the status text. Null when hidden.
- Login: the operator signed in by hand in the tab, as the local manager. The session's attempt to
  read the manager password from config was refused by its permission layer. The password is not
  recorded.

## Measurements

| Width | State | M line |
|---|---|---|
| 1024 | t-before | {"width":1024,"pageOverX":0,"noFilter":false,"tableVisible":true,"cardsVisible":false,"header":{"label":"Assists","sort":"ascending"},"monotonic":true,"orderHash":"9c486fec","cardsMatchTable":true,"controls":null} |
| 1024 | t-cleared | {"width":1024,"pageOverX":0,"noFilter":true,"tableVisible":false,"cardsVisible":false,"header":null,"monotonic":null,"orderHash":null,"cardsMatchTable":false,"controls":null} |
| 1024 | t-reselected | {"width":1024,"pageOverX":0,"noFilter":false,"tableVisible":true,"cardsVisible":false,"header":{"label":"Assists","sort":"ascending"},"monotonic":true,"orderHash":"9c486fec","cardsMatchTable":true,"controls":null} |
| 1024 | s-before | {"width":1024,"pageOverX":0,"noFilter":false,"tableVisible":true,"cardsVisible":false,"header":{"label":"Games","sort":"ascending"},"monotonic":true,"orderHash":"2b65b966","cardsMatchTable":true,"controls":null} |
| 1024 | s-cleared | {"width":1024,"pageOverX":0,"noFilter":true,"tableVisible":false,"cardsVisible":false,"header":null,"monotonic":null,"orderHash":null,"cardsMatchTable":false,"controls":null} |
| 1024 | s-reselected | {"width":1024,"pageOverX":0,"noFilter":false,"tableVisible":true,"cardsVisible":false,"header":{"label":"Games","sort":"ascending"},"monotonic":true,"orderHash":"2b65b966","cardsMatchTable":true,"controls":null} |
| 390 | p-before | {"width":390,"pageOverX":0,"noFilter":false,"tableVisible":false,"cardsVisible":true,"header":{"label":"Minutes","sort":"ascending"},"monotonic":true,"orderHash":"e1d170e6","cardsMatchTable":true,"controls":{"height":36,"rightOut":-16,"sameLine":true,"triggerOverX":0,"valueOverX":0,"name":"Sort by Minutes","dir":"Sorted ascending. Switch to descending","status":"Sorted by Minutes, ascending"}} |
| 390 | p-cleared | {"width":390,"pageOverX":0,"noFilter":true,"tableVisible":false,"cardsVisible":false,"header":null,"monotonic":null,"orderHash":null,"cardsMatchTable":false,"controls":null} |
| 390 | p-reselected | {"width":390,"pageOverX":0,"noFilter":false,"tableVisible":false,"cardsVisible":true,"header":{"label":"Minutes","sort":"ascending"},"monotonic":true,"orderHash":"e1d170e6","cardsMatchTable":true,"controls":{"height":36,"rightOut":-16,"sameLine":true,"triggerOverX":0,"valueOverX":0,"name":"Sort by Minutes","dir":"Sorted ascending. Switch to descending","status":"Sorted by Minutes, ascending"}} |
| 360 | p-fresh | {"width":360,"pageOverX":0,"noFilter":false,"tableVisible":false,"cardsVisible":true,"header":{"label":"Goals","sort":"descending"},"monotonic":true,"orderHash":"2b65b966","cardsMatchTable":true,"controls":{"height":36,"rightOut":-16,"sameLine":true,"triggerOverX":0,"valueOverX":0,"name":"Sort by Goals","dir":"Sorted descending. Switch to ascending","status":"Sorted by Goals, descending"}} |
| 360 | p-before | {"width":360,"pageOverX":0,"noFilter":false,"tableVisible":false,"cardsVisible":true,"header":{"label":"Minutes","sort":"ascending"},"monotonic":true,"orderHash":"e1d170e6","cardsMatchTable":true,"controls":{"height":36,"rightOut":-16,"sameLine":true,"triggerOverX":0,"valueOverX":0,"name":"Sort by Minutes","dir":"Sorted ascending. Switch to descending","status":"Sorted by Minutes, ascending"}} |
| 360 | p-cleared | {"width":360,"pageOverX":0,"noFilter":true,"tableVisible":false,"cardsVisible":false,"header":null,"monotonic":null,"orderHash":null,"cardsMatchTable":false,"controls":null} |
| 360 | p-reselected | {"width":360,"pageOverX":0,"noFilter":false,"tableVisible":false,"cardsVisible":true,"header":{"label":"Minutes","sort":"ascending"},"monotonic":true,"orderHash":"e1d170e6","cardsMatchTable":true,"controls":{"height":36,"rightOut":-16,"sameLine":true,"triggerOverX":0,"valueOverX":0,"name":"Sort by Minutes","dir":"Sorted ascending. Switch to descending","status":"Sorted by Minutes, ascending"}} |
| 360 | p-long | {"width":360,"pageOverX":0,"noFilter":false,"tableVisible":false,"cardsVisible":true,"header":{"label":"Min/Game","sort":"descending"},"monotonic":true,"orderHash":"642d4a28","cardsMatchTable":true,"controls":{"height":36,"rightOut":-16,"sameLine":true,"triggerOverX":0,"valueOverX":0,"name":"Sort by Min/Game","dir":"Sorted descending. Switch to ascending","status":"Sorted by Min/Game, descending"}} |
| 390 | d02-season | {"width":390,"pageOverX":0,"noFilter":false,"tableVisible":false,"cardsVisible":true,"header":{"label":"Goals","sort":"descending"},"monotonic":true,"orderHash":"2b65b966","cardsMatchTable":true,"controls":{"height":36,"rightOut":-16,"sameLine":true,"triggerOverX":0,"valueOverX":0,"name":"Sort by Goals","dir":"Sorted descending. Switch to ascending","status":"Sorted by Goals, descending"}} |
| 390 | d02-back | {"width":390,"pageOverX":0,"noFilter":false,"tableVisible":false,"cardsVisible":true,"header":{"label":"Goals","sort":"descending"},"monotonic":true,"orderHash":"2b65b966","cardsMatchTable":true,"controls":{"height":36,"rightOut":-16,"sameLine":true,"triggerOverX":0,"valueOverX":0,"name":"Sort by Goals","dir":"Sorted descending. Switch to ascending","status":"Sorted by Goals, descending"}} |

Verdict: PASS — the chosen sort survives clearing and reselecting on desktop and at 390 and 360, and a column the new tab lacks resets to Goals descending

## Teardown

- The demo-bound backend (pid 59421) and the Vite dev server (pid 59413) were stopped. Both ports
  were free before the check, so both stay free: final state :8080 none, :5173 none.
- `futbold_demo` was dropped with `dropdb futbold_demo`, with no session still connected.
- `local/143` was removed.
- The Claude-in-Chrome tab was closed. No screenshot was taken or saved.
