---
phase: 78-import-guard-hardening
reviewed: 2026-08-05T00:00:00Z
depth: standard
files_reviewed: 5
files_reviewed_list:
  - docs/DB-MIGRATION.md
  - scripts/__tests__/confirm-target.test.sh
  - scripts/db-import-cloudsql.sh
  - scripts/db-import-railway.sh
  - scripts/lib/confirm-target.sh
findings:
  critical: 0
  warning: 2
  info: 4
  total: 6
status: issues_found
---

# Phase 78: Code Review Report

**Reviewed:** 2026-08-05T00:00:00Z
**Depth:** standard
**Files Reviewed:** 5
**Status:** issues_found

## Summary

This phase adds the `CONFIRM_TARGET_DB_OK` runtime sentinel (AR-01/D-06) and the shared
`_parse_db_url` decomposition (OPS-13/D-10) to `scripts/lib/confirm-target.sh`, consumed by
`db-import-cloudsql.sh` and `db-import-railway.sh`, plus the accompanying 105-assertion
`confirm-target.test.sh` and doc updates.

**Sentinel mechanism (AR-01/D-06):** traced end-to-end and it holds up. `CONFIRM_TARGET_DB_OK`
is a plain global, reset at file-scope (clearing an ambient exported value) and again on every
`confirm_target_db` entry, set only on the single success path, and never scoped `local`
anywhere in the library. Every enumerated defeat shape (command substitution, backticks, an
explicit `( … )` subshell, either side of a pipeline, process substitution, backgrounding with
`&`) leaves it unset because none of those propagate variable assignments to the parent shell —
this was verified both by reading the mechanics and by the suite's own dynamic proof (`( : ;
confirm_target_db ... )` leaving the sentinel empty even on a matching typed name). I did not
find a call shape that sets the sentinel to `1` without a genuine, correctly-typed confirmation
in the current shell. The two documented residuals (a caller pre-assigning the sentinel, or an
edit to the library itself) are accurately disclosed as open, not papered over.

**`_parse_db_url` (OPS-13/D-10):** this is where I found a real, reproducible bug (WR-01) — the
userinfo/host boundary is computed against the wrong intermediate string, so it does not actually
implement the boundary rule the phase itself specifies ("the userinfo/host split takes the last
`@` before the first `?` or `#`" — `78-02-PLAN.md` line 30, `78-RESEARCH.md` Pattern 1). Any
well-formed connection URL with an unencoded `@` anywhere in the query string (or in the
database-name path segment) trips the wrong error path. It fails closed — no credential leak, no
possibility of a mismatched `TRUNCATE` proceeding — so I classified it as a Warning rather than a
Critical, but it is a genuine spec violation with a demonstrated repro and a verified one-line
fix, and none of the 105 assertions in `confirm-target.test.sh` exercise it despite the phase's
own truth statement calling out exactly this ordering rule.

`docs/DB-MIGRATION.md`'s factual claims about test counts (105 assertions), CI wiring
(`test-scripts` job in both `ci-cloudrun.yml`/`ci-railway.yml`), and the sentinel's actual runtime
behavior all check out against the code. Its claim that OPS-13 fully closed the degenerate-URL
class is not accurate in light of WR-01 (see WR-02).

## Warnings

### WR-01: `_parse_db_url` finds the userinfo/host boundary using the wrong intermediate string, breaking on any `@` in the query string or db-name path segment

**File:** `scripts/lib/confirm-target.sh:65-77`
**Issue:**

```bash
before_frag="${rest%%#*}"
before_query="${before_frag%%\?*}"

case "${before_frag}" in
  *@*)
    _P_HAS_USERINFO=1
    userinfo="${before_frag%@*}"          # last '@' before ?/# -- see Pattern 1, point 1
```

