# Phase 139 - Asset Rights Check (LIC-03)

This record holds labels, counts and paths only. It never holds a real player name, team-name form or GCP
identity value. The labels are `P01`..`P18` (players), `TEAM_FULL`, `TEAM_W12`, `TEAM_SLUG`, `TEAM_ABBR` and
the GCP identity labels of Phase 134 (see CLAUDE.md, "Git history: rewritten in v6.2"). The names visible in
a screenshot are counted and compared with the fabricated `scripts/seed-demo.sql` by count, never written
here. The license is MIT, declared in the root `LICENSE` that Plan 139-01 added. The verdict of record for a
binary asset is the operator's confirmation, quoted verbatim in the section at the end (`## Operator
confirmation`), which covers all 14 images.

## Setup

- Inventory command (D-12), run from the repo root:

  ```bash
  git ls-files | grep -iE '\.(png|jpe?g|gif|svg|ico|webp|avif|bmp|tiff?|woff2?|ttf|otf|eot|csv|tsv|xlsx?|excalidraw|mp3|mp4|mov|wav|webm|ogg|pdf)$|fixture'
  ```

- Ran at `479da655` on `main`, on 2026-11-19, after Plan 139-01 removed `frontend/src/assets/react.svg`
  (commit `bc05d3a9`). It prints 24 lines. At `c9c80673` it printed 25, the extra line being `react.svg`.
- Excluded by name: `.planning/todos/completed/2026-09-16-anonymize-csv-cleanup-dirty-fixture-pii.md`. It is a
  completed todo matched by the word "fixture", not a fixture. `scripts/__tests__/db-migration-fixture.sql` is
  matched only through that word too, and is a real fixture. The three `backend/src/test/resources/*.properties`
  files are test configuration and are not matched.
- Measure tool (untracked, Phase 134), used for every "no output" result below:
  `python3 -I local/134-measure.py --list-dir local/135-measure-cfg --values local/135-values-ten.txt --scope head --where <path>`.
  It prints label, form and line-number rows only, never a matched value, and exits 2 on a setup error.
- Not in the inventory: `docs/images/futbold-arch.png` was removed earlier (commit `0c453e6a`). Phase 135's
  image check counted 15 PNGs because it still included that file. 14 PNGs remain.

## Groups

Verdict is `covered` (MIT can cover it) or `removed` (taken out of the repo).

| Id | Group | Paths | Origin | Check | Result | Verdict |
|----|-------|-------|--------|-------|--------|---------|
| G1 | README screenshots | `docs/images/roster.png`, `docs/images/global-stats.png`, `docs/images/player-card.png`, `docs/images/match-view.png`, `docs/images/match-timeline.png`, `docs/images/pitch-view.png` | The operator's own screenshots of this app, captured from the fabricated seed `scripts/seed-demo.sql` (Phase 73, D-07) | Agent looked at each image and counted names against seed-demo.sql (see Image look), then operator look | All names seen occur in seed-demo.sql, no GCP identifier visible (agent); operator confirmed | covered |
| G2 | Archived phone screenshots | `.planning/milestones/v5.0-phases/92-stats-page-defaults-mobile-readability/92-ux14-360.png`, `.planning/milestones/v5.0-phases/92-stats-page-defaults-mobile-readability/92-ux14-390.png`, `.planning/milestones/v5.0-phases/93-player-facing-tournament-access/93-view07-scoped-360.png`, `.planning/milestones/v5.0-phases/93-player-facing-tournament-access/93-view08-detail-360.png`, `.planning/milestones/v5.0-phases/93-player-facing-tournament-access/93-view09-inert-360.png` | The operator's own work, from the demo dataset (D-07) | Same look and count as G1 | 92-ux14-360 and 92-ux14-390: all names in seed-demo.sql. The three 93-view images: 1 name each not in seed-demo.sql (the env-supplied capture team name, documented in `93-04-SUMMARY.md`), so the agent flagged them; operator confirmed all three | covered |
| G3 | Architecture diagrams | `docs/images/arch-gcp.png`, `docs/images/arch-logical.png`, `docs/images/arch-railway.png`, `docs/diagrams/arch-gcp.excalidraw`, `docs/diagrams/arch-logical.excalidraw`, `docs/diagrams/arch-railway.excalidraw` | The operator's own work, drawn in Excalidraw (D-08) | jq: 0 image elements and 0 embedded files in each `.excalidraw` (element types arrow, rectangle, text only). Measure tool `--where`: no output, exit 0, for each. The three PNG renders show no third-party logo or embedded image | Clean. Product names appear as text only. No GCP identifier is visible | covered |
| G4a | Vite starter favicon | `frontend/public/vite.svg` | Scaffold commit `c881d496` (2026-02-27), never modified since. It is the create-vite template asset from the vitejs/vite project, which is MIT-licensed (D-06) | `git log --format=%h -- frontend/public/vite.svg` lists `c881d496` only. sha256 `4a748afd443918bb16591c834c401dae33e87861ab5dbad0811c3a3b4a9214fb`, 1497 bytes. `frontend/node_modules/vite/LICENSE.md` opens "Vite is released under the MIT license" | Upstream MIT. Kept as the favicon (`frontend/index.html` line 5) | covered |
| G4b | Vite starter logo | `frontend/src/assets/react.svg` | Same scaffold commit `c881d496`, from the Vite starter template | Nothing in `frontend/` referenced it (search outside node_modules and dist matched 0 files) | Deleted by Plan 139-01, commit `bc05d3a9` (D-05). Not in the 24-line inventory | removed |
| G5 | Test fixtures | `backend/src/test/resources/csvimport/test-game.csv`, `backend/src/test/resources/csvimport/test-game-9v9.csv`, `backend/src/test/resources/csvimport/test-game-9v9-1323.csv`, `scripts/__tests__/csv-cleanup-dirty.csv`, `scripts/__tests__/db-migration-fixture.sql` | Synthetic or anonymized test data written for this repo. v6.2 rewrote `test-game.csv` and `csv-cleanup-dirty.csv` (D-09) | Measure tool `--scope head --where <path>` on each of the 5 | No output, exit 0, for each of the 5. The same holds for the reference set `scripts/seed-demo.sql` | covered |

## Mechanical checks

| Check | Decision | Command (summary) | Result |
|-------|----------|-------------------|--------|
| Fixtures hold no real name | D-09 | measure tool `--scope head --where` on the 5 G5 paths and on `scripts/seed-demo.sql` | no output, exit 0, for all 6 |
| Diagrams hold no embedded image | D-08 | `jq '[.elements[] \| select(.type=="image")] \| length'` and `jq '.files \| length'` on each of the 3 `.excalidraw` | 0 and 0 for each |
| Diagram sources hold no real name | D-08 | measure tool `--scope head --where` on each of the 3 `.excalidraw` | no output, exit 0, for each |
| No font committed or loaded | D-10 | search of `frontend/` outside node_modules and dist for `@font-face`, `fonts.googleapis`, `fonts.gstatic`, `@fontsource` | 0 files. The inventory has no font extension |
| Env-supplied assets are not repo files | D-11 | `git ls-files frontend/public`; `git check-ignore -v` on `frontend/public/logo.jpeg` and `frontend/public/background-01.jpeg`; `frontend/.env.example` lines 16 and 22 | `frontend/public/vite.svg` is the only tracked file there. `.gitignore:8` (`frontend/public/logo.*`) and `frontend/.gitignore:27` (`public/background-*.jpeg`) ignore the others. Line 16 is `VITE_TEAM_LOGO_URL=/logo.jpeg`, line 22 is `VITE_CARD_TEMPLATE_URL=` (empty) |
| No media or fixture changed after Phase 135's image check | D-07 | `git log --since=2026-11-08` over the inventoried image, diagram and fixture paths | no commit |

## Image look

The agent opened each of the 14 PNGs. "Names seen" counts the distinct person, club or team, competition and
venue names visible, and "In seed-demo.sql" counts how many of those occur there, by fixed-string `grep -cF`.
No name is written here. Agent verdict is `synthetic` when every name seen occurs in seed-demo.sql and no
identifier is visible, `diagram` for the arch renders with no logo, and `flagged` otherwise.

**3 rows are flagged: `.planning/milestones/v5.0-phases/93-player-facing-tournament-access/93-view07-scoped-360.png`,
`.planning/milestones/v5.0-phases/93-player-facing-tournament-access/93-view08-detail-360.png` and
`.planning/milestones/v5.0-phases/93-player-facing-tournament-access/93-view09-inert-360.png`.** Each shows one
team name that is not in seed-demo.sql: the stand-in team name set through the one-shot `VITE_TEAM_NAME`
override when Phase 93 captured these images. `93-04-SUMMARY.md` in the same directory records that override
and describes it as an artifact of the demo capture, not a seed row. It shares the invented club's
first word with the seed, and it ends in a short age-group suffix. The agent cannot tell whether that suffix
mirrors a real team's age group, so it is the operator's call. Phase 135's 2026-11-09 check approved these three
as synthetic (see below). The operator's reply in `## Operator confirmation` covers all 14 images, these three
included, so the flag is resolved and the three Operator cells read `confirmed`.

| NN | Path | Names seen | In seed-demo.sql | GCP identifier visible | Third-party logo | Agent verdict | Operator |
|----|------|-----------|------------------|------------------------|------------------|---------------|----------|
| 01 | `docs/images/roster.png` | 11 | 11 | no | none | synthetic | confirmed |
| 02 | `docs/images/global-stats.png` | 14 | 14 | no | none | synthetic | confirmed |
| 03 | `docs/images/player-card.png` | 1 | 1 | no | none | synthetic | confirmed |
| 04 | `docs/images/match-view.png` | 11 | 11 | no | none | synthetic | confirmed |
| 05 | `docs/images/match-timeline.png` | 8 | 8 | no | none | synthetic | confirmed |
| 06 | `docs/images/pitch-view.png` | 0 | 0 | no | none | synthetic | confirmed |
| 07 | `.planning/milestones/v5.0-phases/92-stats-page-defaults-mobile-readability/92-ux14-360.png` | 5 | 5 | no | none | synthetic | confirmed |
| 08 | `.planning/milestones/v5.0-phases/92-stats-page-defaults-mobile-readability/92-ux14-390.png` | 5 | 5 | no | none | synthetic | confirmed |
| 09 | `.planning/milestones/v5.0-phases/93-player-facing-tournament-access/93-view07-scoped-360.png` | 3 | 2 | no | none | flagged (1 of 3 names not in seed-demo.sql) | confirmed |
| 10 | `.planning/milestones/v5.0-phases/93-player-facing-tournament-access/93-view08-detail-360.png` | 7 | 6 | no | none | flagged (1 of 7 names not in seed-demo.sql) | confirmed |
| 11 | `.planning/milestones/v5.0-phases/93-player-facing-tournament-access/93-view09-inert-360.png` | 4 | 3 | no | none | flagged (1 of 4 names not in seed-demo.sql) | confirmed |
| 12 | `docs/images/arch-gcp.png` | 0 | 0 | no | none | diagram | confirmed |
| 13 | `docs/images/arch-logical.png` | 0 | 0 | no | none | diagram | confirmed |
| 14 | `docs/images/arch-railway.png` | 0 | 0 | no | none | diagram | confirmed |

Notes on the look:

- No image shows a GCP project id or number, a service-account address, a `run.app` host or a Cloud SQL
  connection name. `arch-gcp.png` names Google Cloud services as text (Cloud Run, Cloud SQL, Artifact Registry,
  Secret Manager, Workload Identity Federation) and no identifier.
- The three arch PNGs hold no logo or embedded image. Product and service names (GitHub Actions, Cloudflare R2,
  Railway, the CSV source product) are drawn as text only.
- `pitch-view.png` shows position codes and percentages only, no name.
- Prior evidence, cited and not re-derived: Phase 135's `135-MEASUREMENT.md`, section "Image check (D-12)", in
  `.planning/milestones/v6.2-phases/135-history-rewrite-reference-repoint/`, holds the operator's verbatim
  `approve — all synthetic or diagram` over these PNGs, dated 2026-11-09. `git log --since=2026-11-08` over
  every inventoried image, diagram and fixture path prints no commit, so none changed after that check.

## Operator confirmation

Date: 2026-11-19.

The operator was shown all 14 image paths, the agent's first look (images 01 to 08 synthetic, 09 to 11 flagged
because each shows the stand-in team name set through a one-shot `VITE_TEAM_NAME` override in Phase 93 that is
not in `scripts/seed-demo.sql`, and 12 to 14 diagrams with no logo), and the question: "Type 'approved', or list
the paths that show real data or a third-party logo. Please give an explicit yes or no on images 9-11."

Operator response, verbatim: `approved`

The reply names no path, so no row is flagged. It covers all 14 images, including 09 to 11. Every Operator cell
reads `confirmed`, and every group verdict above stands as written.

## Not in the repo

- **Fonts: none (D-10).** No font file is committed, and the frontend has no `@font-face`, Google Fonts link
  or `@fontsource` dependency.
- **Card template and team logo (D-11).** `VITE_CARD_TEMPLATE_URL` and `VITE_TEAM_LOGO_URL` are env-supplied
  URLs set per deploy, not repo files. The local files behind them are gitignored (`.gitignore` line 8,
  `frontend/.gitignore` lines 27-29), and `git ls-files frontend/public` lists only `vite.svg`. The license
  does not cover them, and they ship nowhere with the code.
- **No NOTICE or third-party file (D-13).** There is no live `docs/THIRD-PARTY.md` or `NOTICE`. The only
  third-party asset kept is `frontend/public/vite.svg`, MIT upstream, and MIT needs no NOTICE for it.
