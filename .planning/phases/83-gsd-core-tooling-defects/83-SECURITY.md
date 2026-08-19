---
phase: 83
slug: gsd-core-tooling-defects
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: 2026-08-20
---

# Phase 83 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Register authored at plan time (`register_authored_at_plan_time: true`) across all three
PLAN.md `<threat_model>` blocks, so the audit verified mitigations rather than scanning for
new threats. Every mitigation below was checked against the live filesystem, git history, or
by re-running the relevant command — not accepted from SUMMARY narration.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| local machine → github.com (`gh`) | Outbound queries to a public tracker under the operator's authenticated account | Search terms only; no repository content (filing was declined) |
| upstream issue text → `83-TRIAGE.md` | Issue titles/bodies from a public tracker ingested into a planning doc a later agent reads as instructions | Untrusted third-party text |
| this repo → `~/.claude/gsd-core/` | An edit here leaves the repo's blast radius and affects every GSD workflow in every project on this machine; no CI in this repo can gate it | Executable JavaScript (`audit.cjs`) |
| scratch fixture → real `.planning/` | The sweep constructs `.planning`-shaped trees; a path error would let a fixture operation touch the live planning directory | Fixture markdown files |
| installer/update → patched file | `/gsd-update` performs a clean install that can overwrite the patch unless hash-comparison and reapply detect it | Patched source file |
| this repo → public GitHub issue | Content would leave the machine permanently under the operator's real identity | None — publication declined at checkpoint |
| operator decision → autonomous execution | A one-way action sits behind a blocking checkpoint; the executor must not widen approved scope | Authorization decision |
| phase records → future sessions | `CLAUDE.md` and the todo are read as instructions by later agents; a stale entry actively misdirects | Operational guidance |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-83-01 | Tampering | `~/.claude/gsd-core/` during triage | medium | mitigate | `detect-custom-files` re-checked after every 83-01 task, `custom_count: 0` throughout triage, before any patch. Distinct from T-83-11's question and sound for this one ("did a new file appear") | closed |
| T-83-02 | Spoofing | Upstream issue identity | medium | mitigate | Issue/PR states via `gh issue view`/`gh pr view --json number,title,state,closedAt` against pinned `open-gsd/gsd-core`; verbatim JSON recorded for #3017, #2766, #2832, #3458 | closed |
| T-83-03 | Tampering | Untrusted issue text in `83-TRIAGE.md` | medium | mitigate | Upstream titles/bodies transcribed as quoted evidence only; imperative text treated as data, never instruction | closed |
| T-83-04 | Repudiation | Triage conclusions without evidence | high | mitigate | Every route cites a verbatim command with observed hit count, or an issue number with observed state; live reproduction pairs recorded for defect 1 | closed |
| T-83-05 | Information disclosure | `gh` queries from operator's account | low | accept | Filing deferred to a blocking checkpoint that ran and blocked; `gh search issues --author jaimegag` → `[]`, re-run independently | closed |
| T-83-06 | Tampering | `audit.cjs` — global blast radius | high | mitigate | Change confined to `countReal`; live grep confirms `slice(0, 5)`, sentinel push, and renderer each present exactly once and unmodified; pristine snapshot (sha256 `488cc69e…`, matches manifest) + committed diff make it revertible | closed |
| T-83-07 | Tampering | Evidence weakening to produce a green count | high | mitigate | On-disk pending-todo count unchanged at 9; live `audit-open` reports `counts.todos: 9` matching disk; fixture expected values are synthetic and independent of repo state | closed |
| T-83-08 | Denial of service | `audit-open` for all workflows on this machine | high | mitigate | Sweep re-run live: 10/10 PASS, exit 0, covering missing/empty/1/4/5/6/7/9/idempotency/ordering | closed |
| T-83-09 | Elevation of privilege | Fixture ops escaping into live `.planning/` | medium | mitigate | Sweep re-run; scratch base fully removed afterward, `git status --porcelain` clean. **The original implementation did leak** (2 idempotency JSON files + the scratch base) — a real gap against the register's "removes only what it created" claim, remediated in `0907408` and re-verified | closed |
| T-83-10 | Repudiation | Out-of-repo change with no reviewable record | high | mitigate | `83-audit-cjs-count-fix.patch` (target path, baseline version, baseline sha256) and `83-POST-FIX-REPRO.md` committed in-repo; commits `a72b2b7`/`f4203ba` confirmed | closed |
| T-83-11 | Tampering | `/gsd-update` silently discarding the patch | medium | mitigate | **Planned control does not exist; corrected control does.** `detect-custom-files` verified to still report `custom_count: 0` — it only flags files absent from the manifest, never a content change to a manifest-known path. Real trigger is `saveLocalPatches`' `currentHash !== originalHash` (read directly at `install.js:9809`); hashes reproduced independently (`18b792aa…` on-disk vs `488cc69e…` manifest — they differ). Correction documented in `83-TRIAGE.md`, `83-POST-FIX-REPRO.md`, and `CLAUDE.md` | closed |
| T-83-12 | Information disclosure | Upstream issue body from operator's account | high | mitigate | Blocking checkpoint ran; operator selected `file-none` on 2026-08-20, recorded verbatim with date. `gh search issues --author jaimegag` → `[]`. No issue published, so no disclosure occurred; draft bodies remained local | closed |
| T-83-13 | Elevation of privilege | Executor broadening the approved action | high | mitigate | `gh search issues --author jaimegag` empty; no `gh issue create` run. Action taken (nothing filed) matches the `file-none` selection exactly | closed |
| T-83-14 | Repudiation | Undocumented patch on a shared global toolchain | high | mitigate | `CLAUDE.md:82-107` names the patched file, the `/gsd-reapply-patches` requirement, the detection command *with its corrected caveat*, the recovery diff, and the re-proof command | closed |
| T-83-15 | Tampering | Close-out silently dropping a live obligation | medium | mitigate | Todo confirmed still in `todos/pending/` (not `completed/`), `do_at` rewritten to the v4.2-close window, section 3's zsh `nomatch` workaround intact verbatim | closed |
| T-83-16 | Denial of service | Patch reverted by a later `/gsd-update` without notice | medium | accept | Not preventable from inside this phase. Detection, restoration, recovery diff, and re-proof all named and independently confirmed functional; residual accepted and recorded as a backstop truth carried into `83-UAT.md` | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| R-83-01 | T-83-05 | Searching a public repository discloses only query terms already public in the upstream codebase. No repository content was transmitted — issue filing, which would carry content, was declined at the checkpoint | jaimegag | 2026-08-20 |
| R-83-02 | T-83-16 | A later `/gsd-update` can revert the out-of-repo patch and no control inside this phase can prevent an operator action taken afterward. Mitigated as far as possible by detection (`saveLocalPatches` hash comparison), restoration (`/gsd-reapply-patches`), recovery (committed unified diff), and re-proof (the sweep). Carried as the single open UAT item in `83-UAT.md` | jaimegag | 2026-08-20 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-08-20 | 16 | 16 | 0 | gsd-security-auditor (ASVS L1, block_on high) |

### Notes from this audit

- **T-83-11 required correcting the register, not just verifying it.** The mitigation as planned
  (`detect-custom-files` transitioning `0 → 1`) is false and would have provided no protection.
  The threat is closed on the corrected mechanism, which was verified independently by reading
  the installer source and reproducing both hashes — not by trusting the plan text.
- **T-83-09's control was genuinely weaker than the register asserted** until commit `0907408`.
  Code review caught one leak; measuring that fix surfaced a second. Closed against current code.
- `83-REVIEW.md` IN-01 (no guard on a caller-supplied `$BASE`) was assessed and deliberately not
  filed as an unregistered flag: it is a residual variant of the already-registered T-83-09
  boundary, flagged optional by the reviewer, and the default `mktemp -d` path is unaffected.
- No `## Threat Flags` sections exist in any SUMMARY.md for this phase.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-08-20
