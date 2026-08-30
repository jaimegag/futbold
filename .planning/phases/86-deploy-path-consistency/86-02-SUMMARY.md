---
phase: 86-deploy-path-consistency
plan: 02
subsystem: ops
tags: [bash, gcloud, cloud-run, deploy-gate, ci-cd]

# Dependency graph
requires:
  - phase: 86-deploy-path-consistency
    provides: "86-01's confirm-target.test.sh line-budget accounting (editorial dependency only, per <wave_note> — no code overlap)"
provides:
  - "scripts/deploy-cloudrun.sh runs the OPS-17 origin gate (scripts/ci-verify-backend-origin.sh) unconditionally in a new section 5b, immediately before the frontend docker build — the only local-path point that can bake a wrong VITE_API_URL"
  - "PROJECT_ID/REGION/BACKEND_SERVICE/VITE_API_URL now exported in deploy-cloudrun.sh so the gate's child-process invocation can see them regardless of whether the caller exported them or sourced local/deploy.env"
  - "deploy-cloudrun-resolution.test.sh proves both the pass path (byte-identical golden capture, gate's two emitted lines pinned between backend push and frontend build) and the fail-closed path (stale VITE_API_URL aborts before any frontend image line appears in the capture log) — 41 assertions"
  - "docs/CLOUD-RUN-SETUP.md documents the gate on both paths, the new local prerequisites (gcloud beta component, run.domainmappings.list), and the fresh-project bootstrap procedure"
  - "2026-08-07 backend-origin-named-twice todo retired on the transitive-consistency argument, not a rename"
affects: [86-03-deploy-path-consistency, future-deploy-script-changes]

actuals:
  tokens: 5300
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Fail-closed by placement (Phase 85 D-03) applied to a second script: no flag/toggle/if guards the gate call, only its position in the file"
    - "Export-for-child-process pattern: a script's own section-2 defaulted variables must be explicitly `export`ed before invoking a value-checking child script via `bash`, since plain shell-variable assignment (even one sourced from a config file) is not visible across a process boundary"

key-files:
  created: []
  modified:
    - scripts/deploy-cloudrun.sh
    - scripts/ci-verify-backend-origin.sh
    - scripts/__tests__/deploy-cloudrun-resolution.test.sh
    - scripts/__tests__/README.md
    - docs/CLOUD-RUN-SETUP.md
    - .planning/todos/pending/2026-08-07-backend-origin-named-twice-across-deploy-paths.md
    - .planning/todos/completed/2026-08-07-backend-origin-named-twice-across-deploy-paths.md
    - .planning/phases/86-deploy-path-consistency/86-PATTERNS.md

key-decisions:
  - "D-12 implemented exactly as locked: gate call sits in new section 5b, between the backend docker push (line 88) and section 6's frontend docker build (line 126 post-change) — not before all builds. The section-5b comment states the scope-corrected rationale (points 1-3 of <d12_scope_correction>) and does NOT claim the backend Cloud Run service exists at that point; it does not (service creation is section 7's gcloud run deploy, after the frontend build)."
  - "Rule 3 fix: PROJECT_ID/REGION/BACKEND_SERVICE/VITE_API_URL explicitly exported in deploy-cloudrun.sh section 2, discovered necessary by Step A's own RED run (see Deviations) — a real correctness gap the plan's read_first notes did not anticipate, since CI supplies these as already-exported job env vars but the local script never did."
  - "D-05 criterion-1 transitive-consistency argument stated explicitly in three places: must_haves (inherited from plan), the retired todo's resolution note, and docs/CLOUD-RUN-SETUP.md's new A-7 paragraph — nothing compares BACKEND_URL against vars.VITE_API_URL directly; each path independently compares itself against gcloud."
  - "Neither BACKEND_URL nor VITE_API_URL renamed anywhere; deploy-cloudrun.sh:65's derivation is byte-identical to its pre-plan form (confirmed by direct comparison)."

requirements-completed: [OPS-17]

