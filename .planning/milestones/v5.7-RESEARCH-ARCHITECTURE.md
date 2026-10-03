# Architecture Research — v5.7 Roster Photo Link & Docs Refresh

**Domain:** Incremental change to an existing app (Futbold). No new tables, endpoints, routes or backend work.
**Researched:** 2026-09-30
**Confidence:** HIGH (all findings read from the actual code, the doc-links gate, seed-demo.sh and the Phase 73 capture record)

## Verdict in one paragraph

Give the avatar its **own** `<Link>` (separate from the name link) in both roster renderers, made a **decorative duplicate** (`aria-hidden="true"`, `tabIndex={-1}`) so keyboard and screen-reader users still see exactly one link per player. A shared wrapper around avatar + name is not viable on the desktop table and is worse on the phone stack. Nothing else in the roster competes for the click: there is no row-click handler, and the action buttons live in their own cell/flex child. The docs half is gated only by `doc-links.test.sh`, which checks file existence for repo-relative paths in `README.md`/`CLAUDE.md`. Overwriting `docs/images/*.png` in place keeps the gate green.

## Part 1 — Avatar link

### Current structure (read from source)

| Surface | File | Avatar | Name link |
|---------|------|--------|-----------|
| Desktop table (`md:` and up, via `BrandTable`) | `frontend/src/features/roster/columns.tsx` | `photo` column (l.31-37): bare `<PlayerAvatar>` | `name` column (l.43-58): `<Link to={/players/${id}}>`, plain inline `<a>` |
| Phone card stack (`md:hidden`) | `frontend/src/features/roster/PlayerTable.tsx` | l.128: `<PlayerAvatar size="sm">` direct flex child | l.130-139: `<Link ... block truncate>` inside `div.flex-1.min-w-0` with the `#jersey` line beneath it |

Both renderers are **always in the DOM** (CSS hides one), so jsdom sees every link twice. The existing tests scope with `within(...)`.

### Decision: separate links, not one shared `<Link>`

| Option | Verdict | Why |
|--------|---------|-----|
| One `<Link>` wrapping avatar + name | **No** | Desktop: avatar (`photo` col) and name (`name` col) are separate `<td>`s with the `jerseyNumber` cell between them. An `<a>` cannot span cells. Phone: they are siblings, but the name sits in `div.flex-1.min-w-0` with the jersey line, so wrapping drags the jersey and the truncation box into the anchor and risks the flex-shrink layout that Phase 82 fixed. |
| Separate avatar `<Link>`, exposed to AT | No | Two adjacent links to the same URL is a known a11y smell (duplicate tab stop, double announcement). |
| **Separate avatar `<Link>`, `aria-hidden="true"` + `tabIndex={-1}`** | **Yes** | The avatar is a pointer-only convenience duplicate; the name link remains the one accessible/keyboard target. The anchor has no text, so none of the CLAUDE.md `truncate` traps apply. |

### New vs modified

- **NEW (small):** `PlayerAvatarLink` in `frontend/src/features/roster/PlayerAvatarLink.tsx`. Props: `player` fields it needs (`id`, `name`, `photoUrl`, `active`) plus `size`. Active renders `<Link to={/players/${id}} aria-hidden tabIndex={-1} className="shrink-0 rounded-full inline-flex"><PlayerAvatar .../></Link>`. Inactive renders the bare `<PlayerAvatar>`. Keep the route string in one helper or literal identical to the name link's (`/players/${id}`). `/players/:id` is confirmed at `App.tsx:43`.
- **MODIFIED:** `columns.tsx` `photo` cell and `PlayerTable.tsx` l.128 swap `PlayerAvatar` for `PlayerAvatarLink`. The now-unused `PlayerAvatar` import in `columns.tsx` should be removed or lint fails.
- **UNCHANGED:** `PlayerAvatar.tsx`. It is the shared presentational unit used outside roster (`avatarColorClass` is consumed by `TopPerformersTable`), so do not add link behaviour to it. Name links stay byte-identical, including `block truncate` on the phone, which is correct because `<a>` with `display:block` is neither a button nor a flex container.
- Data flow: none. `Player` already carries `id`, `name`, `photoUrl`, `active`. No query, mutation or cache key is touched.