The comment claims this finds "the last `@` before `?`/`#`", and `78-02-PLAN.md`'s own truth
(line 30) requires exactly that: *"the userinfo/host split takes the last `@` before the first
`?` or `#`."* But the code splits on `before_frag` — which strips only the fragment (`#`), not
the query (`?`) — instead of `before_query`, which is already computed two lines above and is
what the hostlist/path half of the same function correctly uses (`hostlist_and_path="${before_query##*@}"`).
The result: any `@` occurring anywhere after the true userinfo (in the query string, or even in
the database-name path segment) is treated as *the* userinfo/host boundary, and because a
required path segment always contains a `/` before that point, the mis-derived "userinfo" almost
always contains a `/` and trips the D-04 "raw slash in password" abort — for a URL whose password
has no slash problem at all, and which may have no userinfo whatsoever.

Reproduced directly against the shipped library:

```
$ source scripts/lib/confirm-target.sh
$ derive_target_db "postgresql://u:p@host.example.com:5432/futbold?opt=a@b"
Aborted: connection URL's password contains a raw, unencoded '/' — percent-encode it (%2F) and retry.
$ derive_target_db "postgresql://host.example.com:5432/db@name"     # no userinfo at all
Aborted: connection URL's password contains a raw, unencoded '/' — percent-encode it (%2F) and retry.
```

Both `derive_target_db` and `sanitize_db_url` abort in the query-`@` case, so the entire import is
blocked with a misleading diagnostic (it blames the password when the real cause is an `@` in the
query or db name) — an availability/correctness bug, not a security one: it fails closed, never
leaks the credential, and never lets a mismatched `TRUNCATE` proceed. There is also a rarer,
non-aborting variant: an `@` embedded in the *host* portion with no real userinfo (e.g.
`postgresql://host@name:5432/db`) does not abort, and `sanitize_db_url` prints a wrong, truncated
host — but `derive_target_db` (the value the type-to-confirm comparison actually depends on)
still derives the correct database name in that case, since it is computed from `before_query`
independently of the buggy `_P_USERINFO`/`_P_HAS_USERINFO` fields. So the safety-critical
comparison is not compromised by this bug in any case I could construct; only the cosmetic
display and the false-positive abort are affected.

**Fix:** bound the presence-check and split to `before_query`, matching the rule already used two
lines below for `hostlist_and_path`:

```bash
case "${before_query}" in
  *@*)
    _P_HAS_USERINFO=1
    userinfo="${before_query%@*}"          # last '@' before ?/# -- see Pattern 1, point 1
    case "${userinfo}" in
      */*)
        echo "Aborted: connection URL's password contains a raw, unencoded '/' — percent-encode it (%2F) and retry." >&2
        return 1
        ;;
    esac
    hostlist_and_path="${before_query##*@}"
    ;;
  *)
    userinfo=""
    hostlist_and_path="${before_query}"
    ;;
esac
```

Verified in isolation (patched copy, not the shipped file): this change resolves the query-`@`
repro (`derive_target_db` now returns `futbold`, `sanitize_db_url` now correctly strips just
`u:p@`) and does not regress any of the existing 105 assertions in `confirm-target.test.sh`.
Add a golden-matrix case for it (see IN-03).

### WR-02: `docs/DB-MIGRATION.md` overstates how completely OPS-13 closed the degenerate-URL class

**File:** `docs/DB-MIGRATION.md:173-205, 265-271`
**Issue:** The "Degenerate connection URLs" section states the four previously-documented shapes
are "**Closed in v4.2 (OPS-13)**" and the "Known limits" section lists only one residual limit
(a caller/editor deliberately defeating the sentinel). Given WR-01, this is not accurate: there is
a fifth degenerate shape — an unencoded `@` in the query string or db-name path segment — that the
shipped `_parse_db_url` mishandles (false-positive "raw slash in password" abort), and it is
neither one of the four enumerated closed cases nor listed as a known residual limit. This
document explicitly prides itself on not "presenting the sentinel as airtight" (line 155-156); the
same standard should apply to the parser section.
**Fix:** Once WR-01 is fixed, no doc change is needed for that specific repro. If WR-01 is not
fixed immediately, add this as a tracked, explicitly-worded limitation in "Known limits" (in the
same voice as the existing entries) rather than letting "Closed in v4.2" stand unqualified.

## Info

### IN-01: Dead fields `_P_OK` and `_P_HOSTLIST` in `_parse_db_url`

