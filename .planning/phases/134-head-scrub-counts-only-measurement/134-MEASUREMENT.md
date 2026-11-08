# Phase 134 — Counts-Only Measurement (PRIV-02)

This record holds labels, counts, paths and synthetic pool ids only. It never holds a real player
name, team-name form, custom-domain host, opponent club or GCP value (D-10): the real strings live in
the untracked `local/` lists, and every figure below is copied from the output of
`bash local/134-measure.sh`, whose SELF-LEAK scan guards that output. Labels are `P01`..`P18`
(players, operator-chosen order, D-20), `TEAM_FULL`, `TEAM_W12`, `TEAM_SLUG`, `TEAM_ABBR` and the 13 GCP
identity labels. Plan 06 fills `## After` from the same tool and the same lists, row for row.

## Setup

- Measured at: commit `191ef799` on `main`, 2026-11-07, untouched tree (no scrub edit exists yet).
- Refs measured (`--scope all`): heads 22, remotes 2, tags 43, stash 0, notes 0, other 0.
- Lists: 186 expression lines and 13 values in the precise list (22 labels: 18 players, 4 team); the broad
  list has the same 186 lines; 30 exclusion rows (D-02 NARROW classification). `--validate` printed
  `VALIDATE: ok (186 expressions, 22 labels, 30 exclusion rows)`. The generator re-run into a scratch
  directory reproduced `134-expressions.txt` and `134-map.tsv` byte for byte (the lists are deterministic).
- Tools: python3 3.12.5, git 2.54.0 (Apple Git-157).
- Re-run: `bash local/134-measure.sh` (precise), `bash local/134-measure.sh --broad` (broad, minus exclusions),
  `bash local/134-measure.sh --classify` (SWAP/SKIP), each with `--format tsv` for the machine form.
  The raw TSVs of this baseline are kept untracked at `local/134/baseline-precise.tsv` and
  `local/134/baseline-broad.tsv`.

## Map (D-12)

| Label | Pool id (`scripts/seed-demo.sql`) | Synthetic name |
|---|---|---|
| P01 | 4 | Milo Hartley |
| P02 | 19 | Thaddeus Merrow |
| P03 | 6 | Silas Orwin |
| P04 | 3 | Adrian Vale |
| P05 | 15 | Quentin Sterling |
| P06 | 9 | Nico Brandt |
| P07 | 8 | Elias Thorn |
| P08 | 7 | Rowan Pike |
| P09 | 16 | Ambrose Fairley |
| P10 | 10 | Jasper Quinn |
| P11 | 18 | Evander Wren |
| P12 | 14 | Leander Calloway |
| P13 | 12 | Otto Lindqvist |
| P14 | 5 | Caspian Reeve |
| P15 | 17 | Lorcan Kettle |
| P16 | 13 | Dorian Wells |
| P17 | 11 | Felix Amory |
| P18 | 1 | Owen Marsh |

Generator line: `INVERSIONS full=0 first=0 last=69` — the full-name sort order is preserved exactly (the
only inversions are in the first-name-only and last-name-only orders, which the map does not need to
keep). No pin file was needed (no `134-map-pins.tsv`). Pool id 2 is the one pool player left unused (19
pool players, 18 real). One shared-part warning, by label only: `WARN P10 FIRST and P12 FIRST share a part`
(the two players share a first name; the full-name forms still map each to its own distinct pool player,
while a bare occurrence of the shared first name can only be rewritten to one of the two pool first names). The map is reversible until
Phase 135 and costly after.

## Baseline — category x scope

Precise run (`bash local/134-measure.sh`). Rows are the D-06 scopes in both D-07 units: `head_files` and
`blobs` count files and blob versions, `commits` counts commits whose diff adds or removes a needle
(`git log --all -S`), `messages` counts commit messages; binary rows are separate.

| Category | head_files | head_binary_files | blobs | blobs_binary | commits | messages | tag_messages | ref_names | paths | stash_notes |
|---|---|---|---|---|---|---|---|---|---|---|
| NAME | 44 | 0 | 76 | 0 | 53 | 4 | 0 | 0 | 0 | 0 |
| TEAM | 47 | 12 | 418 | 22 | 76 | 1 | 0 | 0 | 0 | 0 |
| GCP | 116 | 0 | 583 | 0 | 146 | 5 | 1 | 0 | 0 | 0 |

Broad run (`--broad`: same lists with the D-02 exclusions subtracted from HEAD file counts; history columns
stay raw):

| Category | head_files | head_binary_files | blobs | blobs_binary | commits | messages | tag_messages | ref_names | paths | stash_notes |
|---|---|---|---|---|---|---|---|---|---|---|
| NAME | 44 | 0 | 141 | 0 | 78 | 4 | 0 | 0 | 0 | 0 |
| TEAM | 47 | 12 | 418 | 22 | 76 | 1 | 0 | 0 | 0 | 0 |
| GCP | 116 | 0 | 583 | 0 | 146 | 5 | 1 | 0 | 0 | 0 |

Reading: NAME is 44 HEAD files, 76 blobs, 53 commits and 4 commit messages; TEAM is 47 HEAD files (12 of them
binary), 418 blobs, 76 commits and 1 commit message; GCP is 116 HEAD files, 583 blobs, 146 commits, 5
messages and 1 tag message. The broad NAME blob and commit counts (141 and 78, against 76 and 53) are the
excluded part-name coincidences plus the case-insensitive catch-all; HEAD files stay 44 because exclusions
are path-scoped and every excluded path also holds a real hit.

## Baseline — per label x form

Precise run. Columns: HEAD files, HEAD hits, blobs, binary blobs, commits, messages, tag messages. The `*`
row is the label total. Form rows that are 0 in every column are omitted (every omitted form of a label
read 0). Players with no hit at all (P01, P02, P11, P15) show only their `*` row, all zero; that is
expected, not a failure.

