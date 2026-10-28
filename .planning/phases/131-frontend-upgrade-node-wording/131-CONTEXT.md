# Phase 131: Frontend Upgrade & Node Wording - Context

**Gathered:** 2026-10-27
**Status:** Ready for planning

<domain>
## Phase Boundary

The frontend's npm dependencies move to their latest release within their current majors, and the
`node:24-alpine` (build) and `nginx:alpine` (runtime) base images are confirmed current. The CLAUDE.md
frontend gate (`npm run lint && npm run test && npm run build`) is green. A rescan of the npm lockfile
and the rebuilt frontend image shows no fixable HIGH/CRITICAL finding left untriaged. The built bundle
is checked in a real browser at desktop width and at 390px. The README's Node prerequisite leads with
24, using ranges re-derived from the upgraded toolchain. The phase ends with one push and Cloud Run
dispatch, followed by a live check (DEP-03, DOC-31).

Out of scope: `backend/` (Phase 130 is done and live), major-version bumps with no CVE behind them,
the pre-deploy scan gate (Phase 132), and schema changes (V19 stays free).

</domain>

<decisions>
## Implementation Decisions

### Bump breadth
- **D-01:** Every **direct** dependency in `frontend/package.json` goes to its **latest release within
  its current major**, read from `npm outdated`'s "Wanted" column on the day the phase runs. This
  includes deps with no CVE behind them; it is the same rule as Phase 130 D-04. At discussion time
  that meant, for example: react/react-dom 19.3.x, @tanstack/react-query 5.105.x, react-router-dom
  7.18.x, zod 4.6.x, vite 7.3.x, vitest 4.1.x, radix-ui 1.8.x, tailwindcss 4.3.x and
  react-hook-form 7.91.x. TypeScript keeps its `~5.9` tilde, because TypeScript minors are not semver.
- **D-02:** **Raise the declared floors** in `package.json` to the newly installed versions, so the
  manifest records the minimum fixed version (zod at or above 4.6.6, react-router-dom at or above the
  version that fixes CVE-2026-53669) and agrees with the lockfile. Raising floors on a lockfile-only
  update is not enough.
- **D-03:** **Refresh transitives as far as their parents' ranges allow.** A full-lockfile refresh
  moves the dev-only rows (hono, undici, fast-uri, @modelcontextprotocol/sdk, brace-expansion and the
  others) for free. **Add no `overrides`.** A transitive that a parent's range pins to an old line
  (e.g. brace-expansion 1.x under minimatch 3) keeps its not-affected disposition. The dev-only rule's
  evidence is re-checked: the lockfile `dev` flag, plus no import under `frontend/src` outside tests.
- **D-04:** **Majors stay out unless a CVE forces one.** Excluded at discussion time, with no CVE
  behind them: eslint/@eslint/js 10, vite 8, vitest 5, TypeScript 7, lucide-react 1.x,
  @tanstack/react-table 9, shadcn 4, @hookform/resolvers 6, @vitejs/plugin-react 6,
  @testing-library/jest-dom 7, globals 17, eslint-plugin-react-refresh 0.5, and @types/node 26
  (@types/node stays on 24 to match the runtime). If the rescan shows a **runtime** (non-dev) fixable
  HIGH/CRITICAL that only a major reaches, the executor raises a checkpoint before taking that major.
  Any major that does land names the CVE that forced it (success criterion 2).
  — **Reversibility:** costly — a major bump can touch many call sites, which is why it is
  checkpointed rather than taken silently.
- **D-05:** **When a bump reds the gate:** fix the code if the change is small. If the fix needs a
  real refactor and the package is not a CVE row (zod, react-router-dom), hold that package back one
  version and record the reason in the SUMMARY. CVE rows are never held back. No test is ever deleted,
  skipped or weakened to get green (success criterion 1).

