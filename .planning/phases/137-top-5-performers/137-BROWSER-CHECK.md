# Phase 137 — Browser Check (STAT-24)

## Setup

- HEAD: `1f25604a` (Plan 01 complete; `TopPerformersTable.tsx` has five `RANK_ORDINALS`).
- Backend: pid 25430 on :8080, `mvn spring-boot:run` started with a one-shot prefix. `ps eww -p 25430` shows:
  SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo
- Vite: pid 26143 on :5173, `node .../node_modules/.bin/vite` (dev server, not preview), started from current HEAD. No `VITE_` vars in its process env.
- Method: a new Claude-in-Chrome tab at http://localhost:5173/login. One same-origin iframe (border 0) loading `/stats` was injected and resized to 1280x900, 390x844 and 360x800. The measured `contentWindow.innerWidth` values were 1280, 390 and 360. The filter tab "All Time" was clicked inside the iframe, and the run waited until both cards showed a "5th". The text of the M harness was evaluated in the iframe realm through `contentWindow.eval`. At each width: M was taken collapsed (both card toggles `aria-expanded="false"`). Then both card toggles were clicked ("Show 2 more top scorers tied at 2 goals", "Show 1 more top assister tied at 2 assists"), M was taken expanded, and both "Show less" toggles were clicked. Toggles were selected by an accessible name starting with "Show", which excludes the header's user-menu button. That button also carries `aria-expanded`, and a first pass that clicked it was discarded and re-run after an iframe reload. Screenshots were viewed in-session only and agree with M: 4th and 5th read like 1st-3rd, the long name ends in an ellipsis inside its card, and "+N more" / "Show less" are fully visible. None was saved.
- Dataset (synthetic `futbold_demo`, counts only): goal totals 8x1, 6x1, 5x2, 3x1, 2x5, 1x1; assist totals 7x1, 4x2, 3x1, 2x4, 1x2; one 36-character synthetic name.
- Login: one `POST /api/auth/login` sent from the page as the local manager, with the credentials the `manager:` block of `application.yml` resolves to. The password is not recorded.
- M fields:
  - `width`: iframe `innerWidth`
  - `pageOverX`: document `scrollWidth - clientWidth`
  - `cards[].title`: card heading
  - `cards[].places`: ordinal text of each place row
  - `cards[].cardOverX`: card `scrollWidth - clientWidth`
  - `cards[].cardRightOut`: card right edge minus viewport width
  - `cards[].nameOut`: max name-span right edge minus card content-box right
  - `cards[].names`: number of name spans
  - `cards[].truncated`: name spans with `scrollWidth > clientWidth`
  - `cards[].clipped`: truncated name spans whose `text-overflow` is not `ellipsis`
  - `cards[].toggles`: buttons in the card
  - `cards[].expanded`: buttons with `aria-expanded="true"`
  - `cards[].toggleOut`: max button right edge minus card content-box right
  - `cards[].overlap`: consecutive name/button elements overlapping vertically
  - `cards[].ordinalOver`: max ordinal cell `scrollWidth - clientWidth`
  - `cards[].ordinalStyleSame` / `valueStyleSame` / `nameStyleSame`: identical font-size, font-weight and color across all places

## Measurements

