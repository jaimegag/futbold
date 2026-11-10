# Phase 78: Import Guard Hardening - Context

**Gathered:** 2026-08-05
**Status:** Ready for planning

<domain>
## Phase Boundary

This phase hardens the type-to-confirm guard that stands between an operator and
`TRUNCATE ... RESTART IDENTITY CASCADE` on a production database. Two things must become true:

1. **The guard only ever shows the operator true facts** — never a leaked credential, never a
   database name that differs from the one libpq will actually connect to (OPS-13).
2. **The guard cannot be silently defeated** by re-inlining it or wrapping the call in a command
   substitution — closing accepted risk **AR-01** (OPS-14).

Scope is `scripts/lib/confirm-target.sh`, its test suite
`scripts/__tests__/confirm-target.test.sh`, the two importers that source it
(`scripts/db-import-railway.sh`, `scripts/db-import-cloudsql.sh`), and
`docs/DB-MIGRATION.md`.

**Not in this phase:** parameterizing the hardcoded Cloud SQL instance/database (Phase 79),
wiring the three orphaned bash suites into CI (Phase 80), or any change to the destructive-warning
banner, table-listing query, or `Continue? [y/N]` prompt (Phase 77 D-01 keeps those in each
importer).

</domain>

<decisions>
## Implementation Decisions

### Malformed-URL posture

- **D-01:** **Fail closed.** When the guard cannot confidently resolve a database name from the
  connection URL, it aborts rather than proceeding on a guess. A destructive guard that guesses is
  worse than one that stops. — **Reversibility:** costly — reverting means a shipped ops script
  starts accepting URL shapes it previously refused, and the operator-facing contract in
  `docs/DB-MIGRATION.md` would have to be walked back after operators have relied on it.

- **D-02:** **A URL with no path segment aborts and demands an explicit database name.** libpq
  silently defaults `dbname` to the *username*, so the status quo would ask an operator to type a
  username to authorize a `TRUNCATE`. Deriving the libpq default was considered and rejected —
  the guard requires the operator to state the database they intend to destroy.

- **D-03:** **Trailing-slash and `?query`-slash URLs derive correctly rather than aborting.**
  Both have an unambiguous answer once the query string is stripped before the path is read
  (`…/futbold/` → `futbold`; `…/futbold?host=evil.example.com/x` → `futbold`). D-01's fail-closed
  posture therefore bites only where there genuinely is no answer — the D-02 no-path-segment case.
  Rejecting a trailing slash was considered and rejected: it is a common harmless typo and
  blocking it would fail a legitimate import.

- **D-04:** **A raw, unencoded `/` in the password is rejected as malformed.** It is invalid per
  RFC 3986 and libpq would misparse it too. If the userinfo boundary cannot be located reliably,
  the guard cannot promise the credential has been stripped — so it refuses rather than printing a
  line that may contain a password. Parsing to the last `@` in the authority was considered and
  rejected as hardening the handling of input that should not exist.

- **D-05:** **Abort messages are specific and actionable** — name the problem and the fix (e.g.
  "connection URL has no database name; add `/<dbname>`"). The operator is mid-migration against a
  production database; a generic refusal costs real time. The message must not echo the raw URL.

### AR-01 enforcement

- **D-06:** **Runtime sentinel + positive CI assertion** is the route. `confirm_target_db` sets a
  sentinel variable in the caller's shell on success; each importer asserts it immediately before
  the destructive step. Because a subshell's variable assignments never reach the parent, wrapping
  the call in `$( )` leaves the sentinel unset and the assertion aborts — the failure mode becomes
  **fail-closed at runtime** instead of a static pattern-match that must anticipate every syntax.
  — **Reversibility:** costly — removing it later re-opens AR-01 and invalidates the security
  disposition recorded in `77-SECURITY.md`, which would need re-auditing.

  Both routes Phase 77 rejected were re-checked at scoping and are **still not free**: this box
  runs `bash 3.2.57` with **no Homebrew bash installed** (so `BASHPID` detection needs a new
  runtime requirement plus shebang changes on manual ops scripts), and **`shfmt` is not installed**
  (so AST parsing adds a binary dependency to the `test-scripts` job in both workflows — the same
  cost that got shellcheck rejected in Phase 77 D-09).

