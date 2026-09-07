---
phase: "91"
slug: "planning-hygiene-archive-policy-execution"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-06"
---

# Phase 91 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Register origin: **authored at plan time** — both `91-01-PLAN.md` and `91-02-PLAN.md` carry a
`<threat_model>` block. This audit verifies those mitigations against the implementation; it does
not scan for new threats.

Scope note, carried forward from both plans: this phase takes **no external input of any kind**.
No network call, no user-supplied data, no deserialization, no new dependency, no new executable
path. Per CLAUDE.md calibration rule 4 ("threat registers scale to the app"), the register records
realistic failure modes — correctness, availability and data loss — rather than enumerating STRIDE
adversary categories against a file move in a single-developer repo.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| None crossed | The phase edits tracked markdown/bash files, moves five tracked files, and deletes ten tracked files plus one gitignored directory. All content is locally authored. | None — no untrusted input enters the system at any point |

The one boundary worth naming is not an input boundary but a **release boundary**:
`scripts/__tests__/doc-links.test.sh` gates the `test-scripts` job, which gates `deploy` in both
`ci-cloudrun.yml` and `ci-railway.yml`. A red gate is a self-inflicted denial of service on the
deploy path. Two of the three `high` threats below sit on that boundary, and one of them fired.

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-91-01 | Denial of Service (self-inflicted; both deploys gate on `test-scripts`) | `scripts/__tests__/doc-links.test.sh` + `CLAUDE.md` policy section | high | mitigate | Tracked `README.md` creates `.planning/milestones/quick/` before it is cited (F-1); angle-bracket placeholder form for versioned archive paths (F-2); green gate run in each task's `<verify>`. **Mitigation proved insufficient in execution — see Materialized Threats.** Closed by `e5f4e5f`. | closed |
| T-91-02 | Tampering (accidental, by the repo owner) | `ALLOW_ABSENT` array | medium | mitigate | Array held to four entries, each with a written reason at `doc-links.test.sh:93-96`. Task 1's simulated-absence probe proves the two new entries change the verdict only under the exact absence they were added for. Verified: still exactly 4 entries; the `milestone.lock` fix went through `.gitignore`, not allow-list growth. | closed |
| T-91-03 | Availability of the probe's restore step | Task 1's simulated-absence probe | medium | mitigate | Move and restore issued on one command line, asserted with `git status --porcelain`. Both directories were fully tracked, so `git checkout -- .planning` was available as recovery. Verified: `git status --porcelain .planning` is empty. | closed |
| T-91-04 | Data loss (irreversible, no tracked copy) | `rm -rf .planning/ui-reviews/` | high | mitigate | Blocking `checkpoint:decision` stating the exact pre-state and offering a salvage option; literal path argument rather than a variable that could expand empty; pre-state captured in writing before deleting (D-13). Verified: the checkpoint was answered by a human ("approve", no salvage location), and the pre-state — 4 directories, 21 files, 1.0 MB, zero tracked bytes, from Phases 32/51/62 — is recorded in `91-02-SUMMARY.md`. | closed |
| T-91-05 | Data loss (deleting the only copy) | `git rm -r .planning/research/` | high | mitigate | Byte-identity of all five files re-derived against their `.planning/milestones/v4.0-RESEARCH-*.md` counterparts with `diff -q` immediately before deletion, halting on any difference. Verified: five `diff -q` runs at exit 0, independently re-confirmed by the phase verifier. Residual risk low regardless — the files were tracked, so `af6ca24` is revertible. | closed |
| T-91-06 | Denial of Service (self-inflicted; both deploys gate on `test-scripts`) | `doc-links.test.sh` after the archival move | high | mitigate | Allow-list landed in commit 1 and proved under simulated absence there; Task 3 removed the emptied `.planning/quick/` before running the gate so the local run reproduced the clean-checkout state (F-6) rather than passing vacuously. **Mitigation proved insufficient in execution — see Materialized Threats.** Closed by `e5f4e5f`. | closed |
| T-91-07 | Tampering (accidental) | `.planning/STATE.md` Quick Tasks table header | medium | mitigate | Edit restricted to `Directory` cell contents; acceptance criterion greps for the exact header row. Verified: `.planning/STATE.md:150` reads exactly `\| # \| Description \| Date \| Commit \| Directory \|`, so `gsd-tools quick-tasks-append` — the write path behind `/gsd-quick`, which this header broke once before — still parses. | closed |
| T-91-08 | Data loss (out-of-scope collateral) | `.planning/seeds/`, `.planning/sketches/` | medium | mitigate | Both listed as plan prohibitions and checked by a verify command asserting unchanged file counts. Verified: `seeds/` 2 files, `sketches/` 22 files, `git status --porcelain` silent for both. | closed |
| T-91-SC | Tampering (supply chain) | package-manager installs | n/a | accept | Not applicable — the phase installs nothing. No npm/pip/cargo command ran; no dependency added; no `package.json`, `pom.xml` or lockfile touched. No Package Legitimacy Audit is required because no install task exists to gate. | closed (accepted) |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

