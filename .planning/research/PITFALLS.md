# Domain Pitfalls

**Domain:** Small additive milestone on an existing app: roster avatar link (frontend) + README refresh + CLAUDE.md drift fixes (docs)
**Milestone:** v5.7 Roster Photo Link & Docs Refresh
**Researched:** 2026-09-30
**Overall confidence:** HIGH (every item below was checked against the live repo files, not recalled)

Scope note: this is a three-file frontend change plus two docs. Per CLAUDE.md calibration rules, the
threat model is "accident, hurry, dependency bump". No new guard suites are recommended (see Pitfall 11).

## Critical Pitfalls

### Pitfall 1: Second link to the same URL makes every row announce and tab twice
**What goes wrong:** Adding an unhidden `<Link to=/players/{id}>` around the avatar gives each row two
tab stops and two screen-reader "link" announcements for one destination (avatar img has `alt={name}`, so
it reads as "Alex Ruiz, link" then "Alex Ruiz, link").
**Why it happens:** The avatar and name live in different cells on desktop (`columns.tsx` `photo` and `name`
columns) and different flex children on phone, so a single wrapping link is impossible. The naive fix is
two real links.
**Consequences:** Doubled keyboard traversal over a 13+ row list; noisy SR output; and it breaks existing tests
(see Pitfall 2).
**Prevention:** Use the standard "redundant image link" pattern: the avatar wrapper is
`<Link to={`/players/${id}`} aria-hidden="true" tabIndex={-1} ...>`. The name link stays the single accessible
link and sole tab stop. `tabIndex={-1}` is what makes `aria-hidden` on an interactive element legal (axe
`aria-hidden-focus`). Mouse and touch users get the larger target; keyboard and SR users lose nothing.
Do NOT push the link into `PlayerAvatar.tsx` itself: it is also used by `PlayerTradingCard`,
`AggregateStatsTable` and `TopPerformersTable` (stats tie rows), which must not gain links. Wrap at the two
call sites only (`columns.tsx` photo cell, `PlayerTable.tsx` card row).
**Detection:** `getAllByRole('link')` length is 2 per row; Tab pressed in a row lands on the avatar.

### Pitfall 2: Existing PlayerTable tests silently change meaning (or go red) when a second `<a>` appears
**What goes wrong:** `PlayerTable.test.tsx` `namesInOrder()` (~line 280) and the re-render test (~line 507) read
row order from `getAllByRole('link').map(textContent)`, and its own comment asserts "The Name column's Link is
the only `<a>` in either renderer, one per row". An unhidden avatar link adds an entry whose `textContent` is the
initials ("AR"), not empty, so order assertions fail with confusing diffs. Conversely, with the aria-hidden
approach RTL's role queries exclude the avatar link by default, so these tests stay green and the claim
"only `<a>`" becomes quietly false.
**Prevention:** Keep the aria-hidden design (Pitfall 1) so the existing order tests keep working; update the
stale comment. Add ONE new test per renderer (table + `roster-cards`): query `a[href="/players/{id}"][aria-hidden="true"]`
via `querySelector`, assert `tabindex="-1"`, assert it exists for active players and does NOT exist for inactive
ones. Per the project's red-check rule, revert the change and confirm the new test fails before trusting green.
**Detection:** `cd frontend && npx vitest run src/features/roster` red or suspiciously unchanged.

### Pitfall 3: Inactive players get a live avatar link the name deliberately lacks
**What goes wrong:** The name link for deactivated players is `opacity-50 line-through pointer-events-none`
(both renderers). A naive avatar link is live, so clicking the dimmed avatar of a deactivated player navigates
while the name does not; behaviour would be inconsistent with "same as the name".
**Prevention:** Render the avatar link only when `player.active`; for inactive, render the bare `PlayerAvatar`
(no `<a>`). Mirror the name's condition, do not copy `pointer-events-none` onto a link (it blocks pointer only,
not keyboard/AT). Named residual: the existing inactive name link is still keyboard-focusable; out of scope.
**Detection:** The Pitfall 2 inactive-row assertion.

