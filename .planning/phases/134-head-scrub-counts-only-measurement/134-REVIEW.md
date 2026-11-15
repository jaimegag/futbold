---
phase: 134-head-scrub-counts-only-measurement
reviewed: 2026-11-14T23:45:00Z
depth: standard
files_reviewed: 10
files_reviewed_list:
  - local/134-measure.py
  - local/134-measure.sh
  - local/134-apply.py
  - local/134-value-gate.sh
  - local/134-gen.py
  - scripts/seed-demo.sql
  - frontend/src/features/tournament/LeagueStandingsTable.test.tsx
  - frontend/src/features/roster/PlayerTable.test.tsx
  - frontend/src/features/import/ImportPreviewTable.test.tsx
  - CLAUDE.md
findings:
  critical: 0
  warning: 4
  info: 11
  total: 15
  necessity: 0
status: issues_found
---

# Phase 134: Code Review Report

**Reviewed:** 2026-11-14T23:45:00Z
**Depth:** standard
**Files Reviewed:** 10
**Status:** issues_found

## Summary

Reviewed the counts-only measurement engine and its wrappers (`local/134-measure.py`, `134-measure.sh`, `134-value-gate.sh`), the HEAD scrub tool (`134-apply.py`), the list generator (`134-gen.py`), the synthetic pool (`scripts/seed-demo.sql`), the three edited frontend tests, and the two CLAUDE.md passages Phase 134 touched. CLAUDE.md was reviewed only for those two passages.

Privacy handling: no file under `local/` other than the five listed tools was opened, and no tool was run. The only commands run were: the three test files under vitest (`--no-file-parallelism`, 3 files / 72 tests, all passing), a `git cat-file --batch` probe in a throwaway repo in the scratchpad, and path-only `git ls-files` / `file --mime-encoding` scans. This report contains no real value. Findings about values cite file:line and label only.

Overall: no path was found by which the measurement prints a value on stdout. Every report goes through `emit()` and its SELF-LEAK scan, the gate and classify paths withhold value-bearing paths, and setup errors print line numbers only. Missing, empty and short lists fail with exit 2 as D-08 requires. HEAD, every blob of every ref, commit messages, tag messages, paths, ref names, stash/notes and (with `--scope objects`) every stored object are all covered. The real defects are at the edges:

- `batch_read` mis-parses git's `missing` reply for any spec containing a space. The gate, `--where` and `--verify-replacement-only` then crash with exit 1 (the "hit" code), and the traceback can echo a path fragment to stderr without the SELF-LEAK scan.
- `134-apply.py` run with no paths rewrites the known AR-134-01 TEAM_ABBR hit inside `frontend/package-lock.json`'s `integrity` value. Phase 135 had to special-case this; apply.py never did.
- `--expect-zero` checks `head_files` only, yet prints `ok` under `--scope all`/`objects` next to nonzero history rows. Phase 135 research already tripped on this (Pitfall 7).
- `134-apply.py` silently skips a named path it cannot find, and resolves relative paths against the repo root rather than the caller's cwd, then reports `files_changed=0`, exit 0.

The three test files are correct and green. Remaining test findings are fixture-hygiene Info items.

Necessity: assessed against `necessity-review.md`. No finding qualifies. The literal-line parsing that `134-gen.py` never emits is instantiated by Phase 135's GCP literal lines, so it is not generality without instantiation.

## Warnings

### WR-01: `batch_read` crashes on a missing spec that contains a space (gate, `--where`, verify-replacement-only)

**File:** `local/134-measure.py:340-357` (call sites `:871`, `:973-974`; `local/134-apply.py:87`)
**Issue:** For a spec that does not resolve, `git cat-file --batch` echoes the spec back as `<spec> missing`. Confirmed in a throwaway repo: `HEAD:new file.txt` returns `HEAD:new file.txt missing`. `batch_read` splits the header on spaces and tests only `header[1] == b'missing'`. With one space in the path, `header[1]` is a path fragment, so it falls through to `int(header[2])` and raises `ValueError`. This hits:
- the D-11 gate in worktree mode, which looks up `HEAD:<p>` for every staged new file and `:<p>` for every deleted one;
- `--where` in head scope;
- `134-apply.py --verify-replacement-only` for a path absent at the old revision.