- **D-07:** **The CI assertion flips from negative to positive.** Today's check is "no `$(` appears
  before the call" — a negative pattern-match that both CR-01 and F-2 defeated with formatting
  variants. The new check asserts the sentinel line is **present** in each importer. A missing line
  cannot be hidden by whitespace, comments, or backticks, which is precisely how the previous three
  tightenings were evaded.

- **D-08:** **Keep the existing negative regex assertions alongside the new positive one.** They
  still catch the accidental literal copy-paste case cheaply and already exist; layering is
  preferable to trading one single point of failure for another. Deleting them was considered and
  rejected.

- **D-09:** **The pre-destructive check line lives in each importer, at the danger site** — not in
  a lib helper. A lib call would itself be subshell-wrappable or droppable, reproducing the problem
  being solved. The two-copies-of-one-line cost is accepted; D-07's positive assertion locks both
  in place, and an auditor reading either importer sees the check where the danger is.

### Fix shape

- **D-10:** **One shared URL decomposition**, consumed by both `sanitize_db_url` and
  `derive_target_db`. All four defects are symptoms of two independent regexes each guessing at URL
  structure, so a single parse kills the class rather than four instances of it. The guard is 64
  lines today — "bigger diff" is still small. Targeted per-`sed` patches were considered and
  rejected: they leave two parsers free to drift apart again. — **Reversibility:** reversible —
  internal to a 64-line sourced library with a golden-matrix test suite in front of it.

### Expected-value change protocol

- **D-11:** **Flip the four pinned cases in place, relabel, and cite OPS-13.** Same case numbers,
  same inputs, new expected values; `KNOWN LIMITATION` → `HARDENED`; comments rewritten to cite the
  requirement that sanctioned the change. The diff then reads as a deliberate before/after on
  identical inputs — the clearest review artifact available. Affected: `sanitize_db_url` case 9,
  `derive_target_db` cases 8, 9, and 10.

- **D-12:** **Record the sanction in both the test file and the docs.** A dedicated in-file block
  names the four sanctioned expected-value changes with their requirement ids, and
  `docs/DB-MIGRATION.md` is updated too. The test file is what an auditor reads first; the doc is
  what an operator reads. This exists because Phase 77's **D-08** established that a moved expected
  value is *evidence of a behavior change* — this phase moves four on purpose, and that signal must
  stay readable rather than being quietly consumed.

- **D-13:** **`docs/DB-MIGRATION.md` describes current behavior plus a dated "was" note** —
  what the guard does now, with a short note that these four were previously known limitations,
  closed in v4.2. Keeps the operator-facing text accurate while preserving the trail. The current
  limitations section (`docs/DB-MIGRATION.md:135-149`) is the text being replaced.

### Verification gates

- **D-14:** **`scripts/__tests__/db-migration.integration.test.sh` must still pass unmodified.**
  This is the same proof Phase 77 used (OPS-11). Degenerate URL shapes do not appear in it, so
  correct hardening leaves it untouched; any diff required in that suite is evidence the change
  leaked into the normal-URL happy path. Its current state is 70 assertions.

### Claude's Discretion

- The exact sentinel variable name, and whether it is unset defensively at the top of
  `confirm_target_db` before being set on success.
- The internal shape of the shared decomposition (single `sed` with capture groups, bash parameter
  expansion, or a small parse function returning parts) — provided it runs on bash 3.2.57 and adds
  no new dependency.
- Exact wording of the specific abort messages required by D-05.

### Folded Todos

