# Phase 131 — Frontend Rescan (DEP-03)

This is the record of the Phase 131 rescan of the two frontend targets, the npm lockfile and the rebuilt frontend image, scanned after the dependency sweep of Plan 02 and diffed against Phase 129's frozen baseline (`129-SCAN-BASELINE.md`, `129-trivy-frontend-lockfile.json` and `129-trivy-frontend-image.json`, none of which this phase edits). It uses Phase 129's three dispositions, grouping, row order, carrier and empty rules unchanged (D-06). The backend targets are Phase 130's and are not rescanned here. The trivy JSON beside this file (`131-trivy-<target>.json`, one per target) is the evidence each section's Findings line is computed from.

## Build and scan setup

Tool: trivy 0.76.1
Vulnerability DB updated: 2026-10-28T07:10:42.861393948Z
Scan date: 2026-10-28
Scanners: vuln only (--scanners vuln, as Phase 129)

One DB snapshot: the vulnerability DB was downloaded once, in Plan 02 of this phase (its `VulnerabilityDB.UpdatedAt` is kept in `local/131/trivy-db.json`). Every scan in the phase, Plan 02's scratch scans included, runs with `--skip-db-update --skip-java-db-update`, and each scan in this record was preceded by a check that the cached DB's `UpdatedAt` equals the value above, so both targets are measured against the same data.

### Commands

Run from the repo root, with relative paths, so the committed JSON carries `frontend/package-lock.json` and the neutral image tag as artifact names and no home-directory path.

```bash
trivy fs --scanners vuln --skip-db-update --skip-java-db-update --include-dev-deps --list-all-pkgs --format json \
  --output .planning/phases/131-frontend-upgrade-node-wording/131-trivy-frontend-lockfile.json frontend/package-lock.json
docker pull nginx:alpine
docker pull node:24-alpine
docker image inspect <floating-tag> --format '{{join .RepoDigests ","}}'
docker build --pull -t futbold-frontend:rescan frontend
trivy image --scanners vuln --image-src docker --skip-db-update --skip-java-db-update --list-all-pkgs --format json \
  --output .planning/phases/131-frontend-upgrade-node-wording/131-trivy-frontend-image.json futbold-frontend:rescan
```

The lockfile scan aims at `frontend/package-lock.json`, never at `frontend/`, so `node_modules` is not walked. The built image is local only: neutral tag, no registry prefix, never pushed (Phase 129 D-07).

### Version changes

Direct dependencies whose installed version moved (old from the pre-phase lockfile at 54fdb9a1, new from `frontend/package-lock.json`). No direct dependency changed major line, so no D-04 major was taken and no D-05 hold-back was needed.

| Change | Phase 129 / pre-phase | Phase 131 | Why |
|---|---|---|---|
| zod | 4.3.6 | 4.6.7 | CVE-2023-54404 (HIGH, fixed 4.6.6) |
| react-router-dom (and react-router) | 7.13.1 | 7.18.5 | CVE-2026-53669 (MEDIUM, fixed 7.18.0) |
| @eslint/js | 9.39.3 | 9.39.5 | Latest within major (D-01) |
| @hookform/resolvers | 5.2.2 | 5.9.2 | Latest within major (D-01) |
| @tailwindcss/vite | 4.2.1 | 4.3.3 | Latest within major (D-01) |
| @tanstack/react-query | 5.90.21 | 5.105.0 | Latest within major (D-01) |
| @testing-library/react | 16.3.2 | 16.3.3 | Latest within major (D-01) |
| @types/node | 24.11.0 | 24.19.2 | Latest within major (D-01); stays on 24 |
| @types/react | 19.2.14 | 19.3.0 | Latest within major (D-01) |
| @types/react-dom | 19.2.3 | 19.3.0 | Latest within major (D-01) |
| @vitejs/plugin-react | 5.1.4 | 5.2.0 | Latest within major (D-01) |
| date-fns | 4.1.0 | 4.4.0 | Latest within major (D-01) |
| eslint | 9.39.3 | 9.39.5 | Latest within major (D-01) |
| eslint-plugin-react-hooks | 7.0.1 | 7.1.1 | Latest within major (D-01) |
| jsdom | 29.0.1 | 29.1.1 | Latest within major (D-01) |
| radix-ui | 1.5.0 | 1.8.1 | Latest within major (D-01) |
| react | 19.2.4 | 19.3.1 | Latest within major (D-01) |
| react-dom | 19.2.4 | 19.3.1 | Latest within major (D-01) |
| react-hook-form | 7.71.2 | 7.91.0 | Latest within major (D-01) |
| tailwind-merge | 3.5.0 | 3.7.0 | Latest within major (D-01) |
| tailwindcss | 4.2.1 | 4.3.3 | Latest within major (D-01) |
| typescript-eslint | 8.56.1 | 8.72.1 | Latest within major (D-01) |
| vite | 7.3.1 | 7.3.7 | Latest within major (D-01); also clears the dev-only vite findings |
| vitest | 4.0.18 | 4.1.12 | Latest within major (D-01); also clears CVE-2026-47429 and CVE-2026-84373 |

