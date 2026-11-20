# Phase 139: License & Asset Rights - Pattern Map

**Mapped:** 2026-11-19
**Files analyzed:** 6 (1 new LICENSE, 1 new record, 3 edits, 1 delete)
**Analogs found:** 3 / 6 (the rest are standard text or have no analog; small metadata phase)

## File Classification

| File | Role | Data Flow | Closest Analog | Match |
|------|------|-----------|----------------|-------|
| `LICENSE` (new) | config/legal text | static | none (standard MIT text) | none |
| `frontend/package.json` (edit) | config | static | itself, lines 1-4 | in-file |
| `backend/pom.xml` (edit) | config | static | itself, lines 14-18 | in-file |
| `README.md` (edit) | docs | static | `## Built with GSD` section, lines 186-190 | role-match |
| `frontend/src/assets/react.svg` (delete) | asset | n/a | n/a | n/a |
| `.planning/phases/139-license-asset-rights/139-ASSET-RIGHTS.md` (new) | planning record | recorded check | `.planning/milestones/v6.2-phases/136-publish-cleanup-done-docs/136-MEASUREMENT.md` | role-match |

## Pattern Assignments

### `LICENSE`
Standard MIT text verbatim, first line `MIT License`, then `Copyright (c) 2026 Jaime Gonzalez Aguilar` (D-02, year alone). The name comes from CONTEXT D-02 and goes only into this repo file, never to an external service.

### `frontend/package.json`
Current lines 1-4:
```json
{
  "name": "frontend",
  "private": true,
  "version": "0.0.0",
```
Add `"license": "MIT",` after `"private": true,` and keep `"private": true`.

### `backend/pom.xml`
Current project-info area (lines 14-18):
```xml
  <groupId>com.futbold</groupId>
  <artifactId>futbold</artifactId>
  <version>0.0.1-SNAPSHOT</version>
  <name>futbold</name>
  <description>Soccer team management application</description>

  <properties>
```
Insert between `</description>` and `<properties>`, as a direct child of `<project>` (2-space indent, no edits elsewhere):
```xml
  <licenses>
    <license>
      <name>MIT</name>
      <url>https://opensource.org/licenses/MIT</url>
      <distribution>repo</distribution> <!-- optional, Claude's discretion -->
    </license>
  </licenses>
```
Nodes the guard pins (`scripts/__tests__/failsafe-binding.test.sh`, via yq): `.project.artifactId` (line 210, anchor value `futbold`), `.project.build.plugins.plugin` for `spring-boot-maven-plugin` (213) and `maven-failsafe-plugin` (272, exactly once), plus the Failsafe `<configuration>`/`<execution>` key sets. It never reads `.project.description` or any top-level `licenses`, so a new sibling under `<project>` and before `<properties>` is safe. Do not touch `<build>`, the Failsafe plugin, or the `<properties>` overrides. The guard also does not inspect comments.

### `README.md`
Existing end of file (line 186 onward): `## Built with GSD`, a paragraph, then a `> **Working on this repo with Claude Code?** ...` blockquote as the last lines. Append after the blockquote:
```markdown
## License

Released under the [MIT License](LICENSE).
```
The relative link `LICENSE` is NOT checked by `scripts/__tests__/doc-links.test.sh`: its path pattern keeps only `.planning`, `scripts`, `backend`, `frontend`, `docs` and `.github` paths, so a root-level `LICENSE` is skipped. Adding LICENSE and the README link in the same commit is what keeps the link live (139-01 `SAME_COMMIT_OK`). Still run doc-links in a clean worktree as a regression gate.

### `frontend/src/assets/react.svg` (delete)
Importer check done: `grep -rIl "react.svg" frontend --exclude-dir=node_modules --exclude-dir=dist` returns no files, so nothing imports it. `git rm frontend/src/assets/react.svg`. `frontend/public/vite.svg` stays (favicon, `frontend/index.html:5`). After the delete, `frontend/src/assets/` has no tracked files left, so no empty-dir concerns. Verify with `cd frontend && npm run lint && npm run test && npm run build`.

### `139-ASSET-RIGHTS.md`
**Analog:** `.planning/milestones/v6.2-phases/136-publish-cleanup-done-docs/136-MEASUREMENT.md` (also `134-`/`135-MEASUREMENT.md`). Copy the shape:
- `# Phase 139 - ...` title, then an opening paragraph stating what the record may hold: labels, counts and paths only, never a real player name, team name form or GCP value (use `P01`..`P18`, `TEAM_*`, GCP labels from CLAUDE.md).
- A `## Setup`-style section recording the exact inventory command (D-12) and its date and commit.
- Markdown tables, one row per group (or per file where origins mix), with a verdict column limited to `covered` or `removed`.

Inventory command (verified now; returns 25 files):
```bash
git ls-files | grep -iE '\.(png|jpe?g|gif|svg|ico|webp|woff2?|ttf|otf|csv|excalidraw)$|fixture'
```
Note that `.sql` is matched only through the word `fixture`, so `scripts/__tests__/db-migration-fixture.sql` is caught. It also lists `.planning/todos/completed/2026-09-16-anonymize-csv-cleanup-dirty-fixture-pii.md` (a doc, not a fixture; record it as excluded by name). Groups to cover:
- `docs/images/` 9 PNG: 6 screenshots (D-07) plus 3 `arch-*.png` (D-08)
- `docs/diagrams/` 3 `.excalidraw` (D-08; confirm no embedded third-party images)
- 5 PNG under `.planning/milestones/v5.0-phases/{92,93}-*/` (D-07; look at each image)
- `frontend/public/vite.svg` (Vite starter, upstream MIT, kept) and `frontend/src/assets/react.svg` (removed)
- 3 CSVs in `backend/src/test/resources/csvimport/`, `scripts/__tests__/csv-cleanup-dirty.csv`, `scripts/__tests__/db-migration-fixture.sql` (D-09)
- Fonts: none (D-10); `VITE_CARD_TEMPLATE_URL` and `VITE_TEAM_LOGO_URL` are env URLs, not repo files (D-11)

For the real-name check of fixtures, use the untracked `local/` tooling pattern from Phase 134-136 (counts only, never print matches); do not paste real values in the record.

## Shared Patterns

- **Privacy:** every new tracked text (record, README line) uses placeholders only. The one real name allowed is the git-author copyright line in `LICENSE`, per D-02.
- **Gates (success criterion 4):** `bash scripts/__tests__/failsafe-binding.test.sh` (needs mikefarah `yq`), `bash scripts/__tests__/doc-links.test.sh` in a clean worktree, `cd backend && mvn -B verify` (Docker), frontend lint/test/build.
- **Tracked-source gate:** all paths above were confirmed tracked with `git ls-files`.

## No Analog Found

| File | Reason |
|------|--------|
| `LICENSE` | Repo has none; use the canonical MIT text |
| `react.svg` delete | Deletion, no pattern needed |

## Metadata

**Analog search scope:** `backend/pom.xml`, `frontend/package.json`, `README.md`, `scripts/__tests__/failsafe-binding.test.sh`, `.planning/milestones/v6.2-phases/*-MEASUREMENT.md`, `git ls-files` media inventory
**Pattern extraction date:** 2026-11-19
