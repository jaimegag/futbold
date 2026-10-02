---
phase: 113-readme-claude-md-docs-refresh
plan: 01
subsystem: docs
tags: [readme, screenshots, synthetic-data, futbold_demo, capture]
requires: []
provides:
  - Six README screenshots on the fabricated Riverbend FC dataset (four retakes, two new), on disk and unstaged for Plan 03
affects: [113-03]
tech-stack:
  added: []
  patterns: []
key-files:
  created: [docs/images/match-timeline.png, docs/images/pitch-view.png]
  modified: [docs/images/roster.png, docs/images/global-stats.png, docs/images/player-card.png, docs/images/match-view.png]
key-decisions:
  - "Featured player switched from Silas Orwin (#6) to Nico Brandt (#9) at the approval gate: operator observed the card showed 0 goals and 0 assists; no seeded player has both, operator chose Nico (GLS 3) over a seed edit"
  - "Stitch seams kept 20 CSS px above the window's rounded bottom corners (corner zone measured at ~30 device rows)"
  - "Top-edge toolbar shadow gradient kept: byte-identical in kind to the committed Phase 73 images"
requirements-completed: []
duration: ~5h wall clock (includes operator waits)
completed: 2026-10-01
status: complete
actuals:
  tasks: 3
  commits: 1
---

# Phase 113 Plan 01: README Screenshot Capture Summary

Six README screenshots captured from a freshly seeded `futbold_demo` through a one-shot-env demo stack. Four (roster, stats, card, match view) replace the old ones at their old sizes and two are new (match timeline, pitch view). Every visible name is synthetic. The operator approved the set, and it stays unstaged for Plan 03 to commit.

DOC-19 and DOC-20 are only half done here (capture). Plan 03 finishes them (commit, README grid, teardown), so neither is marked complete in this plan.

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Tracer: pre-phase record, fresh seed, demo stack, roster.png | none (images stay unstaged, D-03) | docs/images/roster.png |
| 2 | Expand to the other five images | none (D-03) | global-stats, match-view, match-timeline, player-card, pitch-view |
| 3 | Operator approval (blocking-human) | this SUMMARY | — |

## Pre-phase dev servers

Verbatim from `local/phase113/pre-phase-servers.txt`. The backend classpath is elided because it is one very long line.

```
== port 8080
listener: 98910
98910 98892 /Users/jaime/.sdkman/candidates/java/21.0.9-librca/bin/java -XX:TieredStopAtLevel=1 -cp <backend/target/classes + ~/.m2 classpath elided> com.futbold.FutboldApplication
98892 32279 /Users/jaime/.sdkman/candidates/java/current/bin/java -classpath /Users/jaime/.sdkman/candidates/maven/current/boot/plexus-classworlds-2.8.0.jar -Dclassworlds.conf=/Users/jaime/.sdkman/candidates/maven/current/bin/m2.conf -Dmaven.home=/Users/jaime/.sdkman/candidates/maven/current -Dlibrary.jansi.path=/Users/jaime/.sdkman/candidates/maven/current/lib/jansi-native -Dmaven.multiModuleProjectDirectory=/Users/jaime/workspace/futbold/backend org.codehaus.plexus.classworlds.launcher.Launcher spring-boot:run
launcher cwd: n/Users/jaime/workspace/futbold/backend
env:
(no SPRING_/VITE_ vars)
== port 5173
listener: 98882
98882 98864 node /Users/jaime/workspace/futbold/frontend/node_modules/.bin/vite
98864 56729 npm run dev
launcher cwd: n/Users/jaime/workspace/futbold/frontend
env:
(no SPRING_/VITE_ vars)
futbold_demo pre-existed: 1
exported VITE_/SPRING_ count: 0
```

So restoring them (Plan 03, D-21) means running `mvn spring-boot:run` from `backend/` and `npm run dev` from `frontend/`, with no env prefixes. Both were stopped with SIGTERM before the demo stack started.

## Demo stack evidence

- `futbold_demo` was dropped and recreated with `createdb -O futbold futbold_demo`.
- `bash scripts/seed-demo.sh` printed: players 13, tournaments 2, matches 5, player_match_stats 60, match_events 5.
- :8080 `ps eww` showed `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo` and `SPRING_PROFILES_ACTIVE=local`. This was checked before any page load and again before the re-shoot.
- :5173 `ps eww` showed `VITE_TEAM_NAME=Riverbend`, `VITE_TEAM_LOGO_URL=` (empty), `VITE_CARD_TEMPLATE_URL=` (empty) and `VITE_API_URL=http://localhost:8080`.
- The session login returned 200. In `/api/matches/2`, the `"penaltyFor":3` count was 1 and the `"result":"W"` count was 1. No body was printed.
- `player_access_tokens` holds 0 rows. `document.images` was empty on every captured page.
- `env | grep -cE '^(VITE_|SPRING_)'` printed 0. The frontend dotfile listing (size and mtime) is identical to `frontend-dotfiles-before.txt`.
- `git status --porcelain -- frontend backend` is empty.

## Capture recipes

Common to all six:
- devicePixelRatio 2. Window-targeted `screencapture -l <CGWindowID> -o -x`; the window id is found by a `document.title` sentinel plus a scratch Swift `CGWindowListCopyWindowInfo` lookup.
- The extension overlays are hidden with an injected style. The active element is blurred before each shot.
- Content origin O = (outerHeight - innerHeight) * 2 = **354** device rows in every shot.
- Stitches use a scratch Swift CoreGraphics script with no resampling (`interpolationQuality = .none`, 1:1 row copies).

