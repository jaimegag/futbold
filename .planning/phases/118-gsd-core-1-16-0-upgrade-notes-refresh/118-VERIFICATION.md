---
phase: 118-gsd-core-1-16-0-upgrade-notes-refresh
verified: 2026-10-08T12:01:06Z
status: gaps_found
score: 11/12 must-haves verified
covered_files:
  - ".planning/config.json"
  - ".planning/phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-01-PLAN.md"
  - ".planning/phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-01-SUMMARY.md"
  - ".planning/phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-02-PLAN.md"
  - ".planning/phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-02-SUMMARY.md"
  - ".planning/phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-03-PLAN.md"
  - ".planning/phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-03-SUMMARY.md"
  - ".planning/todos/completed/2026-10-05-upgrade-gsd-core-to-1-16-0-and-re-check-claude-md-claims.md"
  - ".planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md"
  - "CLAUDE.md"
covered_digest: "v3:sha256:9913d0b97071945032c9b602386c9b3dbaa40782508d056968db70d32fbec0e1"
covered_files_note: "Memory notes live outside the repo (~/.claude/projects/-Users-jaime-workspace-futbold/memory/) and cannot be fingerprinted; their state is recorded in the report body. REQUIREMENTS/ROADMAP/STATE deliberately excluded per CLAUDE.md."
behavior_unverified: 0
overrides_applied: 0
gaps:
  - truth: "Every CLAUDE.md claim the 1.16.0 changelog touches is true on 1.16.0 (ROADMAP SC4, goal clause 'every claim CLAUDE.md ... makes about it is true on 1.16.0')"
    status: partial
    reason: "The phase's own new text about the gates.confirm_transition side effect is inaccurate. With the flag false, transition.md's interactive offer_next_phase block (the only CONTEXT.md-aware router in the /gsd-verify-work path) is skipped, and verify-work.md's replacement list leads with `/gsd-plan-phase {next}` and never checks CONTEXT.md. CLAUDE.md presents this as a benign side effect ('which are skipped too (verify-work.md prints its own next-step list)') and says 'the persisted string is even more the only signal', when there is a second, in-session signal and it points the wrong way. This contradicts the adjacent 'hands off to /gsd-discuss-phase, NEVER to /gsd-plan-phase' rule. Confirmed independently against the installed ~/.claude/gsd-core/workflows/verify-work.md (post-transition list) and transition.md (Route A block gated on `gates.confirm_transition != false`). Same finding as 118-REVIEW WR-01."
    artifacts:
      - path: "CLAUDE.md"
        issue: "§ 'A closed phase hands off to /gsd-discuss-phase' last paragraph of 'The bitter part': 'with the flag off it is skipped and the persisted string is even more the only signal' (inaccurate)"
      - path: "CLAUDE.md"
        issue: "§ 'Phase completion — still verify the checkbox': 'Two side effects: ... display-only \"Next Up\" blocks ... skipped too (verify-work.md prints its own next-step list)' (omits that the skipped block was the CONTEXT-aware router and the replacement list starts with /gsd-plan-phase)"
    missing:
      - "Prose correction only, no guard: state that the skipped Route A block is the only CONTEXT.md check in the verify-work path, that verify-work.md's own list starts with `/gsd-plan-phase {next}` with no CONTEXT.md check, and that it must be overridden per the discuss-first rule (run the `ls` check before naming any next-phase command)"
      - "Replace 'the persisted string is even more the only signal' with wording that both remaining signals (the persisted string and verify-work's printed list) point at planning"
      - "Optional, same edit: the memory note feedback-discuss-phase-before-planning.md says the correct routing in transition.md's offer_next_phase is in-session; add that in this repo it is now switched off by the flag"
---

# Phase 118: gsd-core 1.16.0 Upgrade & Notes Refresh Verification Report