- **`2026-08-02-importer-url-derivation-degenerate-shapes.md`** (area: scripts, tagged
  `resolves_phase: 78`) — the source of OPS-13. All four degenerate shapes it documents are covered
  by D-01 through D-04. Note the todo's own framing is "not scoped here"; this discussion scopes it.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### The code under change
- `scripts/lib/confirm-target.sh` — the 64-line guard. Carries the D-01/D-11 scope-boundary and
  CALLER CONTRACT comment blocks from Phase 77 that this phase must update, not just append to.
- `scripts/__tests__/confirm-target.test.sh` — 77 assertions. The four pinned cases to flip are at
  lines 86-94 (sanitize case 9) and 127-151 (derive cases 8, 9, 10); the `[D-09]` anti-re-inlining
  block is at lines 377-409; the `assert_not_grep_re_flat` checker at lines 366-376.
- `scripts/db-import-railway.sh` — sources the guard at lines 6-7, calls it bare at line 44.
- `scripts/db-import-cloudsql.sh` — sources at lines 6-7, calls bare at line 67; proxy starts at
  line 24, so the guard sits *after* it (Phase 77 D-05 explicitly refused to reorder this).
- `scripts/__tests__/db-migration.integration.test.sh` — the D-14 unmodified-pass gate. Drives the
  **Railway** importer only; the Cloud SQL pair is deliberately excluded (stated at lines 11-14).
- `scripts/__tests__/_helpers.sh` — shared assert helpers this suite already sources.

### Prior decisions that bind this phase
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-CONTEXT.md` — D-01 (lib scope
  boundary), D-03 (derivation rule), D-05 (do not reorder cloudsql), D-08 (moved expected value =
  evidence of behavior change — the rule D-11/D-12 above deliberately invoke), D-09 (shellcheck
  rejected to avoid a new `test-scripts` dependency), D-11 (no bypass env var).
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-SECURITY.md` — **AR-01** in
  full (the accepted-risk block near the end), Finding **F-2** (the working end-to-end fail-open
  reproduction), and the shape-coverage table showing exactly which call forms today's checker
  catches. Read this before implementing D-06.
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-REVIEW.md` — CR-01, the first
  bypass, and WR-01 on the sibling literal-string checks.

### Requirements and roadmap
- `.planning/REQUIREMENTS.md` — OPS-13 and OPS-14 as written, including the note that OPS-13
  absorbs the previously-deferred **OPS-F1**.
- `.planning/ROADMAP.md` § "Phase 78: Import Guard Hardening" — 4 success criteria; criterion 4
  requires the AR-01 route be chosen with recorded evidence, which **D-06 now satisfies**.

### Operator-facing docs
- `docs/DB-MIGRATION.md:135-149` — the four limitations documented as known; replaced per D-13.
- `docs/DB-MIGRATION.md:160-198` — the "Directly exercised / Covered indirectly / Manually verified
  only" test-coverage split that must stay accurate after this phase.

### Todo
- `.planning/todos/pending/2026-08-02-importer-url-derivation-degenerate-shapes.md` — the four
  shapes with worked examples.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **`scripts/__tests__/_helpers.sh`** — the shared assert library. `confirm-target.test.sh` already
  sources it; new abort-path cases should use the same helpers rather than local ones.
- **The golden-matrix pattern** — `confirm-target.test.sh` already carries a table-driven matrix
  (9 sanitize + 10 derive + 7 typed-name cases) with expected values inline. New abort cases extend
  it rather than introducing a second style.
- **`assert_not_grep_re_flat`** (lines 366-376) — the flatten-then-match checker. D-08 keeps it;
  D-07's positive assertion is added beside it.

### Established Patterns
- **Sourced-not-executed convention** — `confirm-target.sh` deliberately does *not* declare
  `set -euo pipefail`; both importers declare strict mode before sourcing. Anything added to the lib
  inherits that and must not re-declare it.
- **`BASH_SOURCE`-relative sourcing** — `SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"`
  then `source "${SCRIPT_DIR}/lib/confirm-target.sh"` in both importers, placed before any other
  logic. The `[D-12]` lone-copy test (lines 430-457) proves an importer without its `lib/` sibling
  aborts before reaching the destructive warning.
