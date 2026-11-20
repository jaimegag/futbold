---
phase: 139-license-asset-rights
verified: 2026-11-20T02:25:28Z
status: passed
score: 21/21 must-haves verified
covered_files:
  - .planning/milestones/v6.3-phases/139-license-asset-rights/139-01-PLAN.md
  - .planning/milestones/v6.3-phases/139-license-asset-rights/139-01-SUMMARY.md
  - .planning/milestones/v6.3-phases/139-license-asset-rights/139-02-PLAN.md
  - .planning/milestones/v6.3-phases/139-license-asset-rights/139-02-SUMMARY.md
  - .planning/milestones/v6.3-phases/139-license-asset-rights/139-ASSET-RIGHTS.md
  - .planning/todos/pending/2026-11-05-make-repo-public-with-license.md
  - LICENSE
  - README.md
  - backend/pom.xml
  - frontend/package-lock.json
  - frontend/package.json
  - frontend/public/vite.svg
covered_digest: "v4:sha256:276111a64b5960c66b08a93d6736bb0599566f0bf018ddcb7e1cf90299b60990"
covered_files_note: "Re-fingerprinted 2026-11-20 by quick task 261120-om4 after step 6 was appended to the make-public todo (139-REVIEW IN-02); the diff adds lines only, steps 1-5 and both Phase 139 completion markers are unchanged, so no verdict input changed. Paths repointed after the v6.3 archive move (2026-11-21): every covered file is byte-identical to its blob at the commit that wrote the previous digest, so the digest was recomputed with verification.fingerprint, not re-verified."
behavior_unverified: 0
overrides_applied: 0
---

# Phase 139: License & Asset Rights Verification Report

**Phase Goal:** The repo states in one place, and the same way everywhere, which license its code is under, and every committed image, font and fixture is confirmed to be something that license can cover. A later visibility flip then cannot publish the code as "all rights reserved" or ship an asset nobody can license. Repo visibility stays private.
**Verified:** 2026-11-20T02:25:28Z (HEAD `384bf10d`)
**Status:** passed
**Re-verification:** No, initial verification

## Goal Achievement

### Observable Truths

