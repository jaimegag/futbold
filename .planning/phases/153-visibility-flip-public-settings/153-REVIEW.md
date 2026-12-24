---
phase: 153-visibility-flip-public-settings
reviewed: 2026-12-24T16:55:47Z
depth: standard
files_reviewed: 1
files_reviewed_list:
  - CLAUDE.md
findings:
  critical: 0
  warning: 0
  info: 2
  total: 2
  necessity: 0
status: issues_found
---

# Phase 153: Code Review Report

**Reviewed:** 2026-12-24T16:55:47Z
**Depth:** standard
**Files Reviewed:** 1
**Status:** issues_found

## Summary

Scope was the one CLAUDE.md hunk this phase changed (`git diff d020efae HEAD -- CLAUDE.md`), in the
"Git history: rewritten in v6.2" section: the new two-line ruleset sentence under "The one-time
force-push" (lines 920-921) and the rewritten "GitHub-side exposure" bullet (lines 922-926). The rest
of the file is untouched and was not reviewed.

I checked every factual claim in the hunk against the repo:

- `.planning/todos/completed/2026-11-05-make-repo-public-with-license.md` exists and is tracked. Its
  `pending/` copy is gone. `bash scripts/__tests__/doc-links.test.sh` prints `7 passed, 0 failed`.
- The 2026-12-17 Support confirmation (garbage collection) matches `153-CONTEXT.md` D-05 and the
  D-09 wording in `153-04-PLAN.md`.
- "0 of 3,600 ... (2026-12-19)" matches `150-01-SUMMARY.md` (`SWEEP: probed=3600 ok200=0 gone=3600
  errors=0 controls=ok`, `completed: 2026-12-19`). The earlier wrong 2026-12-20 date is already fixed
  (`90f69476`, recorded in `150-VERIFICATION.md`).
- The 2026-12-24 public date matches `153-02-SUMMARY.md` (`FLIP-DATE 2026-12-24`,
  `FLIPPED-AT 2026-12-24T16:15:01Z`).
- The ruleset description (`main` only, deletion and non-fast-forward, empty bypass list, tags not
  covered) matches the `153-03-SUMMARY.md` read-back: `bypass-actors=0`, `include=refs/heads/main`,
  `rule-types=deletion,non_fast_forward`, `rulesets-non-branch-target=0`. It also agrees with the
  push-policy clause next to it ("allows forcing only a moved version tag").

No claim is wrong. I found two small imprecisions in the prose. Both are cheap prose fixes under
CLAUDE.md rule 2(b). None of the changed text is a guard or code, so no necessity findings apply.

## Narrative Findings (AI reviewer)

## Info

### IN-01: "Full sweep of the commit-map ... 0 of 3,600 old ids" implies the map holds 3,600 ids

**File:** `CLAUDE.md:924`
**Issue:** The sentence reads "Phase 150's full sweep of the commit-map then read 0 of 3,600 old ids
fetchable". According to `150-01-PLAN.md:104`, `local/136-commit-map` holds 3,708 rows, and only
3,600 of them have old != new. The sweep probed only those 3,600 (`150-01-PLAN.md:36`). The other 108
old ids equal their new ids. They are live commits on `main` today, so GitHub would serve them. If a
reader takes "full sweep of the commit-map" literally and re-runs a probe over every old id in the
map, they would get 108 hits and think the purge had failed. The figure is right, but the noun is
wrong.
**Fix:** Name the set that was actually probed:
```
done) on 2026-12-17. Phase 150's full sweep of the commit-map then read 0 of its 3,600 rewritten ids fetchable (2026-12-19).
```
If you change this phrase, also update the `grep -qF '0 of 3,600 old ids fetchable (2026-12-19)'`
assertion in `153-04-PLAN.md:166`. It is a historical plan check that has already run, so it does
not need to be re-run.

### IN-02: The "disables that ruleset on purpose first" step is cited to D-12, but D-12 does not say it

**File:** `CLAUDE.md:921`
**Issue:** "...so a deliberate rewrite disables that ruleset on purpose first (Phase 153 D-12)."
D-12 (`153-CONTEXT.md:107-112`) defines the ruleset's shape and how OPS-33 is proven. It says nothing
about what to do before a future rewrite. The procedure itself is correct: with an empty bypass list,
not even the owner can force-push `main` until the ruleset is disabled. But the citation points
readers to a decision that does not contain the step, so someone checking the source will not find
it.
**Fix:** Cite D-12 for the configuration only, and state the consequence as a plain inference:
```
  Since Phase 153 a ruleset on `main` (Phase 153 D-12: deletion and non-fast-forward, empty bypass list, tags not
  covered) rejects any force-push or deletion of `main`, so a deliberate rewrite must disable that ruleset first.
```

---

_Reviewed: 2026-12-24T16:55:47Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
