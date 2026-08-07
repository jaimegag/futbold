# Phase 79: Cloud Identity De-hardcoding - Context

**Gathered:** 2026-08-07
**Status:** Ready for planning

<domain>
## Phase Boundary

Every real GCP identifier — project id (`example-project-000000`), project number (`000000000000`), service
account addresses, Cloud SQL instance connection name, Artifact Registry path, and production
hostnames — moves out of committed source into configuration, supplied via environment variables
locally and GitHub repo variables/secrets in CI, with documented setup steps. Both deploy paths
keep working.

**This is a parameterization, not a rotation or a deletion.** The values must still reach the
deploy. Nothing here changes what the live deployment points at, and no GCP credential is
rotated.

**Requirements:** OPS-15 (Cloud SQL instance + database name from config in
`db-import-cloudsql.sh`), OPS-16 (repo-wide identity scrub).

**Deliberate scope widening (operator decision, 2026-08-07):** AR-78-05 — the unencoded `@` in a
database-name path segment — is folded into this phase. See D-09. The orchestrator flagged that
this adds a guard-semantics change to a config-shaped phase and that
`scripts/lib/confirm-target.sh` is otherwise untouched here; the operator chose to fold it in
anyway. The planner must treat it as first-class scope with its own task and its own
verification, not as a drive-by edit to a file that happened to be open.

**Scouted surface — 7 files, 26 occurrences of the project id/number:**

| File | Hits |
|------|------|
| `.github/workflows/ci-cloudrun.yml` | 7 (lines 71, 73, 76, 77, 78, 87, 124) |
| `scripts/deploy-cloudrun.sh` | 7 (lines 5-14 variable block) |
| `docs/CLOUD-RUN-SETUP.md` | 4 — the only file containing the project *number* |
| `docs/DB-MIGRATION.md` | 3 |
| `scripts/bootstrap-gcp.sh` | 3 |
| `scripts/db-export-cloudsql.sh` | 1 |
| `scripts/db-import-cloudsql.sh` | 1 (`SQL_INSTANCE_CONN`, line 10) |

Plus 12 further occurrences of hostnames (`riverbendfc…`) and the two service accounts
(`futbold-deployer@`, `futbold-runtime@`) across the same files.

</domain>

<decisions>
## Implementation Decisions

### Scope of the scrub

- **D-01:** The "zero committed hits" criterion applies to **HEAD only**. Git history is left
  untouched — no `filter-repo`, no BFG, no force-push. Rationale: REQUIREMENTS' own wording is
  "remains hardcoded in any committed script, workflow, or doc"; the stated non-goal is that this
  is not a credential rotation; `main` is already pushed, and the project's push policy
  deliberately excludes force-pushes. Verification greps the working tree, never the history.
  — **Reversibility:** reversible — a history rewrite remains possible later if the values are
  ever reclassified as secrets, though it would break existing clones.

### Configuration contract

- **D-02:** **Identity values are required; infrastructure-shape values are defaulted.** Hard-fail
  via the existing `${VAR:?...}` pattern on: project id, project number, both service account
  addresses, Cloud SQL instance connection name, and both hostnames. Carry defaults for:
  region (`us-central1`), service names (`futbold-backend`, `futbold-frontend`), and the Artifact
  Registry repo path (derived from project id + region). Rationale: nothing that identifies a GCP
  account may be silently wrong, while shape-only values stay convenient.
  — **Reversibility:** costly — the required/defaulted split becomes the documented setup contract
  and is echoed in both runbooks and the CI variable list; changing it later means re-documenting
  setup and re-checking every call site.

- **D-03:** Local runs source a **gitignored config file** — `local/deploy.env` (the `local/`
  directory is already gitignored as "Local-only files") — if present, with anything already
  exported in the shell taking precedence. Deploy stays a single command.

- **D-04:** Because a stale `local/deploy.env` could silently deploy to an unintended target,
  `scripts/deploy-cloudrun.sh` **must echo the fully resolved target** — project id, region, both
  service names, and the SQL instance — before it takes any mutating action. This is the
  mitigation that makes D-03 acceptable; it is not optional.

