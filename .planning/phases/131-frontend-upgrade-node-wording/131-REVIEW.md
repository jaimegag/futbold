---
phase: 131-frontend-upgrade-node-wording
reviewed: 2026-10-29T03:34:05Z
depth: standard
files_reviewed: 5
files_reviewed_list:
  - README.md
  - frontend/Dockerfile
  - frontend/package.json
  - frontend/src/features/match/MatchDetailPage.tsx
  - frontend/src/features/match/MatchDetailPage.test.tsx
findings:
  critical: 0
  warning: 0
  info: 4
  total: 4
status: issues_found
---

# Phase 131: Code Review Report

**Reviewed:** 2026-10-29T03:34:05Z
**Depth:** standard
**Files Reviewed:** 5
**Status:** issues_found

## Narrative Findings (AI reviewer)

### Summary

The review covered `git diff b3f56993 HEAD` for the five listed files. I found no blocker and no warning. All four findings are Info. Three are cheap prose or comment corrections, which CLAUDE.md rule 2(b) says to fix rather than carry forward. One is a redundant class whose test assertion cannot fail.

Checked and found correct:

- **package.json vs lockfile.** All 36 ranges in `package.json` match the lockfile root (`packages[""]`) exactly, with no mismatches. Each installed version equals the floor of its range, so `npm ci` is consistent. Every bump stays inside its major version. `typescript ~5.9.3`, `lucide-react ^0.575.0` and `shadcn ^3.8.5` are unchanged.
- **README engine claim.** I intersected the `engines.node` ranges of all non-optional lockfile entries:
  - `jsdom` requires `^20.19.0 || ^22.13.0 || >=24.0.0`.
  - `eslint-visitor-keys` requires `^20.19.0 || ^22.13.0 || >=24`.
  - `vitest` requires `^20.0.0 || ^22.0.0 || >=24.0.0`.
  - `vite` and `@vitejs/plugin-react` require `^20.19.0 || >=22.12.0`.

  The intersection is exactly 20.19+ / 22.13+ / >=24. So "21 and 23 are not" is true: `jsdom`, `vitest` and `eslint-visitor-keys` exclude 23, even though `vite` and `@inquirer/*` (`>=23.5.0`) would accept it. "What CI and the frontend Docker image use" is also true: both workflows set `node-version: '24'` and the build stage is `node:24-alpine`.
- **Dockerfile `apk upgrade` line.** I probed the current `nginx:alpine` (`sha256:a3554c0d…`, Alpine 3.24.3, apk-tools 3.0.8):
  - `apk --no-cache version -l '<'` lists exactly the three packages named: `brotli-libs` 1.2.0-r1 → 1.2.1-r0, and `curl`/`libcurl` 8.22.0-r0 → 8.23.0-r0.
  - The RUN line upgrades all three and exits 0.
  - Naming a package that exists in the repository but is not installed (e.g. `jq`) is a silent no-op that installs nothing. A package missing from the repository fails the build with rc=1. So the line stays harmless after the base image catches up, and a renamed package fails the build loudly.
  - CI uses plain `docker build` with no layer cache, so a stale cached upgrade layer is not a risk.
- **MatchDetailPage header fix.**
  - `cn()` runs through tailwind-merge, so `shrink` correctly evicts `badgeVariants`' `shrink-0`; the test asserts this.
  - With `flex-wrap`, the right-hand group (button plus a Badge capped at 12rem, about 305px) wraps onto its own line at 390px. Its minimum width is the button, the gap and the Badge padding, because the Badge and its inner span both carry `min-w-0`. So nothing overflows down to 320px.
  - Lint is clean on both files, and `vitest run src/features/match/MatchDetailPage.test.tsx` passes 31/31.
  - Against the pre-fix code, the new test fails on the group `shrink-0` assertion. Against the half-fix (commit `5c9a34a1`), it fails on the Badge `shrink-0` assertion. Both are real red-checks.

## Info

### IN-01: README calls Node 20 "supported", but it is end-of-life and CI never runs it

**File:** `README.md:47`
**Issue:** "Node 20.19+ and 22.13+ are also supported" is accurate only in the sense that the engine ranges accept those versions:
- Node 20 reached end-of-life on 2026-04-30, six months before this phase.
- CI runs only Node 24 (`ci-cloudrun.yml:62`, `ci-railway.yml:71,137`), so nothing has ever tested 20 or 22 here.

DOC-31 requires the "also supported" wording, so this is a nuance to add rather than a requirement miss. A reader picking a Node version still deserves the EOL fact.
**Fix:** Add a short qualifier and keep the DOC-31 structure:
```markdown
- **Node.js 24** — what CI and the frontend Docker image use. Node 20.19+ and 22.13+ are also supported by the toolchain's engine ranges (not exercised in CI; Node 20 is end-of-life since 2026-04-30); Node 21 and 23 are not, because those ranges exclude them; [nvm](https://github.com/nvm-sh/nvm) or direct install
```

### IN-02: Test comment says the Badge's `max-w` cap "never engages" under a `shrink-0` group

**File:** `frontend/src/features/match/MatchDetailPage.test.tsx:408-409`
**Issue:** The comment says: "A `shrink-0` group keeps its full content width, so the Badge's max-w cap and inner-span truncation never engage". The first half is wrong. `max-width: 12rem` caps the Badge whatever the parent's `flex-shrink` is. Only the truncation *below* 12rem fails to engage, plus the group's overflow of the row. As written, the comment misstates the mechanism the test pins.
**Fix:** Reword to: "A `shrink-0` group keeps its full content width (Button + Badge at its 12rem cap), so the Badge can never shrink below the cap, the inner-span truncation never engages, and the page scrolls sideways."

### IN-03: The explicit `shrink-0` on the Edit button is redundant, so its test assertion cannot fail

**File:** `frontend/src/features/match/MatchDetailPage.tsx:259`, `frontend/src/features/match/MatchDetailPage.test.tsx:427-430`
**Issue:**
- `buttonVariants` already includes `shrink-0` in its base classes (`frontend/src/components/ui/button.tsx:8`). So `className="shrink-0"` on the Button is a no-op once tailwind-merge dedupes it.
- `expect(editBtn.classList.contains('shrink-0')).toBe(true)` passes with or without that class, including on the pre-fix code.

The assertion pins real behavior, but the test frames it as part of this fix ("it must not be squeezed instead"). Deleting the explicit class would never turn it red. This is the "class presence proves nothing" shape that CLAUDE.md § UI Components warns about.
**Fix:** Either drop `className="shrink-0"` from the Button and add a test comment saying the class comes from `buttonVariants`, or keep the class and reword the assertion's comment to "buttonVariants' own shrink-0 must survive (no className override removes it)", so it does not read as a guard on this change.

### IN-04: The wrapped right-hand group keeps `mt-1`, which was meant for side-by-side alignment

**File:** `frontend/src/features/match/MatchDetailPage.tsx:257`
**Issue:** `mt-1` vertically aligned the group with the date text when both sat on one line. Once the row wraps at phone width, `mt-1` adds to the new `gap-y-2`, which gives a 12px gap instead of 8px. Also, `justify-between` with a single item on a line places the group at the start, so on phones it moves from right-aligned to left-aligned. The comment at lines 239-240 ("drops under the date") implies this, and the browser-verified commit `0c5909a4` accepted it, so it is cosmetic only.
**Fix:** If the 12px gap is unwanted, use `gap-y-1` on the row (giving 4px plus `mt-1` = 8px), or leave as is and note the left alignment in the comment at line 239.

---

_Reviewed: 2026-10-29T03:34:05Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