### Pitfall 4: jsdom cannot see the layout regressions a link wrapper introduces
**What goes wrong:** Wrapping a Radix `Avatar` (`relative flex size-10/size-9 shrink-0 ... rounded-full`) in an
inline `<a>` (a) in the desktop `<td>` adds an inline-box baseline/line-height gap, nudging row height off the
`[&_td]:py-3` rhythm; (b) in the phone flex row (`flex items-center gap-2.5`) the `shrink-0` moves from the avatar
to a wrapper that lacks it, so long names can squash the avatar into an oval; (c) the focus/hover ring is
square because the `<a>` is not `rounded-full`.
**Why it happens:** Same family as the `truncate`-on-`<button>` and `truncate`-on-`<Badge>` incidents in
CLAUDE.md: the tag is not the variable, the computed `display` is, and jsdom has no layout engine.
**Prevention:** Give the link `inline-flex shrink-0 rounded-full` (or `block` on desktop); change nothing about
avatar size (approved sketch: 40px desktop, 36px phone). Verify in a real browser (Claude-in-Chrome or scratch
page), at 1280px and 390px/360px: row height before vs after, avatar is still a circle with a long name
("Christopher Wolfeschlegelstein"-style) on the phone card, focus ring shape. Do not assert any of this with a
class-name unit test (the Phase 82/87 "class present" tests passed through the whole defect).
**Detection:** Desktop rows a few px taller; phone avatar oval when name is long.

### Pitfall 5: Screenshot session leaks real data through channels that seed-demo.sh does not control
**What goes wrong:** `seed-demo.sh` guards only the DATABASE (fabricated "Riverbend FC" rows, `photo_url` NULL on
every player, zero `player_access_tokens`, refuses any non-localhost/non-`futbold_demo` target). It does not
control what the FRONTEND or BACKEND process is pointed at. Two independent leak routes remain:
1. **Branding:** `VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL`, `VITE_CARD_TEMPLATE_URL` come from `frontend/.env.local`
   (real team name, real logo) unless overridden. Login page, nav and trading card all render them. Name
   replaced but the real logo remains is a real leak.
2. **Wrong backend:** The backend serves whichever DB `SPRING_DATASOURCE_URL` names. A dev server launched
   earlier against the real `futbold` DB shows real minors' names and real photo URLs under a demo-branded
   frontend, or vice versa.
**Prevention:**
- Start both servers fresh with one-shot prefixes (never `export`): frontend
  `VITE_TEAM_NAME='Riverbend FC' VITE_TEAM_LOGO_URL='' VITE_CARD_TEMPLATE_URL='' npm run dev`; backend with
  `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo` (command is in the seed-demo.sh "no schema yet" message).
  Empty string vs unset: confirm the logo fallback renders, since shell env beats `.env.local` but an empty value
  may not behave like unset.
- Verify the LIVE processes before capturing, not the files:
  `ps eww -p $(lsof -ti :5173) | tr ' ' '\n' | grep VITE_` and
  `ps eww -p $(lsof -ti :8080) | tr ' ' '\n' | grep SPRING_`.
  Dev servers on :8080/:5173 are usually this session's own background shells: restart them in place, do not build a parallel stack (vite proxies `/api` to hardcoded :8080).
- Before committing, open every PNG and read it: no real name, no real logo, no URL bar/tab strip (Phase 73 used
  window-targeted capture), no `?token=` URL, do not open Get Link (demo DB has no tokens by design).
- Keep the four existing filenames (`roster.png`, `global-stats.png`, `player-card.png`, `match-view.png`).
  `seed-demo.test.sh` asserts each exists and is referenced from README; a rename reds `test-scripts` and blocks both deploys.
**Detection:** Real-looking name or logo in any PNG; `ps eww` shows no `SPRING_DATASOURCE_URL` or one pointing at `futbold`.

