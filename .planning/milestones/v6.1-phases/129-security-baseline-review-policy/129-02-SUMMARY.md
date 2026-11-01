---
phase: 129-security-baseline-review-policy
plan: 02
subsystem: security
tags: [trivy, sca, dependency-scan, triage, worklist, maven, npm]

requires:
  - phase: 129-01
    provides: "local/129-value-gate.sh (pre-commit identity-value gate) and local/129-pre-phase/ snapshot"
provides:
  - "129-SCAN-BASELINE.md: header (trivy 0.76.1, both DB timestamps, scan date), triage rules, ## Target: backend-deps, ## Target: frontend-lockfile, ## Worklist (DEP-01/02/03)"
  - "129-trivy-backend-deps.json and 129-trivy-frontend-lockfile.json: full trivy JSON, vuln scanner only, Packages included"
  - "SEC-01 requirement text names fix (with carrier), not-affected with reason, and no-fix-upstream (D-02)"
affects: [129-03, 130, 131, 132]

plan_head_before: 592377de52c91eefd476ff0c2465674ea8cb3a77
plan_head_after: 6e24b08ad6afe9da8f891e7b2147caa1484753da

actuals:
  tokens: 17900   # chars/4 over the authored record (129-SCAN-BASELINE.md); the two trivy JSON files are generated tool output and excluded
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Generated record: JSON -> triage config -> table rows by script (scratchpad, not committed), then a recompute check against the committed JSON"

key-files:
  created:
    - .planning/phases/129-security-baseline-review-policy/129-SCAN-BASELINE.md
    - .planning/phases/129-security-baseline-review-policy/129-trivy-backend-deps.json
    - .planning/phases/129-security-baseline-review-policy/129-trivy-frontend-lockfile.json
  modified:
    - .planning/REQUIREMENTS.md

key-decisions:
  - "Netty findings are not-affected: netty reaches the classpath only through netty-nio-client (S3 async engine); StorageConfig builds a sync S3Client on UrlConnectionHttpClient and backend/src has no S3AsyncClient or io.netty use"
  - "Tomcat findings are not-affected only where the advisory names a feature the repo does not configure (HTTP/2, Tomcat realms and authenticators, TLS, rewrite and other valves, CGI, AJP, Windows installer); everything else on tomcat-embed-core is fix (DEP-01)"
  - "Frontend dev-only findings follow the D-04 build-time rule; the nested dev zod 3.25.76 is not-affected because src imports resolve to the runtime 4.3.6"
  - "React Router RSC, framework-mode and redirect() advisories are not-affected for a client-only <BrowserRouter> SPA; the <Link>/useNavigate open-redirect (CVE-2026-53669) and zod 4.3.6 stay fix (DEP-03)"
  - "Every fixable backend package is Boot-managed, so DEP-02 is empty at baseline; residuals the 3.5.x BOM cannot reach move to DEP-02 on Phase 130's rescan"

requirements-completed: [SEC-01]

coverage:
  - id: D1
    description: "backend-deps target scanned with one DB snapshot, JSON committed, all 125 findings triaged with carriers, header/triage rules/worklist created, SEC-01 text updated for the third disposition"
    requirement: SEC-01
    verification:
      - kind: other
        ref: "Task 1 verify 1: RECORD-CHECK backend-deps: PASS (59 of 59 CRITICAL+HIGH rows, 0 inversions, findings line matches)"
        status: pass
      - kind: other
        ref: "Task 1 verify 2: WORKLIST DEP-01 PASS (17 packages), DEP-02 PASS (none)"
        status: pass
      - kind: other
        ref: "Task 1 verify 3: HEADER-SCANNER-REQ-OK"
        status: pass
    human_judgment: true
    rationale: "Whether each not-affected sketch is a correct reachability judgment is a reviewer call no check asserts; the record check proves completeness and shape only"
  - id: D2
    description: "frontend-lockfile target scanned with dev dependencies, JSON committed, 13 runtime and 150 dev findings triaged, DEP-03 worklist filled"
    requirement: SEC-01
    verification:
      - kind: other
        ref: "Task 2 verify 1: RECORD-CHECK backend-deps and frontend-lockfile both PASS (64 of 64 CRITICAL+HIGH rows for the lockfile)"
        status: pass
      - kind: other
        ref: "Task 2 verify 2: WORKLIST DEP-01/02/03 PASS and FRONTEND-LOCKFILE-OK"
        status: pass
    human_judgment: true
    rationale: "The dev-only and React Router not-affected reasons rest on grep evidence and advisory text; a reviewer should spot-check them"

duration: 9min
completed: 2026-10-24
status: complete
---

# Phase 129 Plan 02: Dependency Scan Baseline Summary

**Trivy 0.76.1 baseline of the backend Maven deps (125 findings) and the frontend npm lockfile (163 findings), every one triaged into fix (DEP-01 / DEP-03), not-affected with a grep-backed sketch, or no-fix-upstream, rolled into a per-carrier worklist under a single DB snapshot.**

## Performance

- **Duration:** 9 min
- **Started:** 2026-10-24T22:44:00-04:00
- **Completed:** 2026-10-24T22:53:00-04:00
- **Tasks:** 2 (1 tracer, 1 auto)
- **Files:** 4 touched (3 created, 1 modified)

## Accomplishments