| Width | State | M line |
|---|---|---|
| 1280 | collapsed | {"width":1280,"pageOverX":0,"cards":[{"title":"Top Scorers","places":["1st","2nd","3rd","4th","5th"],"cardOverX":0,"cardRightOut":-646,"nameOut":-38.9,"names":8,"truncated":0,"clipped":0,"toggles":1,"expanded":0,"toggleOut":-281,"overlap":0,"ordinalOver":0,"ordinalStyleSame":true,"valueStyleSame":true,"nameStyleSame":true},{"title":"Top Assisters","places":["1st","2nd","3rd","4th","5th"],"cardOverX":0,"cardRightOut":-192,"nameOut":-38.9,"names":9,"truncated":0,"clipped":0,"toggles":1,"expanded":0,"toggleOut":-282.7,"overlap":0,"ordinalOver":0,"ordinalStyleSame":true,"valueStyleSame":true,"nameStyleSame":true}]} |
| 1280 | expanded | {"width":1280,"pageOverX":0,"cards":[{"title":"Top Scorers","places":["1st","2nd","3rd","4th","5th"],"cardOverX":0,"cardRightOut":-646,"nameOut":-38.9,"names":10,"truncated":0,"clipped":0,"toggles":1,"expanded":1,"toggleOut":-271.4,"overlap":0,"ordinalOver":0,"ordinalStyleSame":true,"valueStyleSame":true,"nameStyleSame":true},{"title":"Top Assisters","places":["1st","2nd","3rd","4th","5th"],"cardOverX":0,"cardRightOut":-192,"nameOut":-38.9,"names":10,"truncated":0,"clipped":0,"toggles":1,"expanded":1,"toggleOut":-271.4,"overlap":0,"ordinalOver":0,"ordinalStyleSame":true,"valueStyleSame":true,"nameStyleSame":true}]} |
| 390 | collapsed | {"width":390,"pageOverX":0,"cards":[{"title":"Top Scorers","places":["1st","2nd","3rd","4th","5th"],"cardOverX":0,"cardRightOut":-16,"nameOut":0,"names":8,"truncated":1,"clipped":0,"toggles":1,"expanded":0,"toggleOut":-197,"overlap":0,"ordinalOver":0,"ordinalStyleSame":true,"valueStyleSame":true,"nameStyleSame":true},{"title":"Top Assisters","places":["1st","2nd","3rd","4th","5th"],"cardOverX":0,"cardRightOut":-16,"nameOut":0,"names":9,"truncated":1,"clipped":0,"toggles":1,"expanded":0,"toggleOut":-198.7,"overlap":0,"ordinalOver":0,"ordinalStyleSame":true,"valueStyleSame":true,"nameStyleSame":true}]} |
| 390 | expanded | {"width":390,"pageOverX":0,"cards":[{"title":"Top Scorers","places":["1st","2nd","3rd","4th","5th"],"cardOverX":0,"cardRightOut":-16,"nameOut":0,"names":10,"truncated":1,"clipped":0,"toggles":1,"expanded":1,"toggleOut":-187.4,"overlap":0,"ordinalOver":0,"ordinalStyleSame":true,"valueStyleSame":true,"nameStyleSame":true},{"title":"Top Assisters","places":["1st","2nd","3rd","4th","5th"],"cardOverX":0,"cardRightOut":-16,"nameOut":0,"names":10,"truncated":1,"clipped":0,"toggles":1,"expanded":1,"toggleOut":-187.4,"overlap":0,"ordinalOver":0,"ordinalStyleSame":true,"valueStyleSame":true,"nameStyleSame":true}]} |
| 360 | collapsed | {"width":360,"pageOverX":0,"cards":[{"title":"Top Scorers","places":["1st","2nd","3rd","4th","5th"],"cardOverX":0,"cardRightOut":-16,"nameOut":0,"names":8,"truncated":1,"clipped":0,"toggles":1,"expanded":0,"toggleOut":-167,"overlap":0,"ordinalOver":0,"ordinalStyleSame":true,"valueStyleSame":true,"nameStyleSame":true},{"title":"Top Assisters","places":["1st","2nd","3rd","4th","5th"],"cardOverX":0,"cardRightOut":-16,"nameOut":0,"names":9,"truncated":1,"clipped":0,"toggles":1,"expanded":0,"toggleOut":-168.7,"overlap":0,"ordinalOver":0,"ordinalStyleSame":true,"valueStyleSame":true,"nameStyleSame":true}]} |
| 360 | expanded | {"width":360,"pageOverX":0,"cards":[{"title":"Top Scorers","places":["1st","2nd","3rd","4th","5th"],"cardOverX":0,"cardRightOut":-16,"nameOut":0,"names":10,"truncated":1,"clipped":0,"toggles":1,"expanded":1,"toggleOut":-157.4,"overlap":0,"ordinalOver":0,"ordinalStyleSame":true,"valueStyleSame":true,"nameStyleSame":true},{"title":"Top Assisters","places":["1st","2nd","3rd","4th","5th"],"cardOverX":0,"cardRightOut":-16,"nameOut":0,"names":10,"truncated":1,"clipped":0,"toggles":1,"expanded":1,"toggleOut":-157.4,"overlap":0,"ordinalOver":0,"ordinalStyleSame":true,"valueStyleSame":true,"nameStyleSame":true}]} |

Verdict: PASS — both cards show 1st-5th inside their content boxes at 1280, 390 and 360, collapsed and expanded

## Teardown

- Backend (pid 25430, bound to futbold_demo) and Vite (pid 26143) stopped. :8080 and :5173 both end with no listener, matching the pre-check state (both free before Task 1).
- `dropdb futbold_demo` succeeded, so the throwaway database is gone.
- `local/137` (servers-before.txt, the scratch top-up SQL, the M harness) was removed.
