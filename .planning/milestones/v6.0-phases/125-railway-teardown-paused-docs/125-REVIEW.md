---
phase: 125-railway-teardown-paused-docs
reviewed: 2026-10-20T00:00:00Z
depth: standard
files_reviewed: 9
files_reviewed_list:
  - .github/workflows/ci-railway.yml
  - CLAUDE.md
  - README.md
  - backend/README.md
  - docs/CLOUDFLARE-R2-SETUP.md
  - docs/DB-MIGRATION.md
  - docs/RAILWAY-SETUP.md
  - docs/RAILWAY-TEARDOWN.md
  - frontend/README.md
findings:
  critical: 0
  warning: 6
  info: 6
  total: 12
status: issues_found
---

# Phase 125: Code Review Report

**Reviewed:** 2026-10-20
**Depth:** standard
**Files Reviewed:** 9
**Status:** issues_found

## Summary

Scope: the `git diff b9665c77 HEAD` of the nine listed files. The phase is docs plus a
comment-only header on `ci-railway.yml`.

Checked and confirmed sound:

- **`ci-railway.yml` has no behavior change.** Excluding added `#` comment lines and blank lines,
  the diff is empty. `failsafe-binding.test.sh` (31/31), `ci-wiring.test.sh` (41/41) and
  `doc-links.test.sh` (6/6) all pass on the working tree. The doc-links run was not in a clean
  checkout.
- **No real hostname or project name was added.** Every added line uses placeholders. The only
  domain-like strings are the generic suffixes `.up.railway.app` and `.googlehosted.com`.
- **Section citations in `docs/RAILWAY-TEARDOWN.md` match the targets:**
  - `RAILWAY-SETUP.md`: §2 step 3 (GitHub App), §2 step 6 (project name), §4 step 4 (backend
    domain), §5 step 4 (frontend domain), §6 to §8.
  - `CLOUD-RUN-SETUP.md`: A-4 (lists the five R2 secrets), A-6 and A-8.
  - `CLOUDFLARE-R2-SETUP.md`: §7 and §11.
  - `DB-MIGRATION.md`: the "Cloud SQL → Railway / Local" section, Steps 2a and 2b.
- **Facts checked against code and workflows:**
  - The "five `GCP_*` secrets" claim matches ci-cloudrun.yml.
  - Both deploy jobs use `environment: production`.
  - `/api/auth/me` returns 401 when unauthenticated (AuthController.java:51-56).
  - `git log --grep='125-01'` returns the four editing commits.
  - The README anchor `#railway-paused` resolves, and nothing links to the removed
    `#deploy-to-railway`.

No BLOCKER. The defects are internal contradictions and runbook steps that would mislead an
operator: on a restart (the part of this phase that will be reused), and in the R2 runbook,
which is still live for Cloud Run. Most fixes are wording-only. Under CLAUDE.md calibration
rule 2 these are fixed, not carried as residuals.

## Narrative Findings (AI reviewer)

## Warnings

### WR-01: "Restart without a rebuild" contradicts the runbook's own "Rebuild" restart step

**File:** `.github/workflows/ci-railway.yml:3`, `CLAUDE.md:8`, `docs/RAILWAY-TEARDOWN.md:8` (vs `:5`, `:58`), `README.md:181`
**Issue:** Three places say the paused artifacts mean Railway "can be restarted without a
rebuild" or that "a restart needs no rebuild":

- ci-railway.yml:3
- CLAUDE.md:8
- RAILWAY-TEARDOWN.md:8

The same runbook says the opposite:

- RAILWAY-TEARDOWN.md:5: "can only be undone by rebuilding Railway per step 5"
- RAILWAY-TEARDOWN.md:58: step 5 opens "Rebuild, then revert the paused wording", and its first
  item is "Rebuild with `docs/RAILWAY-SETUP.md`"

README.md:181 adds "Everything a restart needs stays in the repo", but a restart also needs a
new Railway project, a plan, a token and DNS records, none of which are in the repo. A reader
of the workflow header or CLAUDE.md will think a restart costs much less than it does. What is
meant is "no rebuild of the repo artifacts".
**Fix:** Reword all four, for example: "This file stays so a Railway restart needs no repo
changes beyond reverting the paused wording; the Railway project itself is rebuilt per
docs/RAILWAY-TEARDOWN.md, step 5." In the README: "Everything in the repo that a restart needs
stays in place: ..."

### WR-02: RAILWAY-SETUP.md banner says "follow them in order", which sends a restart through §1 and §9

**File:** `docs/RAILWAY-SETUP.md:3-6`
**Issue:** The new banner says the steps "are the restart path: follow them in order". In order
means:

- **§1 "Create GitHub Repository":** `github.com/new`, then `git remote add origin ...`. On a
  restart the repo already exists, and `git remote add origin` fails because the remote already
  exists.
