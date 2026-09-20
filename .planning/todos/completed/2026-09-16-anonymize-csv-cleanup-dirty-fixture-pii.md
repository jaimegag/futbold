---
created: 2026-09-16T15:40:48.000Z
title: "Anonymize scripts/__tests__/csv-cleanup-dirty.csv — pre-existing PII exposure of five real children's names"
area: testing
resolves_phase: null  # not a phase deliverable — a deliberate scope extension during Phase 96 code review
status: already-resolved
resolved_by_commit: 88403bc6
resolved_at: 2026-09-16T15:40:48.000Z
recorded_retroactively: 2026-09-19
files:
  - scripts/__tests__/csv-cleanup-dirty.csv
  - scripts/__tests__/csv-cleanup.test.sh
origin:
  milestone: v5.1
  finding: "Phase 96 code review — repo-wide PII sweep, outside the phase's own file scope"
  recorded_in:
    - .planning/milestones/v5.1-phases/96-position-vocabulary-import-translation/96-VERIFICATION.md
    - .planning/v5.1-MILESTONE-AUDIT.md
---

# Anonymize `csv-cleanup-dirty.csv` (pre-existing PII)

**This todo is a retroactive record of work that is already done.** It exists because the fix
shipped traced to no requirement and no todo, which made a real PII remediation undiscoverable in
the planning record. Phase 96's verifier flagged the traceability gap explicitly; the v5.1 milestone
audit re-raised it as the one item needing an operator decision. Recording it here — rather than
adding a requirement line — keeps `.planning/REQUIREMENTS.md`'s traceability table scoped to
milestone deliverables, and matches the verifier's own suggested remedy.

## What was wrong

`scripts/__tests__/csv-cleanup-dirty.csv` carried **five real children's first names** (12
occurrences), plus the real team code, opponent and match date — the same real match as the
pre-refresh `test-game.csv`. It had been committed since **Phase 43** (commit `ce9ef56f`), so the
exposure sat in the repository across many milestones before a repo-wide sweep during Phase 96's
code review found it.

## What was done

Commit **`88403bc6`** — *"fix(96): anonymize csv-cleanup dirty fixture and re-key its Otto
assertion"*:

- Byte-level substitution that preserves every structural quirk the parser-bug-fix assertions
  depend on: the leading UTF-8 BOM, all trailing whitespace, the all-comma row, and the double-LF
  terminator.
- The single name-keyed assertion in `scripts/__tests__/csv-cleanup.test.sh` moved with the fixture.
- Assertion count unchanged at 13, so `verify_own_assertion_count` and the README entry both still
  hold.

Done at explicit operator direction as a deliberate scope extension, not silently absorbed into
Phase 96.

## Why it is not covered by TEST-21

TEST-21's wording scopes to "both committed SubTime CSV fixtures" — the two fixtures under
`backend/src/test/resources/csvimport/`. `csv-cleanup-dirty.csv` lives under `scripts/__tests__/`
and serves the bash cleanup-script suite, so it falls outside that requirement's stated scope. The
two are separate pieces of work that happened to be found by the same sweep.
