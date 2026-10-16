# Phase 122: Position Mapping Doc - Pattern Map

**Mapped:** 2026-10-15
**Files:** 2 (1 new doc, 1 one-line edit). **Analogs:** 2 / 2

| File | Role | Data Flow | Analog | Match |
|------|------|-----------|--------|-------|
| `docs/POSITION-MAPPING.md` (new) | doc | n/a | `docs/DB-MIGRATION.md` | role-match |
| `README.md` (edit line 19) | doc | n/a | README lines 165-166 | exact |

## Pattern Assignments

### `docs/POSITION-MAPPING.md`

**Analog:** `docs/DB-MIGRATION.md` (tracked, verified by `git ls-files`).
- Opens with `# Title`, then a 2-3 line intro paragraph, then `## ` sections.
- Tables use `| Col | Col |` with a `|---|---|` separator. Inline code in backticks.
- Internal anchors like `[Prod-Import Safety Guard](#prod-import-safety-guard-type-to-confirm)`.

**Doc-links gate** (`scripts/__tests__/doc-links.test.sh` lines 72, 144-157). It extracts every backticked span and every `](target)`, then keeps only those starting with `.planning|scripts|backend|frontend|docs|.github/`.
- It skips spans containing whitespace, `..`, `::`, `…` or any of `* ? < > { } $`. It strips a trailing `:LINE`. It also skips gitignored paths.
- Any other backticked repo path must resolve on disk. Put the paths only in the closing "Source of truth" section (D-122-08), e.g. `backend/src/main/java/com/futbold/csvimport/PositionLabelTranslator.java`.
- Do NOT backtick abbreviated paths such as `backend/.../X.java`. The `...` span is skipped, so it is harmless, but avoid it.
- Do NOT cite `.planning/phases/...` D-ids as paths. Plain `D-120-01` text is fine.
- Do NOT backtick a path that is not tracked, such as a scratch file.
- Position codes (`LCB`, `LM`) and "refused (400)" cells do not begin with a prefix, so they are safe.

**Real-export columns** (the fixtures do not all have a column-header row):
- `test-game-9v9-1323.csv` line 3 is a true header: `Name,  Play Time (mins), GK,LB,CB,RB,LM,RM,LF,CF,RF, Bench`
- `test-game.csv` (7v7) and `test-game-9v9.csv` (1-2-1-2-2-1) line 3 is only `     Name,  Number, Play Time (mins)`. The rows carry `label,minutes` pairs, e.g. 7v7 `Anders  ,3,36, LM,10,RB,0,CM,4,LB,21,,` and 9v9 `Alvaro  ,4,31, RF,20,RB,11,,`.
- So the executor must derive the 7v7 and 9v9 column sets from the union of labels across the data rows, e.g. `grep -o` over all rows. Do not copy from memory. The CONTEXT lists `GK,LB,RB,LM,CM,RM,ST` (7v7) and `GK,LB,RB,LM,CM,RM,LF,RF,ST` (9v9); confirm against the rows.

**Refusal strings, exact** (`backend/src/main/java/com/futbold/csvimport/CsvImportService.java`). Quote with `<...>` placeholders:
- Formation signature (9v9, lines ~281-285):
  `This CSV has minutes in its <LABEL> column, which only a <other> SubTime export has, but the formation is <formation> — set the Formation picker to <other> and import again.`
  - Sets (lines 250-253): formation 1-2-1-2-2-1 refuses `CB`, `CF`; formation 1-3-2-3 refuses `CM`, `ST`.
- 9v9 columns in a 7v7 tournament (lines ~309-312):
  `This CSV has minutes in its <LABEL> column, which only a 9v9 SubTime export has, but the tournament is 7v7 — pick a 9v9 tournament and import again.`
  - Set (line 260): `LF`, `RF` only. Applies when squadSize == 7. A zero-minute cell is skipped, so only non-zero minutes trigger it.
- Duplicate target code (lines ~214-217):
  `Position labels <A> and <B> both map to <CODE> for <player> in this <9v9 match (formation X)|NvN match> — remove one column from the CSV and re-import.`
  - The LM+RM→CM merge (1-3-2-3) is the carve-out above this throw (line ~205, `minutesByCode.merge(code, pm.minutes(), Integer::sum)`). Re-read the condition at lines ~190-206 before writing the prose.
- Formation helpers (lines 230-236), which may be mentioned: `Formation '<x>' is not valid for a NvN match — choose a 9v9 match or leave the formation out.` and `Unknown formation '<x>' — use 1-2-1-2-2-1 or 1-3-2-3, or leave the formation out.`
- Default (line ~240): a non-9v9 match stores NULL formation. A 9v9 match uses the requested, else the stored, else `1-2-1-2-2-1`. 11v11 has no format guard (`if (squadSize != 7) return;`).

**Mapping truth:** `PositionLabelTranslator.translate()` and its Javadoc table. I did not read it, so the executor re-derives every row from it per D-122-06 and records the result in the SUMMARY.

### `README.md` line 19

**Analog:** README lines 165-166, the exact link syntax used for docs pages:
```markdown
- **[docs/DB-MIGRATION.md](docs/DB-MIGRATION.md)** — copy data between ...
```
Current line 19:
```markdown
- **SubTime CSV import** — import a match export from SubTime to populate stats automatically, with a player-mapping preview and conflict handling before committing
```
Append a link in a relative-path form, e.g. `... before committing (see [docs/POSITION-MAPPING.md](docs/POSITION-MAPPING.md) for how SubTime positions map)`. Markdown links to `docs/...` are checked by the gate, so the doc file must exist in the same commit.

## Shared Patterns
- Run `bash scripts/__tests__/doc-links.test.sh` in a clean throwaway worktree (CLAUDE.md step 4). A working-tree run is not evidence.
- No new tests or guards (D-122-05). No scratch files in the repo.

## No Analog Found
None. There is no existing manager-facing mapping doc, but the style analog is sufficient.

## Metadata
**Search scope:** `docs/`, `README.md`, `scripts/__tests__/doc-links.test.sh`, `CsvImportService.java` (lines 205-315 only), the fixtures. `PositionLabelTranslator.java` was not read.