### Inactive players (parity decision)

The name link for an inactive player is `opacity-50 line-through pointer-events-none`, i.e. present in the DOM but not clickable. Mirror that: **inactive avatar = no link** (simplest; nothing to disable). Note this is `pointer-events-none` on the name, so both affordances are dead for inactive rows, consistent with the existing dimmed `opacity-60 bg-muted/30` row.

### Click conflicts: none

- `PlayerTable` does not pass `onRowClick` to `BrandTable` (the prop exists at `brand-table.tsx:44` but is unused by roster), so there is no row-level handler to `stopPropagation` against.
- Edit / Deactivate / Reactivate / Get Link / Delete are `<Button>`s inside `PlayerRowActions` in a separate `actions` column (desktop) and a separate flex child (phone). They do not overlap the avatar.
- `window.confirm()` paths (deactivate/delete) are untouched, but remember they block browser automation if UAT is driven by Claude-in-Chrome.

### Tests that assert on links and what they need

All in `frontend/src/features/roster/PlayerTable.test.tsx` (`PlayerAvatar.test.ts` tests only pure functions, `initials`/`PALETTE`/`avatarColorClass`, and is a `.ts` file, so component tests cannot go there).

| Test (approx. line) | Impact |
|---------------------|--------|
| `namesInOrder()` helper (~l.278-283), comment says the Name Link is "the only `<a>` in either renderer" | Uses `getAllByRole('link')`. RTL excludes `aria-hidden` subtrees by default, so it keeps returning one link per row. **This is the concrete reason to choose the aria-hidden shape**; a non-hidden avatar link would add empty-text entries and break the ROST-11 order assertions. Update the comment so it does not go stale. |
| StatefulHarness order assertion (~l.506-512, `['Dana Kim','Alex Ruiz','Dorian Wells']`) | Same: survives unchanged. |
| Header/`header-photo` tests (~l.108-127) | Unaffected; the photo header is still non-sortable. |

**New assertions to add** (in `PlayerTable.test.tsx`, which already wraps in `MemoryRouter`):
1. Active player: in both the table and `data-testid="roster-cards"`, an `a[href="/players/<id>"]` exists that wraps the avatar (query with `{ hidden: true }` or a `querySelector('a[aria-hidden="true"]')`), has `tabindex="-1"`, and is a different element from the name link.
2. Inactive player: no avatar anchor (only the existing name link).
3. Negative-form guard per CLAUDE.md style: the name-link count via `getAllByRole('link')` is still exactly one per row per renderer.
4. Follow the repo's red-check rule: revert the change and confirm the new test fails before trusting green.

jsdom cannot verify layout, so the phone-width check (avatar not distorted, name still ellipsizes at <486px) is a **manual browser UAT** item: `http://localhost:5173/roster` at desktop width and at a phone width, click an avatar, land on `/players/{id}`.

### Gate

Frontend only: `cd frontend && npm run lint && npm run test && npm run build`. No backend, migration, CI or script change, so `mvn` is not needed. Memory note: full `vitest run` is flaky under default parallelism on this box, so use `--no-file-parallelism` or run the roster folder in isolation for the true result; `npm run build` is the deterministic type-check.

## Part 2 — Docs refresh

### What the doc-links gate scans

`scripts/__tests__/doc-links.test.sh`:
- **Scan set** (`SCAN_FILES`): `CLAUDE.md`, `README.md`, `.planning/ROADMAP.md`, `.planning/STATE.md`, `docs/*.md`, `.planning/todos/pending/*.md`, `.planning/seeds/*.md`, `.planning/quick/*.md`. **README.md and CLAUDE.md are both covered.** `PROJECT.md`, `MILESTONES.md`, `RETROSPECTIVE.md` and `.planning/milestones/**` are excluded as historical.
- **Extraction:** backtick spans and markdown `](target)` links that start with `.planning/`, `scripts/`, `backend/`, `frontend/`, `docs/` or `.github/`. Skips globs/placeholders (`* ? < > { } $`), anything with whitespace, `..`, `::` or an ellipsis; strips `:LINE`; skips gitignored paths; `ALLOW_ABSENT` covers `.planning/phases/`, `REQUIREMENTS.md`, `quick/`, `research/`, `research/SUMMARY.md`, `sketches/`.
- **Check is existence only**, resolved against a clean checkout in CI (`test-scripts` job gates both deploys). Non-vacuity floor is 40 paths.