### Pitfall 6: `futbold_demo` is currently present on disk and will be left behind again
**What goes wrong:** As of today `psql -l` lists `futbold_demo` (13 players, seeded). CLAUDE.md says it is throwaway
and was dropped once before (2026-07-29) after being mistaken for real data. The milestone explicitly says to drop it
afterwards, but nothing enforces it, and "screenshots done" is the moment it is forgotten.
**Prevention:** Make the drop an explicit final step of the screenshot task with a verifying command, not prose:
`psql -l | grep futbold_demo` must print nothing (check via `dropdb futbold_demo` then re-list), and kill the
demo-pointed backend and the env-prefixed vite server first (an open connection blocks `dropdb`). Re-seeding is
idempotent and cheap (`bash scripts/seed-demo.sh`; backend must have Flyway-migrated it first), so there is no
reason to keep it. Also confirm the shell has no exported `VITE_*`/`SPRING_*` afterwards (`env | grep -E '^(VITE_|SPRING_)'`; empty today).
**Detection:** `psql -l` still lists it at milestone close.

## Moderate Pitfalls

### Pitfall 7: README edits trip `doc-links.test.sh`, which gates both deploys
**What goes wrong:** The suite scans `README.md` and `docs/*.md` for every backticked or `](link)` path beginning
`.planning|scripts|backend|frontend|docs|.github/` and fails on any that does not exist. New README content
(runbook links to `docs/DB-MIGRATION.md`, `docs/CLOUDFLARE-R2-SETUP.md`, a Testing section naming
`scripts/__tests__/...`) is exactly the kind of text that introduces a typo'd or never-existing path. The check is
existence-only: it does not catch a wrong-but-existing target, and it skips externals and anchors.
**Prevention:** Link only paths you have just `ls`'d (both runbooks exist in `docs/`). Do not cite `.planning/research/...`
(absent at milestone close per the archive policy; it is on `ALLOW_ABSENT` but do not rely on that). Run it in a
throwaway clean checkout, not the working tree:
`git worktree add --detach "$(mktemp -d)/check" HEAD`, run `bash scripts/__tests__/doc-links.test.sh` inside,
`git worktree remove --force`. This needs the README edits committed first, and an untracked file locally makes a
dead link resolve (Phase 91 shipped exactly that).
**Detection:** "Results: N passed, M failed" with M > 0, naming the dead path.

### Pitfall 8: CLAUDE.md "drift fixes" that are not drift, or that break a CLAUDE.md-grepping test
**What goes wrong (a) wrong fix:** The "12 application tables across V1-V9" line is arguably not stale. Counting
`CREATE TABLE` across all migrations gives exactly 12, and V9 (`import_log`) is the last migration that creates a
table; V10-V15 alter columns or data only. A `\dt`/`information_schema` count gives 13 because of
`flyway_schema_history`, and `ls migration | wc -l` gives 15. "Fixing" it to 13 or 15 introduces a NEW error.
**Prevention:** Derive the number from `grep -hi "create table" backend/src/main/resources/db/migration/*.sql`
(12 today) and keep "12" if it still holds; add a half-sentence such as "V10-V15 alter existing tables only;
next migration is V16" if the goal is clarity. Do not touch the `### Database` wording that says
"Do not add new tables without a new Flyway migration".
**What goes wrong (b) route note:** `/p/:token` in "Authentication -> Public routes" is stale; the actual route is
`/players/:id?token=` (see the memory note; always confirm in `frontend/src/App.tsx`, this exact mistake was corrected
twice and GSD docs re-propagate it). The roster route is `/roster`, never `/players`.
**What goes wrong (c) tests that read CLAUDE.md:** Only `archive-policy.test.sh` parses it. It needs the exact
`## Planning Directory Archive Policy` heading, the `| Entry | Verdict | Why |` header, the `1. **Extend \`ALLOW_ABSENT\`` step
text, and a backticked row for every tracked top-level `.planning/` entry. `doc-links.test.sh` also scans CLAUDE.md
for path-like backticks. Everything else only mentions CLAUDE.md in comments.
**Prevention:** Edit only the Database line and the Public routes line; do not reword or re-wrap the Archive Policy
section, and do not add a backticked `.planning/<new>` entry without a table row. After editing run
`bash scripts/__tests__/archive-policy.test.sh` and `doc-links.test.sh`. The two-row `.planning/seeds/` check
(archive-policy step 7) only matters if the table is edited, which this milestone has no reason to do.
**Detection:** archive-policy red, or doc-links reports a new dead path in CLAUDE.md.

