# Phase 152: Public-Facing Docs - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md. This log keeps the alternatives that were considered.

**Date:** 2026-12-23
**Phase:** 152-public-facing-docs
**Areas discussed:** Try-it route, README opening, SECURITY.md content, Try-it proof

---

## Todo cross-reference

| Option | Description | Selected |
|--------|-------------|----------|
| None | Make-public todo already covered by milestone scope, closes in Phase 153 | ✓ |
| Make-public todo | Fold it, which only marks this phase's part | |
| Spring Boot 4 / PG18 / gsd monitor | Unrelated keyword matches | |

---

## Try-it route

| Question | Options | Selected |
|----------|---------|----------|
| Run path | Compose Postgres + dev mode / change docker-compose.yml / Homebrew Postgres | Compose Postgres + dev mode |
| Branding | One-time `VITE_TEAM_NAME='Riverbend FC'` prefix / copy .env.example | One-time prefix |
| Cleanup | One drop line / none | One drop line |
| Placement | Own `## Try It` after Screenshots / Option C under Run Locally | Own section |

## README opening

| Question | Options | Selected |
|----------|---------|----------|
| Audience | Single team, one manager, no age group / say youth soccer / generic | Single team, one manager, no age group |
| Maintenance stance | One short line / say nothing | One short line |
| SubTime | Optional extra / keep current wording | Optional extra |
| Reach | Opening + Try It + clear jargon / opening + Try It only | Clear jargon too |

## SECURITY.md content

| Question | Options | Selected |
|----------|---------|----------|
| Scope | Repo code only / code + maintainer's deployment | Repo code only |
| Response | Best effort, no timeline / rough target | Best effort |
| Non-issues | Short list / none | Short list |
| Route | Link + click path / words only | Link + click path |

## Try-it proof

| Question | Options | Selected |
|----------|---------|----------|
| Proof | Fresh-clone run + browser look / executor run only / read-through | Fresh-clone run + browser look |
| Ports | Stop own processes, default ports / alternate ports | Default ports |
| Scrub check | v6.2 expressions file, counts only / full 42-row measurement | Expressions file, counts only |

**Notes:** Ports and the separate Compose project were reconciled in D-16/D-17. The separate project
keeps the operator's dev volume untouched, and the default ports keep the steps "as written". The
Spring Boot badge (3.4 vs pom 3.5.16) was not asked: it's a rule 2(b) wording fix (D-10).

## Claude's Discretion

- Exact prose, the create-database command, and the form of the SECURITY.md link.

## Deferred Ideas

None.