**Implications for edits**
1. The README image links (`docs/images/{roster,global-stats,player-card,match-view}.png`, plus `arch-*.png`) are checked. **Recapture over the same filenames.** Renaming or adding an image without committing it reds both deploys.
2. Any new `scripts/...`, `frontend/...` or `docs/...` citation in README/CLAUDE.md must be a real tracked file. Cite only what you just verified with `ls`.
3. For CLAUDE.md drift fixes: if a fix removes a path citation, fine; if it repoints to `.planning/milestones/vX.Y-phases/...`, confirm that path exists. Per the archive policy, never fix drift by deleting a citation that should be repointed.
4. **Run the gate in a throwaway worktree, not the working tree** (`git worktree add --detach "$(mktemp -d)/check" HEAD`, run `bash scripts/__tests__/doc-links.test.sh`, `git worktree remove --force`). Commit the doc edits first or run against the commit that contains them, since a worktree built from `HEAD` sees only committed content. A working-tree green is not evidence.
5. The gate does not cover external URLs, anchors, or whether a cited path is the *right* one, so semantic drift (stale route names, counts) needs a manual sweep.

### CLAUDE.md drift candidates to verify in the docs phase (not yet confirmed edits)

Each needs a grep against code before changing; do not trust the memory notes blindly.
- Public-route wording `/p/:token` in the Authentication section and `Public routes` line versus the real player-view route `/players/:id?token=` (user memory says `/p/:token` is stale; confirm in `frontend/src/App.tsx`).
- Database section "12 application tables across V1–V9 migrations" versus the current migration set (STATE.md says next Flyway migration is V16, so V1–V15 exist). Verify the actual table count from the migrations.
- Roster route is `/roster`, never `/players` (grep `App.tsx`).
- README feature list and any counts/route names: re-read against current app; README line 14 already describes roster photo handling.

### How seed-demo.sh + screenshot capture works end to end

Known-good recipe from Phase 73 (`.planning/milestones/v4.0-phases/73-readme-screenshot-refresh/73-01-SUMMARY.md` and `73-02-SUMMARY.md`; Phase 73 was the last recapture, 2026-07-25).

```
[Postgres 16 local] --createdb futbold_demo (script auto-creates; owner futbold)
      |
backend :8080  SPRING_PROFILES_ACTIVE=local SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo
      |          (Flyway migrates the schema FIRST; seed script refuses an unmigrated DB)
      |
bash scripts/seed-demo.sh   -> TRUNCATE + reload seed-demo.sql (13 fabricated "Riverbend FC" players,
      |                        photo_url NULL everywhere, 2 tournaments, 5 matches; idempotent)
      |
vite :5173   VITE_TEAM_NAME='Riverbend FC' VITE_TEAM_LOGO_URL='' VITE_CARD_TEMPLATE_URL='' \
      |      VITE_API_URL='http://localhost:8080' npm run dev -- --port 5173 --strictPort
      |
Chrome (claude-in-chrome) login -> /roster, /stats, /cards, /matches/2
      |
macOS `screencapture -l <CGWindowID>` at dpr 2 -> crop/stitch -> docs/images/*.png
```

