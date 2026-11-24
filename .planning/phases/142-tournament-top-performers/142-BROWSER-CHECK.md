# Phase 142 — Browser Check (TOUR-07, TOUR-08, TOUR-09, VIEW-19, VIEW-20)

## Setup

- HEAD: `c8807d5e`.
- Backend: java pid 77296 (mvn parent 77248) on :8080. `ps eww` carries
  `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo`, checked before any tournament page was opened.
- Vite: pid 44806 on :5173, the same process that was running before the check.
- Method: one new Claude-in-Chrome tab. Each width is a same-origin iframe (border 0) injected into that tab, at 390x844,
  360x800 and 1024x900. The measured `innerWidth` equals the row width in every row below. The Plan 03 harness `M` was
  evaluated in the iframe realm after each load, and the tie toggle was driven with `element.click()` from that realm.
  One `POST /api/auth/logout` (200, then `/api/auth/me` 401) was sent before the token rows, so no session was present
  when they were taken.
- Dataset: the stock `scripts/seed-demo.sql` plus the local top-up in `local/142/`: 64 stat rows, 4 inactive tied
  assisters in tournament 2, one 40-character name, and one fixture-less cup tournament (id 3). `futbold_demo` was
  created with `createdb -O futbold futbold_demo` as the shell superuser, because the `futbold` role lacks CREATEDB. The
  seed script itself ran unmodified.
- ENDPOINT_OK (Task 1, curl through the running backend): tournament 2 returned 7 rows with keys exactly
  `[assists, goals, playerId, playerName]` and ids 9, 10, 12, 13, 14, 15, 16 (inactive 13 to 16 included). Tournament 1
  returned ids 9, 10, 11, 12. Tournament 3 returned `[]`. An unknown tournament id answered 404 and an unknown token 401.
- Login: one `POST /api/auth/login` from the page, with the credentials that `application.yml`'s `manager:` block
  resolves to locally.

## Measurements

