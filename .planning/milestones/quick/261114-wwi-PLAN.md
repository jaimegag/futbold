---
phase: quick-261114-wwi
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - CLAUDE.md
  - frontend/src/features/tournament/LeagueStandingsTable.test.tsx
  - frontend/src/features/import/ImportPreviewTable.test.tsx
  - local/134-measure.py
  - local/134-apply.py
  - local/134-value-gate.sh
  - .planning/phases/134-head-scrub-counts-only-measurement/134-REVIEW-DISPOSITION.md
autonomous: true
requirements: [WR-01, WR-02, WR-03, WR-04, IN-01, IN-02, IN-03, IN-04, IN-05, IN-06, IN-07, IN-08, IN-09, IN-10, IN-11]

estimate:
  tokens: 45000
  raw_tokens: 90000
  tasks: 3
  confidence: med

must_haves:
  truths:
    - "IN-04: the CLAUDE.md branding-drift sentence describes the team name in prose, with no backticks: it ends 'while `.env.local` still held the real team name.'"
    - "IN-05: the CLAUDE.md D-16 carve-out tells the operator to run the replacement-only proof at the repo root from a clean working tree"
    - "IN-06/IN-07: LeagueStandingsTable.test.tsx line 83 calls ourTeamRow() with no override; ImportPreviewTable.test.tsx lines 9 and 14 hold the whole pool pair C. Reeve / Caspian Reeve; frontend lint, unit tests and build are green"
    - "WR-01: batch_read returns None for a missing spec that contains spaces, so the value gate, --where and --verify-replacement-only no longer crash on such a path"
    - "WR-02/WR-04: 134-apply.py exits 2 when given no PATH, resolves each PATH against the caller's cwd, and exits 2 naming only the argument index for a missing or non-regular path, before writing anything"
    - "WR-03: --expect-zero fails on any nonzero row of any scope the run measured (head text and binary; every history row under all/objects; every obj_* row under objects)"
    - "IN-08: an uncaught exception in either tool exits 2 with one fixed line naming only the exception type"
    - "134-REVIEW-DISPOSITION.md has exactly one row per finding, WR-01..WR-04 then IN-01..IN-11 (15 rows), in the 136 disposition shape"
    - "No real value is written to any file, commit message or output; bash local/134-value-gate.sh exits 0 before and after both commits"
  artifacts:
    - path: CLAUDE.md
      provides: "IN-04 and IN-05 prose fixes"
      contains: "still held the real team name"
    - path: frontend/src/features/import/ImportPreviewTable.test.tsx
      provides: "IN-07 whole pool-name fixture pair"
      contains: "matchedPlayerName: 'Caspian Reeve',"
    - path: frontend/src/features/tournament/LeagueStandingsTable.test.tsx
      provides: "IN-06 fixture without the unrendered override"
    - path: .planning/phases/134-head-scrub-counts-only-measurement/134-REVIEW-DISPOSITION.md
      provides: "One disposition row per Phase 134 finding (CLAUDE.md rule 2(b) record)"
      contains: "| IN-11 |"
    - path: local/134-measure.py
      provides: "WR-01, WR-03, IN-01, IN-02 doc, IN-03, IN-08 fixes (untracked, gitignored)"
      contains: "header[-1].isdigit()"
    - path: local/134-apply.py
      provides: "WR-02, WR-04, IN-08 fixes (untracked, gitignored)"
      contains: "internal error"
  key_links:
    - from: local/134-value-gate.sh
      to: local/134-measure.py batch_read
      via: "--gate worktree mode looks up HEAD:<p> and :<p> for every changed path"
      pattern: "header\\[-1\\]\\.isdigit\\(\\)"
    - from: local/134-apply.py --verify-replacement-only
      to: local/134-measure.py batch_read
      via: "m134.batch_read([REV:PATH]) for the old side"
      pattern: "m134.batch_read"
    - from: CLAUDE.md D-16 carve-out
      to: local/134-apply.py --verify-replacement-only
      via: "operator runbook sentence; the WR-04 cwd resolution makes 'at the repo root' load-bearing"
      pattern: "from a clean working tree"
---

<objective>
Fix the 15 Phase 134 code-review findings in `.planning/phases/134-head-scrub-counts-only-measurement/134-REVIEW.md` under CLAUDE.md rule 2(b), and record one disposition row per finding.

