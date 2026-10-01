# Phase 113: README & CLAUDE.md Docs Refresh - Context

**Gathered:** 2026-09-30
**Status:** Ready for planning

<domain>
## Phase Boundary

Docs-only phase (DOC-19..DOC-23). A README reader sees the product as it is after v5.6: six app
screenshots on the fabricated Riverbend FC dataset, an accurate Features list, Node 20.19+, the GSD
link pointed at gsd-core, links to `docs/DB-MIGRATION.md` and `docs/CLOUDFLARE-R2-SETUP.md`, and a
short Testing section. CLAUDE.md's two stale notes (public route `/p/:token`, table/migration count)
are corrected. Afterwards `futbold_demo` is dropped and no demo server or env override is left
behind. No application code, backend or schema change — V16 stays free.

</domain>

<decisions>
## Implementation Decisions

### Carried forward from Phase 73 (not re-asked)
- **D-01:** Synthetic data comes from the committed seed, `bash scripts/seed-demo.sh` (→
  `scripts/seed-demo.sql`, local `futbold_demo` only). It is not an ad-hoc insert and not browser mocking.
- **D-02:** Fabricated identity: `VITE_TEAM_NAME='Riverbend FC'` and no logo. Pass both as a
  **one-shot prefix** on the dev-server command, never `export`. Point the backend at `futbold_demo`
  with a one-shot `SPRING_DATASOURCE_URL` prefix. `frontend/.env.local` must stay byte-identical.
- **D-03:** Capture uses claude-in-chrome against the locally running app, at a fixed desktop
  viewport and retina 2×. **The user approves the full captured set before anything is committed.**
- **D-04:** Existing images keep their current pixel dimensions: `roster.png` 2748×1664,
  `global-stats.png` 2056×1906, `player-card.png` 754×986 (card-only crop), `match-view.png`
  2722×1890. Recipes for viewport, scroll offset, crop and stitch are in `73-02-SUMMARY.md`.
- **D-05:** Replace forward only. Commit new images over the old ones. Git history is not rewritten.
- **D-06:** The three architecture diagrams (`arch-*.png`) are out of scope and unchanged.

### Screenshot grid & framing
- **D-07:** The README Screenshots section becomes **3 rows × 2**, using the existing 2-column markdown
  tables. Rows 1–2 keep their current pairs (Roster | Global Stats, Player Card | Match View). The new
  row 3 is **Match Timeline | Pitch View**.
- **D-08:** The **timeline shot is cropped to the timeline section only**, on match 2, the seeded
  penalty-decided semi-final and the only match with seeded events. It must not repeat the
  scoreboard that `match-view.png` already shows.
- **D-09:** The **Pitch shot is the manager's `/players/{id}` Pitch tab at desktop width, 2×**, cropped to
  the pitch card plus its filter. It is not the token-link view, so no share token can appear in the image.
- **D-10:** New filenames are Claude's discretion. Follow the existing kebab-case style in
  `docs/images/` (e.g. `match-timeline.png`, `pitch-view.png`). There are no fixed dimensions for the new
  two; pick widths comparable to the existing desktop shots so the row reads evenly.
- **D-11:** No real team name, logo, player name, photo or share link may appear in any README image
  (roadmap SC-1). Check every image before asking for approval.

### player-card.png
- **D-12:** **Retake `player-card.png`.** The card's visible selector changed after July: it opens on
  By Tournament (Phase 100, CARD-22) and has a field label (Phase 94). That counts as "the card changed"
  for DOC-19. Keep the 754×986 card-only crop. Photo zone: use the synthetic placeholder or the
  no-photo fallback, never a real photo (Phase 73 D-10).

### Features list
- **D-13:** **Keep the flat bullet list and edit it in place.** Fix the stale bullets (Player cards,
  Player stats, Match tracking, Roster positions) and add bullets for: the private player link with
  Stats / Card / Pitch views, the share link + QR code, the match events timeline, penalty shootouts,
  the read-only viewer role, `/cards`, and the 16-position vocabulary. Merge into an existing bullet
  where that reads better than a new one.
- **D-14:** Each bullet keeps the existing form: a **bold name**, a dash, then one sentence of what it does.
- **D-15:** Give the README's intro sentence ("Players can view their own stats via a private
  read-only link") a light update so it names the link's Stats / Card / Pitch views. No other change to the intro.

### Testing section
- **D-16:** A short **Testing** section with commands and one-line notes:
  - Frontend: `cd frontend && npm run lint && npm run test && npm run build`
  - Backend: `cd backend && mvn -B test` (unit only, no Docker) and `mvn -B verify` (adds the
    Testcontainers ITs and needs Docker)
  - One line saying CI runs all three suites before either deploy workflow.
  - CLAUDE.md stays the place for the deep detail (IT list, quarantine policy). Do not copy it into the README.
- **D-17:** Run the script suites with **one loop line**,
  `for t in scripts/__tests__/*.test.sh; do bash "$t"; done`, plus a note that the DB-migration
  integration test needs Docker (plus `psql`/`pg_dump`) and `failsafe-binding.test.sh` needs mikefarah
  `yq`. Link `scripts/__tests__/README.md` for per-suite detail. Do not list the suites by name.