### Pitfall 9: README facts fixed from memory instead of from the repo
**What goes wrong:** Node "20.19+" is correct for Vite 7 (`vite ^7.3.1`; Vite 7 requires Node 20.19+ or 22.12+),
but CI and the frontend Dockerfile use Node 24. Writing "Node 24" would be stricter than needed; leaving 18+
is wrong (and it is `frontend/package.json` that has no `engines` field to contradict you). The GSD link currently
points at `jameshounshell/get-shit-done`; the project moved to `@opengsd/gsd-core` (2026-08-03 migration), and the
exact GitHub URL must be taken from the package's own repository field (`npm view @opengsd/gsd-core repository.url`), not guessed;
external URLs are NOT checked by doc-links, so a wrong one fails silently. The Features list should be built from
PROJECT.md's shipped-milestone summaries (16-code positions, stats filters, pitch view, viewer role, etc.), not the
v0.x feature memory, and must not repeat the stale "14 position codes" claim (seed-demo.sql comments still say 14).
**Prevention:** One source per fact; state Node as "20.19+ (Vite 7; CI uses 24)". The Testing section should copy the
real commands from CLAUDE.md (`mvn -B test` fast / `mvn -B verify` with Docker; `cd frontend && npm run lint && npm run test && npm run build`;
`bash scripts/__tests__/*.test.sh`) and say the ITs need Docker.
**Detection:** Reviewer reading README top to bottom against the repo.

### Pitfall 10: Frontend gate misread on this box (parallel flakiness) or skipped
**What goes wrong:** CLAUDE.md requires `cd frontend && npm run lint && npm run test` plus `npm run build` before
marking the phase complete, and CI's `test-frontend` gates both deploys. Locally the full `vitest run` is flaky under
default file parallelism on this macOS machine (absurd durations, `STACK_TRACE_ERROR` scattered across unrelated files),
which reads as a regression that is not one; conversely, a green feature-only run is not the gate. The last recorded
suite size was 44 files / 528 tests, so a drop in count after your change is a signal.
**Prevention:** Run `npx vitest run src/features/roster` first while iterating, then the full gate; if the full run
fails across unrelated files, re-run `npx vitest run --no-file-parallelism` for the true result. `npm run build`
(`tsc -b && vite build`) is the deterministic signal. Do not call the phase done on a red or unrun suite. The docs-only
phase still needs `doc-links`, `archive-policy` and `seed-demo` suites green (see Pitfalls 5-8), since all three run
in `test-scripts` and gate deploy.
**Detection:** Failures in files you did not touch; failures that vanish under `--no-file-parallelism`.

### Pitfall 11: Overbuilding guards for a three-file change
**What goes wrong:** Instinct to add a "no-real-PII-in-screenshots" checker, an "every roster link is aria-hidden"
lint rule, a README-facts guard, or a guard that the demo DB is dropped. Each trips only on a deliberate act by the
single repo owner or cannot be checked statically (image content).
**Prevention:** Per CLAUDE.md calibration rules 1, 3 and 5: the only durable artifacts are the two new component
tests from Pitfall 2 (an accident-class regression: someone removes `tabIndex={-1}`). Screenshot safety is a manual
checklist in the plan (Pitfall 5), recorded in the SUMMARY, not a script. If review finds more after one gap-closure
round, record NAMED RESIDUALS and close. Threat register: a short list of realistic failure modes (real data in a PNG,
forgotten demo DB) is sufficient; no STRIDE table.

## Minor Pitfalls

### Pitfall 12: PNG hygiene and repo weight
**What goes wrong:** Four recaptured PNGs are ~150-350 KB each today; retina full-window captures can triple that and
every recapture stays in git history forever.
**Prevention:** Capture at a fixed window width matching the old images, check file sizes against the existing set,
optionally compress losslessly; overwrite files in place (filenames unchanged).

### Pitfall 13: Avatar hit area is 36px on phone
**What goes wrong:** Below the 44px guideline (WCAG 2.5.8 AA minimum of 24px is met; 2.5.5 AAA is not).
**Prevention:** Do not enlarge it: the approved "Compact A" card sketch fixes 36px and the avatar sits beside the
name link, which goes to the same URL, so a mis-tap is harmless; the four action icons are on the far right. Record as a
named residual, not a change. Also do not add a `BrandTable` `onRowClick` to widen the target: it would compete with
the row action buttons (stopPropagation needed) and is a bigger change than the request.

