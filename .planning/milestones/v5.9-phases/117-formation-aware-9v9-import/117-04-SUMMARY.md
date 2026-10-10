---
phase: 117-formation-aware-9v9-import
plan: 04
subsystem: verification
tags: [e2e, real-browser, futbold_demo, flyway, radix-select, responsive]
status: complete

requires:
  - phase: 117-formation-aware-9v9-import
    provides: "Plans 01-03: V17 formation column, formation-aware confirm with the D-117-04 role table, Formation picker in ImportDialog"
provides:
  - "Real-browser and real-database evidence for ROADMAP criteria 2-5 (D-117-02, D-117-06, D-117-09, D-117-10, D-117-11)"
  - "Final phase gates on the finished tree (mvn -B verify; frontend lint, test, build)"
affects: [117 verify-work / UAT]

actuals:
  tokens: 0
  tasks: 3
  commits: 0
plan_head_before: 51e630fc1aad96367f9d710d8ff1d2dfadf971b1
commits: 0
plan_head_after: 51e630fc1aad96367f9d710d8ff1d2dfadf971b1

tech-stack:
  added: []
  patterns:
    - "Phone widths via a same-origin iframe of /import at 360x640 and 390x640 (real media queries), as in 116-04"
    - "Radix Select driven by JS pointer events carrying the option's real centre coordinates; frozen CSS animations finished with getAnimations().finish() before measuring"

key-files:
  created: []
  modified: []

key-decisions:
  - "No scroll fix: check 3 passed at both widths in both modes (footer bottom 535 of a 640px viewport), so ImportDialog.tsx is unchanged"
  - "Branch c, not b: futbold_demo was already on V17 when the plan started. The pre-existing demo-bound backend's devtools restart had applied V17 at 10:50 on recompiled classes. The backfill is still real-database evidence: every 9v9 match reads 1-2-1-2-2-1 and the 7v7 match reads NULL"

requirements-completed: [IMPT-18]

duration: ~25 min
completed: 2026-10-07

coverage:
  - deliverable: "futbold_demo on V17, non-9v9 matches carry no formation; backend bound by one-shot prefix"
    verification:
      - {kind: command, ref: "DEMO_ON_V17_OK (demo_version=17, non_9v9_with_formation=0)", status: pass}
      - {kind: command, ref: "DATASOURCE_OK (pid 79762 env SPRING_DATASOURCE_URL=...futbold_demo; backend 401, frontend 200)", status: pass}
    human_judgment: false
  - deliverable: "One unedited SubTime file stores different roles per formation; 7v7 unchanged; idempotent re-import; rolled-back 400"
    verification:
      - {kind: command, ref: "IMPORT_FORMATION_E2E_OK (24-line read-back diff empty)", status: pass}
      - {kind: command, ref: "IMPORT_LOG_OK (1323|2, Default|1, Seven|1)", status: pass}
      - {kind: manual, ref: "Real Chrome: trigger texts, 7v7 DOM query, 400 text and widths", status: pass}
    human_judgment: false
  - deliverable: "Picker at 360px and 390px, both modes (checks 1-4)"
    verification:
      - {kind: manual, ref: "Same-origin iframe measurements below", status: pass}
    human_judgment: true
    rationale: "Check 4's literal wording (drop equals the block's own height within 1px) reads 106 against a 90px border box. The 16px difference is the block's space-y-4 margin, so the drop equals its margin box exactly. See Deviation 2; needs an operator reading at UAT"
  - deliverable: "Final gates"
    verification:
      - {kind: command, ref: "mvn -B verify BUILD SUCCESS (190 unit + 96 IT, V17MatchFormationMigrationIT ran); lint, 604 vitest, build green", status: pass}
    human_judgment: false
  - deliverable: "Real dev DB untouched"
    verification:
      - {kind: command, ref: "DEV_DB_UNTOUCHED_OK (dev_version=15 before and after)", status: pass}
    human_judgment: false
---

# Phase 117 Plan 04: Real-Browser and Real-Database Verification Summary

