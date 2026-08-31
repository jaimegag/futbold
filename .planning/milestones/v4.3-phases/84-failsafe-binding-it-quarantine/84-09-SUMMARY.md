---
phase: 84-failsafe-binding-it-quarantine
plan: 09
subsystem: testing
tags: [bash, yq, xml-parsing, yaml-parsing, ci-guard, maven, github-actions]

# Dependency graph
requires:
  - phase: 84-08
    provides: CLAUDE.md reconciled with the guard's real evidence, plus a green final sweep (49/21/52/6)
provides:
  - "require_parser(), pom_json(), workflow_json(), pom_anchor_ok(), pom_binding_offenders(), and
     workflow_gate_offenders() in scripts/__tests__/failsafe-binding.test.sh — the D-08 parser spine,
     path-parameterized so 84-11's bypass corpus exercises the same shipped functions against fixtures"
  - "Both open bypasses (pom-relocate-trailing-comment, wf-or-true / ; exit 0) closed by parsing
     backend/pom.xml and the two workflow files with mikefarah yq v4 instead of line/regex matching"
  - "yq preflight (\"Verify psql, pg_dump and yq are on PATH\") at the top of test-scripts in both
     CI workflows, so a missing parser fails loudly before any suite runs"
  - "README.md's failsafe-binding.test.sh subsection and Prerequisites section describe the parser
     requirement; ci-wiring.test.sh's [D-14] parity confirmed at the new observed count (50)"
affects: [84-10, 84-11, 84-12, 84-13]

# Actuals (#2632)
actuals:
  tokens: 6162
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: ["mikefarah yq v4 (brew install yq) — new hard dev/CI prerequisite for failsafe-binding.test.sh"]
  patterns:
    - "Path-parameterized offender functions (pom_binding_offenders <path> [json], workflow_gate_offenders
       <path> [json]) that accept an optional pre-parsed document to avoid re-invoking yq per assertion,
       while still being callable with just a path — the shape 84-11's fixture corpus needs."
    - "A non-vacuity anchor (pom_anchor_ok) asserted before any parsed verdict is trusted, because
       yq -p=xml returns null at exit 0 on malformed/truncated XML rather than erroring."
    - "Exact whole-line comparison (trim + string equality) against a pinned literal, rather than a
       head- or tail-anchored regex, to close an exit-code-laundering append without needing to
       enumerate the append spellings in advance."

key-files:
  created: []
  modified:
    - scripts/__tests__/failsafe-binding.test.sh
    - scripts/__tests__/README.md
    - .github/workflows/ci-cloudrun.yml
    - .github/workflows/ci-railway.yml

key-decisions:
  - "pom_binding_offenders and workflow_gate_offenders take an optional second (pre-parsed JSON)
     argument, defaulting to parsing the path themselves when omitted. This lets the live check
     reuse the anchor-checked document (no second yq invocation) while keeping the functions
     callable with just a path for 84-11's fixture corpus — the plan's required signature."
  - "Only the ONE assertion each function's rule replaces was migrated (pom plugin-membership;
     workflow verify-line exactness), per the plan's explicit tracer scope. The old
     strip_xml_comments()/extract_build_plugins() text extractors were kept in place — they still
     back the not-yet-migrated goal-binding/failIfNoTests/classesDirectory/version assertions (3-7)
     and the still-grep-based skip-flag/profile/permissions checks, which 84-10 migrates next."
  - "workflow_gate_offenders reads the maven step's run: scalar via yq's default (YAML-ish, unquoted)
     output rather than -o=json for the per-line comparison, since a quoted JSON string would need
     unescaping before the exact-line comparison could work; -o=json is used only for the initial
     XML/YAML-to-JSON conversion (pom_json/workflow_json), per the plan's WARN-suppression rationale."

patterns-established: []

requirements-completed: [TEST-07, TEST-08]

