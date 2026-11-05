---
created: 2026-11-05T00:00:00.000Z
title: Make the repo public — license file plus the SEED-001 precondition run
area: ops
resolves_phase: null  # operator call 2026-11-05: a later milestone, after v6.2's scrub ships
---

## Ask

Operator decision 2026-11-05, made while scoping v6.2: going public is **yes, in a later
milestone**, not v6.2. v6.2 only makes the repo *safe* to publish (names, team name and GCP
identity values scrubbed from HEAD and history). This todo is the flip itself.

## Shape of the work

1. **Add a license.** There is none today: no `LICENSE`/`COPYING` file at the root, no `license`
   field in `frontend/package.json`, no `<licenses>` in `backend/pom.xml`, no mention in README.
   Without one the code is "all rights reserved" by default once public. Choose the license (an
   operator call: e.g. MIT, Apache-2.0, or a source-available one), add the root file, mirror it
   in `package.json`/`pom.xml`, and add a README line.
2. **Re-check third-party asset rights** before publishing anything under that license: the card
   template and team logo are env-supplied URLs (`VITE_CARD_TEMPLATE_URL`, `VITE_TEAM_LOGO_URL`),
   not repo files, but confirm no committed image, font or fixture carries a licence the new
   license cannot cover.
3. **Run SEED-001's preconditions against the then-current HEAD and record them** (the seed's
   precondition 7), using the v6.2 scrub record as the starting point. Include whatever v6.2
   OPS-28 recorded about old commits still reachable on GitHub by SHA.
4. **Flip visibility** (`gh repo edit --visibility public --accept-visibility-change-consequences`)
   with explicit operator approval at that step. It is outward-facing and not cleanly reversible:
   forks and caches survive a flip back to private.
5. **Check repo settings that change meaning once public:** Actions on fork PRs (require approval
   for outside contributors), secrets/vars exposure to fork workflows, branch protection on
   `main`, and whether issues/discussions should be open.

## Depends on

v6.2 (Minors' Data & Identity History Scrub) shipped, including its GitHub-side residue finding.