- **`mktemp -d` only, single consolidated `EXIT` trap** — the suite creates no scratch files in the
  repo (Phase 77 T-77-14). New tests must follow.
- **Synthetic credentials in tests** — `SYN_USER` / `SYN_PW` placeholders throughout; no real
  host or credential appears in any test URL. New abort cases must keep this.

### Integration Points
- **`confirm_target_db` → each importer's destructive step.** D-06/D-09 add a new seam here: the
  sentinel set inside the lib, asserted in each importer just before `TRUNCATE`.
- **Phase 79 collision — `scripts/db-import-cloudsql.sh`.** Phase 79 (Cloud Identity
  De-hardcoding, OPS-15/OPS-16) also edits this file to parameterize `SQL_INSTANCE_CONN` and
  `SQL_DATABASE`. ROADMAP.md records Phase 79 as depending on Phase 78. Plan 78 should keep its
  edits to this file tight and localized so Phase 79 rebases cleanly.
- **CI `test-scripts` job**, both `.github/workflows/ci-cloudrun.yml` and `ci-railway.yml` (line 58
  in each) — already invokes `confirm-target.test.sh`. New assertions gate deploy automatically; no
  workflow edit is needed for this phase. Phase 80 is what widens that job.

</code_context>

<specifics>
## Specific Ideas

- **The sentinel mechanism, stated precisely.** The F-2 fail-open exists because `exit 1` inside
  `$( )` kills only the subshell. The fix exploits the *same* boundary in the opposite direction:
  variable assignments inside a subshell also fail to reach the parent. So a sentinel set by the
  guard and checked by the importer is unset exactly when the guard ran somewhere its `exit` could
  not take effect. The check therefore fails closed on the precise condition that made F-2
  dangerous — no enumeration of shell syntax required.

- **Why negative→positive matters more than it sounds.** Three successive tightenings of the
  negative regex (original → CR-01 → F-1's `d5e6f8e`) each passed a review that believed it
  complete, and each was defeated by a formatting variant. A positive "this line must exist"
  assertion has no such tail: absence is not expressible in more than one way.

- **Honest limit of D-06, to carry into the threat model.** The sentinel does not stop someone who
  deliberately sets it themselves. That is a fourth deliberate act on top of F-2's three, and just
  as visible in review — but it should be recorded as the new residual rather than left implied,
  so this phase does not repeat Phase 77's pattern of believing a mitigation total.

</specifics>

<deferred>
## Deferred Ideas

- **Baselining bash 4+ across the ops scripts** — would let `BASHPID` close the subshell class at
  the source and is strictly stronger than D-06, but needs Homebrew bash installed plus shebang
  changes. Revisit if the project takes a bash-4 dependency for another reason.
- **`shfmt`/AST parsing in `test-scripts`** — would allow structural assertions over real shell
  syntax instead of text matching. Revisit if `shfmt` enters the toolchain for another reason.
- **Adopting a proper URL-parsing utility** rather than shell-native decomposition — out of scope;
  these are dependency-free ops scripts by design.

### Reviewed Todos (not folded)

- **`2026-08-02-orphaned-bash-test-files-not-in-ci.md`** — the todo matcher scored it 0.9 against
  this phase on keyword overlap ("test", "import"), but it is already assigned
  `resolves_phase: 80`. Wiring the three orphaned suites into CI is Phase 80's scope; this phase
  adds no workflow edits.
- **`2026-08-02-parameterize-cloudsql-instance-and-database.md`** — scored 0.6; assigned
  `resolves_phase: 79`. Same file (`db-import-cloudsql.sh`), different concern. Tracked as an
  integration point above, not folded.

</deferred>

---

*Phase: 78-Import Guard Hardening*
*Context gathered: 2026-08-05*
