# Phase 133: Review Disposition

Source review: `133-REVIEW.md` (not edited). Findings: 0 critical, 2 warning, 3 info. `GetLinkDialog.test.tsx` had no finding. All four fixed findings are in one CLAUDE.md subsection (`### REVIEW.md status: is not the record after --fix`) and were fixed together. The fix is prose only, so no test applies (rule 2(b), cheap prose fix). `doc-links.test.sh` passed after the fix.

| ID | Severity | File | Disposition | Commit | Note |
|---|---|---|---|---|---|
| WR-01 | Warning | CLAUDE.md:562 | fixed | 583a75fc | Now says only a single `--fix` pass leaves `status: issues_found`, and that `--fix --auto` re-runs the reviewer and can leave it `clean` (checked against `code-review-fix.md`'s `auto_iteration_loop`). |
| WR-02 | Warning | CLAUDE.md:562 | fixed | 583a75fc | Now cites Phases 129 and 132 as `--fix` passes (each has a REVIEW-FIX.md) and Phases 130 and 131 as fixed by hand (disposition only, with residuals). It no longer claims every finding was fixed. Verified by listing the four phase directories. |
| IN-01 | Info | CLAUDE.md:562 | fixed | 583a75fc | The "all four v6.1 REVIEW.md files" count is gone, so the note stays true now that `133-REVIEW.md` exists. |
| IN-02 | Info | CLAUDE.md:562 | fixed | 583a75fc | States that REVIEW-DISPOSITION.md is the per-finding record and REVIEW-FIX.md covers only the fixer's pass, so the disposition wins where a phase has both (Phase 129). |
| IN-03 | Info | .planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md | residual | - | NAMED RESIDUAL. Reason: 133-CONTEXT D-10 decided "The todo is not touched". CLAUDE.md carries the current 1.18.0 probe, and the todo is the standing monitor item, not the probe record. The review itself calls this a recorded choice, not an oversight. Updating the todo would reverse a discussed decision, so it waits for the next re-probe or for the user to say otherwise. |

Follow-up: the goal verifier found that 133-03 had already copied the same uncorrected sentence into PROJECT.md's struck "REVIEW.md frontmatter goes stale after `--fix`" bullet. The reason clause there was reworded to match the corrected CLAUDE.md note, with the strike shape, date and D-09 kept, so PROJECT.md's diff against the plan base is still 8 removed and 8 added lines. This closes WR-01, WR-02, IN-01 and IN-02 in both places.