### Other README fixes (fixed by DOC-22, not discussed)
- **D-18:** Prerequisites: Node.js **20.19+** (Vite 7). Point the GSD link at gsd-core (`@opengsd/gsd-core`)
  instead of the old `get-shit-done` repo. Link `docs/DB-MIGRATION.md` and
  `docs/CLOUDFLARE-R2-SETUP.md` from the relevant README sections.

### CLAUDE.md (fixed by DOC-23)
- **D-19:** Change `CLAUDE.md:757` (Authentication → Public routes) from `/p/:token` to
  `/players/:id?token=`.
- **D-20:** The `CLAUDE.md:723` Database note still says **12 application tables** and adds that
  V10–V15 only alter existing tables and **V16 is next**.

### Cleanup (fixed by roadmap SC-4)
- **D-21:** At the end: drop `futbold_demo` and verify it is gone (`psql -l | grep futbold_demo` prints
  nothing). Stop every demo backend and frontend that this phase started; restart any normal dev server
  that was already running, the same way it was started. Confirm `frontend/.env.local` is unchanged and that no `VITE_*` /
  `SPRING_*` variable is exported in the shell.

### Verification
- **D-22:** This phase touches no `frontend/` source, so the frontend test gate does not apply. If
  any frontend file does change, the CLAUDE.md gate (lint + test + build) applies in full. The
  **doc-link gate does apply**, because README.md and CLAUDE.md are in its `SCAN_FILES`. Run
  `bash scripts/__tests__/doc-links.test.sh` in a clean worktree (per the CLAUDE.md close procedure,
  step 4), and confirm every new image path and runbook link resolves.

### Claude's Discretion
- Which seeded player is featured in the Pitch and card shots. Pick the one whose position-minute
  spread fills the pitch best.
- Filenames and dimensions of the two new images (within D-10).
- Exact Features bullet wording and ordering, and whether a new item merges into an existing bullet.
- Where in the README the two runbook links sit.
- Whether `scripts/seed-demo.sql` needs a tweak to show a feature well. Example: its comment still
  says "14-code vocabulary" and seeds no LCM/RCM. Change it only if a screenshot actually needs it.
  If it changes, `scripts/__tests__/seed-demo.test.sh` must stay green.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase scope
- `.planning/ROADMAP.md` § Phase 113: goal and the four success criteria
- `.planning/REQUIREMENTS.md`: DOC-19..DOC-23

### Screenshot capture precedent (Phase 73)
- `.planning/milestones/v4.0-phases/73-readme-screenshot-refresh/73-CONTEXT.md`: original capture
  decisions D-01..D-13
- `.planning/milestones/v4.0-phases/73-readme-screenshot-refresh/73-02-SUMMARY.md`: per-image CSS
  viewport, window size, scrollY, crop and stitch recipe; overlays hidden during capture
- `.planning/milestones/v4.0-phases/73-readme-screenshot-refresh/73-03-SUMMARY.md`: Chrome bookmarks
  bar hidden to free viewport height; approval flow

### Demo data
- `scripts/seed-demo.sh`, `scripts/seed-demo.sql`: localhost-only guarded seed for `futbold_demo`
- `scripts/__tests__/seed-demo.test.sh`: must stay green if the seed changes

### Docs being edited
- `README.md`
- `CLAUDE.md` lines 723 (Database) and 757 (Public routes)
- `docs/DB-MIGRATION.md`, `docs/CLOUDFLARE-R2-SETUP.md`: link targets
- `scripts/__tests__/README.md`: per-suite reference for the Testing section to link
- `scripts/__tests__/doc-links.test.sh`: gate over README.md and CLAUDE.md links

### Project rules
- `CLAUDE.md` § "Shell env BEATS `.env.local`": one-shot prefixes, inspect the live process
- `CLAUDE.md` § Database → "`futbold_demo` is throwaway"
- `CLAUDE.md` § API Conventions → native `confirm()` blocks browser automation. Avoid Deactivate/Delete
  during capture.
- `.claude/skills/sketch-findings-futbold/`: card and Stats visual direction (reference only, no design changes)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/seed-demo.sh`: creates and seeds `futbold_demo`. Phase 90 already moved it to winger codes.
  Five COMPLETED matches; match 2 has events and a 1–1 (3–2 pens) result.
- `POSITIONS` in `frontend/src/types/player.ts`: the 16 codes, the source for the "16 positions" claim.

### Established Patterns
- README screenshots sit in 2-column markdown tables under `## Screenshots`. Images live in `docs/images/`.
- Frontend dev server on :5173 proxies `/api` to a hardcoded :8080. Run the demo backend on :8080
  in place of any running dev backend rather than as a parallel stack (memory: dev servers are
  Claude-launched).

### Integration Points
- Routes to capture: `/roster`, `/stats`, `/matches/{id}` (match 2, scoreboard plus timeline),
  `/players/{id}` (Card and Pitch tabs). The roster list is `/roster`, never `/players`.

</code_context>

<specifics>
## Specific Ideas

- The README should reach a first-time reader as one coherent product tour. Every image comes from
  the same Riverbend FC dataset in a single capture session.

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` (gsd-core defect 2,
  `milestone_name` read path). It matched on keywords only; it is a standing tooling monitor, not docs
  work, so it stays in `pending/`.

</deferred>

---

*Phase: 113-readme-claude-md-docs-refresh*
*Context gathered: 2026-09-30*