- **D-05:** CI extends the split the workflow **already uses**: `secrets.*` for identity,
  `vars.*` for shape. Rationale: `vars.VITE_TEAM_NAME` / `VITE_TEAM_LOGO_URL` /
  `VITE_CARD_TEMPLATE_URL` already establish `vars.*` for public values, and
  `GCP_PROJECT_NUMBER` is already a secret. This also resolves an existing self-contradiction:
  the project number is a masked secret in CI while sitting in plaintext in
  `docs/CLOUD-RUN-SETUP.md`.

  **Governing principle (added by the amendment below):** no value stored in `vars.*` may embed
  a value stored in `secrets.*`. Where a composite value would embed an identity value, store the
  bare component as a variable and **derive** the composite at use time — which is also what D-06
  asks for. This is what decides the two cases the original wording got wrong.

  **The binding name list.** Plan 79-04's `<naming_contract>` block is the authority; 79-05
  documents and creates exactly these:

  | `secrets.*` — identity | Holds |
  |---|---|
  | `GCP_PROJECT_ID` | GCP project id |
  | `GCP_PROJECT_NUMBER` | *already exists*, consumed at `ci-cloudrun.yml:86`, unchanged |
  | `GCP_RUNTIME_SA` | full runtime service account address |
  | `GCP_DEPLOYER_SA` | full deployer service account address |
  | `GCP_SQL_INSTANCE_CONN` | `project:region:instance` |

  | `vars.*` — shape | Holds |
  |---|---|
  | `GCP_REGION` | deploy region |
  | `GCP_BACKEND_SERVICE` | backend Cloud Run service name |
  | `GCP_FRONTEND_SERVICE` | frontend Cloud Run service name |
  | `GCP_AR_REPO_NAME` | Artifact Registry repository **name only** — path derived |
  | `VITE_API_URL` | backend origin baked into the frontend bundle |
  | `VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL`, `VITE_CARD_TEMPLATE_URL` | *already exist*, unchanged |

  — **Reversibility:** costly — undoing means re-creating repo variables/secrets in GitHub
  settings, which is manual and outside the repo.

  > **AMENDED 2026-08-07, by operator direction, after plan-checker review.**
  >
  > The original wording assigned "hostnames, Artifact Registry path" to `vars.*` and listed only
  > the project id, project number and service accounts as secrets. That was **self-contradictory**:
  > the Artifact Registry path embeds the project id, so a literal reading would have republished
  > as a public variable the very identity value the same decision moved into a secret. The Cloud
  > SQL instance connection name has the same problem and was not enumerated at all, even though
  > D-02 names it as required identity.
  >
  > The planner surfaced this rather than implementing it silently; the plan-checker flagged the
  > resolution as a reinterpretation of locked text and escalated. Amended here so the locked
  > decision and plan 79-04 agree outright, instead of diverging with a footnote.
  >
  > **Two changes:** `GCP_AR_REPO_NAME` holds the bare repository name (path derived at use time)
  > rather than the full path; `GCP_SQL_INSTANCE_CONN` is a secret, not a variable. Hostnames stay
  > in `vars.*` as originally written — see AR-79-01, which records that the project id is
  > recoverable from the public hostname regardless, making this split configuration hygiene
  > rather than confidentiality.

### Documentation

- **D-06:** Both runbooks open with a **fill-in-once `export` preamble**; every later command
  block references `${PROJECT_ID}`, `${REGION}`, `${SQL_INSTANCE_CONN}` and friends. Command
  blocks stay copy-pasteable and actually execute, there is exactly one place to edit, and the
  docs read the same way the scripts now resolve their config. Chosen over angle-bracket
  placeholders (every block hand-edited, which is where transcription errors come from) and over
  a fake-but-realistic example project (looks like a working value; a reader can paste it and get
  a confusing permission error instead of an obvious "fill this in").

  Shape agreed during discussion:

  ```bash
  # Set once for this session
  export PROJECT_ID="<your-gcp-project-id>"
  export REGION="us-central1"
  export SQL_INSTANCE_CONN="${PROJECT_ID}:${REGION}:futbold-db"

  # ...later in the doc, commands just work:
  gcloud run deploy futbold-frontend \
    --project="${PROJECT_ID}" --region="${REGION}" --port=80
  ```

- **D-07:** Every newly required environment variable and GitHub repo variable/secret gets
  documented setup steps with **both CLI and browser instructions**, and placeholder — never real
  — project ids. This is a standing project preference for setup/ops runbooks, not a new decision.

### Verification

- **D-08:** Deploy proof is a **live CI deploy only**. The `ci-cloudrun.yml` workflow is the path
  that actually ships, so it is proven end-to-end via `workflow_dispatch` against the real
  project. `scripts/deploy-cloudrun.sh` is verified by config-substitution plus a dry-run-style
  check that the generated `gcloud` command line is byte-identical to today's — without building
  or pushing images. Halves production exposure while still proving the path that matters.

  **Planner must account for:** the backend runs `min-instances=1` (always-warm), so a bad deploy
  is immediately user-visible; and per CLAUDE.md the frontend deploy **must** keep `--port=80` or
  Cloud Run defaults to 8080, health checks fail, and the service returns 503.