### Pitfall 14: Planning bookkeeping at close
**What goes wrong:** Per CLAUDE.md, `/gsd-verify-work` prints "Phase N marked complete" without writing it; closing a
phase routes to `/gsd-discuss-phase`, not plan-phase; `REQUIREMENTS.md` Status cells must stay in the enum
(`Pending`/`Complete`); never list REQUIREMENTS/ROADMAP/STATE in `covered_files`; `gsd commit` needs
`--files-removed` for deletions. If the research dir is archived at close, the archive policy says `.planning/research/` is deleted.
**Prevention:** After verification `grep -n "Phase N" .planning/ROADMAP.md` for `[x]`; otherwise
`gsd_run query phase.complete N`.

## Phase-Specific Warnings

| Phase Topic | Likely Pitfall | Mitigation |
|-------------|---------------|------------|
| Roster avatar link (frontend) | Duplicate tab stop / SR double-announce (1); test order breakage (2); inactive parity (3) | `aria-hidden` + `tabIndex={-1}` link at the two call sites only; two new tests, red-checked; updated comment in `PlayerTable.test.tsx` |
| Roster avatar link (layout) | Baseline gap, squashed avatar, square focus ring (4); 36px target (13) | `inline-flex shrink-0 rounded-full`; real-browser check at 1280/390/360; no size change |
| README screenshots | Branding env + wrong backend leak real team/minors (5); demo DB left behind (6); renamed PNG reds `seed-demo.test.sh` (5) | One-shot env prefixes on fresh servers, `ps eww` both ports, read every PNG, keep filenames, `dropdb futbold_demo` and verify |
| README text | Dead path reds both deploys (7); wrong Node/GSD/Features facts (9) | `ls` every cited path; clean-checkout doc-links run; take GSD URL from npm metadata |
| CLAUDE.md drift | "Fixing" a count that is correct (8a); stale route repeated (8b); archive-policy/doc-links red (8c) | Count from `CREATE TABLE`; confirm route in `App.tsx`; edit only two lines; run both suites |
| Verification | Flaky parallel vitest misread (10); overbuilt guards (11) | `--no-file-parallelism`, `npm run build`; no new guard suites |

## Research flags

- No phase needs deeper research. The avatar link is a standard pattern; docs work is fact-checking against the repo.
- One open item for the planner: exact canonical GitHub URL for gsd-core (look it up at execution time).
- One to confirm empirically in the screenshot phase: whether an empty `VITE_TEAM_LOGO_URL=''` shell override suppresses the `.env.local` logo the same as unset (shell beats `.env.local`, but empty-string handling was not tested here).

## Sources

- `/Users/jaime/workspace/futbold/CLAUDE.md` (truncate/flex lessons, shell-env branding, demo DB, doc-links gate, archive policy, frontend gate) - HIGH
- `frontend/src/features/roster/columns.tsx`, `PlayerTable.tsx`, `PlayerAvatar.tsx`, `PlayerTable.test.tsx`, `components/ui/avatar.tsx`, `brand-table.tsx` - read directly, HIGH
- `scripts/seed-demo.sh`, `scripts/seed-demo.sql`, `scripts/__tests__/{doc-links,archive-policy,seed-demo,ci-wiring}.test.sh` - read directly, HIGH
- `.planning/milestones/v4.0-phases/73-readme-screenshot-refresh/` summaries (window-targeted capture, zero tokens) - HIGH
- Migrations `V1`-`V15` `CREATE TABLE` grep (12 tables); `psql -l` on this machine (futbold_demo present); `frontend/package.json` (vite ^7.3.1), workflows and Dockerfile (Node 24) - HIGH
- User memory notes: frontend vitest parallel flakiness, player view route format, roster route, dev servers are Claude-launched - HIGH
- Vite 7 Node requirement (20.19+/22.12+): from training knowledge, not re-fetched this session - MEDIUM
- WCAG 2.5.8 / 2.5.5 target-size thresholds: from training knowledge - MEDIUM
