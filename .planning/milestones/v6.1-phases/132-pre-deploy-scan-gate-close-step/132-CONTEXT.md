# Phase 132: Pre-Deploy Scan Gate & Close Step - Context

**Gathered:** 2026-10-29
**Status:** Ready for planning

<domain>
## Phase Boundary

Two deliverables (SEC-02, SEC-03):

1. **SEC-02:** a trivy scan job in `.github/workflows/ci-cloudrun.yml` (and, per D-09, in
   `ci-railway.yml`) that scans backend Maven deps, the frontend npm lockfile and both runtime images
   on every deploy run; `deploy` lists it in `needs`, so a red scan means no deploy. The threshold is
   shown to bite once (red on a target carrying a finding at the threshold, green on the current
   tree), and a real `workflow_dispatch` of Cloud Run CI/CD on a runner goes green and deploys.
2. **SEC-03:** CLAUDE.md's milestone-close procedure gains a scan step (command, pass condition,
   where the result is recorded), and MILESTONES.md states the security-posture line every entry
   carries; v6.1's own entry is the first to record one.

Not in scope: secret and misconfig scanners (Phase 129 D-03, vuln only), base-image pinning,
Dependabot/Renovate, Spring Boot 4, a guard suite over the scan job's shape.

**Starting state that drives the decisions:** run as "HIGH/CRITICAL with a fix available", the current
tree is RED, not green. Three findings were triaged not-affected in Phases 130/131 but still list a
fix: `org.springframework:spring-webmvc` 6.2.19 CVE-2026-47884 and CVE-2026-47890 (CRITICAL; only OSS
fix is 7.0.9 = Spring 7 / Boot 4; present in both backend-deps and backend-image), and the shadcn
dev-only nested `zod` 3.25.76 CVE-2023-54404 (HIGH, fix only on 4.x). The exception mechanism
(D-02) is what makes the gate start green.

</domain>

<decisions>
## Implementation Decisions

### Threshold & exceptions
- **D-01:** The gate is red on any **HIGH or CRITICAL finding with a fix available**:
  `--severity HIGH,CRITICAL --ignore-unfixed`, vuln scanner only (`--scanners vuln`, as Phase 129
  D-03). No-fix-upstream findings never block a deploy; they are seen at the milestone-close scan.