### AR-78-05 (folded scope)

- **D-09:** An unencoded `@` in the database-name path segment gets an **explicit check with an
  accurate abort message** — the documented boundary rule is left exactly as-is:

  ```
  $ derive_target_db "postgresql://host:5432/db@name"
  Aborted: database name contains an unencoded '@'; percent-encode it (%40) and retry.
  ```

  The userinfo/host split stays "last `@` before the first `?` or `#`", and the golden matrix is
  **not** re-pinned — one new abort case is added. Rationale: this is the smallest change to a
  guard that has been defeated three times (CR-01 → F-1 → F-2), it still fails closed, and it
  removes the misleading "raw slash in password" text. Rejecting a name Postgres technically
  permits is acceptable because `%40` remains a working workaround.

  Explicitly **not** chosen: re-splitting on the last `@` before the path's first `/`. That is
  the more correct parse, but it changes the boundary rule that `docs/DB-MIGRATION.md` states and
  the matrix pins, requiring its own D-11/D-12 sanction block — reopening boundary logic inside a
  phase that is otherwise moving configuration around.
  — **Reversibility:** reversible — the stricter check can be relaxed into the fuller re-split
  later without any migration; the golden matrix stays valid under both.

- **D-10:** The Phase 77/78 guard constraints carry forward unchanged and bind this phase:
  `scripts/__tests__/db-migration.integration.test.sh` stays byte-identical
  (sha256 `504216b0a665c2b0503a01d490d09cf78d4704eec3db12ec3cc03c8d27b531d1`); no existing
  assertion may be deleted, weakened, or repointed (the suite stands at **107 passed, 0 failed**);
  the danger-site sentinel check stays duplicated in both importers (D-09 of Phase 78 — do not
  refactor into a shared helper); and the guard gains no bypass lever.

### Claude's Discretion

- Exact variable names, beyond matching the existing `CLOUDSQL_DATABASE_URL` / `VITE_*` style.
- Whether the preflight collects all missing required vars into one message or fails on the
  first — either satisfies D-02.
- File layout of the scrub: whether `deploy-cloudrun.sh` and the CI workflow share a resolution
  snippet or each resolve independently.
- Ordering of plans within the phase.

### Folded Todos

- **`2026-08-02-parameterize-cloudsql-instance-and-database.md`** — this phase's own source todo
  for OPS-15. `db-import-cloudsql.sh:10` still hardcodes
  `SQL_INSTANCE_CONN="example-project-000000:us-central1:futbold-db"`. Note the todo's second half is **already
  done**: the vestigial `SQL_DATABASE` read in the closing `Import complete:` line was removed in
  a prior phase (see the comment at `db-import-cloudsql.sh:11-14`), so only the instance
  connection name remains. The planner should verify rather than re-implement that half.

- **`2026-08-06-db-name-at-sign-misleading-abort.md`** — AR-78-05, folded by operator decision.
  Resolution approach locked in D-09. Its `resolves_phase:` should be updated from `TBD` to `79`.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase requirements and scope
- `.planning/ROADMAP.md` § "Phase 79: Cloud Identity De-hardcoding" — goal and the four success
  criteria this phase is verified against
- `.planning/REQUIREMENTS.md` lines 39-52 — OPS-15 and OPS-16 full text, including OPS-16's note
  that it deliberately widens beyond its source todo to 4 scripts, 2 workflows, 2 docs
- `.planning/REQUIREMENTS.md` line 167 — the explicit non-goal: "OPS-16 removes identifiers from
  source control; it does not change what the live deployment points at"

### Files being changed
- `scripts/deploy-cloudrun.sh` §"Variables" (lines 5-14) — the seven hardcoded values, and the
  existing `: "${VITE_TEAM_NAME:?...}"` preflight at lines 21-22 that D-02 extends
- `scripts/db-import-cloudsql.sh` lines 9-14 — `SQL_INSTANCE_CONN`, plus the comment recording
  why `SQL_DATABASE` was already removed
- `scripts/db-export-cloudsql.sh`, `scripts/bootstrap-gcp.sh` — remaining script occurrences
- `.github/workflows/ci-cloudrun.yml` lines 71-78, 87, 124 — the env block, the deployer service
  account in the auth step, and `--set-cloudsql-instances`
- `.github/workflows/ci-cloudrun.yml` lines 86, 108-110 — the existing `secrets.GCP_PROJECT_NUMBER`
  and `vars.VITE_*` precedent that D-05 extends
- `docs/CLOUD-RUN-SETUP.md` — 4 occurrences, only file with the project number
- `docs/DB-MIGRATION.md` — 3 occurrences; also holds the guard contract this phase must not
  contradict (§"Prod-Import Safety Guard", lines 96-234)