### Rescan and base images (carried forward from Phase 130)
- **D-06:** The rescan goes into a **new `131-RESCAN.md`** in the Phase 131 directory. The rescan
  trivy JSON is committed beside it, one file per target (`131-trivy-frontend-lockfile.json`,
  `131-trivy-frontend-image.json`), and diffed against Phase 129's
  `129-trivy-frontend-lockfile.json` / `129-trivy-frontend-image.json`. Phase 129's triage rules
  (R1–R3, the dev-only rule, the carrier rule) apply unchanged. `129-SCAN-BASELINE.md` stays a frozen
  baseline and is not edited. Mirror Phase 129's trivy commands (`--scanners vuln`,
  `--include-dev-deps` for the lockfile) so the JSON diffs cleanly.
- **D-07:** **Floating tags stay** (Phase 130 D-08). `node:24-alpine` and `nginx:alpine` are not
  pinned. Success criterion 2's "bumped or confirmed current" is met as *confirmed current*: rebuild
  the image locally with `--pull` under a neutral tag that is never pushed (Phase 129 D-07 style),
  record the resolved digests in `131-RESCAN.md` next to Phase 129's, and show the DEP-03
  `brotli-libs` HIGH (CVE-2026-111497) is gone.

### Real-browser check (success criterion 3)
- **D-08:** **Target: `vite preview` of the built `dist`**, served against the local backend on
  :8080 and the local dev database. `vite preview` inherits `server.proxy`, so `/api` reaches the
  backend. This is the same `dist` the nginx image ships. The dev servers on :8080/:5173 are usually
  this session's own background shells: restart them in place and never build a parallel stack.
- **D-09:** **Capture a pre-upgrade baseline first, before any bump.** Run the same six surfaces
  (login, `/roster`, `/matches` with one match opened, `/stats`, `/cards`, and a token player view
  `/players/:id?token=`) at desktop width and at 390px on the current build. Record every console
  error and warning. After the upgrade, run the same matrix and diff it against the baseline. "No new
  console errors" means nothing appears that the baseline did not have. Layout breakage is judged
  visually: no horizontal page scroll at 390px, no overlapping or clipped content that the baseline
  did not show.
- **D-10:** **Claude-in-Chrome drives the check**, takes a screenshot per surface and width, and reads
  the console. The user spot-checks the screenshots in UAT. Never click a button that opens a native
  `confirm()` (deactivate, delete and the others listed in CLAUDE.md § API Conventions), because it
  freezes the automation.
- **D-11:** **The token comes from an existing local player, read-only.** Read one active player's
  token from the local dev database and open `/players/:id?token=`. Nothing is written.

### Node range derivation (DOC-31)
- **D-12:** **Derive the ranges by intersecting every `engines.node`** in the upgraded
  `frontend/package-lock.json`, dev dependencies included, because a contributor runs `npm ci`, the
  tests and the build. The SUMMARY quotes the binding packages and their ranges, so the README
  sentence can be traced to them.
- **D-13:** **Follow the engines, not the Node release calendar.** If the intersection still admits
  20.19+, the README lists it, even though Node 20 reached end-of-life on 2026-04-30. The README
  describes what works. The same applies to 21 and 23: they are listed as unsupported only if the
  intersection excludes them, and the engine-range reason is kept.
- **D-14:** **The README follows the toolchain.** If the derived floors differ from DOC-31's
  "20.19+ / 22.13+", the README states the derived ranges, and DOC-31 in `.planning/REQUIREMENTS.md`
  plus success criterion 4 in `.planning/ROADMAP.md` get a cheap prose fix to match. The README is
  the **last edit in the phase** (ROADMAP scope note), so the ranges are read after every bump has
  landed. The shape is a bolded **Node.js 24** (what CI and the frontend image use), then the
  also-supported ranges, then the unsupported versions with the engine-range reason.

### Deploy and live check (success criterion 5)
- **D-15:** **One push and one dispatch, at the end of the phase**, as its final plan. Push `main` and
  dispatch `Cloud Run CI/CD` from the interactive session; the push policy pre-authorizes this (only
  `main` and tags). The dispatch takes no inputs and redeploys both services. That is expected and
  harmless, since the backend is unchanged from Phase 130's live revision.
  — **Reversibility:** costly — a bad deploy is undone by a revert commit and a second dispatch, not
  by a local undo.
