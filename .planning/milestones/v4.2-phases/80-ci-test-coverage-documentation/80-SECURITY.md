---
phase: 80
slug: ci-test-coverage-documentation
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: 2026-08-14
---

# Phase 80 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Register authored at plan time across three PLANs (`register_authored_at_plan_time: true`).
Audited at ASVS L1 with `block_on: high`; the auditor voluntarily went to L2/L3 depth on
T-80-21, T-80-12 and T-80-20 by pulling live `gcloud iam roles describe` output and the
production run log rather than reasoning from documentation.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| repo → CI runner | `.github/workflows/*.yml` is the control plane for both production deploys; an edit here changes what gates a deploy | workflow definitions, gate steps |
| CI runner → host filesystem | wired suites execute arbitrary bash on the runner and read repo files | repo contents, temp dirs |
| git index → CI checkout | file modes are carried by the index, not the working tree; a working-tree-only chmod never reaches CI | file modes |
| shared library → every suite | `_helpers.sh` is sourced by all 9 suites; one assert-body change alters every suite's failure output at once | assertion semantics |
| documentation → contributor behaviour | the README is what a contributor trusts before running a destructive-adjacent script locally | prerequisites, skip claims |
| planning text → verification | REQUIREMENTS.md / ROADMAP.md criteria are what a verifier reads; stale text yields a green verdict against criteria nobody intended | success criteria |
| GitHub repo variables → frontend image | `vars.VITE_API_URL` is baked into the bundle at `docker build` time as a module-level const; a wrong value cannot be corrected at runtime | public config |
| CI runner → GCP control plane | the `deploy` job holds a workload-identity credential that can mutate production Cloud Run services | WIF credential, IAM |
| test stub → real `gcloud` | the suite's evidence is only as good as the stub's fidelity to the real command surface | command surface, `--format` fields |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-80-01 | Tampering | `test-scripts` job, both workflows | high | mitigate | `ci-wiring.test.sh:106-149` D-07(1) set-equality; both workflows' invocation lists byte-identical, all 9 suites | closed |
| T-80-02 | Repudiation | ci-wiring asserting its own CI presence | medium | mitigate | anti-circularity D-06 — `db-migration.integration.test.sh:90-105` (a *different* suite) owns the assertion | closed |
| T-80-03 | Tampering | vacuous enumeration (empty walk passes silently) | high | mitigate | `ci-wiring.test.sh:122-139` — `SUITE_COUNT>=1` + self-referential inclusion | closed |
| T-80-04 | Elevation of privilege | `_helpers.sh` swept to 755 and invoked as a CI step | low | mitigate | git index mode `100644`; `ci-wiring.test.sh:171-188` D-07(3) | closed |
| T-80-05 | Information disclosure | a wired suite reaching a real DB or credential | medium | mitigate | all 8 non-integration suites re-run in-audit, each exits 0 with no Docker/network | closed |
| T-80-06 | Denial of service | container suite running first, burning minutes | low | mitigate | D-04 ordering — `db-migration.integration.test.sh` is the last `run:` in both files (`:74`) | closed |
| T-80-07 | Tampering | `_helpers.sh` retrofit silently changing failure output | medium | mitigate | D-09 byte-identical golden capture; both suites re-run 13/0 and 4/0, zero local helpers | closed |
| T-80-08 | Spoofing | doc claiming coverage a suite does not provide | medium | mitigate | `scripts/__tests__/README.md` — 9 `### <filename>` subsections, one per on-disk suite | closed |
| T-80-09 | Tampering | a later suite added with no README entry | medium | mitigate | `ci-wiring.test.sh:225-249` D-11 per-filename containment over the non-vacuous set | closed |
| T-80-10 | Information disclosure | README embedding a real project id / SA / hostname | low | mitigate | `identity-scrub.test.sh` re-run 45/0 | closed |
| T-80-11 | Repudiation | whole-file ROADMAP rewrite destroying entries | medium | mitigate | scoped edits; 4 `### Phase 8` headings, matches pre/post count | closed |
| T-80-12 | Spoofing | frontend bundle built against a stale API origin, deploying green | high | mitigate | `ci-verify-backend-origin.sh:36-143`; gate at `ci-cloudrun.yml:143` precedes `docker build` at `:151/160` — **confirmed live**, run 31678208007 | closed |
| T-80-13 | Tampering | gate weakened into a warning that continues | high | mitigate | `continue-on-error` count = 0 in both workflows (comment-stripped grep) | closed |
| T-80-14 | Denial of service (fail-open) | gate passing when a lookup errors or returns nothing | high | mitigate | `ci-verify-backend-origin.sh:77,81` — both lookups `if ! VAR=$(...)`; zero suppressions in the resolution path | closed |
| T-80-15 | Tampering | `--port=80` / `--min-instances=1` lost in a deploy-job edit | high | mitigate | both present (count 1/1) in `ci-cloudrun.yml`; confirmed in the live run's deploy steps | closed |
| T-80-18 | Tampering | extracted script drifting from its calling step | high | mitigate | `ci-wiring.test.sh:251-324` — `[D-13]` block, 13 assertions, all PASS | closed |
| T-80-19 | Repudiation | stubbed suite passing without exercising the real path | high | mitigate | `ci-verify-backend-origin.test.sh:36,165-174` — real unmodified `SUBJECT`, only `gcloud` stubbed on PATH; 29/0 | closed |
| T-80-20 | Information disclosure | gate echoing a secret while printing diagnostics | medium | mitigate | no `secrets.*` literal; **live log confirms** masking active — `PROJECT_ID: ***`, `RUNTIME_SA: ***`, `SQL_INSTANCE_CONN: ***` | closed |
| T-80-21 | Elevation of privilege | new step widening the deploy job's effective permissions | low | accept | rationale corrected — see Accepted Risks R-80-01; `run.viewer` ⊂ `run.developer`, set-diff empty | closed |
| T-80-22 | Information disclosure | gate script absent from `identity-scrub.test.sh` SCRUB_TARGETS | low | accept | see R-80-02; absence confirmed at `identity-scrub.test.sh:77-87`, suite green 45/0 regardless | closed |
| T-80-23 | Repudiation | enumeration guard being decorative, undetected | high | mitigate | Task 2 dedicated gate fired for real (caught a `step_name_for` crash); fix present at `ci-wiring.test.sh:207` | closed |
| T-80-SC | Tampering | npm/pip/cargo supply chain | low | accept | see R-80-03; `install_components` count 1 — first-party gcloud component, not a package registry | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