- Tracked fixes (one commit): IN-04 and IN-05 (CLAUDE.md prose), IN-06 and IN-07 (test fixture hygiene).
- Untracked `local/` tool fixes (gitignored, so no commit, only disposition rows): WR-01, WR-02, WR-03, WR-04, IN-01, IN-02 (the REVIEW's own alternative fix, a docstring line), IN-03, IN-08, IN-09. Every behavior change is red-checked in throwaway git repos under the session scratchpad.
- Named residuals with a written reason: IN-10, IN-11.
- Disposition file `134-REVIEW-DISPOSITION.md`, same shape as `136-REVIEW-DISPOSITION.md`. **The executor commits it in a second commit** (its rows cite the first commit's SHA). The orchestrator's docs commit covers only PLAN/SUMMARY/STATE.

Purpose: CLAUDE.md rule 2(b) says found defects are fixed by default in any round, and cheap prose is never left wrong. The local tools stay the operator's re-runnable measurement and D-16 proof, so their contract (0 ok / 1 hit / 2 setup error, no value ever echoed) must hold at the edges the review found.

Output: 3 tracked files changed in commit 1, 3 untracked tool files fixed, 1 disposition file in commit 2, SUMMARY.

Tracer-first is not applied: this is a findings-fix task on existing code with no new architecture to prove (the `--no-tracer` case). Calibration (CLAUDE.md rules 1-5): no new guard or test suite is added. The scratch red-checks are throwaway proof of each fix and are deleted at the end. IN-06/IN-07 edit existing tests, and the existing suite is the regression check.
</objective>

<privacy_rules>
HARD PRIVACY RULES (verbatim from the operator, binding on every task):

never open, read, cat or grep local/134-names.tsv, local/134-expressions*.txt, local/134-labels*.tsv, local/134-exclusions.tsv, local/seed-001-values.txt, local/135-values-ten.txt, local/136-* data or frontend/.env.local; reading the tool SCRIPTS local/134-measure.py, local/134-apply.py, local/134-value-gate.sh, local/134-gen.py is allowed. Never write a real player name, team name, team abbreviation, GCP value, origin URL or repo owner/name into any file, commit message or output (counts, paths, labels only; synthetic Riverbend FC names are fine). Do not print the current contents of ImportPreviewTable.test.tsx lines 9 and 14 (edit by line number). Run `bash local/134-value-gate.sh` before and after every commit. No git push. No `git log -p`/`git show -p`/`git diff` over scrubbed files' history. Scratch only in the session scratchpad, deleted at the end.

Planner additions that apply the same rules:
- Never run a content diff (`git diff` without `--stat`/`--numstat`) that touches `frontend/src/features/import/ImportPreviewTable.test.tsx`. Its minus side would print the old lines 9 and 14. Use `git diff --stat`, `git diff --numstat` and `git show --stat HEAD`. A content diff of `CLAUDE.md` alone is fine, because its HEAD side is post-scrub and gate-clean.
- Never open, grep or list the contents of `frontend/dist/` after `npm run build`. The build bakes `.env.local` values into the bundle.
- Vitest loads `frontend/.env.local`, so a failing test's DOM dump can contain the real team name. Send every vitest run's output to a scratch log and print only the summary lines (`Test Files`, `Tests`) and the names of failing tests, never the dump.
- Never run `local/134-apply.py` with the real repo as its git toplevel. Every apply.py run in this task happens inside a scratch repo, behind an assertion that the toplevel is that scratch repo. A no-path run of the unfixed tool rewrites the AR-134-01 lockfile integrity hit (WR-02).
- Scratch fixtures use only synthetic strings. The needle is `Zorblax Quillfeather`, the replacement is `Riverbend Player`, and the values are `GCP_A=zzsynth-alpha-001` and `GCP_B=zzsynth-bravo-002`. Scratch runs pass `--list-dir` and `--values` pointing at these fixtures, so they never load the real lists.
- Scratch root for this task: `SP=/private/tmp/claude-501/-Users-jaime-workspace-futbold/5d66afb5-f2e6-4d6c-a453-a13aa4c81fb3/scratchpad/261114-wwi` (`mkdir -p` it). Delete it at the end of Task 3.
</privacy_rules>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@CLAUDE.md
@.planning/STATE.md
@.planning/phases/134-head-scrub-counts-only-measurement/134-REVIEW.md
@.planning/phases/136-publish-cleanup-done-docs/136-REVIEW-DISPOSITION.md

Facts established at planning time (HEAD f041c5b7):
- `bash local/134-value-gate.sh` wraps `python3 -I local/134-measure.py --gate "$@"`. It accepts `--last-commit`, `--list-dir DIR` and `--values FILE`.
- Grep baselines at HEAD (each gate below fails at HEAD, so none passes vacuously). In CLAUDE.md, `still held the real team name` = 0, `from a clean working tree` = 0, and the backticked team-name clause on line 757 = 1. In ImportPreviewTable.test.tsx, `csvName: 'C. Reeve',` = 0 and `matchedPlayerName: 'Caspian Reeve',` = 0. In local/134-measure.py, `header[-1].isdigit()` = 0, `internal error` = 0, `BINARY-SKIPPED` = 0, and `obs = dict` = 1 (line 1052). In local/134-apply.py, `internal error` = 0. In local/134-value-gate.sh, `AR-134-01` = 0.
- ImportPreviewTable.test.tsx lines 9 and 14: the 4-space-indented keys `csvName:` and `matchedPlayerName:`, each one single-quoted string plus a trailing comma. The old values occur nowhere else in the file or in any tracked file, and the test makes no text query. It asserts classes only.
- `Caspian Reeve` is pool player id 5 in `scripts/seed-demo.sql:19`.
- `verification.status` before this task: Phase 134 `stale`, Phase 135 `stale` (CLAUDE.md, changed by Phase 136), Phase 136 `passed`. CLAUDE.md is in all three reports' `covered_files`, so commit 1 will make Phase 136 read `stale` too. This task must NOT re-fingerprint or hand-edit any digest. The D-16 carve-out does not cover prose fixes, so re-verification is a v6.2-close decision. Record the before and after status in SUMMARY.
</context>

<tasks>

<!-- planner-discipline-allow: Traceback -->
(The literal above is a negative grep over captured scratch stderr logs, never over a source file, so naming it in an action is intended.)

<task type="auto">
  <name>Task 1: Tracked fixes IN-04, IN-05, IN-06, IN-07, frontend gate, commit 1</name>
  <files>CLAUDE.md, frontend/src/features/tournament/LeagueStandingsTable.test.tsx, frontend/src/features/import/ImportPreviewTable.test.tsx</files>
  <read_first>
    - .planning/phases/134-head-scrub-counts-only-measurement/134-REVIEW.md (IN-04 to IN-07)
    - CLAUDE.md lines 564-574 (D-16 carve-out paragraph) and line 757 (branding-drift paragraph). Both are safe to read.
    - frontend/src/features/tournament/LeagueStandingsTable.test.tsx lines 78-95 (safe to read)
    - Do NOT read ImportPreviewTable.test.tsx lines 9 or 14. Lines 1-8 and 15-76 may be read.
  </read_first>
  <action>
Follow the privacy_rules section above for every step.

0. Baseline: `bash local/134-value-gate.sh` must exit 0 on the clean tree before any edit. Record `gsd_run query verification.status <phaseDir>` for the phase directories of 134, 135 and 136 (status field only) for SUMMARY.

1. IN-04 (cheap prose, rule 2(b)). CLAUDE.md line 757, in the "Shell env BEATS `.env.local`" paragraph. The sentence ending "...the app showed "Riverbend FC" on the login page and nav while ..." closes with a clause that wraps the team-name description in backticks, as if it were a literal value. Replace that closing clause, up to and including its full stop, so the sentence ends with exactly: while `.env.local` still held the real team name. Do IN-04 before IN-05, because IN-05 can rewrap lines above 757. Use the Edit tool after reading line 757, and leave the rest of the line byte-identical.

2. IN-05 (cheap prose, rule 2(b)). In the "Carve-out for v6.2's privacy rewrite (Phase 134 D-16)" paragraph (CLAUDE.md about lines 564-574), change the sentence that begins "The proof is mechanical, never a judgment call:" so the operator is told to run the proof at the repo root from a clean working tree, and why. Target wording: The proof is mechanical, never a judgment call: run at the repo root from a clean working tree (it compares against the bytes on disk, not HEAD, and resolves `<file>` against the current directory), `python3 -I local/134-apply.py --verify-replacement-only <verification-commit> <file>` prints `REPLACEMENT-ONLY: ok` for every changed covered file, or ... (the rest is unchanged). "At the repo root" is needed because Task 2's WR-04 fix makes apply.py resolve PATH against the caller's cwd, and covered_files paths are repo-root-relative. Rewrap the paragraph to about 100 columns as the surrounding prose is wrapped. Change no other sentence.

3. IN-06. LeagueStandingsTable.test.tsx line 83: drop the `teamName` override argument from the `ourTeamRow(...)` call so the line reads `        rows: [ourTeamRow(), opponentRow()],`. Leave the comment on lines 89-92 alone: it already explains that the component renders VITE_TEAM_NAME for the isOurTeam row.

4. IN-07. Edit by line number without printing the old content. First assert the line shapes by printing only the indentation and key: `awk 'NR==9||NR==14{match($0,/^[ \t]*[A-Za-z]+:/); print NR": ["substr($0,RSTART,RLENGTH)"]"}' frontend/src/features/import/ImportPreviewTable.test.tsx` must print `9: [    csvName:]` and `14: [    matchedPlayerName:]`. Stop if it does not. Then replace the two whole lines in place with perl (portable on macOS): when `$.` is 9, set the line to four spaces + `csvName: 'C. Reeve',` + newline; when `$.` is 14, set it to four spaces + `matchedPlayerName: 'Caspian Reeve',` + newline. Use `\x27` for the single quotes inside the perl `-e` string. Then confirm with `sed -n '9p;14p'` (the new content is synthetic, so printing it is fine) and `git diff --numstat -- frontend/src/features/import/ImportPreviewTable.test.tsx`, which must read `2	2`. Both strings come from pool player id 5 in `scripts/seed-demo.sql`, and the MATCHED mapping now pairs a CSV initial form with its whole pool name.

5. Frontend gate (CLAUDE.md "Frontend test gate"). Run `npm --prefix frontend run lint`, then `npm --prefix frontend run build`, then `npm --prefix frontend run test > "$SP/vitest.log" 2>&1` and print only `grep -E 'Test Files|Tests ' "$SP/vitest.log"`. If that run is red, re-run with `npm --prefix frontend run test -- --no-file-parallelism > "$SP/vitest-serial.log" 2>&1` (memory: full vitest is flaky under default parallelism on this box). The serial run decides. If the serial run is also red, print only the failing test names (grep the log for lines starting with ` FAIL ` or containing `×`) and fix the cause. Never print a DOM dump. Record both runs' summary lines in SUMMARY.

6. Optional sanity, since CLAUDE.md changed: `bash scripts/__tests__/doc-links.test.sh` must print 0 failed.

7. Gate and commit. `bash local/134-value-gate.sh` must exit 0 with the pending change. Then `git add CLAUDE.md frontend/src/features/tournament/LeagueStandingsTable.test.tsx frontend/src/features/import/ImportPreviewTable.test.tsx` (explicit paths only) and commit with subject `fix(quick-261114-wwi): Phase 134 review fixes IN-04..IN-07`. The body has one line per finding, saying what changed without quoting any old value, and ends with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. After the commit, run `bash local/134-value-gate.sh` and `bash local/134-value-gate.sh --last-commit` (both exit 0) and `git show --stat HEAD` (exactly those 3 files). Record the short SHA for the disposition file.
  </action>
  <verify>
    <automated>grep -q 'still held the real team name' CLAUDE.md && grep -q 'from a clean working tree' CLAUDE.md && ! grep -q 'said `the real team name`' CLAUDE.md && awk 'NR==83 && index($0,"ourTeamRow()"){f=1} END{exit !f}' frontend/src/features/tournament/LeagueStandingsTable.test.tsx && awk -v s="csvName: 'C. Reeve'," 'NR==9 && index($0,s){f=1} END{exit !f}' frontend/src/features/import/ImportPreviewTable.test.tsx && awk -v s="matchedPlayerName: 'Caspian Reeve'," 'NR==14 && index($0,s){f=1} END{exit !f}' frontend/src/features/import/ImportPreviewTable.test.tsx && N=$(git show --format= --name-only HEAD) && test "$(printf '%s\n' "$N" | sort | tr '\n' ' ')" = "CLAUDE.md frontend/src/features/import/ImportPreviewTable.test.tsx frontend/src/features/tournament/LeagueStandingsTable.test.tsx " && bash local/134-value-gate.sh && bash local/134-value-gate.sh --last-commit && npm --prefix frontend run lint && npm --prefix frontend run build && L=/private/tmp/claude-501/-Users-jaime-workspace-futbold/5d66afb5-f2e6-4d6c-a453-a13aa4c81fb3/scratchpad/261114-wwi/vitest-verify.log && mkdir -p "$(dirname "$L")" && npm --prefix frontend run test -- --no-file-parallelism > "$L" 2>&1 && grep -E 'Test Files|Tests ' "$L"</automated>
  </verify>
  <done>
CLAUDE.md line 757 ends with the plain-prose clause (IN-04). The D-16 carve-out says to run the proof at the repo root from a clean working tree (IN-05). LeagueStandingsTable.test.tsx line 83 calls ourTeamRow() (IN-06). ImportPreviewTable.test.tsx lines 9 and 14 hold C. Reeve / Caspian Reeve (IN-07). Frontend lint, build and vitest (serial) are green. Commit 1 contains exactly the 3 files, and the value gate exits 0 before the commit, after it, and with `--last-commit`.
  </done>
</task>

<task type="auto" tdd="true">
  <name>Task 2: Untracked local/ tool fixes WR-01..WR-04, IN-01, IN-02, IN-03, IN-08, IN-09, red-checked in scratch repos</name>
  <files>local/134-measure.py, local/134-apply.py, local/134-value-gate.sh</files>
  <read_first>
    - .planning/phases/134-head-scrub-counts-only-measurement/134-REVIEW.md (WR-01 to WR-04, IN-01 to IN-03, IN-08 to IN-11)
    - local/134-measure.py lines 1-12 (docstring), 326-357 (is_binary, git, batch_read), 644-668 (stash/notes walk), 829-882 (emit, run_where), 1048-1056 (apply_exclusions), 1263-1406 (parse_args, main, __main__)
    - local/134-apply.py (whole file, 146 lines)
    - local/134-value-gate.sh (7 lines)
  </read_first>
  <behavior>
    Each check runs from a fresh scratch fixture and prints `<ID> GREEN` or `<ID> RED`. Before the tool edits, every check below reads RED. After them, every check reads GREEN.
    - WR-01-batch: batch_read on [HEAD:new file.txt, HEAD:a b c.txt, HEAD:present.txt] returns [None, None, b'present\n'] (before: ValueError).
    - WR-01-gate: the value gate on a scratch repo with a staged new file named `new file.txt` exits 0 with no Traceback (before: traceback, exit 1).
    - WR-01-verify: apply.py --verify-replacement-only HEAD "gone file.txt" exits 1 with a REPLACEMENT-ONLY: DIFFERS line and no Traceback (before: traceback).
    - WR-02: apply.py with no PATH exits 2 and rewrites nothing (before: exit 0, rewrites the scratch repo).
    - WR-04-resolve: from a subdirectory, apply.py only-here.txt rewrites sub/only-here.txt and prints APPLY: files_changed=1 replacements=1 (before: files_changed=0).
    - WR-04-verify: from that subdirectory, --verify-replacement-only HEAD only-here.txt exits 0 with REPLACEMENT-ONLY: ok (before: DIFFERS, exit 1).
    - WR-04-missing: apply.py nope-missing.txt exits 2, and stderr contains `argument 1` and not `nope` (before: exit 0).
    - IN-08-apply: apply.py on a chmod-000 file exits 2 with stderr exactly `134-apply: internal error: PermissionError` (before: traceback, exit 1).
    - WR-03: in a repo whose history (not HEAD) holds the needle, measure --scope all --expect-zero NAME exits 1 and prints EXPECT-ZERO: FAILED NAME (before: ok, exit 0). CONTROL, not red-checked: --scope head --expect-zero NAME on the same repo exits 0 with EXPECT-ZERO: ok, before and after.
    - IN-01: measure --scope head --where bin.dat prints exactly BINARY-SKIPPED (before: empty output).
    - IN-08-measure: measure --jobs abc --scope head --summary exits 2 with stderr exactly `134-measure: internal error: ValueError` (before: traceback, exit 1).
  </behavior>
  <action>
Follow the privacy_rules section above for every step. These files are gitignored, so nothing in this task is committed. Do not create `local/` files other than the edits below.

A. Build the red-check harness BEFORE touching any tool, under `$SP` (the scratch root from privacy_rules).
   - Synthetic fixture dir `$SP/fx`: `134-expressions.txt` holds the single line `literal:Zorblax Quillfeather==>Riverbend Player`. `134-labels.tsv` holds the single line P01, a TAB, FULL. `values.txt` holds the two synthetic GCP lines from privacy_rules.
   - Write `$SP/wr01.py`. It loads `/Users/jaime/workspace/futbold/local/134-measure.py` with importlib.util.spec_from_file_location (the same pattern apply.py lines 17-20 use), chdirs to the repo path given as argv[1], and calls `batch_read` on the three specs in the behavior block. It prints `WR-01-batch GREEN` when the result is exactly [None, None, b'present\n']. Otherwise it prints `WR-01-batch RED` plus the exception type name only, never the exception message.
   - Write `$SP/checks.sh` (bash, `set -u`, not `-e`). It `rm -rf`s and rebuilds `$SP/run` on every run and creates three scratch repos with `git init -q`. Every commit uses `git -c user.name=fixture -c user.email=fixture@example.invalid -c commit.gpgsign=false commit -q`.
     - `run/b`: commits `present.txt` (content `present`). Then it creates `new file.txt` (content `fresh`) and `git add`s it.
     - `run/a`: commits `top.txt` and `sub/only-here.txt` (each containing the needle line) and `sub/locked.txt` (content `x`).
     - `run/h`: commit 1 adds `a.txt` (the needle) and `bin.dat` (made with `printf 'x\0y'`); commit 2 overwrites `a.txt` with `clean`.
     - SAFETY: before any apply.py call, the script aborts with exit 3 unless `git -C "$SP/run/a" rev-parse --show-toplevel` equals `$(cd "$SP/run/a" && pwd -P)`.
     - Invoke the tools by absolute path (`/Users/jaime/workspace/futbold/local/...`). Every measure and gate call passes `--list-dir "$SP/fx" --values "$SP/fx/values.txt"`, and every apply call passes `--list-dir "$SP/fx"`.
     - Run the checks in the order of the behavior block: WR-01-batch (cwd any, repo `run/b`), WR-01-gate (cwd `run/b`), WR-02 (cwd `run/a`, then `git -C run/a checkout -q -- .` to restore), WR-04-resolve, WR-04-verify, WR-04-missing and IN-08-apply (cwd `run/a/sub`; chmod 000 `locked.txt` for IN-08-apply, then chmod 644), WR-01-verify (cwd `run/a`), WR-03 plus CONTROL, IN-01 and IN-08-measure (cwd `run/h`).
     - Capture stdout and stderr to files under `$SP/run` and decide GREEN or RED with exit codes plus `grep -c`/exact-string tests. The script prints only the `<ID> GREEN|RED` lines and a CONTROL line, and exits 0 only when all 11 IDs are GREEN and CONTROL is ok.
   - Run `bash $SP/checks.sh` on the UNMODIFIED tools. Expect all 11 IDs RED and CONTROL ok. If any ID reads GREEN now, that check is vacuous: fix the check, not the tool, before going on. Record the RED list for SUMMARY.

B. local/134-measure.py edits:
   - WR-01: in `batch_read`, decide from the last header token, as in the REVIEW's fix. Return None when `len(header) < 3 or not header[-1].isdigit()` (this covers `<spec> missing` and `<spec> ambiguous` whatever spaces the spec holds). Otherwise the size is `int(header[-1])`.
   - WR-03: in `main`, replace the head_files-only test. Checked scopes are `HISTORY_SCOPES` when `r.history`, else `('head_files', 'head_binary_files')`. A category is bad if any checked `r.cat[c][s]` is nonzero, or if `r.objects is not None` and any `r.obj[c]` value is nonzero. Keep the existing `EXPECT-ZERO:` and `META\texpect_zero` output text. Under `--broad`, only head_files is exclusion-adjusted (`recompute_head`), so a broad history run can now read FAILED on excluded history hits. That is the fail-loud direction, so say so in the docstring.
   - IN-01: in `run_where`, a binary target emits `BINARY-SKIPPED` plus a newline (no path) through `emit()`, exit 0.
   - IN-03: delete the unused local at the top of `apply_exclusions` (line 1052, the dict copy of `r.paths` that is never read; keep the `cur` line below it), and drop the unused `toplevel` parameter from `run_where`'s signature and its one call site in `main`.
   - IN-08: replace the `__main__` body with a try around `sys.exit(main(sys.argv[1:]))`. Re-raise `SystemExit`; any other `BaseException` calls `die('internal error: %s' % type(e).__name__)`, so the message text is never printed.
   - IN-02 (the REVIEW's alternative fix, documentation only): add one docstring line saying that `stash_notes` walks refs/stash and refs/notes/* with their ancestry, so it overlaps `blobs`/`messages`, and does not see reflog-only stash@{1..}; `--scope objects` is the only complete stash check. Add one docstring line on the new `--expect-zero` meaning (any nonzero row of any measured scope, including head binary and obj_* rows). Fix the existing exit-code line so it still reads 0 ok / 1 gate or expect-zero hit / 2 setup or internal error.

C. local/134-apply.py edits:
   - WR-02: after argument parsing and before loading any list, refuse a run with no PATH. Verify mode keeps its own message. Apply mode calls `die('name the paths to rewrite; a whole-tree run would rewrite the AR-134-01 lockfile integrity hit')`. Delete the `git ls-files` fallback branch, which can no longer be reached. Update the docstring usage so PATH... is required, not optional.
   - WR-04: record `orig_cwd = os.getcwd()` before the `os.chdir(toplevel)`. For each PATH argument k (1-based among the PATH arguments), join a relative path to `orig_cwd`, `normpath` it, realpath only its directory part (keep the final component unresolved so the symlink test still sees a link), and relativize against the realpath of the toplevel. A result equal to `..` or starting with `../` calls `die('path outside the repository: argument %d' % k)`. Both modes use the relativized paths for the git spec and for `open()`. In apply mode, validate EVERY named path before writing ANY file: a symlink, a missing path or a non-regular file calls `die('path not a regular file: argument %d' % k)`. Report the argument index only, never the path. In verify mode a path missing from the working tree stays a `REPLACEMENT-ONLY: DIFFERS ... lines=none` result (exit 1), because a deleted covered file is a real change, not a setup error.
   - IN-08: same `__main__` wrapper as measure.py, using apply.py's own `die` (prefix `134-apply: `).
   - Docstring: add that `--verify-replacement-only` compares `REV:PATH` with the bytes on disk, so it must run from a clean working tree, and that PATH resolves against the current directory. This matches the IN-05 CLAUDE.md wording.

D. local/134-value-gate.sh (IN-09): add one header comment line after line 3. It says binary files (a NUL in the first 8192 bytes) are not checked, by design, per AR-134-01. Change nothing else.

E. Re-run `bash $SP/checks.sh` after the edits. Expect all 11 IDs GREEN and CONTROL ok, exit 0. Parse-check both scripts without writing bytecode into the repo: `python3 -I -c "import ast,sys; [ast.parse(open(p).read()) for p in sys.argv[1:]]" local/134-measure.py local/134-apply.py`.

F. Real-repo confirmation (the real repo is never an apply.py toplevel):
   - `bash local/134-value-gate.sh` exits 0 on the clean tree.
   - `bash local/134-value-gate.sh --last-commit` exits 0, which re-checks commit 1 with the fixed engine.
   - `python3 -I local/134-measure.py --scope head --summary > "$SP/head.out" 2> "$SP/head.err"` exits 0 or 1, and `grep -c Traceback "$SP/head.err"` is 0. Do not print head.out. Record only its exit code and line count.

Residuals, recorded in the disposition in Task 3 with no code change:
- IN-10: VALIDATE's per-player shape check would need `134-map.tsv` loaded. The lists it guards were generated from the map by 134-gen.py, applied in Phases 134-135 and force-pushed. No new list will be validated. So this is a new check on a one-shot tool whose job is done (rule 2(a)).
- IN-11: 134-gen.py is a one-shot generator whose output was already applied to HEAD and to history. Fixing its group numbering cannot change applied bytes, and Phase 136's measurement reads 0 in all 42 SCOPE rows.
  </action>
  <verify>
    <automated>SP=/private/tmp/claude-501/-Users-jaime-workspace-futbold/5d66afb5-f2e6-4d6c-a453-a13aa4c81fb3/scratchpad/261114-wwi && bash "$SP/checks.sh" && grep -q 'header\[-1\]\.isdigit()' local/134-measure.py && ! grep -qE '^[^#]*obs = dict' local/134-measure.py && grep -q "internal error" local/134-measure.py && grep -q "internal error" local/134-apply.py && grep -q 'BINARY-SKIPPED' local/134-measure.py && grep -q 'AR-134-01' local/134-value-gate.sh && python3 -I -c "import ast,sys; [ast.parse(open(p).read()) for p in sys.argv[1:]]" local/134-measure.py local/134-apply.py && bash local/134-value-gate.sh && bash local/134-value-gate.sh --last-commit && { python3 -I local/134-measure.py --scope head --summary > "$SP/head.out" 2> "$SP/head.err"; rc=$?; test $rc -le 1; } && ! grep -q 'Traceback' "$SP/head.err"</automated>
  </verify>
  <done>
The pre-edit run of checks.sh read all 11 IDs RED (recorded). The post-edit run reads all 11 GREEN, with CONTROL ok, exit 0. Both scripts parse. In the real repo, the value gate exits 0 on the clean tree and with `--last-commit`, and `--scope head --summary` exits 0 or 1 with no Traceback. No file under the real repo was rewritten by apply.py, and `git status --porcelain` is empty.
  </done>
</task>

<task type="auto">
  <name>Task 3: 134-REVIEW-DISPOSITION.md (15 rows), commit 2, scratch cleanup</name>
  <files>.planning/phases/134-head-scrub-counts-only-measurement/134-REVIEW-DISPOSITION.md</files>
  <read_first>
    - .planning/phases/136-publish-cleanup-done-docs/136-REVIEW-DISPOSITION.md (shape to copy exactly)
    - .planning/phases/134-head-scrub-counts-only-measurement/134-REVIEW.md (finding titles and files)
  </read_first>
  <action>
Follow the privacy_rules section above for every step.

1. Write the new file `.planning/phases/134-head-scrub-counts-only-measurement/134-REVIEW-DISPOSITION.md` with the Write tool, in the 136 shape:
   - Heading `# Phase 134: Review Disposition`.
   - One intro paragraph: source review `134-REVIEW.md` (not edited); findings 0 critical, 4 warning, 11 info. Then the facts:
     - IN-04 to IN-07 were fixed in commit 1 (cite its short SHA) under CLAUDE.md rule 2(b). IN-04 and IN-05 are prose-only. IN-06 and IN-07 are fixture hygiene, kept green by the existing suite (record the vitest summary).
     - WR-01 to WR-04, IN-01, IN-02 (documentation, the REVIEW's alternative fix), IN-03, IN-08 and IN-09 were fixed in the untracked `local/` tools. `local/` is gitignored, so these have no commit.
     - The behavior fixes were red-checked in throwaway scratch repos with synthetic fixtures: 11 checks RED before the edits, GREEN after.
     - IN-10 and IN-11 are named residuals.
     - After the fixes, the value gate exited 0 and `--scope head --summary` ran with no traceback.
     - CLAUDE.md is in the `covered_files` of the 134, 135 and 136 VERIFICATION reports, and its edit leaves 136 `stale` alongside the already-stale 134 and 135. The D-16 carve-out does not cover prose fixes, so the remedy is re-verification, a v6.2-close decision not taken here.
   - The table header is exactly `| ID | Severity | File | Disposition | Commit | Note |` with the `|---|---|---|---|---|---|` separator. Then 15 rows in the order WR-01, WR-02, WR-03, WR-04, IN-01 ... IN-11. Severity is `Warning` or `Info`. File is the REVIEW's primary file (repo-relative, e.g. `local/134-measure.py`, `CLAUDE.md`). Disposition is `fixed` or `residual`. Commit is the commit-1 short SHA for IN-04 to IN-07, `— (untracked)` for the local/ fixes, and `—` for the residuals.
   - Each Note is one or two sentences: what changed and which red-check proves it (by check ID from Task 2). Residual notes start `NAMED RESIDUAL` and carry the written reason from Task 2's residual list. Notes use labels, paths, counts and the synthetic pool names only, never a fixture needle or any real value.

2. Gate and commit 2: `bash local/134-value-gate.sh` exits 0 with the pending file. Then `git add` that one path explicitly and commit with subject `docs(quick-261114-wwi): Phase 134 review disposition (15 findings)`. Add a one-line body and the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. After the commit, `bash local/134-value-gate.sh` and `bash local/134-value-gate.sh --last-commit` both exit 0, and `git show --stat HEAD` lists exactly that one file.

3. Record `verification.status` for the 134, 135 and 136 phase dirs again (status field only) for SUMMARY. Expected: 134 stale, 135 stale, 136 stale. Do not run `verification.fingerprint` and do not edit any VERIFICATION.md.

4. Cleanup: `rm -rf` the `$SP` scratch root from privacy_rules (only that directory, which this task created). Then confirm `git status --porcelain` is empty and no `scratchpad/` or stray file exists at the repo root. In SUMMARY, state that the executor committed the disposition file in commit 2, so the orchestrator's docs commit must not re-add it.
  </action>
  <verify>
    <automated>F=.planning/phases/134-head-scrub-counts-only-measurement/134-REVIEW-DISPOSITION.md && test -f "$F" && grep -q '^| ID | Severity | File | Disposition | Commit | Note |$' "$F" && test "$(grep -E '^\| (WR|IN)-' "$F" | cut -d'|' -f2 | tr -d ' ' | tr '\n' ' ')" = "WR-01 WR-02 WR-03 WR-04 IN-01 IN-02 IN-03 IN-04 IN-05 IN-06 IN-07 IN-08 IN-09 IN-10 IN-11 " && grep -qE '^\| IN-10 \| Info \| [^|]+ \| residual \|' "$F" && grep -qE '^\| IN-11 \| Info \| [^|]+ \| residual \|' "$F" && test "$(git show --format= --name-only HEAD)" = "$F" && bash local/134-value-gate.sh && bash local/134-value-gate.sh --last-commit && test -z "$(git status --porcelain)" && test ! -e /private/tmp/claude-501/-Users-jaime-workspace-futbold/5d66afb5-f2e6-4d6c-a453-a13aa4c81fb3/scratchpad/261114-wwi</automated>
  </verify>
  <done>
134-REVIEW-DISPOSITION.md exists with the 136 header and 15 rows in finding order. IN-10 and IN-11 are `residual` with written reasons, and every other row is `fixed` with its commit or `— (untracked)`. Commit 2 holds only that file, and the value gate exits 0 before it, after it, and with `--last-commit`. The scratch root is deleted and the working tree is clean.
  </done>
</task>

</tasks>

<threat_model>
Scaled per CLAUDE.md rule 4: this task takes no untrusted external input. The register below lists realistic failure modes only.

## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| private local data -> tracked files/commits/transcript | the untracked lists and `.env.local` hold real values; nothing derived from them may cross into the repo or the output |
| local tool -> real working tree | `local/134-apply.py` writes files under whatever git toplevel it runs in |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-261114wwi-01 | Information disclosure | IN-07 edit of ImportPreviewTable.test.tsx lines 9/14 | high | mitigate | Edit by line number with perl after a key-only awk shape check, no content diff of that file (`--stat`/`--numstat` only), value gate before and after commit 1 |
| T-261114wwi-02 | Information disclosure | vitest DOM dumps and `frontend/dist` (both carry `.env.local` values) | medium | mitigate | vitest output to a scratch log, only summary lines and failing test names printed; `frontend/dist` never opened |
| T-261114wwi-03 | Tampering | `134-apply.py` run against the real repo before WR-02 is fixed (would rewrite the AR-134-01 lockfile integrity hit) | high | mitigate | every apply.py call runs in a scratch repo behind a toplevel-equals-scratch assertion (exit 3 otherwise); no real-repo apply.py run in this task |
| T-261114wwi-04 | Information disclosure | tracebacks and fixture strings during red-checks | low | mitigate | synthetic needle, replacement and values only; scratch runs pass `--list-dir`/`--values` to the fixtures so real lists are never loaded; harness prints exception type names only |
| T-261114wwi-05 | Repudiation | a tool fix silently breaks the value gate (false accept on later commits) | medium | mitigate | real-repo gate run on the clean tree and with `--last-commit` after Task 2, and again around commit 2 |
| T-261114wwi-SC | Tampering | npm/pip/cargo installs | low | accept | no package is installed by this task |
</threat_model>

<verification>
- Commit 1 holds exactly CLAUDE.md and the two test files. Commit 2 holds exactly 134-REVIEW-DISPOSITION.md. No push.
- Frontend lint, build and serial vitest are green, recorded by summary lines only.
- checks.sh read 11/11 RED before the tool edits and 11/11 GREEN after, with CONTROL ok.
- `bash local/134-value-gate.sh` exited 0 before and after each commit, and `--last-commit` exited 0 after each commit.
- `python3 -I local/134-measure.py --scope head --summary` exited 0 or 1, with no Traceback.
- `verification.status` for 134, 135 and 136 is recorded before and after. 136 moving to `stale` is expected and is surfaced, not repaired.
- The scratch root is deleted and `git status --porcelain` is empty.
</verification>

<success_criteria>
All 15 findings carry a disposition row: 13 fixed and 2 named residuals with written reasons. The four tracked fixes ship in one commit, and the frontend gate is green. The untracked tools hold the 0/1/2 exit contract at every edge the review found, proven red-then-green in scratch repos. No real value appears in any file, commit message or output.
</success_criteria>

<output>
Create `.planning/quick/261114-wwi-fix-phase-134-code-review-findings/261114-wwi-SUMMARY.md` when done. Include:
- both commit SHAs, with the statement that the executor committed the disposition file (commit 2)
- the red-check RED list (before) and GREEN list (after)
- vitest summary lines (default and serial runs)
- value-gate exit codes around each commit
- the `--scope head --summary` exit code
- `verification.status` before/after for Phases 134, 135 and 136, with a note that 136 is now stale because CLAUDE.md is in its covered_files. Re-verification (not re-fingerprinting) is the route, and it is left as a v6.2-close decision.
</output>