| Label | Form | head_files | head_hits | blobs | blobs_binary | commits | messages | tag_messages |
|---|---|---|---|---|---|---|---|---|
| P01 | * | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| P02 | * | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| P03 | FULL_TITLE | 3 | 3 | 4 | 0 | 3 | 0 | 0 |
| P03 | FULL_SLUG_TITLE | 3 | 3 | 4 | 0 | 3 | 0 | 0 |
| P03 | FULL_CI | 3 | 3 | 4 | 0 | 3 | 0 | 0 |
| P03 | LAST | 3 | 3 | 4 | 0 | 3 | 0 | 0 |
| P03 | FIRST | 7 | 11 | 14 | 0 | 10 | 1 | 0 |
| P03 | FULL | 3 | 9 | 4 | 0 | 3 | 0 | 0 |
| P03 | * | 7 | 23 | 14 | 0 | 10 | 1 | 0 |
| P04 | FULL_TITLE | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P04 | FULL_SLUG_TITLE | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P04 | FULL_CI | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P04 | LAST | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P04 | FIRST | 11 | 24 | 21 | 0 | 19 | 1 | 0 |
| P04 | FULL | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P04 | * | 11 | 24 | 21 | 0 | 19 | 1 | 0 |
| P05 | FULL_TITLE | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P05 | FULL_SLUG_TITLE | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P05 | FULL_CI | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P05 | LAST | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P05 | FIRST | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P05 | FULL | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P05 | * | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P06 | FULL_TITLE | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P06 | FULL_SLUG_TITLE | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P06 | FULL_CI | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P06 | FIRST | 9 | 19 | 19 | 0 | 16 | 1 | 0 |
| P06 | LAST | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P06 | FULL | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P06 | * | 9 | 19 | 19 | 0 | 16 | 1 | 0 |
| P07 | FIRST | 2 | 3 | 2 | 0 | 2 | 0 | 0 |
| P07 | * | 2 | 3 | 2 | 0 | 2 | 0 | 0 |
| P08 | FULL_TITLE | 1 | 1 | 2 | 0 | 3 | 0 | 0 |
| P08 | FULL_SLUG_TITLE | 1 | 1 | 2 | 0 | 3 | 0 | 0 |
| P08 | FULL_CI | 1 | 1 | 2 | 0 | 3 | 0 | 0 |
| P08 | LAST | 1 | 1 | 2 | 0 | 3 | 0 | 0 |
| P08 | FIRST | 8 | 15 | 18 | 0 | 14 | 1 | 0 |
| P08 | FULL | 1 | 3 | 2 | 0 | 3 | 0 | 0 |
| P08 | * | 8 | 19 | 18 | 0 | 14 | 1 | 0 |
| P09 | FULL_TITLE | 3 | 4 | 4 | 0 | 4 | 0 | 0 |
| P09 | FULL_SLUG_TITLE | 3 | 4 | 4 | 0 | 4 | 0 | 0 |
| P09 | FULL_CI | 3 | 4 | 4 | 0 | 4 | 0 | 0 |
| P09 | FIRST | 3 | 4 | 4 | 0 | 4 | 0 | 0 |
| P09 | LAST | 3 | 4 | 4 | 0 | 4 | 0 | 0 |
| P09 | FULL | 3 | 12 | 4 | 0 | 4 | 0 | 0 |
| P09 | * | 3 | 20 | 4 | 0 | 4 | 0 | 0 |
| P10 | FULL_TITLE | 1 | 3 | 2 | 0 | 3 | 0 | 0 |
| P10 | FULL_SLUG_TITLE | 1 | 3 | 2 | 0 | 3 | 0 | 0 |
| P10 | FULL_CI | 1 | 3 | 2 | 0 | 3 | 0 | 0 |
| P10 | FIRST | 9 | 33 | 15 | 0 | 14 | 0 | 0 |
| P10 | LAST | 1 | 3 | 2 | 0 | 3 | 0 | 0 |
| P10 | FULL | 1 | 9 | 2 | 0 | 3 | 0 | 0 |
| P10 | * | 9 | 45 | 15 | 0 | 14 | 0 | 0 |
| P11 | * | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| P12 | FIRST | 9 | 33 | 15 | 0 | 14 | 0 | 0 |
| P12 | * | 9 | 33 | 15 | 0 | 14 | 0 | 0 |
| P13 | FULL_TITLE | 1 | 1 | 2 | 0 | 3 | 0 | 0 |
| P13 | FULL_SLUG_TITLE | 1 | 1 | 2 | 0 | 3 | 0 | 0 |
| P13 | FULL_CI | 1 | 1 | 2 | 0 | 3 | 0 | 0 |
| P13 | FIRST | 13 | 26 | 26 | 0 | 22 | 2 | 0 |
| P13 | LAST | 1 | 1 | 2 | 0 | 3 | 0 | 0 |
| P13 | FULL | 1 | 3 | 2 | 0 | 3 | 0 | 0 |
| P13 | * | 13 | 30 | 26 | 0 | 22 | 2 | 0 |
| P14 | FULL_TITLE | 1 | 1 | 2 | 0 | 3 | 0 | 0 |
| P14 | FULL_SLUG_TITLE | 1 | 1 | 2 | 0 | 3 | 0 | 0 |
| P14 | FULL_CI | 2 | 2 | 3 | 0 | 4 | 0 | 0 |
| P14 | FIRST | 11 | 19 | 19 | 0 | 18 | 1 | 0 |
| P14 | LAST | 3 | 3 | 4 | 0 | 5 | 0 | 0 |
| P14 | FULL | 2 | 4 | 3 | 0 | 4 | 0 | 0 |
| P14 | * | 13 | 26 | 21 | 0 | 20 | 1 | 0 |
| P15 | * | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| P16 | FULL_TITLE | 15 | 55 | 30 | 0 | 18 | 2 | 0 |
| P16 | FULL_SLUG_TITLE | 15 | 53 | 30 | 0 | 18 | 2 | 0 |
| P16 | FULL_CI | 15 | 55 | 30 | 0 | 18 | 2 | 0 |
| P16 | LAST | 15 | 55 | 30 | 0 | 18 | 2 | 0 |
| P16 | FIRST | 15 | 61 | 31 | 0 | 20 | 2 | 0 |
| P16 | FULL | 15 | 163 | 30 | 0 | 18 | 2 | 0 |
| P16 | * | 15 | 279 | 31 | 0 | 20 | 2 | 0 |
| P17 | FULL_TITLE | 1 | 1 | 2 | 0 | 3 | 0 | 0 |
| P17 | FULL_SLUG_TITLE | 1 | 1 | 2 | 0 | 3 | 0 | 0 |
| P17 | FULL_CI | 1 | 1 | 2 | 0 | 3 | 0 | 0 |
| P17 | LAST | 1 | 1 | 2 | 0 | 3 | 0 | 0 |
| P17 | FIRST | 1 | 1 | 3 | 0 | 5 | 0 | 0 |
| P17 | FULL | 1 | 3 | 2 | 0 | 3 | 0 | 0 |
| P17 | * | 1 | 5 | 3 | 0 | 5 | 0 | 0 |
| P18 | FULL_TITLE | 5 | 6 | 7 | 0 | 6 | 0 | 0 |
| P18 | FULL_SLUG_TITLE | 5 | 6 | 7 | 0 | 6 | 0 | 0 |
| P18 | FULL_CI | 5 | 6 | 7 | 0 | 6 | 0 | 0 |
| P18 | FIRST | 5 | 6 | 8 | 0 | 8 | 0 | 0 |
| P18 | LAST | 5 | 6 | 7 | 0 | 6 | 0 | 0 |
| P18 | FULL | 5 | 18 | 7 | 0 | 6 | 0 | 0 |
| P18 | * | 5 | 30 | 8 | 0 | 8 | 0 | 0 |
| TEAM_FULL | FULL | 6 | 6 | 107 | 0 | 15 | 0 | 0 |
| TEAM_FULL | * | 6 | 6 | 107 | 0 | 15 | 0 | 0 |
| TEAM_W12 | WORDS | 7 | 7 | 112 | 0 | 18 | 1 | 0 |
| TEAM_W12 | * | 7 | 7 | 112 | 0 | 18 | 1 | 0 |
| TEAM_SLUG | SLUG | 39 | 168 | 301 | 0 | 51 | 0 | 0 |
| TEAM_SLUG | * | 39 | 168 | 301 | 0 | 51 | 0 | 0 |
| TEAM_ABBR | ABBR | 1 | 1 | 7 | 22 | 11 | 0 | 0 |
| TEAM_ABBR | * | 1 | 1 | 7 | 22 | 11 | 0 | 0 |

The 13 GCP labels (identity category, measured not scrubbed):

| Label | head_files | head_hits | blobs | blobs_binary | commits | messages | tag_messages |
|---|---|---|---|---|---|---|---|
| PROJECT_ID | 77 | 616 | 434 | 0 | 104 | 3 | 0 |
| PROJECT_NUMBER | 19 | 40 | 69 | 0 | 27 | 0 | 0 |
| SA_RUNTIME | 11 | 20 | 39 | 0 | 17 | 0 | 0 |
| SA_DEPLOYER | 10 | 20 | 30 | 0 | 16 | 0 | 0 |
| SA_COMPUTE_DEFAULT | 1 | 1 | 2 | 0 | 3 | 0 | 0 |
| SQL_INSTANCE | 81 | 271 | 377 | 0 | 101 | 3 | 1 |
| SQL_CONNECTION | 32 | 75 | 219 | 0 | 47 | 0 | 0 |
| AR_PATH | 13 | 38 | 159 | 0 | 18 | 0 | 0 |
| WIF_POOL | 16 | 36 | 94 | 0 | 26 | 1 | 0 |
| WIF_PROVIDER | 16 | 27 | 93 | 0 | 24 | 1 | 0 |
| RUN_HOST_BACKEND | 1 | 2 | 1 | 0 | 3 | 0 | 0 |
| RUN_HOST_BACKEND_PN | 2 | 3 | 3 | 0 | 4 | 0 | 0 |
| RUN_HOST_FRONTEND_PN | 2 | 3 | 3 | 0 | 4 | 0 | 0 |

