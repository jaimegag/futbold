# Phase 77 — DB Import Guard Extraction — Security Audit

**Audited:** 2026-08-02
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
| T-77-04 (77-02) | **Elevation of Privilege — highest-severity threat in the phase** | mitigate | **OPEN (partial) — see Finding F-1** | Both importers call `confirm_target_db "${...}"` as a bare statement (railway.sh:44, cloudsql.sh:67 — confirmed no `$(...)` wrapping). `confirm_target_db` emits no stdout return value beyond its prompt (confirmed in `scripts/lib/confirm-target.sh:51-64`). **However**, the declared "permanent CI assertion" (`assert_not_grep_re` at confirm-target.test.sh:407-408, regex `(\$\(\|`)[[:space:]]*confirm_target_db`) does not use multi-line/`-z` grep mode, and I independently reproduced a bypass: a multi-line command substitution (`TARGET_DB=$(\n  confirm_target_db "${URL}"\n)`) is **not** caught by this regex, identical in effect to the exact fail-open hazard the block exists to prevent. See Finding F-1 below — the currently shipped importers are unaffected (both use the safe form), but the regression gate that is supposed to make this permanent has a demonstrated hole. |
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

## Finding F-1 — BLOCKER: T-77-04 (77-02)'s "permanent CI assertion" has a demonstrated multi-line bypass

**Severity:** High (matches the severity class of the already-fixed CR-01; same threat, same declared mitigation, one variant not covered)
**Status:** OPEN
**Affected threat:** T-77-04 (77-02), Elevation of Privilege, explicitly labeled "the phase's highest-severity threat" in the plan's own register.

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

**Threats Closed:** 24/25 (register entries; `T-77-SC` counted once per plan as instructed = 4
separate accept verifications, all closed)
**Threats Open:** 1 — **T-77-04 (77-02)**, partial: the shipped code is safe, but the declared
"permanent CI assertion" mitigation has a demonstrated, reproducible multi-line bypass (Finding
F-1).
**Unregistered flags:** 1 (UF-1) — informational, already fixed and verified closed, no action
required.
**ASVS Level:** 1
**block_on:** high → **Finding F-1 is a high-severity gap in the phase's own highest-severity
threat's regression-prevention control. This blocks a SECURED verdict.**

SECURITY.md: `.planning/phases/77-db-import-guard-extraction/77-SECURITY.md`