- **§9 "Verify Test-Gating Works":** step 2 tells the operator to merge an intentionally broken
  test into `main`.

RAILWAY-TEARDOWN.md:60-67 correctly limits the restart to §2–§8, so the two documents disagree.
An operator who arrives through the README link ("the full setup runbook a restart follows",
README.md:184) reads the banner, not the teardown list.
**Fix:**
```markdown
> ... The steps below are unchanged. On a restart, follow §2–§8 in order (skip §1, since the
> repository already exists; §9 is an optional negative check) — the same list as
> `docs/RAILWAY-TEARDOWN.md` step 5.
```

### WR-03: Step 3's check and its Troubleshooting row contradict how the cancellation behaved

**File:** `docs/RAILWAY-TEARDOWN.md:45-46`, `:85`
**Issue:** Step 3.2's check is "billing shows no active paid plan and no usage accruing". The
Troubleshooting row at :85 explains "Billing still shows a paid plan" with "The subscription was
not cancelled | Redo step 3".

The live teardown (125-02-SUMMARY, item b) showed a correctly cancelled plan stays active until
the end of the paid period (2026-10-28). So the step 3 check cannot pass on the day it is run,
and the Troubleshooting row sends the operator to cancel again a plan that is already cancelled.
The runbook was not updated after the operator observed this.
**Fix:** Step 3.2: "Check: billing shows the subscription as cancelled, ending on the current
period's end date, and no usage accruing. After that date, recheck that no plan is listed and
billing reads $0." Troubleshooting :85: Cause "Cancelled plans stay active until the end of the
paid period"; Fix "Expected until the period-end date; if a plan still shows after it, redo
step 3".

### WR-04: The restart section has no step to re-subscribe to a Railway plan, and :5 leaves step 3 off the one-way list

**File:** `docs/RAILWAY-TEARDOWN.md:5`, `:56-77`
**Issue:** Line 5 says "Steps 1, 2 and 4 can only be undone by rebuilding Railway per step 5".
Step 3 (cancel or downgrade the plan) is also one-way, and step 5 never undoes it.

Step 5.1 goes straight to `RAILWAY-SETUP.md` §2 ("Go to https://railway.app/new"), and
RAILWAY-SETUP.md has no billing step either, because the original setup started on an existing
paid account. After 2026-10-28 the account is on the free tier. A restart that follows the
runbook rebuilds a Spring Boot service, an nginx service, Postgres 16 and two custom domains
there, and may hit resource or custom-domain limits with no step that explains why.
**Fix:** Line 5: "Steps 1 to 4 can only be undone per step 5." Add a first item to step 5:
"0. Railway dashboard → Billing: subscribe to a paid plan again (the plan cancelled in step 3)
before creating the project."

### WR-05: The R2 runbook's Troubleshooting and §8 give Railway-only fixes, though Cloud Run is the only live target

**File:** `docs/CLOUDFLARE-R2-SETUP.md:93-95`, `:131-133`
**Issue:** D-07 asked for claims that are now false to be corrected. The intro (:5), §7 (:77)
and §10 (:120) gained Cloud Run pointers, but these did not:

- **Troubleshooting table, the operator's first stop when the live backend fails at startup:**
  - :131: "Set all 5 vars in Railway (step 7)"
  - :132: "Check Railway variable values"
  - :133: "update both vars in Railway"
- **§8 (:93-95):** says the backend reads the vars "the same whether running locally, in Docker,
  or on Railway". Its only prod redeploy instruction is the paused Railway one at :104-106.

On Cloud Run, which is live, the fix is a new Secret Manager version plus a redeploy so that
`:latest` resolves (ci-cloudrun.yml:222). The table never says so.
**Fix:** Make each Fix cell cover both platforms, for example: "Set all 5 (Cloud Run: Secret
Manager secrets per `docs/CLOUD-RUN-SETUP.md` A-4, then redeploy via Actions → Cloud Run CI/CD;
Railway after a restart: step 7)". Add a `**Cloud Run (prod):**` paragraph to §8 before the
paused Railway one.

### WR-06: The restart step says to add the Railway CORS origin "back", but the teardown never removed it, and the §11 JSON still lists it first

**File:** `docs/RAILWAY-TEARDOWN.md:68`, `docs/CLOUDFLARE-R2-SETUP.md:163-167`
**Issue:** Restart item 2 says "§11 to add the Railway domain back to the bucket's CORS
AllowedOrigins". No teardown step (0 to 4) removes it, so the live R2 bucket still allows a
Railway origin whose DNS was deleted, and "back" points to a step that does not exist.

In CLOUDFLARE-R2-SETUP.md §11, the prose at :176-177 was changed to "your Railway custom domain
only if Railway is restarted". The JSON block directly above (:163-167), the one an operator
copies, still has `"https://<railway-app-domain>"` as the first entry, with no marker.