## Classification (D-02)

`bash local/134-measure.sh --classify` over the un-narrowed list (the precise list before its NARROW rules; a hit an earlier, longer line already
replaces is neither SWAP nor SKIP). The operator reviewed every line in their own editor: every SWAP is
the real player, every SKIP is coincidental. Counts are hits.

| Label | Form | Kind | Hits |
|---|---|---|---|
| P08 | LAST | SKIP | 13 |
| P14 | LAST | SKIP | 24 |
| P18 | LAST | SKIP | 34 |
| P03 | FIRST | SWAP | 8 |
| P04 | FIRST | SWAP | 21 |
| P06 | FIRST | SWAP | 15 |
| P07 | FIRST | SWAP | 3 |
| P08 | FIRST | SWAP | 12 |
| P10 | FIRST | SWAP | 18 |
| P13 | FIRST | SWAP | 23 |
| P14 | FIRST | SWAP | 18 |
| P14 | LAST | SWAP | 1 |

Totals: SWAP 119, SKIP 71. Only the player part-name forms (FIRST, LAST) appear: no team form and no
full-name form produced a part-name-only line. NARROW rules exist for P08 LAST, P14 LAST and P18 LAST
(the three SKIP groups); the SWAP hits for P14 LAST (1) and every FIRST group are real.
No coincidental hit was left un-narrowable: nothing is kept by hand at HEAD and nothing is flagged
for Phase 135 as un-excludable.

Exclusion rows (`--write-exclusions`, 30 rows; label, form, path, excluded count, observed count in the
broad run, status). Status MATCH means the observed LAST count equals the excluded count; EXCESS means the
file also holds a further real hit of that form.

| Label | Form | Path | Excluded | Observed | Status |
|---|---|---|---|---|---|
| P08 | LAST | .planning/milestones/v3.1-phases/54-cloud-run-cost-doc-corrections/54-SECURITY.md | 1 | 1 | MATCH |
| P08 | LAST | .planning/milestones/v3.3-phases/57-player-view-ux-penalty-notation/57-SECURITY.md | 1 | 1 | MATCH |
| P08 | LAST | .planning/milestones/v3.5-phases/63-league-standings-first-reorder/63-SECURITY.md | 2 | 2 | MATCH |
| P08 | LAST | .planning/milestones/v3.5-phases/64-runbook-indirection-collapse/64-SECURITY.md | 1 | 1 | MATCH |
| P08 | LAST | .planning/milestones/v4.0-phases/71-roster-redesign/71-SECURITY.md | 3 | 3 | MATCH |
| P08 | LAST | .planning/milestones/v4.0-phases/72-match-view-redesign/72-SECURITY.md | 4 | 4 | MATCH |
| P08 | LAST | .planning/milestones/v6.0-phases/126-residuals-paydown/126-05-SUMMARY.md | 1 | 1 | MATCH |
| P14 | LAST | .planning/milestones/v0.1-phases/01-foundation/01-02-PLAN.md | 2 | 2 | MATCH |
| P14 | LAST | .planning/milestones/v0.1-phases/01-foundation/01-05-PLAN.md | 1 | 1 | MATCH |
| P14 | LAST | .planning/milestones/v0.1-phases/01-foundation/01-05-SUMMARY.md | 1 | 1 | MATCH |
| P14 | LAST | .planning/milestones/v0.1-phases/01-foundation/01-UAT.md | 1 | 1 | MATCH |
| P14 | LAST | .planning/milestones/v1.0-phases/04-csv-import-pipeline/04-01-PLAN.md | 1 | 1 | MATCH |
| P14 | LAST | .planning/milestones/v1.0-phases/04-csv-import-pipeline/04-RESEARCH.md | 1 | 1 | MATCH |
| P14 | LAST | .planning/milestones/v4.0-RESEARCH-FEATURES.md | 1 | 1 | MATCH |
| P14 | LAST | .planning/milestones/v4.0-RESEARCH-PITFALLS.md | 1 | 1 | MATCH |
| P14 | LAST | .planning/milestones/v4.0-RESEARCH-SUMMARY.md | 1 | 1 | MATCH |
| P14 | LAST | .planning/milestones/v5.1-phases/97-csv-import-out-only-substitution/97-REVIEW.md | 2 | 2 | MATCH |
| P14 | LAST | .planning/milestones/v5.1-phases/97-csv-import-out-only-substitution/97-VERIFICATION.md | 2 | 3 | EXCESS |
| P14 | LAST | .planning/milestones/v6.0-phases/123-preferred-positions-removal/123-01-PLAN.md | 2 | 2 | MATCH |
| P14 | LAST | .planning/milestones/v6.0-phases/123-preferred-positions-removal/123-02-PLAN.md | 2 | 2 | MATCH |
| P14 | LAST | backend/src/test/java/com/futbold/player/PlayerControllerIT.java | 4 | 4 | MATCH |
| P14 | LAST | frontend/src/features/import/ImportPreviewTable.test.tsx | 1 | 2 | EXCESS |
| P14 | LAST | frontend/src/features/roster/PlayerForm.test.tsx | 3 | 3 | MATCH |
| P18 | LAST | .planning/milestones/v5.2-phases/100-filter-defaults-roster-ordering/100-02-PLAN.md | 5 | 5 | MATCH |
| P18 | LAST | .planning/milestones/v5.7-phases/112-roster-avatar-link/112-01-PLAN.md | 5 | 5 | MATCH |
| P18 | LAST | .planning/milestones/v6.0-phases/124-roster-rework/124-02-PLAN.md | 5 | 5 | MATCH |
| P18 | LAST | .planning/milestones/v6.0-phases/124-roster-rework/124-03-PLAN.md | 1 | 1 | MATCH |
| P18 | LAST | .planning/milestones/v6.0-phases/128-address-tech-debt-v6-0-review-residuals/128-02-PLAN.md | 1 | 1 | MATCH |
| P18 | LAST | .planning/milestones/v6.0-phases/128-address-tech-debt-v6-0-review-residuals/128-PATTERNS.md | 1 | 1 | MATCH |
| P18 | LAST | frontend/src/features/roster/PlayerTable.test.tsx | 16 | 16 | MATCH |

Broad META: `excl_rows=30`, `excl_not_match=2`. The 2 EXCESS rows (P14 LAST in one archived
verification file and one frontend test file) are expected at baseline: the extra LAST hit in each is a
real or longer-form-consumed hit that the apply replaces, so after the apply those rows must read MATCH
(Plans 04 to 06 check every EXCL row). The other 28 read MATCH already.

## HEAD worklist

Paths with hits at HEAD, per category, from the precise run. Each entry is `label(form count, ...)`. Forms
overlap (a full-name hit is also a FIRST and a LAST hit), so counts are per form, never summed.

### NAME — 44 HEAD files

