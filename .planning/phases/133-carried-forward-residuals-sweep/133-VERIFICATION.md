---
phase: 133-carried-forward-residuals-sweep
verified: 2026-10-30T23:00:00Z
status: human_needed
score: 17/17 must-haves verified
covered_files:
  - .planning/phases/133-carried-forward-residuals-sweep/133-01-PLAN.md
  - .planning/phases/133-carried-forward-residuals-sweep/133-01-SUMMARY.md
  - .planning/phases/133-carried-forward-residuals-sweep/133-02-PLAN.md
  - .planning/phases/133-carried-forward-residuals-sweep/133-02-SUMMARY.md
  - .planning/phases/133-carried-forward-residuals-sweep/133-03-PLAN.md
  - .planning/phases/133-carried-forward-residuals-sweep/133-03-SUMMARY.md
  - .planning/phases/133-carried-forward-residuals-sweep/133-BROWSER-CHECK.md
  - .planning/phases/133-carried-forward-residuals-sweep/133-CONTEXT.md
  - .planning/phases/133-carried-forward-residuals-sweep/133-REVIEW-DISPOSITION.md
  - .planning/phases/133-carried-forward-residuals-sweep/133-REVIEW.md
  - CLAUDE.md
  - frontend/src/features/roster/GetLinkDialog.test.tsx
covered_digest: "v3:sha256:d42bcfc3978ffd24d76cef6e911e33ba2fd407f86e97dfbfe0245bc038afdd01"
covered_files_note: "PROJECT.md, STATE.md, ROADMAP.md and REQUIREMENTS.md are left out per CLAUDE.md § Verification fingerprints. 133-VALIDATION.md is left out because it is a draft that /gsd-validate-phase 133 will edit, which would make this report stale for no code change."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 16/17
  gaps_closed:
    - "SC-1 re-check: every strike's written reason is accurate against current code, docs and tooling (PROJECT.md:956 reworded in e4cae077 to match the corrected CLAUDE.md:562)"
  gaps_remaining: []
  regressions: []
flagged_prohibitions:
  - statement: "133-02: MUST NOT ... file the defect upstream (operator decision 2026-08-22, monitor-only)"
    verification: judgment
    verdict: "non-authoritative LLM judge: no sign of filing anywhere in the repo or the phase records; the local-patch half is enforced (all 286 gsd-core/bin/lib files match the install manifest). Whether an upstream issue was filed cannot be seen from the repo."
    flag: "unverified-prohibition — human review recommended"
human_verification:
  - test: "Confirm that no upstream gsd-core issue was filed for defect 2 (the `milestone_name` read path) during Phase 133"
    expected: "No issue filed; defect 2 stays a local monitor only, per the 2026-08-22 operator decision (CLAUDE.md:639)"
    why_human: "Judgment-tier prohibition from 133-02. Filing an issue on GitHub leaves no trace in the repo, so only the operator can confirm it"
---

# Phase 133: Carried-Forward Residuals Sweep Verification Report

