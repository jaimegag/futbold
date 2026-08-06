---
phase: 78-import-guard-hardening
fixed_at: 2026-08-05T00:00:00Z
review_path: .planning/phases/78-import-guard-hardening/78-REVIEW.md
iteration: 1
findings_in_scope: 6
fixed: 6
skipped: 0
status: all_fixed
---

# Phase 78: Code Review Fix Report

**Fixed at:** 2026-08-05T00:00:00Z
**Source review:** .planning/phases/78-import-guard-hardening/78-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 6 (2 Warning, 4 Info — user explicitly requested all six)
- Fixed: 6
- Skipped: 0

**Isolation:** `workflow.use_worktrees` is `false` in `.planning/config.json` (the documented
opt-out, matching `git.branching_strategy: "none"`), so per the #2825 rule this run edited and
committed directly in the main checkout on `main` — no worktree, no temp branch, no recovery
sentinel, no cleanup tail. All verification below ran in the main checkout, so it is directly
reproducible from this tree.

## Fixed Issues

### WR-01: `_parse_db_url` finds the userinfo/host boundary using the wrong intermediate string

**Files modified:** `scripts/lib/confirm-target.sh`
**Commit:** `bdeab92`
**Applied fix:** Bound the presence-check `case` and the `userinfo` extraction to `before_query`
(query and fragment both stripped) instead of `before_frag` (fragment only), matching the rule
already used two lines below for `hostlist_and_path="${before_query##*@}"`. Applied exactly as
the reviewer's verified one-line swap specified. Repro from REVIEW.md
(`derive_target_db "postgresql://SYNTH_U:SYNTH_P@host.example.com:5432/futbold?opt=a@b"`) now
prints `futbold` instead of the false "raw slash in password" abort.

### WR-02: `docs/DB-MIGRATION.md` overstates how completely OPS-13 closed the degenerate-URL class

**Files modified:** `docs/DB-MIGRATION.md`
**Commit:** `86be9d1`
**Applied fix:** Added an explicitly-labeled fifth entry to the "Degenerate connection URLs"
section describing the query-string/db-name `@` shape found during code review and closed by the
WR-01 fix, rather than leaving the "four shapes... Closed in v4.2 (OPS-13)" framing implicitly
overstating completeness. Kept the residual honestly stated per the section's own stated
standard, instead of deleting or softening the existing caveats.

### IN-01: Dead fields `_P_OK` and `_P_HOSTLIST` in `_parse_db_url`

**Files modified:** `scripts/lib/confirm-target.sh`
**Commit:** `5afecf7`
**Applied fix:** Deleted `_P_OK` (initialized every call, never assigned again, never read) and
`_P_HOSTLIST` (computed, never consumed by either caller) — both callers already rely on the
function's actual return code, as the reviewer noted. Also removed the local `hostlist` variable
and its two assignments, which existed solely to feed the now-removed `_P_HOSTLIST` field and
would otherwise have become new dead code as a side effect of this fix.

### IN-02: Loose scheme validation glob

**Files modified:** `scripts/lib/confirm-target.sh`
**Commit:** `3420d5c`
**Applied fix:** Changed `[a-zA-Z]*://*)` to `[a-zA-Z][a-zA-Z0-9+.-]*://*)`, constraining the
scheme's charset per RFC 3986 as suggested. Verified `postgresql://...` URLs still parse
identically and a malformed scheme (`a!$%^://host/db`) now correctly aborts with the
missing-scheme message (previously it passed the check).

### IN-03: No test case exercises an `@` embedded in the query string

**Files modified:** `scripts/__tests__/confirm-target.test.sh`
**Commit:** `7850425`
**Applied fix:** Added the `derive_target_db`/`sanitize_db_url` golden-matrix case the reviewer
specified (`application_name=foo@bar` in the query string of an otherwise-normal URL), proving
the ordering rule from `78-02-PLAN.md` line 30. Note: the review's Issue text also mentioned "the
db-name path segment" as an uncovered shape; I verified directly that an `@` embedded in the
db-name path segment (with no query string, or with one present) is a **separate, still-open**
ambiguity in the "last `@` before the first `?`/`#`" rule itself — not something the WR-01
before_frag→before_query swap fixes (before_frag and before_query are byte-identical whenever the
`@` in question sits before any `?`) — so I did not add a passing assertion claiming that shape is
handled; doing so would have required either a false expected value or leaving a failing
assertion, both prohibited by this task's constraints. Only the query-string case, which the
reviewer's own verified fix snippet covers, was added. Suite count: 105 → 107 (two new
assertions), 0 failing.

### IN-04: `assert_not_grep_re_code`'s local-scoping check is order-dependent, not comment-aware

**Files modified:** `scripts/__tests__/confirm-target.test.sh`
**Commit:** `42a01c7`
**Applied fix:** Anchored the regex at the `lib: sentinel assignment is never local-scoped`
assertion to `^[[:space:]]*local\b[^=]*\bCONFIRM_TARGET_DB_OK\b` (line-start anchor), rather than
modifying the shared `assert_not_grep_re_code` helper's comment-stripping (which would also touch
the unrelated assertion at line 622). This is the second of the two fix options the reviewer
offered, chosen because it is more surgical and does not risk changing behavior for the helper's
other call site. Verified in a scratch copy (deleted after use, never committed) that the exact
harmless reword the finding described ("local scope must never apply here, see
CONFIRM_TARGET_DB_OK above") matched the old unanchored regex (false positive) but does not match
the new anchored one.

## Skipped Issues

None — all six in-scope findings were fixed.

## Verification

- `bash scripts/__tests__/confirm-target.test.sh` — **107 passed, 0 failed** (≥105 required; +2
  from IN-03's new golden-matrix case).
- `shasum -a 256 scripts/__tests__/db-migration.integration.test.sh` →
  `504216b0a665c2b0503a01d490d09cf78d4704eec3db12ec3cc03c8d27b531d1` — matches the pinned value;
  file untouched (D-14 honored).
- `git diff --exit-code .github/` — clean, no workflow files modified (Phase 80 boundary honored).
- WR-01 repro (`derive_target_db` on the query-`@` URL) — now prints `futbold`, no longer aborts.
- `bash scripts/__tests__/db-import-local.test.sh` — 4 passed, 0 failed.
- `bash scripts/__tests__/csv-cleanup.test.sh` — 13 passed, 0 failed.
- `bash scripts/__tests__/seed-demo.test.sh` — 48 passed, 0 failed.
- `bash scripts/__tests__/db-migration.integration.test.sh` — **SKIPPED** (Docker is down on this
  box), exit 0. Reported honestly as skipped, not counted as a pass.

All verification ran in the main checkout (no worktree was created — `workflow.use_worktrees` is
`false`), so these results are reproducible by running the same commands in this tree right now.

No new bypass lever was introduced (D-11 unaffected), no danger-site sentinel duplication was
touched (D-09 unaffected), no credential or raw URL is echoed by any new or modified message
(D-05 unaffected), and no assertion was deleted, weakened, or repointed to a token that cannot
fail.

---

_Fixed: 2026-08-05T00:00:00Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