| Path | Hits |
|---|---|
| `.planning/milestones/v1.0-phases/04-csv-import-pipeline/04-01-PLAN.md` | P04(FIRST 2); P06(FIRST 4); P08(FIRST 2); P10(FIRST 1); P12(FIRST 1); P13(FIRST 2); P14(FIRST 1) |
| `.planning/milestones/v1.0-phases/04-csv-import-pipeline/04-CONTEXT.md` | P10(FIRST 2); P12(FIRST 2); P13(FIRST 1); P14(FIRST 1) |
| `.planning/milestones/v1.0-phases/04-csv-import-pipeline/04-RESEARCH.md` | P04(FIRST 5); P06(FIRST 3); P08(FIRST 2); P10(FIRST 8); P12(FIRST 8); P13(FIRST 2); P14(FIRST 3) |
| `.planning/milestones/v1.0-phases/04-csv-import-pipeline/04-VERIFICATION.md` | P03(FULL_TITLE 1, FULL_SLUG_TITLE 1, FULL_CI 1, LAST 1, FIRST 1); P09(FULL_TITLE 1, FULL_SLUG_TITLE 1, FULL_CI 1, FIRST 1, LAST 1); P13(FULL_TITLE 1, FULL_SLUG_TITLE 1, FULL_CI 1, FIRST 1, LAST 1); P14(FULL_TITLE 1, FULL_SLUG_TITLE 1, FULL_CI 1, FIRST 1, LAST 1) |
| `.planning/milestones/v1.2-phases/06-stats-enhancements/06-VERIFICATION.md` | P03(FULL_TITLE 1, FULL_SLUG_TITLE 1, FULL_CI 1, LAST 1, FIRST 1); P09(FULL_TITLE 1, FULL_SLUG_TITLE 1, FULL_CI 1, FIRST 1, LAST 1); P16(FULL_TITLE 2, FULL_SLUG_TITLE 2, FULL_CI 2, LAST 2, FIRST 2) |
| `.planning/milestones/v1.3-phases/11-csv-import-accuracy/11-01-PLAN.md` | P04(FIRST 3) |
| `.planning/milestones/v1.3-phases/11-csv-import-accuracy/11-01-SUMMARY.md` | P04(FIRST 1) |
| `.planning/milestones/v1.3-phases/11-csv-import-accuracy/11-CONTEXT.md` | P04(FIRST 2) |
| `.planning/milestones/v1.3-phases/11-csv-import-accuracy/11-VERIFICATION.md` | P04(FIRST 1) |
| `.planning/milestones/v1.4-phases/12-csv-starter-sub-detection/12-01-PLAN.md` | P03(FIRST 4); P04(FIRST 4); P06(FIRST 1); P08(FIRST 4); P13(FIRST 4); P14(FIRST 4) |
| `.planning/milestones/v1.4-phases/12-csv-starter-sub-detection/12-01-SUMMARY.md` | P03(FIRST 1); P04(FIRST 1); P06(FIRST 1); P08(FIRST 1); P13(FIRST 1); P14(FIRST 1) |
| `.planning/milestones/v1.4-phases/12-csv-starter-sub-detection/12-VERIFICATION.md` | P03(FIRST 1); P04(FIRST 1); P06(FIRST 1); P08(FIRST 1); P13(FIRST 1); P14(FIRST 1) |
| `.planning/milestones/v2.2-phases/29-player-ui-visual-redesign/29-VERIFICATION.md` | P03(FULL_TITLE 1, FULL_SLUG_TITLE 1, FULL_CI 1, LAST 1, FIRST 1) |
| `.planning/milestones/v2.7-phases/43-csv-cleanup/43-01-PLAN.md` | P06(FIRST 2); P13(FIRST 4) |
| `.planning/milestones/v2.7-phases/43-csv-cleanup/43-UAT.md` | P06(FIRST 2); P13(FIRST 2) |
| `.planning/milestones/v2.7-phases/43-csv-cleanup/43-VERIFICATION.md` | P13(FIRST 2) |
| `.planning/milestones/v3.4-phases/59-csv-import-hardening/59-UAT.md` | P04(FIRST 2); P06(FIRST 4); P13(FIRST 2) |
| `.planning/milestones/v4.4-sketches/002-card-in-grid/index.html` | P08(FIRST 2) |
| `.planning/milestones/v5.1-phases/96-position-vocabulary-import-translation/96-CONTEXT.md` | P10(FIRST 4); P12(FIRST 4) |
| `.planning/milestones/v5.1-phases/96-position-vocabulary-import-translation/96-DISCUSSION-LOG.md` | P10(FIRST 2); P12(FIRST 2) |
| `.planning/milestones/v5.1-phases/96-position-vocabulary-import-translation/96-PATTERNS.md` | P03(FIRST 2); P04(FIRST 2); P06(FIRST 1); P08(FIRST 2); P10(FIRST 2); P12(FIRST 2); P13(FIRST 3); P14(FIRST 2) |
| `.planning/milestones/v5.1-phases/96-position-vocabulary-import-translation/96-REVIEW.md` | P10(FIRST 8); P12(FIRST 8) |
| `.planning/milestones/v5.1-phases/96-position-vocabulary-import-translation/96-VERIFICATION.md` | P10(FIRST 3); P12(FIRST 3) |
| `.planning/milestones/v5.1-phases/97-csv-import-out-only-substitution/97-CONTEXT.md` | P07(FIRST 2); P14(FIRST 3) |
| `.planning/milestones/v5.1-phases/97-csv-import-out-only-substitution/97-PATTERNS.md` | P07(FIRST 1); P14(FIRST 1) |
| `.planning/milestones/v5.1-phases/97-csv-import-out-only-substitution/97-REVIEW.md` | P14(FIRST 1) |
| `.planning/milestones/v5.1-phases/97-csv-import-out-only-substitution/97-UAT.md` | P08(FULL_TITLE 1, FULL_SLUG_TITLE 1, FULL_CI 1, LAST 1, FIRST 1); P09(FULL_TITLE 2, FULL_SLUG_TITLE 2, FULL_CI 2, FIRST 2, LAST 2); P10(FULL_TITLE 3, FULL_SLUG_TITLE 3, FULL_CI 3, FIRST 3, LAST 3); P12(FIRST 3); P17(FULL_TITLE 1, FULL_SLUG_TITLE 1, FULL_CI 1, LAST 1, FIRST 1); P18(FULL_TITLE 2, FULL_SLUG_TITLE 2, FULL_CI 2, FIRST 2, LAST 2) |
| `.planning/milestones/v5.1-phases/97-csv-import-out-only-substitution/97-VERIFICATION.md` | P14(FULL_CI 1, LAST 1) |
| `.planning/milestones/v5.2-phases/100-filter-defaults-roster-ordering/100-02-PLAN.md` | P16(FULL_TITLE 6, FULL_SLUG_TITLE 6, FULL_CI 6, LAST 6, FIRST 10) |
| `.planning/milestones/v5.2-phases/100-filter-defaults-roster-ordering/100-03-PLAN.md` | P16(FULL_TITLE 2, FULL_SLUG_TITLE 2, FULL_CI 2, LAST 2, FIRST 2) |
| `.planning/milestones/v5.2-phases/100-filter-defaults-roster-ordering/100-03-SUMMARY.md` | P16(FULL_TITLE 2, FULL_SLUG_TITLE 2, FULL_CI 2, LAST 2, FIRST 2); P18(FULL_TITLE 1, FULL_SLUG_TITLE 1, FULL_CI 1, FIRST 1, LAST 1) |
| `.planning/milestones/v5.2-phases/100-filter-defaults-roster-ordering/100-CONTEXT.md` | P16(FULL_TITLE 3, FULL_SLUG_TITLE 1, FULL_CI 3, LAST 3, FIRST 3); P18(FULL_TITLE 1, FULL_SLUG_TITLE 1, FULL_CI 1, FIRST 1, LAST 1) |
| `.planning/milestones/v5.2-phases/100-filter-defaults-roster-ordering/100-DISCUSSION-LOG.md` | P16(FULL_TITLE 1, FULL_SLUG_TITLE 1, FULL_CI 1, LAST 1, FIRST 1); P18(FULL_TITLE 1, FULL_SLUG_TITLE 1, FULL_CI 1, FIRST 1, LAST 1) |
| `.planning/milestones/v5.2-phases/100-filter-defaults-roster-ordering/100-SECURITY.md` | P16(FULL_TITLE 2, FULL_SLUG_TITLE 2, FULL_CI 2, LAST 2, FIRST 2) |
| `.planning/milestones/v5.2-phases/100-filter-defaults-roster-ordering/100-UI-SPEC.md` | P16(FULL_TITLE 1, FULL_SLUG_TITLE 1, FULL_CI 1, LAST 1, FIRST 1); P18(FULL_TITLE 1, FULL_SLUG_TITLE 1, FULL_CI 1, FIRST 1, LAST 1) |
| `.planning/milestones/v5.7-RESEARCH-ARCHITECTURE.md` | P16(FULL_TITLE 1, FULL_SLUG_TITLE 1, FULL_CI 1, LAST 1, FIRST 1) |
| `.planning/milestones/v5.7-phases/112-roster-avatar-link/112-01-PLAN.md` | P16(FULL_TITLE 6, FULL_SLUG_TITLE 6, FULL_CI 6, LAST 6, FIRST 6) |
| `.planning/milestones/v5.7-phases/112-roster-avatar-link/112-PATTERNS.md` | P16(FULL_TITLE 1, FULL_SLUG_TITLE 1, FULL_CI 1, LAST 1, FIRST 1) |
| `.planning/milestones/v5.7-phases/112-roster-avatar-link/112-REVIEW.md` | P16(FULL_TITLE 1, FULL_SLUG_TITLE 1, FULL_CI 1, LAST 1, FIRST 1) |
| `.planning/milestones/v6.0-phases/124-roster-rework/124-02-PLAN.md` | P16(FULL_TITLE 5, FULL_SLUG_TITLE 5, FULL_CI 5, LAST 5, FIRST 6) |
| `.planning/milestones/v6.0-phases/124-roster-rework/124-03-PLAN.md` | P16(FULL_TITLE 2, FULL_SLUG_TITLE 2, FULL_CI 2, LAST 2, FIRST 2) |
| `.planning/todos/completed/2026-09-16-anonymize-csv-cleanup-dirty-fixture-pii.md` | P13(FIRST 1) |
| `frontend/src/features/import/ImportPreviewTable.test.tsx` | P14(LAST 1) |
| `frontend/src/features/roster/PlayerTable.test.tsx` | P16(FULL_TITLE 20, FULL_SLUG_TITLE 20, FULL_CI 20, LAST 20, FIRST 21) |