**File:** `scripts/lib/confirm-target.sh:51, 104`
**Issue:** `_P_OK=0` is initialized on every call and never assigned again (not even on success)
and never read by either caller. `_P_HOSTLIST` is computed and assigned but never consumed by
`sanitize_db_url` or `derive_target_db`, or by anything else in the file. Both are vestigial
"struct field" artifacts that add reading friction without doing anything.
**Fix:** Remove both, or if `_P_OK` was meant to be a redundant success flag, set it to `1` on the
`return 0` path and have callers check it — but given both derivations already rely on the
function's actual return code, the fields can simply be deleted.

### IN-02: Loose scheme validation glob

**File:** `scripts/lib/confirm-target.sh:53-59`
**Issue:** `case "${url}" in [a-zA-Z]*://*)` only requires the string to start with one letter and
contain `://` somewhere later; the `*` between the first character class and the literal `://` is
an unrestricted glob wildcard, so it does not validate that the scheme itself (the substring
before `://`) is well-formed (RFC 3986 restricts a scheme to `ALPHA *( ALPHA / DIGIT / "+" / "-" /
"." )`). A string like `a!$%^://host/db` passes this check. Low practical risk here since these
URLs are operator/config-supplied rather than attacker-controlled, but the check reads as a real
scheme validator and isn't one.
**Fix:** `[a-zA-Z][a-zA-Z0-9+.-]*://*)` — mirrors the pattern already used in the pre-extraction
`sed` (visible in the git history of this file) and actually constrains the scheme's charset.

### IN-03: No test case exercises an `@` embedded in the query string or db-name path segment

**File:** `scripts/__tests__/confirm-target.test.sh`
**Issue:** `78-02-PLAN.md`'s truth (line 30) explicitly specifies "the userinfo/host split takes
the last `@` before the first `?` or `#`" as a must-have behavior, but no case in either the
`sanitize_db_url` golden matrix, the `derive_target_db` golden matrix, or the "additional boundary
coverage" section actually puts an `@` after the real userinfo boundary (in the query string or in
the db-name path segment) to prove that ordering claim. This is precisely the gap WR-01 lives in —
existing coverage (`AT_IN_PW_URL`) only tests an `@` *inside the password*, which the "last `@`"
rule already handles correctly regardless of whether the split is bounded by query or fragment.
**Fix:** Add a case such as:
```bash
QUERY_AT_URL="postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold?application_name=foo@bar"
assert_eq "derive_target_db: '@' in query value does not hijack the userinfo/host split" \
  "futbold" "$(derive_target_db "${QUERY_AT_URL}")"
```
This would have caught WR-01 before it shipped.

### IN-04: `assert_not_grep_re_code`'s local-scoping check is order-dependent, not comment-aware

**File:** `scripts/__tests__/confirm-target.test.sh:531-541` (definition), used at line 643
**Issue:** `assert_not_grep_re_code` strips only *full-line* comments (`^[[:space:]]*#...`) before
matching `'\blocal\b[^=]*CONFIRM_TARGET_DB_OK'`. It currently passes only because, on both
annotated lines in `confirm-target.sh` (`CONFIRM_TARGET_DB_OK="" # defensive reset -- not
\`local\`, ...` and `CONFIRM_TARGET_DB_OK=1 # NOT \`local\` -- ...`), the word "local" happens to
appear *after* `CONFIRM_TARGET_DB_OK` in the trailing comment, not before — the regex requires
that specific order. A future, harmless rewording of either comment (e.g. "# local scope must
never apply here, see CONFIRM_TARGET_DB_OK above") would flip this assertion to a false FAIL with
no actual behavior change, since it's an inline (not full-line) comment and isn't stripped.
**Fix:** Either strip trailing `#...` comments too (not just full-line ones) before matching, or
tighten the regex to match genuine `local` declaration syntax (e.g.
`^[[:space:]]*local\b[^=]*\bCONFIRM_TARGET_DB_OK\b`) so it can only match real declarations, not
comment prose in either order.

---

_Reviewed: 2026-08-05T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
