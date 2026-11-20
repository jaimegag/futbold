---
phase: 139-license-asset-rights
plan: 01
subsystem: licensing
tags: [license, mit, spdx, package-json, pom-xml, readme]

requires:
  - phase: 138-import-reporting
    provides: clean main at c2c90be2 with all gates green
provides:
  - Root LICENSE with the MIT text and the D-02 copyright line
  - MIT declared in frontend/package.json, the lockfile root and backend/pom.xml
  - README closing License section linking LICENSE
  - frontend/src/assets/react.svg removed (LIC-03 starter asset)
affects: [139-02 asset-rights record, later repo-visibility flip todo]

actuals:
  tokens: 400
  tasks: 2
  commits: 2

plan_head_before: c2c90be2d18a4bb6b024f5a19503310dfb94e987
plan_head_after: bc05d3a9e3006d36f0ca196cbed06f202753f058
commits: 2

tech-stack:
  added: []
  patterns: []

key-files:
  created: [LICENSE]
  modified: [frontend/package.json, frontend/package-lock.json, backend/pom.xml, README.md]
  deleted: [frontend/src/assets/react.svg]

key-decisions:
  - "Omitted <distribution> from the pom licenses block: the artifact is never published to a Maven repository"
  - "Hand-inserted the lockfile root license line rather than running npm, which would also drop unrelated libc lines"

requirements-completed: [LIC-01, LIC-02]

status: complete
---

# Phase 139 Plan 01: License and Asset Rights Summary

MIT declared the same way in LICENSE, package.json (plus lock root), pom.xml and the README, with the unused Vite starter react.svg removed and every gate green.

## Accomplishments

- LICENSE added at the repo root: 21 lines, sha256 `8270b055...d790` as planned, `Copyright (c) 2026 Jaime Gonzalez Aguilar` on line 3.
- `frontend/package.json` carries `"license": "MIT"` with `"private": true` kept. The lockfile's `packages[""]` carries the same line.
- `backend/pom.xml` has one `<licenses><license>` block (name `MIT`, url `https://opensource.org/licenses/MIT`) between `<description>` and `<properties>`. Numstat against c9c80673 is 7 added, 0 removed.
- README ends with `## License` and one sentence linking `[MIT License](LICENSE)`.
- `frontend/src/assets/react.svg` deleted after a search of `frontend/` (excluding node_modules and dist) found no reference. `frontend/public/vite.svg` stays as the favicon.
- Repo visibility untouched; no `gh` command was run.

## Task Commits

| Task | Name | Commit |
| ---- | ---- | ------ |
| 1 (tracer) | Declare MIT in LICENSE, package.json, pom.xml, README | 358a2d1e |
| 2 | Remove unused react.svg (D-05) and run the SC-4 gates | bc05d3a9 |

## Verification Results

- Tracer check `LIC_DECLARED_OK` printed. Numstat rows: `7 0` pom, `1 0` package.json, `1 0` lock, `4 0` README.
- `failsafe-binding.test.sh`: `Results: 31 passed, 0 failed`, `=== FAILSAFE-BINDING PASSED ===`.
- Privacy tool (`local/134-measure.py --where`): `CLEAN LICENSE`, `CLEAN README.md`.
- `ASSETS_OK` and `SAME_COMMIT_OK` printed (the LICENSE commit is the commit that added the README link).
- Frontend: `npm run lint` exit 0; `npm run test`: `Test Files 53 passed (53)`, `Tests 686 passed (686)` on the first parallel run, no serial re-run needed; `npm run build` exit 0 (chunk-size warning only, pre-existing).
- Backend: `mvn -B -f backend/pom.xml verify`: BUILD SUCCESS, unit `Tests run: 201`, Failsafe `Tests run: 120, Failures: 0, Errors: 0, Skipped: 0` across all 11 ITs (one run, no infrastructure flake).
- Script suites: 13 PASS, 0 FAIL.
- `doc-links.test.sh` in a throwaway worktree at HEAD: `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`. The worktree was removed.

## Deviations from Plan

None - plan executed exactly as written.

The plan's interfaces block already corrects PATTERNS.md on one point (doc-links does not cover the root-level `LICENSE` link). The same-commit check stands in for it.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, input, dependency or trust boundary. T-139-01 to T-139-03 mitigations held (7/0 pom insert with guard green, one-line JSON inserts that parse, privacy tool clean on both new texts).

## Self-Check: PASSED

- FOUND: LICENSE; react.svg absent; vite.svg tracked
- FOUND: 358a2d1e, bc05d3a9 (ancestors of HEAD)

## Note on LIC-03

Plan 01 removed react.svg (its part of LIC-03), but LIC-03 itself is "a recorded check" and that record is plan 139-02's deliverable. `requirements.mark-complete` flipped LIC-03 and was reverted to Pending by hand; plan 02 completes it.
