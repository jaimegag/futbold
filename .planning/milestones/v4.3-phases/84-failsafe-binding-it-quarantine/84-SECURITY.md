---
phase: 84
slug: failsafe-binding-it-quarantine
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: 2026-08-28
---

# Phase 84 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

The security substance of this phase is **integrity of a deploy gate**. Almost every threat is a
variant of one question: can a red build, or a run that executed zero integration tests, reach a
deploy anyway? The register was authored at plan time — all 17 PLAN files carried a parseable
`<threat_model>` block — so this audit **verified mitigations**, it did not scan for new threats.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| workflow job graph → deploy gate | The edge that makes a red test job block a deploy. Unasserted until 84-14. | Job status / `needs:` dependency array |
| maven step shell program → build verdict | A statement appended anywhere in the `run:` scalar can launder a red exit code to green. | Process exit code |
| env cascade (step / job / workflow / container) → maven | A variable reaching maven can disable or skip the integration tests. | Environment variables |
| Failsafe pom element → executed test set | A configuration knob can make `verify` succeed over zero executed ITs. | Maven plugin configuration |
| captured maven log → GitHub Actions step output | Untrusted log text is echoed into CI step output by the failure classifier. | Arbitrary log lines |
| corpus mutation → corpus verdict | A mutation that silently did nothing yields a verdict about an unmutated file. | Test fixture content |
| probe → repository working tree | Every guard proof mutates a real deploy-gating file and must revert it. | Live repo files |

---

## Threat Register

110 threats across 17 plans. **All 110 CLOSED; `threats_open: 0`.** Block threshold is `high`, so
the 51 critical/high rows are the blocking set — each was verified by direct code inspection and,
where feasible, by live reproduction. Full per-threat evidence is in the audit return recorded in
the Audit Trail below; the consolidated source register is the `<threat_model>` block of each
`84-NN-PLAN.md`.

### Summary by severity

| Severity | Count | Closed | Open | Blocking? |
|----------|-------|--------|------|-----------|
| critical | 6 | 6 | 0 | yes |
| high | 45 | 45 | 0 | yes |
| medium | 33 | 33 | 0 | no |
| low | 22 | 22 | 0 | no |
| n/a | 4 | 4 | 0 | no |
| **Total** | **110** | **110** | **0** | — |

### Summary by STRIDE category

| Category | Count |
|----------|-------|
| Tampering | 41 |
| Repudiation | 21 |
| Elevation of Privilege | 15 |
| Denial of Service | 14 |
| Spoofing | 13 |
| Information Disclosure | 6 |

### Critical threats (6/6 closed)

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-84-14-01 | Elevation of Privilege | deploy job dependency array | mitigate | `WF-DEPLOY-NEEDS-CLOSED` — set-equality between `deploy.needs` and every non-deploy job key, read from the parsed document. Bypass ids `wf-deploy-drops-test-backend`, `wf-deploy-needs-emptied`, `wf-new-ungated-job` each confirmed RED. | closed |
| T-84-14-08 | Elevation of Privilege | deploy job's own condition | mitigate | `WF-DEPLOY-UNCONDITIONAL` — forbids any `if:` key on `deploy` outright, so no condition spelling defeats it. `wf-deploy-if-always`, `wf-deploy-if-status-alternation` confirmed RED. | closed |
| T-84-15-01 | Elevation of Privilege | maven step `run:` scalar | mitigate | `WF-RUN-BODY` — whole-body equality of the comment/blank-stripped scalar against the exact two-line allowed program. `wf-run-body-trailing-exit`, `wf-run-body-set-plus-e`, `wf-run-body-err-trap`, `wf-pipefail-commented` confirmed RED. | closed |
| T-84-15-08 | Elevation of Privilege | env cascade into maven | mitigate | `WF-ENV-CASCADE-CLOSED` — job-level and workflow-level env each closed to zero keys; `container` node forbidden by presence. Five cascade/container bypass ids confirmed RED. Scope stated in-code, `container.env` named as residual. | closed |
| T-84-16-01 | Elevation of Privilege | Failsafe plugin element | mitigate | `POM-PLUGIN-KEYSET` / `POM-CONFIG-KEYSET` / `POM-EXEC-KEYSET` / `POM-EXECUTION-KEYSET` — closed allow-sets at all three levels. Eight pom-side bypass ids confirmed RED. | closed |
| T-84-16-06 | Tampering | pom mutation proofs | mitigate | Every mutation writes only to a `mktemp` fixture copy; `git diff --exit-code -- backend/pom.xml` confirmed clean before, during and after a full corpus run. | closed |

### High threats (45/45 closed) — representative rows