Exposure is small: the operator owns the domain, and its CNAME is gone. But the two documents
contradict each other, and a fresh Cloud Run-only setup copied from §11 would allow a
placeholder origin.
**Fix:** Either add a teardown step 4.4 ("Cloudflare R2 → bucket → Settings → CORS Policy:
remove the Railway origin") and keep "back", or change :68 to "check that the Railway domain is
in the bucket's CORS AllowedOrigins". In §11, move the Railway entry out of the JSON, or add a
line under it: "omit `<railway-app-domain>` unless Railway is restarted".

## Info

### IN-01: Step 0's backend probe returns 400, not 401, if `VITE_API_URL` ends in a slash

**File:** `docs/RAILWAY-TEARDOWN.md:21`
**Issue:** `"$(gh variable get VITE_API_URL)/api/auth/me"` builds `https://host//api/auth/me` when
the variable has a trailing slash. CI expects that case: `ci-verify-backend-origin.sh:31-36`
strips it before comparing. Spring Security's StrictHttpFirewall rejects `//` with a 400, so the
probe would report a healthy Cloud Run as broken. It fails safe (the operator stops), and the
teardown has already run, so this matters only if the runbook is reused.
**Fix:** `u="$(gh variable get VITE_API_URL)"; curl -s -o /dev/null -w '%{http_code}\n' "${u%/}/api/auth/me"`

### IN-02: The DNS classification assumes every Cloud Run record is a `.googlehosted.com` CNAME

**File:** `docs/RAILWAY-TEARDOWN.md:52`, `:86`
**Issue:** CLOUD-RUN-SETUP.md A-6 maps the frontend to the apex domain, where Cloud Run gives A
and AAAA records ("CNAME or A"). For those, `dig +short CNAME` prints nothing. The
Troubleshooting row at :86 lists only the `.googlehosted.com` CNAME case as "a Cloud Run record
was deleted".
**Fix:** Add to :52 and :86: "or an A/AAAA record on the apex domain mapped in A-6".

### IN-03: frontend/README's Cloud Run `VITE_API_URL` row is false, and the new paused note sends readers to it

**File:** `frontend/README.md:24` (row predates this phase; the paused note at :11 now says "Cloud Run (below) is")
**Issue:** The row says `VITE_API_URL` is "Hardcoded as a workflow-level env var in
`.github/workflows/ci-cloudrun.yml`". In fact it comes from the repository Variable
`vars.VITE_API_URL` (ci-cloudrun.yml:135; CLOUD-RUN-SETUP.md A-8). This is now the only live
section of that table.
**Fix:** "GitHub Actions repository Variable `vars.VITE_API_URL` (set in
`docs/CLOUD-RUN-SETUP.md` A-8); or exported in shell before running
`scripts/deploy-cloudrun.sh`".

### IN-04: README text still treats Railway as live

**File:** `README.md:138`, `:164`, `:165`
**Issue:**
- :138 says the Railway `frontend` service's settings "live in the Railway dashboard". The
  project was deleted, so they no longer exist there.
- :164 describes DB-MIGRATION.md as "copy data between Railway and Cloud SQL" with no paused
  note.
- :165 says "on Cloud Run and Railway that is the container's ephemeral disk".
**Fix:** :138 "...which lived in the Railway dashboard; `docs/RAILWAY-SETUP.md` records them for
a restart". :164 add "(the Railway directions apply only after a restart)". :165 "on Cloud Run
(and on Railway, if restarted)".

### IN-05: The restart revert list leaves out `.planning/PROJECT.md`

**File:** `docs/RAILWAY-TEARDOWN.md:70-77`
**Issue:** Commit `1299044d`, one of the four commits that `git log --grep='125-01'` returns,
also edits `.planning/PROJECT.md` to say Railway is paused. The list at :71-75 presents itself as
the set of files to revert and omits it. `git show` would show it, but the list and the commit
disagree.
**Fix:** Add a bullet: "`.planning/PROJECT.md`: the paused wording in Current State."

### IN-06: "Costs nothing" is ahead of billing until 2026-10-28

**File:** `.github/workflows/ci-railway.yml:1`, `README.md:161`, `README.md:181`
**Issue:** ci-railway.yml:1 says "switched off and costs nothing". README:161 says "paused at no
cost". The plan is paid through 2026-10-28 (125-02-SUMMARY, the named residual), so nothing new
is charged, but billing does not read $0 yet. README:181 also says the teardown reaches $0 "by
deleting its project ... and removing the `RAILWAY_TOKEN` secret" and omits the plan
cancellation (step 3), which is what actually ends the billing.
**Fix:** "is switched off; its plan is cancelled and lapses to $0 at the end of the paid
period". In README:181, add "and cancelling its plan".

---

_Reviewed: 2026-10-20_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