coverage:
  - id: D1
    description: "The two currently-open bypasses (pom-relocate-trailing-comment, wf-or-true / ; exit 0)
      are closed by parsing backend/pom.xml and both workflow files with mikefarah yq v4 instead of
      line/regex matching — proven RED-on-mutation and GREEN-on-revert against the live tree."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "pom-relocate-trailing-comment mutation: Results: 49 passed, 1 failed (see Bypass Proofs below); revert: Results: 50 passed, 0 failed"
        status: pass
      - kind: other
        ref: "wf-or-true mutation on ci-cloudrun.yml: Results: 49 passed, 1 failed; ; exit 0 mutation: Results: 49 passed, 1 failed; both reverts: Results: 50 passed, 0 failed"
        status: pass
    human_judgment: false
  - id: D2
    description: "An absent or wrong-flavour yq is RED in every environment (no CI conditional, no skip
      branch), and a malformed/truncated pom is caught by the non-vacuity anchor rather than silently
      reporting a clean parse."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "Absent yq, CI unset: exit=1, FATAL naming brew install yq. Absent yq, CI=true: exit=1, identical FATAL. Truncated-but-well-formed pom fed to pom_binding_offenders directly: OFFENDER pom-anchor-failed / SUMMARY offenders=1 (see Bypass Proofs below)"
        status: pass
    human_judgment: false
  - id: D3
    description: "yq's output flag is pinned explicitly (-o=json on every XML/YAML-to-JSON parse) so no
      format-autodetect WARN can pollute captured assertion output, and both workflows' test-scripts job
      verifies yq is on PATH at the top of the job, before any suite runs."
    requirement: "TEST-07"
    verification:
      - kind: other
        ref: "Full suite run captured to file and grepped for WARN/level=: no stray warnings found; Results: 50 passed, 0 failed. Both workflows' test-scripts step (yq --version) confirmed present via yq parse of the workflow files themselves."
        status: pass
    human_judgment: false
  - id: D4
    description: "README and ci-wiring.test.sh's [D-14] parity are updated in the same commits as the
      count change, and both test-backend job blocks remain byte-identical after the workflow edits."
    requirement: "TEST-07"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/ci-wiring.test.sh — Results: 52 passed, 0 failed, including the [D-14] failsafe-binding.test.sh parity PASS line. diff of extracted test-backend job blocks: empty (identical)."
        status: pass
    human_judgment: false
---

# Phase 84 Plan 09: D-08 Parser Spine (Tracer) Summary

**Replaced the pom plugin-membership and workflow verify-line decisions in `failsafe-binding.test.sh` with real structural parses via mikefarah `yq` v4, closing both bypasses reproduced in `84-VERIFICATION.md` by construction rather than by one more grep pattern.**

## Performance

- **Duration:** ~25 min
- **Started:** 2026-08-27T03:54:00Z
- **Completed:** 2026-08-27T04:20:00Z
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments

