---
phase: 119-residuals-paydown
plan: 02
subsystem: docs
tags: [readme, ci, docs]

requires: []
provides:
  - README frontend paragraph naming what CI's test-frontend runs and what the local build adds (DOC-26)
affects: [readme]

actuals:
  tokens: 120
  tasks: 1
  commits: 1

tech-stack:
  added: []
  patterns: []

key-files:
  created: []
  modified:
    - README.md

key-decisions:
  - "Kept the README command (stricter than CI) and added one clause naming both deploy paths, with no workflow change (D-07)"

patterns-established: []

requirements-completed: [DOC-26]

coverage:
  - id: D1
    description: "README's frontend paragraph states CI's test-frontend runs only tsc -b, lint and unit tests, and that the Vite bundle is first built in the deploy-time frontend Docker image build on both Cloud Run and Railway"
    requirement: DOC-26
    verification:
      - kind: other
        ref: "bash scripts/__tests__/doc-links.test.sh in a clean throwaway worktree (Results: 6 passed, 0 failed)"
        status: pass
      - kind: other
        ref: "119-02 verify commands 3 and 4 (README content and one-hunk scope)"
        status: pass
    human_judgment: false

duration: 0min
completed: 2026-10-08
status: complete
---

# Phase 119 Plan 02: README vs CI test-frontend Summary

**README's frontend command is unchanged and now says CI's `test-frontend` runs only type-check, lint and unit tests, and that the Vite bundle is first built in the deploy-time Docker image on both Cloud Run and Railway.**

Phase base: `832ce3a76c0af0e4e18becf1c872518cd2300254`

## Performance

- **Duration:** 0 min
- **Completed:** 2026-10-08
- **Tasks:** 1
- **Files modified:** 1

## CI claim evidence (verbatim)

All seven outputs below were captured before the edit. None contradicts the planning-time observation: the two test-frontend jobs are identical and build no bundle, and both deploy paths build `frontend/Dockerfile`.

```
### ci-cloudrun.yml test-frontend
  test-frontend:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: frontend
    steps:
      - uses: actions/checkout@v5
      - name: Set up Node 24
        uses: actions/setup-node@v5
        with:
          node-version: '24'
          cache: npm
          cache-dependency-path: frontend/package-lock.json
      - name: Install dependencies
        run: npm ci
      # frontend/tsconfig.json is solution-style (files: [] + references): only build mode (-b)
      # follows the references, plain tsc checks zero files. Same command as `npm run build`.
      - name: Type-check
        run: npx tsc -b
      - name: Lint
        run: npm run lint
      - name: Unit tests
        run: npm test

### ci-railway.yml test-frontend
  test-frontend:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: frontend
    steps:
      - uses: actions/checkout@v5
      - name: Set up Node 24
        uses: actions/setup-node@v5
        with:
          node-version: '24'
          cache: npm
          cache-dependency-path: frontend/package-lock.json
      - name: Install dependencies
        run: npm ci
      # frontend/tsconfig.json is solution-style (files: [] + references): only build mode (-b)
      # follows the references, plain tsc checks zero files. Same command as `npm run build`.
      - name: Type-check
        run: npx tsc -b
      - name: Lint
        run: npm run lint
      - name: Unit tests
        run: npm test

### diff
diff exit: 0
### Dockerfile
14:RUN npm run build
### Build frontend image
201:      - name: Build frontend image
202-        run: |
203-          docker build --platform linux/amd64 \
204-            --build-arg VITE_API_URL="${{ env.VITE_API_URL }}" \
205-            --build-arg VITE_TEAM_NAME="${{ vars.VITE_TEAM_NAME }}" \
206-            --build-arg VITE_TEAM_LOGO_URL="${{ vars.VITE_TEAM_LOGO_URL }}" \
207-            --build-arg VITE_CARD_TEMPLATE_URL="${{ vars.VITE_CARD_TEMPLATE_URL }}" \
208-            -t ${{ env.REPO }}/frontend:latest \
209-            frontend/
### railway up
136:        run: railway up --service frontend --detach
### RAILWAY-SETUP
65-   - Connected Repo: `futbold`
66-   - Root Directory: `frontend`
67:   - Builder: Dockerfile (Railway auto-detects `frontend/Dockerfile`)
### package.json build
8:    "build": "tsc -b && vite build",
```

## README clause as committed

> `build` runs `tsc -b` (the same type-check as CI's Type-check step) and then the Vite production build, and `test` is a one-shot Vitest run; CI's `test-frontend` job runs only the type-check (`npx tsc -b`), lint and the unit tests, and the Vite production bundle is first built when `frontend/Dockerfile` builds the frontend Docker image at deploy time (in the Cloud Run deploy job's `docker build`, and on Railway's builder after the Railway job's `railway up`), so running `build` locally catches a bundle error before a deploy does.

## Gate

Clean-worktree doc-links (`git stash create`, detached worktree, run before the commit):

```
Results: 6 passed, 0 failed
  self-count OK: doc-links.test.sh — 6 == README
=== DOC-LINKS PASSED ===
```

Exit 0. No-worktree-left check: `git worktree list` shows only the main worktree (1 line).

## Task Commits

1. **Task 1: README clause** - `ae794a66` (docs)

```
ae794a66 docs(119-02): say what README's frontend build adds over CI's test-frontend (DOC-26)
 README.md | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
```

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## Next Phase Readiness

Ready for 119-03.
