# Phase 134 — Counts-Only Measurement (PRIV-02)

This record holds labels, counts, paths and synthetic pool ids only. It never holds a real player
name, team-name form, custom-domain host, opponent club or GCP value (D-10): the real strings live in
the untracked `local/` lists, and every figure below is copied from the output of
`bash local/134-measure.sh`, whose SELF-LEAK scan guards that output. Labels are `P01`..`P18`
(players, operator-chosen order, D-20), `TEAM_FULL`, `TEAM_W12`, `TEAM_SLUG`, `TEAM_ABBR` and the 13 GCP
identity labels. Plan 06 fills `## After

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
