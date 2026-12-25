# Phase 153: Visibility Flip & Public Settings - Pattern Map

**Mapped:** 2026-12-24
**Files analyzed:** 12 (ops/docs phase, no application code; counts and paths only, no values)
**Analogs found:** 10 / 12 (the live `gh api` settings have no repo analog; payloads come from CONTEXT "Reusable Assets")

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match |
|---|---|---|---|---|
| `153-0N-SUMMARY.md` (D-01 measurement record, counts only) | record | transform | `.planning/milestones/seeds/SEED-001-gcp-identity-history-scrub.md` lines 101-120 ("Precondition record - 2026-12-20, HEAD ... (precondition 7)") | exact |
| Run deletion record (D-02, in SUMMARY) | record | batch, one-way | `150-04-PLAN.md` line 37 (`gh api -X DELETE repos/{owner}/{repo}/actions/runs/<id>`, one by one) and `150-04-SUMMARY.md` line 12 ("121 older runs deleted") | exact |
| Flip checkpoint (D-03) | checkpoint | request-response | `150-01-PLAN.md` line 189 (human-action gate checkpoint); memory notes "probe before re-running prod commands", "UAT: dry-run first" | role-match |
| Public settings read-back record (D-11, D-12) | record | request-response | none in repo | none |
| `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md` to `.planning/todos/completed/` | todo move | file-I/O | `git mv` of prior todos into `completed/` (e.g. `completed/2026-11-03-scrub-minors-names-from-head-and-history.md`); Close procedure step 2 | exact |
| `.planning/phases/150-pre-flip-sweep-exposure-review/150-VERIFICATION.md` | report | transform | its own `covered_files_note:` (line ~30); CLAUDE.md "Repoint after the archive move"; v6.2 reports `135-VERIFICATION.md`, `136-VERIFICATION.md` under `.planning/milestones/v6.2-phases/` | exact |
| `CLAUDE.md` lines 919-922 (GitHub-side exposure bullet) | doc | prose | same section, adjacent bullets 915-918 | exact |
| `.planning/PROJECT.md`, `STATE.md`, `ROADMAP.md`, `REQUIREMENTS.md` | doc | prose | see citation inventory | exact |
| `153-0N-PLAN.md` verify command | test | batch | `152-02-PLAN.md` line 146 (clean-checkout worktree doc-link run) | exact |
| `SECURITY.md` (D-18, only if wrong) | doc | prose | Phase 152 CONTEXT D-11..D-15 | role-match |
| `scripts/__tests__/doc-links.test.sh` (`ALLOW_ABSENT` line 121) | test | n/a | not expected to change (a `git mv` target stays tracked) | n/a |

## Pattern Assignments

### Counts-only measurement record (D-01)
**Analog:** SEED-001 lines 101-120. It has a header `## Precondition record - <date>, HEAD <short sha> (...)` and a one-line scope statement ("Run read-only ...; labels and counts only, values stayed in `local/`"). Then come numbered `PASS`/`FAIL` entries. The measurement entry reads: "The all-objects measurement (v6.2 tooling, `--scope objects`) reads 0 in 42 of 42 SCOPE cells ... its control, the kept-label run, reads 508 GCP `obj_blobs`, so the needles fire." Copy that shape: HEAD sha, result line, 0 of 42, and a control. The command is in CLAUDE.md line 923 (the "Re-run the measurement" bullet). Any non-zero row stops the flip (D-01).
Note: the SEED file is tracked (verified with `git ls-files`).

### Run deletion (D-02)
**Analog:** 150-04-PLAN.md line 37. Delete runs one at a time with `gh api -X DELETE repos/{owner}/{repo}/actions/runs/<id>`, since gh fills in owner and repo. Take the count before and after (expect 0 after), and record dispatches made later by id. Run the delete only after explicit operator approval.

### Todo move (D-06, D-07)
- Use `git mv` with no content edit, then confirm the blob is identical: compare `git rev-parse <base>:<old>` with `git hash-object <new>`.
- In the same commit, repoint the `150-VERIFICATION.md` `covered_files` entry (line 23). Then run `gsd_run query verification.fingerprint <phaseDir> --files <list>`, write back `covered_digest` (currently `v4:`) and update `covered_files_note:`. Never hand-write the digest.
- The base is the oldest hit of `git log --format=%H -S '<digest>' -- <report>`. Every other covered file must be unchanged since that commit, or the report is re-verified instead.
- Commit with `--files-removed` for the old path.

### Doc-link gate (clean checkout), copy verbatim from 152-02-PLAN.md line 146
```
( WT="$(mktemp -d)/check"; git worktree add --detach "$WT" HEAD >/dev/null 2>&1 && (cd "$WT" && bash scripts/__tests__/doc-links.test.sh > ../doc-links.out 2>&1); RC=$?; grep -E 'scan set is|Results:' "$(dirname "$WT")/doc-links.out"; git worktree remove --force "$WT" >/dev/null 2>&1; rm -rf "$(dirname "$WT")"; exit $RC ) && echo DOC_LINKS_CLEAN_OK
```
The run covers HEAD, so commit the changes first.

