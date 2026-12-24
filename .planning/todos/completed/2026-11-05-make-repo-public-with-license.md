---
created: 2026-11-05T00:00:00.000Z
title: Make the repo public — license file plus the SEED-001 precondition run
area: ops
resolves_phase: 153  # v7.0 Go Public (steps 3–5 span Phases 150–153; the todo closes in 153, DOC-38)
audit_acknowledged:
  milestone: v6.2
  at: 2026-11-15
---

## Ask

Operator decision 2026-11-05, made while scoping v6.2: going public is **yes, in a later
milestone**, not v6.2. v6.2 only makes the repo *safe* to publish (names, team name and GCP
identity values scrubbed from HEAD and history). This todo is the flip itself.

Status: steps 1 and 2 are done in Phase 139, and step 6 in Phase 144. Steps 3 to 5 stay open, blocked on the GitHub Support purge.

## Shape of the work

1. **Add a license.** There is none today: no `LICENSE`/`COPYING` file at the root, no `license`
   field in `frontend/package.json`, no `<licenses>` in `backend/pom.xml`, no mention in README.
   Without one the code is "all rights reserved" by default once public. Choose the license (an
   operator call: e.g. MIT, Apache-2.0, or a source-available one), add the root file, mirror it
   in `package.json`/`pom.xml`, and add a README line.
   **Done in Phase 139 (v6.3):** the license is MIT, declared in the root `LICENSE`,
   `frontend/package.json` and `backend/pom.xml`, with a line in the README.
2. **Re-check third-party asset rights** before publishing anything under that license: the card
   template and team logo are env-supplied URLs (`VITE_CARD_TEMPLATE_URL`, `VITE_TEAM_LOGO_URL`),
   not repo files, but confirm no committed image, font or fixture carries a licence the new
   license cannot cover.
   **Done in Phase 139 (v6.3):** the check is recorded in `139-ASSET-RIGHTS.md` in the Phase 139
   directory (`139-license-asset-rights`, archived with the v6.3 phases once v6.3 closes). Every
   committed image, font and fixture is covered by MIT, and the unused `react.svg` starter was
   removed.
3. **Run SEED-001's preconditions against the then-current HEAD and record them** (the seed's
   precondition 7), using the v6.2 scrub record as the starting point. Include whatever v6.2
   OPS-28 recorded about old commits still reachable on GitHub by SHA.
   **Done in Phase 150 (v7.0):** the precondition 7 record is the newest section of
   `.planning/milestones/seeds/SEED-001-gcp-identity-history-scrub.md`, and the old-SHA probe is in
   `.planning/phases/150-pre-flip-sweep-exposure-review/150-SWEEP.md`.
4. **Flip visibility** (`gh repo edit --visibility public --accept-visibility-change-consequences`)
   with explicit operator approval at that step. It is outward-facing and not cleanly reversible:
   forks and caches survive a flip back to private.
5. **Check repo settings that change meaning once public:** Actions on fork PRs (require approval
   for outside contributors), secrets/vars exposure to fork workflows, branch protection on
   `main`, and whether issues/discussions should be open.
6. **Name this project in the POM's project-info block** (139-REVIEW IN-02, added by quick task
   261120-om4). Once the public repo URL is chosen, declare `<url>`, `<developers>` and `<scm>` in
   `backend/pom.xml`. All three are inherited from `spring-boot-starter-parent` today, so the
   effective POM credits Spring (Spring Boot's URL and scm, a `Spring` developer). An empty
   `<developers/>` does not stop the inherited list, so the entry must name this project's
   maintainer; who that is stays an operator call at that step. Check the result with
   `mvn -B help:effective-pom` from `backend/`, and keep `scripts/__tests__/failsafe-binding.test.sh`
   green. Do it no later than the visibility flip in step 4.
   **Done in Phase 144 (v6.5):** `backend/pom.xml` declares `<url>` and `<scm>` for
   https://github.com/jaimegag/futbold and one `<developer>`, id `jaimegag` and name Jaime Gonzalez
   Aguilar, with no email (the "who that is" operator call in this step is settled by 144-CONTEXT
   D-05). `mvn -B help:effective-pom` from `backend/` shows these values and no Spring entry in the
   three blocks, and `scripts/__tests__/failsafe-binding.test.sh` stays green.

## Depends on

v6.2 (Minors' Data & Identity History Scrub) shipped, including its GitHub-side residue finding.

## Preconditions (OPS-28, v6.2 Phase 136)

Both are required before the visibility flip in step 4. Phase 136's probe found pre-rewrite commits
still served by SHA on GitHub after the force-push (105 of 105 sampled commits that were ever on
GitHub, 19 of them name commits).

1. **GitHub Support has confirmed the purge** of cached views and dangling objects requested in
   Phase 136 (filed 2026-11-13 through the Support portal; status purge pending since 2026-11-13;
   ticket reference saved in an untracked file under `local/136/`).
2. **A full sweep reads 0 fetchable.** Probe every old id whose old and new ids differ in the
   untracked commit-map `local/136-commit-map` (kept from `.git/filter-repo/commit-map`; its sha256
   is in `local/136/commit-map.sha256`), reusing `local/136-probe.py --all` (same controls, same
   request and the same 200 / 404-422 / error classification), and record the result by counts only.
   Any 200 blocks the flip. Without the commit-map this sweep cannot be run.
   **Run in Phase 150 (v7.0):** the sweep ran with `local/150-sweep.py` (the Phase 136 script can no
   longer start). Final line, verbatim: `SWEEP: probed=3600 ok200=0 gone=3600 errors=0 controls=ok`.
   Precondition 2 is met. Record: `.planning/phases/150-pre-flip-sweep-exposure-review/150-SWEEP.md`.

Phase 136 record: `136-MEASUREMENT.md` in the Phase 136 directory (`136-publish-cleanup-done-docs`,
archived with the v6.2 phases once v6.2 closes), section "GitHub-side exposure (OPS-28)".
