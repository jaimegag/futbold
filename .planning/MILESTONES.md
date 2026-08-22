# Milestones

## v4.2 Debt Paydown, Ops Hardening & UX Fixes (Shipped: 2026-08-22)

**Phases completed:** 6 phases, 18 plans, 49 tasks

**Timeline:** 2026-08-05 → 2026-08-22 (17 days, 166 commits, 145 files changed, +22,461 / −583)

**Closeout:** override_closeout. Audit `passed` — 14/14 requirements satisfied, cross-phase
integration 14/14 wired, 4/4 E2E flows complete, zero blockers.

**Known verification overrides:** 10 newly acknowledged, 0 carried forward from a prior close
(see STATE.md "Deferred Items — Acknowledged at Milestone Close"). All 10 are backlog rather than
milestone gaps: 9 pending todos plus one dormant seed (SEED-001, GCP identity history scrub).

**Nyquist coverage:** 1 compliant (78, reconciled at close), 1 partial (80, a deliberately
accepted manual-only residual), 4 without a VALIDATION.md (79, 81, 82 have real automated
coverage but no traceability doc; 83's was correctly skipped — research disabled).

**Pre-close artifact sweep:** 13 inherited open artifacts from milestones v0.1–v2.7 were
*resolved* rather than deferred — 7 UAT and 6 verification records, including live browser
verification of four items (CSV import, stats Min/Game columns, cup round dropdown, position
breakdown bars). They surfaced for the first time because gsd-core 1.11.0 widened `audit-open` to
scan archived phases.

**Key accomplishments:**

- A plain-global `CONFIRM_TARGET_DB_OK` sentinel set only on `confirm_target_db`'s success path, checked at the danger site in both importers before TRUNCATE, replacing regex-only anti-re-inlining enforcement with a runtime property no subshell-wrap shape can defeat — verified end-to-end (79→90 assertions) with teeth proofs against both synthetic and real-file regressions.
- One shared `_parse_db_url` bash-parameter-expansion decomposition (zero `sed` invocations) replaces two independent regexes in `sanitize_db_url`/`derive_target_db`, fixing all four degenerate-URL shapes — trailing-slash and no-path userinfo leaks, a `?query`-slash derived-name hijack, and an unencoded-`/` password — landed test-first so the suite's red-to-green transition proves the parser is what changed the four sanctioned outcomes.
- `docs/DB-MIGRATION.md`'s guard-behavior, calling-convention, and test-coverage sections rewritten to describe the v4.2 runtime sentinel and shared URL decomposition as current behavior — replacing four stale `KNOWN LIMITATION`/`KNOWN BEHAVIOR` entries and the static-regex-as-state-of-the-art framing — with the AR-01 enforcement-route decision and its residual recorded plainly, and the D-14 gate proving `db-migration.integration.test.sh` stayed byte-identical and green at 70/0 throughout the phase.
- Closed AR-78-05 by adding a two-way message discriminator inside `_parse_db_url`'s existing userinfo-slash branch, so an unencoded `@` in a database name now aborts with an accurate `%40` message instead of a misleading raw-slash-in-password message, without touching the pinned userinfo/host boundary rule or any of the 107 pre-existing guard assertions.
- Parameterized `SQL_INSTANCE_CONN` in both Cloud SQL helper scripts (with the importer's preflight deliberately ordered after four pinned guard assertions) and rewrote `bootstrap-gcp.sh`'s Variables block into a required-identity/defaulted-shape split, renaming its two service-account variables to remove a cross-script naming collision.
- Both runbooks now fully describe the configuration contract every script and workflow resolves from (zero real GCP identity anywhere), a pattern-based regression gate pins the contract against re-hardcoding, and a real `workflow_dispatch` deploy — with three genuine runbook defects the operator found and fixed along the way — proves the Cloud Run path still ships. OPS-15 and OPS-16 are closed.
- csv-cleanup.test.sh and db-import-local.test.sh now source `_helpers.sh` (zero local duplication), all 8 on-disk suites are documented in a new teeth-proven `scripts/__tests__/README.md`, and REQUIREMENTS.md/ROADMAP.md no longer quote the stale "three orphaned suites out of five" text.
- Extracted `scripts/ci-verify-backend-origin.sh` closes the silent-success case where a stale `VITE_API_URL` deployed green and broke only in the browser — proven locally against a stubbed `gcloud` (29 assertions) and live on Cloud Run CI/CD run 31678208007, which also surfaced and fixed a real IAM permission gap (`roles/run.viewer`) the stub couldn't have caught.
- `LeagueStandingsTable` now honours `useCanWrite()`: a viewer sees zero write controls (per-row Edit/Del, mid-edit Save/Cancel, `+ Add team`), a manager is unchanged — closing the last ungated write surface in the app.
- All four match-detail entry paths now carry their origin through `location.state`, so back navigation returns to the tournament (or import page) you came from instead of always dead-ending at `/matches`; the `/matches` mobile card's tournament-name line is bounded to one clipped line, and the `/tournaments` card is proven already bounded by an executed test.
- All three gsd-core defects triaged against `open-gsd/gsd-core` with evidence-backed routes; only defect 1 (audit-open's `_remainder_count` count cap) is authorized for a local patch — defects 2 and 3 have no capturable before-state on the installed 1.10.0 build.
- Patched the installed `~/.claude/gsd-core/bin/lib/audit.cjs` so `query audit-open --json` reports the true todos count past the 5-item display cap, proved on an 8-case fixture sweep plus live before/after evidence against this repo, with the out-of-repo edit committed as a reviewable diff and its real durability mechanism (not the one the plan assumed) verified by direct source inspection.
- Operator selected `file-none` at the blocking checkpoint (2026-08-20): both remaining upstream defects were deferred rather than filed, recorded verbatim in `83-TRIAGE.md` with draft issue bodies preserved, and CLAUDE.md gained a durability note explaining how the Phase 83-02 `audit.cjs` patch survives (or is recovered from) a future `/gsd-update`.

---

## v4.1 Design Consistency, Match Events UX & Guard Extraction (Shipped: 2026-08-03)

**Phases completed:** 3 phases (75–77), 13 plans, 38 tasks

**Delivered:** The v4.0 roster table treatment became the app-wide table language behind two shared components; match events became read-first for every viewer instead of an always-on edit grid; and the destructive DB-import guard was de-duplicated into one file with a characterization test written first.

**Stats:** git range `v4.0`..`v4.1` (120 commits) · 2026-07-26 → 2026-08-03 · 189 files changed (+18,147 / −780); code only, excluding `.planning/`: 36 files (+3,682 / −710) · frontend 32 files / 271 tests · script suites 77/0 and 67/0.

**Quality gates:** all 3 phases goal-verified (`passed`), UAT'd (8/8, 12/12, 6/6), threat-secured (`threats_open: 0`). Milestone audit **passed** — 14/14 requirements (3-source cross-reference), 6/6 integration seams WIRED, 5/5 E2E flows, 0 orphans.

**Known deferred items at close:** 5 (see STATE.md → Deferred Items). None blocking; the `migrate-to-opengsd-gsd-core` todo explicitly targets this milestone seam.

**Known gaps at close:** Nyquist 1 of 3 — Phases 76 and 77 have no `*-VALIDATION.md`. Phase 76 also shipped without a `VERIFICATION.md`; the milestone audit caught it and the verifier then returned 5/5 with no defect found.

**Key accomplishments:**

- Human-approved design contract for the table design rollout: matches rows get a retuned low-opacity W/L/D tint, standings' our-team row keeps its tint but also goes bold, and the tournament mobile card follows the roster's Compact-A pattern.
- Extracted BrandTable and PageShell from the shipped roster, refactored /roster onto both with byte-identical output, and applied the shell (background + maroon title, no table changes) to /stats, /cards and /import.
- Restyled /matches onto BrandTable/PageShell with the approved Retuned Pass A W/L/D row tints, added a mobile card-stack with icon-button Delete, and established the hideTournamentColumn/hideActions contract 75-05 consumes for tournament detail.
- Restyled /tournaments onto BrandTable/PageShell with icon-button Edit/Delete actions and a mobile card-stack in the approved D-15 Candidate A shape (name + actions on top, format badge/season/date underneath).
- Deleted the last duplicate matches table in the app by mounting `<MatchTable>` on tournament detail, restyled `LeagueStandingsTable` in place with the maroon header and the approved Tinted+Bold our-team row, and put the whole page on `PageShell` — closing TBL-04, the phase's last requirement.
- Human-approved throwaway HTML mockup of the match-events timeline (D-04 shell, single-column offset opponent/own-goal entries, one-line substitution pairs, muted assist sub-lines, null-minute divider) with a custom football SVG glyph replacing the rejected lucide `Goal`/`CircleDot` candidates, and a recorded design contract binding 76-02 through 76-04.
- Built `MatchEventTimeline` — a single-column, earliest-first chronological rendering of a match's events (minute rail, per-type glyph, player line, assist sub-line, offset playerless own/opponent goals, null-minute divider) exactly per the human-approved sketch contract, standalone and mounted nowhere yet.
- Wired `MatchEventTimeline` into `MatchDetailPage` behind a canWrite-gated "Edit events" toggle, deleted `MatchEventTable`'s read-only branch, and made the edit grid manager-only with a dirty-discard confirm guard protecting unsaved local edits.
- MatchEventTable's edit grid now renders a below-md stacked card per event (full-width Type/Player/Minute/conditional/Remove controls sharing one definition with the desktop table) plus a sticky bottom Add/Save action bar, closing MATCH-10 and Phase 76's last requirement.
- 51-assertion DB-free golden matrix freezing today's inline sanitize/derive/typed-name guard behavior in both importers, plus db-import-cloudsql.sh's four pre-proxy rejection branches — written before `scripts/lib/confirm-target.sh` exists, per the phase's D-08 wave boundary.
- Extracted the duplicated type-to-confirm guard into `scripts/lib/confirm-target.sh` (three functions: two pure derivations + one interactive prompt/compare/abort), pointed both importers at it via BASH_SOURCE-relative sourcing, and proved the extraction behavior-identical — Railway byte-for-byte via the unmodified 67-assertion integration suite, Cloud SQL with exactly one sanctioned display-line fix (D-02).
- Re-pointed the 51-assertion DB-free golden matrix at the real `scripts/lib/confirm-target.sh` with every expected value byte-identical (D-08 closed), added a 20-assertion `[D-09]` structural anti-re-inlining block proven to have teeth by a temporary re-inline, and wired the resulting 77-assertion suite into the `test-scripts` job of both CI workflows ahead of the unmodified 67-assertion integration test.
- Ran the real `db-import-cloudsql.sh` three times against a live Cloud SQL throwaway database, found and fixed a defect where the post-import completion line named production instead of the actual target, and rewrote `docs/DB-MIGRATION.md` to record that transcript alongside an honest directly-exercised / covered-indirectly / manually-verified-only breakdown.

---

## v4.0 Product Redesign — Roster, Positions & Match View (Shipped: 2026-07-26)

**Phases completed:** 5 phases, 18 plans, 40 tasks

**Key accomplishments:**

- Extended the backend Position enum to 14 codes (added LWB/RWB/LCB/RCB), added a JUnit5 drift guard proving the vocabulary can't silently change, and wired `tournaments.squad_size` end-to-end (V13 migration → entity → DTO → service) with server-side `{7,9,11}` validation.
- Centralized the frontend position vocabulary on `types/player.ts`'s `POSITIONS` array (now 14 codes including LWB/RWB/LCB/RCB), deleted the duplicated `PlayerForm` literal in favor of an import, mapped the new codes into `PositionBadge`'s blue `def` group, and added a vitest drift guard sharing its canonical 14-code list byte-for-byte with 70-01's backend `PositionTest`.
- Squad Size Select (7/9/11) added to the tournament create/edit form, threading `squadSize` through the frontend TS types and submit payload to match the backend contract from plan 70-01.
- Roster gains a derived "Actual Role" column (top-3 positions at >=10% of raw minutes, neutral gray chips) computed client-side from the existing all-time position-breakdown endpoint — no new backend route.
- Player-view stats response now exposes `player.positions` (sourced from `Player.getPositions()`), and the detail page's Stats tab renders a "Preferred Positions" heading + colored `PositionBadge` row directly above the existing Position Breakdown — additive to the shared `StatsTab` wrapper, with the trading card and PositionBars/PositionBreakdownTable left untouched (D-10).
- Human-approved throwaway HTML sketch of the redesigned roster — icon-button row actions and card-stack mobile (Compact A) chosen, with the header-maroon/neutral-rows visual direction recorded as the binding design contract for the React implementation plans.
- Maroon-inverted table header (#8b1c1c bg, light text) + maroon title underline + roomier neutral data rows + md: breakpoint mobile-card scaffolding, with sorting/dimming/empty-state behavior fully preserved.
- Bigger platinum-ringed avatars seeded by player.id, icon-button row actions with a separated destructive Delete, restyled two-column position badges, and the completed mobile Compact A card-stack layout — closing out the full approved roster redesign (ROST-07/08/09).
- Human-approved throwaway HTML sketch of the redesigned MatchScoreboard — maroon-stripe accent (platinum dropped on the light card) and a score-anchored layout (badge floats below, pens above) recorded as the binding design contract for the React build.
- New presentational `MatchScoreboard` component (centered score, side-by-side names, home/away orientation flip, single maroon top-stripe accent, in-scoreboard W/L/D badge) replaces the old in-body Result section, plus a low-prominence read-only status pill and a Scheduled/Completed-only manager status Select with graceful legacy-CANCELLED handling.
- Committed `scripts/seed-demo.sql` + guarded `scripts/seed-demo.sh` loading a fully fabricated 13-player "Riverbend FC" dataset (2 tournaments, 5 completed matches incl. one penalty shootout) into a local `futbold_demo` Postgres database, verified against every post-V13 schema invariant with zero name overlap against the real local `futbold` database.
- Extracted a sourced psql-aware assert-helper library and authored a purpose-built FK-linked SQL fixture, both validated against a real Flyway-migrated `postgres:16` schema via the `flyway/flyway` Docker image.
- Documented the D-02 honest test-coverage gap in docs/DB-MIGRATION.md's new "Test Coverage" section, and added the DB-migration integration test's run command, prerequisites, and CI gate to CLAUDE.md's Testing & Verification section.
- Built and proved a working ephemeral-`postgres:16` test harness — fixed-port container lifecycle, two independently Flyway-migrated databases, an ephemeral-marker safety guard, and 13 passing self-check assertions, torn down cleanly every run — ready for plan 74-04 to bolt the real export/import scenario onto.
- Completed the Phase 74 deliverable — drove the real, unmodified db-export-railway.sh, db-import-railway.sh, and db-import-local.sh end-to-end against the plan-74-03 ephemeral-Postgres harness, proving all four D-03 assertion classes (data fidelity, idempotency, guard-abort-before-TRUNCATE via surviving row data, and cross-database portability) with every confirmation prompt driven non-interactively from stdin: 53 passed, 0 failed.
- Wired the Phase 74 integration test into CI as a dedicated `test-scripts` job in both `ci-railway.yml` and `ci-cloudrun.yml` — the latter's first-ever test gate on the primary Cloud Run deploy path — then closed the phase with two consecutive green 53/0 runs, confirmed D-09 skip-vs-hard-fail semantics, produced empty-log proof that none of the five scripts under test were touched all phase (D-13/SC-1), and closed the originating todo.

---

## v3.6 Cloud-Primary Transition & Architecture Docs (Shipped: 2026-07-16)

**Phases completed:** 4 phases (66–69), 4 plans, 12 tasks
**Timeline:** 2026-07-12 → 2026-07-16
**Git range:** feat(66-01) → v3.6 (49 files changed, +6,201 / −733)

**Delivered:** Repositioned the project so Google Cloud Run reads as the primary deploy target and Railway as a maintained, manual-only secondary; added a reverse Cloud SQL → Railway data-copy path with a type-to-confirm prod-import guard; replaced the single stale architecture diagram with an accurate three-diagram set (logical + GCP + Railway); and formally closed the last two carried-forward Phase 58 null-date UAT items as test-covered. Docs / ops / CI only — zero backend or frontend application code changed.

**Quality gates:** all 4 phases goal-backward verified (`status: passed`); Phases 66 & 67 additionally UAT'd (3/3 each) and threat-secured (`threats_open: 0`). Milestone audit **passed** — 8/8 requirements satisfied (3-source cross-reference), 4/4 cross-artifact integration links WIRED, 0 orphans. Nyquist N/A (no application code). See `milestones/v3.6-MILESTONE-AUDIT.md`.

**Known deferred item at close:** 1 — an idea to integration-test the DB-migration scripts against an ephemeral Postgres (all v3.6 script verification was static-only by design, since live runs perform a destructive `TRUNCATE` against prod). Tracked in `.planning/todos/2026-07-16-integration-test-db-migration-scripts-ephemeral-postgres.md`; recorded in STATE.md Deferred Items.

**Key accomplishments:**

- Renamed and manual-ized the Railway GitHub Actions workflow (ci.yml → ci-railway.yml, workflow_dispatch only) and repositioned the README so Google Cloud Run reads as the primary deploy target with Railway as a maintained secondary, destaling every doc reference to the old filename and the old auto-deploy-on-push behavior.
- Added the reverse Cloud SQL → Railway data-copy direction (git-mv'd exporter rename, new proxy-based Cloud SQL exporter, new direct-psql Railway importer) and hardened both prod-target imports with a type-to-confirm guard requiring the operator to type the live target DB name before a destructive TRUNCATE.
- Replaced the single stale `futbold-arch` diagram with an accurate three-diagram set — a platform-agnostic logical view plus Google Cloud and Railway deployment views — authored as editable Excalidraw sources, rendered to PNG, and embedded in the correct README sections.
- Formally closed the two carried-forward Phase 58 null-date UAT items (Test 3 — `/matches` null-date rows sort last; Test 5 — detail pages tolerate a missing date) as test-covered — documentation/verification only, backed by a fresh green frontend suite run, with the closure recorded across all three tracking surfaces and no product-code change.

---

## v3.5 Cloud Cost Finalize & Tournament Polish (Shipped: 2026-07-12)

**Phases completed:** 3 phases (63–65), 3 plans
**Timeline:** 2026-07-07 → 2026-07-12

**Delivered:** Closed the two parked cloud/docs items (runbook indirection + always-warm cost measurement) and reordered league tournament pages to lead with standings. The cost measurement turned into a live ops decision: the measured always-warm premium was negligible, so the backend was switched to always-warm.

**Key accomplishments:**

- **League standings-first** (Phase 63 — UX-08): pure section reorder in `TournamentDetailPage.tsx` so LEAGUE tournaments render the League Standings table above Matches (CUP order unchanged), plus an empty-state copy cleanup and a new RTL regression test locking section order for both formats.
- **Runbook indirection collapse** (Phase 64 — DOC-09): collapsed the `README → backend/README → docs/CLOUD-RUN-SETUP.md` two-hop Cloud Run runbook chase to a single hop from the root README — one reworded pointer line, mirroring the Railway section's structure.
- **Always-warm cost measured + applied** (Phase 65 — RUN-04): ran a deploy-free `min-instances=1` window on both services (2026-07-07 → 07-11), measured ~$0/mo (free-tier-absorbed; ~$2–3/mo steady-state floor), explained why prior attempts were botched (every CI deploy silently reset `min-instances` to 0), and reconciled the cost doc. **Scope deviation:** because the cost was negligible, the user chose to keep the **backend** warm (`min-instances=1`, Scenario D) rather than revert — reversing the Phase 45 scale-to-zero decision for the backend only and pinning `--min-instances=1` in both deploy files. Frontend stays scale-to-zero.

**Scope deviation (accepted):** Phase 65 shipped two items v3.5 had listed Out of Scope (changing the production `min-instances` default; adding `--min-instances` to the deploy pipeline). Consciously approved at the billing-read checkpoint; documented in `65-01-SUMMARY.md`, `65-SECURITY.md` (T-65-03), and reconciled in the archived REQUIREMENTS.

**Quality gates:** Phases 63 & 64 verified goal-backward (VERIFICATION.md passed). Phase 65 UAT'd (3/3 pass), threat-secured (threats_open: 0), and live-confirmed via `gcloud run services describe`. Milestone audit **tech_debt** (ship-ready) — 3/3 requirements satisfied, no cross-phase/flow gaps; headline finding was the accepted scope deviation.

**Audit:** milestones/v3.5-MILESTONE-AUDIT.md — tech_debt (no blockers).

---

## v3.4 Tech Debt & Sharing Explorations (Shipped: 2026-07-05)

**Phases completed:** 4 phases (59–62), 14 plans, 20 tasks

**Delivered:** Closed the remaining CSV raw-500 paths, eliminated a whole class of query-cache drift by centralizing every TanStack Query key, and shipped two client-side sharing features on the player surfaces — a downloadable trading-card image and a scannable QR of the player share link.

**Key accomplishments:**

- **CSV import hardening** (Phase 59 — IMPT-11, IMPT-12): every malformed/hand-edited CSV path that previously threw a raw 500 (missing/garbled `Score:`, a `Sub:` line without ` IN `, and every numeric-cell `parseInt`) now returns a descriptive HTTP 400 via a guard-then-parse + `parseIntOrThrow` pattern mirroring the v3.3 date-parse hardening; 6 new `CsvParserTest` cases.
- **Centralized query keys** (Phase 60 — DX-01): a hierarchical `queryKeys` factory is the single source of truth for all 22 cache-key access paths (players/matches/tournaments/stats/imports), with 28 parity tests proving byte-identical fidelity to the old raw arrays, and an ESLint `no-restricted-syntax` guardrail that permanently bans raw array-literal query keys outside the factory — closing the drift class that once broke CI.
- **Card image export** (Phase 61 — SHARE-01): a `cardRef`-scoped `html-to-image` capture (locked `pixelRatio: 3` + `cacheBust: true`) with a shared `slugify` helper and an adaptive Share/Save control on `PlayerTradingCard`; verified on real prod Cloudinary/R2 assets with zero canvas taint (mobile Web Share confirmed post-deploy). A scoped R2 CORS policy on the prod `futbold-photos` bucket was verified live.
- **Shareable QR code** (Phase 62 — SHARE-02): the Get Link dialog renders a fully client-side QR (`qrcode.react`, 180px, ECC-M, 4-module quiet zone) of the exact `/players/:id?token=` URL with a Download-QR PNG, generated in-browser with zero network egress of the token; passed conversational UAT (incl. a physical device scan), a security review (threats_open: 0), and a UI audit (21/24, findings applied).

**Quality gates:** all 4 phases verified goal-backward; Phase 62 additionally UAT'd (4/4), threat-secured (0 open), and UI-audited. Milestone audit **passed** — 5/5 requirements satisfied, 5/5 cross-phase integration seams wired, 3/3 E2E flows intact. Frontend `lint + 144 tests + build` and backend `mvn -B test` green.

**Post-completion fix:** the card-export PNG showed black/grey corners outside the rounded silver border (opaque export background + captured drop shadow); resolved by exporting with a transparent background and a shadow-stripped clone (commits `20e9459`, `86fd3c2`), with regression tests.

**Audit:** milestones/v3.4-MILESTONE-AUDIT.md — passed.

---

## v3.3 Player View Fixes & Polish (Shipped: 2026-07-01)

**Phases completed:** 3 phases (56–58), 7 plans

**Delivered:** The token-viewer player experience — token-scoped card filters without a login bounce, a Card-first labeled view toggle with penalty notation in match history, and keyboard-accessible / null-date-safe sortable tables app-wide.

**Key accomplishments:**

- **Token card-view auth fix**: token (non-authenticated) viewers can open the trading card and use its season/tournament filters without being bounced to `/login` — new token-scoped `/api/player/{token}/seasons` + `/tournaments` endpoints route through the existing `PlayerViewInterceptor` and reuse the manager service logic (no duplicated business logic); the frontend 401-redirect exemption was generalized to `/api/player/{token}/*`. Invalid tokens now show a distinct message via a three-way EXPIRED / INVALID_TOKEN / fallback error branch. (Phase 56 — AUTH-06, AUTH-07)
- **Player view UX & penalty notation**: the player detail page defaults to the Card view with an explicit labeled Stats/Card toggle and Match History moved to its own separate collapsible control; `MatchHistoryTab` renders penalty scores via the shared `formatMatchScore` helper (`2 (4) : 2 (3)`), consistent with the matches table and tournament detail. (Phase 57 — UX-07, CUP-07)
- **Table a11y & null-date sort**: a shared `SortableHeader` (button-in-`th` + `aria-sort`) makes sortable headers Tab-focusable and Enter/Space-operable across the Match, Tournament, Player, and Aggregate-stats tables; null/missing-date rows sort deterministically last on /matches and /tournaments regardless of direction. (Phase 58 — A11Y-01, SORT-01)

**Quality gates:** all 3 phases verified (goal-backward) and UAT'd; milestone audit passed (6/6 requirements) after closing the A11Y-01 stats-table gap (commit e05ebd8). Frontend lint+test+build (93 tests) and backend `mvn -B test` green throughout.

**Known deferred items at close:** 2 (see STATE.md Deferred Items) — two Phase 58 UAT tests are `blocked` only because a dateless match can't be created through the manual UI; both are covered by automated tests and the associated CSV-import crash was resolved in commit e106692.

---

## v3.1 Deployment Doc Fixes (Shipped: 2026-06-25)

**Phases completed:** 2 phases (53–54), 2 plans

**Delivered:** Corrected and completed the deployment documentation — made the opt-in read-only viewer account discoverable and enable-able across every deployment surface (and wired into the Cloud Run pipeline), and fixed the Cloud Run cost doc's scenario ordering and GCP Console accuracy.

**Key accomplishments:**

- Documented opt-in `VIEWER_USERNAME`/`VIEWER_PASSWORD` across 7 surfaces (4 docs/local + 3 Cloud Run) and wired both secrets into the Cloud Run deploy pipeline (`scripts/deploy-cloudrun.sh` + `ci-cloudrun.yml` `--set-secrets`) with a required "create the secret first" prerequisite. (Phase 53 — VDOC-01–04, PIPE-01)
- Corrected `docs/CLOUD-RUN-COST.md` so scenarios read A→B→C→D, the GCP Console steps reference the real "Startup CPU boost" checkbox (not the nonexistent "CPU allocation and pricing" group), and the §8 flag block shows Scenario D flags (`--min-instances=1` + `--cpu-boost` retained, no `--no-cpu-throttling`). (Phase 54 — COST-01, COST-02)

**Audit:** v3.1-MILESTONE-AUDIT.md — passed (7/7 requirements satisfied, cross-phase integration clean).

---

## v3.0 Viewer Access & Cup Penalties (Shipped: 2026-06-23)

**Phases completed:** 3 phases, 11 plans, 14 tasks

**Key accomplishments:**

- Read-only **viewer role**: optional env-configured viewer account with a Spring Security role, write endpoints (POST/PUT/PATCH/DELETE) + `/api/import` restricted to MANAGER (HTTP 403 for viewers), `useCanWrite` gate threading through the frontend to hide every add/edit/delete/deactivate/reactivate/import control, and a "Read-only" nav badge — Phase 50 (VIEW-01–05)
- **Cup penalty shootouts**: V12 penalty columns on matches + external_matches, penalty-aware result derivation (no more "Draw" on a decided knockout), live-on-tie penalty entry with Zod both-or-neither/must-differ validation, and "2 (4) – 2 (3)" notation across match detail, match table, player history, and the cup bracket with winner highlighting — Phase 51 (CUP-01–04)
- **Full-roster cards & direct player route**: `/cards` renders every active player including zero-data players (distinct dimmed "No stats for this selection" empty-state cue, distinguished from a real 0), deactivated players excluded from the grid, a manager-only "Deactivated" badge on the detail/card, and direct `/players/:id` access for deactivated players via both manager session and external token link — locked by a backend regression IT — Phase 52 (CARD-01–05)

**Quality gates:** all 3 phases verified (goal-backward), UAT-passed, and security-audited (`threats_open: 0`). Frontend lint+test+build and backend `mvn -B test` green throughout.

---

## v2.9 Ops Docs & Local DB Migration (Shipped: 2026-06-19)

**Phases completed:** 3 phases, 3 plans

**Key accomplishments:**

- docs/CLOUD-RUN-COST.md extended with Scenario D (min-instances=1 + --cpu-throttling warm-but-throttled billing estimate) and a practical runbook appendix for running a live GCP cost experiment — Phase 47 (RUN-04, RUN-05)
- Local Postgres import path for Railway exports: new `scripts/db-import-local.sh` (no Cloud SQL proxy/ADC, `LOCAL_DATABASE_URL` with localhost default, TRUNCATE-and-reload safety preserved), `db-import.sh` renamed to `db-import-cloudsql.sh`, and `docs/DB-MIGRATION.md` rewritten to cover both Cloud SQL and local targets — Phase 48 (OPS-07, OPS-08)
- Default date-descending sort on the /matches and /tournaments tables plus clickable sort headers (mirroring AggregateStatsTable), with per-table unit tests — Phase 49 (UX-05, UX-06)

**Known deferred (non-blocking, see v2.9 audit):** RUN-04 measured-cost placeholder awaits a live always-warm experiment; sort-header keyboard/aria a11y (WR-01); null-date sort ordering (WR-03).

---

## v2.8 Filters & Cloud Ops Cleanup (Shipped: 2026-06-17)

**Phases completed:** 3 phases, 6 plans, 13 tasks

**Key accomplishments:**

- Multi-select filtering across all four stats/card surfaces (Stats By Tournament, Stats By Season, Cards filter bar, Player detail card) — combined totals via backend JPQL IN-clause aggregation with per-player weighted %Min (no double-counting) and a "N selected" count indicator — Phase 44 (FILT-01–06)
- Reusable `MultiSelectDropdown` (Radix Popover + shadcn Checkbox) with array-param API clients and seed-once defaults so Clear empties selection, disables the backend query, and shows the empty-state prompt — Phase 44
- Documented Cloud Run cost re-estimate (`docs/CLOUD-RUN-COST.md`): scale-to-zero ~$0/mo vs always-warm ~$44.71/mo; decision recorded to KEEP `min-instances=0` (premium ~4.5× the ~$10/mo bar), deploy files unchanged — Phase 45 (RUN-01–03)
- Standalone GCP setup runbook (`docs/CLOUD-RUN-SETUP.md`): auth/config order, parameterized `PROJECT_ID`, GitHub Actions vars/secrets, `configure-docker`, corrected `gcloud sql` DB creation, and Cloud SQL + manager password-rotation runbooks; `backend/README.md` reduced to a pointer — Phase 46 (DOCS-01–05, OPS-06)
- Human UAT passed for both Cloud-Ops phases (45: 5/5; 46: 6/6 with 2 doc gaps found-and-fixed — project-id placeholder + GitHub Actions vars/secrets step)

**Milestone audit:** passed — 15/15 requirements satisfied, integration clean (see `milestones/v2.8-MILESTONE-AUDIT.md`).

---

## v2.6 Documentation & Card Redesign (Shipped: 2026-06-08)

**Phases completed:** 3 phases, 6 plans
**Files changed:** 61 | +8,366 / -344 lines | 65 commits | Jun 1 → Jun 8

**Key accomplishments:**

1. **Developer onboarding docs** (Phase 39) — `frontend/.env.example` created as single onboarding template; root README gained Configuration section and Deploy to GCP Cloud Run section; `frontend/README.md` replaced with Railway + GCR env var tables; `backend/README.md` created with 12-var unified table and GCP Cloud Run runbook (bootstrap script, 5 manual steps, CI/CD split)
2. **Card design direction locked** (Phase 40) — throwaway HTML mockup (`mockup/card-design-phase40.html`) validated dark maroon `#450a0a` + platinum silver `#b8b8c8` palette with frosted-glass stats panel; human-approved 2026-06-07 before any React code touched
3. **PlayerTradingCard redesigned** (Phase 41) — full rewrite to 3-layer absolute stack; `VITE_CARD_TEMPLATE_URL` env var wires full-bleed background image with maroon radial fallback; SVG wave replaced by frosted panel (`backdrop-filter: blur(10px)`); text-shadow on name and jersey number; yellow-gold entirely removed; UAT 6/6 passed
4. **VITE_CARD_TEMPLATE_URL wired end-to-end** (Phase 41) — documented in root README, `frontend/README.md`, `RAILWAY-SETUP.md`, `ci-cloudrun.yml`, `Dockerfile`, `docker-compose.yml`, `deploy-cloudrun.sh`

---

## v2.5 Cloud Run & Bug Fixes (Shipped: 2026-06-01)

**Phases completed:** 4 phases, 8 plans, 11 tasks

**Key accomplishments:**

- Token query-key discriminant, controlled-mode query gating, and background-refetch opacity dim applied to PlayerTradingCard via TDD (RED/GREEN) with 6 behavior tests
- postgres-socket-factory:1.25.1 added to pom.xml and fail-loud GCP bootstrap script covering 6 D-13 sections (APIs, IAM, WIF, Artifact Registry, Cloud SQL) checked in at scripts/bootstrap-gcp.sh
- One-liner:
- One-liner:
- deploy-cloudrun.sh completed with backend deploy (9 secrets, 4 mandatory flags, max-instances=3), frontend deploy (minimal, memory=128Mi), and URL capture + Flyway log hint in Section 6
- One-liner:

---

## v2.4 Cards UI Polish (Shipped: 2026-05-04)

**Phases completed:** 2 phases, 2 plans
**Files changed:** 26 | +2,394 / -51 lines | 32 commits | May 3 → May 4

**Key accomplishments:**

1. **Globally sticky AppNav** (Phase 33) — `sticky top-0 z-20` prepended to AppNav root `<nav>`; filter bar on /cards docks flush below nav at all 3 breakpoints; Radix overlays (z-50) confirmed above nav; human-verified with no regressions on 5 other routes
2. **Trading card photo enlarged** (Phase 34) — photo area `w-36 h-36` → `w-44 h-44` (144px → 176px); aspect ratio and card frame unchanged; initials fallback scaled proportionally
3. **Stats section legibility** (Phase 34) — icons 13→20px, stat numbers `text-xl`→`text-2xl`, labels `text-xs`→`text-sm`, box padding `py-1.5`→`py-3`; badge fonts iteratively tuned (primary 14→18px, secondary/tertiary 11→15px) during human visual balance checkpoint

---

## v2.3 Mobile UX & Cards Grid (Shipped: 2026-04-27)

**Phases completed:** 3 phases, 5 plans
**Files changed:** 48 | +5,950 / -136 lines | 54 commits | Apr 24 → Apr 27

**Key accomplishments:**

1. **Mobile hamburger nav** (Phase 30) — shadcn Sheet drawer added to AppNav.tsx; hamburger (md:hidden) opens left slide-in drawer with all 5 nav links + Logout; desktop nav at ≥768px unchanged; 19-item human verification passed
2. **Mobile layout fixes** (Phase 31) — overflow-x-auto wrappers on PlayerTable and TournamentDetailPage match list; responsive page padding (px-4 py-6 md:p-6) on all four page containers; Radix Select full-width fix via block-container approach
3. **PlayerTradingCard controlled mode** (Phase 32-01) — optional controlledTab/controlledSeason/controlledTournamentId props enable external filter state without modifying PlayerDetailPage
4. **Cards grid page** (Phase 32-02) — `/cards` page with 1/2/3-column responsive grid, sticky shared filter bar driving all cards simultaneously via controlled props; max-w-[357px] card cap; Cards nav entry between Stats and Import

---

## v2.2 UX & Prod Fixes (Shipped: 2026-04-21)

**Phases completed:** 3 phases, 6 plans
**Files changed:** 48 | +5,662 / -116 lines | 47 commits | Apr 15 → Apr 21

**Key accomplishments:**

1. **R2 photo storage** (Phase 27) — `StorageService` interface with `LocalStorageService`/`R2StorageService`; credential-driven selection at startup; partial R2 config fails fast; player photos now persist across Railway container redeploys
2. **Prod session auth fix** (Phase 28) — `SameSite=None; Secure` on JSESSIONID in `application-prod.yml`; `credentials: include` on player API calls; Edit and Get Link buttons now visible and functional in Railway prod
3. **Position breakdown redesign** (Phase 29) — horizontal progress bars replace table layout; red-scale opacity (0.10–0.90) gradient proportional to usage percentage
4. **Trading card visual redesign** (Phase 29) — textured red gradient background (crosshatch pattern), tier-based position badges (primary/secondary/tertiary by %), SVG wave divider, gold-bordered stat boxes with inline SVG icons

---

## v2.1 Fixes & Polish (Shipped: 2026-04-15)

**Phases completed:** 3 phases, 5 plans, 7 tasks

**Key accomplishments:**

- Bumped actions/checkout, setup-java, and setup-node from v4 to v5 across all CI jobs to eliminate Node.js 20 deprecation warnings natively
- One-liner:
- TopPerformersTable now shows all tied players comma-separated with pluralized labels and hides zero-value rows
- Edit match button added to MatchDetailPage header; separate Score & Result and Status sections merged into one Result section
- Edit button removed from MatchTable row actions and edit state cleaned up in MatchesPage — list is now view-only with Delete; all editing goes through the detail page

---

## v2.0 Production Deployment (Shipped: 2026-04-11)

**Phases completed:** 3 phases, 6 plans, 10 tasks

**Key accomplishments:**

- Configurable API_BASE via VITE_API_URL prefix on all 7 frontend API files with credentials:include, plus Spring Security CORS allowing http://localhost with credentials for Docker separate-ports topology
- Multi-stage Dockerfiles for Spring Boot + Nginx/React with docker-compose orchestration; team branding vars baked into frontend bundle via Docker build args from root .env
- Spring prod profile reads DATABASE_JDBC_URL, ALLOWED_ORIGIN, MANAGER_USERNAME, MANAGER_PASSWORD from env vars only — no committed secrets, CORS restricted to injected origin
- 37 Testcontainers integration tests pass against Docker Engine 29.3.1 after fixing docker-java API version negotiation and adding IT-profile security bypass
- Three-job GitHub Actions pipeline (test-backend parallel with test-frontend, deploy gated by both) and a 9-section Railway dashboard runbook covering PIPE-01 and PIPE-02
- End-to-end CI/CD pipeline verified in production — both test jobs pass in parallel, deploy job fires only after tests are green

---

## v1.6 Auth & Stats (Shipped: 2026-04-02)

**Phases completed:** 3 phases (18–20), 6 plans, 13 tasks
**Timeline:** 2026-03-29 → 2026-04-02 (4 days)
**Files changed:** 59 | +7,584 / -63 lines

**Key accomplishments:**

1. Spring Security session-based auth: JSESSIONID login/logout/me endpoints, BCrypt credentials from env vars, all `/api/**` manager routes protected (Phase 18)
2. React login page + AuthContext + ProtectedRoute guard wiring all manager routes behind username/password auth; AppNav user menu with logout (Phase 18)
3. Unified `/players/:id` page with dual-auth: managers via session get full view + Edit + Get Link; external users via `?token=uuid` see read-only stats (Phase 19)
4. Top performers mini-table on Stats page (top scorer + top assister, reactive to existing tournament filter, no extra API call) (Phase 19)
5. Stats endpoint extended with optional `tournamentId`/`season` filter params via JPQL `IS NULL OR` pattern (Phase 20)
6. Trading card view — portrait card with player photo, red-scale position badges normalized to player's actual % range, team logo overlay, jersey number, and All Time / By Season / By Tournament stats selector (Phase 20)

---

## v1.5 UX Polish & Fixes (Shipped: 2026-03-27)

**Phases completed:** 6 phases, 8 plans (includes Phase 999.1 backlog shipped same day)

**Key accomplishments:**

- HikariCP minimum-idle set to 0 to drain idle pool completely and eliminate "Thread starvation or clock leap" warnings; .claude/ added to .gitignore
- Vitest configured with jsdom + @ alias; RED stub for onFocusSelectAll and GREEN contract tests for cup bracket winner/loser logic establish Wave 1 test harness
- Three UX improvements: select-all on numeric input focus (8 inputs across 7 files), cup bracket bold/muted winner-loser styling, and header logo+name as home navigation link
- CSV import guest player support: Skip removes all related events, Guest records events with CSV name without touching roster stats; MatchEventTable handles guest substitution validation
- Inline score edit UI for additional matches added to cup brackets — pencil icon triggers edit mode on MatchCard, wired to PUT endpoint via `updateExternalMatch`

---

## v1.4 Fixes & Tweaks (Shipped: 2026-03-25)

**Phases completed:** 2 phases, 6 plans, 7 tasks

**Key accomplishments:**

- CsvParser detects "Starting Lineup" section in SubTime CSV and tags PlayerRows with isStarter; isStarter flows through DTOs to confirm() which now writes SquadRole.STARTER or SquadRole.SUB per player
- Starter/Sub role badge added to import preview table as the 3rd column; isStarter propagates from parse response through frontend types to confirm request MappedPlayerDto
- One-liner:
- Per-round capacity enforcement: bracket hides add button when full, match form greys out full rounds, edit mode preserves current round selectability
- One-liner:
- Select dropdown with at-capacity round disabling replaces free-text Input in CupBracketSection new-round form

---

## v1.3 Fixes & Improvements (Shipped: 2026-03-24)

**Phases completed:** 3 phases, 4 plans (including gap closure), 8/8 requirements

**Key accomplishments:**

- **HikariCP explicitly configured** (Phase 9) — connection pool tuned to eliminate thread starvation warnings under normal load
- **Cup bracket team name fixed** (Phase 10) — `VITE_TEAM_NAME` env var used throughout; `isHome=true` fix for null `homeAway` matches closes the "Us" display bug found in UAT
- **League standings + form labels + stats tabs** (Phase 10) — standings shows `VITE_TEAM_NAME`; positions form label and table column header both read "Main Positions"; stats tabs ordered Tournament → Season → All Time
- **CSV import accuracy** (Phase 11) — opponent auto-detected from row 2 first comma token; zero-minute players and position stats filtered before DB write
- **UAT-driven gap closure** — 2 runtime bugs found in Phase 10 UAT, fixed in plan 10-02, re-verified by human UAT

---

## v1.2 Polish & Enhancements (Shipped: 2026-03-20)

**Phases completed:** 3 phases, 7 plans, 0 tasks

**Key accomplishments:**

- (none recorded)

---

## v1.1 — Player Views (Shipped: 2026-03-13)

**Phases:** 1 (Phase 5) | **Plans:** 5
**Timeline:** Mar 9 → Mar 13, 2026 (4 days)
**Files changed:** 40 | +4,351 / -34 lines

### Delivered

Token-based read-only player access — manager generates a shareable UUID link per player from the roster, and the player can view their season stats and match history in a standalone UI with no login required.

### Key Accomplishments

1. **TDD scaffold** (05-01) — 11 @Disabled JUnit 5 stubs (4 unit + 7 IT) compile and run green before any production code; red-test anchors for the entire phase
2. **Backend token system** (05-02) — V5 Flyway migration (UNIQUE player_id constraint); `PlayerAccessToken` JPA entity; custom `HandlerInterceptor` for UUID token auth with INVALID_TOKEN / EXPIRED 401 responses; `PlayerViewService` generating/regenerating tokens (delete + flush to satisfy constraint); stats and match history endpoints
3. **Frontend foundation** (05-03) — `playerViewApi` client with EXPIRED error code discrimination; TanStack Query hooks; `GetLinkDialog` pre-populating from server, copy to clipboard, regenerate with confirmation; "Get Link" button wired into roster table
4. **Player-facing UI** (05-04) — `/p/:token` standalone route outside `ManagerLayout` (no nav bar); `PlayerViewHeader` with team name/logo (env vars) and player photo; `StatsTab` with 4 stat cards + position breakdown; `MatchHistoryTab` with per-match rows, W/D/L coloring, position badges
5. **Human-verified E2E** (05-05) — PLAY-01, PLAY-02, PLAY-03 confirmed working in live app

### Decisions Made

- Custom `HandlerInterceptor` (not Spring Security) for player token auth — keeps scope minimal, no auth framework overhead for v1
- `FetchType.EAGER` on `PlayerAccessToken.player` — interceptor runs outside a transaction; lazy proxy would cause `LazyInitializationException`
- V5 Flyway migration (not V2) — V2–V4 already existed from prior phases; auto-corrected during execution
- `deleteByPlayerId + flush()` before insert — enforces one-token-per-player UNIQUE constraint at service level
- Vite env vars (`VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL`) for team identity in player view — keeps it configurable without DB changes

---

## v1.0 — Full Product (Shipped: 2026-03-08)

**Phases:** 3 (Phases 2–4) | **Plans:** 20 | **Tasks:** ~60
**Timeline:** Mar 2 → Mar 8, 2026 (6 days)
**LOC:** ~3,784 Java + ~5,952 TypeScript/TSX | **Files changed:** 113

### Delivered

Full team management product — manager can create tournaments and matches, pick squads, enter scores and match events, view live league standings and cup brackets, see player stats aggregated across the season, and import match stats directly from SubTime CSV exports with a two-phase preview-and-confirm flow.

### Key Accomplishments

1. **Tournament & Match API** (Phase 2, 9 plans) — Flyway V2 migration refining event model; full tournament + match CRUD with league/cup format support; W/D/L derived at read time; squad management with lock on completed matches; GOAL/YELLOW_CARD/RED_CARD/SUBSTITUTION event model with assist and own-goal tracking
2. **Tournament & Match UI** (Phase 2) — TournamentPage + TournamentDetailPage + MatchDetailPage; squad picker with unlock guard; bulk event entry table with inline selectors; navigation shell with React Router
3. **Stats & Standings API** (Phase 3, 8 plans) — Flyway V3 migration adding EVENT_DERIVED source, round column, team_standings, external_matches; per-match stats (goals/assists/minutes); season aggregate stats computed via SQL (never cached); standings query from COMPLETED matches at read time
4. **Stats & Standings UI** (Phase 3) — PlayerStatsTable in MatchDetailPage with manual override and position minutes chips; StatsPage with three-tab filter + player breakdown dialog; LeagueStandingsTable + CupBracketSection in TournamentDetailPage
5. **CSV Import Pipeline** (Phase 4, 3 plans) — V4 migration adding source to match_events; pure static CsvParser with TDD (8 tests); two-phase parse/confirm API (multipart upload → atomic transactional write); first-name matching with MATCHED/AMBIGUOUS/UNRECOGNIZED classification; selective re-import wipe preserving MANUAL stats/events
6. **CSV Import UI** (Phase 4) — 3-step ImportDialog (upload → preview → re-import warning); ImportPreviewTable with per-row name-mapping dropdowns; AMBIGUOUS gate blocks confirm until all mandatory rows are resolved; editable opponent and match date pre-filled from CSV

### Decisions Made

- W/D/L and standings computed at read time from match data — never stored as cached totals
- EVENT_DERIVED added alongside CSV_IMPORT and MANUAL as stat source values
- team_standings stores opponent rows only; our team row computed from matches at read time
- CsvParser as pure static class (no Spring) — unit testable without application context
- Two-phase import: /parse returns preview payload, /confirm commits atomically (@Transactional)
- ConfirmRequest uses pre-resolved player IDs (not raw name map) — frontend resolves before submitting
- OPP_GOAL not in EventType enum — carried in ParseResponse as isOwnGoal=true, mapped in confirm step
- round column nullable on matches — existing matches predate cup bracket

---

## v0.1 — Roster Management (Shipped: 2026-03-02)

**Phases:** 1 | **Plans:** 6 | **Tasks:** 15
**Timeline:** Feb 27 → Mar 1, 2026 (3 days)
**LOC:** ~2,081 (Java + TypeScript/TSX) | **Files changed:** 78

### Delivered

Full-stack roster management — manager can add, edit, deactivate, reactivate, and permanently delete players, with photo upload, position badges, and a clean React UI backed by a Spring Boot REST API and Postgres.

### Key Accomplishments

1. **Full-stack scaffold** — Spring Boot backend + React/Vite frontend + Docker Compose + Flyway V1 migration creating all 9 tables (players, tournaments, matches, squads, stats, events, access tokens) upfront
2. **Player REST API** — JPA entity, repository, service, controller with DTOs; integration tests via Testcontainers (skip-on-no-Docker); 409 on duplicate jersey number
3. **Roster UI** — TanStack Table with avatar/badge/action columns, React Hook Form + Zod validation dialog, TanStack Query mutation hooks with cache invalidation
4. **Full lifecycle** — deactivate, reactivate (no confirm), permanent delete (confirm guard) — all UAT-verified across backend and frontend
5. **UX polish** — dialog form resets cleanly on every open (`open` in useEffect deps); avatar colors guaranteed distinct for up to 12 players via index-based palette (birthday-paradox fix)

### Decisions Made

- Full 9-table schema in V1 migration — avoid expensive FK retrofitting in later phases
- Local dev DB via Homebrew postgresql@16 (Docker Desktop not installed)
- Tailwind v4 with `@tailwindcss/vite` plugin; shadcn/ui new-york style, slate base
- `disabledWithoutDocker=true` on `@Testcontainers` — tests skip gracefully without Docker
- `z.number()` + `valueAsNumber` over `z.coerce.number()` — Zod v4 coerce breaks RHF v5 FieldValues
- DataTable + Dialog + TanStack Query as canonical CRUD pattern for all future phases
- Index-based avatar colors instead of name hash — eliminates birthday-paradox at 7+ players

### UAT Results

- 12 tests run, 8 passed first time, 4 gaps diagnosed and fixed (reactivate, delete, form reset, avatar colors)

---