### TEAM — 47 HEAD files

| Path | Hits |
|---|---|
| `.planning/PROJECT.md` | TEAM_SLUG(SLUG 2) |
| `.planning/milestones/v1.0-phases/04-csv-import-pipeline/04-RESEARCH.md` | TEAM_SLUG(SLUG 1) |
| `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-01-PLAN.md` | TEAM_SLUG(SLUG 2) |
| `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-CONTEXT.md` | TEAM_SLUG(SLUG 2) |
| `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-DISCUSSION-LOG.md` | TEAM_SLUG(SLUG 2) |
| `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-02-PLAN.md` | TEAM_SLUG(SLUG 5) |
| `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-03-PLAN.md` | TEAM_SLUG(SLUG 5) |
| `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-03-SUMMARY.md` | TEAM_SLUG(SLUG 2) |
| `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-CONTEXT.md` | TEAM_SLUG(SLUG 4) |
| `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-DISCUSSION-LOG.md` | TEAM_SLUG(SLUG 2) |
| `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-PATTERNS.md` | TEAM_SLUG(SLUG 3) |
| `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-REVIEW.md` | TEAM_SLUG(SLUG 2) |
| `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-VERIFICATION.md` | TEAM_SLUG(SLUG 1) |
| `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-01-PLAN.md` | TEAM_SLUG(SLUG 49) |
| `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-01-SUMMARY.md` | TEAM_SLUG(SLUG 15) |
| `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-02-PLAN.md` | TEAM_SLUG(SLUG 3) |
| `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-CONTEXT.md` | TEAM_SLUG(SLUG 10) |
| `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-PATTERNS.md` | TEAM_SLUG(SLUG 1) |
| `.planning/milestones/v2.6-phases/39-developer-documentation/39-03-PLAN.md` | TEAM_SLUG(SLUG 2) |
| `.planning/milestones/v2.6-phases/39-developer-documentation/39-04-PLAN.md` | TEAM_SLUG(SLUG 1) |
| `.planning/milestones/v2.8-phases/46-gcp-docs-ops-recordkeeping/46-REVIEW.md` | TEAM_SLUG(SLUG 2) |
| `.planning/milestones/v3.4-phases/59-csv-import-hardening/59-PATTERNS.md` | TEAM_SLUG(SLUG 1) |
| `.planning/milestones/v3.4-phases/61-card-image-export/61-02-SUMMARY.md` | TEAM_SLUG(SLUG 3) |
| `.planning/milestones/v3.4-phases/61-card-image-export/61-04-SUMMARY.md` | TEAM_SLUG(SLUG 1) |
| `.planning/milestones/v3.4-phases/61-card-image-export/61-VERIFICATION.md` | TEAM_SLUG(SLUG 1) |
| `.planning/milestones/v4.1-phases/75-table-design-rollout/75-UI-REVIEW.md` | TEAM_FULL(FULL 1); TEAM_W12(WORDS 1) |
| `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-01-PLAN.md` | TEAM_SLUG(SLUG 4) |
| `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-03-PLAN.md` | TEAM_SLUG(SLUG 3) |
| `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-03-SUMMARY.md` | TEAM_SLUG(SLUG 1) |
| `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-04-PLAN.md` | TEAM_SLUG(SLUG 3) |
| `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-04-SUMMARY.md` | TEAM_SLUG(SLUG 1) |
| `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-05-PLAN.md` | TEAM_SLUG(SLUG 6) |
| `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-05-SUMMARY.md` | TEAM_SLUG(SLUG 12) |
| `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-CONTEXT.md` | TEAM_SLUG(SLUG 1) |
| `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-PATTERNS.md` | TEAM_SLUG(SLUG 4) |
| `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-VERIFICATION.md` | TEAM_SLUG(SLUG 2) |
| `.planning/milestones/v4.2-phases/80-ci-test-coverage-documentation/80-03-SUMMARY.md` | TEAM_SLUG(SLUG 6) |
| `.planning/milestones/v4.2-phases/80-ci-test-coverage-documentation/80-UAT.md` | TEAM_SLUG(SLUG 1) |
| `.planning/milestones/v5.0-phases/93-player-facing-tournament-access/93-UI-SPEC.md` | TEAM_FULL(FULL 1); TEAM_W12(WORDS 1) |
| `.planning/milestones/v5.1-phases/96-position-vocabulary-import-translation/96-02-SUMMARY.md` | TEAM_SLUG(SLUG 1) |
| `.planning/milestones/v5.1-phases/96-position-vocabulary-import-translation/96-PATTERNS.md` | TEAM_SLUG(SLUG 1) |
| `.planning/milestones/v5.5-phases/108-token-view-header/108-01-PLAN.md` | TEAM_FULL(FULL 1); TEAM_W12(WORDS 1) |
| `.planning/milestones/v5.5-phases/108-token-view-header/108-CONTEXT.md` | TEAM_FULL(FULL 1); TEAM_W12(WORDS 1) |
| `.planning/milestones/v5.5-phases/108-token-view-header/108-REVIEW.md` | TEAM_FULL(FULL 1); TEAM_W12(WORDS 1) |
| `CLAUDE.md` | TEAM_FULL(FULL 1); TEAM_W12(WORDS 1) |
| `frontend/package-lock.json` | TEAM_ABBR(ABBR 1) |
| `frontend/src/features/tournament/LeagueStandingsTable.test.tsx` | TEAM_W12(WORDS 1) |

### GCP — 116 HEAD files

The identity category is measured, not scrubbed (SEC-05, Phase 135). Its per-path rows are in the untracked
`local/134/baseline-precise.tsv`; the file count is 116.

## Cross-checks

| Check | Measured | Reference | Verdict |
|---|---|---|---|
| 13 GCP rows (head files, blobs text+binary, commits, messages, tag messages) vs RESEARCH Pattern 1 | equal row for row | RESEARCH Pattern 1 table | EQUAL (so the commits unit is the `git log --all -S` unit, D-07) |
| NAME HEAD files with a FULL-form hit | 19 | CONTEXT probe at 0697bc05: 19 | EQUAL |
| NAME HEAD files with a FIRST-form hit | 42 | CONTEXT probe: 42 (comparison, not a gate) | EQUAL |
| NAME commits (`-S` unit, all forms, 18 players) | 53 | source todo: 19 (full names of 9 of 12 players) | ABOVE FLOOR (53 >= 19; the todo counted fewer players and only full names) |
| NAME commit messages | 4 | source todo: 2 (full name) | ABOVE FLOOR (4 >= 2) |
| TEAM commit messages | 1 | source todo: 1 | EQUAL |
| TEAM HEAD files / TEAM_FULL HEAD files | 47 / 6 | floors 7+ / 6+; research: TEAM_FULL 6, TEAM_W12 7 | MET |
| NAME blobs | 76 | floor 1+ | MET |

