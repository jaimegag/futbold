---
phase: 78
slug: import-guard-hardening
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (high)
threats_open: 0
asvs_level: 1
created: 2026-08-06
---

# Phase 78 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Register authored at plan time across all three PLAN.md `<threat_model>` blocks (18 unique
threats after de-duplication). Verified against the current tree — which includes the
code-review-fix cycle (`ea47438`, `de999a7`, `b6e759f`, `d1ee744`, `4b5beeb`, `2ecf3c0`) and the
verifier-driven doc corrections (`d4ea7c1`) — not against the tree as any SUMMARY described it.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| operator shell → importer script | Operator supplies `RAILWAY_DATABASE_URL` / `CLOUDSQL_DATABASE_URL` and types the confirmation name; both cross into a process that will run `TRUNCATE ... RESTART IDENTITY CASCADE` | Connection URL incl. credentials; typed database name |
| `confirm-target.sh` (sourced library) → importer shell | The guard's success signal crosses a shell-scope boundary; a subshell silently drops it — the property this phase turns from a hazard into a control | `CONFIRM_TARGET_DB_OK` sentinel |
| operator-supplied connection URL → the guard's display and derivation | Untrusted, possibly malformed input decides what the operator is shown and what name authorises a TRUNCATE | Raw URL: scheme, userinfo, host, path, query |
| derived database name → the database libpq actually connects to | These must not diverge; the `?query`-slash hijack is the case where they did | Database name |
| the guard's derived values → the operator's terminal | A credential or a wrong database name crossing here is the OPS-13 failure | Sanitized URL, derived name, abort messages |
| runbook prose → operator action | An operator mid-migration acts on what `docs/DB-MIGRATION.md` says the guard refuses and prints | Documented behavior contract |
| repository source → CI `test-scripts` job | A future edit to either importer, or to the evidence suite, crosses into a job that gates deploy in both workflows | Script source; test results |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-78-03 | Elevation of Privilege | subshell-wrapped `confirm_target_db` call sites in both importers — highest severity in phase, successor to T-77-04 | critical | mitigate | Plain-global sentinel `confirm-target.sh:29,182,193` (reset on entry, set on success); danger-site checks `db-import-railway.sh:49-52`, `db-import-cloudsql.sh:72-75`. Auditor re-executed F-2's exact shape with a *matching* typed name — sentinel stayed empty; bare call — sentinel became `1` | closed |
| T-78-01 | Information Disclosure | `sanitize_db_url` / `derive_target_db` on trailing-slash, no-path, raw-slash-password URLs | high | mitigate | Shared fail-closed `_parse_db_url` at `confirm-target.sh:47-104`; golden-matrix cases 8/9/9/10 (`confirm-target.test.sh:179-213`) HARDENED. Re-executed live: all four correct or fail-closed | closed |
| T-78-04 | Tampering (of the regression control itself) | `confirm-target.test.sh` `[D-09]` block | high | mitigate | Negative `assert_not_grep_re_flat` retained plus positive `assert_grep_flat` added (`:526-573`); 4-body teeth proof good/dropped/reordered/reformatted (`:676-768`) | closed |
| T-78-05 | Spoofing (of the confirmation target) | `?query`-embedded slash making the derived name diverge from libpq's real target | high | mitigate | Query stripped before path is read (`confirm-target.sh:63`, `before_query`); case 10 (`confirm-target.test.sh:210-213`). Re-executed `?host=evil.example.com/x` — derives `futbold`, no hijack | closed |
| T-78-08 | Repudiation | `db-migration.integration.test.sh` edited to accommodate the change | high | mitigate | D-14: `shasum -a 256` = `504216b0…31d1` (pinned, verified live) and `git log b81703b..HEAD` on that path is empty. File appears in no task's `<files>` | closed |
| T-78-13 | Repudiation (silently adjusted expected values) | the four flipped golden-matrix cases | high | mitigate | D-11 + D-12 sanction block `confirm-target.test.sh:77-92`; git history confirms test-first commit `1a00993` precedes implementation `fe65fd5`, each touching only its own file | closed |
| T-78-14 | Repudiation (doc overstating the mitigation) | `docs/DB-MIGRATION.md` | high | mitigate | Residual stated unsoftened at `DB-MIGRATION.md:147-156`; KNOWN LIMITATION block `:216-230` accurately scoped — auditor re-executed the `db@name` repro and matched the doc verbatim | closed |
| T-78-02 | Information Disclosure | the new abort messages themselves | medium | mitigate | D-05: messages name problem and fix, interpolate nothing from input. `assert_not_contains` at `confirm-target.test.sh:143-146,200-201` | closed |
| T-78-06 | Elevation of Privilege (residual) | `CONFIRM_TARGET_DB_OK` pre-set by the caller | medium | **accept** | See Accepted Risks Log — recorded, not closed. Narrowings verified present: ambient-clear at `confirm-target.sh:29`; CI assertion that neither importer self-assigns at `confirm-target.test.sh:622-623` | closed (accepted) |
| T-78-07 | Elevation of Privilege | `local`-scoped sentinel silently breaking the success path | medium | mitigate | RESEARCH Pitfall 1. Line-anchored static assertion `confirm-target.test.sh:667-668` (hardened by IN-04 fix) plus dynamic bare-statement proof `:381-386` | closed |
| T-78-09 | Information Disclosure | real credential or host in a new test string | medium | mitigate | Full-file grep: every URL literal uses `SYN_USER`/`SYN_PW` and `db.example.com` / `h1.example.com` / `h2.example.com` / `127.0.0.1` only | closed |
| T-78-11 | Elevation of Privilege | fail-closed posture bypassed by a chained call site | medium | mitigate | RESEARCH Pitfall 2 (`errexit` does not fire for an operand of a following `&&`/`\|\|`). Bare unchained assignments confirmed at `db-import-railway.sh:43`, `db-import-cloudsql.sh:66` | closed |
| T-78-15 | Information Disclosure | credential in a newly added doc example | medium | mitigate | T-77-16 check re-run: only `<password>` placeholders and the pre-existing documented local-dev default remain — no new credential-bearing example | closed |
| T-78-16 | Tampering | a workflow edit smuggled into this phase | medium | mitigate | `git diff --exit-code .github/` clean (verified live). Both workflows already invoke the guard suite, so new assertions gate deploy with no workflow change; Phase 80 owns widening that job | closed |
| T-78-17 | Denial of Service (false green) | integration suite skipping silently when Docker is unavailable | medium | mitigate | **Evidence corrected during audit** — see Audit Note 1. Closed by the pre-existing `CI=true` hard-fail branch in `db-migration.integration.test.sh:60-67` (`docker info` fails + `CI=true` → `exit 1`), itself protected by the D-14 hash pin. NOT by the one-time task grep the register described | closed |
| T-78-10 | Information Disclosure | scratch files left inside the repo working tree | low | mitigate | `git status --porcelain` clean (verified live); new fixtures use `mktemp -d` under the consolidated EXIT trap | closed |
| T-78-12 | Tampering (scope creep weakening the guard) | `_parse_db_url` growing toward RFC 3986 completeness | low | **accept** | See Accepted Risks Log. Parser scoped to the pinned matrix plus four sanctioned shapes; no RFC 3986 generalization found | closed (accepted) |
| T-78-SC | Tampering (supply chain) | npm/pip/cargo installs | low | **accept** | See Accepted Risks Log. No manifest touched anywhere in the phase diff | closed (accepted) |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above `workflow.security_block_on` (high) count toward `threats_open`*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-78-01 | T-78-06 | The sentinel does not stop a caller who deliberately assigns `CONFIRM_TARGET_DB_OK=1` in their own shell, and does not defend against an edit to `scripts/lib/confirm-target.sh` itself — at that level of access the check can simply be deleted, so no mechanism inside the guard can close it. Narrowed on two fronts (library clears an ambient exported value at source time; CI asserts neither importer assigns the sentinel) but not closed. Stated in the operator-facing doc, not only here, because this guard's history is three enforcement mechanisms each shipped as complete and each then demonstrated evadable (CR-01, F-1, F-2) | Operator (plan-time disposition, carried forward verbatim) | 2026-08-06 |
| AR-78-02 | T-78-12 | `_parse_db_url` is deliberately scoped to the pinned golden matrix plus the four sanctioned shapes and fails closed on everything else. A general RFC 3986 URL-parsing utility is explicitly deferred in CONTEXT.md — widening the parser is a new decision, not hardening | Operator (plan-time disposition) | 2026-08-06 |
| AR-78-03 | T-78-SC | No packages installed, no manifest touched. RESEARCH § Package Legitimacy Audit records the phase as not applicable; environment constraints forbid new tool dependencies (Phase 77 D-09, re-affirmed by D-06) | Operator (plan-time disposition) | 2026-08-06 |
| AR-78-04 | T-78-01 (bounded scope) | libpq permits query parameters to override values from the hierarchical part of the URI, so a maximally adversarial `?host=` could still make the *displayed host* differ from the host libpq connects to. OPS-13's wording is bounded to the database *name*, and D-01 bounds this library to display and derivation rather than full connection-parameter resolution. Recorded as a candidate future todo, not silently omitted | Operator (78-02 plan-time note) | 2026-08-06 |
| AR-78-05 | T-78-01 / T-78-14 | An unencoded `@` in the database-name path segment (`postgresql://host.example.com:5432/db@name`) still aborts with a misleading "raw slash in password" message. Independently reproduced; **fails closed** — rc=1, no credential or URL echoed, no wrong-target TRUNCATE possible. Assessed as a diagnostic-accuracy defect, not a security gap: neither T-78-01's nor T-78-05's concern is realized. Documented as a KNOWN LIMITATION in `docs/DB-MIGRATION.md` with a `%40` workaround. Closing it properly is a behavior decision (reject `@` in a db name, or split on the last `@` before the path's first `/`), deferred | Operator (this session, 2026-08-06) | 2026-08-06 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-08-06 | 18 | 18 | 0 | gsd-security-auditor (ASVS L1, block_on high) |

### Audit Note 1 — T-78-17 evidence corrected

The threat register's mitigation text claimed "the gate greps for the literal `70 passed, 0 failed`
rather than trusting exit status 0." That describes a **one-time acceptance check the executor ran
during 78-03 Task 2**, not a standing mechanism. Both workflows invoke the suite by bare exit
status:

```
.github/workflows/ci-cloudrun.yml:60:  run: bash scripts/__tests__/db-migration.integration.test.sh
.github/workflows/ci-railway.yml:60:   run: bash scripts/__tests__/db-migration.integration.test.sh
```

The threat is genuinely closed, but by a different, **pre-existing** mechanism — Preflight 2 inside
the test script itself (`db-migration.integration.test.sh:60-67`): when `docker info` fails and
`CI=true`, it exits 1 rather than printing the SKIPPED banner. That branch is unmodified and
protected by the D-14 SHA-256 pin. The register is left as authored; this note is the correction.

### Audit Note 2 — resolved 2026-08-06: live run confirmed

*Original finding:* Docker was down on this box for the audit, so the auditor could not
re-execute the live 70/70 container run. It relied on the independently-verified SHA-256 pin plus
git-history proof that no commit touched the file. The SKIPPED runs observed during the session
were explicitly not treated as evidence.

*Resolution:* the Docker daemon was wedged — engine running but not accepting connections — and
was restarted by the operator. `bash scripts/__tests__/db-migration.integration.test.sh` was then
re-run against the completed phase tree: **70 passed, 0 failed**, no SKIPPED banner. Combined with
the unchanged SHA-256 pin, this independently confirms 78-03-SUMMARY.md's claim and closes the
D-14 evidence chain locally. CI's `test-scripts` job remains the authoritative gate.

### Audit Note 3 — code-review findings mapped to the register

No unregistered threats. All six code-review findings map to existing IDs — WR-01 → T-78-01 /
T-78-05, WR-02 → T-78-14, IN-04 → T-78-04 / T-78-07 — and all fixes were re-confirmed present in
the current tree.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-08-06
