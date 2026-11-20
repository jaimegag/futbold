# Phase 139: License & Asset Rights - Context

**Gathered:** 2026-11-18
**Status:** Ready for planning

<domain>
## Phase Boundary

The repo declares one license, the same way everywhere: a root `LICENSE`, the matching field in
`frontend/package.json` and `backend/pom.xml`, and a README line (LIC-01, LIC-02). A recorded check
lists every committed image, font and fixture and confirms the license can cover each, or that it was
removed (LIC-03). Repo visibility stays **private**. The visibility flip, the SEED-001 precondition
run and the repo-settings review are not part of this phase.

</domain>

<decisions>
## Implementation Decisions

### License
- **D-01:** The license is **MIT**, SPDX id `MIT`. The root `LICENSE` holds the standard MIT text
  verbatim. — **Reversibility:** one-way — once the repo is public and someone takes a copy under
  MIT, that grant can't be withdrawn. While the repo stays private it is still cheap to change.
- **D-02:** The copyright line names the operator's full name, exactly as git records the author:
  `Copyright (c) 2026 Jaime Gonzalez Aguilar`. That name is already public in all 3,800+ commits,
  so the line adds no new exposure. Use the year 2026 alone, not a range.
- **D-03:** `frontend/package.json` gets `"license": "MIT"`, and `"private": true` stays. It only
  stops an npm publish and doesn't conflict with the license. `backend/pom.xml` gets a standard
  `<licenses><license><name>MIT</name><url>https://opensource.org/licenses/MIT</url></license></licenses>`
  block in the project-info area after `<description>`, outside `<build>`. Leave the Failsafe
  `<plugin>`, the `<properties>` overrides and every other node alone. `failsafe-binding.test.sh`
  parses this file, so it has to stay green.
- **D-04:** The README gets one short line naming the license and linking to `LICENSE`. A small
  `## License` section at the end, after "Built with GSD", is the expected spot; the exact wording
  is Claude's call.

### Assets
- **D-05:** Delete `frontend/src/assets/react.svg`. Nothing references it; it is left over from the
  Vite starter template. Before deleting, grep `frontend/` to confirm nothing imports it.
- **D-06:** Keep `frontend/public/vite.svg` as the favicon (`frontend/index.html:5`). It comes from
  the Vite starter template, and the Vite project is MIT-licensed, so it is compatible. The check
  records its origin and upstream license. No favicon change in this phase.
- **D-07:** The README screenshots (`docs/images/roster.png`, `global-stats.png`, `player-card.png`,
  `match-view.png`, `match-timeline.png`, `pitch-view.png`) and the 5 archived phone-width
  screenshots in `.planning/milestones/v5.0-phases/92-*/` and `93-*/` are the operator's own work,
  screenshots of their own app, so MIT covers them. The check must also **look at each image** and
  record that it shows only synthetic or scrubbed data: no real player names, team name or GCP
  identifiers. If an image shows real data, that is a defect to fix in this phase (replace or
  remove it), not a residual to carry.
- **D-08:** The architecture diagrams (`docs/images/arch-*.png` and their `docs/diagrams/*.excalidraw`
  sources) are the operator's own work, so MIT covers them. The check should still confirm they hold
  no embedded third-party library images or logos.
- **D-09:** The CSV fixtures (`backend/src/test/resources/csvimport/*.csv`,
  `scripts/__tests__/csv-cleanup-dirty.csv`) and `scripts/__tests__/db-migration-fixture.sql` are
  synthetic or anonymized test data written for this repo (v6.2 rewrote `test-game.csv` and
  `csv-cleanup-dirty.csv`). MIT covers them. The check confirms each holds no real player names.
- **D-10:** No fonts are committed. The frontend loads no web font: there is no `@font-face`,
  Google Fonts link or `@fontsource` dependency. The check says so explicitly.
- **D-11:** The check says that the card template (`VITE_CARD_TEMPLATE_URL`) and team logo
  (`VITE_TEAM_LOGO_URL`) are env-supplied URLs, not repo files, so the license does not cover them
  and they ship nowhere with the code.
- **D-12:** The inventory comes from `git ls-files`, filtered on image, font, fixture and media
  extensions, not from a hand-typed list. The check records the exact command it ran, so it can be
  run again.

### Where the check is recorded
- **D-13:** The check goes in `139-ASSET-RIGHTS.md` in this phase directory, one row per group (or
  per file where a group mixes origins), giving the verdict: covered, or removed. There is no live
  `docs/THIRD-PARTY.md` or `NOTICE` file. It is a one-time check before the flip, and MIT doesn't
  need a NOTICE.

