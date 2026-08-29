---
created: 2026-08-08T00:00:00.000Z
title: The two suites added in Phase 79 carry a shebang but no executable bit, unlike the other five
area: ci
resolves_phase: 85
do_at: Fold into Phase 80 — it wires both suites into CI and strengthens the parity assertion, so it opens exactly these files anyway.
files:

  - scripts/__tests__/deploy-cloudrun-resolution.test.sh
  - scripts/__tests__/identity-scrub.test.sh

audit_acknowledged:
  milestone: v4.2
  at: 2026-08-22
---

## Problem

Phase 79 added two bash suites. Both begin `#!/usr/bin/env bash` — declaring themselves directly
executable — but neither carries the executable bit, unlike every pre-existing suite:

```
-rwxr-xr-x  confirm-target.test.sh
-rwxr-xr-x  csv-cleanup.test.sh
-rwxr-xr-x  db-import-local.test.sh
-rwxr-xr-x  db-migration.integration.test.sh
-rwxr-xr-x  seed-demo.test.sh
-rw-r--r--  deploy-cloudrun-resolution.test.sh   ← added Phase 79
-rw-r--r--  identity-scrub.test.sh               ← added Phase 79
```

(`_helpers.sh` is correctly `644` — it is sourced, never executed. Leave it alone.)

Consequence: `./scripts/__tests__/identity-scrub.test.sh` fails with *permission denied* while the
same invocation works for the other five. A shebang with no `+x` is a promise the file does not
keep.

## Why it is invisible today

Both CI workflows invoke suites as `bash scripts/__tests__/<name>.test.sh` (see
`.github/workflows/ci-cloudrun.yml:58,60`), which ignores the executable bit entirely. Every run in
Phase 79 — 39/39 and 45/45 — passed for that reason. Nothing is currently broken; the inconsistency
is latent.

## Why Phase 80 is the right home

Phase 80 opens these exact files:

- **Criterion 1** wires the orphaned suites into the `test-scripts` job of both workflows.
- **Criterion 3** strengthens Phase 77's parity assertion from "both workflows omit the same
  suites" to *"every `*.test.sh` on disk is invoked by both workflows"* — an assertion that
  enumerates files on disk and will therefore pick up both Phase 79 additions.

A phase already enumerating and wiring every suite is the cheapest possible place to normalize the
mode, and doing it anywhere else means touching these files twice.

## Fix

The executable bit is tracked by git, so `chmod` alone is not enough to land it:

```bash
chmod +x scripts/__tests__/deploy-cloudrun-resolution.test.sh \
         scripts/__tests__/identity-scrub.test.sh
git update-index --chmod=+x scripts/__tests__/deploy-cloudrun-resolution.test.sh \
                            scripts/__tests__/identity-scrub.test.sh
```

Worth considering while there: an assertion that every `*.test.sh` in `scripts/__tests__/` is
executable would stop this recurring, and sits naturally beside criterion 3's on-disk enumeration —
that check is already walking the directory listing.

## Constraints

- Do not `chmod +x` `_helpers.sh`. It is sourced, not run; `644` is correct.
- Changing file modes must not alter file *contents* —
  `scripts/__tests__/db-migration.integration.test.sh` is byte-pinned at sha256
  `504216b0a665c2b0503a01d490d09cf78d4704eec3db12ec3cc03c8d27b531d1` (Phase 78 D-14, carried
  forward by Phase 79 D-10). It is already `755`, so it needs no change — but verify the hash still
  matches after any bulk `chmod` across the directory.

- Both suites must stay green: `deploy-cloudrun-resolution.test.sh` 39 assertions,
  `identity-scrub.test.sh` 45 assertions.

## Related

- `.planning/ROADMAP.md` § Phase 80 — criteria 1 and 3
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-01-SUMMARY.md`,
  `79-05-SUMMARY.md` — where the two suites were introduced, both deliberately left unwired from CI
  because Phase 80 owns workflow edits

## Closure (Phase 85, 2026-08-29)

Both named suites carry the executable bit today, and `[D-07(2)]` was proven to red when one is
removed — see `.planning/phases/85-ci-wiring-integrity/85-05-SUMMARY.md`'s Mutation 2:
`chmod -x scripts/__tests__/identity-scrub.test.sh` drove `ci-wiring.test.sh` to exit 1 with
`FAIL: [D-07] every discovered *.test.sh suite is executable` and `Not executable:
identity-scrub.test.sh`, before the exec bit was restored and `git diff --exit-code` confirmed
clean. The standing constraint above was honoured: `_helpers.sh` is still mode 644 and was never
`chmod`'d (`test ! -x scripts/__tests__/_helpers.sh` succeeds).

Per D-08 the check was deliberately NOT strengthened from filesystem mode to git index mode: the
two modes disagree only in directions that already fail loudly on one side or the other (index 755
/ local 644 reds locally, as this mutation shows; index 644 / local 755 reds in CI once
`actions/checkout@v5` sets the filesystem mode from the index), so an index-mode assertion would
catch nothing new while adding a git dependency the suite doesn't otherwise have — a recorded
decision, not an oversight.

This todo's `db-migration.integration.test.sh` sha256 byte-pin (`504216b0a665c2b0503a01d490d09cf78d4704eec3db12ec3cc03c8d27b531d1`)
is documentation-only and stale — verified 2026-08-28, no script under `scripts/` asserts any
sha256 — so it did not bind Phase 85.