- **D-16:** **The live check covers all six surfaces at desktop width only**, plus a console read:
  login, `/roster`, `/matches` with one match opened, `/stats`, `/cards`, and a token link. The 390px
  check was already proven locally on the same `dist`. It is read-only: no edits and no `confirm()`
  buttons. **Claude-in-Chrome drives it in the user's own Chrome session.** The user logs in to prod
  once if no session exists, and supplies a live token link (by opening a player view or pasting a
  link). Claude never handles the prod password.

### Carried forward (not re-discussed)
- **D-17:** **The frontend gate is run explicitly, not assumed** (CLAUDE.md § Testing &
  Verification): `cd frontend && npm run lint && npm run test && npm run build`. Known local flake:
  the full `vitest run` is flaky under default parallelism on this machine. If a failure looks like a
  flake, re-run with `--no-file-parallelism` or per feature to get the true result, and never mark the
  gate passed on a red run. No `backend/` change, so `mvn` is not required.
- **D-18:** Found defects (review findings, UAT issues) are fixed in this phase by default, per
  CLAUDE.md calibration rule 2(b). The failure-mode register stays short (rule 4), because the phase
  takes no untrusted external input.
- **D-19:** The folded todo (below) does not close itself, because a phase that goes through UAT never
  runs `close_phase_todos`. At phase close, `git mv` it from `.planning/todos/pending/` to
  `.planning/todos/completed/` by hand.

### Claude's Discretion
- Exactly which versions are "latest in major". Read them from the registry on the day the phase
  runs, and record them in the SUMMARY.
- How the work splits into plans, apart from the fixed order: baseline browser capture, then bumps,
  then the gate, then the image rebuild and rescan, then the post-upgrade browser check, then the
  README (last edit), then deploy and the live check.
- Where the browser-check record lives: one file in the phase directory, e.g.
  `131-BROWSER-CHECK.md`, holding the baseline and the post-upgrade results. Screenshots go to the
  session scratchpad, never the repo root.
- The order in which bumps land (all at once or grouped) and how commits are split.

### Folded Todos
- **"Lead the README's Node.js prerequisite with 24, list 20.19+/22.13+ as also supported"**
  (`.planning/todos/pending/2026-10-24-readme-node-24-primary-prerequisite.md`, `resolves_phase:
  131`). This is the source of DOC-31. README § Prerequisites (line 47 at discussion time) currently
  bolds the minimum floors and puts 24 in a trailing clause. The rewrite is shaped by D-12 to D-14,
  and the todo is closed by hand per D-19.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase 129 scan baseline (the worklist this phase consumes)
- `.planning/phases/129-security-baseline-review-policy/129-SCAN-BASELINE.md`: the triage rules
  (§ "Triage rules": R1–R3, carrier rule, dev-only rule, grouping), the base-image digests
  (§ "Base images"), the commands (§ "Commands"), the `frontend-lockfile` and `frontend-image`
  target sections, and § "Worklist" → "DEP-03", which holds this phase's fix rows (brotli-libs, zod,
  react-router) and its optional not-affected-but-fixable list.
- `.planning/phases/129-security-baseline-review-policy/129-trivy-frontend-lockfile.json`: the
  baseline the lockfile rescan diffs against.
- `.planning/phases/129-security-baseline-review-policy/129-trivy-frontend-image.json`: the
  baseline the image rescan diffs against.
- `.planning/phases/129-security-baseline-review-policy/129-CONTEXT.md`: D-02 (three
  dispositions), D-04 (reachability-sketch reasons), D-07 (local neutral image tags, digests
  recorded, never pushed).

### Phase 130 precedent
- `.planning/phases/130-backend-upgrade/130-CONTEXT.md`: D-03 (rescan record shape), D-04 (latest
  in major), D-08 (floating tags), D-09 (end-of-phase deploy).