Three consequences:
1. The tool dies with Python's default exit code 1, which the contract reserves for "a hit". So a crash reads as "offender found" or "DIFFERS" instead of the documented exit 2 for a setup error.
2. With two or more spaces in the path, the `ValueError` message is `invalid literal for int() ... b'<fragment>'`. That echoes a piece of the path name to stderr, and no SELF-LEAK scan covers stderr. If a path name carries a name form, that fragment is a value.
3. The gate cannot check the very change it exists to check, e.g. a staged `Screenshot 2026-....png` or a planning file named with spaces.

No tracked path contains a space today (`git ls-files | grep -c ' '` = 0), so this is latent, but any new file with a space in its name triggers it.
**Fix:** Decide from the last token, which is the size only on success:
```python
header = out[pos:eol].split(b' ')
pos = eol + 1
if not header[-1].isdigit():          # "<spec> missing" / "<spec> ambiguous"
    res.append(None)
    continue
size = int(header[-1])
```
Also see IN-08 (map any unexpected exception to exit 2 with a fixed message).

### WR-02: `134-apply.py` with no path arguments corrupts the AR-134-01 lockfile `integrity` hit

**File:** `local/134-apply.py:121-140`
**Issue:** The docstring's default mode (no `PATH...`) walks `git ls-files` and applies every precise line, the two TEAM_ABBR rows included, to every text file. `134-SECURITY.md` AR-134-01 records that the TEAM_ABBR needle still has one coincidental hit inside a `frontend/package-lock.json` `integrity` value at HEAD. The measurement counts it with the same regex, which is why `--expect-zero NAME,TEAM` exits 1. Running apply.py without paths would therefore rewrite that base64 digest. The next `npm ci` fails with EINTEGRITY, and the `test-frontend`/`security-scan` jobs that gate the Cloud Run deploy go red. Binary files are skipped, but the lockfile is text. Phase 135's file-info callback had to special-case `"integrity"` lines in `package-lock.json` (135-01-PLAN). apply.py still has no such exclusion, and Phase 134 avoided the problem only because every plan passed explicit path lists. A second "make sure HEAD is clean" run is a realistic accident (rule 1).
**Fix:** Mirror the Phase 135 callback. For a path whose basename is `package-lock.json`, apply the replacements line by line and skip lines containing `b'"integrity"'`. Alternatively, refuse the no-path mode:
```python
if not paths:
    die('name the paths to rewrite; a whole-tree run would touch the AR-134-01 lockfile integrity hit')
```

### WR-03: `--expect-zero` checks `head_files` only but prints `ok` under history scopes

**File:** `local/134-measure.py:1393-1400`
**Issue:** `bad = [c for c in args.expect_zero if r.cat[c]['head_files']]` ignores `head_binary_files`, every history scope (`blobs`, `blobs_binary`, `commits`, `messages`, `tag_messages`, `ref_names`, `paths`, `stash_notes`) and every `obj_*` scope. `--scope objects --expect-zero NAME,TEAM` therefore prints `EXPECT-ZERO: ok` and exits 0 directly beneath SCOPE rows that may be nonzero. The flag name and the docstring ("1 gate/expect-zero hit") give no hint of this. It already misled once: Phase 135 research (135-RESEARCH.md:474, "Pitfall 7") had to warn that the flag "proves nothing about history" and switch to a TSV awk assertion. Nothing about the scrub was wrongly accepted, because the later checks used SCOPE rows, but the flag is a standing trap for the operator's re-runnable measurement.
**Fix:** Check every scope the run measured, or name the one it checks:
```python
scopes = list(HISTORY_SCOPES) if r.history else ['head_files', 'head_binary_files']
bad = [c for c in args.expect_zero if any(r.cat[c][s] for s in scopes)
       or (r.objects is not None and any(r.obj[c].values()))]
```
If head-text-only is the intended meaning, print it as `EXPECT-ZERO(head_files): ok` and refuse the flag with `--scope all|objects`.