### Guard constraints inherited from Phases 77-78
- `.planning/phases/78-import-guard-hardening/78-SECURITY.md` — AR-78-05 (the folded item),
  AR-78-04 (the adjacent libpq `?host=` override, explicitly still deferred), and the D-14
  hash-pin rule
- `.planning/phases/78-import-guard-hardening/78-CONTEXT.md` — the boundary-rule decisions
  (D-01…D-14) that D-09 above deliberately leaves intact
- `scripts/__tests__/confirm-target.test.sh:77-92` — the `[D-12]` sanction block convention any
  moved expected value must follow
- `CLAUDE.md` §"Deployment — Frontend Port" — `--port=80` is mandatory on every Cloud Run frontend
  deploy; §"Testing & Verification" — when to run the bash suites

### Project conventions
- `.planning/PROJECT.md` — evolution rules and validated requirements

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **`: "${VAR:?message}"` preflight pattern** — already in `deploy-cloudrun.sh:21-22` for
  `VITE_TEAM_NAME` / `VITE_TEAM_LOGO_URL`, and in `db-import-cloudsql.sh:17` for
  `CLOUDSQL_DATABASE_URL`. D-02 extends this rather than introducing a new mechanism; OPS-15
  names it explicitly.
- **`local/` directory** — already gitignored as "Local-only files", so D-03's `local/deploy.env`
  needs no new gitignore entry.
- **`secrets.*` / `vars.*` split in CI** — already live (`secrets.GCP_PROJECT_NUMBER`,
  `vars.VITE_TEAM_NAME`); D-05 extends an existing convention.

### Established Patterns
- **Derivation over duplication** — `db-import-cloudsql.sh:11-14` records why a hardcoded
  `SQL_DATABASE` was removed: it printed `futbold` while the real target was
  `futbold_import_test`. The same hazard applies to any value duplicated between the script and
  the runbook, and is the reasoning behind D-06.
- **Fail-closed, no bypass lever** — the guard library ships no environment variable that skips
  validation. New required-var handling must not become one (D-10).

### Integration Points
- `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml` must stay in agreement —
  they deploy the same services and must produce equivalent `gcloud` invocations. D-08's
  byte-identical-command-line check is the mechanism that proves this.
- `db-import-cloudsql.sh` sources `lib/confirm-target.sh`, which is also where D-09 lands — the
  one file this phase touches for both OPS-15 and AR-78-05.

</code_context>

<specifics>
## Specific Ideas

- The doc preamble shape was chosen from a concrete example (see D-06's code block) — deriving
  `SQL_INSTANCE_CONN` from `${PROJECT_ID}` and `${REGION}` rather than restating the project id,
  so there is one place to edit.
- The AR-78-05 abort wording was chosen against a concrete alternative; the agreed message names
  the real problem and the fix, matching the style of the guard's existing abort messages:
  `Aborted: database name contains an unencoded '@'; percent-encode it (%40) and retry.`
- The existing project-number inconsistency (masked secret in CI, plaintext in
  `docs/CLOUD-RUN-SETUP.md`) was called out during discussion and is expected to be resolved by
  D-05 + D-06, not left as-is.

</specifics>

<deferred>
## Deferred Ideas

- **AR-78-04 — libpq query-parameter override.** A maximally adversarial `?host=` can still make
  the *displayed* host differ from the host libpq connects to. OPS-13 was bounded to the database
  *name*, and Phase 78 accepted this explicitly. Not in scope here; still a candidate future todo.
- **Rotating the actual GCP project or credentials.** Named as a non-goal in
  `.planning/REQUIREMENTS.md:167`. This phase parameterizes; it does not re-point the deployment.
- **Re-splitting the URL boundary on the last `@` before the path's first `/`.** The more correct
  parse, rejected for this phase in D-09. If a legitimate need for `@` in a database name ever
  appears, this is the upgrade path — and D-09 was chosen partly because it does not block it.

### Reviewed Todos (not folded)

- **`2026-08-02-orphaned-bash-test-files-not-in-ci.md`** (match score 0.9) — wiring
  `seed-demo.test.sh`, `db-import-local.test.sh`, and `csv-cleanup.test.sh` into CI. Belongs to
  **Phase 80** (`resolves_phase: 80`), which owns all workflow edits. Matched only on shared
  keywords and the `ci` area. Phase 78 also deliberately avoided `.github/` edits for this reason.
- **`2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`** (0.6) — belongs to
  **Phase 83**, targets `~/.claude/gsd-core/` outside this repo.

</deferred>

---

*Phase: 79-cloud-identity-de-hardcoding*
*Context gathered: 2026-08-07*
