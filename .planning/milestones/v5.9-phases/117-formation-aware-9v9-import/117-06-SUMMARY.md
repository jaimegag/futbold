---
phase: 117-formation-aware-9v9-import
plan: 06
subsystem: verification
tags: [e2e, real-browser, futbold_demo, radix-select, gap-closure]
status: complete

requires:
  - phase: 117-formation-aware-9v9-import
    provides: "Plan 05: D-117-14 formation-signature 400 in CsvImportService.confirm"
provides:
  - "Real-app, real-database evidence that WR-01's accident (1-3-2-3 export under the default picker) is refused verbatim in the dialog, in create and attach mode, with nothing written"
affects: [117 verify-work / UAT]

actuals:
  tokens: 0
  tasks: 2
  commits: 0
plan_head_before: 2b13630c
commits: 0
plan_head_after: 2b13630c

tech-stack:
  added: []
  patterns:
    - "Run inline by the orchestrator (gsd-executor has no Claude-in-Chrome), as the plan routes"
    - "Radix Select: options picked by real click on screenshot coordinates or keyboard ArrowUp/Enter on the focused option; every selection confirmed by a DOM read before acting"

key-files:
  created: []
  modified: []

key-decisions:
  - "No server was started or restarted: both listeners were the orchestrator's own, already bound to futbold_demo, and PROBE_OK proved the :8080 backend serves D-117-14 on the first run"

requirements-completed: [IMPT-18]

duration: ~15 min
completed: 2026-10-07

coverage:
  - deliverable: "Live backend bound to futbold_demo and serving D-117-14"
    verification:
      - {kind: command, ref: "DATASOURCE_OK (pid 84446, SPRING_DATASOURCE_URL=...futbold_demo; backend 401, frontend 200)", status: pass}
      - {kind: command, ref: "PROBE_OK (status 400, exact CF reason; 0 Probe matches)", status: pass}
    human_judgment: false
  - deliverable: "WR-01 create-mode repro and attach-mode mismatch both show the 400 verbatim; nothing stored changes; E4 error + long-text"
    verification:
      - {kind: manual, ref: "Real Chrome: trigger texts, 8 MATCHED rows, paragraph text and widths below", status: pass}
      - {kind: command, ref: "UNCHANGED_OK (before/after fingerprint diff empty; 1323 still 1-3-2-3 with 2 imports; 0 Mismatch matches; backend/frontend clean)", status: pass}
    human_judgment: false
---

# Phase 117 Plan 06: Real-app proof of the D-117-14 refusal Summary

**In the real app, WR-01's forgotten-switch import and an attach-mode mismatch are both refused with D-117-14's message, verbatim, in the dialog's existing error paragraph. futbold_demo is unchanged.**

## Task 1: live backend serves D-117-14 (no browser)

Listeners at the start. Neither was started or restarted.

| Port | PID | Started | Command | Env |
|------|-----|---------|---------|-----|
| 8080 | 84446 | Wed Oct 7 11:26:16 2026 | `java -XX:TieredStopAtLevel=1 -cp /Users/jaime/workspace/futbold/backend/target/classes:...` (devtools) | `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo` |
| 5173 | 84370 | Wed Oct 7 11:26:15 2026 | `node .../frontend/node_modules/.bin/vite` | no VITE_ overrides |

- Real dev database (`futbold`) Flyway version, read-only: **15**. Nothing in this plan touched it.
- DATASOURCE_OK printed `backend up 401`, `frontend up 200`, `DATASOURCE_OK`.
- PROBE_OK printed this on the first run:

  ```
  status 400 error This CSV has minutes in its CF column, which only a 1-3-2-3 SubTime export has, but the formation is 1-2-1-2-2-1 — set the Formation picker to 1-3-2-3 and import again.
  PROBE_OK
  ```

## Task 2: browser (Claude-in-Chrome, desktop viewport 1728x963)

The before fingerprint was 10 rows. The relevant matches before:
- 10 `Formation Check Default`: 1-2-1-2-2-1, 1 import, 8 stats
- 11 `Formation Check 1323`: 1-3-2-3, 2 imports, 8 stats
- 12 `Formation Check Seven`: NULL, 1 import, 8 stats

**Attempt A (WR-01's accident).** Create mode, Tournament "Northgate Spring League".
- The Formation trigger read `1-2-1-2-2-1 (default)` and was left there.
- Uploaded the committed `backend/src/test/resources/csvimport/test-game-9v9-1323.csv` straight from the repo.
- All eight preview rows read MATCHED: Owen→Owen Marsh, Theo→Theo Blackwood, Adrian→Adrian Vale, Milo→Milo Hartley, Caspian→Caspian Reeve, Silas→Silas Orwin, Rowan→Rowan Pike, Jasper→Jasper Quinn.
- Opponent was set to "Formation Check Mismatch", then Confirm Import.
- Error paragraph (`p.text-destructive`), verbatim: `This CSV has minutes in its CB column, which only a 1-3-2-3 SubTime export has, but the formation is 1-2-1-2-2-1 — set the Formation picker to 1-3-2-3 and import again.`
- Paragraph scrollWidth 846, clientWidth 846. Dialog content scrollWidth 894, clientWidth 894. It wraps onto two lines, nothing is clipped, and nothing scrolls sideways.
- No "Import complete" step appeared. The footer still shows Back / Confirm Import.

**Attempt B (attach mismatch).** Attach mode, Match `Formation Check 1323 — 2026-09-26`.
- The Formation trigger opened on `1-3-2-3`, then was switched to `1-2-1-2-2-1 (default)`.
- Same file. All eight rows read MATCHED, then Confirm Import.
- Error paragraph, verbatim: the same text as Attempt A, character for character.
- Paragraph scrollWidth 846, clientWidth 846. Dialog content 894/894. No success step.

**UNCHANGED_OK** printed:
- The before/after fingerprint diff is empty.
- `|Formation Check 1323|1-3-2-3|2|` is still present.
- There are 0 `Formation Check Mismatch` matches.
- `git status --porcelain -- backend frontend` is empty.

`local/117-06-before.txt` and `local/117-06-after.txt` were deleted. The browser tab was closed. Both servers and futbold_demo were left in place for `/gsd-verify-work`.

## Deviations

- **Radix Select under automation (same class as 117-04 Deviation 3).**
  - The first Upload & Preview click in Attempt A was swallowed and needed a second click.
  - Between attempts, one attach-mode setup closed the dialog outright. It was reopened, and nothing had been submitted.
  - A JS pointer-event pick on the Match select did not register. A real click at the option's screenshot coordinates did.
  - The Formation select was switched by keyboard (ArrowUp, then Enter on the focused option).
  - The Chrome extension disconnected once during that keystroke. The state was re-read afterwards and confirmed `1-2-1-2-2-1 (default)` before upload.
  - Every selection was confirmed by a DOM read before acting. No product code is implicated.

## Self-Check: PASSED

- DATASOURCE_OK, PROBE_OK and UNCHANGED_OK all printed in this session.
- Both paragraph texts equal the plan's "Expected 400 text" exactly, and scrollWidth ≤ clientWidth in both.
- No repository file was changed apart from this SUMMARY.