coverage:
  - id: D1
    description: "scripts/deploy-cloudrun.sh invokes the OPS-17 origin gate unconditionally, as a bare unchained statement, in a new section 5b immediately before the frontend docker build — no flag, no toggle, no conditional exists to skip it"
    requirement: "OPS-17"
    verification:
      - kind: unit
        ref: "scripts/__tests__/deploy-cloudrun-resolution.test.sh#golden run: emitted command lines are byte-identical to the pinned expected block (gate's two lines pinned between backend push and frontend build)"
        status: pass
      - kind: other
        ref: "bash -c gate-line-vs-frontend-build-line ordering check (gate=121 < frontend_build=126)"
        status: pass
    human_judgment: false
  - id: D2
    description: "A VITE_API_URL that matches no resolved backend origin aborts the local deploy before the frontend image is built (fail-closed proof); the backend image IS built by that point under D-12's placement, which is the correct, deliberately narrower claim"
    requirement: "OPS-17"
    verification:
      - kind: unit
        ref: "scripts/__tests__/deploy-cloudrun-resolution.test.sh#OPS-17: a VITE_API_URL matching no resolved backend origin aborts the local deploy"
        status: pass
      - kind: unit
        ref: "scripts/__tests__/deploy-cloudrun-resolution.test.sh#OPS-17: the frontend image was never built after the origin gate aborted"
        status: pass
    human_judgment: false
  - id: D3
    description: "docs/CLOUD-RUN-SETUP.md documents the gate on both paths (with the transitive-consistency argument), its new local prerequisites, and the fresh-project bootstrap note; the 2026-08-07 todo is retired with full reasoning; 86-PATTERNS.md's line citations and gate-placement note are corrected"
    requirement: "OPS-17"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/doc-links.test.sh"
        status: pass
      - kind: other
        ref: "grep -q run.domainmappings.list && grep -qi ci-verify-backend-origin docs/CLOUD-RUN-SETUP.md"
        status: pass
    human_judgment: false

duration: ~35min
completed: 2026-08-30
status: complete
---

# Phase 86 Plan 02: OPS-17 Cross-Path Origin Gate Summary

**`scripts/deploy-cloudrun.sh` now runs the same `ci-verify-backend-origin.sh` fail-closed gate CI already ran, unconditionally in a new section 5b immediately before the frontend Docker build — proven by a stubbed-`gcloud` golden capture (41 assertions) that pins both the pass path and the fail-closed abort, with the local script's own missing-export bug fixed along the way.**

## Performance

- **Duration:** ~35 min
- **Tasks:** 3 (all completed)
- **Files modified:** 8
- **Commits:** 3 task commits + this metadata commit

## Accomplishments

- `scripts/deploy-cloudrun.sh` gained a new section 5b — `bash "${SCRIPT_DIR}/ci-verify-backend-origin.sh"` as a bare unchained statement between the backend `docker push` and the frontend `docker build` — implementing D-12's locked placement exactly, with the section-5b comment stating the scope-corrected rationale from `<d12_scope_correction>` (the backend Cloud Run *service* is NOT yet created at this point; that happens at section 7's `gcloud run deploy`, after the frontend build).
- Found and fixed a real bug during Task 1 Step A's own RED run: the gate runs as a child `bash` process, but `REGION`, `BACKEND_SERVICE`, and `VITE_API_URL` are plain (non-exported) shell variables in `deploy-cloudrun.sh` — set either by defaults or by sourcing `local/deploy.env`, itself an un-exported source. Without `export`, the gate's own `: "${VAR:?...}"` preflight aborted on `REGION` unset, for the wrong reason. Fixed by adding `export PROJECT_ID REGION BACKEND_SERVICE VITE_API_URL` in section 2.
- `deploy-cloudrun-resolution.test.sh`'s `gcloud` stub gained a 2-line case branch resolving a synthetic backend origin (`STUB_BACKEND_ORIGIN`/`STUB_BACKEND_SERVICE`), `run_golden` accepts optional trailing overrides, the `[D-03]` precedence tree now copies the gate beside its subject copy (review finding 1), and the byte-identical golden capture is extended with the gate's two actual emitted lines in their real position.
- The fail-closed path is proven directly: a stale `VITE_API_URL` override exits non-zero and the capture log contains no frontend `docker build` line — explicitly NOT a "nothing was built" claim, since the backend image legitimately is built by that point under D-12.
- `docs/CLOUD-RUN-SETUP.md` §A-7 documents the gate on both paths (with the transitive-consistency argument stated explicitly), the new local-path prerequisites (`gcloud beta` component, `run.domainmappings.list`), and the fresh-project bootstrap procedure with an explicit warning against repointing `BACKEND_URL` at a `run.app` URL.
- The 2026-08-07 todo is retired to `.planning/todos/completed/` with a full resolution note; `86-PATTERNS.md`'s off-by-one line citations are corrected (`PROJECT_ID` 50, `REGION` 61, `BACKEND_SERVICE` 62, `VITE_API_URL` 65) and its gate-placement guidance updated to D-12's actual section 5b.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end tracer — the gate runs before the frontend build and the stubbed golden capture still passes** — `99f924e` (feat)
2. **Task 2: Prove the fail-closed path, then set the README figure from a real run** — `663f3c3` (test)
3. **Task 3: Document the gate, its new local prerequisites and the bootstrap procedure; retire the 2026-08-07 todo** — `f00e8e8` (docs)