**The same unedited SubTime file, uploaded through the real dialog into futbold_demo, stored LCB/RCB/LCM/RCM/LM/RM under 1-2-1-2-2-1 and LB/RB/LW/RW/CM (Milo's LM 22 and RM 18 merged into CM 40) under 1-3-2-3. A 7v7 tournament showed no picker and stored NULL. Attach mode opened on the stored formation, a re-import changed nothing, and a refused 400 left no trace. The picker fits at 360px and 390px. No source change was needed.**

## Task 1: Environment (no files changed)

**Pre-plan state (verbatim):**
- `localhost:5432 - accepting connections` (Postgres already up; this plan did not start it)
- :8080 held by pid 24016, started Tue Oct 6 22:41:20 2026: `java -XX:TieredStopAtLevel=1 -cp .../backend/target/classes:... com.futbold.FutboldApplication` (spring-boot-devtools on the classpath), env `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo`
- :5173 held by pid 24008, started Tue Oct 6 22:41:19 2026: `node .../frontend/node_modules/.bin/vite`, no VITE_ env vars
- Real dev DB: `dev_version=15`
- futbold_demo: `demo_version=17`; the shell had no exported SPRING_DATASOURCE_URL (count 0)

**Branch c** (already at 17). `flyway_schema_history` showed `17|17|add match formation|2026-10-07 10:50:47.131644|t`, after `16|16|format aware position rewrite|2026-10-06 21:43:47`. The pre-existing demo-bound backend applied V17 on a devtools restart after plan 01 recompiled `target/classes`. That was against futbold_demo, not the dev database. The post-V17 formation table, which is the real-database backfill evidence for D-117-02:

```
1|9|1-2-1-2-2-1|Ashcombe Athletic
2|9|1-2-1-2-2-1|Northgate Rovers
3|9|1-2-1-2-2-1|Kestrel Park United
4|9|1-2-1-2-2-1|Milbrook Wanderers
5|9|1-2-1-2-2-1|Harborview SC
7|9|1-2-1-2-2-1|Format Check Nine
8|7|NULL|Format Check Seven
```

Both pre-existing servers were stopped (`kill 24016 24008`), then restarted on the current build.
- Backend command (from `backend/`): `SPRING_DATASOURCE_URL='jdbc:postgresql://localhost:5432/futbold_demo' mvn spring-boot:run`
- Startup lines: `Database: jdbc:postgresql://localhost:5432/futbold_demo (PostgreSQL 16.13)` / `Successfully validated 17 migrations` / `Schema "public" is up to date. No migration necessary.` / `Started FutboldApplication in 3.695 seconds`
- Frontend: `npm run dev` (pid 79754)
- Verify output: `demo_version=17`, `non_9v9_with_formation=0`, `DEMO_ON_V17_OK`; `pid=79762`, `backend up 401`, `frontend up 200`, `DATASOURCE_OK`

## Task 2: Import flows in real Chrome (Claude-in-Chrome, desktop 1728x963)

The manager session was already authenticated (`/api/auth/me` → 200 `{"username":"admin","role":"MANAGER"}`), so no credentials were entered. "Seven-a-side Check" (id 3, squad 7) already existed.

| Step | Observed (verbatim) |
|---|---|
| 3. Create, Northgate Spring League | Labels `CSV File, Match Mode, Tournament, Formation`; trigger `1-2-1-2-2-1 (default)`; options `["1-2-1-2-2-1 (default)", "1-3-2-3"]`; helper `Pick the formation the team played. Position minutes are stored under its roles.` All 8 rows MATCHED; saved as match 10 `Formation Check Default|2026-09-26|1-2-1-2-2-1` |
| 4. Create, 1-3-2-3 | Trigger after pick `1-3-2-3`; 8 MATCHED; success `Import complete \| 8 player stats imported, 0 events recorded.`; match 11 `1-3-2-3` |
| 5. Create, Seven-a-side Check | DOM query: labels `["CSV File","Match Mode","Tournament"]`, `getElementById('import-formation')` → `null`, `/Formation/.test(dialog.innerText)` → `false`, comboboxes `["Create new match from CSV","Seven-a-side Check"]`; match 12 formation NULL |
| 6. Attach, `Formation Check 1323 — 2026-09-26` | Comboboxes `["Attach to existing match","Formation Check 1323 — 2026-09-26","1-3-2-3"]`, trigger `1-3-2-3`; confirmed directly, success `Import complete \| 8 player stats imported, 0 events recorded.` Before/after read-back diff `IDENTICAL`; import_log for match 11 `1` → `2` |
| 7. Attach, seeded `Kestrel Park United — 2026-04-25` | Trigger `1-2-1-2-2-1 (default)`; Cancelled, no import |
| 8. Rollback, attach `Formation Check Default`, 1-3-2-3, collision-1323.csv | Error paragraph (`P`, class `text-sm text-destructive`): `Position labels LM and CM both map to CM for Milo Hartley in this 9v9 match (formation 1-3-2-3) — remove one column from the CSV and re-import.` p scrollWidth 846 / clientWidth 846 (2 lines, height 40); dialog scrollWidth 894 / clientWidth 894; document 1728 / innerWidth 1728. Backend log: `ResponseStatusException: 400 BAD_REQUEST "Position labels LM and CM ..."`. Read-back before = after (`ROLLBACK_IDENTICAL`): 8 rows unchanged, formation `1-2-1-2-2-1`, import_log `1`, stats `8\|405` |
| 9. /matches/11 chips | Owen GK; Theo LB CB; Adrian CB RB; Milo CM; Caspian CM RW; Silas LW ST; Rowan ST RW; Jasper RB CM |
| 9. /matches/10 chips | Owen GK; Theo LCB CB; Adrian CB RCB; Milo LM RM; Caspian RM RCM; Silas LCM ST; Rowan ST RCM; Jasper RCB LM |

The match page chips show codes only, without minutes. The minutes (Milo CM 40; LM 22, RM 18) are proven by the DB read-back.

**Automated:** `IMPORT_FORMATION_E2E_OK` (the 24-line read-back equals the plan's expected block exactly). `IMPORT_LOG_OK` with `Formation Check 1323|2`, `Formation Check Default|1`, `Formation Check Seven|1`, and no CSV, image or log files in `git status`.

## Task 3: Phone widths (same-origin iframe, innerWidth/innerHeight 360x640 and 390x640)

Each row covers checks 1-4 from the plan's `<interfaces>`. All rects are CSS px in the iframe, measured after finishing frozen animations.

| | 360 create | 360 attach | 390 create | 390 attach |
|---|---|---|---|---|
| Trigger | `1-2-1-2-2-1 (default)` | `1-3-2-3` | `1-2-1-2-2-1 (default)` | `1-3-2-3` |
| 1. Dialog rect | l0 t80 r360 b560 | l0 t80 r360 b560 | l0 t80 r390 b560 | l0 t80 r390 b560 |
| 1. Formation block | l25 t349 r335 b439 (h90), inside | same, inside | l25 t349 r365 b439 (h90), inside | same, inside |
| 1. dialog sW/cW; doc sW/innerW | 358/358; 360/360 | 358/358; 360/360 | 388/388; 390/390 | 388/388; 390/390 |
| 2. Listbox rect, in viewport | l25.6 t364 r210.8 b438, yes | l25.6 t332 r210.8 b406, yes | l25.6 t364 r210.8 b438, yes | l25.6 t332 r210.8 b406, yes |
| 2. Options sW/cW (option; text) | default 175/175; 135/135 · 1-3-2-3 175/175; 51/51 | same | same | same |
| 3. Upload & Preview | t455 b491, in viewport | t455 b491, in viewport | t455 b491, in viewport | t455 b491, in viewport |
| 3. Cancel | t499 b535, in viewport | t499 b535, in viewport | t499 b535, in viewport | t499 b535, in viewport |
| 4. Switch to 7v7 | Seven-a-side Check: field gone | Formation Check Seven match: field gone | Seven-a-side Check: field gone | Formation Check Seven match: field gone |
| 4. Dialog height | 480 → 374 (drop 106) | 480 → 374 (drop 106) | 480 → 374 (drop 106) | 480 → 374 (drop 106) |
| 4. Block border box / margin box | 90 / 106 | 90 / 106 | 90 / 106 | 90 / 106 |
| 4. Fields above (offset from dialog top) | CSV 59, Mode 129, Tournament 199 unchanged | CSV 59, Mode 129, Match 199 unchanged | 59/129/199 unchanged | 59/129/199 unchanged |

For check 4, the footer moves up by exactly 106 (Upload 375→269, Cancel 419→313). The dialog's top moves 80→133 (= 106/2) because the shadcn dialog is vertically centred. Visual confirmation: a screenshot at 390 attach with the list open showed both items in full, the helper line, Upload & Preview and Cancel inside the frame. It was deleted with the scratch files.

**Scroll fix: not applied.** Check 3 passed everywhere, so `git diff --quiet HEAD -- frontend/src/features/import/ImportDialog.tsx` exits 0 (`IMPORTDIALOG_UNCHANGED`).

**Teardown:** `dev_version=15` and `DEV_DB_UNTOUCHED_OK`. The backend (79762) and vite (79754) this plan started are stopped. The pre-existing servers (24016, 24008; command lines above) were not restarted. Postgres was left running because it was already up. futbold_demo is left in place for /gsd-verify-work, now holding matches 10-12. Scratch CSV, read-back snapshots, logs and both saved screenshots are deleted, and both browser tabs are closed.

**Final gates (finished tree, HEAD 51e630fc):**
- `mvn -B verify`: Failsafe `Tests run: 96, Failures: 0, Errors: 0, Skipped: 0`, `BUILD SUCCESS`, `Total time:  47.217 s`, `Running com.futbold.match.V17MatchFormationMigrationIT` present. This run's Surefire reports total 190 run, 0 failures, 0 errors.
- `npm run lint`: exit 0. `npm run test`: `Test Files 47 passed (47)`, `Tests 604 passed (604)`; the parallel run was green, so no serial retry was needed. `npm run build`: `✓ built in 2.13s` (chunk-size advisory only).
- Every component of PHASE_GATE_OK passed. It was run as separate commands with their exit codes checked, not as the single chained line.

## Deviations from Plan

**1. Branch c, not b.** V17 was already applied to futbold_demo at 10:50 by the pre-existing demo-bound backend's devtools auto-restart. That happened during plans 01-03, not in this plan's boot, so there is no "before" table captured by this plan. The prior state is in 116-04's SUMMARY: matches 1-5 and 7 at 9v9, match 8 at 7v7, V16. The "after" table above shows the backfill as specified. The real dev DB stayed at 15 throughout.

**2. Check 4's literal criterion is not met as written, but the behaviour matches its intent. Routed to UAT for an operator reading.** The plan says the dialog's height drops "by the Formation block's own height (within 1px), with no other movement". The measured drop is 106 against a 90px border box. The 16px difference is the block's own `space-y-4` margin-top (container `DIV.space-y-4`), so the drop equals the block's margin box exactly, at both widths in both modes. Nothing above the field moves relative to the dialog. Removing any child of a `space-y-4` stack removes its margin too, so no change to ImportDialog is warranted. Same pattern as 116-04 Deviation 1.

**3. Browser automation notes, no impact on results.**
- Desktop: the first coordinate click after any Radix overlay closed was swallowed, and one Match pick landed on the wrong item (Milbrook Wanderers). It was corrected before any import, and every selection was confirmed by a DOM read before acting.
- Iframe: CSS animations were frozen at t=0 in the automated tab. Exit animations never fired `animationend`, so closed Select contents lingered and blocked reopening, and enter animations held the dialog at scale 0.95. The first 390 reading showed a 370.5px dialog and was discarded. The helpers dispatched `animationend` on the closed nodes and called `finish()` on the enter animations, then everything was re-measured. Radix also ignores a pointerup within 10px of the opening pointerdown, so option events carry the option's real centre coordinates.
- One JS call timed out at 45s, and the state was re-read afterwards. Screenshots were saved by the tool to its own temp directory (outside the repo), then deleted.

**4. Match-page chips show codes only.** Human-check item 5 expects "Milo with CM 40". The /matches/{id} chips show `CM`, not minutes. Minutes are proven by IMPORT_FORMATION_E2E_OK.

## Flagged assumptions carried forward for UAT

- **Check 4 wording** (Deviation 2) needs an operator reading: margin box against border box.
- **D-117-13 no-formation-sent path** (picker absent because the tournaments query failed) was not reproduced in the real app, as the plan expected. It is covered by plan 02's keep-stored test and plan 03's unresolved-list test.
- **Attach default check** used Kestrel Park United, which stores `1-2-1-2-2-1` after the backfill (not NULL, since branch c was taken rather than a). Both read as the default per D-117-02.
- **futbold_demo** remains for /gsd-verify-work. Per CLAUDE.md, drop it after UAT.
- **No server is running now.** /gsd-verify-work must start one with the same one-shot prefix, never a bare `mvn spring-boot:run`.

## Self-Check: PASSED

- SUMMARY exists at `.planning/phases/117-formation-aware-9v9-import/117-04-SUMMARY.md`.
- No task commits: commits=0 is measured, there are no code changes, and `git status --porcelain` was empty before this file.
- DEMO_ON_V17_OK, DATASOURCE_OK, IMPORT_FORMATION_E2E_OK, IMPORT_LOG_OK and DEV_DB_UNTOUCHED_OK all printed. The phase gate components were all green.
