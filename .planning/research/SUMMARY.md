# Project Research Summary

**Project:** Futbold v5.7 "Roster Photo Link & Docs Refresh"
**Domain:** Incremental change to an existing youth-soccer roster app (one frontend tweak + docs refresh)
**Researched:** 2026-09-30
**Confidence:** HIGH

## Executive Summary

This is a small, two-part milestone on a mature app: (1) make the roster avatar (photo/initials) a click target to `/players/{id}` in both the desktop table and the phone card stack, and (2) refresh README.md and CLAUDE.md to match what has shipped through v5.6, including recapturing stale screenshots on synthetic demo data. There are no new dependencies, no backend/schema change (V16 stays free), no new routes, and no version bumps.

The recommended approach is a tiny `PlayerAvatarLink` wrapper used only at the two roster call sites (`columns.tsx` photo cell, `PlayerTable.tsx` card row) — `PlayerAvatar.tsx` stays untouched because other screens reuse it. The avatar link is a pointer-only duplicate of the name link: `aria-hidden="true"` + `tabIndex={-1}`, `inline-flex shrink-0 rounded-full`, which keeps one tab stop per player and keeps the existing `getAllByRole('link')` order tests green. The docs half is repo-verified text fixes plus a semi-manual screenshot session using the existing `seed-demo.sh` + Phase 73 method.

