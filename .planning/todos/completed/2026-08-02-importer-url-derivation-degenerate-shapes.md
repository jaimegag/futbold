---
created: 2026-08-02T00:00:00.000Z
title: Fix degenerate-URL shapes that leak userinfo or hijack the derived database name in confirm-target.sh
area: scripts
resolves_phase: 78
files:
  - scripts/lib/confirm-target.sh
  - scripts/__tests__/confirm-target.test.sh
---

## Problem

`scripts/lib/confirm-target.sh`'s two pure derivation functions — `sanitize_db_url` and
`derive_target_db` — were extracted byte-identically from the importers' original inline `sed`
transforms during Phase 77 (D-08: expected values must not move across the extraction, or that is
evidence of a behavior change, not a passing refactor). That byte-identical freeze preserved four
pre-existing degenerate-URL behaviors, none of which were introduced by the extraction and none of
which were fixed by it — Phase 77's scope was explicitly a refactor, not a hardening pass.

All four are pinned as `KNOWN LIMITATION` / `KNOWN BEHAVIOR` cases in
`scripts/__tests__/confirm-target.test.sh`, so a future fix will show up as a deliberate,
reviewable expected-value change in that suite rather than a silent behavior drift:

1. **Trailing slash leaks userinfo (`derive_target_db`).** A URL like
   `postgresql://user:pass@host:5432/futbold/` makes the greedy `.*/` in the derivation `sed` find
   nothing after the final `/`, so the whole URL — including the userinfo — is returned unchanged.
   The type-to-confirm prompt would then print the connection userinfo to the terminal.
2. **No path segment leaks userinfo (`derive_target_db`).** A URL with no database segment at all
   (e.g. `postgresql://user:pass@host:5432`) returns the authority portion including the userinfo,
   for the same reason.
3. **A slash inside a `?query` value hijacks the derived name (`derive_target_db`).** A URL like
   `postgresql://user:pass@host:5432/futbold?host=evil.example.com/x` derives `x` as the target
   name instead of `futbold` — the query string is never sent to the server as a path component, so
   the name the operator is asked to type diverges from the database libpq will actually connect
   to. This is the sharpest of the four: it does not just leak a credential, it can make the guard
   ask for the wrong confirmation.
4. **A raw (unencoded) slash in the password defeats userinfo stripping (`sanitize_db_url`).** The
   `[^@/]*@` character class in the sanitize `sed` stops at the first `/`, so a password containing
   an un-encoded `/` is not fully stripped — the sanitized display line can still carry part of the
   credential.

## Solution

Not scoped here — this todo exists to track the four cases, not to prescribe the fix. Worth
weighing when picked up:

- Each case has a synthetic, already-written reproduction in
  `scripts/__tests__/confirm-target.test.sh` (search `KNOWN LIMITATION` / `KNOWN BEHAVIOR`) — start
  there rather than re-deriving the shapes.
- **OPS-F1** (`scripts/seed-demo.sh`'s `guard_url()` query-string/multi-host rejection, tracked in
  `.planning/PROJECT.md` → Future/Out of Scope) is the natural companion fix for case 3 — `guard_url()`
  already rejects `?host=`/`?dbname=` libpq-override shapes for a different script's guard, and the
  same defense would close the query-slash hijack here.
- A fix to any of these four cases changes `confirm_target_db`'s observable behavior for a narrow
  input class — treat it with the same "a relaxed assertion is evidence of a behavior change"
  discipline Phase 77 applied to the extraction itself, not as a routine bug fix.

## Notes

- Pre-existing behaviors, deliberately not fixed in Phase 77 (2026-08-02) because that phase was
  scoped byte-identical (D-08) — fixing them there would have meant the extraction's "no expected
  value moved" proof no longer held.
- Filed per 77-04's Task 3, which the phase's `<action>` text specifically scoped to record these
  limitations rather than let them be silently absorbed into "done."