- `.planning/phases/130-backend-upgrade/130-RESCAN.md`: the worked example of a rescan record to
  mirror.

### Requirements and roadmap
- `.planning/ROADMAP.md` § "Phase 131: Frontend Upgrade & Node Wording": goal, success criteria 1–5
  and scope notes. Criterion 4 may get the prose edit named in D-14.
- `.planning/REQUIREMENTS.md`: DEP-03 and DOC-31. DOC-31 may get the prose edit named in D-14.
- `.planning/todos/pending/2026-10-24-readme-node-24-primary-prerequisite.md`: the folded todo.

### Build, test and deploy
- `frontend/package.json`, `frontend/package-lock.json`: what gets bumped (D-01 to D-03), and the
  `engines` source for D-12.
- `frontend/Dockerfile`: the floating `node:24-alpine` / `nginx:alpine` tags (D-07).
- `frontend/vite.config.ts`: the `/api` proxy that `vite preview` inherits (D-08).
- `README.md` § Prerequisites: the Node line rewritten last (D-14).
- `.github/workflows/ci-cloudrun.yml`: the live deploy dispatched in D-15, with `node-version: '24'`
  in `test-frontend`.
- `.github/workflows/ci-railway.yml`: also `node-version: '24'`. It is paused and is not
  dispatched.
- `CLAUDE.md` § "Testing & Verification" (the frontend gate, calibration rules 1, 2(b) and 4),
  § "API Conventions" (the native `confirm()` that blocks browser automation), and § "UI Components"
  (jsdom cannot observe layout, so verify in a real browser).

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Phase 129's trivy commands (`129-SCAN-BASELINE.md` § "Commands") can be reused for the rescan.
- `130-RESCAN.md` is a ready template for the rescan record's shape.

### Established Patterns
- `frontend/nginx.conf` serves `dist` statically with gzip only. It has no `/api` proxy, because the
  bundle calls the backend through `VITE_API_URL`.
- shadcn (dev-only CLI) is what pulls most dev-only findings into the lockfile (the
  @modelcontextprotocol/sdk, hono, express and body-parser chain). They are not bundled into `dist`.
- zod 3.25.76 sits in the lockfile as a dev-only transitive next to the runtime zod 4.x. Its only fix
  is on the 4.x line, so it stays not-affected under the dev-only rule.

### Integration Points
- The Cloud Run deploy builds `frontend/Dockerfile` on a fresh runner, so floating tags resolve fresh
  on every deploy.
- `test-frontend` in both workflows runs the same type-check, lint and unit-test suite as the local
  gate.

</code_context>

<specifics>
## Specific Ideas

- The pre-upgrade console baseline exists so that "no new console errors" can be checked. Capture it
  before touching `package.json`.
- The live check deliberately reuses the local six-surface list at desktop width only. 390px was
  proven on the same `dist` locally.

</specifics>

<deferred>
## Deferred Ideas

- Majors with no CVE behind them (eslint 10, vite 8, vitest 5, TypeScript 7, lucide-react 1.x,
  @tanstack/react-table 9, shadcn 4, @hookform/resolvers 6, @vitejs/plugin-react 6, jest-dom 7,
  globals 17). Each is its own migration; revisit them in a future dependency milestone.
- `overrides` to force parent-pinned dev-only transitives (rejected by D-03). Reconsider only if
  Phase 132's gate threshold ever counts dev-only rows.
- Base-image pinning plus automated bumps (Dependabot/Renovate), rejected for now as in Phase 130
  D-08.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: the gsd-core monitor. It is out
  of v6.1 scope per REQUIREMENTS.md and matched on keywords only.
- `2026-10-28-confirm-railway-billing-shows-no-plan.md`: a manual ops check, dated 2026-10-28, out
  of v6.1 scope per REQUIREMENTS.md.

</deferred>

---

*Phase: 131-frontend-upgrade-node-wording*
*Context gathered: 2026-10-27*