| Image | Route / state | CSS viewport | Outer window | scrollY | Crop / stitch (device px) |
|---|---|---|---|---|---|
| roster.png 2748x1664 | `/roster` | 1374x843 | 1374x1020 | 0 | `sips -c 1664 2748 --cropOffset 354 0 raw-roster.png` |
| global-stats.png 2056x1906 | `/stats`, By Tournament, Northgate Spring League (default) | 1028x907 | 1028x1084 | A 0, B 66 | A[354:1774] + B[1996:132], x 0, w 2056 |
| match-view.png 2722x1890 | `/matches/2` top frame | 1361x907 | 1361x1084 | A 0, B 58 | A[354:1774] + B[2012:116], x 0, w 2722 |
| match-timeline.png 1480x688 | `/matches/2` Match Events section, Show substitutions default on | 1361x907 | 1361x1084 | 1321 | `sips -c 688 1480 --cropOffset 554 621` (section page rect 1431–1755 x 320.5–1040.5, ±10 CSS) |
| player-card.png 754x986 | `/players/9` Card view, default By Tournament | 1374x907 | 1374x1084 | 0 | `sips -c 986 754 --cropOffset 868 997` (shell at 508.5, 265; x=2*(508.5-10), y=354+2*(265-8)) |
| pitch-view.png 754x1192 | `/players/9` Pitch tab, All Time, no token in URL | 1374x907 | 1374x1084 | 0 | `sips -c 1192 754 --cropOffset 760 997` (union of filter row 213–249 and pitch column 265–788.8, x 508.5–865.5, ±10 CSS) |

**D-08 page coordinates.** The scoreboard bottom is at page y **289**. The match-timeline crop top is at page y **1421**, so the crop top is greater than the scoreboard bottom.

## D-11 name check

| Image | Proper names visible | Verdict |
|---|---|---|
| roster.png | Riverbend FC; Owen Marsh, Theo Blackwood, Adrian Vale, Milo Hartley, Caspian Reeve, Silas Orwin, Rowan Pike, Elias Thorn, Nico Brandt, Jasper Quinn (partially) | pass: all on the allowlist, initials avatars, no crest |
| global-stats.png | Riverbend FC; Northgate Spring League; Nico Brandt, Otto Lindqvist, Adrian Vale, Caspian Reeve, Elias Thorn, Felix Amory, Jasper Quinn, Milo Hartley, Owen Marsh, Rowan Pike, Silas Orwin, Theo Blackwood | pass |
| match-view.png | Riverbend FC; Northgate Rovers; Riverbend Autumn Cup; Riverbend Community Park; Owen Marsh, Theo Blackwood, Adrian Vale, Milo Hartley, Caspian Reeve, Rowan Pike, Otto Lindqvist | pass |
| match-timeline.png | Nico Brandt, Jasper Quinn, Rowan Pike, Felix Amory, Otto Lindqvist, Caspian Reeve, Milo Hartley, Silas Orwin | pass |
| player-card.png | Nico Brandt (initials NB, no photo) | pass |
| pitch-view.png | none (position codes only) | pass |

No logo, photo, URL bar, share link or `?token=` appears in any image.

## Deviations

1. **The featured player changed from Silas Orwin (#6) to Nico Brandt (#9).** This was asked for at the approval gate.
   - The operator observed: "the stats card shows 0 on goals and assists ... maybe use something with non zero values."
   - A seed query showed that no player has both goals and assists. In Northgate Spring League, Nico has 3 goals and 0 assists, and Jasper Quinn has 0 goals and 3 assists.
   - The operator chose "Switch to Nico Brandt" over a seed edit, so `scripts/seed-demo.sql` is unchanged.
   - Only player-card.png and pitch-view.png were re-shot. The pitch now has 4 markers (ST, CAM, CM, RM) rather than the 5 the plan anticipated. The plan's assumption about the featured player is superseded, while D-12 (same player for card and pitch, card in its default state) still holds.
2. **The window state had to be reset by the operator.** Chrome's MCP tab window was full-screen or hidden, with outer size 292x162 and `visibilityState: hidden`, so resizing it had no effect. The operator made it a normal window, and capture then proceeded.
3. **The stitch seam was moved off the window's rounded corners.**
   - The first global-stats stitch pulled pass A's bottom rows, which include the window's rounded corners (transparent from about 30 device rows above the window's bottom edge).
   - Both stitches now keep a 20 CSS px margin: pass A is cropped 40 device rows short, and pass B scrolls 20 CSS px further to cover the gap.
4. **The demo servers were stopped twice by the session's 2-hour background limit.** Both were restarted once, with the identical one-shot prefixes, for the Nico re-shoot. Datasource, branding and the token count were re-verified before any page load. **Both are stopped again now**, so Plan 03 starts from no servers on :8080 or :5173.

## Verification

- TRACER_OK (Task 1 chain) printed.
- CAPTURE_SET_OK (Task 2 chain) printed. It was re-run as UNSTAGED_SET_OK after the re-shoot.
- `bash scripts/__tests__/seed-demo.test.sh`: `Results: 55 passed, 0 failed`.
- `git diff --cached --name-only` is empty. `git status --porcelain -- docs/images/` lists the four retakes as ` M` and the two new images as `??`, and nothing else. The `arch-*.png` diagrams are untouched.

## Operator approval (D-03)

Verbatim operator reply to the final checkpoint (after the Nico Brandt re-shoot):

> approved

## Handoff to Plan 03

- Six images are on disk and unstaged. Commit exactly these six.
- `futbold_demo` is still present and seeded. Drop it in teardown.
- Demo servers: none running. Normal dev servers: stopped. Restart them per "Pre-phase dev servers" above.
- `local/phase113/` holds `pre-phase-servers.txt`, `frontend-dotfiles-before.txt` and `cj.txt`. Remove the directory in teardown.

## Self-Check: PASSED