**Phase Goal:** The installed GSD toolchain is 1.16.0, and every claim CLAUDE.md and the memory notes make about it is true on 1.16.0: re-verified, then updated, shrunk or retired, with the standing regression probes re-run and recorded. Docs and probes only, no new guards (CLAUDE.md calibration rules 1 and 5).
**Verified:** 2026-10-08T12:01:06Z
**Status:** gaps_found
**Re-verification:** No, initial verification

## Goal Achievement

The upgrade, the probes, the defect-2 re-probe, the memory notes and the doc-links gate all hold up under independent re-check. One goal clause fails: a claim the phase itself added to CLAUDE.md about the adopted `gates.confirm_transition: false` flag is inaccurate on 1.16.0, and it undercuts a CLAUDE.md rule that has already failed three times. The fix is a short prose edit. Under calibration rule 2 it would be this phase's one gap-closure round.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: gsd-core 1.16.0 is installed, and the installer output, including the local-patches outcome, is in the SUMMARY | ✓ VERIFIED | `~/.claude/gsd-core/VERSION` = 1.16.0. `runtime-identity --raw` = `{"packageName":"@opengsd/gsd-core","version":"1.16.0"}`. Manifest `version` = 1.16.0. 118-01-SUMMARY has `## Installer output (verbatim)`, `Local-patches notice: not printed` and `Installed gsd-core version: 1.16.0`. `~/.claude/gsd-local-patches` is absent (re-checked). |
| 2 | SC2: the three standing probes were re-run on 1.16.0 and recorded | ✓ VERIFIED | Re-run independently. `83-audit-count-sweep.sh`: `executed 10/10 assertions, 0 failed`, `=== SWEEP PASSED ===`, exit 0. `init.phase-op 87 --raw`: `phase_found: true`, phase_dir `.../v4.3-phases/87-frontend-fixes`, `has_plans: true`, `plan_count: 2`, `has_verification: true`. Own hook script: `hooks: 33 manifest entries, 33 MATCH, 0 DIFFER, 0 MISSING`, runner hash `a37d8227`, header `# gsd-hook-version: 1.16.0`. All three match the SUMMARY and the CLAUDE.md stamps. |
| 3 | SC3: defect 2 was re-probed at the v5.8 between-milestones commit, and the monitor todo was closed or restamped | ✓ VERIFIED | Re-probed against a `git archive v5.8` extraction (`fc6338a5`, no REQUIREMENTS.md): `query progress` returned `"milestone_name": null` against STATE.md `milestone_name: Backups & Test Types`. `grep -c milestone_name roadmap-parser.cjs` = 0. The todo stays in `pending/` with `resolves_phase: null`, and its status reads "UPDATED 2026-10-07 against gsd-core 1.16.0 ... **Eighth consecutive version**". The CLAUDE.md paragraph reads "Still broken on 1.16.0 ... eighth". |
| 4 | SC4a: a probe of whether `gates.confirm_transition: false` removes the wall is recorded, and the result is applied | ✓ VERIFIED | The 118-02-SUMMARY W1–W6 ledger quotes the installed source and the worktree `config-set`/`config-get`/`phase.complete` output. Re-checked: `transition.md` line 145 has `<if mode="interactive" AND="gates.confirm_transition != false">` guarding the "Ready to mark done" ask. Live `config.json` has `"gates": {"confirm_transition": false}`, `config-get gates.confirm_transition` returns `false` and `mode` returns `"interactive"`. |
| 5 | SC4b / goal: every CLAUDE.md claim the changelog touches is true on 1.16.0 | ✗ FAILED (partial) | Most claims re-check exactly: `FINGERPRINT_VERSION = 3;`, "never an input to its own digest", "UNIONED", "`stale` has ONE route", `state-transition.cjs`'s `'Ready to plan'` and template literal, `state-document.cjs`'s `'ready to plan': 'planning'`, both mark-complete regexes, the `exec` line in `gsd_run`, and the `close_phase_todos` placement. One new claim fails, see Gaps (WR-01). |
| 6 | SC4c: the memory notes the changelog touches are re-verified, updated, shrunk or retired | ✓ VERIFIED | All 10 memory entries in the 118-03 D-17 table were modified 2026-10-07 23:51–23:55 on disk. The contents match the "Claim after" column. MEMORY.md's contradicting inline `--files` archival block is replaced by a `--files-removed` pointer. Every `](x.md)` index link and `[[wikilink]]` resolves; the only "dead" hits are the format placeholders `file.md`/`kebab-slug` on MEMORY.md line 4. The four CLAUDE.md headings the notes point at exist. |
| 7 | SC5: doc-links prints `Results: N passed, 0 failed` in a clean throwaway worktree, and the scratch worktrees are removed | ✓ VERIFIED | Re-run in a fresh `git worktree add --detach <scratchpad> HEAD` (68f27de7): `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`. `archive-policy.test.sh` also passes (11). The worktree was removed, and `git worktree list` shows only main. |
| 8 | Docs and probes only, no new guards (calibration rules 1 and 5) | ✓ VERIFIED | `git diff --stat 58a160a6..HEAD -- frontend backend scripts .github` is empty. Changes are limited to CLAUDE.md, `.planning/` docs, config.json (one key) and memory notes. |
| 9 | Plan 01: the T1–T5 ledger exists, and CLAUDE.md stamps name 1.16.0 / 2026-10-07 with the per-version chains collapsed (D-04) | ✓ VERIFIED | The CLAUDE.md RETIRED region has one 1.16.0 stamp each for the sweep, init.phase-op, the hooks and the local-patches outcome. The remaining `1.15.0` mentions are version history ("v2 in 1.15.0", "#4777", the version list), not stale stamps. |
| 10 | Plan 02: no line-number citation into gsd-core `.cjs`/`.md` remains, and the `###` heading order is preserved | ✓ VERIFIED | `grep -E '\.(cjs\|md):[0-9]+\|line ~?[0-9]+'` finds only "on line 2" for the hook header (a file-format fact, not a drifting code citation). The heading list is intact, and `### Phase completion — still verify the checkbox ...` keeps its position. |
| 11 | Plan 03: the folded todo is closed under `completed/` with `CLOSED at Phase 118` and `resolves_phase: 118`, in one rename commit | ✓ VERIFIED | `git ls-files` lists only the `completed/` path. The frontmatter has `resolves_phase: 118` and status `CLOSED at Phase 118 (2026-10-07)`. Commit bbca5b78 is an `R077` rename. |
| 12 | Plans 01–03: only the main worktree is registered, and the ROADMAP Phase 118 checkbox and TOOL-03/TOOL-04/DOC-25 are left for phase completion | ✓ VERIFIED | `git worktree list` shows one entry. ROADMAP line 63 is `- [ ] **Phase 118`. REQUIREMENTS rows 61–63 read `Pending` (valid enum). |

