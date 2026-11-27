# Phase 144: Token Tournament Scope & POM Project Info - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-28
**Phase:** 144-token-tournament-scope-pom-project-info
**Areas discussed:** Out-of-scope 404 wording, POM developer entry, POM scm block shape

---

## Out-of-scope 404 wording

| Option | Description | Selected |
|--------|-------------|----------|
| Identical | Same 404 and "Tournament not found" message as a nonexistent id, so no existence oracle | ✓ |
| Distinct message | 404 with "Tournament not available for this player", which reveals that the id exists | |

**User's choice:** Identical

## POM developer entry

| Option | Description | Selected |
|--------|-------------|----------|
| Name + id, no email | `<id>jaimegag</id>` + `<name>Jaime Gonzalez Aguilar</name>` | ✓ |
| Name only | Just `<name>` | |
| Name + id + email | Publishes an address in a public POM | |
| Name + id + url | Adds `https://github.com/jaimegag` | |

**User's choice:** Name + id, no email

## POM scm block shape

| Option | Description | Selected |
|--------|-------------|----------|
| url + connections | url, `scm:git:https://…` connection, `scm:git:git@…` developerConnection, no tag | ✓ |
| url only | Smallest change | |
| Full, with tag | Adds `<tag>HEAD</tag>` | |

**User's choice:** url + connections

## Claude's Discretion

- Where the shared membership check lives, and the check order
- Rewording of the D-08/D-10 code comments
- How the old "no squad row → 200" IT is inverted, and where the in-scope and manager coverage sits
- The format for closing AR-142-01 in `142-SECURITY.md`

## Deferred Ideas

None.