TEAM_SLUG (39 HEAD files, 168 hits, 301 blobs, 51 commits) is real: the operator confirmed every hit is the
host of the production custom domain, a single separator-free token specific to the team, so it stays in
scope with no NARROW rule (D-05). Research expected no custom-domain literal in any live tracked file. That
held for behavior-bearing files: **0** of the 39 TEAM_SLUG HEAD files is a workflow, a non-test
`scripts/*.sh`, `nginx.conf`, a Dockerfile, a compose file, `backend/src/main/resources/` or
`frontend/.env.example`. All 39 are archived planning documents (`.planning/milestones/**`, 38 files, plus
`.planning/PROJECT.md`). So D-05's behavior-bearing handling in Plan 134-04 has nothing to replace by var or
placeholder at baseline; if a later re-measure finds a hit in one of those paths, it is replaced by its
existing var or placeholder in its own commit.

Findings, stated plainly:

- TEAM_ABBR matches 12 HEAD binary files (22 binary blobs in history) with 1 text HEAD file hit
  (`frontend/package-lock.json`, 1 hit). The short case-sensitive abbreviation matching inside binary
  content and a lockfile is almost certainly coincidental bytes, not the team name. The HEAD text hit is a
  Plan 04 item (inspect its line with `--where` counts, confirm it is not a lockfile integrity string
  before replacing: replacing inside a hash would corrupt the lockfile). The binary matches are not
  editable by a text scrub, and a `--replace-text` history pass (Phase 135) would rewrite those binary
  blobs: Phase 135 must exclude binaries from the replacement or add a context rule. Recorded here so it
  is decided deliberately, not discovered in the rewrite.
- CLAUDE.md carries TEAM_FULL and TEAM_W12 at HEAD; the frontend carries TEAM_W12 in
  `frontend/src/features/tournament/LeagueStandingsTable.test.tsx` (a test, so its counts are in the
  Pre-edit test counts table). No backend, scripts, docs, README or `.github` file carries a team form.
- NAME HEAD hits outside `.planning/` are two test files: `frontend/src/features/import/ImportPreviewTable.test.tsx`
  and `frontend/src/features/roster/PlayerTable.test.tsx`.

## Identity category

The 13 GCP rows (project id and number, service accounts, SQL instance and connection, Artifact Registry
path, workload-identity pool and provider, Cloud Run hosts) are measured, not scrubbed. They stay
unchanged through this phase (SEC-05 is Phase 135), so the after-table will show them unchanged on purpose.
Their baseline equals the Phase 129-derived research table, row for row.

Finding for Phase 135 (SEC-05), by label and path only: the SQL_INSTANCE value matches 3 lines of
`scripts/__tests__/db-migration.integration.test.sh` (lines 32, 33 and 188). Those lines are the suite's own
throwaway-container scaffolding, not a Cloud SQL reference, so the SQL_INSTANCE needle is looser than its
name suggests (it also matches inside an unrelated test-scaffolding name). It is a
coincidence to classify before Phase 135 rewrites history with that value, the same way D-02 classified the
part-name hits. The value gate flags the same string if it is typed into any tracked file, which is why this
record does not quote it.

## Pre-edit test counts

Recorded on the untouched tree (HEAD `191ef799` plus this record) before any scrub edit; Plans 04 and 06
compare against these lines. Gate facts (from `local/134/gate-baseline.txt`):

| Gate | Result |
|---|---|
| `npm run lint` | exit 0 |
| `npx vitest run --no-file-parallelism` | `Test Files  53 passed (53)`, `Tests  675 passed (675)` |
| `npm run build` | exit 0 |
| `mvn -B verify` Surefire | `Tests run: 201, Failures: 0, Errors: 0, Skipped: 0` |
| `mvn -B verify` Failsafe | `Tests run: 119, Failures: 0, Errors: 0, Skipped: 0`; `BUILD SUCCESS` |
| `scripts/__tests__/*.test.sh` | 13 suites, each `failed=0` (below) |

| Suite | Passed | Failed |
|---|---|---|
| `archive-policy.test.sh` | 11 | 0 |
| `ci-classify-backend-failure.test.sh` | 23 | 0 |
| `ci-verify-backend-origin.test.sh` | 29 | 0 |
| `ci-wiring.test.sh` | 41 | 0 |
| `confirm-target.test.sh` | 143 | 0 |
| `csv-cleanup.test.sh` | 13 | 0 |
| `db-import-local.test.sh` | 4 | 0 |
| `db-migration.integration.test.sh` | 56 | 0 |
| `deploy-cloudrun-resolution.test.sh` | 41 | 0 |
| `doc-links.test.sh` | 6 | 0 |
| `failsafe-binding.test.sh` | 31 | 0 |
| `identity-scrub.test.sh` | 45 | 0 |
| `seed-demo.test.sh` | 61 | 0 |

Note on `db-migration.integration.test.sh`: it ran against a live Docker daemon (no SKIPPED banner) and
printed `Results: 56 passed, 0 failed` with its self-count OK. Immediately afterwards the Docker daemon
stopped answering, so the suite's own cleanup (`docker rm -f` of its throwaway container) hung; the
hung cleanup commands were killed and the suite then exited 0. One throwaway test container
may be left over in Docker Desktop and needs removing by hand when the daemon is
healthy (it is test scaffolding, not data). This is an environment fault, not a scrub effect.

Per-file test counts for the worklist test files (the NAME and TEAM HEAD files that are tests; counted
by `bash local/134-measure.sh --test-counts`, kept untracked in `local/134/test-counts-baseline.tsv`):

| Path | Tests | Assertions | Skips |
|---|---|---|---|
| `frontend/src/features/import/ImportPreviewTable.test.tsx` | 3 | 10 | 0 |
| `frontend/src/features/roster/PlayerTable.test.tsx` | 49 | 192 | 0 |
| `frontend/src/features/tournament/LeagueStandingsTable.test.tsx` | 17 | 54 | 0 |

Two further test files (`frontend/src/features/roster/PlayerForm.test.tsx` and
`backend/src/test/java/com/futbold/player/PlayerControllerIT.java`) carry only SKIP (coincidental) hits
excluded by NARROW rules and are therefore not in the worklist; their exclusion rows are listed under
Classification.

## After

Measured at: HEAD `0c0bfca9` on `main`, 2026-11-07, after the scrub commits of Plans 04 and 05 and the
D-19 todo of Plan 06. Same tool, same lists (186 expressions, 13 values, 22 labels), `--scope all`.
`bash local/134-measure.sh --validate` prints `VALIDATE: ok (186 expressions, 22 labels, 28 exclusion
rows)`: the exclusions table was regenerated in Plan 05 (30 rows to 28, see 134-05-SUMMARY.md), so the
baseline table of 30 rows above stays the baseline. Refs measured: heads 22, remotes 2, tags 43, stash 0,
notes 0, other 0, identical to the baseline.

### After — category x scope

Precise run (`bash local/134-measure.sh`):

| Category | head_files | head_binary_files | blobs | blobs_binary | commits | messages | tag_messages | ref_names | paths | stash_notes |
|---|---|---|---|---|---|---|---|---|---|---|
| NAME | 0 | 0 | 76 | 0 | 55 | 4 | 0 | 0 | 0 | 0 |
| TEAM | 1 | 12 | 418 | 22 | 79 | 1 | 0 | 0 | 0 | 0 |
| GCP | 116 | 0 | 617 | 0 | 146 | 5 | 1 | 0 | 0 | 0 |

Broad run (`--broad`, exclusions subtracted from HEAD file counts, history columns raw):

