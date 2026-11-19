# Phase 139: License & Asset Rights - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-18
**Phase:** 139-license-asset-rights
**Areas discussed:** License choice, Copyright holder line, Starter SVGs & screenshots, Where the check is recorded

---

## License choice

| Option | Description | Selected |
|--------|-------------|----------|
| MIT | Short and permissive; standard for a personal portfolio repo | ✓ |
| Apache-2.0 | Permissive plus a patent grant and a NOTICE convention | |
| AGPL-3.0 | Copyleft, including use as a hosted service | |
| PolyForm Noncommercial | Source-available; not OSI, and poorly recognized by npm/Maven tooling | |

## Copyright holder line

| Option | Description | Selected |
|--------|-------------|----------|
| Full name | The git author name, already public in the history | ✓ |
| Futbold contributors | Keeps a personal name out of the file | |
| A handle | GitHub handle | |

## Starter SVGs

| Option | Description | Selected |
|--------|-------------|----------|
| Delete react.svg, keep vite.svg | Unused file goes; the MIT favicon stays with its origin recorded | ✓ |
| Delete both, new favicon | No third-party assets left; a small UI change | |
| Keep both | Record their origin only | |

## Screenshots

| Option | Description | Selected |
|--------|-------------|----------|
| Covered, check contents | Own work; also confirm only synthetic or scrubbed data | ✓ |
| Covered, no content check | Own work; rely on the v6.2 scrub | |
| Remove .planning ones | Delete the 5 archived screenshots | |

## Where the check is recorded

| Option | Description | Selected |
|--------|-------------|----------|
| Phase folder only | 139-ASSET-RIGHTS.md, archived with the milestone | ✓ |
| Also a docs/ file | A live THIRD-PARTY/NOTICE file to maintain | |

## Pending todo (make-repo-public-with-license)

| Option | Description | Selected |
|--------|-------------|----------|
| Mark steps 1–2 done, keep pending | The flip steps stay blocked on the GitHub purge | ✓ |
| Leave untouched | | |

## Claude's Discretion
- The README sentence wording, the pom `<distribution>` element, and the ASSET-RIGHTS table layout.

## Deferred Ideas
- A custom Futbold favicon in place of vite.svg.
