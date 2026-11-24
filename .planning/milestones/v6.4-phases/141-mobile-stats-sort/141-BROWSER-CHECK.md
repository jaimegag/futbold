# Phase 141 — Browser Check (STAT-25, STAT-26, STAT-27)

## Setup

- HEAD: `21e919f6` (Plan 01 complete; no frontend change in this plan).
- Backend: java pid 19058 on :8080, started with a one-shot prefix. Its `ps eww` environment holds
  `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo`
- Vite: node pid 19292 on :5173, the dev server (`vite`, not preview) on the current HEAD.
- Method:
  - A new Claude-in-Chrome tab at http://localhost:5173/login.
  - One same-origin iframe (border 0) loading `/stats` was injected per width, at 390x844, 360x800
    and 1024x900. The measured `contentWindow.innerWidth` values were 390, 360 and 1024.
  - Every row ran on the By Tournament tab (the default), except `tab-reset`.
  - The text of the M harness was evaluated in the iframe realm through `contentWindow.eval`.
  - Controls were driven with `element.click()` from the iframe realm. An open listbox was closed
    with an Escape keydown on the iframe document.
  - The crossing rows (x1 to x4) resized the same iframe without reloading.
  - Before `tab-reset`, both aggregates were loaded: By Season (5 options), then By Tournament
    (7 options).
  - Screenshots were viewed in the session only and agree with M: the control row is one line
    above the first card, and the 4th tile's `% MIN` label and `100.0%` value fit at 360. None was
    saved.
- Dataset: stock `scripts/seed-demo.sql` (12 active players, 60 player_match_stats rows, one 100.0%
  % Min value). Synthetic only.
- M fields:
  - `width`: the iframe's innerWidth.
  - `pageOverX`: document scrollWidth minus clientWidth.
  - `controls`: the control row's height and rightOut, sameLine (select and button tops aligned),
    triggerOverX and valueOverX, the accessible name, the direction button's label and the status
    text. Null when the row is hidden.
  - `tableVisible` and `cardsVisible`.
  - `header`: the desktop header carrying aria-sort, with its label and direction.
  - `monotonic`: the sorted column's values are ordered, with nulls last.
  - `cardsMatchTable`: card order equals desktop row order.
  - `orderHash`: FNV-1a over the card order.
  - `tile4`: the 4th tile's labels, value and label overflow, label wraps, and widest value.
  - `options` and `listboxInside`: the open listbox's option labels, and whether it lies inside
    the viewport.
- Login: one `POST /api/auth/login` sent from the page as the local manager, with the credentials
  the `manager:` block of `application.yml` resolves to. The password is not recorded.

## Measurements