| Category | head_files | head_binary_files | blobs | blobs_binary | commits | messages | tag_messages | ref_names | paths | stash_notes |
|---|---|---|---|---|---|---|---|---|---|---|
| NAME | 0 | 0 | 149 | 0 | 80 | 4 | 0 | 0 | 0 | 0 |
| TEAM | 1 | 12 | 418 | 22 | 79 | 1 | 0 | 0 | 0 | 0 |
| GCP | 116 | 0 | 617 | 0 | 146 | 5 | 1 | 0 | 0 | 0 |

Broad EXCL reconciliation at HEAD: 28 rows, 28 MATCH, 0 EXCESS, 0 SHORT.

### After — per label x form

Precise run. Same columns and omission rule as the baseline table (a form row that is 0 in every column is
omitted; the `*` row is the label total). HEAD columns read 0 for every NAME label and for every TEAM form
except TEAM_ABBR; the history columns are history and keep their baseline meaning.

| Label | Form | head_files | head_hits | blobs | blobs_binary | commits | messages | tag_messages |
|---|---|---|---|---|---|---|---|---|
| P01 | * | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| P02 | * | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| P03 | FULL_TITLE | 0 | 0 | 4 | 0 | 4 | 0 | 0 |
| P03 | FULL_SLUG_TITLE | 0 | 0 | 4 | 0 | 4 | 0 | 0 |
| P03 | FULL_CI | 0 | 0 | 4 | 0 | 4 | 0 | 0 |
| P03 | LAST | 0 | 0 | 4 | 0 | 4 | 0 | 0 |
| P03 | FIRST | 0 | 0 | 14 | 0 | 11 | 1 | 0 |
| P03 | FULL | 0 | 0 | 4 | 0 | 4 | 0 | 0 |
| P03 | * | 0 | 0 | 14 | 0 | 11 | 1 | 0 |
| P04 | FULL_TITLE | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P04 | FULL_SLUG_TITLE | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P04 | FULL_CI | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P04 | LAST | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P04 | FIRST | 0 | 0 | 21 | 0 | 20 | 1 | 0 |
| P04 | FULL | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P04 | * | 0 | 0 | 21 | 0 | 20 | 1 | 0 |
| P05 | FULL_TITLE | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P05 | FULL_SLUG_TITLE | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P05 | FULL_CI | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P05 | LAST | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P05 | FIRST | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P05 | FULL | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P05 | * | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P06 | FULL_TITLE | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P06 | FULL_SLUG_TITLE | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P06 | FULL_CI | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P06 | FIRST | 0 | 0 | 19 | 0 | 17 | 1 | 0 |
| P06 | LAST | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P06 | FULL | 0 | 0 | 1 | 0 | 2 | 0 | 0 |
| P06 | * | 0 | 0 | 19 | 0 | 17 | 1 | 0 |
| P07 | FIRST | 0 | 0 | 2 | 0 | 3 | 0 | 0 |
| P07 | * | 0 | 0 | 2 | 0 | 3 | 0 | 0 |
| P08 | FULL_TITLE | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P08 | FULL_SLUG_TITLE | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P08 | FULL_CI | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P08 | LAST | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P08 | FIRST | 0 | 0 | 18 | 0 | 15 | 1 | 0 |
| P08 | FULL | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P08 | * | 0 | 0 | 18 | 0 | 15 | 1 | 0 |
| P09 | FULL_TITLE | 0 | 0 | 4 | 0 | 5 | 0 | 0 |
| P09 | FULL_SLUG_TITLE | 0 | 0 | 4 | 0 | 5 | 0 | 0 |
| P09 | FULL_CI | 0 | 0 | 4 | 0 | 5 | 0 | 0 |
| P09 | FIRST | 0 | 0 | 4 | 0 | 5 | 0 | 0 |
| P09 | LAST | 0 | 0 | 4 | 0 | 5 | 0 | 0 |
| P09 | FULL | 0 | 0 | 4 | 0 | 5 | 0 | 0 |
| P09 | * | 0 | 0 | 4 | 0 | 5 | 0 | 0 |
| P10 | FULL_TITLE | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P10 | FULL_SLUG_TITLE | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P10 | FULL_CI | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P10 | FIRST | 0 | 0 | 15 | 0 | 15 | 0 | 0 |
| P10 | LAST | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P10 | FULL | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P10 | * | 0 | 0 | 15 | 0 | 15 | 0 | 0 |
| P11 | * | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| P12 | FIRST | 0 | 0 | 15 | 0 | 15 | 0 | 0 |
| P12 | * | 0 | 0 | 15 | 0 | 15 | 0 | 0 |
| P13 | FULL_TITLE | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P13 | FULL_SLUG_TITLE | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P13 | FULL_CI | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P13 | FIRST | 0 | 0 | 26 | 0 | 23 | 2 | 0 |
| P13 | LAST | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P13 | FULL | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P13 | * | 0 | 0 | 26 | 0 | 23 | 2 | 0 |
| P14 | FULL_TITLE | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P14 | FULL_SLUG_TITLE | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P14 | FULL_CI | 0 | 0 | 3 | 0 | 5 | 0 | 0 |
| P14 | FIRST | 0 | 0 | 19 | 0 | 19 | 1 | 0 |
| P14 | LAST | 0 | 0 | 4 | 0 | 7 | 0 | 0 |
| P14 | FULL | 0 | 0 | 3 | 0 | 5 | 0 | 0 |
| P14 | * | 0 | 0 | 21 | 0 | 22 | 1 | 0 |
| P15 | * | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| P16 | FULL_TITLE | 0 | 0 | 30 | 0 | 20 | 2 | 0 |
| P16 | FULL_SLUG_TITLE | 0 | 0 | 30 | 0 | 20 | 2 | 0 |
| P16 | FULL_CI | 0 | 0 | 30 | 0 | 20 | 2 | 0 |
| P16 | LAST | 0 | 0 | 30 | 0 | 20 | 2 | 0 |
| P16 | FIRST | 0 | 0 | 31 | 0 | 22 | 2 | 0 |
| P16 | FULL | 0 | 0 | 30 | 0 | 20 | 2 | 0 |
| P16 | * | 0 | 0 | 31 | 0 | 22 | 2 | 0 |
| P17 | FULL_TITLE | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P17 | FULL_SLUG_TITLE | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P17 | FULL_CI | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P17 | LAST | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P17 | FIRST | 0 | 0 | 3 | 0 | 6 | 0 | 0 |
| P17 | FULL | 0 | 0 | 2 | 0 | 4 | 0 | 0 |
| P17 | * | 0 | 0 | 3 | 0 | 6 | 0 | 0 |
| P18 | FULL_TITLE | 0 | 0 | 7 | 0 | 7 | 0 | 0 |
| P18 | FULL_SLUG_TITLE | 0 | 0 | 7 | 0 | 7 | 0 | 0 |
| P18 | FULL_CI | 0 | 0 | 7 | 0 | 7 | 0 | 0 |
| P18 | FIRST | 0 | 0 | 8 | 0 | 9 | 0 | 0 |
| P18 | LAST | 0 | 0 | 7 | 0 | 7 | 0 | 0 |
| P18 | FULL | 0 | 0 | 7 | 0 | 7 | 0 | 0 |
| P18 | * | 0 | 0 | 8 | 0 | 9 | 0 | 0 |
| TEAM_FULL | FULL | 0 | 0 | 107 | 0 | 17 | 0 | 0 |
| TEAM_FULL | * | 0 | 0 | 107 | 0 | 17 | 0 | 0 |
| TEAM_W12 | WORDS | 0 | 0 | 112 | 0 | 21 | 1 | 0 |
| TEAM_W12 | * | 0 | 0 | 112 | 0 | 21 | 1 | 0 |
| TEAM_SLUG | SLUG | 0 | 0 | 301 | 0 | 52 | 0 | 0 |
| TEAM_SLUG | * | 0 | 0 | 301 | 0 | 52 | 0 | 0 |
| TEAM_ABBR | ABBR | 1 | 1 | 7 | 22 | 11 | 0 | 0 |
| TEAM_ABBR | * | 1 | 1 | 7 | 22 | 11 | 0 | 0 |
| PROJECT_ID | VALUE | 77 | 616 | 467 | 0 | 104 | 3 | 0 |
| PROJECT_ID | * | 77 | 616 | 467 | 0 | 104 | 3 | 0 |
| PROJECT_NUMBER | VALUE | 19 | 40 | 81 | 0 | 27 | 0 | 0 |
| PROJECT_NUMBER | * | 19 | 40 | 81 | 0 | 27 | 0 | 0 |
| SA_RUNTIME | VALUE | 11 | 20 | 47 | 0 | 17 | 0 | 0 |
| SA_RUNTIME | * | 11 | 20 | 47 | 0 | 17 | 0 | 0 |
| SA_DEPLOYER | VALUE | 10 | 20 | 36 | 0 | 16 | 0 | 0 |
| SA_DEPLOYER | * | 10 | 20 | 36 | 0 | 16 | 0 | 0 |
| SA_COMPUTE_DEFAULT | VALUE | 1 | 1 | 2 | 0 | 3 | 0 | 0 |
| SA_COMPUTE_DEFAULT | * | 1 | 1 | 2 | 0 | 3 | 0 | 0 |
| SQL_INSTANCE | VALUE | 81 | 271 | 395 | 0 | 101 | 3 | 1 |
| SQL_INSTANCE | * | 81 | 271 | 395 | 0 | 101 | 3 | 1 |
| SQL_CONNECTION | VALUE | 32 | 75 | 233 | 0 | 47 | 0 | 0 |
| SQL_CONNECTION | * | 32 | 75 | 233 | 0 | 47 | 0 | 0 |
| AR_PATH | VALUE | 13 | 38 | 169 | 0 | 18 | 0 | 0 |
| AR_PATH | * | 13 | 38 | 169 | 0 | 18 | 0 | 0 |
| WIF_POOL | VALUE | 16 | 36 | 102 | 0 | 26 | 1 | 0 |
| WIF_POOL | * | 16 | 36 | 102 | 0 | 26 | 1 | 0 |
| WIF_PROVIDER | VALUE | 16 | 27 | 101 | 0 | 24 | 1 | 0 |
| WIF_PROVIDER | * | 16 | 27 | 101 | 0 | 24 | 1 | 0 |
| RUN_HOST_BACKEND | VALUE | 1 | 2 | 2 | 0 | 3 | 0 | 0 |
| RUN_HOST_BACKEND | * | 1 | 2 | 2 | 0 | 3 | 0 | 0 |
| RUN_HOST_BACKEND_PN | VALUE | 2 | 3 | 5 | 0 | 4 | 0 | 0 |
| RUN_HOST_BACKEND_PN | * | 2 | 3 | 5 | 0 | 4 | 0 | 0 |
| RUN_HOST_FRONTEND_PN | VALUE | 2 | 3 | 5 | 0 | 4 | 0 | 0 |
| RUN_HOST_FRONTEND_PN | * | 2 | 3 | 5 | 0 | 4 | 0 | 0 |