- Added `require_parser()` (no `CI` conditional, no skip branch — an absent or wrong-flavour `yq` is RED in every environment), `pom_json()`/`workflow_json()` (always pin `-o=json` to suppress the format-autodetect WARN), `pom_anchor_ok()` (the non-vacuity anchor guarding against `yq -p=xml`'s null-at-exit-0 behavior on malformed/truncated XML), and the two path-parameterized verdict functions `pom_binding_offenders()`/`workflow_gate_offenders()`, each carrying exactly one rule per the plan's tracer scope.
- Closed `pom-relocate-trailing-comment`: the Failsafe plugin-membership decision (declared under `<build><plugins>`, not `<pluginManagement>`) is now decided by parsing `.project.build.plugins.plugin` with yq, which is structurally immune to a same-line XML comment on the `<pluginManagement>` boundary tag — the exact thing that defeated the predecessor's `strip_xml_comments()`/`extract_build_plugins()` awk pipeline.
- Closed `wf-or-true` (and its `; exit 0` sibling): the CI-invocation decision now requires an exact, both-ends-anchored, whole-trimmed-line match of the pinned maven verify command inside the parsed `run:` scalar — a trailing `|| true` or `; exit 0` changes the trimmed line and is rejected without the suite needing to know either spelling in advance.
- Extended the existing psql/pg_dump PATH-verification step in both workflows' `test-scripts` job to also check `yq --version`, renamed to name all three tools, so a missing parser fails loudly at the top of the job.
- Rewrote the `failsafe-binding.test.sh` README subsection and the Prerequisites section to describe the parser requirement, updated the quoted assertion count (49 → 50), and reconfirmed `ci-wiring.test.sh`'s `[D-14]` parity.

## Task Commits

1. **Task 1: End-to-end parsed verdict — one pom path and one workflow path, both open bypasses closed** - `6e5290b` (feat)
2. **Task 2: Make the parser's absence visible at the top of the CI job, in both workflows** - `90ce31d` (feat)
3. **Task 3: Bookkeeping and a full DB-free gate sweep on the tracer state** - `ce8c7f5` (docs)

## Files Created/Modified

- `scripts/__tests__/failsafe-binding.test.sh` — added the D-08 parser spine (6 new functions), rewired the pom-membership and workflow-verify-line assertions onto them; all other assertions (goal bindings, `failIfNoTests`, `classesDirectory`, skip-flags, `SPRING_PROFILES_ACTIVE`, permissions, D-05/D-06 wiring) intentionally left on their current text-based implementation per the plan's tracer scope — 84-10 migrates the rest.
- `.github/workflows/ci-cloudrun.yml` / `.github/workflows/ci-railway.yml` — renamed "Verify psql and pg_dump are on PATH" to "Verify psql, pg_dump and yq are on PATH", added `yq --version` and an explanatory comment. `test-backend` untouched in both files; both jobs' `test-backend` blocks confirmed byte-identical after the edit.
- `scripts/__tests__/README.md` — failsafe-binding.test.sh subsection rewritten to state the parser requirement; Prerequisites section restructured from "one suite has any prerequisite" to "two suites carry a hard prerequisite" with the yq install route named; assertion count corrected to 50.

## Bypass Proofs (RED-on-mutation, GREEN-on-revert)

All mutations applied directly to the live tree, observed, then reverted; `git diff --exit-code` confirmed clean after each revert.

**`pom-relocate-trailing-comment`** — Failsafe `<plugin>` relocated into `<build><pluginManagement> <!-- version pins only, binds nothing --> <plugins>...` in `backend/pom.xml`:
```
        OFFENDER pom-failsafe-not-under-plugins: maven-failsafe-plugin is not present exactly once
        under .project.build.plugins in backend/pom.xml (found 0 in the parsed document) — an entry
        reachable only under <pluginManagement> pins a version and binds nothing
  FAIL: [binding] Failsafe is declared under <build><plugins> (lifecycle-bound), not <pluginManagement>
        — decided by parsing backend/pom.xml with yq (D-08), not by line/regex matching
Results: 49 passed, 1 failed
```
Reverted: `Results: 50 passed, 0 failed`.

**`wf-or-true`** — ` || true` appended after the `tee` on the maven line in `.github/workflows/ci-cloudrun.yml`:
```
        OFFENDER wf-verify-line-mismatch: .github/workflows/ci-cloudrun.yml test-backend maven step's
        run: scalar has no line exactly matching the pinned verify command (both ends anchored) — a
        trailing operator after tee would silently change what the deploy gate actually checks
  FAIL: [ci] .github/workflows/ci-cloudrun.yml test-backend runs the EXACT verify line, with nothing
        appended — decided by parsing the maven step's run: scalar with yq (D-08)
Results: 49 passed, 1 failed
```
Reverted: `Results: 50 passed, 0 failed`. The `; exit 0` spelling (same line, different suffix) reproduced identically: `Results: 49 passed, 1 failed`, reverting to `Results: 50 passed, 0 failed`.

**Absent parser, both environments** — `PATH` set so `yq` does not resolve:
```
--- CI unset ---
exit=1
FATAL: yq (mikefarah v4) is not on PATH.
  ... Install it: brew install yq   (macOS)
  It is preinstalled on ubuntu-latest ...

--- CI=true ---
exit=1
FATAL: yq (mikefarah v4) is not on PATH.
  ... (identical message)
```
Both RED, both name the install route — no environment-conditional skip.

**Mangled pom (anchor proof)** — a well-formed-but-truncated `pom.xml` (missing the entire `<build>` section, so `spring-boot-maven-plugin` is absent even though `artifactId` survives) fed directly to `pom_binding_offenders` (via a sourced copy of the same function definitions, run against a scratch fixture, never `backend/pom.xml` itself):
```
pom_anchor_ok: FAIL (expected)
--- pom_binding_offenders on truncated fixture (no pre-parsed doc) ---
OFFENDER pom-anchor-failed: parsed <fixture path> does not carry the expected artifactId=futbold /
spring-boot-maven-plugin anchor — treated as mangled rather than a trustworthy clean parse
SUMMARY offenders=1
```
This proves the anchor fires as a distinct, named failure mode (`pom-anchor-failed`) rather than the membership rule silently reporting `offenders=0` on a document with nothing to find.

## Final DB-Free Sweep

| Suite | Result |
|---|---|
| `ci-wiring.test.sh` | `Results: 52 passed, 0 failed` (includes `[D-14]` parity PASS for failsafe-binding.test.sh at the new count) |
| `failsafe-binding.test.sh` | `Results: 50 passed, 0 failed` |
| `doc-links.test.sh` | `Results: 6 passed, 0 failed` |
| `ci-classify-backend-failure.test.sh` | `Results: 21 passed, 0 failed` |

`git diff --exit-code` clean at the end of the sweep. `test-backend` job blocks of both workflow files confirmed byte-identical (`diff` of the two extractions: empty).

## Decisions Made

See `key-decisions` in frontmatter.

## Deviations from Plan

None — plan executed exactly as written. The plan's own instruction to leave a "mixed state" (some pom/workflow assertions parsed, most still text-based) was followed deliberately, not as a shortfall.

## Issues Encountered

None.

## User Setup Required

**External prerequisite, not a code change:** `mikefarah yq v4` must be on `PATH` for this suite to run — a new hard dev prerequisite (`brew install yq` locally; preinstalled on `ubuntu-latest`, and now verified explicitly at the top of both workflows' `test-scripts` job). No `.env`/secret/dashboard configuration involved, so no `USER-SETUP.md` was generated.

## Next Phase Readiness

- The D-08 parser spine (`require_parser`, `pom_json`, `workflow_json`, `pom_anchor_ok`, `pom_binding_offenders`, `workflow_gate_offenders`) is in place and proven end-to-end on one rule per layer — 84-10 migrates the remaining ~13 pom/workflow assertions onto the same functions, adding one rule at a time to each.
- `pom_binding_offenders`/`workflow_gate_offenders`'s path-parameterized signature (accepting a path, with an optional pre-parsed-JSON second argument) is ready for 84-11's fixture corpus to exercise directly.
- Per the plan's explicit prohibition, this plan did **not** flip the Phase 84 ROADMAP checkbox, ROADMAP Criterion 2's MET/NOT MET verdict, or any REQUIREMENTS.md TEST-07/08/09 status — confirmed unchanged after this plan's commits (`grep -n "Phase 84" .planning/ROADMAP.md` still shows `[ ]`; `TEST-07`/`TEST-08`/`TEST-09` still show `Gaps Found`). Those transitions belong to `/gsd-verify-work` re-verification after 84-10..84-13 complete the migration.

## Self-Check: PASSED

- `[ -f scripts/__tests__/failsafe-binding.test.sh ]` — FOUND
- `[ -f .github/workflows/ci-cloudrun.yml ]` — FOUND
- `[ -f .github/workflows/ci-railway.yml ]` — FOUND
- `[ -f scripts/__tests__/README.md ]` — FOUND
- `git log --oneline --all | grep -q 6e5290b` — FOUND
- `git log --oneline --all | grep -q 90ce31d` — FOUND
- `git log --oneline --all | grep -q ce8c7f5` — FOUND
- Re-ran plan-level `<verification>`: all four bullets hold (parsed decisions for pom/workflow; both bypasses closed and reverted cleanly; absent-parser RED under both `CI` states; mangled pom caught via anchor; README/`[D-14]` parity; all four DB-free suites green).

---
*Phase: 84-failsafe-binding-it-quarantine*
*Completed: 2026-08-27*
