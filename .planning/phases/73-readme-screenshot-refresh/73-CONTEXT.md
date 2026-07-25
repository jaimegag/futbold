# Phase 73: README Screenshot Refresh - Context

**Gathered:** 2026-07-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Recapture the README's **four app screenshots** against the shipped v4.0 UI
(P71 roster redesign + P72 match-view redesign) using **fully synthetic data**,
closing the real-player-PII leak (minors) currently in `docs/images/roster.png`
and `docs/images/match-view.png`. Add nothing new to the app — this is a
docs/screenshot-refresh phase. Delivers DOC-10, DOC-11, DOC-12.

**In scope:**
- Recapture all 4 app screenshots referenced in README §Screenshots (README.md:28–36):
  `roster.png`, `global-stats.png`, `player-card.png`, `match-view.png`.
- A committed, reproducible synthetic **seed** (invented team + full squad + a
  completed penalty match) loaded into local Postgres; screenshot the real app.
- The recaptured `player-card.png` doubles as DOC-12's anonymous trading card
  (newest card design, synthetic identity) — no separate card image.
- Update `docs/images/*` in place; README markup/layout unchanged.

**Out of scope (hard boundaries):**
- The three **architecture diagrams** (`arch-logical.png`, `arch-gcp.png`,
  `arch-railway.png`) — not app screenshots, contain no PII, not stale from the
  redesigns. Leave untouched.
- Any app feature/UI change — the redesigns already shipped; we only capture them.
- **Git-history scrubbing** of the old PII blobs (replace-forward only — see D-13).
- `backend/uploads/photos/*` — already gitignored & untracked (local-only); NOT a
  repo leak, no action needed (see D-03).
</domain>

<decisions>
## Implementation Decisions

### Screenshot scope (DOC-10, DOC-11)
- **D-01:** **Recapture all 4 app screenshots**, not just the 2 named/redesigned
  ones. DOC-11 requires "no real PII anywhere in the repo" — `global-stats.png`
  and `player-card.png` also show real player names/photos and must go synthetic
  too. Keeps the 2×2 grid visually consistent.
- **D-02:** **Arch diagrams excluded** — `arch-logical/gcp/railway.png` stay as-is
  (no PII, not stale).
- **D-03:** **`backend/uploads/photos/*` = no action.** Verified `git ls-files
  backend/uploads/` returns 0 tracked files; `.gitignore:5` (`backend/uploads/`)
  already ignores them. They exist only in the local working tree — not in the
  repo or history. (Corrected an initial mis-read that flagged them as a leak.)

### Synthetic data source (DOC-11)
- **D-04:** **Committed, reproducible seed.** A version-controlled SQL fixture /
  seed script (e.g. `scripts/seed-demo.sql`, applied to local Postgres — fits the
  existing `scripts/*.sh` + `db-import-local.sh` convention) loads the synthetic
  dataset. Anyone can regenerate identical screenshots later. NOT a throwaway
  ad-hoc insert, NOT in-browser mocking.
- **D-05:** **Full realistic dataset.** ~9–14 invented players with varied
  positions / jersey numbers / stats, **plus at least one COMPLETED match decided
  on penalties** so the match-view scoreboard shows the W/L/D badge and the
  `1 (3) : 1 (2)` penalty notation, and roster/global-stats look populated. Size
  each surface to showcase the redesign at its best.