Roadmap success criteria first (the contract), then plan must-haves that add detail. Plan 01's SC-4 truth is merged into roadmap SC 4.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| SC1 | A root LICENSE holds the full text of the chosen license (LIC-01) | ✓ VERIFIED | `LICENSE` exists at the root: full MIT text (title, copyright line, permission paragraph, notice paragraph, warranty disclaimer ending `SOFTWARE.`) |
| SC2 | `frontend/package.json` and `backend/pom.xml` declare the same license, and the README names it (LIC-02) | ✓ VERIFIED | `package.json` `.license` = `MIT` (string); pom `.project.licenses.license.name` = `MIT`; README ends `## License` / `Futbold is released under the [MIT License](LICENSE).` The **effective** POM (`mvn help:effective-pom`) also lists only MIT, so the Apache-2.0 licenses block the Spring Boot parent would otherwise contribute is overridden |
| SC3 | A recorded check lists committed images, fonts and fixtures with a covered or removed verdict per group, nothing uncoverable stays, and it notes the card template and team logo are env-supplied (LIC-03) | ✓ VERIFIED | `139-ASSET-RIGHTS.md`: six group rows G1-G5 (G4a/G4b split), each verdict `covered` or `removed`; `## Not in the repo` covers fonts and the two `VITE_*_URL` assets; operator's verbatim `approved` dated 2026-11-19 |
| SC4 | Manifest edits break nothing; frontend lint/test/build, `mvn -B verify` with Docker, script suites incl. doc-links and the pom guard pass; repo still private | ✓ VERIFIED | Re-run here: frontend lint exit 0, `Test Files 53 passed (53)`, `Tests 686 passed (686)`, build exit 0; `failsafe-binding.test.sh` PASSED (31); doc-links in a clean worktree PASSED (6). `mvn -B verify` (BUILD SUCCESS, Failsafe 120 tests, 0 failures/errors) taken from 139-01-SUMMARY: not re-run, and `git diff --stat bc05d3a9 HEAD -- . ':!.planning'` is empty, so no code changed after that run; effective-pom resolves cleanly. `gh repo view` reads `isPrivate: true`, `visibility: PRIVATE` |
| P1-1 | LICENSE is GitHub's MIT template with the D-02 line: 21 lines, 1079 bytes, LF, sha256 `8270b055…d790` | ✓ VERIFIED | `shasum -a 256` matches exactly; `wc -lc` 21 / 1079; `file`: ASCII text (no CRLF); line 1 `MIT License`, line 3 is the D-02 copyright line |
| P1-2 | package.json declares MIT and keeps `private: true`; lock root carries the same line | ✓ VERIFIED | node: `MIT|string|true`; `package-lock.json` `packages[""].license` = `MIT` |
| P1-3 | pom has exactly one licenses/license between description and properties, MIT + opensource.org URL, numstat 7/0 vs c9c80673 | ✓ VERIFIED | pom lines 21-27; `grep -c '<license>'` = 1; numstat `7 0 backend/pom.xml` |
| P1-4 | README ends with `## License` linking `[MIT License](LICENSE)` | ✓ VERIFIED | Last `## ` heading is `## License`; `grep -c '](LICENSE)'` = 1; numstat `4 0` |
| P1-5 | react.svg deleted, unreferenced; vite.svg stays the favicon | ✓ VERIFIED | `git ls-files frontend/src/assets` empty; `git ls-files frontend/public` = `vite.svg` only; search for `react.svg` outside node_modules/dist: 0 files; `bc05d3a9` stat shows the deletion |
| P1-7 | LIC-01 interruption edge: LICENSE and README link land in one commit | ✓ VERIFIED | `SAME_COMMIT_OK` (re-run here): `358a2d1e` adds LICENSE, README, pom, package.json and lock together (5 files, 34 insertions) |
| P1-8 | LIC-02 empty edge: each declaration a single non-empty scalar | ✓ VERIFIED | `typeof license` = `string`; yq `.project.licenses.license \| type` = `!!map` (single element, not a sequence) |
| P1-9 | LIC-02 encoding edge: byte-equal ASCII `MIT` in all three, LICENSE line 1 `MIT License` | ✓ VERIFIED | All three read exactly `MIT`; LICENSE line 1 confirmed |
| P2-1 | Record has the D-12 inventory command, commit/date, line count; every inventoried path plus react.svg appears | ✓ VERIFIED | Inventory re-run here prints 24 lines; every path found in the record (0 MISSING); react.svg present as G4b; command, `479da655`, 2026-11-19 and 24/25 counts recorded |
| P2-2 | One row per group (split where verdicts mix); verdict cells only `covered`/`removed` | ✓ VERIFIED | G1, G2, G3, G4a, G4b, G5; G4b `removed`, others `covered` |
| P2-3 | All 14 PNGs looked at, names counted vs seed-demo.sql, GCP visibility stated, operator confirmation verbatim; no real-data image recorded covered | ✓ VERIFIED | 14-row Image look table with counts and GCP column; 3 rows (09-11) flagged for a stand-in team name and then confirmed by the operator's verbatim `approved` to a question naming images 9-11; corroborated by Phase 135's prior image approval and no media change since 2026-11-08 (re-run: the only post-11-08 commit touching an inventory match is the excluded todo file, which the record excludes by name) |
| P2-4 | Each `.excalidraw` has 0 image elements and 0 files; measure tool clean; arch PNGs no logo | ✓ VERIFIED | jq re-run: `0 0` for all three; measure tool CLEAN for all three; logo absence is the agent look plus operator confirmation |
| P2-5 | Measure tool prints nothing for the 5 fixtures | ✓ VERIFIED | Re-run here: CLEAN for all 5 (3 csvimport CSVs, csv-cleanup-dirty.csv, db-migration-fixture.sql) |
| P2-6 | Record states no font committed or loaded | ✓ VERIFIED | Re-run: 0 tracked font files; 0 frontend files with `@font-face`/Google Fonts/`@fontsource` |
| P2-7 | Record states the two `VITE_*_URL` values are env-supplied, local files gitignored, `frontend/public` tracks only vite.svg | ✓ VERIFIED | `.gitignore:8` `frontend/public/logo.*`; `frontend/.gitignore:27-29` background patterns; `.env.example` lines 16 and 22 as recorded |
| P2-8 | vite.svg row records origin c881d496, never modified, MIT upstream | ✓ VERIFIED | `git log -- frontend/public/vite.svg` lists `c881d496` only; G4a row records it |
| P2-9 | Todo steps 1-2 marked done citing Phase 139 and the record; stays in pending/, front matter byte-identical, steps 3-5 open | ✓ VERIFIED | `Done in Phase 139` count 2; cites `139-ASSET-RIGHTS.md` with the phase directory name; `diff` of lines 1-9 vs c9c80673 identical; file in `pending/`, absent from `completed/`; steps 3-5 carry no done marker |

**Score:** 21/21 truths verified (0 present, behavior-unverified)

### Prohibitions (judgment tier)

| Prohibition | Status | Evidence |
|-------------|--------|----------|
| No real player, team or GCP value in LICENSE, README, the record or the todo | resolved | `local/134-measure.py --scope worktree --where` re-run here: CLEAN for all four files. The only real name is the operator's own D-02 copyright line, as allowed |
| No visibility change | resolved | `gh repo view`: `PRIVATE`. No `gh repo edit` in any plan or commit |
| No pom node outside the insert touched | resolved | numstat `7 0`; failsafe-binding PASSED re-run here |
| No image recorded covered on the agent's look alone | resolved | Operator's verbatim reply recorded with date and the exact question asked |
| Todo steps 3-5 not marked, not moved, resolves_phase unchanged | resolved | Front matter byte-identical; still in pending/ |

