# Phase 129: Security Baseline & Review Policy - Context

**Gathered:** 2026-10-24
**Status:** Ready for planning

<domain>
## Phase Boundary

Measure and record the app's exposure. Change nothing that the measurement covers. Three outputs, in this order:

1. **DOC-32**: CLAUDE.md calibration rule 2 is split in two. The one-round limit still bounds new guards and hardening. Found defects (WR/IN review findings, UAT issues) are fixed in the current plan by default, and carrying one needs a written reason. This lands first so it governs this phase's own review.
2. **SEC-01**: a trivy baseline over four targets: backend Maven deps, the frontend npm lockfile, and the backend and frontend runtime images built from the repo's Dockerfiles. Every finding is recorded and triaged into a worklist that Phases 130 and 131 consume.
3. **SEC-04**: a SEED-001 assessment. GCP identity values are inventoried in HEAD and in history, scrub options are compared, and a written go/no-go closes it. No history rewrite: every pre-phase commit keeps its hash.

Not in this phase: fixing any finding (that is Phases 130 and 131), adding a CI scan job (Phase 132), or executing any scrub (a future milestone).

</domain>

<decisions>
## Implementation Decisions

### Triage bar & scanners (SEC-01)
- **D-01:** Every finding of every severity is recorded. CRITICAL and HIGH findings each get their own disposition and reason. LOW and MEDIUM findings may be grouped by package or by image layer under one shared disposition. Nothing is left untriaged.
- **D-02:** There are three dispositions, not two:
  - **fix**: names DEP-01, DEP-02 or DEP-03 as the carrier.
  - **not-affected**: comes with a written reason.
  - **no-fix-upstream**: accepted and rechecked on rescan. Use it when trivy reports no fixed-in version.

  SEC-01's text says "fix or not-affected-with-reason", so the plan should make the matching cheap prose edit to SEC-01 in `.planning/REQUIREMENTS.md`. That is the requirement text only; the traceability Status cell stays an enum, per CLAUDE.md. Phase 132's threshold ("with a fix available") leaves these findings out by construction.
- **D-03:** Run trivy's vulnerability scanner only (`--scanners vuln`). Secret and misconfig scanning are out of v6.1 scope, and the secret scanner would overlap SEC-04 and flag the synthetic identity-scrub fixtures.
- **D-04:** A not-affected reason is a reachability sketch of one or two sentences that says why. Examples: a build-stage-only package that is absent from the runtime image, a vulnerable code path the app never calls, or a component that isn't used. No exploit analysis.

### Scan record shape (SEC-01)
- **D-05:** The record is committed in the phase directory:
  - `129-SCAN-BASELINE.md` holds the triage tables.
  - Trivy's full JSON output for each of the four targets is committed beside it, one file per target.

  Later rescans in Phases 130, 131 and 132 diff against this JSON. Nothing is placed at the top level of `.planning/`, because that would trigger the classification-table row and `archive-policy.test.sh`.
- **D-06:** The markdown has one section per target, in this order: backend deps, frontend lockfile, backend image, frontend image. Each section has a findings table with severity, package, installed version, fixed-in version, CVE/ID and disposition. A closing **worklist** groups every `fix` row by carrier (DEP-01, DEP-02, DEP-03), so Phases 130 and 131 each read one list. A header names the trivy version (0.76.1 is installed; record what actually ran), the vuln-DB timestamp and the scan date.
- **D-07:** Images are built locally from `backend/Dockerfile` and `frontend/Dockerfile` at HEAD, then scanned. They are not pulled from Artifact Registry, so no gcloud auth is needed and no registry path enters the record. Give the local images neutral tags, for example `futbold-backend:baseline`. The record writes down the base image **digest** each floating tag resolved to (`eclipse-temurin:21-jre-alpine`, `nginx:alpine`), so the baseline can be reproduced.

### SEED-001 inventory (SEC-04)
- **D-08:** The assessment document carries **labels only, never real values**. Values appear as PROJECT_ID, PROJECT_NUMBER, SA_<role>, SQL_INSTANCE, AR_PATH and so on. The re-runnable commands read the real values from an untracked file under `local/` (gitignored, line 31 of `.gitignore`), for example `local/seed-001-values.txt`. The doc says how to recreate that file. It adds no new tracked place where the values live. Raw command output that would echo values goes to the scratchpad, never to the phase directory. — **Reversibility:** one-way — committing a real value into the doc adds it to history, and only a history rewrite would undo that.
- **D-09:** "History" means `git log --all`, which covers local branches, remote-tracking refs and every tag (42 tags at discussion time). This matches SEED-001's 2026-08-22 baseline: 97 commits for the project id and 23 for the project number. Re-measure and show both figures side by side; don't trust the old ones. Per value, report the count of HEAD files plus their paths, and the count of history commits.
- **D-10:** GitHub-side surfaces that a rewrite cannot reach are **listed but not measured**, one line each: Actions run logs, issue/PR text, release notes. Measurement stays local and read-only.
- **D-11:** The value set is SEED-001's five classes (project id, project number, SA addresses, Cloud SQL instance name, AR path), **plus any other GCP identifier discovered** while grepping, for example a Cloud Run service URL hash or a bucket name. Each discovered identifier gets its own labelled row.

