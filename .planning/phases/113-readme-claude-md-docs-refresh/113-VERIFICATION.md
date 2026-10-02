---
phase: 113-readme-claude-md-docs-refresh
verified: 2026-10-01T23:30:00Z
status: passed
score: 5/5 roadmap success criteria verified (29/29 plan truths)
covered_files:
  - .planning/phases/113-readme-claude-md-docs-refresh/113-01-PLAN.md
  - .planning/phases/113-readme-claude-md-docs-refresh/113-01-SUMMARY.md
  - .planning/phases/113-readme-claude-md-docs-refresh/113-02-PLAN.md
  - .planning/phases/113-readme-claude-md-docs-refresh/113-02-SUMMARY.md
  - .planning/phases/113-readme-claude-md-docs-refresh/113-03-PLAN.md
  - .planning/phases/113-readme-claude-md-docs-refresh/113-03-SUMMARY.md
  - CLAUDE.md
  - README.md
  - docs/images/global-stats.png
  - docs/images/match-timeline.png
  - docs/images/match-view.png
  - docs/images/pitch-view.png
  - docs/images/player-card.png
  - docs/images/roster.png
covered_digest: "v2:sha256:65453e535821726b53f3e3cfdc83e4b9782b2f215bcf40bdbbd0c77b295fd48c"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 113: README & CLAUDE.md Docs Refresh Verification Report