- **D-06:** **Fabricated team identity.** `VITE_TEAM_NAME` set to an invented club
  (align with the sketches' fake names, e.g. "Riverbend FC"); **neutral / no logo**
  for capture (no real crest). Player names/stats all fabricated.

### Capture method (DOC-10)
- **D-07:** **Automated via claude-in-chrome** driving the local running app at a
  fixed desktop viewport — reproducible framing, easy re-shoots. User **pre-approves**
  the captured set before it is committed.
- **D-08:** **Match existing image dimensions** so the README grid keeps its current
  look. Current targets (retina @2×): `roster.png` 2748×1664, `global-stats.png`
  2056×1906, `player-card.png` 754×986 (card-only crop), `match-view.png` 2722×1890.

### Anonymous card (DOC-12)
- **D-09:** **`player-card.png` IS the DOC-12 anonymous card** — the recaptured
  synthetic card (newest `PlayerTradingCard` design) in the existing grid slot
  satisfies DOC-12. No extra/standalone card image.
- **D-10 (discretion):** **Card photo zone → synthetic placeholder.** The card has a
  photo zone; use a committed synthetic placeholder avatar (or the card's no-photo
  fallback if that reads cleaner). **Never a real photo.** `VITE_CARD_TEMPLATE_URL`
  background stays the current design (or maroon-radial fallback).

### PII history
- **D-13:** **Replace-forward only.** Commit the new synthetic images over the old
  ones; the old PII blobs remain in prior git history. Full history-scrub
  (git-filter-repo/BFG + force-push) is deliberately deferred — it rewrites history,
  breaks clones/hashes, and conflicts with the "only push main + tags" policy. See
  Deferred Ideas.

### Claude's Discretion
- Exact per-screen dataset composition and which match/player is featured (D-05).
- Placeholder-avatar vs no-photo fallback for the card (D-10).
- Fabricated club name and any per-page viewport heights within the
  match-existing-sizes constraint (D-08).
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase requirements & roadmap
- `.planning/ROADMAP.md` §"Phase 73: README Screenshot Refresh" — goal, success criteria, hard dependency on P71+P72.
- `.planning/REQUIREMENTS.md` — DOC-10, DOC-11, DOC-12 (lines 33–35).

### Screenshot targets & references
- `README.md` §Screenshots (lines 28–36) — the 2×2 grid markup and the 4 image paths (do not restructure).
- `docs/images/roster.png`, `docs/images/global-stats.png`, `docs/images/player-card.png`, `docs/images/match-view.png` — the files to replace.

### Surfaces being captured (shipped redesigns)
- `frontend/src/features/roster/` (RosterPage/PlayerTable/columns/PlayerAvatar) — P71 roster redesign; see `.planning/phases/71-roster-redesign/71-CONTEXT.md`.
- `frontend/src/features/match/MatchScoreboard.tsx` + `MatchDetailPage.tsx` — P72 match redesign; see `.planning/phases/72-match-view-redesign/72-CONTEXT.md`.
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — the DOC-12 card surface.

### Synthetic identity / branding env
- `frontend/.env.example` + `frontend/.env.local` — `VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL`, `VITE_CARD_TEMPLATE_URL` (branding read by roster header, scoreboard, card). Documented in CLAUDE.md "Team branding env vars".

### Local-run / seed infra
- `scripts/db-import-local.sh` — local Postgres load pattern (`LOCAL_DATABASE_URL`); the new `scripts/seed-demo.sql` should follow this convention.
- `backend/src/main/resources/db/migration/` — V1–V13 schema the seed must match (players, player_positions, tournaments, matches, match_squads, player_match_stats, match_events, team_standings, …).
- `docker-compose.yml` / `application-local.yml` — local dev DB credentials.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- README §Screenshots grid already exists (README.md:28–36) — only the image *files* change, not the markdown.
- Branding via `VITE_TEAM_NAME` / `VITE_TEAM_LOGO_URL` / `VITE_CARD_TEMPLATE_URL` lets the synthetic team identity be set purely by env at capture time — no code edits.
- `scripts/` already holds bash DB utilities + `db-import-local.sh` — a `seed-demo.sql` slots in naturally.
- The redesigned surfaces (roster P71, scoreboard P72, trading card) are shipped and stable — nothing to build, only to render with synthetic data.

### Established Patterns
- **Fully-synthetic / fabricated-names-only** is already the project norm for public artifacts (P72 threat mitigation T-72-01-01, the approved sketches).
- Local dev DB seeded via psql against `LOCAL_DATABASE_URL` (mirrors `db-import-local.sh`).
- 13 Flyway migrations (V1–V13) define the schema the seed rows must satisfy (FKs across players → matches → stats).

### Integration Points
- Capture pipeline: seed local Postgres → run backend + frontend locally (fabricated `VITE_TEAM_NAME`) → claude-in-chrome drives each page → save to `docs/images/*.png` at matching dimensions.
- No CI/deploy change — this is docs-only; the seed script is a dev artifact, not wired into prod.

</code_context>

<specifics>
## Specific Ideas

- Invented club name in the spirit of the approved sketches (e.g. "Riverbend FC" / "Northgate Rovers" as opponent) — keeps naming consistent with prior synthetic examples.
- The featured match should be a penalty-decided COMPLETED match so the scoreboard shows both the W/L/D badge and `1 (3) : 1 (2)` notation (exercises the P72 redesign).
- Card = synthetic identity, newest design, placeholder/no-photo — never a real face.

</specifics>

<deferred>
## Deferred Ideas

- **Git-history PII scrub** — purge the old `roster.png` / `match-view.png` PII blobs from all git history via git-filter-repo/BFG + force-push. Deferred: rewrites history, invalidates clones/hashes, and requires relaxing the "only push main + tags" policy. Revisit as a standalone, carefully-coordinated cleanup if the historical leak must be fully eliminated.
- **Gitignore hardening for uploads** — not needed; `backend/uploads/` is already ignored (D-03).

### Reviewed Todos (not folded)
- "Integration test for DB migration scripts (ephemeral Postgres)" — weak keyword match (score 0.4); belongs to **Phase 74** (TEST-02/03), not this docs phase. Not folded.

</deferred>

---

*Phase: 73-readme-screenshot-refresh*
*Context gathered: 2026-07-25*