| Width | State | M line |
|-------|-------|--------|
| 390 | default | `{"width":390,"pageOverX":0,"controls":{"height":36,"rightOut":-16,"sameLine":true,"triggerOverX":0,"valueOverX":0,"name":"Sort by Goals","dir":"Sorted descending. Switch to ascending","status":"Sorted by Goals, descending"},"tableVisible":false,"cardsVisible":true,"header":{"label":"Goals","sort":"descending"},"monotonic":true,"cardsMatchTable":true,"orderHash":"2b65b966","tile4":{"labels":["Mins"],"valueOverX":0,"labelOverX":0,"labelWraps":0,"widest":"133"},"options":null,"listboxInside":null}` |
| 390 | open | `{"width":390,"pageOverX":0,"controls":{"height":36,"rightOut":-16,"sameLine":true,"triggerOverX":0,"valueOverX":0,"name":"Sort by Goals","dir":"Sorted descending. Switch to ascending","status":"Sorted by Goals, descending"},"tableVisible":false,"cardsVisible":true,"header":{"label":"Goals","sort":"descending"},"monotonic":true,"cardsMatchTable":true,"orderHash":"2b65b966","tile4":{"labels":["Mins"],"valueOverX":0,"labelOverX":0,"labelWraps":0,"widest":"133"},"options":["Player","Games","Goals","Assists","Minutes","Min/Game","% Min"],"listboxInside":true}` |
| 390 | min-game | `{"width":390,"pageOverX":0,"controls":{"height":36,"rightOut":-16,"sameLine":true,"triggerOverX":0,"valueOverX":0,"name":"Sort by Min/Game","dir":"Sorted descending. Switch to ascending","status":"Sorted by Min/Game, descending"},"tableVisible":false,"cardsVisible":true,"header":{"label":"Min/Game","sort":"descending"},"monotonic":true,"cardsMatchTable":true,"orderHash":"642d4a28","tile4":{"labels":["Min/Game"],"valueOverX":0,"labelOverX":0,"labelWraps":0,"widest":"60.0"},"options":null,"listboxInside":null}` |
| 390 | pct-asc | `{"width":390,"pageOverX":0,"controls":{"height":36,"rightOut":-16,"sameLine":true,"triggerOverX":0,"valueOverX":0,"name":"Sort by % Min","dir":"Sorted ascending. Switch to descending","status":"Sorted by % Min, ascending"},"tableVisible":false,"cardsVisible":true,"header":{"label":"% Min","sort":"ascending"},"monotonic":true,"cardsMatchTable":true,"orderHash":"e1d170e6","tile4":{"labels":["% Min"],"valueOverX":0,"labelOverX":0,"labelWraps":0,"widest":"100.0%"},"options":null,"listboxInside":null}` |
| 360 | default | `{"width":360,"pageOverX":0,"controls":{"height":36,"rightOut":-16,"sameLine":true,"triggerOverX":0,"valueOverX":0,"name":"Sort by Goals","dir":"Sorted descending. Switch to ascending","status":"Sorted by Goals, descending"},"tableVisible":false,"cardsVisible":true,"header":{"label":"Goals","sort":"descending"},"monotonic":true,"cardsMatchTable":true,"orderHash":"2b65b966","tile4":{"labels":["Mins"],"valueOverX":0,"labelOverX":0,"labelWraps":0,"widest":"133"},"options":null,"listboxInside":null}` |
| 360 | open | `{"width":360,"pageOverX":0,"controls":{"height":36,"rightOut":-16,"sameLine":true,"triggerOverX":0,"valueOverX":0,"name":"Sort by Goals","dir":"Sorted descending. Switch to ascending","status":"Sorted by Goals, descending"},"tableVisible":false,"cardsVisible":true,"header":{"label":"Goals","sort":"descending"},"monotonic":true,"cardsMatchTable":true,"orderHash":"2b65b966","tile4":{"labels":["Mins"],"valueOverX":0,"labelOverX":0,"labelWraps":0,"widest":"133"},"options":["Player","Games","Goals","Assists","Minutes","Min/Game","% Min"],"listboxInside":true}` |
| 360 | min-game | `{"width":360,"pageOverX":0,"controls":{"height":36,"rightOut":-16,"sameLine":true,"triggerOverX":0,"valueOverX":0,"name":"Sort by Min/Game","dir":"Sorted descending. Switch to ascending","status":"Sorted by Min/Game, descending"},"tableVisible":false,"cardsVisible":true,"header":{"label":"Min/Game","sort":"descending"},"monotonic":true,"cardsMatchTable":true,"orderHash":"642d4a28","tile4":{"labels":["Min/Game"],"valueOverX":0,"labelOverX":0,"labelWraps":0,"widest":"60.0"},"options":null,"listboxInside":null}` |
| 360 | pct-asc | `{"width":360,"pageOverX":0,"controls":{"height":36,"rightOut":-16,"sameLine":true,"triggerOverX":0,"valueOverX":0,"name":"Sort by % Min","dir":"Sorted ascending. Switch to descending","status":"Sorted by % Min, ascending"},"tableVisible":false,"cardsVisible":true,"header":{"label":"% Min","sort":"ascending"},"monotonic":true,"cardsMatchTable":true,"orderHash":"e1d170e6","tile4":{"labels":["% Min"],"valueOverX":0,"labelOverX":0,"labelWraps":0,"widest":"100.0%"},"options":null,"listboxInside":null}` |
| 390 | x1-assists-asc | `{"width":390,"pageOverX":0,"controls":{"height":36,"rightOut":-16,"sameLine":true,"triggerOverX":0,"valueOverX":0,"name":"Sort by Assists","dir":"Sorted ascending. Switch to descending","status":"Sorted by Assists, ascending"},"tableVisible":false,"cardsVisible":true,"header":{"label":"Assists","sort":"ascending"},"monotonic":true,"cardsMatchTable":true,"orderHash":"9c486fec","tile4":{"labels":["Mins"],"valueOverX":0,"labelOverX":0,"labelWraps":0,"widest":"133"},"options":null,"listboxInside":null}` |
| 1024 | x2-widened | `{"width":1024,"pageOverX":0,"controls":null,"tableVisible":true,"cardsVisible":false,"header":{"label":"Assists","sort":"ascending"},"monotonic":true,"cardsMatchTable":true,"orderHash":"9c486fec","tile4":{"labels":["Mins"],"valueOverX":0,"labelOverX":0,"labelWraps":0,"widest":"133"},"options":null,"listboxInside":null}` |
| 1024 | x3-minutes-header | `{"width":1024,"pageOverX":0,"controls":null,"tableVisible":true,"cardsVisible":false,"header":{"label":"Minutes","sort":"descending"},"monotonic":true,"cardsMatchTable":true,"orderHash":"642d4a28","tile4":{"labels":["Mins"],"valueOverX":0,"labelOverX":0,"labelWraps":0,"widest":"180"},"options":null,"listboxInside":null}` |
| 390 | x4-narrowed | `{"width":390,"pageOverX":0,"controls":{"height":36,"rightOut":-16,"sameLine":true,"triggerOverX":0,"valueOverX":0,"name":"Sort by Minutes","dir":"Sorted descending. Switch to ascending","status":"Sorted by Minutes, descending"},"tableVisible":false,"cardsVisible":true,"header":{"label":"Minutes","sort":"descending"},"monotonic":true,"cardsMatchTable":true,"orderHash":"642d4a28","tile4":{"labels":["Mins"],"valueOverX":0,"labelOverX":0,"labelWraps":0,"widest":"180"},"options":null,"listboxInside":null}` |
| 390 | tab-reset | `{"width":390,"pageOverX":0,"controls":{"height":36,"rightOut":-16,"sameLine":true,"triggerOverX":0,"valueOverX":0,"name":"Sort by Goals","dir":"Sorted descending. Switch to ascending","status":"Sorted by Goals, descending"},"tableVisible":false,"cardsVisible":true,"header":{"label":"Goals","sort":"descending"},"monotonic":true,"cardsMatchTable":true,"orderHash":"2b65b966","tile4":{"labels":["Mins"],"valueOverX":0,"labelOverX":0,"labelWraps":0,"widest":"235"},"options":["Player","Games","Goals","Assists","Minutes"],"listboxInside":true}` |

Before `tab-reset` was taken, the select on By Tournament read `Sort by Min/Game`.

Verdict: PASS — the sort control fits, reorders and flips at 390 and 360, and one sort survives crossing md both ways

## Teardown

- The backend bound to futbold_demo (pid 19058, mvn parent 19012) and the Vite dev server (pid 19292, npm parent 19271) were stopped.
- `local/141/servers-before.txt` recorded both :8080 and :5173 as free before the check, so both stay free. No backend was restored.
- `dropdb futbold_demo` succeeded.
- `local/141` was removed.
- Final state: nothing is listening on :8080 or :5173.