Constraints and traps:
- **Two guards:** `seed-demo.sh` hard-refuses any host other than localhost and any DB name other than `futbold_demo` (static check plus a post-connection check). Only the one-shot env prefixes are used; never `export` them and never edit `.env.local` (Phase 73 proved it stayed byte-identical via md5).
- **Ports:** vite proxies `/api` to a hardcoded `:8080`, so the demo backend must own 8080. Before starting, check whether a dev backend/vite is already running (`ps eww -p $(lsof -ti :8080) | tr ' ' '\n' | grep SPRING_`) and restart in place rather than building a parallel stack; a real-DB backend on 8080 would screenshot real minors' data.
- **Seed is avatar-blank:** `photo_url` is NULL on every seeded player (D-10, PII). The avatars in screenshots are initials on the palette. The new link is invisible in a still image, so the retake is about refreshing the stale UI (post-Phase-73 roster/stats/match changes through v5.6), not showing the link.
- **Capture mechanics:** extension screenshots are 1x JPEG, so Phase 73 used native `screencapture -l` (window-targeted, not `-R` region, which captured the wrong window twice), dpr 2, content origin at device row 286 with the bookmarks bar hidden, two-pass stitching for the tall `match-view`/`global-stats` images. Per-image viewports and crops are tabulated in `73-02-SUMMARY.md`. This step needs the operator's macOS Screen Recording permission and is semi-manual; plan a human checkpoint (Phase 73 had a blocking "approve the captured set" gate plus a PII sweep).
- **Session auth:** verify the demo backend with a cookie jar against `/api/auth/login`, not basic auth.
- **Cleanup obligations:** drop `futbold_demo` when done (CLAUDE.md), stop the demo servers, restore Chrome's bookmarks bar (`Cmd+Shift+B`), and confirm `frontend/.env.local` is unchanged. Do not leave scratch files in the repo; use the session scratchpad for stitch intermediates.
- **Flyway:** the demo backend migrates through the current latest version; the seed SQL must still insert cleanly. If a recent migration added a NOT NULL column, `seed-demo.sql` needs a fix (this is the one way the docs phase could grow a code change); smoke-run `seed-demo.sh` early.

## Suggested build order and phase split

Two phases, sequenced (next phase number per STATE.md is **112**):

1. **Phase 112 — Roster avatar link (code).**
   `PlayerAvatarLink` + swap in `columns.tsx` and `PlayerTable.tsx` + tests in `PlayerTable.test.tsx`. Gate: lint + test + build; manual browser UAT at desktop and phone width. Independent of docs, small.
2. **Phase 113 — README + CLAUDE.md docs refresh.**
   Depends on 112 only so the recaptured screenshots come from the shipped v5.7 UI. Order inside it: (a) CLAUDE.md drift verification and fixes, which are pure text, no environment; (b) README text refresh; (c) demo environment + screenshot recapture (human checkpoint); (d) cleanup (drop `futbold_demo`); (e) doc-links gate in a clean worktree; (f) frontend suite not needed unless seed/code touched.

If the operator prefers, the text-only edits (a, b) could run in parallel with 112 since they do not touch the screenshot pipeline, but the recapture must wait for 112 to merge. With a single developer, keep it sequential.

**Research flags:** Phase 112 standard patterns, no further research. Phase 113 needs no domain research, but does need a live grep-verification pass for each CLAUDE.md claim before editing, and a smoke run of `seed-demo.sh` against the current migration set.

**Calibration (CLAUDE.md test rules):** one avatar-link test block in the existing file is proportionate. Do not add a guard for "avatar link exists" or a screenshot-staleness checker; the doc-links gate already covers the only accident (a broken image path), and a hardening round is out of scope.

## Anti-patterns to avoid

- Wrapping avatar and name in one `<Link>` (breaks table cell structure and phone truncation box).
- Adding `onClick`/row-click navigation to `BrandTable` to "make the row clickable": it would collide with the action buttons and need `stopPropagation` everywhere.
- Putting link behaviour into `PlayerAvatar` itself (used outside roster).
- An avatar link exposed to AT: doubles the link count and breaks the order tests that assume one link per row.
- Renaming screenshot files, or touching `.env.local`/exporting `VITE_*` for the capture.

## Sources

- `frontend/src/features/roster/{columns.tsx, PlayerTable.tsx, PlayerAvatar.tsx, PlayerRowActions.tsx, PlayerTable.test.tsx, PlayerAvatar.test.ts}`, `frontend/src/components/ui/brand-table.tsx`, `frontend/src/App.tsx` (HIGH, read directly)
- `scripts/__tests__/doc-links.test.sh`, `scripts/seed-demo.sh`, `scripts/seed-demo.sql`, `README.md` (HIGH)
- `.planning/milestones/v4.0-phases/73-readme-screenshot-refresh/73-01-SUMMARY.md`, `73-02-SUMMARY.md` (HIGH, prior capture record; some parameters may have drifted since July)
- `/Users/jaime/workspace/futbold/CLAUDE.md` (truncate, shell-env, doc-link gate, calibration rules)