- **D-02:** Triaged not-affected findings are let through by a committed **`.trivyignore.yaml`**
  (trivy's YAML ignore format), one entry per finding, each **scoped to its CVE ID and the package**
  (purl/paths, so the same CVE in a different package, or a new CVE in the same package, still goes
  red), with a `statement` carrying the not-affected reason. Seed entries are the three findings
  above, reasons taken from `130-RESCAN.md` and `131-RESCAN.md` (summarised, not re-derived).
  Researcher confirms the exact scoping keys trivy 0.76.1 honours for Maven (pom and jar) and npm
  findings, and that one entry covers webmvc in both the pom and the image target.
- **D-03:** Ignore entries carry **no expiry** (`expired_at` not used). Deploys must never go red
  because a date passed with nothing changed; the milestone-close scan (D-11) re-reviews every
  entry instead.
- **D-04:** The lockfile target **includes dev dependencies** (`--include-dev-deps`), matching how
  Phases 129–131 scanned and triaged; dev tooling runs on the CI runner. The dev zod copy is one
  ignore entry.

### What the gate scans
- **D-05:** Four targets, same as the Phase 129–131 records: `backend/pom.xml` (never `backend/`,
  so stale `target/`/`uploads/` jars are not walked), `frontend/package-lock.json` (never
  `frontend/`), and the backend and frontend images built from the repo Dockerfiles.
- **D-06:** The scan job **builds its own images** (`docker build --pull`, neutral local tags, never
  pushed) and scans them; the `deploy` job keeps building and pushing as today. The accepted gap is
  a floating base republished in the minutes between the two builds. The frontend image's build
  args only change the bundle, not packages, so the scan job need not carry the `VITE_*` vars.
- **D-07:** trivy is installed by **downloading the pinned 0.76.1 release tarball and verifying its
  sha256** before running it. No third-party trivy action (aquasecurity's actions had tags hijacked
  in a 2026 supply-chain incident). The pinned version and digest live in one place (the D-10
  script). — **Reversibility:** reversible — a version bump is a two-value edit.
- **D-08:** The vulnerability DB and Java DB are **downloaded fresh on every run, no cache**. A
  failed DB fetch fails the job, never skips it, and the job output says which of
  "found something at the threshold" and "could not run (scanner/DB error)" happened (roadmap scope
  note). Researcher confirms how to separate the two (e.g. a distinct `--exit-code` for findings vs
  trivy's error exit).

### Railway parity
- **D-09:** **The same scan job goes into `ci-railway.yml`**, and its `deploy` needs it, keeping the
  "identical job set, a restart needs no repo change" promise in CLAUDE.md. `failsafe-binding`'s
  rule that `deploy.needs` equals the set of all other jobs then stays green in both workflows by
  construction. CLAUDE.md wording that names the job set (`test-backend` / `test-frontend` /
  `test-scripts`) is updated to include the scan job.

### Close step & posture line
- **D-10:** One shared script, **`scripts/security-scan.sh`**, holds the trivy pin and checksum, the
  four targets, the threshold and the ignore file. The CI job and the milestone-close step both run
  it, so a local pass means the same as a CI pass. It is not a `*.test.sh`, so `ci-wiring.test.sh`'s
  on-disk suite-set check is unaffected; no new test suite is written for it (calibration rule 5 —
  the CI job fails loudly).
- **D-11:** At milestone close the script is run locally; **a red scan blocks the close** until each
  finding is fixed or triaged into `.trivyignore.yaml` with a reason (rule 2(b)), and every
  existing ignore entry is re-reviewed against current code (removed if the fix is now reachable
  within the current majors). The step goes into CLAUDE.md's "Close procedure" with the command,
  this pass condition and where the result is recorded (MILESTONES.md, D-12).
- **D-12:** Each MILESTONES.md entry carries **one posture line**, counts plus versions, e.g.
  `**Security posture:** trivy 0.76.1, DB 2026-10-29 — 0 fixable HIGH/CRITICAL; 3 accepted not-affected (.trivyignore.yaml); 2 unfixed HIGH/CRITICAL`.
  No JSON is committed at close, and nothing new lands at the top level of `.planning/`, so no
  classification row is needed (close procedure step 6). MILESTONES.md states the line is required
  per entry; v6.1's entry is the first to carry it.

### Claude's Discretion
- The one-time red-check method for success criterion 2 (e.g. a scratch copy with the webmvc
  ignore entry removed, or a target carrying a known fixable HIGH), done locally and recorded in
  the plan SUMMARY. Not a committed guard.
- Step layout inside the scan job, job name, whether the four targets run as one script call or
  four steps, and runner disk/time handling for two image builds.
- Whether the script prints a short summary table per target on red.
- Exact wording of the CLAUDE.md step and the MILESTONES.md rule text.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements & roadmap
- `.planning/ROADMAP.md` § "Phase 132: Pre-Deploy Scan Gate & Close Step" — success criteria and scope notes (guard sizing, fail-not-skip, archive-policy re-run)
- `.planning/REQUIREMENTS.md` — SEC-02, SEC-03

### Prior scan records (targets, commands, dispositions, ignore reasons)
- `.planning/phases/129-security-baseline-review-policy/129-CONTEXT.md` — D-03 vuln-only, dispositions, target choice
- `.planning/phases/129-security-baseline-review-policy/129-SCAN-BASELINE.md` — baseline format and trivy invocations
- `.planning/phases/130-backend-upgrade/130-RESCAN.md` — backend commands; webmvc not-affected reasons (CVE-2026-47884, CVE-2026-47890)
- `.planning/phases/131-frontend-upgrade-node-wording/131-RESCAN.md` — frontend commands (`--include-dev-deps`); dev zod not-affected reason (CVE-2023-54404)
- `.planning/phases/130-backend-upgrade/130-trivy-backend-deps.json`, `130-trivy-backend-image.json`, `.planning/phases/131-frontend-upgrade-node-wording/131-trivy-frontend-lockfile.json`, `131-trivy-frontend-image.json` — the current-tree findings the ignore file must match

### CI and guards
- `.github/workflows/ci-cloudrun.yml` — live deploy workflow; `deploy.needs` currently `[test-backend, test-frontend, test-scripts]`
- `.github/workflows/ci-railway.yml` — paused workflow that gets the same job (D-09)
- `scripts/__tests__/failsafe-binding.test.sh` — `deploy.needs` must equal all other jobs; workflow nodes pinned; must stay green
- `scripts/__tests__/ci-wiring.test.sh` — suite-set and step-name parity between workflows; must stay green
- `scripts/__tests__/archive-policy.test.sh` — reads CLAUDE.md's close procedure; re-run after the CLAUDE.md edit
- `scripts/__tests__/doc-links.test.sh` — any new path cited in live docs must resolve

### Policy
- `CLAUDE.md` § "Testing & Verification → Calibration" — rules 1, 2, 5 bound this phase's guard work
- `CLAUDE.md` § "Planning Directory Archive Policy → Close procedure" — where the D-11 step goes
- `.planning/MILESTONES.md` — where the D-12 rule and v6.1's first posture line go

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Phase 130/131 RESCAN "Commands" blocks: the exact trivy invocations per target, run from the repo
  root with relative paths. The script reuses them minus `--skip-db-update` and `--format json`.
- `test-scripts` job's "Verify … on PATH" preflight step: the existing pattern for failing loudly
  on a missing tool.

### Established Patterns
- Every CI job is gated by `deploy.needs`; failsafe-binding enforces needs = all other jobs, so
  the new job must be added to `needs` in both workflows in the same commit.
- `workflow_dispatch` runs the remote workflow, so the workflow change is pushed before the
  dispatch, and a green dispatch also deploys (memory: workflow-dispatch-runs-remote-not-local).
- Base image tags stay floating (Phase 130 D-08); the runtime-stage `apk upgrade` lines in both
  Dockerfiles exist and must stay.

### Integration Points
- New: `scripts/security-scan.sh`, `.trivyignore.yaml` (repo root), a scan job in both workflows.
- Edited: `deploy.needs` in both workflows, CLAUDE.md (job-set wording + close step),
  MILESTONES.md (posture-line rule).

</code_context>

<specifics>
## Specific Ideas

- Posture line example (D-12):
  `**Security posture:** trivy 0.76.1, DB 2026-10-29 — 0 fixable HIGH/CRITICAL; 3 accepted not-affected (.trivyignore.yaml); 2 unfixed HIGH/CRITICAL`
- The job's red output must say "found something" vs "could not run" in plain words.

</specifics>

<deferred>
## Deferred Ideas

- trivy secret and misconfig scanners (Dockerfile non-root `USER` etc.) — carried from Phase 129, later milestone.
- Deploying the exact scanned image bytes (artifact hand-off between jobs) — considered, rejected for D-06; revisit only if base drift between builds ever bites.

### Reviewed Todos (not folded)
- `2026-10-28-confirm-railway-billing-shows-no-plan.md` — manual operator check; REQUIREMENTS.md lists it out of scope.
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — gsd-core monitor; REQUIREMENTS.md lists it out of scope.

</deferred>

---

*Phase: 132-pre-deploy-scan-gate-close-step*
*Context gathered: 2026-10-29*