| Threat ID | Category | Mitigation | Status |
|-----------|----------|------------|--------|
| T-84-02 | Repudiation | `POM-FAILIFNOTESTS`, `POM-GOAL-IT`, `POM-GOAL-VERIFY` — `failIfNoTests=true` plus both goals bound. | closed |
| T-84-03 | Elevation of Privilege | Zero `@Disabled` on `backend/src/test` confirmed; D-03 ledger would catch a future quarantine. | closed |
| T-84-11 | Spoofing | `mvn \| tee` exit laundering — `set -o pipefail` is line 1 of the allowed run body, `shell: bash` explicit; subsumed and re-verified by `WF-RUN-BODY`. | closed |
| T-84-09-01/02 | Tampering / Spoofing | `require_parser()` exits 1 unconditionally if `yq` is absent (no CI conditional) and validates the mikefarah v4 banner. | closed |
| T-84-09-03 | Tampering | `pom_anchor_ok()` requires a real `artifactId=futbold` anchor before any parse result is trusted. | closed |
| T-84-10-01 | Tampering | Every absence-shaped rule paired with a positive anchor (`pom-node-not-found`, `wf-job-anchor-failed`). | closed |
| T-84-11-01/02/03 | Tampering / Spoofing | Fixtures confined to `mktemp`; non-vacuity floors 48/16 enforced; corpus calls the same shipped verdict functions the live check calls. | closed |
| T-84-12-01/02 | Repudiation | Classifier false-positive logger lines removed from `INFRA_PATTERN`; cascaded-error alternative removed from `ASSERT_PATTERN`. | closed |
| T-84-14-02 | Elevation of Privilege | `WF-GATING-CONTINUE-ON-ERROR` evaluated over every job the deploy waits on, not over the steps sequence. | closed |
| T-84-14-04 | Spoofing | Byte-identical (inert) fixture detection in both corpus loops; both inert lists empty on the live run. | closed |
| T-84-15-02 | Tampering | `WF-ENV-CLOSED` — maven step env closed to exactly `SPRING_PROFILES_ACTIVE,TESTCONTAINERS_RYUK_DISABLED`. | closed |
| T-84-16-02 | Elevation of Privilege | `POM-SKIP-PROPERTY` — whole-document skip-shape rule; `pom-skip-maven-property` confirmed RED. | closed |
| T-84-17-02 | Repudiation | `[self] D-08` assertion's own label narrowed to what it checks, listing the 5/8 spellings it misses. | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above `workflow.security_block_on` count toward `threats_open`*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

26 of the 110 threats carry disposition `accept`. The substantive ones:

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-84-01 | T-84-SC (×4) | No package manager runs in any of the 17 plans. `yq` and `perl` are pre-existing, already-audited prerequisites; no new dependency is introduced, so the package-legitimacy gate has no subject. Spot-checked twice by the auditor. | Operator | 2026-08-28 |
| AR-84-02 | T-84-14-03 | The guard reds on a legitimate new job, or on a condition placed on the deploy job. Accepted deliberately: both are exactly the change that *should* require a human decision. `healthy-wf-needs-reordered` and `healthy-wf-nondeploy-if` lock the two benign directions so neither rule reds on cosmetics. | Operator | 2026-08-28 |
| AR-84-03 | residual | A local `mvn verify` run with a test-skipping flag still reports BUILD SUCCESS over zero executed ITs — the flag short-circuits Failsafe before it scans, so `failIfNoTests` never fires. No repo-resident static guard can inspect a local invocation. | Operator | 2026-08-28 |
| AR-84-04 | residual | The ITs' binding is partly inherited from `spring-boot-starter-parent`'s `<pluginManagement>`. No guard in this repository can see a parent-POM change (`~/.m2` is not a repo file). The redundant local `<execution id="integration-tests">` is deliberate insurance and must not be deleted. | Operator | 2026-08-28 |
| AR-84-05 | residual | `container.env` and an image's baked-in `ENV` are not reachable by `WF-ENV-CASCADE-CLOSED`. Mitigated indirectly by forbidding a `container` node outright on `test-backend`; named explicitly in-code and in CLAUDE.md rather than claimed closed. | Operator | 2026-08-28 |

Seven residuals total are named in `CLAUDE.md` and `scripts/__tests__/README.md`, each with its
reason, so a future reviewer can distinguish a decision from an oversight.

*Accepted risks do not resurface in future audit runs.*

---

## Unverified — recorded, not closed by assumption

Two items the auditor explicitly declined to mark closed-by-assumption. Neither is blocking
(`block_on: high`), and both are recorded here rather than left implicit:

| Item | Threat Ref | Why unverified |
|------|-----------|----------------|
| Runner line-splitting on `\r` / ANSI escapes | T-84-07-01, T-84-12-04 (both otherwise closed) | `sanitise_evidence` breaks the `::` adjacency for the whole workflow-command marker family — broader than the single `::error::` shape CLAUDE.md claims. But whether GitHub's runner would treat post-`\r` content as a fresh column-0 line for its own command scanner cannot be tested from this sandbox. Outside the stated mitigation scope, not a broken promise. |
| `[D-14]` re-run cost on cold CI | T-84-11-04 (medium, DoS) | The suite now takes ~179s locally with the 48/16 corpus, against a 15s ceiling originally measured on the 24/8 corpus. That ceiling is documented as a *local* wall-clock budget, not a cold-CI threshold. No cold-runner timing exists for the current, doubled corpus. |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-08-28 | 110 | 110 | 0 | gsd-security-auditor (Claude), State B — created from plan-time register |

**Audit depth.** ASVS level 1 was configured, but the depth actually applied to the 51 critical/high
rows was closer to L2: each mitigation was traced to the specific rule or function that enforces it,
and the auditor independently re-ran `failsafe-binding.test.sh` (33/0), `ci-classify-backend-failure.test.sh`
(23/0) and the full 48-id bypass / 16-id healthy corpus (zero leaked, zero reddened, zero inert on
both sides) rather than citing counts from any SUMMARY. The 59 medium/low/n-a rows were verified
coarsely against the register's own rationale with targeted spot-checks — stated plainly rather than
implied as exhaustive. The four round-4 code-review findings (WR-01, WR-02, WR-03, IN-01) were
independently confirmed present in shipped code, not merely claimed fixed in `84-REVIEW-FIX.md`.

**Unregistered flags:** none. All 17 SUMMARY files were checked for a `## Threat Flags` section —
zero matches. No new attack surface was flagged during implementation.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-08-28
