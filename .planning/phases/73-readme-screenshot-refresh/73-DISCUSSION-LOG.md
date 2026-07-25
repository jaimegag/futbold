# Phase 73: README Screenshot Refresh - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-25
**Phase:** 73-readme-screenshot-refresh
**Areas discussed:** Screenshot scope, Synthetic data source, Capture method, Anonymous card + PII history

---

## Screenshot scope

| Option | Description | Selected |
|--------|-------------|----------|
| All 4 app screenshots | roster + match-view + global-stats + player-card, since DOC-11 says no PII anywhere | ✓ |
| Only roster + match-view | Just the 2 named/redesigned shots | |
| All 4 + replace player-card with anon card | Anon card doubles as player-card grid image | |

**User's choice:** All 4 app screenshots
**Notes:** Arch diagrams (arch-logical/gcp/railway) excluded — no PII, not stale.

### Repo PII follow-up (backend/uploads/photos)

| Option | Description | Selected |
|--------|-------------|----------|
| Yes — remove them | Delete the committed real photos | |
| No — screenshots only | Track separately | |
| Remove + gitignore | Delete and add ignore rule | |

**User's choice:** "aren't those already in gitignore?" (free-text)
**Notes:** Verified — `backend/uploads/` is already gitignored (`.gitignore:5`) and 0 files are git-tracked. Not a repo leak; local-only working-tree files. No action needed. (My initial `find` mis-flagged them.)

---

## Synthetic data source

| Option | Description | Selected |
|--------|-------------|----------|
| Committed seed script (SQL/Flyway-style) | Reusable committed seed → screenshot real app | ✓ |
| Throwaway local seed | Ad-hoc inserts, not committed | |
| In-browser / mocked data | Mock API / hand-edit in browser | |

**User's choice:** Committed seed script

### Demo dataset shape

| Option | Description | Selected |
|--------|-------------|----------|
| Full realistic squad + rich match | ~9–14 players, a penalty-decided COMPLETED match | ✓ |
| Minimal set | ~5 players, one plain match | |
| You decide per-screen | Size per screenshot | |

**User's choice:** Full realistic squad + rich match

### Team branding

| Option | Description | Selected |
|--------|-------------|----------|
| Invented team name + neutral/no logo | Fabricated club via VITE_TEAM_NAME, no real crest | ✓ |
| Invented name + invented crest | Made-up crest committed | |
| You decide | Least-effort synthetic branding | |

**User's choice:** Invented team name + neutral/no logo

---

## Capture method

| Option | Description | Selected |
|--------|-------------|----------|
| Automated via claude-in-chrome | Fixed viewport, user pre-approves before commit | ✓ |
| You capture manually | Checklist handed to user | |
| Automated, spot-check after | Commit directly, review in diff | |

**User's choice:** Automated via claude-in-chrome (pre-approval)

### Dimensions

| Option | Description | Selected |
|--------|-------------|----------|
| Match existing image sizes | Keep grid layout consistent | ✓ |
| Fixed desktop 1280×wide | Standardize | |
| You decide | Keep grid balanced | |

**User's choice:** Match existing image sizes
**Notes:** Current @2× targets — roster 2748×1664, global-stats 2056×1906, player-card 754×986, match-view 2722×1890.

---

## Anonymous card + PII history

### DOC-12 anon card

| Option | Description | Selected |
|--------|-------------|----------|
| player-card.png IS the anon card | Recaptured synthetic card satisfies DOC-12 | ✓ |
| Separate dedicated card image | Extra standalone card showcase | |
| You decide | Reuse unless layout benefits from separate | |

**User's choice:** player-card.png IS the anon card

### PII in git history

| Option | Description | Selected |
|--------|-------------|----------|
| Replace forward only | New images over old; old PII stays in history | ✓ |
| Scrub git history now | filter-repo/BFG + force-push | |
| You decide | Default replace-forward, flag scrub as deferred | |

**User's choice:** Replace forward only

---

## Claude's Discretion

- Exact per-screen dataset composition + featured match/player.
- Card photo zone: synthetic placeholder avatar vs no-photo fallback (never a real photo).
- Fabricated club name and per-page viewport heights within the match-existing-sizes constraint.

## Deferred Ideas

- Git-history PII scrub (filter-repo/BFG + force-push) — deferred; rewrites history, conflicts with push policy.
- "Integration test for DB migration scripts (ephemeral Postgres)" todo — belongs to Phase 74, not folded.
