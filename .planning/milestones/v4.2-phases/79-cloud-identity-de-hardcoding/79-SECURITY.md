---
phase: 79
slug: cloud-identity-de-hardcoding
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (high)
threats_open: 0
asvs_level: 1
created: 2026-08-08
---

# Phase 79 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Register authored at plan time across all five PLAN.md `<threat_model>` blocks — 34 numbered
threats plus a deduplicated supply-chain entry and one accepted risk, **36 total**. Verified
against the current tree, including the post-execution documentation fixes (`2cc4e16`, `317949e`,
`ff927dd`, `101ebad`) and the live deploy, not against the tree as any SUMMARY described it.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| operator shell + gitignored `local/deploy.env` → `deploy-cloudrun.sh` | Untrusted-by-staleness configuration crosses into a script that mutates production infrastructure | Project id, region, service accounts, SQL instance, hostnames |
| GitHub repository secrets/variables → `ci-cloudrun.yml` deploy job | Repository-scoped configuration decides which GCP project and service accounts a deploy targets | Ten identity and shape values |
| GitHub Actions OIDC token → GCP Workload Identity Federation | `GITHUB_REPO` gates the `attribute.repository` condition and the `principalSet://` member — it decides which repository may assume the deployer identity | Repository path, project number |
| operator-supplied connection URL → guard display and derivation | Untrusted, possibly malformed input decides what the operator is shown and what name authorises a TRUNCATE | Raw URL incl. credentials |
| runbook prose → operator action | An operator provisioning or migrating acts on what `docs/CLOUD-RUN-SETUP.md` says to run | Setup commands, repo config names |
| repository source → CI `test-scripts` job | An edit to any guarded script crosses into a job that gates deploy in both workflows | Script source, test results |

---

## Threat Register

36 threats, all closed. Full per-threat evidence is recorded in the audit return; the table below
records disposition and the verifying artifact.