**Score:** 11/12 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `118-01-SUMMARY.md` | Pre-install record, installer output, probe evidence, T1–T5 ledger | ✓ VERIFIED | Contains `Installed gsd-core version: 1.16.0` and all five ledger rows |
| `118-02-SUMMARY.md` | W ledger, changelog list (CL-01..49), grep list, intersection ledger, D-16 | ✓ VERIFIED | All seed issues #5095/#5118/#4974/#5170/#4869/#4905/#5060 present; `Gate-verb hits: 1` (own prose, no invocation) |
| `118-03-SUMMARY.md` | D-17 table, record-session evidence, D-10 line, todo close, final gate | ✓ VERIFIED | `## Memory note changes` with the required header; `D-10: installed 1.16.0, no amendment` |
| `CLAUDE.md` | Restamped/shrunk GSD section | ⚠️ PARTIAL | Substantive and wired; one inaccurate claim (gap) |
| `.planning/config.json` | `gates.confirm_transition: false`, mode unchanged | ✓ VERIFIED | Read back via `config-get` |
| `.planning/todos/completed/2026-10-05-...md` | Closed folded todo | ✓ VERIFIED | |
| `.planning/todos/pending/2026-08-03-...md` | Restamped monitor (defect 2 not fixed) | ✓ VERIFIED | |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| Installer paste | SUMMARY + CLAUDE.md local-patches paragraph | `Local-patches notice:` line | ✓ WIRED | CLAUDE.md: "the 1.16.0 installer (2026-10-07) printed no local-patches notice" |
| v5.8 probe | CLAUDE.md defect-2 paragraph + monitor todo | exact-equality verdict | ✓ WIRED | Both say not fixed, eighth version; reproduced here |
| transition.md gate + worktree CLI | config.json key + CLAUDE.md shrink | W-ledger written before edits | ✓ WIRED | Key present; section shrunk. Side-effect description inaccurate (gap) |
| 118-02 ledger routes | memory edits + D-17 rows | one row per note | ✓ WIRED | 8 routed notes + commit-files duplicate + MEMORY.md block = 10 rows |
| Final commit | clean-HEAD doc-links | worktree from HEAD | ✓ WIRED | Re-run at HEAD 68f27de7: 6/0 |