**Phase Goal:** A reader of the README sees the product as it is after v5.6 — current screenshots on synthetic data, an accurate Features list, correct prerequisites and runbook links — CLAUDE.md's two stale notes are corrected, and no demo database or environment override is left behind.
**Verified:** 2026-10-01
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths (ROADMAP success criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Roster, stats and match-view screenshots retaken on Riverbend FC data (same filenames), plus match-timeline and pitch-view; no real team name, logo, player name or share link in any README image | ✓ VERIFIED | All six PNGs viewed directly. Every visible name is on the 113-01-PLAN seed allowlist (13 players, Riverbend FC, Northgate Rovers, Riverbend Autumn Cup, Northgate Spring League, Riverbend Community Park). Initials avatars only, no crest/photo/URL bar/token. Sizes on disk: roster 2748x1664, global-stats 2056x1906, match-view 2722x1890, player-card 754x986 (retaken; card changed since v4.0 — By Tournament default), match-timeline 1480x688, pitch-view 754x1192. Committed together with README row 3 in `bf121053` (7 files: README.md + 6 PNGs). README Screenshots is 3 rows x 2, rows 1–2 unchanged. |
| 2 | README Features covers the seven shipped features; Node 20.19+; GSD link to gsd-core; DB-MIGRATION and CLOUDFLARE-R2-SETUP linked; short Testing section lists frontend/backend/script commands | ✓ VERIFIED | Features is one flat list of 10 bullets naming: private link with Stats/Card/Pitch, Share link + QR, Match timeline, penalty shootouts (`1 (3) : 1 (2)`), viewer account, `/cards`, 16-position vocabulary. Fact-checked: `types/player.ts` POSITIONS has 16 codes; `App.tsx:43` `/players/:id`, `:59` `/cards`; `useCanWrite.ts` uses ROLE_VIEWER. Stale "All Time / By Season / By Tournament" order absent. Prereq line 48 "Node.js 20.19+". GSD link `https://github.com/open-gsd/gsd-core` matches the installed gsd-core's own references. Both runbooks linked in Deploy overview; files exist and are tracked. `## Testing` sits between Run Locally and Deploy with frontend, backend (`mvn -B test`, `mvn -B verify`) and the scripts loop. |
| 3 | CLAUDE.md public-routes note names `/players/:id?token=`; Database note keeps 12 tables and adds V10–V15 alter-only, V16 next | ✓ VERIFIED | `git diff --numstat cff3aaec HEAD -- CLAUDE.md` = `2 2`. `/p/:token` occurs 0 times. Database bullet keeps all 12 names and adds the V10–V15/V16 sentence. Migration dir: highest is V15, no V16 file, no `CREATE TABLE` in V10–V15. Archive-policy section untouched. |
| 4 | futbold_demo dropped, no demo server running, frontend env file unchanged, no VITE_/SPRING_ exported | ✓ VERIFIED (live re-check) | `psql -l \| grep -c futbold_demo` = 0 (`futbold` still listed). :8080 pid 88803 (java FutboldApplication) and :5173 pid 88800 (vite) both carry 0 `SPRING_`/`VITE_` env tokens — normal dev servers restored, not demo. `env \| grep -cE '^(VITE_\|SPRING_)'` = 0. `ls -laT frontend/` shows the local env file at 317 bytes, mtime Jul 4 2026 — predates the phase (contents not read). `local/phase113/` removed. |
| 5 | doc-links, archive-policy and seed-demo pass in a clean throwaway worktree | ✓ VERIFIED (re-run by verifier) | Fresh `git worktree add --detach` at HEAD `e21b4e09` in the session scratchpad: `doc-links: Results: 6 passed, 0 failed`, `archive-policy: Results: 11 passed, 0 failed`, `seed-demo: Results: 55 passed, 0 failed`. Worktree removed; `git worktree list` shows main only. |

**Score:** 5/5 roadmap success criteria verified (0 present, behavior-unverified). Plan must-have truths (113-01: 9, 113-02: 14, 113-03: 6) all hold against the codebase evidence above.

Plan truth notes:
- **D-12 (same player on card and pitch, default card state):** featured player changed from Silas Orwin to Nico Brandt at the operator's request (113-01-SUMMARY deviation 1). player-card.png shows Nico Brandt #9 (GLS 3, CM/CAM/ST); pitch-view.png shows All Time ST 51% / CAM / CM / RM, consistent with Nico's roster actual positions (ST, CAM, CM). Judged against "same player, default state" per instruction: holds. The 5-marker expectation is superseded (4 markers).
- **D-08:** match-timeline.png contains only the Match Events section (heading, Show substitutions, five events) — no scoreboard in frame.
- **Backstop truth (six images read as a coherent tour, no spinner/focus ring/half-rendered chart):** directly observed by the verifier on all six images, and approved by the operator in their own words ("approved", 113-01-SUMMARY). Not inferred from presence.

### Prohibitions

| Prohibition | Tier | Disposition |
|---|---|---|
| No real name/logo/photo/share link in any image | judgment | Resolved — verifier viewed all six images; operator approved set |
| Demo backend never pointed at real `futbold` | test | Resolved — images show only seed data; SUMMARY records `ps eww` datasource check before page loads |
| No env-file edit, no exported VITE_/SPRING_ | judgment | Resolved — env file mtime predates phase; `env` count 0 |
| No Deactivate/Delete/Get Link clicks, no `?token=` URL | judgment | Resolved by artifact — no token or share link visible in any image |
| No image committed before approval | test | Resolved — 5ff90617 commits only SUMMARY/ROADMAP; images first committed in bf121053 after "approved" |
| No upscaling/resampling | judgment | Resolved — every retake is exactly its pre-phase D-04 size; images are sharp at 2x |
| arch-*.png untouched | test | Resolved — absent from phase diff |
| No CLAUDE.md change beyond two bullets | judgment | Resolved — numstat 2/2 |
| No history rewrite / no push | judgment | Resolved — `main...origin/main [ahead 41]` |
| No new guard/test for images or docs | judgment | Resolved — phase diff outside `.planning/` is exactly CLAUDE.md, README.md, six PNGs |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `docs/images/roster.png` | Retaken /roster, 2748x1664 | ✓ VERIFIED | Phase 112 roster UI, 12 active · 1 inactive, Riverbend FC |
| `docs/images/global-stats.png` | Retaken /stats, 2056x1906 | ✓ VERIFIED | By Tournament, Northgate Spring League |
| `docs/images/player-card.png` | Retaken card, 754x986 | ✓ VERIFIED | Nico Brandt #9, initials fallback |
| `docs/images/match-view.png` | Retaken /matches/2, 2722x1890 | ✓ VERIFIED | `1 (3) : 1 (2)`, Win badge |
| `docs/images/match-timeline.png` | New, events section only | ✓ VERIFIED | 1480x688, five events |
| `docs/images/pitch-view.png` | New, Pitch tab All Time | ✓ VERIFIED | 754x1192, filter row + pitch |
| `README.md` | Intro, Features, prereqs, Testing, runbooks, GSD link, row 3 | ✓ VERIFIED | See truths 1–2 |
| `CLAUDE.md` | Two corrected bullets | ✓ VERIFIED | See truth 3 |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| README Screenshots | 6 PNGs | relative image links | ✓ WIRED | All six paths resolve; seed-demo.test.sh's broken-image check green in clean worktree |
| README Deploy overview | docs/DB-MIGRATION.md, docs/CLOUDFLARE-R2-SETUP.md | markdown links | ✓ WIRED | Files exist and are tracked; doc-links green |
| README Testing | scripts/__tests__/README.md | markdown link | ✓ WIRED | File exists and is tracked |
| Capture-time links (demo frontend → demo backend → futbold_demo) | — | one-shot env prefixes | Not re-checkable (stack torn down by design) | Outcome evidenced by the images themselves showing only seed data |

### Data-Flow Trace (Level 4)

Not applicable — docs-only phase, no rendered dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Image sizes | `sips -g pixelWidth -g pixelHeight docs/images/*.png` | match D-04 targets and D-08/D-09 ranges | ✓ PASS |
| Demo DB gone | `psql -l \| grep -c futbold_demo` | 0 | ✓ PASS |
| No env override | `env \| grep -cE '^(VITE_\|SPRING_)'` and `ps eww` on :8080/:5173 listeners | 0 / 0 / 0 | ✓ PASS |
| No code change | `git diff --name-only cff3aaec HEAD -- frontend backend` | empty | ✓ PASS |
| Phase scope | `git diff --name-only cff3aaec HEAD -- . ':(exclude).planning'` | CLAUDE.md, README.md, six PNGs | ✓ PASS |

### Probe Execution

| Probe | Command | Result | Status |
|---|---|---|---|
| `scripts/__tests__/doc-links.test.sh` | `bash` in clean worktree at HEAD | Results: 6 passed, 0 failed | PASS |
| `scripts/__tests__/archive-policy.test.sh` | `bash` in clean worktree at HEAD | Results: 11 passed, 0 failed | PASS |
| `scripts/__tests__/seed-demo.test.sh` | `bash` in clean worktree at HEAD | Results: 55 passed, 0 failed | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| DOC-19 | 113-01, 113-03 | Roster/stats/match-view retaken on Riverbend FC; futbold_demo dropped | ✓ SATISFIED | Truths 1, 4 |
| DOC-20 | 113-01, 113-03 | Two new screenshots (timeline, Pitch view) | ✓ SATISFIED | Truth 1 |
| DOC-21 | 113-02 | Features list through v5.6 | ✓ SATISFIED | Truth 2 |
| DOC-22 | 113-02 | Node 20.19+, gsd-core link, runbook links, Testing section | ✓ SATISFIED | Truth 2 |
| DOC-23 | 113-02 | CLAUDE.md route + Database note | ✓ SATISFIED | Truth 3 |

No orphaned requirements: REQUIREMENTS.md maps exactly DOC-19..DOC-23 to Phase 113, and every one is claimed by a plan.

### Anti-Patterns Found

No TBD/FIXME/XXX debt markers introduced in README.md or CLAUDE.md diff. Code-review findings (113-REVIEW.md, all `open`) re-checked against the success criteria — none falsifies one:

| File | Line | Finding | Severity | Impact |
|---|---|---|---|---|
| README.md | 131, 158 | WR-01: "These are the suites CI runs" — CI's type-check is `npx tsc --noEmit` against a solution-style `frontend/tsconfig.json` (`"files": []`, references only), confirmed in both workflows at line 68; it checks no files. README's `npm run build` is stricter than CI. | ⚠️ Warning | Prose overstates CI parity. SC-2 asks only that commands be listed, which holds. The underlying CI type-check gap is a real out-of-phase defect worth a todo. |
| README.md | 143–146 | WR-02: two `cd backend && …` lines fail if pasted together | ⚠️ Warning | Usability; each line is correct from repo root |
| README.md | 153 | WR-03: script loop exit status reflects only the last suite | ⚠️ Warning | Usability |
| README.md | 48 | WR-04: "20.19+" admits Node 22.0–22.12 / 23.x, which deps reject | ⚠️ Warning | SC-2 prescribes this exact wording; correct as a floor |
| README.md | 166 | WR-05: R2 line doesn't warn local photos are wiped on redeploy | ⚠️ Warning | Accuracy nuance, link requirement met |
| README.md / CLAUDE.md | — | IN-01..IN-03 | ℹ️ Info | Wording |

### Human Verification Required

None outstanding. The one human-only judgment (image coherence and PII at README scale) was resolved by the operator's recorded approval at the blocking D-03 gate and independently confirmed by the verifier viewing all six images.

### Gaps Summary

No gaps. All five roadmap success criteria hold in the codebase and live machine state, re-checked independently rather than taken from the SUMMARYs (clean-worktree suites re-run, runtime state re-probed, images viewed). The five open code-review warnings are quality issues in the new Testing/Prerequisites prose; under the project's one-gap-closure-round calibration they are candidates for a follow-up quick task or named residuals, not phase blockers. WR-01's CI type-check defect (`tsc --noEmit` checking zero files) is outside this phase's scope and is the most consequential item to capture as a todo.

---

_Verified: 2026-10-01_
_Verifier: Claude (gsd-verifier)_
