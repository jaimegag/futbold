---
phase: 139-license-asset-rights
reviewed: 2026-11-19T12:00:00Z
depth: standard
files_reviewed: 5
files_reviewed_list:
  - LICENSE
  - README.md
  - backend/pom.xml
  - frontend/package.json
  - frontend/package-lock.json
findings:
  critical: 0
  warning: 0
  info: 2
  total: 2
  necessity: 0
status: issues_found
---

# Phase 139: Code Review Report

**Reviewed:** 2026-11-19T12:00:00Z
**Depth:** standard
**Files Reviewed:** 5 (plus the deletion of `frontend/src/assets/react.svg`)
**Status:** issues_found (Info only)

## Summary

The review covered the phase diff `c9c80673..HEAD` (commits `358a2d1e` and `bc05d3a9`) over the five
scoped files and the deleted `frontend/src/assets/react.svg`. Each claim was checked against the
source rather than the plan:

- **`LICENSE`** matches the standard SPDX `MIT` text word for word (21 lines, ends with a newline).
  The copyright line has the D-02 shape: the year 2026 alone and the git author name.
- **`backend/pom.xml`**: the `<licenses>` block sits after `<description>`, outside `<build>`, and
  touches no node the Failsafe guard pins. An offline `mvn help:effective-pom` shows the child list
  **replacing** the `Apache License, Version 2.0` entry that `spring-boot-starter-parent` 3.5.16
  would otherwise pass down. So the effective POM now declares MIT only. Before this phase it
  declared Apache-2.0 by inheritance. `bash scripts/__tests__/failsafe-binding.test.sh` re-run
  here: `31 passed, 0 failed`, `=== FAILSAFE-BINDING PASSED ===`.
- **`frontend/package.json` and its lock root** both read `"license": "MIT"`. In the lock root the
  key follows `name`/`version`, which is where npm's Arborist writes it, so a later
  `npm install` will not move it. `"private": true` stays, as D-03 requires.
- **`README.md`** ends with a `## License` section after "Built with GSD", linking `LICENSE`, which
  is tracked at the repo root.
- **`react.svg` deletion**: `git grep 'react.svg'` outside `.planning/` finds nothing, and no file in
  `frontend/` (outside `node_modules` and `dist`) references it. `frontend/src/assets/` is gone
  from disk, and `git ls-files frontend/src/assets` is empty.
- No other license statement in the repo conflicts. No Dockerfile carries a `LABEL` or license
  metadata, `scripts/security-scan.sh` runs `--scanners vuln` only, and the scoped `git grep`
  turned up no contradicting license text.

No blocker or warning. The two Info items are a stale sentence in phase planning prose and
inherited Spring Boot POM metadata from before this phase. Neither changes what license the repo
declares.

## Narrative Findings (AI reviewer)

## Info

### IN-01: Phase planning docs still say doc-links checks the README's `LICENSE` link, and it does not

**File:** `.planning/phases/139-license-asset-rights/139-PATTERNS.md:63` (also `139-CONTEXT.md:107-108`)
**Issue:** `139-PATTERNS.md:63` says: "The relative link `LICENSE` is checked by
`scripts/__tests__/doc-links.test.sh`". `139-CONTEXT.md:107-108` gives the README's `LICENSE` link
as the reason to run that suite. Neither is true. The extractor keeps only candidates that match
`PATH_PREFIX_RE='^(\.planning|scripts|backend|frontend|docs|\.github)/'`
(`scripts/__tests__/doc-links.test.sh:72`), so a root-level `](LICENSE)` target is dropped before
the existence check. The `6 passed, 0 failed` result is therefore no evidence for that link. The
link does resolve today, because `LICENSE` is tracked at the root, and `139-01-PLAN.md:31` and
`139-01-SUMMARY.md:79` already note the gap and use the same-commit check instead. So this is not
a defect in shipped files. It is a wrong sentence left in place in two phase artifacts. These two
files are outside the review's file list, and the finding is recorded because they make a claim
about the reviewed README.
**Fix:** This is a cheap prose fix (CLAUDE.md rule 2(b)). In `139-PATTERNS.md:63`, replace the
sentence with: "doc-links.test.sh does not check root-level paths (its `PATH_PREFIX_RE` covers
only `.planning`, `scripts`, `backend`, `frontend`, `docs` and `.github`). LICENSE and the README
link land in the same commit instead (139-01-PLAN.md)." Add a matching parenthetical to
`139-CONTEXT.md:107`. Do not widen `PATH_PREFIX_RE` as a fix: that would be a new guard under
rule 2(a).

### IN-02: Effective POM still credits the project to Spring and points its url and scm at spring-boot

**File:** `backend/pom.xml:16-27`
**Issue:** The new `<licenses>` block correctly overrides the Apache-2.0 entry inherited from the
parent. But the project-info area still has no `<url>`, `<developers>` or `<scm>`, so the effective
POM inherits Spring Boot's own values:
`<url>https://spring.io/projects/spring-boot/futbold</url>`, a `<developer>` named `Spring`
(`VMware, Inc.`), and `<scm><url>https://github.com/spring-projects/spring-boot/futbold</url>`.
This was true before the phase. It is cosmetic today: the artifact is never published to a Maven
repository (STATE.md records `<distribution>` as omitted for that reason), and the jar embeds the
raw `pom.xml`, not the effective one. Still, any tool reading effective-POM metadata (an SBOM
generator, `mvn project-info-reports`) would pair the MIT license with Spring/VMware authorship.
**Fix:** This is optional and fits the later go-public work, not a fix here. To make the metadata
name this project, add `<url>`, `<developers>` and `<scm>` to the project-info block. An empty
`<developers/>` does not stop the inherited list, so the developer entry must name this project's
maintainer. Any edit to `pom.xml` must keep `failsafe-binding.test.sh` green.

---

_Reviewed: 2026-11-19T12:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
