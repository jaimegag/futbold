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

### Base images

The two floating tags the frontend Dockerfile uses, pulled explicitly (`docker pull`) and read with `docker image inspect`; the image was then built with `--pull`, so it sits on exactly these bases. Both tags resolved to the same digests as in Phase 129: upstream has not rebuilt either image in between (D-07).

| Stage | Floating tag | Phase 129 digest | Phase 131 digest |
|---|---|---|---|
| runtime | nginx:alpine | nginx@sha256:a3554c0d0b48177b1413c26e01f695334428020d9df01243fbae3e11cfd17417 | nginx@sha256:a3554c0d0b48177b1413c26e01f695334428020d9df01243fbae3e11cfd17417 |
| build | node:24-alpine | node@sha256:06d7adf3e0ef61a13f1d28682726366f97a15aa1888c934d3ecec86c33918b53 | node@sha256:06d7adf3e0ef61a13f1d28682726366f97a15aa1888c934d3ecec86c33918b53 |

Built image futbold-frontend:rescan: sha256:e4eb834c13ce4a4471ada36d2154796ad71607305d9fe700647f2c8213d1111c

The image was built locally with `docker build --pull`, no build args, no registry prefix and no push. The runtime base's layer list is a prefix of the built image's layer list (nginx:alpine under futbold-frontend:rescan), which proves the build used the recorded runtime base. Docker Desktop's containerd image store lists one local `futbold-frontend@sha256` entry under the image's RepoDigests (the repository name carries no registry host); that is the store's own bookkeeping, not a push. The build stage ran `npm ci` and `npm run build` on node:24-alpine (linux musl) from the upgraded lockfile, so the lockfile also installs on Linux. The tags stay unpinned because the repo has no Dependabot or Renovate (D-07); a re-pull is how a base is brought current.

The nginx:alpine base carries brotli-libs 1.2.0-r1 (read with `apk list -I brotli-libs`; `apk info -v` prints no version on this image), and `apk policy brotli-libs` after `apk update` shows 1.2.1-r0 available from Alpine v3.24/main. With the base not rebuilt, the user chose at Task 2 to add the runtime-stage `RUN apk upgrade --no-cache brotli-libs` line (answer: fix-in-phase), the Phase 130 pattern; the built image carries brotli-libs 1.2.1-r0.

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
| frontend/Dockerfile runtime stage (brotli-libs) | no apk upgrade line; nginx:alpine ships brotli-libs 1.2.0-r1 | `RUN apk upgrade --no-cache brotli-libs` after `FROM nginx:alpine AS runtime`; image carries 1.2.1-r0 | CVE-2026-111497 (HIGH, fixed 1.2.1-r0); user's Task 2 answer fix-in-phase. Drop the line once nginx:alpine ships brotli-libs 1.2.1-r0 or later. |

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

Scope: the OS packages of nginx:alpine, as futbold-frontend:rescan built at the Phase 131 HEAD with the brotli-libs upgrade line (Alpine 3.24.3, 72 packages). This scan sees OS packages only; it cannot see the JavaScript bundled into dist, which the frontend-lockfile target covers through its runtime rows.

Findings: 48 (CRITICAL 0, HIGH 2, MEDIUM 2, LOW 44, UNKNOWN 0)