Packages the Phase 129 DEP-03 worklist and its "Not-affected but fixable within the current major" list named, installed versions in Phase 129 against now (from the two JSON files' Packages lists):

| Package | Phase 129 | Phase 131 |
|---|---|---|
| zod | 3.25.76, 4.3.6 | 3.25.76, 4.6.7 |
| react-router | 7.13.1 | 7.18.5 |
| proxy-addr | 2.0.7 | 2.0.8 |
| vitest | 4.0.18 | 4.1.12 |
| @hono/node-server | 1.19.9 | 2.1.5 |
| @modelcontextprotocol/sdk | 1.27.1 | 1.32.2 |
| body-parser | 2.2.2 | 2.4.0 |
| brace-expansion | 1.1.12, 5.0.4 | 1.1.21, 5.0.12 |
| browserslist | 4.28.1 | 4.29.5 |
| express-rate-limit | 8.2.1 | 8.7.1 |
| fast-uri | 3.1.0 | 3.1.9 |
| flatted | 3.3.3 | 3.4.4 |
| hono | 4.12.3 | 4.13.14 |
| ip-address | 10.0.1 | 10.7.5 |
| js-yaml | 4.1.1 | 4.3.2 |
| nanoid | 3.3.11 | 3.3.20 |
| path-to-regexp | 6.3.0, 8.3.0 | 6.3.0, 8.4.2 |
| picomatch | 2.3.1, 4.0.3 | 2.3.2, 4.0.7 |
| postcss | 8.5.6 | 8.5.32 |
| source-map-js | 1.2.1 | 1.2.2 |
| undici | 7.24.6 | 7.30.1 |
| vite | 7.3.1 | 7.3.7 |
| @humanfs/node | 0.16.7 | 0.16.8 |
| @vitest/mocker | 4.0.18 | 4.1.12 |
| baseline-browser-mapping | 2.10.0 | 2.11.34 |
| postcss-selector-parser | 7.1.1 | 7.1.7 |
| qs | 6.15.0 | 6.17.0 |
| @babel/core | 7.29.0 | 7.29.7 |
| esbuild | 0.27.3 | 0.28.2 |

The refresh was written by `npx npm@11.21.1` because the installed npm 11.5.1 crashes on vitest 4.1.x (131-02-SUMMARY, Deviation 1); `overrides` stay absent (D-03).

### Triage rules

The rules are Phase 129's, quoted unchanged, with one bullet added for D-04 at the end.

- **A finding** is one unique (ID, package, installed version) in a target's JSON. The same ID on two packages in one target is two findings and two rows.
- **Three dispositions (D-02).** `fix (DEP-01)`, `fix (DEP-02)` or `fix (DEP-03)` names the carrier that will move the package. `not-affected` carries a written reason. `no-fix-upstream` means trivy reports no fixed-in version; it is accepted and rechecked on rescan. Phase 132's threshold ("with a fix available") leaves `no-fix-upstream` findings out by construction.
- **Order of the rules.** (R1) No fixed-in version: `no-fix-upstream`, always, so the Fixed in cell reads `none` exactly when the disposition is `no-fix-upstream`. (R2) A fix exists and a reachability sketch affirmatively shows the app does not use the vulnerable component or path: `not-affected`. (R3) Otherwise, and whenever unsure: `fix`. Unsure never becomes `not-affected`.
- **Carrier rule.** A backend Maven package that spring-boot-starter-parent's effective `dependencyManagement` covers, with no explicit version in `backend/pom.xml`, carries DEP-01 (Boot 3.5.x parent bump, Phase 130). A backend package with an explicit version in `backend/pom.xml`, or one the BOM does not manage, carries DEP-02. Every frontend package carries DEP-03 (Phase 131). A Boot-managed package stays DEP-01 even where the latest 3.5.x BOM may not reach its fixed version; Phase 130 bumps the parent first and moves any residual to an explicit bump (DEP-02) on rescan.
- **Not-affected sketch standard (D-04).** One or two sentences that name their evidence: a lockfile `dev` flag plus no import under `frontend/src`, a grep showing a code path is never reached, a configuration fact, or a component the app does not build. No exploit analysis. A not-affected reason describes the repo at the pre-phase HEAD, so a later change (enabling HTTP/2, adding method security, building an async S3 client) invalidates it; the rescans recheck.
- **Dev-only rule (frontend).** The lockfile is scanned with dev dependencies so the record is complete. A fixable finding on a package whose lockfile `dev` flag is true, with no import of it under `frontend/src` outside tests, is `not-affected`: it exists on the developer machine and in the Docker build stage, is not bundled into `dist`, and is not in the nginx runtime image. An import found under `frontend/src` makes it a runtime row.
- **Grouping (D-01).** CRITICAL and HIGH findings get one row each. MEDIUM, LOW and UNKNOWN findings share one row per (severity, package, installed version, disposition), split further only where two `not-affected` reasons differ; the ID cell lists every ID and the Fixed in cell every distinct fixed version (or `none`). Grouping is by package, never by layer, so one row never mixes a fixable and an unfixable finding. UNKNOWN is grouped like MEDIUM and LOW; D-01 does not name it.
- **Reason text for fixes.** Names the minimal fixed version on the installed major line (preferring the installed minor line), or says "Only a higher major lists a fix" with that version marked `major`, and how the carrier reaches it. The Fixed in cell lists every fixed version trivy reports.
- **Row order.** Within each target section, rows run by severity rank CRITICAL, HIGH, MEDIUM, LOW, UNKNOWN, with no inversion. Within one severity they sort by package (C locale), then installed version, then ID. The worklist sorts by highest severity, then package.
- **Adjacency.** The same finding in two targets is one row in each target's section. The worklist merges by (carrier, package, installed version) into one row naming every target it came from.
- **Worklist columns.** Target fixed-in is the highest of the rows' minimal fixed versions on the installed major line, or that version plus `(major)`. IDs lists the fix findings only. A `not-affected` finding whose fix stays inside the current major is listed apart under "Not-affected but fixable within the current major (optional in the same bump)": not a fix row, offered because the bump reaches it anyway.
- **Empty rule.** A target with no findings keeps its section with a zero Findings line and the line "No findings." A carrier with no fix row reads "None."
- **Excluded-major rule (Phase 131, D-04).** A runtime finding whose only fixed versions lie in a higher major of its package is decided at a checkpoint before the major is taken, and a major that lands names the CVE that forced it. A dev-only finding follows the dev-only rule whatever its fix line.

## Target: frontend-lockfile

Scope: all packages in frontend/package-lock.json, dev dependencies included (trivy fs --include-dev-deps over the lockfile). Runtime JavaScript ships inside dist, which the frontend image scan cannot see, so this target is where runtime npm findings are caught.

Findings: 2 (CRITICAL 0, HIGH 1, MEDIUM 0, LOW 1, UNKNOWN 0)

Of Phase 129's 153 unique (ID, package) pairs, 152 are gone. The runtime fix rows of the Phase 129 worklist are cleared: zod 4.3.6 (CVE-2023-54404) is now 4.6.7 and react-router 7.13.1 (CVE-2026-53669) is now 7.18.5, and no react-router finding remains. The two rows that remain are both under `shadcn@3.8.5`, a devDependency, re-checked at execution on 2026-10-28: the lockfile entries `node_modules/shadcn/node_modules/zod` (3.25.76) and `node_modules/deepmerge` (4.3.1) both carry `dev: true`, `npm ls deepmerge` shows shadcn as its only parent, and `grep -rn deepmerge frontend/src` prints nothing. The app's zod imports under frontend/src (PlayerForm, LoginPage, MatchForm, MatchDetailPage, TournamentForm and others) resolve to the top-level runtime copy 4.6.7.

| Severity | Package | Installed | Fixed in | ID | Layer | Disposition | Reason |
|---|---|---|---|---|---|---|---|
| HIGH | zod | 3.25.76 | 4.6.6 | CVE-2023-54404 | npm (dev) | not-affected | Nested dev copy under node_modules/shadcn/node_modules/zod (lockfile dev: true). The app's zod imports under frontend/src resolve to the top-level runtime copy 4.6.7, so this copy is never bundled into dist or shipped in the nginx image. Its only listed fix is on the 4.x line, a major above the shadcn-held 3.25.x copy (D-04, no override per D-03). |
| LOW | deepmerge | 4.3.1 | none | CVE-2026-93753 | npm (dev) | no-fix-upstream | Trivy reports no fixed version (R1). New since Phase 129. The package is a devDependency (lockfile dev: true) held only by shadcn@3.8.5 and has no import under frontend/src, so it is not in dist or the nginx image. Rechecked on rescan. |

## Target: frontend-image

Pending: recorded when the image is built and scanned.

## Diff against Phase 129

Counts are unique (ID, package) pairs, recomputed with jq from `129-trivy-<target>.json` and `131-trivy-<target>.json`.

Diff frontend-lockfile: Phase 129 153, Phase 131 2; cleared 152, new 1, carried 1 (unique ID and package pairs)

- New in frontend-lockfile: deepmerge (CVE-2026-93753), LOW, no-fix-upstream, dev-only.
- Carried in frontend-lockfile: zod 3.25.76 (CVE-2023-54404), the shadcn-nested dev copy, not-affected. The runtime zod 4.3.6 row of Phase 129 is cleared.

## Worklist

Pending: written with the frontend-image target.