### Data-Flow Trace (Level 4)

Not applicable. The phase changes docs and config only and renders no dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Audit-count sweep still green | `bash .planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh` | 10/10, SWEEP PASSED, exit 0 | ✓ PASS |
| init.phase-op resolves an archived phase | `node ~/.claude/gsd-core/bin/gsd-tools.cjs query init.phase-op 87 --raw` | archive path, has_plans, plan_count 2 | ✓ PASS |
| Hook manifest integrity | own node sha256 script over the `hooks/` manifest keys | 33/33 MATCH | ✓ PASS |
| Defect 2 still present | `query progress --project-dir <git-archive of v5.8>` | `milestone_name: null` vs `Backups & Test Types` | ✓ PASS (claim "still broken" holds) |
| Flag reads back | `query config-get gates.confirm_transition` / `mode` | `false` / `"interactive"` | ✓ PASS |
| Phase completion via verify-work under the flag | needs a real `/gsd-verify-work` close | not runnable here | ? SKIP (CLAUDE.md itself says "Not yet observed through a real /gsd-verify-work close"; hand-off, not a must-have) |

### Probe Execution

| Probe | Command | Result | Status |
|---|---|---|---|
| `scripts/__tests__/doc-links.test.sh` (clean HEAD worktree) | `bash scripts/__tests__/doc-links.test.sh` | `Results: 6 passed, 0 failed` | PASS |
| `scripts/__tests__/archive-policy.test.sh` (same worktree) | `bash scripts/__tests__/archive-policy.test.sh` | `=== ARCHIVE-POLICY PASSED ===` (11) | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| TOOL-03 | 118-01 | Upgrade to 1.16.0, installer output captured, three standing probes re-run and recorded | ✓ SATISFIED | Truths 1, 2 |
| TOOL-04 | 118-01 | Defect 2 re-probed at the v5.8 close commit; monitor todo closed or restamped | ✓ SATISFIED | Truth 3 |
| DOC-25 | 118-02, 118-03 | Every changelog-touched CLAUDE.md section and memory note re-verified and updated/shrunk/retired, incl. the confirm_transition probe; doc-links clean | ✗ BLOCKED (partial) | Truths 4, 6 and 7 hold; truth 5 fails on one inaccurate CLAUDE.md claim |