No threat was rated `critical`. Three `high` entries; all closed.

---

## Materialized Threats

**T-91-01 and T-91-06 did not stay theoretical.** They describe the same failure — a policy-section
citation that does not resolve reds `doc-links.test.sh` and blocks both deploys — and that is what
happened.

`CLAUDE.md:197`'s "loose top-level files" row cited `.planning/milestone.lock`, a transient runtime
lock gsd-core writes while a milestone operation is in flight. The file was untracked and, unlike
its neighbour `.planning/state.json`, not gitignored either, and it was not in `ALLOW_ABSENT`. In
any clean checkout it does not exist, so the gate scored it a dead path:

```
FAIL: dead path: .planning/milestone.lock  (cited in: CLAUDE.md .planning/STATE.md)
Results: 5 passed, 1 failed
```

Reproduced at `af6ca24` (the archival commit whose SUMMARY claims 6/0) and at `86b8c69`, in
disposable `git worktree add --detach` checkouts.

**Why the written mitigation did not catch it.** Both plans required "a green gate run in each
task's `<verify>`", and those runs genuinely returned 6 passed / 0 failed — against the executor's
own working tree, where this session's lock file physically existed. The suite's own header comment
names this trap in as many words: *"A working tree is NOT a checkout — verify this suite against
`git clone` output, never against your own tree."* The mitigation specified a green run without
specifying **where**, and the local-vs-clean-checkout gap is precisely the failure mode the phase's
new policy section was written to prevent. The code review (`91-REVIEW.md`) also ran the gate
locally and likewise reported it green.

**Detection and closure.** Caught by `/gsd-execute-phase`'s verification gate, which reproduced the
failure in a disposable worktree rather than trusting the SUMMARY (`91-VERIFICATION.md`, first run,
2/3). Closed by commit `e5f4e5f`, which adds `.planning/milestone.lock` to `.gitignore` beside
`.planning/state.json` with a comment explaining why — routing the fix through the gate's existing
gitignore skip rather than growing `ALLOW_ABSENT`. Re-verified: 6 passed / 0 failed in a clean
worktree at HEAD, `ALLOW_ABSENT` unchanged at 4 entries, and no sibling instance among the section's
other cited paths.

**Standing lesson for any future guard-and-move phase:** a gate that distinguishes tracked from
untracked state must be run in a clean checkout, not the working tree, before its verdict is
recorded as evidence. Neither the executor's `<verify>` steps nor the code review did so.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| R-91-01 | T-91-SC | The phase installs nothing — no package-manager command runs, no dependency is added, no lockfile is touched — so supply-chain tampering has no surface here. Recorded rather than dropped so the disposition is explicit. | Plan author (91-01, 91-02) | 2026-09-06 |
| R-91-02 | T-91-04 | `.planning/ui-reviews/` was deleted with no salvage copy: 4 directories, 21 files, 1.0 MB, zero tracked bytes, from Phases 32/51/62. The deletion is unrecoverable by design — gitignored files leave no commit to revert. Accepted knowingly at a blocking checkpoint that stated the measured pre-state and offered a salvage option. | Repo owner, at the Task 1 checkpoint ("approve", no salvage location requested) | 2026-09-06 |

*Accepted risks do not resurface in future audit runs.*

---

## Non-Threat Findings

Recorded here because they were found during this audit and touch files this phase edited. Neither
is a security issue and neither blocks the gate.

| ID | File | Finding |
|----|------|---------|
| N-91-01 | `scripts/__tests__/doc-links.test.sh:51-52` | The header comment still reads "it holds exactly one entry" while `ALLOW_ABSENT` now holds four. Stale since this phase added two entries. Cosmetic, but the comment is the reader-facing half of T-91-02's mitigation ("every addition needs a written reason"), so it is worth correcting. |
| N-91-02 | `CLAUDE.md` policy section | Two documentation-clarity warnings from `91-REVIEW.md` remain open: WR-01 (the table says `.planning/quick/` archives continuously, but the close procedure's step 2 reads as if all rows are acted on at close time) and WR-02 (the table calls itself a closed enumeration of top-level `.planning/` entries, but `.planning/todos/` has no row of its own — only its two children do). WR-02 bears on DOC-14's "no judgment call" criterion. |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-06 | 9 | 9 | 0 | /gsd-secure-phase (orchestrator; ASVS L1 short-circuit — register authored at plan time, no auditor spawn required) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-06
