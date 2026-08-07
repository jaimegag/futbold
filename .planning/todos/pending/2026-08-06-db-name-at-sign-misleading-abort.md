---
created: 2026-08-06T00:00:00.000Z
title: Unencoded @ in the database-name path segment aborts with a misleading "raw slash in password" message
area: scripts
resolves_phase: TBD
do_at: Any time — fails closed, so not urgent. Needs a behavior decision first, not a patch. Natural candidate to fold into a phase that already opens scripts/lib/confirm-target.sh.
files:
  - scripts/lib/confirm-target.sh
  - scripts/__tests__/confirm-target.test.sh
  - docs/DB-MIGRATION.md
---

## Problem

Carried forward from Phase 78 as accepted risk **AR-78-05** (`78-SECURITY.md`), where it was
documented rather than fixed. Surfaced by the Phase 78 code-review fixer, which correctly declined
to assert a passing test for a shape it had not actually fixed.

A connection URL whose **database-name path segment** contains an unencoded `@`, with no query
string after it, aborts with a message describing a problem that does not exist:

```
$ bash -c 'set -euo pipefail; source scripts/lib/confirm-target.sh; \
    derive_target_db "postgresql://host.example.com:5432/db@name"'
Aborted: connection URL's password contains a raw, unencoded '/' — percent-encode it (%2F) and retry.
exit=1
```

There is no password in that URL at all.

## Why the Phase 78 fix did not close it

Phase 78's WR-01 fix bound the userinfo/host split to `before_query` instead of `before_frag`
(`scripts/lib/confirm-target.sh`, commit `bdeab92`), implementing the documented rule: *the
userinfo/host split takes the last `@` before the first `?` or `#`*.

That rule is **satisfied** by an `@` sitting in the path segment when no `?` follows — at that
point `before_frag` and `before_query` are byte-identical, so the fix changes nothing. The split
still lands on the path's `@`, the "userinfo" it extracts contains the path's `/`, and D-04's
raw-slash-in-password guard fires.

The query-string variant (`?opt=a@b`) **is** fixed and has a golden-matrix case pinning it
(commit `7850425`). Only the path-segment variant remains.

## Severity: low — it fails closed

Verified during the Phase 78 security audit and independently reproduced twice:

- exits non-zero, so `errexit` aborts the importer before any destructive step
- echoes no credential and no part of the raw URL
- guesses no database name, so a `TRUNCATE` can never reach an unintended target

The security auditor assessed this as a diagnostic-accuracy defect, not a security gap — neither
T-78-01 (credential disclosure) nor T-78-05 (wrong confirmation target) is realized. It is a
confusing message for a legal-but-unusual database name.

## Not covered by Phase 79

Phase 79 (Cloud Identity De-hardcoding, OPS-15/OPS-16) touches `scripts/db-import-cloudsql.sh`,
but its scope is *where identity values come from* — moving the Cloud SQL instance and database
name into `${VAR:?...}` configuration and scrubbing hardcoded project ids. It does not open
`scripts/lib/confirm-target.sh`, and none of its four success criteria concern URL decomposition.
The ROADMAP's "Depends on: Phase 78" note is about a **merge collision on a shared file**, not
scope overlap. This will not be fixed as a side effect of Phase 79.

## Decision required before any fix

This is a behavior decision, which is why Phase 78 deliberately did not patch it:

1. **Reject `@` in a database name outright** — simplest, fails closed with an accurate message,
   but refuses a name Postgres itself permits.
2. **Split on the last `@` before the path's first `/`** — handles the shape correctly, but is a
   real change to the boundary rule that `docs/DB-MIGRATION.md` currently states and that the
   golden matrix pins. Needs its own sanctioned before/after per the D-11/D-12 convention.

Option 2 is the more correct parse; option 1 is the smaller blast radius on a guard that has been
defeated three times (CR-01 → F-1 → F-2). Whichever is chosen, the fix must not weaken the
fail-closed posture or introduce a bypass lever.

## Constraints inherited from Phase 77/78

- `scripts/__tests__/db-migration.integration.test.sh` must stay byte-identical
  (sha256 `504216b0a665c2b0503a01d490d09cf78d4704eec3db12ec3cc03c8d27b531d1`) unless a plan
  explicitly sanctions changing it — a green run of a modified evidence suite proves nothing.
- No existing assertion may be deleted, weakened, or repointed. The suite currently stands at
  **107 assertions, 0 failing**.
- Any moved expected value needs a cited sanction block (D-11/D-12 convention,
  `scripts/__tests__/confirm-target.test.sh:77-92`).
- The danger-site sentinel check stays duplicated in both importers (D-09) — do not refactor it
  into a shared helper.

## Current workaround (documented for operators)

Percent-encode the `@` as `%40`. This is stated in `docs/DB-MIGRATION.md` under
**KNOWN LIMITATION (open as of v4.2)**, alongside the exact abort message it produces.

## Related

- `.planning/phases/78-import-guard-hardening/78-SECURITY.md` — AR-78-05, and AR-78-04 for the
  adjacent unbounded case (libpq `?host=` override making the *displayed host* diverge from the
  connected host; OPS-13 was bounded to the database *name*)
- `.planning/phases/78-import-guard-hardening/78-REVIEW.md` — IN-03, where the gap was first noted
- `docs/DB-MIGRATION.md` — operator-facing KNOWN LIMITATION block