| Threat ID | Category | Severity | Disposition | Evidence |
|-----------|----------|----------|-------------|----------|
| T-79-01 | Spoofing — stale `local/deploy.env` silently retargeting the deploy | high | mitigate | D-04 resolved-target echo at `deploy-cloudrun.sh:74-80`, **strictly before** the first mutating call at line 82; asserted by `deploy-cloudrun-resolution.test.sh` (39/39) |
| T-79-02 | Tampering — parameterization silently altering emitted commands | high | mitigate | Byte-identical golden capture, `deploy-cloudrun-resolution.test.sh:140-159` |
| T-79-03 | DoS — frontend `--port=80` lost in the rewrite | high | mitigate | Present once at `deploy-cloudrun.sh:126`, asserted in the golden block, confirmed in live deploy log |
| T-79-04 | EoP — required-var preflight becoming a bypass lever | medium | mitigate | Zero `SKIP`/`BYPASS`/`FORCE` hits across all five touched scripts |
| T-79-05 | Info Disclosure — real identity in the new test fixtures | medium | mitigate | Zero real-identity hits; synthetic values only |
| T-79-06 | DoS — path resolution breaking under a different cwd | low | mitigate | `SCRIPT_DIR`/`REPO_ROOT` anchoring, `deploy-cloudrun.sh:8-13` |
| T-79-07 | Spoofing — `@`-in-dbname misparse (AR-78-05) | high | mitigate | Discriminator at `confirm-target.sh:84-93`; suite 107 → 124, 0 deleted |
| T-79-08 | Tampering — pinned assertions weakened while adding coverage | high | mitigate | Zero deleted `assert_` lines across 79-02's commits (git diff) |
| T-79-09 | Info Disclosure — credential in the new D-09 cases | medium | mitigate | `SYN_USER` / `SYN_PW` / `db.example.com` only |
| T-79-10 | EoP — guard gaining a bypass lever | medium | mitigate | Zero bypass hits in `confirm-target.sh` |
| T-79-11 | Repudiation — doc still calling AR-78-05 open | medium | mitigate | `docs/DB-MIGRATION.md:225-234` records it closed, quotes the exact message |
| T-79-12 | DoS — `@` in a db name still refused | low | **accept** | See AR-79-02. Documented `%40` workaround; D-09 chose rejection over re-splitting the boundary |
| T-79-13 | EoP — `GITHUB_REPO` defaulted, weakening the WIF trust boundary | high | mitigate | `bootstrap-gcp.sh:8` — required hard-fail, no default |
| T-79-14 | Tampering — new preflight repointing four pinned assertions | high | mitigate | Placed last in input validation, `db-import-cloudsql.sh:23-28`, with an inline comment recording why; suite 124/124 |
| T-79-15 | Spoofing — SA variable-name collision across scripts | high | mitigate | Renamed to `*_SA_NAME`; zero legacy-name hits |
| T-79-16 | Spoofing — instance connection name defaulted rather than required | medium | mitigate | Preflights at `db-import-cloudsql.sh:28`, `db-export-cloudsql.sh:13` |
| T-79-17 | EoP — bypass lever in the helper scripts | medium | mitigate | Zero hits across all three |
| T-79-18 | Info Disclosure — identity literal left in a helper | medium | mitigate | Repo-wide grep: zero |
| T-79-19 | Tampering — the second, independent SQL-instance hardcode | high | mitigate | Exactly one consumption site, `ci-cloudrun.yml:159`, reading `${{ env.SQL_INSTANCE_CONN }}` |
| T-79-20 | DoS — deploy proceeding on incomplete repo config | high | mitigate | Preflight is step 3, before auth/build/deploy; **live-confirmed** step 3 ran before step 4 in run `31260616734` |
| T-79-21 | DoS — `--port=80` lost in the workflow | high | mitigate | Once at `ci-cloudrun.yml:176`; confirmed in the live deploy log |
| T-79-22 | EoP — deployer identity misresolved | high | mitigate | `secrets.GCP_DEPLOYER_SA` / `GCP_PROJECT_NUMBER` at lines 121-122; WIF auth succeeded live |
| T-79-23 | Info Disclosure — preflight echoing secret values | medium | mitigate | Names only, never values, `ci-cloudrun.yml:99-114` |
| T-79-24 | EoP — preflight made skippable | medium | mitigate | Zero `continue-on-error`; no `if:` on the step |
| T-79-25 | Info Disclosure — identity literal surviving in a comment | medium | mitigate | Grep including comments: zero |
| T-79-26 | Tampering — workflow edit straying beyond the deploy job | medium | mitigate | `05afc86` / `ed75983` diffs confined to `deploy` |
| T-79-27 | DoS — backend losing always-warm | high | mitigate | `--min-instances=1` present; **live-confirmed** in the deploy log of run `31260616734` |
| T-79-28 | Spoofing — operator transcribing a wrong identity value | high | mitigate | `gcloud`/`gh` discovery commands documented in § A-8; deploy reached the intended project |
| T-79-29 | Info Disclosure — identity literal surviving anywhere in the repo | high | mitigate | Independent repo-wide grep, broader scope than the SUMMARY's own search: zero |
| T-79-30 | Info Disclosure — a value echoed by an abort path | high | mitigate | All abort/preflight messages print names only; no value-echo path exists in scope |
| T-79-31 | Repudiation — the zero-hit claim resting on the executor's own search | medium | mitigate | Re-verified independently by both the phase verifier and this audit |
| T-79-32 | Tampering — scrub gate without teeth | medium | mitigate | `identity-scrub.test.sh` 45/45, fire-on-synthetic and negative-control assertions present and passing |
| T-79-33 | DoS — deploy shipping despite a red test job | medium | mitigate | `test-backend` / `test-frontend` / `test-scripts` all succeeded in the live run and gate `deploy` |
| T-79-34 | Tampering — history rewritten to manufacture a clean scrub | medium | mitigate | D-01 is HEAD-only by decision; `git reflog` shows no rebase/filter/force markers around this phase |
| T-79-SC | Tampering (supply chain) | low | **accept** | See AR-79-03. No manifest touched anywhere in the phase diff |
| AR-79-01 | Info Disclosure (bounded) | low | **accept** | See Accepted Risks Log |