No orphaned requirements. REQUIREMENTS.md maps only TOOL-03, TOOL-04 and DOC-25 to Phase 118, and every one is claimed by a plan.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| CLAUDE.md | routing paragraph ("even more the only signal") and phase-completion "Two side effects" | Inaccurate claim introduced this phase | 🛑 Blocker (goal clause) | Tells the reader the flag's routing side effect is benign when it removes the only CONTEXT-aware next-step block |
| CLAUDE.md | `.planning/debug/` open-sessions row | Quoted anchor `if (entry.name === DEBUG_KNOWLEDGE_BASE_FILENAME) continue;` spans two source lines (audit.cjs 295–296), so a literal grep returns 0 | ℹ️ Info | 118-REVIEW IN-02. The fact is true; only grep-ability is affected |
| CLAUDE.md | "phase.complete does not touch PROJECT.md" | Omits the `completed_plans`-stale finding this phase recorded | ℹ️ Info | 118-REVIEW IN-01. Covered by the record-session memory note, so not false |
| .planning/STATE.md:127, .planning/PROJECT.md:825 | — | Still say "seventh"/1.15.0 for defect 2 | ⚠️ Warning | Outside the goal's named scope (CLAUDE.md + memory). Known hand-off for the phase-close pass |
| .planning/STATE.md:153, .planning/PROJECT.md:91 | — | Still call the 2026-10-05 todo pending | ⚠️ Warning | Same: a phase-close hand-off, not in goal scope |

No `TBD`/`FIXME`/`XXX` debt markers in CLAUDE.md.

### Human Verification Required

None as a must-have. Hand-off: the first real `/gsd-verify-work` close under `gates.confirm_transition: false` (this phase's or Phase 119's) is the first real-world confirmation that the checkbox write lands without the prompt. CLAUDE.md already says to keep the checkbox grep until that happens.

### Gaps Summary

One gap, with a single root cause: the CLAUDE.md text that documents the adopted `gates.confirm_transition: false` flag gets the flag's routing side effect wrong.

On 1.16.0, `transition.md`'s interactive `offer_next_phase` Route A block (`<if mode="interactive" AND="gates.confirm_transition != false">`) is the only place in the `/gsd-verify-work` path that runs `ls ...CONTEXT.md` and prints `/gsd-discuss-phase [X+1]` when none exists. With the flag off, that block is skipped. What remains is `verify-work.md`'s own list (`- /gsd-plan-phase {next} — Plan next phase`, then `/gsd-execute-phase {next}`), which never checks CONTEXT.md. CLAUDE.md calls the skip a side effect covered by "verify-work.md prints its own next-step list", and says the persisted string becomes "even more the only signal". In fact a second, in-session signal remains, and it points at `/gsd-plan-phase`. That is exactly the handoff the adjacent rule forbids, and that rule has failed three times.

The phase goal requires every CLAUDE.md claim about the toolchain to be true on 1.16.0. This one is the phase's own new text, so it is squarely in scope. The fix is a few lines of prose (see `gaps.missing`) with no new guard, consistent with calibration rules 1 and 5. It would be the phase's single permitted gap-closure round (rule 2). Nothing in Phase 119 (residuals paydown: GCP bootstrap, README command, avatar tap target, Get Link dialog) covers it, so it is not deferred.

If the operator prefers to accept the wording as is, an override would look like this. It is not recommended, because the fix costs less than the override:

```yaml
overrides:
  - must_have: "Every CLAUDE.md claim the 1.16.0 changelog touches is true on 1.16.0"
    reason: "<operator reason>"
    accepted_by: "<name>"
    accepted_at: "<ISO timestamp>"
```

Hand-offs outside goal scope, for the phase-close pass: the STATE.md (127, 153) and PROJECT.md (91, 825) lines; 118-REVIEW IN-01 and IN-02 (info); the ROADMAP checkbox and the TOOL-03/TOOL-04/DOC-25 flips via `phase.complete 118`; and the `close_phase_todos` manual check after `/gsd-verify-work`. The folded todo is already closed, and the monitor todo stays open by design.

---

_Verified: 2026-10-08T12:01:06Z_
_Verifier: Claude (gsd-verifier)_
