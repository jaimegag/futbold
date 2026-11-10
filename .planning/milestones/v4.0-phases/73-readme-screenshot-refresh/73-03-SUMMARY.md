---
phase: 73-readme-screenshot-refresh
plan: 03
status: complete
completed: 2026-07-25
requirements: [DOC-10, DOC-11, DOC-12]
requirements-completed: [DOC-10, DOC-11, DOC-12]
---

# Plan 73-03 Summary — Approval gate, PII sweep, replace-forward commit

The user approved the captured set at the blocking D-07 gate, the PII/boundary sweep ran, and the
four screenshots were committed replace-forward. The sweep surfaced a **pre-existing PII leak
outside the planned scope**, which was redacted with the user's approval (see below).

## Committed inventory

| File | Dimensions | Commit |
|------|-----------|--------|
| `docs/images/roster.png` | 2748×1664 | `d432dd8` |
| `docs/images/global-stats.png` | 2056×1906 | `d432dd8` |
| `docs/images/player-card.png` | 754×986 | `d432dd8` |
| `docs/images/match-view.png` | 2722×1890 | `d432dd8` |

`git show --stat d432dd8` lists exactly those four files — no `arch-*.png`, no `README.md`.

## D-07 approval gate

Nothing under `docs/images/` was staged before approval: at gate time
`git diff --cached --name-only -- docs/images/` was empty and `git status --porcelain docs/images/`
showed exactly 4 ` M` entries. The four candidates were presented with paths, verified dimensions,
and the identity each renders; the user opened them in Preview and replied "approve all 4".
No image was rejected, so no re-shoot was needed. No shot was an upscale — all four are native 2×
captures.

## Scope finding: real PII in tracked planning docs (outside the CONTEXT.md scope fence)

The Task 2 text sweep — which pipes the real `futbold` DB's `players.name` values into
`git grep -F -f` without ever printing them — returned **1 match**, in
`.planning/research/PITFALLS.md:129`. That research note had documented the screenshot leak *by
quoting it verbatim*: 12 real player full names, the real youth-team name, and real
opponent/tournament names, in a **tracked, committed** file.

A follow-up scan found the real team name in 6 further planning artifacts (as an example
`VITE_TEAM_NAME` value) and the real opponent/tournament names in the research notes.

DOC-11 requires that no real player/team PII appear **anywhere in the repo**, so the screenshots
alone did not satisfy it. This was surfaced to the user, who chose to redact in this phase.

| Commit | Change |
|--------|--------|
| `ca37c96` | Redacted the 12 real player names + real team name from `PITFALLS.md:129`; preserved the finding's meaning |
| `07c2fe6` | Redacted the real team name from 6 planning artifacts (v2.0/v2.5/v2.6 milestone docs, `73-PATTERNS.md`) and real opponent/tournament names from the research notes |

Final sweep: **0** real player-name matches and **0** occurrences of the real team, opponent, or
tournament strings anywhere in the working tree. Only `.planning/` files were touched — no source,
README, CI, or image change.

## D-13 — replace-forward only, history deliberately not scrubbed

No history-rewriting command was run: no `git filter-repo`, no `filter-branch`, no BFG, no force
push (`git reflog -1 | grep -Eic "filter-repo|filter-branch"` → `0`). The old `roster.png` /
`match-view.png` blobs **and** the pre-redaction text of the planning docs remain in prior commits
by deliberate, documented deferral — a full scrub rewrites history, invalidates every clone and
hash, and conflicts with the "only push main + tags" policy. Recorded as a standalone Deferred Idea
in `73-CONTEXT.md`; the redaction commits extend that same replace-forward posture to text.

## Teardown & isolation

- Vite dev server (:5173) and the demo backend (:8080) stopped; both ports report 0 listeners.
  The dev-server background shell exited 143 (SIGTERM) — the expected result of teardown.
- Real `futbold` database untouched: **12** players, same as before the phase (count only, never
  names). Demo DB `futbold_demo` holds **13** synthetic players.
- `md5 -q frontend/.env.local` = `16f326f1a3698158bb7e85b78268cbb2` — byte-identical to its
  pre-phase state; never edited (D-06 branding was shell-env only).
- `git ls-files backend/uploads/` → `0` (D-03: already gitignored, untracked, no action).
- `grep -rl "seed-demo" .github/ docker-compose.yml backend/src/` → nothing: the fixture is not
  wired into any pipeline (T-73-03-04).
- `grep -c "docs/images/" README.md` → `5`, and `git diff --name-only -- README.md` empty: the
  Screenshots grid markup is unchanged.

`futbold_demo` is left in place as the documented re-shoot path. Drop it with `dropdb futbold_demo`
and rebuild any time with `bash scripts/seed-demo.sh`.

## Reproduction sequence

```bash
# 1. create + migrate the demo DB (Flyway V1–V13 on first boot)
#    -O futbold is REQUIRED: a bare `createdb` makes your shell user the owner, and
#    Postgres 15+ revokes CREATE on schema public from everyone else, so Flyway then
#    fails with "permission denied for schema public". (Found by UAT test 1.)
createdb -O futbold futbold_demo
SPRING_PROFILES_ACTIVE=local \
  SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo \
  mvn -f backend/pom.xml spring-boot:run

# 2. seed it (guarded: localhost + database name must be exactly futbold_demo)
bash scripts/seed-demo.sh

# 3. run the frontend with the fabricated identity — env only, no file edits
cd frontend && VITE_TEAM_NAME='Riverbend FC' VITE_TEAM_LOGO_URL='' \
  VITE_CARD_TEMPLATE_URL='' VITE_API_URL='http://localhost:8080' \
  npm run dev -- --port 5173 --strictPort
```

Per-image viewport, scroll offset and stitch parameters are in `73-02-SUMMARY.md`.

## Operator action still outstanding

Chrome's **bookmarks bar was hidden** (`Cmd+Shift+B`) to free 34 CSS px of viewport height for the
two tall captures. Press `Cmd+Shift+B` again to restore it.

## Self-Check: PASSED