*Status: all closed. Severity: critical > high > medium > low — only open threats at or above `workflow.security_block_on` (high) count toward `threats_open`.*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-79-01 | T-79-29 / D-05 | The project id remains recoverable from the public production hostname, which the amended D-05 places in `vars.*`. So `secrets.*` placement for identity values is **configuration hygiene, not confidentiality** — it prevents casual republication in logs and diffs, and does not make the project id secret. Grounded in `REQUIREMENTS.md:167`, which states OPS-16 removes identifiers from source control and does not change what the deployment points at | Operator (plan-time, 79-04) | 2026-08-08 |
| AR-79-02 | T-79-12 | An unencoded `@` in a database-name path segment is **refused** rather than parsed. D-09 chose an explicit rejection with an accurate message over re-splitting the boundary rule, because the latter would change a rule the golden matrix pins and reopen boundary logic in a guard defeated three times. Fails closed; `%40` is a working workaround, documented for operators. The fuller re-split remains available later — D-09 does not foreclose it | Operator (D-09, 2026-08-07) | 2026-08-08 |
| AR-79-03 | T-79-SC | No packages installed and no manifest touched anywhere in the phase diff | Operator (plan-time, all five plans) | 2026-08-08 |
| AR-79-04 | T-79-32 | **The scrub gate cannot catch a future hostname regression.** `identity-scrub.test.sh`'s four patterns are structural — service-account address, `project:region:instance` triple, Artifact Registry path, numeric project number in a `projects/` path. An arbitrary subdomain label has no structural signature, so no pattern can match it. Hostname coverage therefore rests on the **one-time** repo-wide search, which nothing re-runs. Compounding this: the gate is not wired into CI at all (Phase 80 owns that, TEST-05), so today it only runs when invoked by hand. Disclosed in 79-05 and confirmed accurate — and not an understatement — by this audit | Operator (79-05 disclosure) | 2026-08-08 |

*Accepted risks do not resurface in future audit runs.*

**Carried forward from Phase 78, not re-litigated:** AR-78-01 (sentinel deliberately self-set),
AR-78-02 (`_parse_db_url` scope fence), AR-78-03 (supply chain), AR-78-04 (libpq `?host=` override).
All remain `accept`; their entries live in `78-SECURITY.md`. **AR-78-05 is CLOSED by this phase** —
verified here as T-79-07 and T-79-11.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-08-08 | 36 | 36 | 0 | gsd-security-auditor (ASVS L1, block_on high) |

### Audit Note 1 — evidence quality

The auditor did not accept the SUMMARYs' self-reported evidence. It re-ran all three bash
regression suites live, re-checked the D-14 SHA-256, and — because `gh` was authenticated in the
session — queried the live GitHub Actions run and repository configuration directly via
`gh run view --log`, `gh variable list` and `gh secret list` rather than reading the transcript.
Three threats (T-79-20, T-79-21, T-79-27) are marked live-confirmed on that basis.

### Audit Note 2 — the durable-coverage gap, stated plainly

Phase 79's zero-hit property is **proven** but only **partially guarded**. Structural identity
shapes are covered by `identity-scrub.test.sh`; production hostnames are not, and cannot be by a
pattern-based gate. The gate is also not yet invoked by either workflow. Until Phase 80 wires it in
(TEST-05), a hostname reintroduced in a future commit would pass every automated check in this
repository. Recorded as AR-79-04 rather than left implicit, because a regression gate that cannot
catch the most likely future regression is worth stating rather than assuming.

### Audit Note 3 — pre-existing PII, out of scope, unfixed

`docs/DB-MIGRATION.md:337` names the operator's real Google account in Phase 78's manual
verification transcript:

```
`cloud-sql-proxy`, authenticated via ADC as `jaimegag@gmail.com`.
```

This **predates Phase 79** and is not an OPS-16 violation — that requirement enumerates project id,
project number, service account address, Cloud SQL instance name, Artifact Registry path and
production hostname; a personal account is not among them. It also sits inside the D-15 transcript
region Phase 78 deliberately preserved and 79-05's edits were scoped away from. The repository is
**private**, limiting exposure to collaborators. Left unchanged deliberately: altering a protected
historical transcript is an operator decision, not an audit action. Flagged here so it is on record
rather than rediscovered.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-08-08
