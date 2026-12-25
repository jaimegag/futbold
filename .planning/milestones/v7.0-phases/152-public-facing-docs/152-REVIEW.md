---
phase: 152-public-facing-docs
reviewed: 2026-12-24T03:10:43Z
depth: standard
files_reviewed: 4
files_reviewed_list:
  - README.md
  - SECURITY.md
  - scripts/__tests__/README.md
  - scripts/__tests__/doc-links.test.sh
findings:
  critical: 0
  warning: 3
  info: 2
  total: 5
  necessity: 0
status: issues_found
---

# Phase 152: Code Review Report

**Reviewed:** 2026-12-24T03:10:43Z
**Depth:** standard
**Files Reviewed:** 4
**Status:** issues_found

## Summary

I reviewed `git diff 8c9e3f96 HEAD` for the four files in scope: the new `SECURITY.md`, the README opening, the README "Try It" and First Login changes, and the one-word `SCAN_FILES` and comment additions in `doc-links.test.sh` and `scripts/__tests__/README.md`. I checked each factual claim against the code or config it describes.

What holds up:
- **Try It commands.** Each step checks out against `docker-compose.yml`, `scripts/seed-demo.sh` (the step-4b loopback guard explains why the seed runs inside the container; its TRUNCATE ... RESTART IDENTITY backs the claim that a re-run resets the data), `application.yml` and `application-local.yml`, `frontend/src/api/config.ts` (`API_BASE` defaults to `''`, so the Vite `/api` proxy handles requests with no env file), the `Started FutboldApplication` log line, and the post-login redirect to `/roster` (`useAuthMutations.ts:15`). The phase's own throwaway-clone run (152-03-SUMMARY) agrees.
- **Badge.** It now matches `backend/pom.xml` (`3.5.16`).
- **Auth claims.** The manager/viewer statements match `ManagerProperties` (fails startup when blank or unresolved), `ViewerProperties.isEnabled()` (both values must be non-blank) and `application-prod.yml`.
- **Token expiry.** "One year, replaced on regeneration" matches `PlayerViewService.generateToken` (`plusYears(1)`, after `deleteByPlayerId`).
- **Anchors.** `#try-it`, `#prerequisites`, `#first-login` and `#railway-paused` all exist.
- **Doc-link suite.** `doc-links.test.sh` passes with `SECURITY.md` in the scan set (7 passed, 0 failed; self-count OK). I ran it in the working tree, not a clean checkout.
- **GSD wording.** No GSD-internal ids (phase numbers, D-/SEC-/DOC- ids) remain in README.md or SECURITY.md.

Privacy check (counts only):
- **Expression lists.** The v6.2 lists (`local/134-expressions.txt`, `local/134-expressions-broad.txt`) and `local/135-values-ten.txt` give 0 hits in README.md, SECURITY.md and scripts/__tests__/README.md.
- **Emails and hostnames.** 0 email-shaped strings and 0 Cloud Run or appspot hostnames in README.md or SECURITY.md.
- **GitHub handle.** `SECURITY.md:11` contains the repository owner's GitHub handle, as part of the repository's own advisory URL. The same handle is already in the tracked `backend/pom.xml`, and the repository URL itself shows it. It is none of the listed leak categories, so it is not a finding.

No blockers. Three findings are claims that contradict the code: two in SECURITY.md, and one in a `docker-compose.yml` comment that the new README and SECURITY.md text now contradicts.

## Narrative Findings (AI reviewer)

## Warnings

### WR-01: SECURITY.md says every deploy runs the security scan, but the documented script deploy does not

**File:** `SECURITY.md:31`
**Issue:** "Every deploy runs the `security-scan` job (`scripts/security-scan.sh`)" is true only for the two CI workflows, where `deploy` has `needs: [..., security-scan]` (`.github/workflows/ci-cloudrun.yml:162`, `.github/workflows/ci-railway.yml:171`). `scripts/deploy-cloudrun.sh` deploys straight to Cloud Run and never runs `security-scan.sh` or trivy: grep finds no reference in it. The README documents that script as a deploy path ("First deploy via `scripts/deploy-cloudrun.sh`", `README.md:214`), and `docs/CLOUD-RUN-SETUP.md:288` says to run it "normally from then on". The statement that a scanner-only finding "is already handled there" therefore does not cover every deploy.
**Fix:** Narrow the claim to what the code enforces, for example: "Every CI deploy is gated on the `security-scan` job (`scripts/security-scan.sh`) …". Alternatively add "(the manual `scripts/deploy-cloudrun.sh` path does not run it)".