- One DB snapshot: vulnerability DB `2026-10-24T19:09:13Z`, Java DB `2026-10-25T00:59:20Z`, refreshed once; both scans ran with `--skip-db-update --skip-java-db-update` and `--scanners vuln` only (no Secrets or Misconfigurations key in either JSON).
- `129-SCAN-BASELINE.md` carries the header, triage rules, the two target sections in order, and the worklist. The record check recomputes each section's ID set, CRITICAL+HIGH row count, Findings line, fixed-in/no-fix pairing and severity order from the committed JSON, and passes for both targets.
- SEC-01's sentence in REQUIREMENTS.md now names all three dispositions; the traceability Status cell is still `Pending`.
- `backend/`, `frontend/` and `.github/` are byte-identical to the pre-phase HEAD; nothing was added under `.planning/` outside the phase directory.

## Finding counts: planning-time against execute-time

| Target | Planning-time probe | Execute-time | Notes |
|---|---|---|---|
| backend-deps | 125 (11 CRITICAL, 48 HIGH) | 125 (11 CRITICAL, 48 HIGH, 51 MEDIUM, 15 LOW, 0 UNKNOWN) | identical; same DB day |
| frontend-lockfile | 163 (13 runtime, 150 dev) | 163 (2 CRITICAL, 62 HIGH, 84 MEDIUM, 15 LOW, 0 UNKNOWN; 13 runtime, 150 dev) | identical |

## Disposition totals

| Target | Findings: fix | Findings: not-affected | Findings: no-fix-upstream | Rows: fix | Rows: not-affected |
|---|---|---|---|---|---|
| backend-deps | 69 (all DEP-01) | 56 | 0 | 49 | 43 |
| frontend-lockfile | 2 (DEP-03) | 161 | 0 | 2 | 95 |

- **No fixed-in gap:** every finding in both targets has a fixed-in version, so `no-fix-upstream` is empty and the fixed-in/no-fix pairing check is trivially satisfied.
- **Backend not-affected (56 findings):** all 34 netty findings (component not built), plus Tomcat HTTP/2, authenticator and realm, TLS/OCSP, rewrite and other valves, CGI, AJP and Windows-installer advisories, and Spring Security method-security, one-time-token and X.509 advisories. Each reason names its evidence (file and line, or the absence of a setting or annotation under `backend/src`).
- **Backend worklist:** 17 DEP-01 packages (Boot 3.5.x parent). DEP-02 is `None.` at baseline. Two spring-webmvc CRITICAL findings (CVE-2026-47884, CVE-2026-47890) list a fix only on the 7.x major, so Phase 130 may see them as residuals after the 3.5.x BOM bump and move them to an explicit bump.
- **Frontend runtime/dev split:** 13 runtime findings (react-router 12, zod 1): 2 fix (zod 4.3.6 CVE-2023-54404, react-router CVE-2026-53669), 11 not-affected. 150 dev findings: all not-affected (the build-time rule, plus the nested dev zod 3.25.76 copy).
- **Frontend worklist:** DEP-03 has two packages. An optional list under DEP-03 and DEP-01 offers the not-affected rows whose fix stays inside the current major, so the bumps can take them for free.

## VALUE-GATE lines printed before each commit

- Task 1 commit `ef261f60`: `VALUE-GATE: clean (13 values checked)`
- Task 2 commit `6e24b08a`: `VALUE-GATE: clean (13 values checked)`
- SUMMARY commit: run immediately before it (line recorded in the completion message).

## Task Commits

1. **Task 1 (tracer): backend-deps end to end** - `ef261f60` (docs)
2. **Task 2: frontend-lockfile** - `6e24b08a` (docs)

Tracer gate: the `<verify>` is automated-only and re-ran green before expansion (`RECORD-CHECK backend-deps: PASS`, `WORKLIST DEP-01/02: PASS`, `HEADER-SCANNER-REQ-OK`), so Task 2 proceeded.

## Deviations from Plan

None - plan executed exactly as written.

Notes that are not deviations:

- Rows and the worklist were produced by a scratchpad script from the JSON and a per-target triage config rather than typed by hand, then written to the record. The script is not committed; the committed record check is the guarantee.
- The sketch for each Tomcat and Spring Security not-affected row rests on the advisory title and description plus a repo grep. A later change that enables the named feature (HTTP/2, method security, an async S3 client, a Tomcat valve) invalidates it; the triage rules say so and the rescans recheck.

## Issues Encountered

None.

## Known Stubs

None. The record and JSON contain no stub patterns; the optional "Not-affected but fixable" lists are intentional offers, not placeholders.

## Threat Flags

None. T-129-04 (silent omission) is mitigated by the recompute check; T-129-05 by relative invocation (0 occurrences of a home path in either JSON) and the value gate; T-129-06 by the unchanged-trees diff.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for Plan 03: it adds the backend-image and frontend-image targets, records the base-image digests under `### Base images`, and finalizes the worklist. The assembler pattern here (JSON, then a record check) carries over; image findings merge into the same worklist by (carrier, package, installed version).

---
*Phase: 129-security-baseline-review-policy*
*Completed: 2026-10-24*

## Self-Check: PASSED

- FOUND: 129-SCAN-BASELINE.md, 129-trivy-backend-deps.json, 129-trivy-frontend-lockfile.json (all in the phase directory)
- FOUND: commits `ef261f60` and `6e24b08a` (ancestors of HEAD)