**Register integrity note.** `T-80-16` and `T-80-17` appear in no PLAN `<threat_model>` block. Exhaustive grep across all three PLANs yields T-80-01…T-80-15, T-80-18…T-80-23, plus T-80-SC — 21 numbered + 1 = 22, matching the stated total. Nothing in CONTEXT.md, PATTERNS.md or the SUMMARYs explains the gap. Recorded as an unexplained numbering gap; no replacement threats were invented to fill it.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| R-80-01 | T-80-21 | **Original plan-time rationale was factually wrong and is superseded.** It read "no new permission, secret or `permissions:` key is added" — but `scripts/bootstrap-gcp.sh:72-74` grants `roles/run.viewer` to the deployer SA (commit `1b1e339`), added after a live `PERMISSION_DENIED` on `run.domainmappings.list` (run `31648752519`). Corrected finding, derived from live `gcloud iam roles describe`: `run.viewer`'s 50 permissions are exclusively `*.get`/`*.list`/`*.getIamPolicy`/`*.listEffectiveTags`/`*.listTagBindings` — zero create/update/delete/invoke/ssh/setIamPolicy — and form a **strict subset** of `roles/run.developer`'s 88, which the SA already held (`viewer − developer = ∅`). A new IAM binding was added; **zero new documented capabilities** were. Project-scoped, consistent with every other binding in the script; Cloud Run domain mappings expose no per-resource IAM surface to narrow to. Severity confirmed **low**. *Caveat carried forward: no `domain*` permission is enumerated in the public IAM catalog for `run.viewer`, `run.developer` or `run.admin`, so role **minimality** rests on empirical evidence (the grant fixed the denial) rather than catalog proof — a gap in Google's published catalog, not in this phase.* | gsd-security-auditor + operator | 2026-08-14 |
| R-80-02 | T-80-22 | `scripts/ci-verify-backend-origin.sh` is deployment-facing but absent from `identity-scrub.test.sh`'s hand-kept `SCRUB_TARGETS` (`:77-87`, absence independently confirmed), so a future identity literal added to it would go unscanned. Widening that list is Phase 79 suite scope and would shift its pinned assertion count, which this phase's docs quote. The script takes every identity value from the environment by construction; `identity-scrub.test.sh` passes 45/0 unmodified. Carried forward as a todo for a phase that legitimately owns that suite. | operator (plan-time, reaffirmed in audit) | 2026-08-14 |
| R-80-03 | T-80-SC | No package-manager install task is added by any plan in this phase. `install_components: 'beta'` installs a first-party gcloud component from Google's own SDK channel, not a third-party package registry. | operator (plan-time) | 2026-08-14 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-08-14 | 22 | 22 | 0 | gsd-security-auditor (sonnet), orchestrated by /gsd-secure-phase 80 |

**Audit depth.** ASVS L1 was configured; verification exceeded it where the evidence warranted — all 8 non-integration suites re-run live (398 assertions across the 9-suite set), `gcloud iam roles describe` pulled for `run.viewer`/`run.developer`/`run.admin` and set-diffed, and `gh run view 31678208007 --log` queried directly to confirm gate ordering, live secret masking, and deploy-flag survival. No implementation file was modified during the audit.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-08-14
