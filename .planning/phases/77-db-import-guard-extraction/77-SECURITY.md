# Phase 77 — DB Import Guard Extraction — Security Audit

**Audited:** 2026-08-02
**Re-audited:** 2026-08-02 (targeted re-check of T-77-04 (77-02) only, against commit `ad12770`)
**ASVS Level:** 1
**Block on:** high
**Register source:** `<threat_model>` blocks in 77-01/02/03/04-PLAN.md (25 entries, disambiguated per ID collisions below)

## Method

Every threat below was verified against the **current working tree**, not plan intent or
SUMMARY.md narrative. `mitigate` entries were grepped/read directly in the cited files;
`accept` entries were checked against the actual accepted-risk documentation
(`docs/DB-MIGRATION.md`, `.planning/todos/pending/*`); the two post-plan changes flagged by the
orchestrator (the CR-01 regex fix, and the `Import complete:` defect fix) were independently
re-tested, not taken on faith. One new gap was found during this audit (see Finding F-1) that
neither 77-VERIFICATION.md nor 77-REVIEW.md surfaced.

**ID collision note:** `T-77-04` and `T-77-05` are each reused for a *different* threat in
77-01 vs 77-02. Disambiguated below as `T-77-04 (77-01)` / `T-77-04 (77-02)` and
`T-77-05 (77-01)` / `T-77-05 (77-02)`.

**Re-audit scope (2026-08-02):** commit `ad12770` renamed `assert_not_grep_re` to
`assert_not_grep_re_flat` and added a `tr '\n' ' '` flatten step before the `grep -qE`, closing
the exact multi-line bypass Finding F-1 (below) demonstrated. Per instructions, this re-audit
does not re-verify the other 24 already-closed entries; it (1) confirms F-1's specific
reproduction is now caught, and (2) actively attacks the fixed pattern for further evasions
rather than accepting the two-variant fix as complete. That attack found a second, independently
reproducible bypass — see **Finding F-2**, which supersedes F-1 as the reason T-77-04 (77-02)
remains OPEN. F-2 is materially worse than F-1: F-1's plain multi-line shape, when actually
executed, still aborted correctly under `set -euo pipefail` (bash's errexit fires on a bare
`var=$(...)` assignment) — it was a gap in the *regression-test coverage* of a shape that, per se,
still failed closed. F-2 is a genuine, empirically-confirmed fail-open: the code path it evades
detection for actually reaches the post-guard `TRUNCATE` with exit 0 after the operator types the
wrong database name.

---

## Threat Verification

### Plan 77-01 (test-suite integrity)

| Threat ID | Category | Disposition | Status | Evidence |
|---|---|---|---|---|
| T-77-01 | Information Disclosure | mitigate | CLOSED | `scripts/__tests__/confirm-target.test.sh` uses only `SYNTHETIC_USER`/`SYNTHETIC_PW` and `*.example.com`/`127.0.0.1` throughout (lines 48-49, 54-151). `grep -Ei 'railway\.app\|cloudsql\|example-project-000000\|@localhost\|password'` — no real host/credential match found on read. |
| T-77-02 | Tampering | mitigate | CLOSED | `unset RAILWAY_DATABASE_URL CLOUDSQL_DATABASE_URL PGHOST PGPORT PGDATABASE PGUSER PGPASSWORD PGSERVICE` at line 35. All 4 `run_cloudsql` cases reject before proxy start; negative controls at lines 313-331 assert `DESTRUCTIVE WARNING`/`cloud-sql-proxy failed to start` never appear in captured output. |
| T-77-03 | Spoofing | mitigate | CLOSED (superseded by stronger control) | Wave-1's tolerant `[PROV]` block was replaced in 77-03 by the suite sourcing `scripts/lib/confirm-target.sh` **directly** (`source "${SUBJECT_LIB}"`, line 43) — a strictly stronger guarantee than a provenance grep, since the assertions now bind to the real implementation, not a copy that merely contains the same literal. |
| T-77-04 (77-01) | Denial of Service | mitigate | CLOSED | `run_confirm()` (line 166-169) and `run_confirm_eof()` (line 216-218) both wrap the guard call in a subshell `( confirm_target_db ... )` before capturing — `exit 1` inside cannot kill the outer suite. Suite ran end-to-end (77/0) confirming no early termination. |
| T-77-05 (77-01) | Repudiation | accept | CLOSED | Declared as a one-wave interim risk pending 77-03's re-point. Verified 77-03 completed: `grep -c 'mirror_' scripts/__tests__/confirm-target.test.sh` = 0, `source "${SUBJECT_LIB}"` present once. The accepted risk period has actually ended — the suite now binds to real code, exceeding the original acceptance. |
| T-77-SC | Tampering (supply chain) | accept | CLOSED | Verified no `package.json`/`requirements.txt`/`Cargo.toml` touched by this phase's commits (`cfe4603`, `a287332`, `ce2dce6`, `ff2eb24`, `3d4cb99`, `15a8f54`, `26d5633`, `596a72c`, `65266c6`, `e402d9d`, `0c70604`, `3bd686f`, `d4f2aee`, `d299c0d`) — all touch only `scripts/`, `.github/workflows/`, `docs/`, `.planning/todos/`. Claim holds. |