### WR-04: `134-apply.py` silently skips a named path it cannot find, and resolves relative paths against the repo root

**File:** `local/134-apply.py:73`, `:121-130`
**Issue:** `os.chdir(<toplevel>)` runs before the explicit `PATH...` arguments are resolved, so a relative path given from a subdirectory points at the wrong file. A path that is missing, mistyped or a symlink is then dropped by `if os.path.islink(p) or not os.path.isfile(p): continue`. The run prints `APPLY: files_changed=0 replacements=0` and exits 0, which reads exactly like "already clean". On operator input a false accept is the worse direction (fail loud over silent). `134-measure.py --test-counts`/`--where` already resolve against `orig_cwd`, so apply.py is inconsistent with its sibling.
**Fix:** Resolve named paths against the original cwd before `chdir`, relativize them to the toplevel, and `die('path not a regular file: argument %d' % k)` for any named path that is missing or not a regular file. Report by argument index, not by name, so no value can be echoed.

## Info

### IN-01: `--where` on a binary file prints nothing, indistinguishable from "no hits"

**File:** `local/134-measure.py:874-877`
**Issue:** For a binary file `out = b''`, so the output is empty and the exit code 0, the same as a clean text file. Plan 134-04's tracer used `test -z "$W"` as its pass condition, so a binary target would pass vacuously.
**Fix:** Emit a fixed `BINARY-SKIPPED` line (no path) or exit 3 for binary input.

### IN-02: `stash_notes` overcounts via ancestry and misses older stash entries

**File:** `local/134-measure.py:646-666`
**Issue:** `git rev-list --objects refs/stash` and `git log refs/stash` walk the whole ancestry. A stash commit's parent is a `main` commit, so the stash ref counts as a hit whenever any main-history blob or message has one. The scope then duplicates `blobs`/`messages` rather than isolating stash content. Conversely, `stash@{1..n}` live only in the reflog, which neither `--all` nor this loop walks, so they are covered only by `--scope objects`.
**Fix:** Use `git rev-list --objects refs/stash --not --branches --tags` (and the same for `git log`), and walk `git stash list --format=%H` (or the stash reflog) for older entries. Alternatively, document that `--scope objects` is the only complete stash check.

### IN-03: Dead code

**File:** `local/134-measure.py:1052`, `:861`
**Issue:** `obs = dict(r.paths)` in `apply_exclusions` is never read. `run_where`'s `toplevel` parameter is unused.
**Fix:** Delete both.

### IN-04: CLAUDE.md branding-drift sentence formats a description as a literal value

**File:** `CLAUDE.md:757`
**Issue:** "...while `.env.local` said `the real team name`." The backticks render the phrase as if it were the literal string stored in `.env.local`. The D-15 reword meant a description, not a value. This is a cheap prose fix (rule 2(b)).
**Fix:** "...while `.env.local` still held the real team name."

### IN-05: The D-16 carve-out's mechanical proof reads the working tree, not HEAD

**File:** `local/134-apply.py:94-98`; `CLAUDE.md:564` (carve-out paragraph)
**Issue:** `--verify-replacement-only REV PATH` compares the replacements applied to `REV:PATH` against the bytes on disk. The carve-out says the proof covers "every line that changed in its covered files since its verification commit", meaning the committed state. A dirty working tree makes the proof cover uncommitted bytes, and nothing says to run it from a clean tree.
**Fix:** Read the new side from `HEAD:<path>` through `batch_read` (with the WR-01 fix). Alternatively, add "from a clean working tree" to the carve-out sentence.

### IN-06: `LeagueStandingsTable.test.tsx` override value is never rendered

