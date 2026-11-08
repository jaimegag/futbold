# Phase 135: History Rewrite & Reference Repoint - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-08
**Phase:** 135-history-rewrite-reference-repoint
**Areas discussed:** 3 live GCP names, Where it runs + branches, Old images and CSVs, Stop points

---

## 3 live GCP names

The operator first asked what the finding meant. `WIF_POOL`/`WIF_PROVIDER` don't appear in the
workflow, and `bootstrap-gcp.sh` uses them as variables. The answer: they are Phase 129 labels for
literal values. The literal pool and provider names sit in the `ci-cloudrun.yml:194` provider path
and in the `${VAR:-default}` defaults of `bootstrap-gcp.sh`.

| Option | Description | Selected |
|--------|-------------|----------|
| Keep them out | Rewrite the 10 project-specific values; record the 3 by label as non-identifying; amend SEC-05 | ✓ |
| Move to vars, then rewrite all 13 | De-hardcode ci-cloudrun.yml and bootstrap-gcp.sh first, new repo variables | |
| Rewrite all 13, change nothing first | Breaks deploy auth | |

**User's choice:** Keep them out, rewrite the 10.

| Option | Description | Selected |
|--------|-------------|----------|
| Fake values of the same shape | Example-style project id, zero-style number, consistent compound values | ✓ |
| Existing placeholders | `${PROJECT_ID}` / `<your-gcp-project-id>` forms | |
| You decide | | |

| Option | Description | Selected |
|--------|-------------|----------|
| Edit SEC-05 now | REQUIREMENTS and ROADMAP read 10 values plus 3 named | ✓ |
| Leave text, note in CONTEXT | | |

---

## Where it runs + branches

| Option | Description | Selected |
|--------|-------------|----------|
| In place on this repo | `--force` after the backup is proven | ✓ |
| Fresh clone, then swap | | |

| Option | Description | Selected |
|--------|-------------|----------|
| Delete all 21 before the rewrite | Backup keeps them | ✓ |
| Delete 19 merged, rewrite the 2 | | |
| Rewrite all 21 | | |

| Option | Description | Selected |
|--------|-------------|----------|
| Same names, rewritten targets | All 43 tags | ✓ |
| You decide | | |

---

## Old images and CSVs

| Option | Description | Selected |
|--------|-------------|----------|
| Replace each with today's file | All older versions of the 4 screenshot paths | ✓ |
| Replace only the ones you flag | | |
| Delete the older versions | | |

| Option | Description | Selected |
|--------|-------------|----------|
| Replace each with today's file (CSVs) | Doesn't rely on the name list | ✓ |
| Text replacement only | | |

| Option | Description | Selected |
|--------|-------------|----------|
| No, check by eye only (other images) | | ✓ |
| Yes, apply the rule to every image path | | |

---

## Stop points

| Option | Description | Selected |
|--------|-------------|----------|
| Before filter-repo runs | | ✓ |
| After the post-rewrite measurement | | ✓ |
| Before the SHA-repoint commit | | |
| Before the SEED-001 archive | | ✓ |

| Option | Description | Selected |
|--------|-------------|----------|
| Rewritten history, every image | | ✓ |
| HEAD images only | | |

| Option | Description | Selected |
|--------|-------------|----------|
| Restore the backup and redo | | ✓ |
| Run a second pass on top | | |

## Claude's Discretion

- SHA repoint mechanics, exact fake strings, backup path, commit granularity.

## Deferred Ideas

None.