### CLAUDE.md bullet (D-09)
Edit lines 919-922 in place. Keep "105 of 107 sampled" and "the other 2 were never pushed". Replace "A Support purge was requested on 2026-11-13 and is pending. Going public is blocked by the two preconditions in `<todo path>`." with the confirmed outcome: purge confirmed 2026-12-17, the 2026-12-19 sweep read 0 of 3,600 fetchable, public as of the flip date, and the todo path repointed to `completed/`.

### Public settings (D-11, no analog)
Use the payloads listed in CONTEXT "Reusable Assets". Read each setting back with `gh api` and record keys and values only. The ruleset targets `refs/heads/main` with deletion and non_fast_forward rules and an empty bypass list (D-12). Pre-flip 403, 422 and 404 responses were measured on 2026-12-23, so the flip comes first. Planner's choice for OPS-33: scratch branch with a temporary copy of the ruleset, or read-back only.

## Live citations of the old todo path (`.planning/todos/pending/2026-11-05-make-repo-public-with-license.md`) to repoint (D-08)

| File:line | Action |
|---|---|
| `CLAUDE.md:922` | repoint (merged with the D-09 rewrite) |
| `.planning/ROADMAP.md:71` | repoint; also fix the `resolves_phase: null` claim (D-10) and SC5 wording "every live citation" |
| `.planning/REQUIREMENTS.md:9` | repoint |
| `.planning/STATE.md:46` | repoint and update the wording (Open Items line) |
| `.planning/PROJECT.md:1160` | mentions the filename only, without the path; review under D-09 |
| `.planning/phases/150-pre-flip-sweep-exposure-review/150-VERIFICATION.md:23` | repoint plus re-fingerprint (D-07) |
| `150-CONTEXT.md:146`, `150-01-PLAN.md:16,167,173,212`, `150-01-SUMMARY.md:35,98`, `150-05-PLAN.md:16,143,178,222`, `150-05-SUMMARY.md:33` | repoint (all phase 150 records that carry the full path; `150-CONTEXT.md:200` and `150-01-PLAN.md:212` and `:178` also contain greps or the bare filename, so check each) |
| `152-CONTEXT.md:120` | repoint (`:179` is the bare filename, not a path) |
| `153-CONTEXT.md:62,163` | repoint (`:149` is the bare filename) |

Left as written: `.planning/STATE-ARCHIVE.md:257,714`, `.planning/MILESTONES.md`, `completed/2026-11-13-review-local-scratch-after-v6-2-close.md:22` and `completed/2026-11-03-scrub-minors-names-from-head-and-history.md:84` (bare filenames only), and `.planning/milestones/**`.
Note: 150-PLAN `grep ... todos/pending/...` verify lines (`150-01-PLAN.md:212`, `150-05-PLAN.md:178`) are historical commands, so judge whether repointing them is warranted. The doc-link gate decides which citations must resolve.

## Live "purge pending" sentences (D-09)

| File:line | Text state | Action |
|---|---|---|
| `CLAUDE.md:921` | "A Support purge was requested on 2026-11-13 and is pending" | rewrite |
| `.planning/STATE.md:46` | "unblocked 2026-12-17 (...purge: garbage collection done)" | update to done and repointed |
| `.planning/ROADMAP.md:522, 541` | goal and success criterion text ("no live doc still says the GitHub purge is pending") | leave as the criterion; mark checkboxes at close |
| `.planning/REQUIREMENTS.md:31` | DOC-38 definition | leave, mark complete at close |
| `.planning/PROJECT.md:7-13` | current and prior state lines; the `purge pending` strings further down (lines 253, 1133, 1175, 1180, 1183, 1507, 1587) are per-milestone history | planner picks the live current-state lines (candidates 1175, 1180 which describe the next-milestone state); history lines stay |
| `.planning/todos/pending/...:17,73` | the todo itself | byte-identical, do not edit (D-06) |
| `.planning/MILESTONES.md:35,75,116,162,206`, `STATE-ARCHIVE.md:181`, `completed/2026-11-03-...:83` | historical narration | leave |

## Shared Patterns
- Counts only, never values (SEED-001 record style, Phases 150 and 152).
- One-way steps (run deletion, flip) run only on explicit operator approval at that step.
- Read a setting back from the public repo, never trust the set call.
- Doc commits come after the flip and double as the ordinary-push proof for the ruleset (D-19).
- Per CLAUDE.md: no `gsd commit --files` for moved paths (use `--files-removed`), and check the ROADMAP checkbox and `close_phase_todos` by hand after UAT.

## No Analog Found
| File | Role | Reason |
|---|---|---|
| Rulesets, fork-PR approval, private vulnerability reporting read-backs | live settings record | repo was private so no prior public-settings record exists; use CONTEXT payload list |

## Metadata
**Analog search scope:** `CLAUDE.md`, `.planning/` (phases 150, 152, seeds, todos, milestones), `scripts/__tests__/doc-links.test.sh`
**Pattern extraction date:** 2026-12-24