### Claude's Discretion
- The exact README sentence, and whether the `pom.xml` block also carries
  `<distribution>repo</distribution>`.
- The table layout of `139-ASSET-RIGHTS.md`.

### Folded Todos
- **`2026-11-05-make-repo-public-with-license.md`, steps 1 and 2 only.** Step 1 (add a license) and
  step 2 (re-check third-party asset rights) are this phase. When the phase is done, edit the todo
  to mark those two steps done and cite Phase 139 and `139-ASSET-RIGHTS.md`. The todo **stays in
  `pending/`**, with `resolves_phase: null` unchanged, because steps 3–5 (SEED-001 preconditions,
  the visibility flip, repo settings) are still blocked on the GitHub Support purge.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements and scope
- `.planning/ROADMAP.md` § "Phase 139: License & Asset Rights": goal and the 4 success criteria
- `.planning/REQUIREMENTS.md`: LIC-01, LIC-02, LIC-03; "Out of Scope" (no visibility flip)
- `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md`: origin todo; steps 1–2
  are folded here (see D-13's Folded Todos)

### Files the phase edits
- `backend/pom.xml`: gets the `<licenses>` block. Its Failsafe plugin node is pinned by the guard
  below
- `frontend/package.json`: gets the `license` field
- `README.md`: gets the license line
- `frontend/index.html`: line 5 references `/vite.svg`, which stays

### Gates that must stay green (success criterion 4)
- `scripts/__tests__/failsafe-binding.test.sh`: parses `backend/pom.xml` with `yq`. The new block
  must not touch the nodes it pins
- `scripts/__tests__/doc-links.test.sh`: run it in a clean worktree (CLAUDE.md, "Close procedure"
  step 4) as a regression gate. It does not check the README's root-level `LICENSE` link (its
  path pattern skips root files); the same-commit rule in 139-01 covers that link
- `CLAUDE.md` § "Testing & Verification": frontend `lint`/`test`/`build`, and backend `mvn -B verify`
  with Docker running

### Privacy context for the content check
- `CLAUDE.md` § "Git history: rewritten in v6.2": the placeholders for scrubbed names, team forms and
  GCP values (`P01`..`P18`, `TEAM_*`, the 10 GCP values) that D-07/D-09 check images and fixtures
  against. The real values are in `local/`, untracked, and must never be written into a tracked file.

</canonical_refs>

<code_context>
## Existing Code Insights

### Current state (scouted 2026-11-18)
- There is no `LICENSE`/`COPYING` file, no `license` in `frontend/package.json` (it has only
  `"private": true`), no `<licenses>` in `backend/pom.xml`, and no license mention in `README.md`.
- Committed media from `git ls-files`: 9 `docs/images/*.png`, 3 `docs/diagrams/*.excalidraw`,
  5 `.planning/milestones/v5.0-phases/{92,93}-*/*.png`, `frontend/public/vite.svg`,
  `frontend/src/assets/react.svg`. Fixtures: 3 `backend/src/test/resources/csvimport/*.csv`,
  `scripts/__tests__/csv-cleanup-dirty.csv`, `scripts/__tests__/db-migration-fixture.sql`.
  There are no fonts.

### Established Patterns
- `seed-demo.sh` produced the README screenshots from the fabricated "Riverbend FC" dataset
  (Phase 73), so they should already be synthetic. D-07 confirms this rather than assuming it.

### Integration Points
- The new `<licenses>` element in the pom is project metadata. It doesn't change the build, but the
  full `mvn -B verify` still runs per success criterion 4.

</code_context>

<specifics>
## Specific Ideas

- The copyright holder is the git author name exactly as recorded. Writing it into `LICENSE` in the
  repo is fine. Downstream agents must not send it to any external service.

</specifics>

<deferred>
## Deferred Ideas

- Replacing the Vite favicon with a custom Futbold mark: a possible later UI touch, not needed for
  license compatibility.

### Reviewed Todos (not folded)
- `2026-11-05-make-repo-public-with-license.md` steps 3–5: the SEED-001 precondition run, the
  visibility flip and the repo settings. Blocked on the GitHub Support purge, so they belong to a
  later milestone.
- `2026-11-05-fix-stale-archived-verification-reports.md`: this is VER-01, Phase 140.
- `2026-11-12-explore-coordinated-postgres-18-upgrade.md`: this is OPS-29, Phase 140.
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: a standing monitor, re-probed at
  gsd-core upgrades only, and out of scope by operator decision.

</deferred>

---

*Phase: 139-license-asset-rights*
*Context gathered: 2026-11-18*