### SEED-001 go/no-go framing (SEC-04)
- **D-12:** The go/no-go answers a conditional question: *"If the repo goes public (a listed Future Requirement), which remedy, and is it a go?"* The output is a chosen option plus a precondition list, so a later milestone can execute it without re-deciding. Concluding "no-go: going public is fine as-is" is a valid outcome if that is where the comparison lands.
- **D-13:** The comparison covers the four options alone (history rewrite, SA rotation, fresh project, do nothing) and also realistic combinations, for example SA rotation with history left alone. The go/no-go names one option or one combination.
- **D-14:** Each option is scored on three things. **Cost** is rough operator hours for one person. **Breakage** is what it breaks: SHAs, tags and clones for a rewrite; the deploy pipeline, secrets and GitHub vars for a fresh project; IAM bindings for rotation. **Reversibility** gets its own column. No dollar estimates, except a fresh project's billing setup if one applies.

### DOC-32 (not discussed: success criterion 5 fully specifies it)
- **D-15:** Rule 2 is reworded as two parts: the guard/hardening round limit, and fixing found defects by default. The cheap-prose-fix exemption and the NAMED RESIDUALS wording must not contradict the new defect clause. The user memory `feedback-milestone-clean-slate.md` already states the defect-fix default and needs no change.

### Claude's Discretion
- Exact file names for the per-target JSON and the SEED-001 assessment doc. Suggestion: `129-SEED-001-ASSESSMENT.md`.
- The trivy invocation details (`fs` vs `repo` for the lockfiles, `image` for the builds), and whether LOW/MEDIUM rows are grouped by package or by layer.
- Whether the `.planning/seeds/SEED-001-*.md` file gets a one-line pointer to the assessment. It must stay `dormant`, because Phase 133 closes the PROJECT.md bullet against the go/no-go.
- The failure-mode register stays short (calibration rule 4). The phase takes no untrusted external input.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase scope
- `.planning/ROADMAP.md` § "Phase 129: Security Baseline & Review Policy": goal, success criteria 1–5, scope notes (order DOC-32 → SEC-01 → SEC-04, record kept inside the phase dir)
- `.planning/REQUIREMENTS.md`: SEC-01, SEC-04, DOC-32 (plus DEP-01/02/03, the worklist carriers)
- `.planning/PROJECT.md` § "Current Milestone: v6.1": target features

### Scan targets
- `backend/Dockerfile`: runtime stage `eclipse-temurin:21-jre-alpine`, build stage `maven:3-eclipse-temurin-21-alpine`
- `frontend/Dockerfile`: runtime stage `nginx:alpine`, build stage `node:24-alpine`
- `backend/pom.xml`: Maven dependency set (Spring Boot 3.4.3 parent)
- `frontend/package-lock.json`: npm dependency set

### SEED-001
- `.planning/seeds/SEED-001-gcp-identity-history-scrub.md`: value classes, the 2026-08-22 baseline (97 and 23 commits), why a file scrub is not a fix, rotation and fresh-project alternatives
- `.planning/milestones/v4.2-MILESTONE-AUDIT.md`: the OPS-16 warning that produced the seed
- `scripts/__tests__/identity-scrub.test.sh`: the gate keeping the nine deployment-facing files clean; its synthetic fixtures are not real values
- `docs/CLOUD-RUN-SETUP.md`: parameterized templates (`${PROJECT_ID}`), useful for listing which identifier classes the deploy uses

### Policy
- `CLAUDE.md` § "Testing & Verification → Calibration", rule 2: the text DOC-32 rewrites
- `CLAUDE.md` § "Planning Directory Archive Policy": why the record must not create a top-level `.planning/` entry
- `scripts/__tests__/archive-policy.test.sh`: enforces that classification table

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `trivy` 0.76.1 at `/opt/homebrew/bin/trivy`; Docker Desktop is available for the two image builds.
- `local/` is already gitignored, so it can hold the SEED-001 values file (D-08).

### Established Patterns
- Phase artifacts are `129-*.md` in `.planning/phases/129-security-baseline-review-policy/`.
- Scratch output goes to the session scratchpad, never the repo root (CLAUDE.md "Temp / scratch files").

### Integration Points
- Phases 130 and 131 read the worklist from `129-SCAN-BASELINE.md`. Phase 132 reuses the triage dispositions for its threshold. Phase 133 closes the SEED-001 PROJECT.md bullet against the go/no-go.
- The phase touches no `frontend/` or `backend/` source, so neither app test gate is required. If CLAUDE.md is edited, the doc-links gate (`bash scripts/__tests__/doc-links.test.sh`) is a cheap sanity check.

</code_context>

<specifics>
## Specific Ideas

- Show SEED-001's 2026-08-22 counts next to the re-measured counts, so the drift is visible.
- Record base-image digests so "the baseline" means the same bytes on a re-run.

</specifics>

<deferred>
## Deferred Ideas

- Trivy secret and misconfig scanners (Dockerfile non-root USER and similar). Not in v6.1 requirements; capture for a later milestone if wanted.
- Measuring GitHub-side surfaces (run logs, issues, releases) for identity values. Listed but unmeasured here (D-10).
- Executing any SEED-001 remedy. Already a Future Requirement.

### Reviewed Todos (not folded)
- `2026-10-24-readme-node-24-primary-prerequisite.md`: belongs to Phase 131 (DOC-31).
- `2026-10-28-confirm-railway-billing-shows-no-plan.md`: out of v6.1 scope per REQUIREMENTS.md (dated manual operator check).
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: out of v6.1 scope per REQUIREMENTS.md (gsd-core monitor). Phase 133 covers defect 2 as a residual.

</deferred>

---

*Phase: 129-security-baseline-review-policy*
*Context gathered: 2026-10-24*
