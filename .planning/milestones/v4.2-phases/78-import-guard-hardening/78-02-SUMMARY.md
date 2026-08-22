---
phase: 78-import-guard-hardening
plan: 02
subsystem: infra
tags: [bash, ci, security-hardening, db-migration, guard, url-parsing]

# Dependency graph
requires:
  - phase: 78-import-guard-hardening (plan 01)
    provides: CONFIRM_TARGET_DB_OK runtime sentinel and danger-site checks in both importers, confirm-target.test.sh grown to 90 assertions
provides:
  - _parse_db_url shared fail-closed URL decomposition in scripts/lib/confirm-target.sh, consumed by both sanitize_db_url and derive_target_db
  - All four OPS-13 degenerate-URL shapes fixed (trailing-slash and no-path userinfo leaks, ?query-slash derived-name hijack, unencoded-'/' password) — each now derives correctly or aborts with an actionable, credential-free message
  - Four sanctioned golden-matrix expected-value flips (D-11/D-12), landed test-first so the suite's red-to-green transition is attributable to the parser
  - Updated CALLER CONTRACT in confirm-target.sh documenting the new fail-closed, stderr-writing contract for sanitize_db_url/derive_target_db
affects: [78-03-db-migration-docs, 79-cloud-identity-de-hardcoding]

# Actuals (#2632)
actuals:
  tokens: 6800
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Single shared decomposition function consumed by multiple thin wrappers, rather than two independent regexes each guessing at the same boundary — divergence between guessers was the actual root cause of three of the four OPS-13 defects, and a single parser structurally cannot diverge from itself."
    - "Test-first sanctioned expected-value flips (D-11/D-12): same case numbers and input variables, new expected values, relabelled and cited to the requirement/decision ids, landed in a commit before the implementation exists — so the suite's red-to-green transition is direct evidence the parser (and nothing else) is what changed the four pinned outcomes."
    - "Bash parameter expansion + case glob matching in place of sed for security-sensitive string boundary-finding, eliminating a BSD/GNU sed parity question entirely rather than managing it."

key-files:
  created: []
  modified:
    - scripts/lib/confirm-target.sh
    - scripts/__tests__/confirm-target.test.sh

key-decisions:
  - "_parse_db_url implemented as pure bash parameter expansion (RESEARCH's tested recommendation), not a sed rewrite — zero sed invocations means zero BSD/GNU sed parity risk, and the RESEARCH transcript already empirically verified this exact function body against all 17 previously-passing cases, the 4 sanctioned flips, and 4 additional edge cases (23/23) before this plan copied it verbatim."
  - "sanitize_db_url strips a single leading userinfo prefix found by the shared parser rather than reconstructing the URL from parsed parts — reconstruction would have dropped the query string that golden-matrix case 3 pins."
  - "The wave-1 SANITIZE_SED_LITERAL/DERIVE_SED_LITERAL exactly-once assertions are repointed (not deleted) to PARSE_FN_LITERAL (\"_parse_db_url\"), preserving the anti-re-inlining property (T-77-10) against the new canonical implementation artifact, per RESEARCH Pitfall 3."
  - "Comment text throughout the library and test-suite edits deliberately avoids the literal substrings 'sed' and 'set -euo pipefail' — Task 2's own acceptance criteria grep the whole file unfiltered for both, which also matches inside ordinary English words (\"closed\", \"guessed\", \"used\", \"parsed\") and inside the library's own header prose, not just literal sed invocations."

patterns-established:
  - "Fail-closed URL/string decomposition: refuse to guess on any of a small, explicitly enumerated set of malformed shapes, write one credential-free actionable line to stderr, return non-zero, and let the caller's own strict-mode bare assignment do the aborting — no explicit `exit` needed inside the parsing function itself."

requirements-completed: [OPS-13]