## Files Created/Modified

- `scripts/deploy-cloudrun.sh` — new section 5b origin-gate call; explicit `export` of the four gate-consumed variables
- `scripts/ci-verify-backend-origin.sh` — comment-only: header citation repointed `pending/` → `completed/`
- `scripts/__tests__/deploy-cloudrun-resolution.test.sh` — stub case branch, `run_golden` override support, precedence-tree gate copy, extended golden block, OPS-17 fail-closed proof (net +8 lines)
- `scripts/__tests__/README.md` — assertion figure 39 → 41, stub description corrected
- `docs/CLOUD-RUN-SETUP.md` — §A-7 gained the gate documentation, local prerequisites, and bootstrap note
- `.planning/todos/pending/2026-08-07-backend-origin-named-twice-across-deploy-paths.md` → moved (git mv) to `.planning/todos/completed/`, with a resolution note appended
- `.planning/phases/86-deploy-path-consistency/86-PATTERNS.md` — line-citation and placement corrections

## Decisions Made

- D-12 implemented literally, including its scope correction: the section-5b comment states the gate does NOT depend on (and does not claim) the backend service already existing — it precedes only the ONE build that bakes `VITE_API_URL`.
- Rule 3 fix (exports) applied at section 2 rather than at the call site, so the fix covers every caller shape (shell-exported, `local/deploy.env`-sourced, or defaulted) uniformly, without adding any conditional to the gate invocation itself.
- The stale-origin proof was folded to 2 lines (`run_golden ...; assert_eq ...` on one line, `assert_not_contains ...` on the next, no section echo) per the plan's own fallback guidance, landing the suite's net delta at exactly +8 — the full allocation, zero lines to spare.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Gate invocation couldn't see REGION/BACKEND_SERVICE/VITE_API_URL — not exported**
- **Found during:** Task 1, Step A's post-edit RED run
- **Issue:** The gate runs as a separate `bash "${SCRIPT_DIR}/ci-verify-backend-origin.sh"` child process. `PROJECT_ID` happens to already be exported (it typically arrives via the caller's own `env`/shell export), but `REGION`, `BACKEND_SERVICE`, and `VITE_API_URL` are set inside `deploy-cloudrun.sh` itself (section 2 defaults, or `local/deploy.env`, which is `source`d without `export`) — plain shell-variable assignments are invisible across a process boundary. The first RED run aborted on `REGION: must export REGION` instead of the intended "zero candidate origins" failure.
- **Fix:** Added `export PROJECT_ID REGION BACKEND_SERVICE VITE_API_URL` immediately after section 2's defaults, with a comment explaining why (the gate is a child process; these four are the ones the gate consumes).
- **Files modified:** `scripts/deploy-cloudrun.sh`
- **Verification:** Re-ran the reproduction; the gate correctly reached its own resolution logic and produced the intended "No origin could be resolved... aborting" message and `exit 1` at gate line 120 — the RED output now matches the plan's expected reason.
- **Committed in:** `99f924e` (Task 1 commit)

**2. [Rule 1 - Bug in my own new comment text] Section-5b comment's literal "docker build" substring broke the plan's own line-ordering verify command**
- **Found during:** Task 1, running the plan's `<verify>` gate-vs-frontend-build ordering check
- **Issue:** My first draft of the section-5b comment used the phrase "frontend `docker build`" (quoting the plan's own prose). The plan's verify command computes the frontend build's line number via `grep -n "docker build" ... | sed -n 2p` — the SECOND match of the literal substring "docker build" in the file. My comment became that second match, so the check compared the gate's line against my own comment instead of the real build command, producing a false "gate is after the build" reading.
- **Fix:** Reworded the comment to say "frontend image build" instead of "frontend `docker build`" — same meaning, no literal substring collision. Re-ran the check: gate=121, frontend_build=126, correctly ordered.
- **Files modified:** `scripts/deploy-cloudrun.sh` (comment text only, no logic change)
- **Verification:** `grep -n "docker build" scripts/deploy-cloudrun.sh` now returns exactly the two real build commands (94, 126); the plan's own verify command passes.
- **Committed in:** `99f924e` (Task 1 commit)

**3. [Rule 1 - Bug in a plan `<verify>` command, environment-specific] Task 3's stale-citation sweep pattern assumed GNU-grep's "./" path prefix**
- **Found during:** Task 3's final `<verify>` — the literal command `grep -rn ... . | grep -v "/.planning/milestones/" | grep -v "/.planning/phases/"`
- **Issue:** On this macOS box (BSD grep), recursive search from `.` emits paths WITHOUT a leading `./` (e.g. `.planning/milestones/...`, not `./.planning/milestones/...`). The plan's exclusion patterns require a literal `/` immediately before `.planning`, so they never matched, and the literal command reported 10-11 "live stale citations" that were entirely inside `.planning/milestones/**` (2 archived files, expected/correct per the acceptance criteria) and this plan's own `86-02-PLAN.md` (referencing its own task's source/destination paths — not a live doc doc-links.test.sh even scans, since `.planning/phases/**` is outside its `SCAN_FILES` set).
- **Fix:** Did not modify the plan's `<verify>` command (out of scope; it's diagnostic prose, not shipped code). Instead verified the real property with an environment-correct exclusion (`grep -v '^\.planning/milestones/'` / `'^\.planning/phases/'`, no leading slash), which returns 0 hits. Independently confirmed `doc-links.test.sh`'s own `SCAN_FILES` construction does not include `.planning/phases/**` at all, so the acceptance criterion ("No live doc or script still cites the todos/pending/ path") is satisfied by construction, not just by this corrected grep.
- **Files modified:** None (verification-only).
- **Verification:** Corrected command run and returned 0; `bash scripts/__tests__/doc-links.test.sh` independently passes (6/6, self-count OK).
- **Impact:** No code or plan-required file changed for this deviation; it is a portability quirk in one diagnostic command (BSD vs GNU grep path-prefix behavior), not a defect in the shipped fix. Documented so a future reader on this same box isn't confused by the literal command's output.

---

**Total deviations:** 3 auto-fixed (1 blocking-issue bug in new code, 1 self-inflicted verify-command collision in new code, 1 pre-existing-shape false-negative in a plan `<verify>` command unrelated to shipped behavior). **Impact:** All three found and closed before commit; no shipped behavior regressed. Deviation 1 is the only one with real correctness weight — without it, the gate would abort locally on every run with a misleading "REGION unset" message instead of doing its job.

## Issues Encountered

None beyond the deviations above.

## Verification Evidence

**Step A tracer RED (observed after adding the gate call, before Deviation 1's export fix — this is the FIRST red, showing the wrong-reason failure the deviation fixes):**
```
Resolved deploy target:
  ...
/Users/jaime/workspace/futbold/scripts/ci-verify-backend-origin.sh: line 27: REGION: must export REGION before running this script (D-13)
RC=1
```

**Step A tracer RED, correct reason (after the export fix, still before the stub's case branch existed — this is the plan-intended RED):**
```
Domain mappings lookup (metadata.name, spec.routeName):


Backend service run.app URL: 

Candidate origins for futbold-backend:
  (none)

No origin could be resolved for futbold-backend in us-central1 — service is unresolvable, aborting.
RC=1
```
Direct evidence the gate is fail-closed on an unresolvable origin: the stub's stdout was empty, `CANDIDATES` assembled to zero, and the gate took its `exit 1` at gate line 120 — exactly as the plan predicted.

**The gate's two emitted command lines, captured verbatim (including `printf %q` escaping), in their actual position — between the backend `docker push` and the frontend `docker build`:**
```
gcloud beta run domain-mappings list --region=us-central1 --project=synth-project --format=value\(metadata.name\,spec.routeName\)
gcloud run services describe futbold-backend --region=us-central1 --project=synth-project --platform=managed --format=value\(status.url\)
```
This is the exact shape predicted by the plan (domain-mappings list first, then services describe; `--region`, `--project`, `--platform=managed`, escaped `--format=value(...)`), reconciled and pinned directly from a real run rather than hand-written.

**Both `[D-03]` precedence assertions still pass after the gate `cp` fix (review finding 1):**
```
PASS: D-03 (a): config-file-only run exits 0
PASS: D-03 (a): resolved target uses the config file's project id
PASS: D-03 (b): shell-export-plus-config-file run exits 0
PASS: D-03 (b): resolved target uses the shell-exported project id, not the config file's
PASS: D-03 (b): resolved Project ID line does not show the config file's value
```

**Assertion-count accounting (no numeric prediction, per review finding 5 — accounted entry-by-entry after the fact):**
- Baseline (86-01-era, this suite untouched by 86-01): 39
- Task 1: 0 new assertions (stub/precedence/golden changes are infrastructure for existing assertions, not new ones)
- Task 2: 2 new assertions (`OPS-17: a VITE_API_URL matching no resolved backend origin aborts the local deploy`; `OPS-17: the frontend image was never built after the origin gate aborted`)
- Total: 39 + 0 + 2 = **41**, matching the observed run exactly (`Results: 41 passed, 0 failed`). README figure set from this real run.

**Backend image IS built before the gate aborts under D-12's placement — stated explicitly, not a gap.** `VITE_API_URL` is consumed only at the frontend `docker build`'s `--build-arg`; the backend build/push happen unconditionally before the gate runs. The `OPS-17: the frontend image was never built...` assertion is deliberately scoped to "frontend image", not "nothing was built" — a "nothing was built" assertion would be false and would go red, since the capture log for the stale-origin run legitimately contains `gcloud config set project`, both backend `docker build`/`docker push` lines, and the gate's own two `gcloud` lookups, before the abort.

**`<d12_scope_correction>` finding, and how the residual is answered:** D-12's originally-recorded rationale ("at line 93 the backend service has just been created by the preceding docker build/deploy") is factually wrong for this script — the backend Cloud Run *service* is created by `gcloud run deploy "${BACKEND_SERVICE}"` at section 7 (post-change line ~136), which runs AFTER the frontend build the gate now guards. So on a genuinely fresh project, the gate's `services describe` still fails and the script still aborts before the frontend build — the bootstrap gap is narrowed (the preflight, the resolved-target echo, `gcloud config set project`, and the backend build+push all now succeed before the gate fires, where a pre-everything placement would have blocked them too), not eliminated. The residual is answered by a documented one-time procedure in `docs/CLOUD-RUN-SETUP.md` §A-7 — create the backend service once directly, then run the script normally — never by a conditional in the gate or the caller.

**`OPS-17/adjacency` and `OPS-17/ordering` — explicit non-applicability, stated per the plan's instruction:** the gate compares one expected origin against a candidate set for string equality after a single trailing-slash strip. There is no merge/collide/separate semantic (the candidate set is either the RUN_URL, zero or more domain-mapping matches, or both — but "matching" is a boolean membership test, not a merge that could produce an adjacency artifact) and no tie among equal-comparing elements whose output order could be observed (the loop takes the FIRST matching candidate and stops; a second matching candidate, if one could exist, would never be reached or reported). No assertion was added for either, on purpose — both were surfaced explicitly rather than silently skipped.

**Corrected `86-PATTERNS.md` line citations:** `PROJECT_ID` required at line 50 (was cited as 51), `REGION` defaulted at line 61 (was 60), `BACKEND_SERVICE` at line 62 (was 61), `VITE_API_URL` at line 65 (was 64) — all re-verified directly against the file at the time of this plan's execution. The pattern map's gate-placement suggestion (previously "immediately after section 3 (derived values) and BEFORE section 4's resolved-target echo") is corrected to D-12's actual section 5b, immediately before section 6's frontend build.

**Measured `scripts/__tests__/*.sh` total and this plan's delta against its +8 allocation:**
- Pre-plan baseline (post-86-01): 6008 lines
- Post-Task-1 (stub case branch, precedence-tree `cp`+comment, golden heredoc extension — all in-place edits elsewhere at zero net cost): 6014 lines (+6)
- Post-Task-2 (2-line fail-closed proof, folded per the plan's own fallback guidance): 6016 lines (+8)
- Task 3 touched no file under `scripts/__tests__/`, so the final total is **6016**, exactly this plan's full +8 allocation with zero lines to spare — leaving 86-03 its own independent +3.

**Full 12-suite green sweep, run after all three tasks:** `ci-classify-backend-failure.test.sh` (23), `ci-verify-backend-origin.test.sh` (29, unchanged), `ci-wiring.test.sh` (40, unaffected), `confirm-target.test.sh` (141, unaffected by this plan), `csv-cleanup.test.sh` (13), `db-import-local.test.sh` (4), `db-migration.integration.test.sh` (57), `deploy-cloudrun-resolution.test.sh` (41), `doc-links.test.sh` (6, passes after the todo move), `failsafe-binding.test.sh` (33), `identity-scrub.test.sh` (45), `seed-demo.test.sh` (48) — all exit 0, all self-count OK.

**`git diff` on `scripts/ci-verify-backend-origin.sh` shows a comment-only change** — one line, the header citation repointed from `.planning/todos/pending/...` to `.planning/todos/completed/...`. No executable line touched.

**Line 65's derivation (`VITE_API_URL="${VITE_API_URL:-${BACKEND_URL}}"`) is byte-identical** to its pre-plan form — confirmed by direct read; the only change to that region of the file is the new `export` line inserted after it, which does not alter line 65 itself.

**Working tree left clean of test mutation:** `git status --short` returns empty after each commit; nothing under `scripts/__tests__/` or `scripts/deploy-cloudrun.sh` / `.github/workflows/ci-cloudrun.yml` was left dirty.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- OPS-17 is closed: a hostname change applied to only the local `BACKEND_URL` or only CI's `vars.VITE_API_URL` can no longer produce a working-looking deploy on that path — both now abort before the frontend image is built when their value doesn't match what `gcloud` reports.
- Neither `BACKEND_URL` nor `VITE_API_URL` was renamed; the gate script's executable logic is unchanged (comment-only diff, confirmed).
- Named residuals R-86-02-a (no separate empty-`BACKEND_URL` assertion — already covered by the existing `run_missing` loop), R-86-02-b (no line-number ordering assertion — the byte-identical golden diff is a stronger proof), and R-86-02-c (no suite coverage of the fresh-project bootstrap path — answered by documentation, not code) stand as recorded in the plan; none block 86-03.
- Line budget: this plan used its full +8 allocation with zero lines to spare (6008 → 6016). 86-03's own +3 allocation is untouched by this plan and remains available (6016 + 3 = 6019, the exact ceiling).
- Ready for 86-03 (`ci-wiring.test.sh` / RUN-06 min-instances parity), independent of this plan's changes.

## Self-Check: PASSED

All key files confirmed present on disk (7 modified source/doc files + the moved todo + this SUMMARY); all 3 task commits (`99f924e`, `663f3c3`, `f00e8e8`) confirmed present in `git log --oneline --all`.