The key risks are accident-class, not threats: leaking real data (team name/logo/minors' names) into screenshots via env/backend routes `seed-demo.sh` doesn't control; leaving `futbold_demo` on disk (it is on disk **right now** and must be dropped and verified at the end); and a dead path in README/CLAUDE.md reddening `doc-links.test.sh`, which gates both deploys. Per CLAUDE.md calibration, add no new guard suites.

## Key Findings

### Recommended Stack
No additions. `react-router-dom` 7.13.1 (already used for the name link) covers it. Facts to use verbatim in docs:
- **Node:** README "Node.js 18+" is wrong → "Node.js 20.19+ or 22.12+ (CI runs Node 24)" (Vite 7.3.1 engines).
- **GSD link:** replace `github.com/jameshounshell/get-shit-done` with `https://github.com/open-gsd/gsd-core` (package `@opengsd/gsd-core`, 1.15.0). Doc-links doesn't check external URLs — confirm via `npm view @opengsd/gsd-core repository.url` at execution time.
- **Migrations/tables:** 15 migrations (V1–V15), 12 application tables (unchanged).
- **Runbook links to add:** `docs/DB-MIGRATION.md`, `docs/CLOUDFLARE-R2-SETUP.md` (both exist).
- **Screenshot tooling:** existing only (`scripts/seed-demo.sh`, claude-in-chrome, macOS `screencapture -l` per Phase 73). No Playwright, lint tooling, `engines`, or `.nvmrc`.

### Expected Features
**Must have:**
- Avatar is a full-circle click target → `/players/{id}` in both renderers, hover cue; not whole-row/card clickable.
- Single tab stop per player; accessible name from the name link only.
- Inactive players: no avatar link (see Resolved Conflicts).
- New tests in `PlayerTable.test.tsx` (both renderers + inactive negative), red-checked.
- README: Node fix, GSD link, runbook links; Features list rewritten as 8–10 one-line bullets grouped Manager/Players (private player link with Stats/Card/Pitch toggle, Get Link + QR, R2 photos, match event timeline, penalty shootouts, active tournament, 16-code positions, viewer role, `/cards`); short Testing section (<30 lines, no test counts).
- Screenshots: retake `roster.png` (shows removed LWB/RWB), `global-stats.png` (pre-podium), `match-view.png` (pre-timeline); verify `player-card.png`, retake only if it differs. Keep all four filenames.
- CLAUDE.md: fix public-routes line and the migration-range wording.

**Should have:** two new screenshots (match events timeline crop, player-page Pitch view), capping README at 6 images.

**Defer / decline:** app-wide player-name linking, whole-row click, tooltips, phone-width screenshots, Get Link/QR screenshot (PII), architecture diagram re-exports, any doc-freshness guard.

### Architecture Approach
Frontend-only for part 1: `PlayerTable` has no row click handler (`onRowClick` unused) and action buttons are in separate cells, so no click conflicts. A single shared `<Link>` around avatar+name is not viable — they're separate `<td>`s on desktop, and on phone the name shares a truncation box with the jersey line (Phase 82 layout). Part 2 is gated only by `doc-links.test.sh` (existence of repo-relative paths in README/CLAUDE.md, clean-worktree run) and `seed-demo.test.sh` (asserts the four PNGs exist and are referenced).

**Major components:**
1. `PlayerAvatarLink` (new, `features/roster/`) — wraps `PlayerAvatar` in the decorative link for active players; renders bare avatar for inactive.
2. `columns.tsx` / `PlayerTable.tsx` (modified) — swap at the two call sites; drop the unused `PlayerAvatar` import.
3. `PlayerTable.test.tsx` (modified) — new avatar-link tests; update the stale "only `<a>`" comment.
4. README.md, CLAUDE.md, `docs/images/*.png` — text edits + in-place PNG overwrites.

### Critical Pitfalls
1. **Duplicate link a11y + test breakage** — use `aria-hidden` + `tabIndex={-1}`; RTL excludes hidden links so `namesInOrder()` stays green; update the stale comment.
2. **Layout regressions jsdom can't see** — `inline-flex shrink-0 rounded-full` on the link; verify in a real browser at 1280px and 390/360px (row height, avatar stays a circle with a long name). No class-name-presence tests (Phase 82/87 lesson).
3. **Screenshot PII leak** — fresh servers with one-shot prefixes only (`VITE_TEAM_NAME='Riverbend FC' VITE_TEAM_LOGO_URL='' VITE_CARD_TEMPLATE_URL=''`, backend `SPRING_DATASOURCE_URL` → `futbold_demo`); verify with `ps eww` on :5173/:8080; read every PNG before commit; never open Get Link.
4. **`futbold_demo` left behind** — it exists now. Final verified step: stop demo servers → `dropdb futbold_demo` → `psql -l | grep futbold_demo` prints nothing; confirm `env | grep -E '^(VITE_|SPRING_)'` empty.
5. **Doc-links gate red** — `ls` every cited path; run `doc-links.test.sh`, `archive-policy.test.sh`, `seed-demo.test.sh` in a throwaway worktree after committing edits. Edit only the two target CLAUDE.md lines; don't reword the Archive Policy section.

### Resolved Researcher Conflicts
1. **Inactive players → render NO avatar link.** STACK/FEATURES proposed `pointer-events-none` on the link; ARCHITECTURE/PITFALLS proposed no link. Resolved to no link: `pointer-events-none` blocks only pointer input, not keyboard/AT, and a dead-but-present anchor is pointless when the name link is already unreachable by mouse. Inactive rows render the bare `PlayerAvatar`. (Named residual: the existing inactive name link is still keyboard-focusable — out of scope.)
2. **CLAUDE.md table count → keep "12 application tables", add a migration note (PITFALLS wording).** STACK proposed changing to "V1–V15". Verified: 12 `CREATE TABLE` statements; V9 is the last to create one, so "12 tables across V1–V9" is literally accurate. Keep 12 and add "V10–V15 alter existing tables only; next migration is V16". Do **not** change 12→13 (`flyway_schema_history`) or →15 (file count). Leave "Do not add new tables without a new Flyway migration" intact.

## Implications for Roadmap

Two phases, sequential. Next phase number is **112**.

### Phase 112: Roster Avatar Link
**Rationale:** Self-contained code change; ships first so README screenshots come from the final UI.
**Delivers:** `PlayerAvatarLink`, two call-site swaps, new tests, manual browser check at desktop + phone widths.
**Addresses:** avatar click target, single tab stop, inactive parity, hover cue.
**Avoids:** duplicate tab stop, broken order tests, layout regressions, flaky-vitest misread.
**Gate:** `cd frontend && npm run lint && npm run test && npm run build`; re-run with `--no-file-parallelism` if the full run fails in unrelated files; red-check new tests. UAT needs a WHERE line (`/roster`, desktop + phone width). Deactivate/Delete use native `confirm()` — not drivable by browser automation.

### Phase 113: README + CLAUDE.md Docs Refresh
**Rationale:** Depends on 112 only for screenshot fidelity (the link is invisible in a still). Internal order: CLAUDE.md fixes → README text → demo env + screenshot capture (human approval checkpoint) → cleanup → clean-worktree gates.
**Delivers:** corrected CLAUDE.md (public routes: `/players/:id?token=` plus `/tournaments`, `/tournaments/:id`, `/login`; `/matches/:id` inside `ProtectedRoute`; migration-range note); updated README (Node, GSD link, runbook links, Features, Testing); recaptured PNGs + two new ones.
**Avoids:** screenshot PII leak, demo DB left behind, dead-path deploy block, "fixing" a correct table count.
**Final steps (explicit, verified):** drop `futbold_demo` + `psql -l` check; confirm `frontend/.env.local` unchanged and no exported `VITE_*`/`SPRING_*`; run `doc-links.test.sh`, `archive-policy.test.sh`, `seed-demo.test.sh` in a clean worktree.

### Phase Ordering Rationale
- Code before docs so images reflect the shipped UI; text-only edits could run early, but a single developer should stay sequential.
- Screenshots are the only semi-manual, environment-heavy step — last in 113, just before cleanup.
- No guard suites, no backend, no CI changes (CLAUDE.md calibration rules 1, 3, 5).

### Research Flags
- **Phase 112:** standard pattern — skip research-phase.
- **Phase 113:** no domain research; each CLAUDE.md/README claim needs a live grep against `App.tsx`, migrations, and `ls docs/` before editing. Smoke-run `seed-demo.sh` early in case a recent migration broke the seed.
- Both phases need `/gsd-discuss-phase` before planning (no CONTEXT.md yet).

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Read from `node_modules`, workflows, migrations, `npm view` |
| Features | HIGH | Repo-derived; a11y redundant-link pattern MEDIUM-HIGH (training knowledge) |
| Architecture | HIGH | Read actual components, tests, doc-links gate, Phase 73 records |
| Pitfalls | HIGH | Checked against live repo; WCAG target-size thresholds MEDIUM; Vite Node floor confirmed by installed `engines` |

**Overall confidence:** HIGH

### Gaps to Address
- **Empty-string env override:** untested whether `VITE_TEAM_LOGO_URL=''` suppresses the `.env.local` logo the same as unset — confirm visually before capture.
- **Seed vs. latest migrations:** `seed-demo.sql` comments still say 14 position codes and it hasn't been run against V14/V15 — smoke-run first; a NOT NULL column would force a small seed fix.
- **Capture mechanics drift:** Phase 73 parameters (window-targeted `screencapture -l`, dpr 2, crop origins) are from July and need macOS Screen Recording permission — plan a human approval checkpoint and PII sweep.
- **Existing dev servers:** check :8080/:5173 before starting; restart in place rather than building a parallel stack; never screenshot a real-DB backend.
- **player-card.png:** verify visually; retake only if it differs.
- **Phone avatar hit area (36px):** named residual, do not enlarge.

## Sources

### Primary (HIGH confidence)
- `frontend/src/features/roster/{columns.tsx,PlayerTable.tsx,PlayerAvatar.tsx,PlayerTable.test.tsx}`, `frontend/src/App.tsx`, `components/ui/brand-table.tsx`
- `backend/src/main/resources/db/migration/` (V1–V15, 12 `CREATE TABLE`)
- `scripts/seed-demo.sh`, `seed-demo.sql`, `scripts/__tests__/{doc-links,archive-policy,seed-demo}.test.sh`
- `.planning/milestones/v4.0-phases/73-readme-screenshot-refresh/` (capture record)
- `frontend/node_modules/vite/package.json`, CI workflows (Node 24), `npm view @opengsd/gsd-core`
- `CLAUDE.md`, `README.md`, `.planning/PROJECT.md`

### Secondary (MEDIUM confidence)
- Redundant-link a11y pattern (`aria-hidden` + `tabindex=-1`), WCAG 2.5.8/2.5.5 thresholds, https://vite.dev/guide/ Node requirement

---
*Research completed: 2026-09-30*
*Ready for roadmap: yes*