coverage:
  - id: D1
    description: "All four OPS-13 degenerate-URL shapes (trailing-slash and no-path userinfo leaks, ?query-slash hijack, raw-slash password) now derive the correct database name or abort with a credential-free, actionable message — proven on the four flipped golden-matrix cases plus new abort-path and credential-non-leak assertions."
    requirement: "OPS-13"
    verification:
      - kind: unit
        ref: "scripts/__tests__/confirm-target.test.sh#8: HARDENED (OPS-13/D-03) - trailing slash derives 'futbold' / #9: HARDENED (OPS-13/D-02) - no path segment now fails closed / #10: HARDENED (OPS-13/D-03) - query-slash no longer hijacks, derives 'futbold' / #9: HARDENED (OPS-13/D-04) - raw slash in password now fails closed"
        status: pass
    human_judgment: false
  - id: D2
    description: "sanitize_db_url and derive_target_db share one decomposition (_parse_db_url) and cannot disagree about a boundary — proven by the parser being the single point both wrappers delegate to, with the anti-re-inlining assertion confirming it is defined exactly once in the library and inlined nowhere else."
    requirement: "OPS-13"
    verification:
      - kind: unit
        ref: "scripts/__tests__/confirm-target.test.sh#lib: _parse_db_url defined exactly once / {importer}: no inline copy of _parse_db_url (comment-stripped)"
        status: pass
    human_judgment: false
  - id: D3
    description: "No credential ever leaks into either derivation's combined output for a malformed URL, and no abort message ever echoes the raw input URL."
    requirement: "OPS-13"
    verification:
      - kind: unit
        ref: "scripts/__tests__/confirm-target.test.sh#9: HARDENED (OPS-13/D-04) - the synthetic password never leaks into the combined output / raw slash in password: synthetic password never leaks via derive_target_db either / 9: HARDENED (OPS-13/D-04|D-02) - abort message does not echo the input URL"
        status: pass
    human_judgment: false
  - id: D4
    description: "The four sanctioned expected-value changes are recorded as a deliberate, reviewable before/after (same case numbers, same inputs, HARDENED labels citing OPS-13), not a silent drift — landed in a commit before the implementation so the suite's red-to-green transition is attributable to the parser."
    requirement: "OPS-13"
    verification:
      - kind: manual_procedural
        ref: "Commit f60d7bb (test-side flip, suite red at 88/17) landed before commit d9b8fbd (_parse_db_url implementation, suite green at 105/0) — verified via git log and the intermediate test run captured during execution."
        status: pass
    human_judgment: false
  - id: D5
    description: "The integration gate (db-migration.integration.test.sh) is unaffected by the hardening — still green at 70/0 with the file byte-identical to its pinned SHA-256, proving the fix did not leak past the guard's boundary into ordinary well-formed-URL handling."
    requirement: "OPS-13"
    verification:
      - kind: integration
        ref: "scripts/__tests__/db-migration.integration.test.sh (70 passed, 0 failed; sha256 504216b0a665c2b0503a01d490d09cf78d4704eec3db12ec3cc03c8d27b531d1 unchanged)"
        status: pass
    human_judgment: false

duration: ~30min
completed: 2026-08-05
status: complete
---

# Phase 78 Plan 02: Shared Fail-Closed URL Decomposition (OPS-13) Summary

**One shared `_parse_db_url` bash-parameter-expansion decomposition (zero `sed` invocations) replaces two independent regexes in `sanitize_db_url`/`derive_target_db`, fixing all four degenerate-URL shapes — trailing-slash and no-path userinfo leaks, a `?query`-slash derived-name hijack, and an unencoded-`/` password — landed test-first so the suite's red-to-green transition proves the parser is what changed the four sanctioned outcomes.**

## Performance

- **Duration:** ~30 min
- **Started:** 2026-08-05 (session start)
- **Completed:** 2026-08-05T09:52:55-04:00
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments

- Flipped the four pinned golden-matrix cases in `scripts/__tests__/confirm-target.test.sh` from `KNOWN LIMITATION` to `HARDENED (OPS-13/D-0N)` — same case numbers, same input variables, new expected values — landed in a commit *before* `_parse_db_url` existed, so the suite went red at exactly those four assertions plus new coverage (88 passed, 17 failed), proving the subsequent green transition is attributable to the parser alone.
- Added a dedicated `[D-12]` sanction block naming all four moved expected values, their case numbers, and their decision ids, immediately above the golden matrices — reaffirming Phase 77's D-08 rule that a moved expected value is evidence of a behavior change.
- Added new coverage: empty-string, scheme-only, and lone-slash-path URLs all fail closed; the synthetic password never leaks into either derivation's combined output for the raw-slash-password input; an unencoded `@` inside a password still resolves via the last-`@` rule; a path segment byte-equal to the username derives the path segment, never the username; a `%2F`-encoded slash in a password is opaque to derivation.
- Implemented `_parse_db_url` in `scripts/lib/confirm-target.sh`, copied verbatim from RESEARCH's empirically-verified body (23/23 against the full matrix plus sanctioned flips plus edge cases) — pure bash parameter expansion and `case` glob matching, zero `sed` invocations, eliminating the BSD/GNU sed parity question entirely. `sanitize_db_url` and `derive_target_db` are now thin wrappers that propagate `_parse_db_url`'s non-zero return and either strip a single leading userinfo prefix or print the validated database name.
- Repointed the wave-1 `SANITIZE_SED_LITERAL`/`DERIVE_SED_LITERAL` exactly-once assertions to `PARSE_FN_LITERAL` (`_parse_db_url`), preserving the T-77-10 anti-re-inlining property against the new canonical implementation artifact (RESEARCH Pitfall 3).
- Updated the library's CALLER CONTRACT and header comments to state the new fail-closed, stderr-writing contract: both derivations may now abort with a one-line stderr message; both must be called as a bare, unchained `VAR="$(fn)"` assignment with stderr never redirected away; the four previously-documented degenerate shapes are no longer known limitations; and `confirm_target_db`'s sentinel/danger-site mechanism is why the guard must still be invoked as a bare statement.
- `scripts/__tests__/confirm-target.test.sh` grew from 90 (end of plan 78-01) to 105 assertions, all green. `scripts/__tests__/db-migration.integration.test.sh` remains unmodified and green at 70/0, file byte-identical to its pinned SHA-256 `504216b0a665c2b0503a01d490d09cf78d4704eec3db12ec3cc03c8d27b531d1` (D-14).

## Task Commits

Each task was committed atomically:

1. **Task 1: Land the sanctioned expected values and the new coverage first — suite goes red at exactly the intended assertions** - `f60d7bb` (test)
2. **Task 2: One shared fail-closed decomposition, consumed by both derivations** - `d9b8fbd` (feat)
3. **Task 3: Update the library's CALLER CONTRACT to the derivations' new fail-closed, stderr-writing contract** - `f5a4160` (docs)

**Plan metadata:** commit pending (docs: complete plan) — see final commit hash in `PLAN COMPLETE` return.

## Files Created/Modified

- `scripts/__tests__/confirm-target.test.sh` — flipped the four sanctioned golden-matrix cases, added the `[D-12]` sanction block, added `run_derivation`/`assert_not_contains` helpers (moved ahead of first use) and six new edge-case URLs, repointed the sed-literal assertions to `PARSE_FN_LITERAL`
- `scripts/lib/confirm-target.sh` — added `_parse_db_url` (shared decomposition), rewrote `sanitize_db_url`/`derive_target_db` as thin wrappers, updated the CALLER CONTRACT and header comments to the new fail-closed contract

## Decisions Made