**Phase Goal:** The residuals PROJECT.md has carried forward are each settled, fixed or closed with a reason, so v6.1 hands over an empty list instead of a longer one.
**Verified:** 2026-10-30T23:00:00Z
**Status:** human_needed (all 17 must-haves verified; one judgment-tier prohibition needs the operator's confirmation)
**Re-verification:** Yes, after gap closure (e4cae077)

## Goal Achievement

The goal is achieved. The carried-forward list has 0 open bullets (8 struck in place, each with an accurate, re-checked reason), and STATE.md's Open Gaps lists only the two out-of-scope todos. The C8 fix is real and proven by its behaviour, not just its presence, and the defect-2 record matches a fresh probe. The one gap from the initial pass is closed. That gap was the PROJECT.md:956 reason text, which repeated the sentence the code review had corrected in CLAUDE.md. The status is `human_needed`, not `passed`, for one reason only. A judgment-tier prohibition ("do not file defect 2 upstream") cannot be observed from the repo, so it goes to the operator instead of being absorbed into a pass.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC-1 / DEBT-01: the "Carried forward, not yet scoped" list ends empty | ✓ VERIFIED | awk count of top-level bullets not starting `- ~~` between the heading (PROJECT.md:941) and `<details>` (:966) = **0**; 8 bullets struck at :947, :952, :954, :955, :956, :958, :959, :961 |
| 2 | SC-1: every strike's reason was re-checked and is accurate against current code, docs and tooling | ✓ VERIFIED (re-verified after e4cae077) | All 8 reasons re-checked true (table below). :956 now says a *single* `--fix` pass does not reconcile REVIEW.md (129 and 132), that only `--fix --auto` can leave it `clean`, that hand fixes leave it unchanged (130 and 131), and that REVIEW-DISPOSITION.md is the per-finding record and wins over REVIEW-FIX.md. This matches CLAUDE.md:562 and resolves WR-01/WR-02/IN-01/IN-02 in PROJECT.md too. The "all four v6.1" count is gone |
| 3 | SC-2: nothing closed by silence; each strike names its reason (fixed with commit/phase, accepted under rules 1 and 5, already current, or upstream) | ✓ VERIFIED | Every struck line carries `**closed 2026-10-30 in Phase 133**:` or `**reclassified …**:` plus a reason; defect 2 is reclassified as a standing upstream monitor, not closed |
| 4 | SC-3: the frontend change passes lint, test and build; no backend change | ✓ VERIFIED | Verifier's own run: `npm run lint` exit 0, `npm run test` exit 0 (`Test Files  53 passed (53)`, `Tests  675 passed (675)`), `npm run build` exit 0. No backend file changed since f8a052f7. e4cae077 touches no code |
| 5 | SC-4 / D-01: SEED-001 closed against Phase 129's written NO-GO, not re-decided; seed stays dormant | ✓ VERIFIED | PROJECT.md:955 quotes 129-SEED-001-ASSESSMENT.md:627 verbatim; precondition 7 matches the strike's wording; seed `status: dormant`; no change under `.planning/seeds` |
| 6 | SC-4 / D-12: STATE.md Open Gaps lists nothing PROJECT.md closed; only the two pending todos remain, with the D-10 sentence | ✓ VERIFIED | Open Gaps has exactly 1 bullet naming both todo files and ending "…stays under test until upstream fixes it (Phase 133, D-10)." |
| 7 | D-07: the top-level `beforeEach` in GetLinkDialog.test.tsx opens with `vi.resetAllMocks();`; no clear-only call left | ✓ VERIFIED | GetLinkDialog.test.tsx:83-84; `grep -c clearAllMocks` = 0; commit 668a1219 changes this one line only |
| 8 | D-07 red-check: against a regressed component, C8 is masked by C6's leaked queue before the fix and unmasked after | ✓ VERIFIED (behavioural) | Reproduced independently in a scratch worktree (WR-02 guard deleted, C6 made to throw after queueing): pre-fix `Tests  1 failed \| 1 passed \| 30 skipped (32)`; fixed `Tests  2 failed \| 30 skipped (32)`. Worktree removed |
| 9 | D-07 no weakening: 32 `it(` blocks, none skipped/focused, all pass; only that frontend file changed | ✓ VERIFIED | 32 `it(`; no `.skip/.only/.todo`; `Tests  32 passed (32)` |
| 10 | D-06: the confirm-regenerate and no-token Generate views measured separately at 360px in Chrome; each contentOver ≤ 0 and dialogOverflowX 0; `Verdict: PASS` | ✓ VERIFIED (from committed record) | 133-BROWSER-CHECK.md (7ecc9009) has one row per view, each `"width":360,"contentOver":0,"dialogOverflowX":0`; the plan verify prints `BROWSER-360-OK`. The interactive session took the measurement, and it cannot be re-run headless |
| 11 | D-06 / D-05: no overflow, so GetLinkDialog.tsx unchanged; both `aria-live="polite"` attributes kept (IN-03 accepted) | ✓ VERIFIED | `git diff --quiet 668a1219~1 HEAD -- …GetLinkDialog.tsx` exits 0; 2 `aria-live="polite"` |
| 12 | D-11: defect 2 re-probed on the installed gsd-core at tag `v6.0`; the CLAUDE.md lead matches the outcome | ✓ VERIFIED | Verifier re-probe: VERSION 1.18.0; `query progress` at v6.0 (`fd6251fe`) gave `milestone_name=null`, while the tag's STATE.md has `Roster Rework, Residuals & Railway Off`. CLAUDE.md:626 `**Still broken on 1.18.0 … ninth version probed.**`; :636 records 1.17.0 as never probed |
| 13 | D-10: the monitor continues; CLAUDE.md cites the pending todo; the todo is untouched | ✓ VERIFIED | CLAUDE.md:637-639; no diff under `.planning/todos`; the same two files are in `pending/` |
| 14 | D-09: CLAUDE.md has the `### REVIEW.md \`status:\` is not the record after \`--fix\`` subsection between Verification fingerprints and `gsd commit --files`; no REVIEW.md hand-edited | ✓ VERIFIED | Headings at CLAUDE.md:520, :560, :564; body corrected by 583a75fc; the only REVIEW.md in the phase diff is the *added* 133-REVIEW.md |
| 15 | Edit in place, history intact: 18 bullets, same titles and order; diff exactly 8 removed `- **` / 8 added `- ~~**`; milestones, seeds, todos and REVIEW.md untouched | ✓ VERIFIED (re-checked after e4cae077) | `git diff -U0 f8a052f7 HEAD -- .planning/PROJECT.md`: r=8 o=0 a=8 x=0; the title list before and after is identical; :956 keeps the strike shape, date, `(D-09)` and the original remainder ("A gsd-core behaviour, not a repo defect — monitor, not yet filed.") |
| 16 | D-08: 133-VALIDATION.md exists as a `status: draft` seed with 8 Per-Task rows (TEST-F1 closed as a held habit, no rule added) | ✓ VERIFIED | Frontmatter `phase: "133"`, `status: draft`; 8 task rows; Manual-Only section. Draft status is expected: `/gsd-validate-phase 133` comes later |
| 17 | doc-links green in a clean worktree of HEAD; full `scripts/__tests__` loop green | ✓ VERIFIED | Clean worktree at e4cae077: `=== DOC-LINKS PASSED ===`. At 850c7aca, archive-policy passed and the loop over all 13 suites returned rc=0. e4cae077 changes only PROJECT.md, which doc-links excludes as a historical record, and 133-REVIEW-DISPOSITION.md, which no suite reads |

**Score:** 17/17 truths verified (0 present, behaviour-unverified)

### Reason re-check (each strike, against the live repo)

| Bullet | Claim checked | Result |
|---|---|---|
| v5.8 | OPS-20 shipped in Phase 119 (v5.9-REQUIREMENTS.md:39: fresh bootstrap-gcp.sh run on a throwaway project, with backups); `tsconfig.test.json:7` comment; `:8` `"src/**/*.d.ts"` | true |
| v5.7 | CLAUDE.md:749 "so V19 is the next migration"; newest migration `V18__drop_player_positions.sql`; DOC-26, ROST-17 `Phase 119 \| Complete`; ROST-24 `Phase 124 \| Complete` | true |
| v5.6 Phase 111 | ROST-18 is IN-07 (v5.9-REQUIREMENTS.md:42); contentOver 0/0 in 133-BROWSER-CHECK.md; C8 fix 668a1219 | true |
| SEED-001 | NO-GO quote verbatim; seed dormant | true |
| REVIEW.md frontmatter | 129-, 130-, 131- and 132-REVIEW.md all `status: issues_found`; REVIEW-FIX.md exists only for 129 and 132; 130 and 131 have REVIEW-DISPOSITION.md only; CLAUDE.md:562 says DISPOSITION wins over REVIEW-FIX | true (after e4cae077) |
| Phase 87 CR-01 | `MatchDetailPage.test.tsx:389` `not.toBe('badge')`; CLAUDE.md § UI Components documents it | true |
| gsd-core defect 2 | re-probe on 1.18.0 at v6.0 still null | true |
| TEST-F1 | VALIDATION.md present for 129–132; 133 seeded | true |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `frontend/src/features/roster/GetLinkDialog.test.tsx` | `vi.resetAllMocks();` first in the top-level beforeEach | ✓ VERIFIED | One-line change, exercised by the red-check |
| `.planning/phases/133-…/133-BROWSER-CHECK.md` | two 360px M lines plus Verdict | ✓ VERIFIED | Committed in 7ecc9009; cited by PROJECT.md:954 |
| `CLAUDE.md` | defect-2 record (D-10/D-11) and the D-09 note | ✓ VERIFIED | :560-562, :626-639 |
| `.planning/PROJECT.md` | 8 struck bullets, 0 open, accurate reasons | ✓ VERIFIED | :956 corrected in e4cae077 |
| `.planning/STATE.md` | Open Gaps holds two todos only | ✓ VERIFIED | One bullet |
| `.planning/phases/133-…/133-VALIDATION.md` | draft seed with a Per-Task Verification Map | ✓ VERIFIED | 8 rows |
| `.planning/phases/133-…/133-REVIEW-DISPOSITION.md` | per-finding record of the review | ✓ VERIFIED | Its follow-up paragraph records that the PROJECT.md copy was corrected for WR-01/WR-02/IN-01/IN-02; IN-03 stays a named residual with a reason (D-10) |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| GetLinkDialog.test.tsx top-level beforeEach | playerViewApi vi.fn mocks | `vi.resetAllMocks` before SHARE-03's nested default | ✓ WIRED | The red-check proves the queue is drained |
| 133-BROWSER-CHECK.md | PROJECT.md v5.6 Phase 111 strike | quotes contentOver | ✓ WIRED | :954 |
| CLAUDE.md defect-2 paragraph | pending monitor todo | path citation | ✓ WIRED | doc-links resolves it in a clean checkout |
| PROJECT.md defect-2 strike | CLAUDE.md paragraph and the todo | "standing upstream monitor" | ✓ WIRED | :959 |
| STATE.md Open Gaps | PROJECT.md list | "holds two todos" | ✓ WIRED | No closed residual remains in STATE.md |
| PROJECT.md REVIEW.md strike | CLAUDE.md D-09 subsection | paraphrase of the reading rule | ✓ WIRED | Matches CLAUDE.md:562 after e4cae077 |

### Data-Flow Trace (Level 4)

Not applicable. The phase changes a test file and planning or doc records, and renders no dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| C8 fix: file green | `npx vitest run src/features/roster/GetLinkDialog.test.tsx` | `Tests  32 passed (32)` | ✓ PASS |
| C8 unmasked against a regressed component | scratch-worktree red-check, `-t "C6:\|C8:"` | before `1 failed \| 1 passed`, after `2 failed` | ✓ PASS |
| Frontend gate (run once) | `npm run lint && npm run test && npm run build` | all exit 0; 53 files / 675 tests | ✓ PASS |
| Defect-2 still broken on 1.18.0 | `query progress` in a v6.0 worktree | `milestone_name=null` vs STATE `Roster Rework, Residuals & Railway Off` | ✓ PASS (matches record) |
| Browser record parses | 133-01 Task 3 verify | `BROWSER-360-OK` | ✓ PASS |
| No real link generated/regenerated during the measurement | `select max(created_at) from player_access_tokens` (read-only; generateToken deletes and inserts with `createdAt = now`) | `2026-07-05 17:07:55` | ✓ PASS |
| No local gsd-core patch | sha256 of `gsd-core/bin/lib/*` vs `gsd-file-manifest.json` | 286 match, 0 differ | ✓ PASS |
| Gap fix keeps the diff gate | `git diff -U0 f8a052f7 HEAD -- .planning/PROJECT.md` plus a title diff | r=8 o=0 a=8 x=0; titles identical | ✓ PASS |
| Gap fix keeps doc-links green | clean worktree at e4cae077 | `=== DOC-LINKS PASSED ===` | ✓ PASS |

### Probe Execution

No `scripts/*/tests/probe-*.sh` is declared or implied by this phase. Step 7c: not applicable.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| DEBT-01 | 133-01, 133-02, 133-03 | Every residual carried forward in PROJECT.md is re-checked against current code and either fixed or closed with a reason; the list ends empty | ✓ SATISFIED | List empty (truth 1), all 8 reasons accurate (truth 2), STATE.md agrees (truth 6). REQUIREMENTS.md still reads `Pending`, which is expected: the phase transition owns that flip |

No orphaned requirements. REQUIREMENTS.md maps only DEBT-01 to Phase 133, and all three plans claim it.

### Prohibitions

| Plan | Prohibition | Disposition | Evidence |
|---|---|---|---|
| 01 | No GetLinkDialog.tsx change absent an overflow; aria-live kept | verified | diff empty; 2 aria-live |
| 01 | Never click "Yes, regenerate"/"Generate Link"; POSTs stubbed | verified | newest token row 2026-07-05; record says the stub logged no POST |
| 01 | No mutation, screenshot, token or player name committed | verified | phase diff holds only md files and the 1-line test change; no UUID; record names no player |
| 01 | No test/guard beyond the D-07 line | verified | one-line test diff; no `scripts/__tests__` change |
| 01 | Nothing measured below 360px | verified (record) | only 360 rows |
| 02 | Todos untouched | verified | diff empty |
| 02 | No REVIEW.md hand-edit | verified | only the added 133-REVIEW.md |
| 02 | No local gsd-core patch / no upstream filing | patch half verified; **filing half flagged, needs a human** | manifest match; filing cannot be seen from the repo (see Human Verification) |
| 02 | CLAUDE.md cites no phase-133 path | verified | `grep -c 133-carried-forward CLAUDE.md` = 0 |
| 03 | Todos untouched | verified | as above |
| 03 | History byte-identical | verified | 8/8 diff; milestones/seeds unchanged |
| 03 | No silent/unchecked closure | verified | every reason re-checked (table above) |
| 03 | SEED-001 not re-decided, stays dormant | verified | |
| 03 | No CLAUDE.md rule/guard/test added to close a residual | verified | 133-03 commits do not touch CLAUDE.md; the D-09 note was decided in CONTEXT |
| 03 | No REQUIREMENTS/ROADMAP/MILESTONES/STATE-frontmatter edits by 133-03 | verified | 133-03 commits touch PROJECT.md, the STATE.md body (hunk at :108) and VALIDATION only |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| (lines this phase added in CLAUDE.md, PROJECT.md, STATE.md, test file, browser record) | n/a | TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER | none found | n/a |

ℹ️ Info: the plans' one-shot verify commands that count `*-REVIEW.md` files at `status: issues_found` (`= 4`, 133-03 Task 2) would now count 5 because 133-REVIEW.md exists. That is expected drift in a one-shot verify, not a defect in the shipped repo.

ℹ️ Info: 133-REVIEW IN-03 (the monitor todo still records the 1.16.0 probe) is a NAMED RESIDUAL in 133-REVIEW-DISPOSITION.md, with a written reason tied to D-10 ("The todo is not touched"). That is an accepted carry under rule 2(b) and not a gap.

### Human Verification Required

#### 1. Defect 2 not filed upstream

**Test:** Confirm that no gsd-core issue was filed upstream for defect 2 (the `milestone_name` read path) during this phase.
**Expected:** None filed. The defect stays a local standing monitor, per the 2026-08-22 operator decision (CLAUDE.md:639, "Not filed upstream … standing monitor only").
**Why human:** This is a judgment-tier prohibition in 133-02. Filing on GitHub leaves no trace in the repo, so the verifier's "nothing suggests it was filed" is non-authoritative. The local-patch half of the same prohibition is verified: 286 of 286 gsd-core lib files match the install manifest.

### Gaps Summary

There are no open gaps. The initial pass found one: PROJECT.md:956's reason clause repeated the REVIEW.md sentence that the code review had corrected in CLAUDE.md. Commit e4cae077 reworded it to match CLAUDE.md:562. It kept the strike shape, date, `(D-09)` and original remainder, and recorded the follow-up in 133-REVIEW-DISPOSITION.md. The re-check confirms the new text is accurate against the four REVIEW.md, REVIEW-FIX.md and REVIEW-DISPOSITION.md files. PROJECT.md's diff against the phase base is still exactly 8 removed and 8 added lines, the titles are unchanged, and doc-links passes in a clean worktree. Nothing regressed.

---

_Verified: 2026-10-30T23:00:00Z_
_Verifier: Claude (gsd-verifier)_