### Result against the success criteria

- **SC1/SC2 (NAME).** NAME reads **0 HEAD files and 0 HEAD hits for all 18 labels P01..P18**, precise and broad;
  `--scope head --expect-zero NAME` exits 0.
- **SC2 (TEAM).** TEAM_FULL, TEAM_W12 and TEAM_SLUG read **0** HEAD files and hits. TEAM_ABBR reads **1 HEAD
  file / 1 hit** plus **12 HEAD binary files**, so `--expect-zero NAME,TEAM` exits 1 and a literal zero is
  **not** met for TEAM. That residue is the one documented in 134-04 and 134-05 and is carried to Phase 135,
  not a scrub failure: the 1 file is `frontend/package-lock.json`, where the abbreviation occurs inside an
  `integrity` hash value (a coincidence; editing it would corrupt the lockfile, so the file is deliberately
  not edited), and the 12 binary files are not text-editable (their rewrite belongs with the history rewrite).
  The 1 file is classified as a coincidental match, the same way D-02 classified the part-name hits.
- **D-10 history invariants (history untouched).** For NAME and TEAM, blobs, binary blobs, commit messages, tag
  messages, ref names, paths and stash/notes equal the baseline row for row (together with the GCP cells below, 22 of 22 compared cells equal).
  For GCP, HEAD files (116), HEAD binary files, commits (146), messages (5), tag messages (1), ref names, paths
  and stash/notes equal the baseline (diff output empty).
- **Commits unit.** NAME commits 53 to 55 (+2), TEAM commits 76 to 79 (+3): the commits-unit counts a commit whose
  diff adds or removes a needle, and the scrub commits remove matches, so they join the count. The commits
  that changed HEAD content since the baseline commit are `a14e7d7b`, `9ec66e5c`, `e95ffdaf`, `be982ed2` and
  `60d7aec8`; the NAME and TEAM rises are drawn from these. GCP commits are unchanged at 146.
- **Blobs.** NAME and TEAM blobs unchanged (76 and 418). GCP blobs rose 583 to 617 (+34): swapped files also
  held an identity value, so the swap writes new blob versions that still carry it. Expected; SEC-05 and the
  history rewrite are Phase 135. The broad NAME blobs rose 141 to 149 for the same reason (excluded part-name
  coincidences in swapped files).
- **Identity rows unchanged on purpose.** All 13 GCP labels keep their baseline HEAD files, HEAD hits, commits,
  messages and tag messages (diff empty); only their blob counts rose with the new blob versions.
- **Pre-edit comparison, HEAD files:** NAME 44 to 0; TEAM 47 to 1 (plus 12 binary, unchanged); GCP 116 to 116.

### Verification-report eligibility (D-16, D-19)

Fingerprinted archived reports: 42; stale before the scrub: 42; eligible for the D-16 carve-out: **0**. Nothing was
re-fingerprinted. The phase 97, 100, 112 and 124 reports keep the `covered_digest:` lines of the baseline commit
byte for byte, and the follow-up is the pending todo
`.planning/todos/pending/2026-11-05-fix-stale-archived-verification-reports.md` (commit `0c0bfca9`).

### Final gates (SC3), HEAD `0c0bfca9` plus this record

Every line equals `local/134/gate-baseline.txt` verbatim.

| Gate | Result |
|---|---|
| `npm run lint` | exit 0 |
| `npx vitest run --no-file-parallelism` | `Test Files  53 passed (53)`, `Tests  675 passed (675)` |
| `npm run build` | exit 0 |
| `mvn -B verify` Surefire | `Tests run: 201, Failures: 0, Errors: 0, Skipped: 0` |
| `mvn -B verify` Failsafe | `Tests run: 119, Failures: 0, Errors: 0, Skipped: 0`; `BUILD SUCCESS` |
| `scripts/__tests__/*.test.sh` | 13 suites, SUITE lines equal the baseline (all `failed=0`, same pass counts as the table above) |
| `--test-counts` over the 3 worklist test files | reproduces `local/134/test-counts-baseline.tsv` (3 / 49 / 17 tests, no skips) |
| `doc-links.test.sh`, clean worktree at the final HEAD | `Results: 6 passed, 0 failed` |

`db-migration.integration.test.sh` ran last against a live Docker daemon (no SKIPPED banner), printed 56 passed,
0 failed, and left the daemon answering with no leftover test container or network.

### SC4 (history intact, nothing pushed)

All 3679 lines of `local/134-pre-phase/revs.txt` are still reachable commits; every ref in
`local/134-pre-phase/refs.txt` other than `refs/heads/main` (66 refs, origin/main included) points where it did,
so nothing was pushed; the pre-phase main is an ancestor of HEAD; NAME and TEAM commit-message counts equal the
baseline (4 and 1). `git ls-files -- local` prints nothing and every checked `local/134*` tool, list and state
file is gitignored (PRIV-02 untracked).