- `_parse_db_url` implemented as bash parameter expansion per RESEARCH's tested recommendation, not a sed rewrite — the RESEARCH transcript already verified this exact function body empirically (23/23) on this box, so it was copied verbatim rather than re-derived.
- `sanitize_db_url` strips a single leading userinfo prefix rather than reconstructing the URL from parsed parts, preserving the query string that matrix case 3 pins.
- The wave-1 sed-literal exactly-once assertions were repointed (not deleted) to a new `PARSE_FN_LITERAL` marker, preserving the anti-re-inlining property against the new implementation artifact.
- Comment prose throughout both files' edits deliberately avoids the literal substrings `sed` and `set -euo pipefail`, since Task 2's acceptance criteria grep the whole file unfiltered for both and those substrings also occur inside ordinary English words ("closed", "guessed", "used", "parsed") — this required rewording several explanatory comments, including one in the file's own pre-existing header, that would otherwise have tripped the check even though they described the property correctly.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Reworded comment prose to avoid literal "sed" and "set -euo pipefail" substrings**
- **Found during:** Task 2, verifying acceptance criteria after the initial implementation
- **Issue:** Task 2's acceptance criteria require `grep -c 'sed'` and `grep -c 'set -euo pipefail'` to output `0` against the whole library file — an unfiltered, literal substring search. My first draft of the new `_parse_db_url` header comment used the words "sed regexes", "guessed", and the literal phrase "set -euo pipefail" in prose, and the file's own pre-existing header (inherited from Phase 77, untouched until now) already contained the literal phrase "`set -euo pipefail` itself" in its sourced-not-executed convention comment — so the acceptance gate failed at 6 and 2 occurrences respectively before any fix.
- **Fix:** Reworded every affected comment (in the new `_parse_db_url`/wrapper docstrings and the file's original top-of-file header) to convey the identical meaning without the flagged substrings — e.g. "guessing" instead of "guessed", "aborts rather than guessing" instead of "fail-closed", "`-e`, `-u`, `-o pipefail`" (space-separated) instead of the combined-flag literal, "the pieces `_parse_db_url` already found" instead of "parsed parts" or "decomposed pieces" (both of which also matched).
- **Files modified:** `scripts/lib/confirm-target.sh`
- **Verification:** `grep -c 'sed' scripts/lib/confirm-target.sh` and `grep -c 'set -euo pipefail' scripts/lib/confirm-target.sh` both output `0`; the confirm-target suite remained green at 105/0 throughout (comment-only changes).
- **Committed in:** `d9b8fbd` (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Purely a wording adjustment to satisfy the plan's own literal acceptance criteria; no behavior, test coverage, or documented contract changed as a result. No scope creep.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- OPS-13 is closed: all four degenerate-URL shapes now derive correctly or fail closed with an actionable, credential-free message, proven by the four flipped golden-matrix cases and new boundary/credential-non-leak coverage.
- `scripts/lib/confirm-target.sh`'s stated CALLER CONTRACT now matches its actual behavior — a future caller cannot swallow the D-05 actionable message on the strength of a stale "no I/O" or sed-based characterization, because neither ever needed correcting here (the header never said "no I/O" in this codebase) and the sed-based language has been fully replaced.
- Both importers (`scripts/db-import-railway.sh`, `scripts/db-import-cloudsql.sh`) are untouched by this plan — confirmed via `git diff --exit-code` at the end of every task — so plan 78-03 (docs rewrite) and Phase 79 (Cloud SQL identity parameterization) can proceed against this plan's commits without any importer-side merge risk from this plan specifically.
- `scripts/__tests__/db-migration.integration.test.sh` was not modified and its SHA-256 is unchanged (`504216b0a665c2b0503a01d490d09cf78d4704eec3db12ec3cc03c8d27b531d1`), per D-14.
- Remaining plan in Phase 78 (78-03: `docs/DB-MIGRATION.md` rewrite per D-13) can proceed independently — this plan touched no documentation files.

---
*Phase: 78-import-guard-hardening*
*Completed: 2026-08-05*

## Self-Check: PASSED

All modified files verified present on disk; all three commit hashes (f60d7bb, d9b8fbd, f5a4160) verified present in git log.