All judgment-tier prohibitions carry deterministic supporting evidence gathered here, so none is flagged.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `LICENSE` | MIT text with the D-02 line | ✓ VERIFIED | sha256 pinned match |
| `backend/pom.xml` | licenses block with the MIT url | ✓ VERIFIED | Present, effective-pom MIT only |
| `frontend/package.json` | `"license": "MIT"` | ✓ VERIFIED | Line 4 |
| `frontend/package-lock.json` | root `"license": "MIT"` | ✓ VERIFIED | `packages[""]` |
| `README.md` | `[MIT License](LICENSE)` | ✓ VERIFIED | Line 194 |
| `139-ASSET-RIGHTS.md` | `## Operator confirmation` | ✓ VERIFIED | Present with verbatim reply |
| todo `2026-11-05-make-repo-public-with-license.md` | `Done in Phase 139` | ✓ VERIFIED | 2 occurrences |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| README.md | LICENSE | `[MIT License](LICENSE)` | WIRED | Target file exists at root; same commit |
| frontend/package.json | backend/pom.xml | same SPDX id `MIT` | WIRED | Byte-equal in both plus the lock root |
| todo | 139-ASSET-RIGHTS.md | bare filename plus phase dir name | WIRED | Line 32-33 |
| 139-ASSET-RIGHTS.md | scripts/seed-demo.sql | name-count reference set | WIRED | Cited in G1, G2 and Image look |

### Data-Flow Trace (Level 4)

Not applicable: the phase adds metadata and a docs record, no rendered dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Frontend gate | `npm run lint && npm run test && npm run build` (frontend/) | lint 0; 53/53 files, 686/686 tests; build 0 | ✓ PASS |
| Pom guard | `bash scripts/__tests__/failsafe-binding.test.sh` | `=== FAILSAFE-BINDING PASSED ===` | ✓ PASS |
| Doc-links (clean worktree) | `git worktree add --detach … HEAD` then `doc-links.test.sh` | `=== DOC-LINKS PASSED ===` | ✓ PASS |
| Effective POM license | `mvn -B -q help:effective-pom` then yq `.project.licenses` | single license `MIT` | ✓ PASS |
| Repo still private | `gh repo view --json visibility,isPrivate` | `PRIVATE`, `true` | ✓ PASS |
| Backend IT suite | `mvn -B verify` | Not re-run (orchestrator note; no code change since the green run in 139-01) | ? SKIP (evidenced by summary plus empty code diff) |

### Probe Execution

Not applicable: no probe declared or implied by the plans.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| LIC-01 | 139-01 | Root LICENSE for the chosen license | ✓ SATISFIED | SC1, P1-1, P1-7 |
| LIC-02 | 139-01 | package.json and pom.xml declare the same license, README names it | ✓ SATISFIED | SC2, P1-2 to P1-4, P1-8, P1-9 |
| LIC-03 | 139-01 (react.svg), 139-02 (record) | Recorded check that no committed image, font or fixture is beyond the license | ✓ SATISFIED | SC3, P1-5, P2-1 to P2-8 |

All three IDs mapped to Phase 139 in REQUIREMENTS.md are claimed by a plan. No orphaned requirements.

### Anti-Patterns Found

None. No `TBD`/`FIXME`/`XXX` or placeholder text in LICENSE, README's new section, the pom insert, the JSON inserts, the record or the todo edit. Code review: 0 critical, 0 warning, 2 info; IN-01 fixed (`3477bc5a`), IN-02 a named residual with a written reason in `139-REVIEW-DISPOSITION.md` (parent-POM url/developers/scm inherited, a go-public decision, predates the phase). The effective-pom check above confirms IN-02 does not reach the license element itself.

### Human Verification Required

None outstanding. The plan's one `<human-check>` (139-02 Task 1, the look at the 14 PNGs) was a blocking checkpoint in a non-autonomous plan, not a deferred end-of-phase item, and it was performed during execution: the operator's reply `approved`, dated 2026-11-19, is quoted verbatim in `139-ASSET-RIGHTS.md` together with the exact question, which asked for an explicit call on images 9-11. The record is not deficient, so it is carried as satisfied evidence rather than re-raised.

### Gaps Summary

No gaps. The license is MIT, stated identically in LICENSE, `frontend/package.json` (and its lock root), `backend/pom.xml` (including the effective POM) and the README, which links the file and landed in the same commit. The asset record covers all 24 inventoried paths plus the removed react.svg, with mechanical checks re-confirmed here and the binary-content judgment carried by the operator's recorded confirmation. All gates are green and the repo is still private.

---

_Verified: 2026-11-20T02:25:28Z_
_Verifier: Claude (gsd-verifier)_
