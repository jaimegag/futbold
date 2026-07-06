# Phase 59: CSV Import Hardening - Context

**Gathered:** 2026-07-01
**Status:** Ready for planning

<domain>
## Phase Boundary

Close the remaining raw-500 paths in SubTime CSV import so every malformed or
hand-edited upload fails gracefully with a descriptive **HTTP 400**. v3.3 already
hardened the date parse; this phase extends the same pattern to the score parse,
the substitution parse, and every numeric-cell `parseInt` in `CsvParser`.

**In scope:** Backend only — `CsvParser.parse` throws `IllegalArgumentException`
with a friendly message, which `CsvImportService` already maps to 400; new
`CsvParserTest` cases covering score / sub / numeric failures.

**Out of scope:** Frontend import UI changes (it already surfaces the 400 body),
new endpoints, changes to the well-formed parse/confirm flow.

</domain>

<decisions>
## Implementation Decisions

### Error Message Detail (IMPT-12)
- **D-01:** Friendly 400 messages use **field + offending value + row/location context**.
  Name the field, echo the bad value in quotes, and point to *where* it occurred
  (player name for stats rows; line/section context for metadata). Examples:
  - `Minutes value 'abc' for player 'John' is not a number`
  - `Score field on metadata line is garbled: 'Score: 3:'`
  - `Substitution at 45:00 missing ' IN ': 'Bob OUT'`
- **D-02:** This matches the style of the existing v3.3 date messages (which quote the
  bad value), just with added location context. Never let the raw Java
  `For input string: "x"` text or an `ArrayIndexOutOfBoundsException` surface.

### Coverage Scope (IMPT-11 + IMPT-12)
- **D-03:** Harden **every raw `parseInt` and structural split in the parser in one pass**,
  not just the named failure points. Specifically:
  - **Named sites (IMPT-11):** Score field parse (missing `Score:` marker, missing `:`
    separator, non-numeric goals — `CsvParser.java:77-85`); Subs ` IN ` separator
    (`CsvParser.java:203-206`).
  - **Numeric cells (IMPT-12):** minutes played (`:154`), score digits (`:82,85`).
  - **Also (close ALL remaining raw-500 paths):** position minutes (`:160`),
    sub minute (`:198`), event minute (`:244`).
  - Rationale: same file, same pattern — closing everything now avoids a follow-up
    hardening phase.

### Claude's Discretion
- Whether to introduce a shared helper (e.g. `parseIntOrThrow(value, fieldContext)`)
  vs. inline try/catch at each site — planner/executor decides.
- Exact final message wording (within the D-01 style contract).
- Test-input construction: mutating the real fixture CSV in-test vs. inline
  hand-written malformed strings — executor decides. Success criterion 5 only
  requires new `CsvParser` unit tests covering the score/sub/numeric cases.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements
- `.planning/REQUIREMENTS.md` — **IMPT-11** (score/sub parse → descriptive 400, no raw
  500) and **IMPT-12** (non-numeric cell → friendly message, not raw
  `For input string`). Both ride the same file.

### Code to harden
- `backend/src/main/java/com/futbold/csvimport/CsvParser.java` — the pure parser; all
  target `parseInt` / split sites live here (see D-03 line refs).
- `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` §49-51 — the
  established `catch (IllegalArgumentException)` → `ResponseStatusException(BAD_REQUEST, e.getMessage())`
  mapping. **Do not change** — the parser throwing `IllegalArgumentException` is the
  contract; the service already turns it into a 400.

### Test pattern to follow
- `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` §143-165 — existing
  `missingDateThrowsIllegalArgument` / `invalidDateFormatThrowsIllegalArgument` tests
  show the `assertThrows(IllegalArgumentException.class, ...)` + message-assert pattern
  to mirror for the new score/sub/numeric cases.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- The v3.3 date-parse hardening (`CsvParser.java:58-74`) is the exemplar: guard the
  precondition, throw `IllegalArgumentException` with a quoted-value message.
- `CsvImportService` exception→400 mapping already exists — no service changes needed.

### Established Patterns
- **Parser stays pure** (no Spring, no DB) and signals bad input only via
  `IllegalArgumentException`. Keep that contract.
- Tests load fixture CSV lines and assert on thrown message text.

### Integration Points
- Only connection is `CsvImportService.parse()` calling `CsvParser.parse(lines)` and
  catching `IllegalArgumentException`. The frontend import flow consumes the 400 body
  message unchanged.

</code_context>

<specifics>
## Specific Ideas

Message contract (D-01) is the concrete "I want it like X" anchor:
- `Minutes value 'abc' for player 'John' is not a number`
- `Score field on metadata line is garbled: 'Score: 3:'`
- `Substitution at 45:00 missing ' IN ': 'Bob OUT'`

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope. (Frontend import-UI error surfacing was
raised as an option but declined; it's already handled and out of this backend phase.)

</deferred>

---

*Phase: 59-csv-import-hardening*
*Context gathered: 2026-07-01*
