---
phase: "134"
slug: "head-scrub-counts-only-measurement"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-11-07"
---

# Phase 134 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

The phase takes no untrusted external input and adds no network, auth or schema surface (CLAUDE.md
rule 4). The real risk is information disclosure of minors' names and team-name forms, by the
tooling, the committed records or a coincidental over-rewrite. The register below is the plans' own,
authored at plan time. This file holds labels and counts only, no values.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| untracked `local/` → tracked tree | Operator-written names file and the generated lists live only in gitignored `local/`; tools read them and print counts | Real names, team forms, GCP values (sensitive; must never cross) |
| tool output → terminal, records, commits | Every `local/134-measure.sh` mode is SELF-LEAK scanned; commits pass the D-11 value gate before and after | Labels, counts, leak-scan-clean paths only |
| HEAD scrub → shipped tests and docs | Expressions rewrite tracked files to the synthetic Riverbend FC set | Synthetic replacements only (SC2) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-134-01 | Information disclosure | local/134-measure.py output | high | mitigate | SELF-LEAK scan in every mode (`local/134-measure.py`, 5 references), proven by the 134-01 path-fragment fixture | closed |
| T-134-02 | Information disclosure | lists and tools tracked by accident | high | mitigate | `local/` gitignored (`git check-ignore` passes); `git ls-files local` = 0 at every commit and at close | closed |
| T-134-03 | Tampering | measurement and rewrite disagree | medium | mitigate | One `re` bytes engine with filter-repo's apply order; 13 GCP rows equal RESEARCH Pattern 1 (134-03, 134-06) | closed |
| T-134-04 | Tampering | fixture apply leaks into the real checkout | low | mitigate | Fixture applies ran in scratchpad worktrees only; `git status --porcelain` unchanged (134-01 SUMMARY) | closed |
| T-134-05 | Information disclosure | 134-MEASUREMENT.md and its commit messages | high | mitigate | Built from tool output; `--where` on the record prints nothing; value gate clean on every commit, including the c893d358 restore | closed |
| T-134-06 | Information disclosure | a missed spelling or form gives a false 0 later | high | mitigate | SC1 floors stopped 134-03 on TEAM_FULL = 0 and the operator corrected the row; operator reviewed every SWAP/SKIP line; operator spot-check (UAT test 9) found no full name or team form | closed |
| T-134-07 | Tampering | an over-broad expression rewrites a coincidental word | medium | mitigate | NARROW rows for P08/P14/P18 LAST; broad EXCL 28 MATCH / 0 EXCESS / 0 SHORT after the apply | closed |
| T-134-08 | Information disclosure | a pre-scrub gate log shows a name in an assertion diff | medium | mitigate | Gate logs kept in the session scratchpad; only summary lines read and recorded | closed |
| T-134-09 | Repudiation | a test weakened to pass the swap | medium | mitigate | `--test-counts` reproduces the baseline byte for byte; vitest 53/675 and mvn 201 + 119 equal the baseline | closed |
| T-134-10 | Information disclosure | scrub diff or commit message shows a real name | high | mitigate | No diff over scrub targets (operator-confirmed, UAT test 8; one harness denial of such a command in 134-05); value gate before and `--last-commit` after every commit | closed |
| T-134-11 | Denial of service | a behavior-bearing literal swapped breaks deploy (D-05) | low | mitigate | D-05 count 0: all 39 TEAM_SLUG files are planning docs; no workflow, script, nginx, Dockerfile or config file touched | closed |
| T-134-12 | Tampering | swap rewrites a coincidental word or the synthetic seed | medium | mitigate | Live EXCL rows MATCH; `scripts/seed-demo.sh` unchanged since pre-phase and `scripts/seed-demo.sql` unchanged since c7b35755 | closed |
| T-134-13 | Tampering | archived doc hand-edited beyond the swap | low | mitigate | All 84 `.planning/` paths of e95ffdaf pass `--verify-replacement-only` (re-run by the verifier) | closed |
| T-134-14 | Denial of service | CLAUDE.md edit breaks doc-links or archive-policy | medium | mitigate | doc-links 6/0 and archive-policy 11/0 in a clean worktree at HEAD | closed |
| T-134-15 | Repudiation | carve-out read as licence to hand-edit a digest or skip re-verify | low | mitigate | CLAUDE.md D-16 carve-out (line 564) limits it to proven replacement or commit-map lines and requires `verification.fingerprint` plus `covered_files_note:` | closed |
| T-134-16 | Information disclosure | a value in a commit message or reword | high | mitigate | CLAUDE.md swap committed before the reword; value gate clean on every commit | closed |
| T-134-17 | Tampering | a pre-phase commit hash changed or a ref pushed | high | mitigate | SC4: 3679 pre-phase revs reachable, 66 non-main refs unchanged, origin/main still `92e4005d`, old main an ancestor of HEAD | closed |
| T-134-18 | Repudiation | an ineligible report re-fingerprinted | medium | mitigate | D-16 eligibility E = 0; `covered_digest:` lines of the phase 97, 100, 112 and 124 reports equal the pre-phase commit | closed |
| T-134-19 | Information disclosure | a value in the After record or the todo | high | mitigate | Built from tool output; `--where` prints nothing; `--expect-zero NAME` exits 0. `--expect-zero NAME,TEAM` exits 1 on TEAM_ABBR only, accepted as coincidence (AR-134-01) | closed |
| T-134-20 | Tampering | an over-broad generated expression rewrites a coincidental word | medium | mitigate | Letter-only look-arounds plus NARROW rows; BROAD-FX-OK fixture (134-02) | closed |
| T-134-21 | Information disclosure | `--classify` output names a value | high | mitigate | Classify prints label, form and path:line only under the SELF-LEAK scan; operator pasted classify output and it carried no value | closed |
| T-134-22 | Tampering | a replacement outside the Riverbend FC set (SC2) | medium | mitigate | `--validate` rejects it ("replacement is outside the allowed set"); `VALIDATE: ok` at close | closed |
| T-134-SC | Tampering | npm/pip/cargo installs | low | accept | No package installed; python3 stdlib and git only | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-134-01 | T-134-19 | TEAM_ABBR still matches 1 hit inside a `frontend/package-lock.json` `integrity` value and 12 of 14 tracked binary files. These are coincidental byte matches, and editing them would corrupt the files. Carried to Phase 135, whose history rewrite must not apply the TEAM_ABBR needle to binary blobs or lockfile `integrity` lines | operator | 2026-11-07 |
| AR-134-02 | T-134-10 | Two incidental views of the real team name: CLAUDE.md's pre-scrub branding note is auto-loaded into every session, and the 134-03 executor saw the full team string once in a tracked file while diagnosing TEAM_FULL. Neither was written anywhere; the value gate passed on every commit | operator (UAT test 8) | 2026-11-07 |
| AR-134-03 | T-134-SC | No package installs; stdlib and git only | plan (134-01..06) | 2026-11-07 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-07 | 23 | 23 | 0 | orchestrator (L1 short-circuit: register authored at plan time, ASVS 1, threats_open 0) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-07