### WR-02: SECURITY.md understates what a private player link can read

**File:** `SECURITY.md:30`
**Issue:** "Anyone holding a player's link can read that player's read-only views" reads as access to that player's own data only. The token also unlocks tournament-level data for every tournament the player has a squad row in (`backend/src/main/java/com/futbold/playerview/PlayerViewController.java:139-200`):
- tournament detail, standings and the bracket;
- the tournament's full fixture list (the controller comment at :136 says "not the player's own squad rows");
- `top-performers`, which returns other players' names with their goal and assist counts (:186-188).

This is intended behavior (VIEW-20/VIEW-21), but a security policy that sets disclosure expectations should not describe the bearer token's reach more narrowly than the code grants it. Otherwise a reader can't tell whether a report that the link exposes teammates' names is a vulnerability or by design.
**Fix:** Name the full reach in one clause, for example: "…can read that player's read-only views, which include the standings, fixtures, bracket and top scorers (names, goals and assists) of each tournament the player took part in, without logging in, until…".

### WR-03: The docker-compose.yml viewer comment contradicts the new README and SECURITY.md text

**File:** `docker-compose.yml:30-32` (outside the reviewed list; its claim conflicts with `README.md:163` and `SECURITY.md:29`)
**Issue:** The new README First Login text and SECURITY.md correctly say that the default `local` profile creates a `viewer` / `viewer` login (`application-local.yml:10-12`). The Compose backend runs on that profile: `backend/Dockerfile` sets no `SPRING_PROFILES_ACTIVE`, `application.yml:3` activates `local`, and Compose sets no profile. The viewer account therefore already exists in an Option A Compose run. `docker-compose.yml:30` still says "Uncomment to create a local read-only viewer account", which tells the reader the account is absent unless they act. README:163 points readers to edit `docker-compose.yml` for local credentials, so they meet the contradiction right away, and it is about whether a default login exists. Under CLAUDE.md rule 2(b), this is a cheap prose fix.
**Fix:** Reword the comment, for example: `# The default local profile already creates viewer / viewer (application-local.yml). Set these to change it, or set both to "" to disable it:`.

## Info

### IN-01: SECURITY.md's prod fail-closed sentence does not say the image defaults to the local profile

**File:** `SECURITY.md:29`
**Issue:** "The `prod` profile has no default manager login: startup fails unless `MANAGER_USERNAME` and `MANAGER_PASSWORD` are set" is accurate, but the protection applies only when `prod` is selected. The backend image does not select it (`backend/Dockerfile:23`, `application.yml:3`). A self-hosted deployment that sets only `MANAGER_*` still runs `local`, which keeps the `viewer` / `viewer` read account (it can read every `/api/**` GET). `backend/README.md:21` documents `SPRING_PROFILES_ACTIVE=prod` as required, so the gap is small.
**Fix:** Add one clause: "…set. The image defaults to the `local` profile, so a real deployment must set `SPRING_PROFILES_ACTIVE=prod` (see `backend/README.md`)."

### IN-02: The Try It link says versions are in Prerequisites, but Prerequisites lists neither psql nor Docker Compose

**File:** `README.md:48`
**Issue:** "You need Docker, Java 21, Node.js and `psql` (versions are in [Prerequisites](#prerequisites))". Prerequisites (`README.md:80-87`) has no `psql` entry: PostgreSQL 16 appears only in the no-Docker note. It also has no Docker Compose version, although step 1 uses `docker compose up --wait` and step 3 uses `docker compose cp`, which need Compose v2 rather than the legacy `docker-compose` v1.
**Fix:** Either say "(Java and Node versions are in Prerequisites; any recent `psql` client works, and Docker must include Compose v2)", or add a one-line `psql` / Compose v2 bullet to Prerequisites.

---

_Reviewed: 2026-12-24T03:10:43Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