| Width | State | M line |
|-------|-------|--------|
| 390 | m-league | {"width":390,"pageOverX":0,"section":true,"headings":["League Standings","Matches","Top Performers"],"isLast":true,"gapAbove":24,"sectionMarginTop":"0px","headingClass":"text-lg font-semibold","labels":["Top Scorers","Top Assisters"],"empty":false,"stacked":true,"cardRightOut":-16,"names":6,"namesTruncated":1,"ellipsis":true,"nameTags":["SPAN"],"nameInButton":false,"nameInBadge":false,"links":0,"toggles":[{"text":"+1 more","expanded":"false"}]} |
| 390 | m-league-expanded | {"width":390,"pageOverX":0,"section":true,"headings":["League Standings","Matches","Top Performers"],"isLast":true,"gapAbove":24,"sectionMarginTop":"0px","headingClass":"text-lg font-semibold","labels":["Top Scorers","Top Assisters"],"empty":false,"stacked":true,"cardRightOut":-16,"names":7,"namesTruncated":1,"ellipsis":true,"nameTags":["SPAN"],"nameInButton":false,"nameInBadge":false,"links":0,"toggles":[{"text":"Show less","expanded":"true"}]} |
| 390 | m-cup | {"width":390,"pageOverX":0,"section":true,"headings":["Matches","Cup Bracket","Top Performers"],"isLast":true,"gapAbove":24,"sectionMarginTop":"0px","headingClass":"text-lg font-semibold","labels":["Top Scorers","Top Assisters"],"empty":false,"stacked":true,"cardRightOut":-16,"names":4,"namesTruncated":0,"ellipsis":null,"nameTags":["SPAN"],"nameInButton":false,"nameInBadge":false,"links":0,"toggles":[]} |
| 390 | m-empty | {"width":390,"pageOverX":0,"section":true,"headings":["Matches","Cup Bracket","Top Performers"],"isLast":true,"gapAbove":24,"sectionMarginTop":"0px","headingClass":"text-lg font-semibold","labels":[],"empty":true,"stacked":null,"cardRightOut":-16,"names":0,"namesTruncated":0,"ellipsis":null,"nameTags":[],"nameInButton":false,"nameInBadge":false,"links":0,"toggles":[]} |
| 390 | t-league | {"width":390,"pageOverX":0,"section":true,"headings":["League Standings","Matches","Top Performers"],"isLast":true,"gapAbove":24,"sectionMarginTop":"0px","headingClass":"text-lg font-semibold","labels":["Top Scorers","Top Assisters"],"empty":false,"stacked":true,"cardRightOut":-16,"names":6,"namesTruncated":1,"ellipsis":true,"nameTags":["SPAN"],"nameInButton":false,"nameInBadge":false,"links":0,"toggles":[{"text":"+1 more","expanded":"false"}]} |
| 390 | t-cup | {"width":390,"pageOverX":0,"section":true,"headings":["Matches","Cup Bracket","Top Performers"],"isLast":true,"gapAbove":24,"sectionMarginTop":"0px","headingClass":"text-lg font-semibold","labels":["Top Scorers","Top Assisters"],"empty":false,"stacked":true,"cardRightOut":-16,"names":4,"namesTruncated":0,"ellipsis":null,"nameTags":["SPAN"],"nameInButton":false,"nameInBadge":false,"links":0,"toggles":[]} |
| 360 | m-league | {"width":360,"pageOverX":0,"section":true,"headings":["League Standings","Matches","Top Performers"],"isLast":true,"gapAbove":24,"sectionMarginTop":"0px","headingClass":"text-lg font-semibold","labels":["Top Scorers","Top Assisters"],"empty":false,"stacked":true,"cardRightOut":-16,"names":6,"namesTruncated":1,"ellipsis":true,"nameTags":["SPAN"],"nameInButton":false,"nameInBadge":false,"links":0,"toggles":[{"text":"+1 more","expanded":"false"}]} |
| 360 | m-league-expanded | {"width":360,"pageOverX":0,"section":true,"headings":["League Standings","Matches","Top Performers"],"isLast":true,"gapAbove":24,"sectionMarginTop":"0px","headingClass":"text-lg font-semibold","labels":["Top Scorers","Top Assisters"],"empty":false,"stacked":true,"cardRightOut":-16,"names":7,"namesTruncated":1,"ellipsis":true,"nameTags":["SPAN"],"nameInButton":false,"nameInBadge":false,"links":0,"toggles":[{"text":"Show less","expanded":"true"}]} |
| 360 | m-cup | {"width":360,"pageOverX":0,"section":true,"headings":["Matches","Cup Bracket","Top Performers"],"isLast":true,"gapAbove":24,"sectionMarginTop":"0px","headingClass":"text-lg font-semibold","labels":["Top Scorers","Top Assisters"],"empty":false,"stacked":true,"cardRightOut":-16,"names":4,"namesTruncated":0,"ellipsis":null,"nameTags":["SPAN"],"nameInButton":false,"nameInBadge":false,"links":0,"toggles":[]} |
| 360 | m-empty | {"width":360,"pageOverX":0,"section":true,"headings":["Matches","Cup Bracket","Top Performers"],"isLast":true,"gapAbove":24,"sectionMarginTop":"0px","headingClass":"text-lg font-semibold","labels":[],"empty":true,"stacked":null,"cardRightOut":-16,"names":0,"namesTruncated":0,"ellipsis":null,"nameTags":[],"nameInButton":false,"nameInBadge":false,"links":0,"toggles":[]} |
| 360 | t-league | {"width":360,"pageOverX":0,"section":true,"headings":["League Standings","Matches","Top Performers"],"isLast":true,"gapAbove":24,"sectionMarginTop":"0px","headingClass":"text-lg font-semibold","labels":["Top Scorers","Top Assisters"],"empty":false,"stacked":true,"cardRightOut":-16,"names":6,"namesTruncated":1,"ellipsis":true,"nameTags":["SPAN"],"nameInButton":false,"nameInBadge":false,"links":0,"toggles":[{"text":"+1 more","expanded":"false"}]} |
| 360 | t-cup | {"width":360,"pageOverX":0,"section":true,"headings":["Matches","Cup Bracket","Top Performers"],"isLast":true,"gapAbove":24,"sectionMarginTop":"0px","headingClass":"text-lg font-semibold","labels":["Top Scorers","Top Assisters"],"empty":false,"stacked":true,"cardRightOut":-16,"names":4,"namesTruncated":0,"ellipsis":null,"nameTags":["SPAN"],"nameInButton":false,"nameInBadge":false,"links":0,"toggles":[]} |
| 1024 | m-league-wide | {"width":1024,"pageOverX":0,"section":true,"headings":["League Standings","Matches","Top Performers"],"isLast":true,"gapAbove":24,"sectionMarginTop":"0px","headingClass":"text-lg font-semibold","labels":["Top Scorers","Top Assisters"],"empty":false,"stacked":false,"cardRightOut":-24,"names":6,"namesTruncated":0,"ellipsis":null,"nameTags":["SPAN"],"nameInButton":false,"nameInBadge":false,"links":0,"toggles":[{"text":"+1 more","expanded":"false"}]} |

gapAbove reads 24 in every row. It is recorded for information only and not judged (it comes from the page's `space-y-6`).
A screenshot viewed in-session at 360 in token mode, expanded, agreed with M: the section is last, the cards are
stacked, the long name ends in an ellipsis and "Show less" is shown. No screenshot was saved.

Verdict: PASS — Top Performers is last, fits, stacks, truncates and expands at 390 and 360 in both modes, and sits side by side at 1024

## Teardown

- The demo-bound backend (java 77296, mvn 77248) was stopped, and :8080 was restarted as plain `mvn spring-boot:run` from
  `backend/` with no `SPRING_DATASOURCE_URL` (java pid 78604, `ps eww` shows no futbold_demo), matching
  `servers-before.txt`.
- :5173 is still Vite pid 44806, untouched throughout.
- `dropdb futbold_demo` succeeded, and `psql -l` no longer lists it.
- `local/142` was removed.
