# Phase 126: Residuals Paydown - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-21
**Phase:** 126-residuals-paydown
**Areas discussed:** Import refusal wording, How the form knows matches exist, Read-only squad size look, Unreachable formation code

Pre-answered without discussion (fix already named by the source review): CARD-27, TEST-27, TEST-28, DOC-29, DOC-30.

---

## Import refusal wording

| Option | Description | Selected |
|--------|-------------|----------|
| Per mode | Create keeps "pick a 9v9 tournament and import again"; attach says "the match's tournament is 7v7 — import it into a 9v9 tournament's match instead" | ✓ |
| One wording for both | A single message, e.g. "import it into a match in a 9v9 tournament" | |

**User's choice:** Per mode

## How the form knows matches exist

| Option | Description | Selected |
|--------|-------------|----------|
| API flag | `hasMatches` on `TournamentResponse` via `existsByTournamentId`; the same check backs the 409 | ✓ |
| Client matches query | The form fetches the tournament's matches itself | |

**User's choice:** API flag

## Read-only squad size look

| Option | Description | Selected |
|--------|-------------|----------|
| Disabled Select + note | The same Select, disabled, with a muted note below; 409 only when the size differs from the stored one | ✓ |
| Plain text + note | Text instead of the Select | |

**User's choice:** Disabled Select + note

## Unreachable formation code

| Option | Description | Selected |
|--------|-------------|----------|
| Keep, fix comments | Keep the MatchService read-time 9v9 gate; reword the two comments | ✓ |
| Delete it | Drop the gate, return `formation` as stored | |

**User's choice:** Keep, fix comments

## Claude's Discretion

- The 409 message text, how the mode reaches the refusal method, the exact DOC-29 sentences, and how a stale-form 409 surfaces through the existing root-error path.

## Deferred Ideas

None. Three keyword-matched todos were reviewed and none was folded. The roster one is scheduled as Phase 127. The Railway billing check is deferred past the v6.0 close because it cannot happen before 2026-10-28, and the operator will not hold the close for it. The gsd-core monitor stays open while the bug is unfixed upstream.
