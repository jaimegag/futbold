# Phase 155: Carried Debt Closure - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-27
**Phase:** 155-Carried Debt Closure
**Areas discussed:** Split `--define`, Maven Central record, Dockerfile comments

Three open choices were asked directly in one round, without a separate area-selection step.

---

## Split `--define`

| Option | Description | Selected |
|--------|-------------|----------|
| Catch it | Treat `-D` and `--define` as the same option, joined by nothing, `=`, a space or a line break | ✓ |
| Only the listed ones | Build exactly what the roadmap names; the split `--define` becomes an accepted later spelling | |

**User's choice:** Catch it
**Notes:** Asked because a probe showed Maven 3.9.16 honours the form and the roadmap does not name it.

---

## Maven Central record

| Option | Description | Selected |
|--------|-------------|----------|
| PROJECT.md + Dockerfile | A Key Decisions row plus a one-line comment above `RUN ./mvnw --version` | ✓ |
| PROJECT.md only | The Key Decisions row alone | |
| CLAUDE.md | A bullet in the project guidelines | |

**User's choice:** PROJECT.md + Dockerfile

---

## Dockerfile comments

| Option | Description | Selected |
|--------|-------------|----------|
| Fix all, drop brotli | Correct the sqlite and busybox comments; remove brotli-libs from the comments and the upgrade line | ✓ |
| Fix comments only | Correct every stale comment, leave the upgrade line | |
| sqlite comments only | Exactly what DOC-39 names | |

**User's choice:** Fix all, drop brotli

---

## Claude's Discretion

- The matching technique and regex, the FOUND wording, fixture grouping, and the number of plans.

## Deferred Ideas

None.
