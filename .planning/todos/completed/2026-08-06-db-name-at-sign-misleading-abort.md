---
created: 2026-08-06T00:00:00.000Z
title: Unencoded @ in the database-name path segment aborts with a misleading "raw slash in password" message
area: scripts
resolves_phase: 79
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
(`scripts/lib/confirm-target.sh`, commit `ea47438`), implementing the documented rule: *the
userinfo/host split takes the last `@` before the first `?` or `#`*.

That rule is **satisfied** by an `@` sitting in the path segment when no `?` follows — at that
point `before_frag` and `before_query` are byte-identical, so the fix changes nothing. The split
still lands on the path's `@`, the "userinfo" it extracts contains the path's `/`, and D-04's
raw-slash-in-password guard fires.

The query-string variant (`?opt=a@b`) **is** fixed and has a golden-matrix case pinning it
(commit `4b5beeb`). Only the path-segment variant remains.

## Severity: low — it fails closed

Verified during the Phase 78 security audit and independently reproduced twice:

- exits non-zero, so `errexit` aborts the importer before any destructive step
- echoes no credential and no part of the raw URL
- guesses no database name, so a `TRUNCATE` can never reach an unintended target

The security auditor assessed this as a diagnostic-accuracy defect, not a security gap — neither
T-78-01 (credential disclosure) nor T-78-05 (wrong confirmation target) is realized. It is a
confusing message for a legal-but-unusual database name.

## Status: folded into Phase 79 (2026-08-07)

**Superseding the original assessment below.** During `/gsd-discuss-phase 79` the operator chose
to fold this into Phase 79 as a deliberate scope widening. The decision and its approach are
locked in `.planning/phases/79-cloud-identity-de-hardcoding/79-CONTEXT.md` **D-09**.

*Original assessment, kept for the record:* Phase 79's own scope is *where identity values come
from* — moving the Cloud SQL instance and database name into `${VAR:?...}` configuration and
scrubbing hardcoded project ids. It does not otherwise open `scripts/lib/confirm-target.sh`, and
none of its four success criteria concern URL decomposition; the ROADMAP's "Depends on: Phase 78"
note is about a merge collision on a shared file, not scope overlap. So this would **not** have
been fixed as a side effect — it is in Phase 79 because it was deliberately added, and the planner
must treat it as first-class scope with its own task and verification, not a drive-by edit.

## Decision made — D-09 (Phase 79 CONTEXT)

Both options were weighed; **option 1 was chosen**.

1. ✅ **Reject `@` in a database name outright, with an accurate message.** The documented
   boundary rule stays exactly as-is ("last `@` before the first `?` or `#`"), the golden matrix
   is **not** re-pinned, and one new abort case is added:

   ```
   $ derive_target_db "postgresql://host:5432/db@name"
   Aborted: database name contains an unencoded '@'; percent-encode it (%40) and retry.
   ```

   Chosen as the smallest change to a guard defeated three times (CR-01 → F-1 → F-2). Still fails
   closed; removes the misleading "raw slash in password" text. Refusing a name Postgres
   technically permits is acceptable since `%40` remains a working workaround.

2. ❌ **Split on the last `@` before the path's first `/`** — the more correct parse, but it
   changes the boundary rule `docs/DB-MIGRATION.md` states and the matrix pins, requiring its own
   sanctioned before/after under the D-11/D-12 convention. Rejected for this phase: it reopens
   boundary logic inside a phase otherwise moving configuration around. It remains the upgrade
   path if a legitimate need for `@` in a database name ever appears — option 1 does not block it.

Either way, the fix must not weaken the fail-closed posture or introduce a bypass lever.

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