CVE-2026-111497 is gone: the installed brotli-libs is 1.2.0-r1 in the pulled base and 1.2.1-r0 in the built image (`apk list -I brotli-libs` inside futbold-frontend:rescan). The 48 findings are all new against Phase 129's single finding, and all are `curl` and `libcurl` 8.22.0-r0 (24 IDs each, fixed in 8.23.0-r0). They come from the unchanged nginx:alpine digest read against this phase's newer DB snapshot, which lists 24 curl CVEs that Phase 129's scan of the same base did not. curl is a command-line tool of the base that the app never runs; the reasoning is the same for all six rows and was checked on 2026-10-28 against the built image and the repo: `apk info -r libcurl` lists curl as the only package requiring libcurl, `ldd /usr/sbin/nginx` lists no curl library, the base's `/docker-entrypoint.sh` and `/docker-entrypoint.d` scripts never call curl, and `grep -rniE 'curl|wget|healthcheck'` over frontend/Dockerfile, frontend/nginx.conf, docker-compose.yml (its one healthcheck is postgres's `pg_isready`), ci-cloudrun.yml and scripts/deploy-cloudrun.sh finds no curl call.

| Severity | Package | Installed | Fixed in | ID | Layer | Disposition | Reason |
|---|---|---|---|---|---|---|---|
| HIGH | curl | 8.22.0-r0 | 8.23.0-r0 | CVE-2026-92392 | alpine | not-affected | The vulnerable path is a use-after-free when curl itself uploads over HTTP/2 and the server sends RST_STREAM. The container never starts a curl process: nginx serves static files from dist, and no Dockerfile, nginx.conf, entrypoint script, healthcheck or deploy file calls curl (checked 2026-10-28). `apk upgrade --no-cache brotli-libs curl libcurl` would reach 8.23.0-r0 if this is ever reconsidered. |
| HIGH | libcurl | 8.22.0-r0 | 8.23.0-r0 | CVE-2026-92392 | alpine | not-affected | The same HTTP/2 upload use-after-free, in the library curl links. libcurl is required only by the curl package (`apk info -r libcurl`) and nginx does not link it (`ldd /usr/sbin/nginx`), so nothing in the container loads it without a curl process, which is never started. |
| MEDIUM | curl | 8.22.0-r0 | 8.23.0-r0 | CVE-2026-92388 | alpine | not-affected | The FTP wildcard write-callback mixup needs curl to run an FTP wildcard transfer. The container never starts a curl process (see the HIGH curl row). |
| MEDIUM | libcurl | 8.22.0-r0 | 8.23.0-r0 | CVE-2026-92388 | alpine | not-affected | The same FTP wildcard defect, in the library curl links. Only the curl package requires libcurl and nginx does not link it (see the HIGH libcurl row). |
| LOW | curl | 8.22.0-r0 | 8.23.0-r0 | CVE-2026-107928, CVE-2026-107929, CVE-2026-86409, CVE-2026-86410, CVE-2026-86411, CVE-2026-86412, CVE-2026-86413, CVE-2026-86414, CVE-2026-86415, CVE-2026-87861, CVE-2026-87862, CVE-2026-87863, CVE-2026-87864, CVE-2026-87865, CVE-2026-87866, CVE-2026-92386, CVE-2026-92387, CVE-2026-92389, CVE-2026-92390, CVE-2026-92391, CVE-2026-94265, CVE-2026-94266 | alpine | not-affected | Each of these needs a curl transfer to run (redirects, cookies, Negotiate, HSTS, SFTP, TFTP and similar client behaviour). The container never starts a curl process (see the HIGH curl row). |
| LOW | libcurl | 8.22.0-r0 | 8.23.0-r0 | CVE-2026-107928, CVE-2026-107929, CVE-2026-86409, CVE-2026-86410, CVE-2026-86411, CVE-2026-86412, CVE-2026-86413, CVE-2026-86414, CVE-2026-86415, CVE-2026-87861, CVE-2026-87862, CVE-2026-87863, CVE-2026-87864, CVE-2026-87865, CVE-2026-87866, CVE-2026-92386, CVE-2026-92387, CVE-2026-92389, CVE-2026-92390, CVE-2026-92391, CVE-2026-94265, CVE-2026-94266 | alpine | not-affected | The same client-side behaviours, in the library curl links. Only the curl package requires libcurl and nginx does not link it (see the HIGH libcurl row). |

## Diff against Phase 129

Counts are unique (ID, package) pairs, recomputed with jq from `129-trivy-<target>.json` and `131-trivy-<target>.json`.

Diff frontend-lockfile: Phase 129 153, Phase 131 2; cleared 152, new 1, carried 1 (unique ID and package pairs)

- New in frontend-lockfile: deepmerge (CVE-2026-93753), LOW, no-fix-upstream, dev-only.
- Carried in frontend-lockfile: zod 3.25.76 (CVE-2023-54404), the shadcn-nested dev copy, not-affected. The runtime zod 4.3.6 row of Phase 129 is cleared.

Diff frontend-image: Phase 129 1, Phase 131 48; cleared 1, new 48, carried 0 (unique ID and package pairs)

- Cleared in frontend-image: brotli-libs (CVE-2026-111497), by the `apk upgrade --no-cache brotli-libs` runtime-stage line (installed 1.2.0-r1 in the base, 1.2.1-r0 in the built image).
- New in frontend-image: curl and libcurl 8.22.0-r0, 24 CVE IDs each (HIGH CVE-2026-92392, MEDIUM CVE-2026-92388, 22 LOW), all fixed in 8.23.0-r0, all not-affected. The base digest is unchanged from Phase 129; the findings are new to this phase's DB snapshot.
- Carried in frontend-image: none.

## Worklist

Phase 131 reads DEP-03, the npm rows and the nginx:alpine base image. A package found in several targets is one row naming each of them, and a carrier with no fix row reads `None.`

### DEP-03 — frontend dependencies and base image (Phase 131)

None.

Every fixable finding of both targets is `not-affected` or already fixed in this phase: zod 4.6.6 and react-router 7.18.0 by the Plan 02 sweep, brotli-libs 1.2.1-r0 by the runtime-stage `apk upgrade` line. No NAMED RESIDUAL is carried.

#### Not-affected but fixable within the current major (optional in the same bump)

- curl 8.22.0-r0 to 8.23.0-r0 (frontend-image; CVE-2026-107928, CVE-2026-107929, CVE-2026-86409, CVE-2026-86410, CVE-2026-86411, CVE-2026-86412, CVE-2026-86413, CVE-2026-86414, CVE-2026-86415, CVE-2026-87861, CVE-2026-87862, CVE-2026-87863, CVE-2026-87864, CVE-2026-87865, CVE-2026-87866, CVE-2026-92386, CVE-2026-92387, CVE-2026-92388, CVE-2026-92389, CVE-2026-92390, CVE-2026-92391, CVE-2026-92392, CVE-2026-94265, CVE-2026-94266). Held by the nginx:alpine base image, which pins curl 8.22.0-r0; no npm parent. Reached by `apk upgrade --no-cache brotli-libs curl libcurl`, or by a rebuilt base.
- libcurl 8.22.0-r0 to 8.23.0-r0 (frontend-image; the same 24 IDs). Held by the same base image; required only by curl.

Not listed because the fix is not within the current major: zod 3.25.76 (frontend-lockfile; CVE-2023-54404) is held by `shadcn@3.8.5` (`zod: ^3.24.1`, a devDependency) and its only fixed version, 4.6.6, is on the 4.x line. No override is used (D-03).
