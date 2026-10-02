---
phase: quick-261002-0rt
plan: 01
subsystem: ci-docs
tags: [ci, typescript, readme, docs]
status: complete
milestone_context: "v5.7 — after the v5.7 milestone audit (tech_debt), before the v5.7 close"
requirements: [DOC-21, DOC-22, DOC-23]
key-files:
  modified:
    - .github/workflows/ci-cloudrun.yml
    - .github/workflows/ci-railway.yml
    - README.md
    - CLAUDE.md
actuals:
  tokens: 6000
  tasks: 2
  commits: 2
plan_head_before: 53a8ce64
plan_head_after: 046f22b0c15469b81de1dca5aac0fe24c2b1c526
---

# Quick 261002-0rt: v5.7 audit tech debt (CI type-check + README prose) Summary

CI's frontend Type-check step now runs `npx tsc -b` in both workflows (it previously checked zero files), and README/CLAUDE.md prose findings WR-01..WR-05 and IN-01..IN-03 from `113-REVIEW.md` are fixed.

## Commits

- `6b156903` fix(quick-261002-0rt): CI frontend type-check follows tsconfig references (tsc -b)
- `046f22b0` docs(quick-261002-0rt): fix README Testing/Prerequisites/Deploy prose and CLAUDE.md migration note

## Task 1: CI Type-check (WR-01 defect)

Old step was `npx tsc --noEmit`; `frontend/tsconfig.json` is solution-style (`files: []` + references) so it checked nothing. Both workflows now have `run: npx tsc -b` (step name `Type-check` unchanged; a short identical YAML comment added above it). Lines 66-71 of the two files are byte-identical.

Evidence:
- `npx tsc -b --listFiles | grep -c '/frontend/src/'` = **102**; old command `npx tsc --noEmit --listFilesOnly | wc -l` = **0**.
- Red-check in a throwaway worktree (deliberate `export const probeBad: number = "x";` appended to `src/main.tsx`): old command exit **0**; `npx tsc -b` exit **2** with `src/main.tsx(15,14): error TS2322`. Worktree removed; `git worktree list` shows main only.
- `failsafe-binding.test.sh`: 31 passed, 0 failed. `ci-wiring.test.sh`: 41 passed, 0 failed.
- Frontend gate: `npm run lint` clean (no output errors); `npm run test`: 46 test files passed, 590 tests passed (parallel run, no flake observed, so no `--no-file-parallelism` rerun needed); `npm run build` succeeded (`tsc -b && vite build`, built in 2.06s; chunk-size warning only).

## Task 2: README / CLAUDE.md prose

- WR-01: "Run each block from the repository root"; frontend block is a subshell; `build` described as `tsc -b` + Vite build.
- WR-02: backend `mvn -B test` / `mvn -B verify` as subshells.
- WR-03: scripts loop wrapped in a subshell with `rc` accumulation and `FAILED: <suite>` output; sentence notes non-zero exit and that the DB-migration suite prints SKIPPED locally without Docker (hard-fails only under `CI=true`). Scratch check with a failing and a passing suite: printed `FAILED: scripts/__tests__/a.test.sh`, status 1; scratch dir deleted.
- WR-04: Node line now "20.19+ or 22.13+", 24 recommended, 21/23 unsupported ("required by Vite 7" dropped).
- WR-05: R2 bullet warns local-filesystem photos are wiped on every redeploy on Cloud Run/Railway.
- IN-01: Stats bullet says "one or more tournaments, one or more seasons, or all time".
- IN-02: DB-MIGRATION bullet reworded to "copy data between Railway and Cloud SQL, or from either into a local Postgres".
- IN-03: CLAUDE.md Database bullet names V13's `squad_size` backfill; "V16 is the next migration" kept.
- `doc-links.test.sh`: 6 passed, 0 failed (working-tree run valid: no new repo-relative path citations).

## Deviations from Plan

None - plan executed exactly as written. (The plan said to confirm the old command with `--listFilesOnly`; the actual old command in the workflows was `npx tsc --noEmit`, so that exact form was measured.)

## Named Residuals

(a) The workflow change is unproven on a real runner until the next push plus `workflow_dispatch` (T-q0rt-03, accepted); nothing was pushed.
(b) DOC-23's "V16 is the next migration" figure is kept by requirement and must be updated with the next migration.
(c) Observation, not fixed: `tsconfig.app.json` excludes `*.test.ts(x)`, so test files are type-checked neither locally nor in CI.
(d) README's frontend command also runs `vite build`, which CI runs only in the deploy job's Docker build.

No stubs introduced. No new threat surface.

## Self-Check: PASSED

Both commits exist (`6b156903`, `046f22b0`); modified files present; worktree list shows main only; `git status --porcelain` shows only untracked `.planning/quick/`.
