# Phase 151: Skip-Flag CI Check - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-20
**Phase:** 151-skip-flag-ci-check
**Areas discussed:** Where the check lives, What counts as a skip flag, Proving the Railway copy, Retiring IN-03 in docs

---

## Where the check lives

| Option | Description | Selected |
|--------|-------------|----------|
| New step + script | New step after checkout in test-backend runs `scripts/ci-check-maven-config.sh`; maven step's pinned run body untouched | ✓ |
| Inside the maven step | Prepend to the run: body; requires editing failsafe-binding's ALLOWED_RUN_BODY | |
| Rule in failsafe-binding | New rule in the guard suite; runs in test-scripts, not test-backend; grows the disproportionate suite | |

**User's choice:** New step + script

| Option | Description | Selected |
|--------|-------------|----------|
| No, leave the suite alone | Rule 5; suite only has to stay green (SC3) | ✓ |
| Pin step presence | New workflow rule + corpus id for the step's presence and order | |

**User's choice:** No, leave the suite alone

---

## What counts as a skip flag

| Option | Description | Selected |
|--------|-------------|----------|
| Shape: any 'skip' + test selectors | Case-insensitive `skip`, failIfNoSpecifiedTests, -Dtest=, -Dit.test=; false rejects accepted | ✓ |
| Reuse WF-SKIP-FLAG's list | The guard's existing spelling list | |

**User's choice:** Shape-based match

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, both files | Same check reads maven.config and jvm.config | ✓ |
| maven.config only | Record jvm.config as a named residual | |

**User's choice:** Both files

---

## Proving the Railway copy

| Option | Description | Selected |
|--------|-------------|----------|
| Verify-time yq comparison | One-off yq read recorded in VERIFICATION.md, no committed guard | ✓ |
| Assert it in the regression test | The test also checks both workflows' step placement | |
| Dispatch Railway too | Deploy job would fail against the torn-down project | |

**User's choice:** Verify-time yq comparison

| Option | Description | Selected |
|--------|-------------|----------|
| Local only | Regression test + red-check prove red; Cloud Run dispatch proves green | ✓ |
| One throwaway red run | Push a skip flag, watch it fail, revert | |

**User's choice:** Local only

---

## Retiring IN-03 in docs

| Option | Description | Selected |
|--------|-------------|----------|
| Delete item 4, add covered note | Remove from the cannot-cover list; one sentence in Testing & Verification | ✓ |
| Rewrite in place | Keep a "covered since 151" item in the cannot-cover list | |

**User's choice:** Delete item 4, add a covered note

| Option | Description | Selected |
|--------|-------------|----------|
| Leave history, update PROJECT.md | Historical records untouched; PROJECT.md lines updated, Active→Validated at close | ✓ |
| Also annotate MILESTONES.md | Add a closure note to the v6.6 known-gaps line | |

**User's choice:** Leave history, update PROJECT.md

---

## Claude's Discretion

- Script and step names (both workflows must match), how the script takes its target directory, the exact
  message wording, and whether the maven step's existing comment gets a pointer to the new step.

## Deferred Ideas

None.