### Plan 77-02 (the extraction — highest-severity plan)

| Threat ID | Category | Disposition | Status | Evidence |
|---|---|---|---|---|
| T-77-04 (77-02) | **Elevation of Privilege — highest-severity threat in the phase** | accept (was `mitigate`; changed by operator 2026-08-02, see AR-01) | **CLOSED as accepted risk — F-1 fixed in `ad12770`; F-2 detection gap accepted with documented scope in AR-01** | Both importers still call `confirm_target_db "${...}"` as a bare statement (railway.sh:44, cloudsql.sh:67 — confirmed no `$(...)` wrapping in the shipped code). Commit `ad12770` renamed the checker to `assert_not_grep_re_flat` (confirm-target.test.sh:366-376) and flattens the file with `tr '\n' ' '` before `grep -qE` — **verified this closes the original F-1 reproduction**: `TARGET_DB=$(\n  confirm_target_db "${URL}"\n)` now matches the pattern (re-ran the exact F-1 repro against the fixed checker; also re-ran the real suite unmodified: 77/0). **However**, actively attacking the fixed pattern (per this re-audit's brief) found a second, independently working bypass: any non-whitespace token interposed between `$(` and `confirm_target_db` — e.g. a `#` comment on its own line inside the substitution — breaks the regex's `[[:space:]]*` adjacency requirement and evades `assert_not_grep_re_flat` even after flattening, **and**, when the substitution is followed by `&& true` (a well-known bash gotcha the test file's own EOF-case comments at confirm-target.test.sh:205-215 already document — errexit does not fire for a command that is the operand of a following `&&`/`\|\|`), this is not just a detection gap but an empirically confirmed fail-open: the reproduction below reaches the post-guard `TRUNCATE` line with the operator's typed name wrong and exit code 0. See Finding F-2. |
| T-77-05 (77-02) | Denial of Service / Tampering | mitigate | CLOSED | Both importers: `SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"` then `source "${SCRIPT_DIR}/lib/confirm-target.sh"` (railway.sh:6-7, cloudsql.sh:6-7), placed before any other logic, under `set -euo pipefail`. `[D-12]` block in the test suite (lines 430-457) proves a lone copy of each importer (no `lib/` sibling) aborts citing `confirm-target.sh` before reaching `DESTRUCTIVE WARNING` — verified present and asserted. |
| T-77-06 | Information Disclosure | accept | CLOSED | Documented in `docs/DB-MIGRATION.md:146-149` ("sanitize_db_url has a related, separate gap... raw, unencoded `/`..."), pinned as `KNOWN LIMITATION` case 9 in the test suite (confirm-target.test.sh:86-94), tracked in `.planning/todos/pending/2026-08-02-importer-url-derivation-degenerate-shapes.md` item 4. See ASVS-L1 judgment below. |
| T-77-07 | Information Disclosure | accept | CLOSED | Documented in `docs/DB-MIGRATION.md:139-144`, pinned as `KNOWN LIMITATION` derive-matrix cases 8/9/10 (confirm-target.test.sh:127-151), tracked in the same todo file, items 1-3. See ASVS-L1 judgment below. |
| T-77-08 | Tampering | mitigate | CLOSED | `db-import-cloudsql.sh`: `cloud-sql-proxy` start at line 24, confirmation/guard block at lines 65-67, `DESTRUCTIVE WARNING` at line 52 — proxy precedes everything, matching D-05. Confirmed by direct read; no reordering. |
| T-77-09 | Repudiation | mitigate | CLOSED | `db-migration.integration.test.sh` reported 67/0 (orchestrator-verified fact, real Docker run, file byte-identical since planning). Per-string acceptance criteria on every operator-visible line were part of plan 77-02's own gate and are reflected unchanged in `db-import-railway.sh` on direct read. |
| T-77-SC | Tampering (supply chain) | accept | CLOSED | Same as above — no package manifests touched. |

### Plan 77-03 (re-point, CI wiring, anti-re-inlining)

| Threat ID | Category | Disposition | Status | Evidence |
|---|---|---|---|---|
| T-77-10 | Tampering (future re-inlining) | mitigate | CLOSED, with a documented residual gap (WR-01, accepted) | `[D-09]` block: 5 negative assertions per importer (sed literals, read prompt, abort message, fail-open call shape) run in a loop over both `SUBJECT_RAILWAY` and `SUBJECT_CLOUDSQL` (confirm-target.test.sh:377-409) — confirmed this applies to **both** entry points, not just one. Teeth verified per 77-03-SUMMARY.md: temporary re-inline of the derive sed dropped the suite from 77/0 to 76/1. WR-01 (77-REVIEW.md) notes the sibling literal-string checks (sed/prompt/abort-message) would miss a reformatted-but-functionally-identical re-inline; deliberately not hardened, rationale in commit `d299c0d` ("an accidental re-inline is more likely to be literal copy-paste, which these would catch") — judged sound for this specific sub-class (copy-paste is the dominant re-inlining vector for literal text, unlike the call-shape check covered by F-1). |
| T-77-11 | Repudiation | mitigate | CLOSED | Confirmed directly: `grep -c 'bash scripts/__tests__/confirm-target.test.sh'` = 1 in `.github/workflows/ci-cloudrun.yml` (line 58) and `ci-railway.yml` (line 58), each preceding the integration-test step (line 60). `needs: [test-backend, test-frontend, test-scripts]` present in both (line 64). |
| T-77-12 | Spoofing (quietly-adjusted expected values) | mitigate | CLOSED | 77-03-SUMMARY.md documents a Python quote-pair extraction proving all 30 `assert_eq` expected literals are byte-identical pre/post re-point. Corroborated: current suite (re-read in full) still carries every `KNOWN LIMITATION`/case value the wave-1 SUMMARY.md originally reported (9 sanitize + 10 derive + 7 typed-name cases, values unchanged on inspection). |
| T-77-13 | Denial of Service (guard silently absent) | mitigate | CLOSED | `[D-12]` block (confirm-target.test.sh:430-457): lone-copy fail-loudly check for both importers, asserting non-zero exit, `confirm-target.sh` cited in output, and `DESTRUCTIVE WARNING` never reached. Present and structurally sound on read. |
| T-77-14 | Information Disclosure (scratch files in repo) | mitigate | CLOSED | `mktemp -d` used exclusively (lines 273, 434-435), single consolidated `EXIT` trap cleans all three temp dirs (line 436). `git status --porcelain` (re-run during this audit) is empty — no stray scratch directories. |
| T-77-SC | Tampering (supply chain) | accept | CLOSED | No package manifests touched by 77-03's commits (`26d5633`, `596a72c`, `65266c6`). |

### Plan 77-04 (the live manual run and its documentation)

| Threat ID | Category | Disposition | Status | Evidence |
|---|---|---|---|---|
| T-77-15 | **Elevation of Privilege — highest-severity threat in this plan** | mitigate | CLOSED | `docs/DB-MIGRATION.md` D-15 transcript (lines 207-283): `Target DB: postgresql://127.0.0.1:5432/futbold_import_test` recorded identically across all 3 passes; decline (pass 1) and wrong-name (pass 2) passes preceded the destructive pass (pass 3), per D-14 ordering; cleanup section confirms `futbold_import_test` dropped, `futbold` intact (matches orchestrator's independently-verified `gcloud sql databases list` fact). |
| T-77-16 | Information Disclosure (transcript leaking a credential) | mitigate | CLOSED | Re-ran `grep -nE 'postgres(ql)?://[^ ]*:[^ ]*@' docs/DB-MIGRATION.md` myself: 7 matches, all outside the D-15 transcript region (lines 207-283) — they are pre-existing prerequisite/step-section placeholder examples (`<password>` tokens, or the documented local-dev default `futbold:futbold@localhost`), present before this phase and out of this plan's edited scope. The transcript region itself is clean; only the sanitized `Target DB:` line appears. |
| T-77-17 | Tampering (throwaway DB left behind) | mitigate | CLOSED | `docs/DB-MIGRATION.md:279-281` records cleanup verification; matches orchestrator's independently-run `gcloud sql databases list --instance=futbold-db` fact (`futbold_import_test` absent, `futbold` present). |
| T-77-18 | Repudiation (doc overstating proof) | mitigate | CLOSED | §Test Coverage splits into "Directly exercised" / "Covered indirectly" / "Manually verified only" (docs/DB-MIGRATION.md:160-198), D-07 trade-off stated in plain words (lines 192-198), all four known derivation limitations named (lines 135-149). |
| T-77-19 | Information Disclosure (todo quoting a real string) | mitigate | CLOSED | Read all 3 new todo files plus the completed one — every URL example uses abstract placeholders (`user:pass@host`), no real host or credential. |
| T-77-SC | Tampering (supply chain) | accept | CLOSED | No package manifests touched by 77-04's commits. |

---

## Finding F-1 — FIXED (verified 2026-08-02): T-77-04 (77-02)'s "permanent CI assertion" had a demonstrated multi-line bypass

**Severity:** High (matches the severity class of the already-fixed CR-01; same threat, same declared mitigation, one variant not covered)
**Status:** CLOSED — fixed in commit `ad12770`, re-verified in this re-audit. See **Finding F-2** below for a *different*, newly discovered bypass of the same checker that remains open — F-1's closure does not close T-77-04 (77-02) itself.
**Affected threat:** T-77-04 (77-02), Elevation of Privilege, explicitly labeled "the phase's highest-severity threat" in the plan's own register.

**Re-audit verification (2026-08-02):** re-ran the exact reproduction below — `assert_not_grep_re_flat`
(the renamed checker, confirm-target.test.sh:366-376) now matches, because it flattens the file
with `tr '\n' ' '` before the `grep -qE`, which turns the newline between `$(` and the call into a
literal space that satisfies the pattern's `[[:space:]]*`. Also re-ran the full suite unmodified:
`bash scripts/__tests__/confirm-target.test.sh` → 77 passed, 0 failed, matching the orchestrator's
own reported before/after (77/0 → 76/1 → 77/0 when the bypass is injected/reverted). Closed.

The original code review (77-REVIEW.md, CR-01) found the anti-fail-open assertion had **three**
bypass variants: whitespace-after-paren (`$( confirm_target_db`), backtick substitution
(`` `confirm_target_db` ``), and a multi-line command substitution. The fix landed in commit
`d299c0d` addresses the first two via a regex:

```
'(\$\(|`)[[:space:]]*confirm_target_db'
```

matched with `grep -qE` (no `-z`/multiline flag). I independently reproduced the third variant
against this exact pattern:

```bash
$ printf 'TARGET_DB=$(\n  confirm_target_db "${URL}"\n)\n' > /tmp/mv_test.txt
$ grep -qE '(\$\(|`)[[:space:]]*confirm_target_db' /tmp/mv_test.txt && echo MATCHED || echo "NOT MATCHED"
NOT MATCHED
```

`grep -qE` without `-z` matches within a single line only, so a call written as:

```bash
TARGET_DB=$(
  confirm_target_db "${URL}"
)
```

— an ordinary, non-adversarial way to wrap a long substitution (auto-formatters like `shfmt`
produce exactly this shape) — silently passes the `[D-09]` structural block while reproducing the
identical fail-open hazard the block exists to prevent: `confirm_target_db`'s `exit 1` on a
mismatched typed name would be confined to the subshell and masked by the enclosing assignment's
own exit status, so `TRUNCATE ... RESTART IDENTITY CASCADE` would proceed even after the operator
typed the wrong database name.

**Currently shipped code is not affected** — both `db-import-railway.sh` (line 44) and
`db-import-cloudsql.sh` (line 67) call `confirm_target_db "${...}"` as a correct bare statement,
confirmed by direct read. This is a gap in the **regression-prevention** layer, not a live
vulnerability in the scripts as they stand today. But the plan's own register describes the CI
assertion as making this "a permanent CI assertion" against reintroduction, and
`docs/DB-MIGRATION.md:129-131` still asserts (accurately, as far as it goes, but incompletely)
that the check "scans both importers for the fail-open call shape and fails the build if either
ever adds it" — that guarantee does not hold for the multi-line form. Neither 77-REVIEW.md's
close-out nor 77-VERIFICATION.md's "RESOLVED in commit d299c0d" note flagged that only 2 of the
3 originally-identified variants were closed.

**Recommended fix:** flatten the file content before matching (e.g. `tr '\n' ' ' < "${file}"`
before the `grep -qE`, the same technique CR-01's own suggested fix in 77-REVIEW.md already
proposed), or use `grep -Pzo`/`perl -0777` for a true multi-line-safe match. Re-run the reproduction
above against the fixed check to confirm closure, then correct `docs/DB-MIGRATION.md:129-131`'s
guarantee if it still needs qualifying.

**Correction (2026-08-02 re-audit):** the fail-open mechanism described above ("confined to the
subshell and masked by the enclosing assignment's own exit status") is imprecise. Empirically
re-testing the plain multi-line form (`TARGET_DB=$(\n  confirm_target_db "${URL}"\n)` as a
standalone statement, no trailing `&&`/`||`) under `set -euo pipefail`: bash's `errexit` **does**
fire on a bare `var=$(...)` assignment when the substitution's command exits non-zero, so this
exact shape, if it had shipped, would still have aborted the script (verified: it does not reach
any code after the assignment). The **detection gap** F-1 identified was real and correctly fixed
by `ad12770`, but the specific fail-open *consequence* attributed to it was not reproducible in
isolation — it requires an additional ingredient (the substitution being the operand of a
following `&&`/`\|\|`, which suppresses errexit per POSIX/bash semantics) that F-1's own
reproduction did not include. That additional ingredient is exactly what Finding F-2 (below)
supplies, alongside a bypass shape that is not fixed by `ad12770`. This correction does not
reopen F-1 (the regex gap it identified is fixed); it re-attributes the "worked backwards from
this finding" fail-open severity claim to F-2, where it is actually demonstrated end-to-end.

**F-1 status: CLOSED.** Superseded as the reason T-77-04 (77-02) is open by Finding F-2 below.

---

## Finding F-2 — BLOCKER (new, found in 2026-08-02 re-audit): comment/token-injection defeats `assert_not_grep_re_flat`, and — combined with a trailing `&&` — produces a genuine, empirically confirmed fail-open

**Severity:** High — same threat, same declared "permanent CI assertion" mitigation, and unlike
F-1 this variant is demonstrated to actually reach the post-guard destructive code path with exit
0, not merely to evade a regression test for a shape that would itself still abort.
**Status:** OPEN
**Affected threat:** T-77-04 (77-02), Elevation of Privilege, "the phase's highest-severity threat."

`assert_not_grep_re_flat` (confirm-target.test.sh:366-376, commit `ad12770`) fixed F-1 by
flattening the file (`tr '\n' ' '`) before matching
`(\$\(|`)[[:space:]]*confirm_target_db` with `grep -qE`. Flattening converts a bare newline into a
literal space, which the pattern's `[[:space:]]*` absorbs — but the pattern still requires the
characters immediately following `$(`/`` ` `` to be *only* whitespace before `confirm_target_db`.
Any other token in between — most naturally a `#` comment on its own line inside the command
substitution, which is ordinary, unremarkable-looking bash — breaks that adjacency and evades the
check even after flattening:

```bash
$ printf 'TARGET_DB=$(\n  # fetch confirmed target\n  confirm_target_db "${URL}"\n)\n' > bypass.sh
$ tr '\n' ' ' < bypass.sh | grep -qE '(\$\(|`)[[:space:]]*confirm_target_db' \
    && echo MATCHED || echo "NOT MATCHED"
NOT MATCHED
```

This alone would only be a detection-gap finding of the same class as F-1 (i.e., a shape that
evades the checker but, run in isolation as a bare assignment, still aborts under `errexit`). But
combining it with a trailing `&& true` after the closing paren — the exact bash gotcha this test
file's own comments already document for a different case (confirm-target.test.sh:205-215, on
`run_confirm`'s use of `&&`/`\|\|`: *"the -e setting is ignored ... for any command that is part
of a command list immediately followed by && or \|\|"*) — produces a shape that is not just
undetected but **actually fails open**. Reproduced end-to-end against the real, unmodified
`scripts/lib/confirm-target.sh` (sourced, not mocked), on a scratch copy of
`db-import-railway.sh` (the real file was never modified — see reproduction below), typing the
wrong database name at the prompt:

```bash
#!/usr/bin/env bash
set -euo pipefail
source "scripts/lib/confirm-target.sh"
URL="postgresql://SYNTHETIC_USER:SYNTHETIC_PW@db.example.com:5432/futbold"

TARGET_DB=$(
  # fetch confirmed target (evades $( <ws> confirm_target_db regex)
  confirm_target_db "${URL}"
) && true

echo "REACHED-POST-GUARD-CODE: TARGET_DB=[${TARGET_DB}]"
echo "would now run: TRUNCATE ... RESTART IDENTITY CASCADE;"
```

Piping `WRONG_NAME` to this script's stdin:

```
REACHED-POST-GUARD-CODE (fail-open confirmed): TARGET_DB=[
To confirm, type the target database name (futbold) exactly:
Aborted: typed database name did not match target (futbold).]
would now run: TRUNCATE ... RESTART IDENTITY CASCADE;
outer exit=0
```

The script reaches the post-guard line and would proceed to the destructive `TRUNCATE`, with the
outer script's own exit code **0**, despite the operator typing the wrong database name and the
guard printing its own abort message (captured, uselessly, into `$TARGET_DB` instead of the
terminal). This is the exact "guard fails open" scenario `docs/DB-MIGRATION.md`'s CALLER CONTRACT
paragraph and the plan's own threat register describe as the highest-severity risk in the phase.

Separately verified this exact bypass file evades the shipped checker (copy of
`db-import-railway.sh` with the block above spliced in at the guard call site, in the session
scratchpad, **not** in the working tree — the real `db-import-railway.sh` was never modified):
running `assert_not_grep_re_flat`'s own logic (`tr '\n' ' ' < "${file}" | grep -qE "${PATTERN}"`)
against that copy returns "NOT MATCHED" — the CI gate would pass this file. Also confirmed no
false positive: the same check against the real, unmodified `db-import-railway.sh` correctly
returns "NOT MATCHED" too (i.e., does not flag the safe, shipped code).

**Currently shipped code is not affected** — both importers call `confirm_target_db` as a plain
bare statement with no `$(...)` wrapping at all (confirmed by direct read, same as F-1's finding).
This is, again, a gap in the regression-prevention layer, not a live vulnerability in the scripts
as they ship today. But it means the "permanent CI assertion" — now tightened twice and still
described in `docs/DB-MIGRATION.md:124-136` as the thing that "fails the build if either [importer]
ever adds it" — has a third demonstrated hole, and this one, unlike F-1's, is a working exploit
when reproduced end-to-end, not just an evaded test.

**Why this is a structurally different problem, not just "add another regex clause":** the
underlying issue is that `assert_not_grep_re_flat` enforces adjacency of *exactly two* literal
tokens (`$(`/`` ` `` and `confirm_target_db`) separated by *only* whitespace. Any construct bash's
parser accepts between them — a comment, a no-op `:`, a semicolon-separated no-op statement, a
line continuation — defeats it, because each is "one more token to special-case," not a closed
class. A regex-only enforcement layer over free-form shell text cannot enumerate all of these.

**Recommended fix (structural, not another regex patch):** move enforcement from static text
matching to either (a) a `bash -n`/AST-based check (e.g. `shfmt` in `-tojson` mode, or `bats`
paired with a script that parses the subshell's command list rather than grepping raw text) that
can determine the *first command actually executed* inside any `$(...)`/`` ` ` `` group regardless
of intervening comments/no-ops, or (b) — cheaper, and consistent with the CALLER CONTRACT already
documented in `scripts/lib/confirm-target.sh` — a **runtime** self-defense inside
`confirm_target_db` itself: on a mismatch, instead of relying solely on `exit 1` (whose propagation
depends entirely on the caller's shell control-flow context, which static analysis cannot fully
enumerate), also write a non-TOCTOU sentinel (e.g. `kill -TERM $$` targeting the *top-level*
script's PID captured at sourcing time, not the subshell's) so a mismatch terminates the whole
process tree regardless of how the caller invoked it. Re-run both this reproduction and F-1's
against whichever fix lands, since a regex-only fix for this specific bypass would likely leave a
fourth variant (e.g. `$(: ; confirm_target_db ...)`) undiscovered by the same reasoning.

**This finding blocks a SECURED verdict per `block_on: high`.**

---

## Accepted Risks Log

The following risks are formally accepted (not mitigated), per `<threat_model>` disposition
`accept`, and are documented in the locations cited:

1. **T-77-06 / T-77-07 — degenerate-URL shapes leak connection userinfo or hijack the derived
   database name.** Four related shapes (trailing slash, no path segment, `/` inside a `?query`
   value, raw unencoded `/` in a password) are pre-existing behaviors of the seds being extracted,
   frozen byte-identical by this phase's own D-08 proof mechanism (any fix would show up as a
   deliberate expected-value change, not silent drift). Documented in
   `docs/DB-MIGRATION.md:135-149`, pinned as `KNOWN LIMITATION`/`KNOWN BEHAVIOR` cases in
   `scripts/__tests__/confirm-target.test.sh`, tracked in
   `.planning/todos/pending/2026-08-02-importer-url-derivation-degenerate-shapes.md`.

   **ASVS L1 defensibility judgment:** Accept is defensible at ASVS Level 1. The connection URL
   is supplied by the trusted operator via their own shell env var, not attacker-controlled input
   over a network boundary; a degenerate shape requires the operator to construct/paste a
   malformed URL themselves, and the disclosure (userinfo echoed to the terminal, or a wrong
   database name derived) is self-disclosure back to the same operator who already holds the
   credential — not exposure to a third party. The risk is bounded, pre-existing (not introduced
   by this phase), has a written compensating control (pinned regression tests plus a tracked
   follow-up todo), and fixing it was explicitly out of scope for a byte-identical refactor. I do
   not recommend escalating this to `mitigate`. The one shape worth flagging as sharper than the
   others — the `?query`-embedded-slash case, which can make the operator type the *wrong*
   database name entirely — is already called out as "the sharpest of the three" in the test
   file's own comments (confirm-target.test.sh:144-147) and named explicitly in the todo.

2. **T-77-SC (all 4 plans) — no package-manager supply-chain exposure.** Verified directly: no
   `package.json`, `requirements.txt`, or `Cargo.toml` touched by any commit in this phase.
   Disposition holds.

---

## Unregistered Attack Surface (WARNING — not a blocker)

**UF-1: `db-import-cloudsql.sh`'s post-completion `Import complete:` line named the live
production database instead of the actual target — found and fixed mid-phase, not present in
the original threat register.**

During the Task 1 manual verification run (77-04), pass 3's completion line read
`Import complete: loaded local/railway-export-20260619.sql into futbold.` — naming the
**production** database `futbold` while the real, correctly-truncated target was
`futbold_import_test`. Root cause: `db-import-cloudsql.sh:73` (pre-fix) read a hardcoded
`SQL_DATABASE="futbold"` left over from before D-02's extraction, instead of the already-derived
`TARGET_DB`. Same defect class as D-02 (which fixed the *pre*-confirmation `Target DB:` line but
missed this *post*-completion one). This is an Information Disclosure / Repudiation-adjacent
issue — a completion log misattributing which database was actually modified is exactly the kind
of record a future incident review would rely on and be misled by — and it does not map to any
`T-77-*` ID in the pre-authored register.

**Status: fixed and verified closed.** Commit `3bd686f` changed line 75 to
`echo "Import complete: loaded ${SQL_FILE} into ${TARGET_DB}."` and removed the vestigial
`SQL_DATABASE` variable. Confirmed on direct read of the current file (line 75) — no
`SQL_DATABASE` token remains anywhere in `db-import-cloudsql.sh`. `docs/DB-MIGRATION.md`'s D-15
transcript deliberately preserves the pre-fix (wrong) output verbatim as the finding's own
justification, with a note that the shipped script now prints the corrected line — verified this
note is present (`docs/DB-MIGRATION.md:275-277`).

No further action required; logged here per the "new attack surface with no mapping" instruction,
not because it remains open.

---

## Summary

**Threats Closed:** 25/25 — 24 verified mitigations/accepts plus **T-77-04 (77-02),
disposition changed `mitigate` → `accept` by operator decision 2026-08-02** (see Accepted Risk
AR-01 below).
**Threats Open:** 0

**Re-audit (2026-08-02) outcome:** Finding F-1 (multi-line bypass) is **CLOSED** — commit
`ad12770`'s flatten-before-match fix (`assert_not_grep_re_flat`) was independently re-verified to
catch it, and the real suite passes unmodified (77/0). Attacking the fix further (per this
re-audit's explicit brief, rather than accepting the two-variant fix as complete) found a new,
independently reproducible bypass — **Finding F-2** — that is strictly worse than F-1: a comment
(or any other token) interposed between `$(`/`` ` `` and `confirm_target_db` defeats the flattened
regex, and combining that with a trailing `&&` (documented bash errexit-suppression behavior the
test file already describes elsewhere, confirm-target.test.sh:205-215) produces a **working,
end-to-end fail-open**, empirically confirmed to reach the post-guard destructive code path with
exit 0 after the operator types the wrong database name — not merely an evaded regression test for
a shape that would itself still have aborted (which is what F-1 turned out to be, on correction).
**T-77-04 (77-02) was OPEN for Finding F-2 and is now CLOSED as an accepted risk — see AR-01.**

---

## Accepted Risk AR-01 — T-77-04 (77-02) detection gap

**Decided:** 2026-08-02, by the operator, after Finding F-2.
**Disposition:** `mitigate` → `accept`.

**What is accepted:** `assert_not_grep_re_flat` cannot catch every syntactic form of a
command-substitution call to `confirm_target_db`. Specifically it does **not** catch a
non-whitespace token interposed between `$(`/`` ` `` and the call (F-2).

**What is still enforced.** The assertion catches every form a refactor produces by accident:

| Shape | Caught | Closed by |
|---|---|---|
| `$(confirm_target_db` | yes | original assertion |
| `$( confirm_target_db` (whitespace) | yes | `d299c0d` (CR-01) |
| `` `confirm_target_db `` (backticks) | yes | `d299c0d` (CR-01) |
| `$(` + newline + call | yes | `ad12770` (F-1) |
| `$(` + comment/token + call | **no** | accepted here |

**Why accept is defensible at ASVS L1:**

1. **No live exposure.** Both shipped importers call `confirm_target_db` as a bare statement
   (`db-import-railway.sh:44`, `db-import-cloudsql.sh:67`), verified in every audit pass. This
   is a gap in a regression-prevention layer, not a vulnerability in shipped code.
2. **The uncaught form is not reachable by accident.** F-2's fail-open needs three deliberate
   acts stacked: a command substitution, a token wedged between `$(` and the call, *and* an
   `errexit` suppressor (`&& true`) after the closing paren. Without the third, the guard still
   aborts correctly — the auditor confirmed this when correcting F-1's severity. Nothing about
   that sequence resembles a refactoring slip.
3. **The structural alternatives were evaluated and rejected on cost.** Runtime subshell
   detection via `BASHPID != $$` closes the whole class, but `bash` on the operator's machine is
   3.2.57, where `BASHPID` is unset — the check would report SUBSHELL for every call and break
   both importers on the machine they are run from. Adopting it needs bash 4+ plus shebang
   changes, a runtime-requirement change to a manual ops script. `shfmt`/AST parsing in the test
   would add a binary dependency to the `test-scripts` job in both CI workflows.
4. **Static matching over free-form shell is open-ended** — the auditor's own conclusion after
   three tightenings. Each prior version passed a review that believed it complete. Continuing
   to chase shapes buys diminishing protection against a threat that is already not reachable
   accidentally.
5. **Defence in depth remains.** `scripts/lib/confirm-target.sh` carries an explicit CALLER
   CONTRACT block; the function returns nothing on stdout, so there is no value to capture;
   both importers are under 80 lines and reviewed; and the suite's other 76 assertions stand.

**Residual risk:** a future edit that deliberately wraps the guard in a command substitution with
an interposed token *and* suppresses `errexit` would ship undetected by CI. Owner accepts.

**Revisit if:** the project moves to bash 4+ as a baseline (making `BASHPID` detection free), or
`shfmt` enters the toolchain for another reason.

**Unregistered flags:** 1 (UF-1) — informational, already fixed and verified closed, no action
required. Unchanged by this re-audit.
**ASVS Level:** 1
**block_on:** high → **Finding F-2 is a high-severity, empirically-confirmed fail-open in the
phase's own highest-severity threat's regression-prevention control. This blocks a SECURED
verdict.** Recommend moving off regex-only enforcement per F-2's "Recommended fix" before the next
re-audit — a fourth regex-patch iteration is likely to leave a fifth variant, by the same
reasoning that found this one.

SECURITY.md: `.planning/phases/77-db-import-guard-extraction/77-SECURITY.md`