**File:** `frontend/src/features/tournament/LeagueStandingsTable.test.tsx:83`
**Issue:** `ourTeamRow({ teamName: 'Riverbend FC' })` passes a value the component never shows: for `isOurTeam` rows it renders `VITE_TEAM_NAME ?? 'My Team'` (`LeagueStandingsTable.tsx:40`, `:135`). The test's own comment (lines 89-92) says so. The scrubbed value is dead fixture data, and the assertion locates the row by the opponent's absence. The test is correct and green.
**Fix:** Drop the override (`ourTeamRow()`), so the fixture doesn't suggest the team name is under test.

### IN-07: `ImportPreviewTable.test.tsx` fixture left as a hybrid name after a LAST-form swap

**File:** `frontend/src/features/import/ImportPreviewTable.test.tsx:9`, `:14`
**Issue:** `matchedPlayerName` on line 14 now combines a given name that is not in the synthetic pool with a pool surname, and has no initial/surname relationship to the `csvName` on line 9. The test asserts only classes, so behavior is unaffected. But success criterion 2 makes `scripts/seed-demo.sql` the only source of replacement names, and a half-swapped fixture is the shape a reader will copy.
**Fix:** Use a whole pool name and a matching CSV form, e.g. `csvName: 'C. Reeve'`, `matchedPlayerName: 'Caspian Reeve'`.

### IN-08: Uncaught exceptions exit 1 (the "hit" code) and print unscanned tracebacks

**File:** `local/134-measure.py:1405-1406`, `:1316`, `:181`; `local/134-apply.py:131-138`, `:145-146`
**Issue:** The contract is 0 ok / 1 hit / 2 setup error, but any uncaught exception exits 1. Examples: `--jobs abc` (`int()`), `text.index(';')` in `parse_seed_pool` when the players block has no terminator, and an `OSError` on `open(p)` in apply.py. An exception's message (for example `PermissionError: ... '<path>'`) goes to stderr with no SELF-LEAK scan. WR-01 is the concrete instance.
**Fix:** In each `__main__` block: `try: sys.exit(main(...)) except SystemExit: raise except BaseException as e: die('internal error: %s' % type(e).__name__)`. This prints the type name only, never the message.

### IN-09: The value gate scores every binary file as zero counts; the header doesn't say so

**File:** `local/134-measure.py:932-933`; `local/134-value-gate.sh:2-3`
**Issue:** `counts_of` returns zeros for any binary blob, so a newly added binary that carries a value passes the gate. This is deliberate (AR-134-01: 12 tracked binaries match TEAM_ABBR coincidentally), but the gate's header promises to "refuse a pending change or the last commit that adds a real value".
**Fix:** Add "binary files (NUL in the first 8192 bytes) are not checked, AR-134-01" to the header comment.

### IN-10: `--validate` accepts any pool shape, not the shape of the player the label is mapped to

**File:** `local/134-measure.py:1243-1253`
**Issue:** For NAME labels, `good = joined in shapes`, and `shapes` is the union over all 19 pool players. A line that replaces P01's first name with the synthetic first name mapped to P02 passes VALIDATE, which breaks D-12's "one fixed map, name parts follow the person". `134-gen.py` builds the lines from the map, so this is unlikely, but VALIDATE is the only check that would catch a hand edit.
**Fix:** Load `134-map.tsv` and require `joined in pool_shapes([mapped_row])` for that label.

### IN-11: `134-gen.py` `\1` targets the wrong group for a multi-word given name or surname

**File:** `local/134-gen.py:69-70`, `:236-249`
**Issue:** `words_rx` joins the words of a multi-word part with a capturing `(\s+)` (or `SEP`). For a two-word first name, group 1 is then the whitespace inside the first name, not the separator between first name and surname. The replacement `'%s\\1%s'` still yields the synthetic name, but it carries the wrong separator, for example a line break between the parts is lost or moved. Single-word parts are unaffected.
**Fix:** Use a non-capturing joiner inside a part (`(?:\s+)`, `(?:[-_. ]?)`) so group 1 is always the inter-part separator.

---

_Reviewed: 2026-11-14T23:45:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
