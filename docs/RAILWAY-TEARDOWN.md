# Railway Teardown Runbook

This runbook takes the paused Railway deployment to $0 and says how to bring it back. Cloud Run is the only live deploy target. Every step is manual (Railway dashboard, DNS registrar, GitHub): no script ships and no Railway CLI is needed. Follow in order.

The Railway project and its Postgres are deleted without an export, because Cloud SQL holds the real data (operator decision of 2026-10-17). Steps 1 to 4 can only be undone per step 5.

Status reference:
- `.github/workflows/ci-railway.yml` — paused and kept unchanged below its header comment, so a restart needs no change to it beyond removing that comment; the Railway project itself is rebuilt per step 5. Its deploy job is the only reader of the `RAILWAY_TOKEN` secret
- `docs/RAILWAY-SETUP.md` — the restart path

**Identifiers** used throughout (**substitute your own**; keep the real values out of the repo):
- Railway project name: `<railway-project-name>` — the name chosen in `docs/RAILWAY-SETUP.md` §2 step 6
- Railway frontend domain: `<railway-frontend-domain>` — `docs/RAILWAY-SETUP.md` §5 step 4
- Railway backend domain: `<railway-backend-domain>` — `docs/RAILWAY-SETUP.md` §4 step 4

## 0. Before you start

Run these checks before anything is deleted.

1. Confirm Cloud Run is live, because after step 1 it is the only deployment.
   - Backend: `u="$(gcloud run services describe futbold-backend --region="${REGION}" --project="${PROJECT_ID}" --format='value(status.url)')"; curl -s -o /dev/null -w '%{http_code}\n' "${u%/}/api/auth/me"` prints `401`. The backend origin is a repository secret since Phase 150 and cannot be read back, so this asks gcloud for the backend service's own URL (substitute your backend service name and `docs/CLOUD-RUN-SETUP.md` A-1's `REGION` and `PROJECT_ID`). The `${u%/}` drops a trailing slash, which would otherwise build a `//` path that the backend rejects with `400`.
   - Frontend: open the Cloud Run frontend and see the app load.
   - If either fails, stop and fix Cloud Run first (`docs/CLOUD-RUN-SETUP.md`).
2. Record the Railway domains. Railway dashboard → project → `backend` → Settings → Networking, then the same for `frontend`. Write down each custom domain, its CNAME target and its TXT record, in notes kept outside the repo. Step 4 needs them, and the dashboard stops showing them once the project is deleted.
3. Run `gh secret list` and confirm `RAILWAY_TOKEN` is listed, so the step 2 check proves something. If it is already absent, step 2 has already been done.
4. Do not dispatch `Railway CI/CD` from here on.

## 1. Delete the Railway project

1. Railway dashboard → `<railway-project-name>` → Settings → Danger → Delete Project. If the labels differ, the delete action is in the project's settings.
2. Railway asks you to type the project name. That prompt is the type-the-name guard: type it and confirm.
3. This deletes the `backend` and `frontend` services, the Postgres service and its volume. There is no export, because Cloud SQL holds the real data.
4. Check: the dashboard's project list no longer shows `<railway-project-name>`.

## 2. Remove Railway access from GitHub

1. From the repo root run `gh secret delete RAILWAY_TOKEN`. The browser path is repository Settings → Secrets and variables → Actions → `RAILWAY_TOKEN` → Remove. It is a repository secret, created in `docs/RAILWAY-SETUP.md` §7.
2. Check: `gh secret list` no longer shows `RAILWAY_TOKEN` and still shows the five `GCP_*` secrets the Cloud Run deploy reads, and `gh secret list --env production` does not list it either.
3. Leave the GitHub `production` environment in place: both workflows' deploy jobs use it, Cloud Run's included. If Settings → Environments also lists an environment named after the Railway project (`<railway-project-name> / production`), Railway's own deployments created it, and it can be deleted.
4. Remove the Railway GitHub App's access to the repository: GitHub → your account Settings → Applications → Installed GitHub Apps → Railway → Configure, then remove this repository (or Uninstall if no other repository uses it). Check: the app's repository list no longer includes it.
5. From here on a `Railway CI/CD` run fails at its deploy step. That is expected, and the workflow's header comment says so.

## 3. Take the Railway plan to $0

1. Railway dashboard → account or workspace → Billing (or Plans), then cancel the subscription or downgrade to the free tier.
2. Check: billing shows the subscription as cancelled, with no renewal scheduled and no usage accruing. A cancelled plan stays active, and paid, until the end of the current period, so it is still listed on the day you cancel. After that period-end date, recheck that no paid plan is listed and billing reads $0. A final invoice for usage already incurred may still arrive.

## 4. Remove the Railway DNS records

At the DNS registrar, for each domain recorded in step 0 item 2:

1. Check where it points: `dig +short CNAME <railway-frontend-domain>`, and the same for `<railway-backend-domain>`. A target matching what Railway showed in step 0 (typically ending `.up.railway.app`) is Railway's. A target ending `.googlehosted.com` is Cloud Run's: keep it, because that hostname is live. So is an A or AAAA record on the apex domain mapped in `docs/CLOUD-RUN-SETUP.md` A-6, which `dig +short CNAME` does not show: keep those too.
2. Delete the Railway CNAME and the TXT record Railway had you add for that domain. Why: a CNAME left pointing at a deleted Railway host can be claimed by someone else, which is subdomain takeover.
3. Check: `dig +short CNAME <domain>` prints nothing once the TTL passes, and the step 0 Cloud Run checks still return `401` and load the frontend.

## 5. Restart Railway

Re-subscribe, rebuild, then revert the paused wording.

1. Railway dashboard → account or workspace → Billing (or Plans): subscribe to a paid plan again, undoing step 3, before creating the project. `docs/RAILWAY-SETUP.md` has no billing step, because the original setup started on a paid account, and the free tier may not fit two services, Postgres and two custom domains.
2. Rebuild with `docs/RAILWAY-SETUP.md`:
   - §2 the project, including reinstalling the GitHub App (§2 step 3)
   - §3 Postgres 16
   - §4 the backend service and its domain (§4 step 4)
   - §5 the frontend service and its domain (§5 step 4); add the CNAME and TXT records back at the registrar
   - §6 the token
   - §7 the `RAILWAY_TOKEN` secret
   - §8 the first deploy
3. Photo storage: `docs/CLOUDFLARE-R2-SETUP.md` §7 for the backend's R2 variables, and §11 to check that the Railway domain is in the bucket's CORS AllowedOrigins (the teardown does not remove it), adding it if it is missing.
4. Data: the new Railway Postgres starts empty. Copy from Cloud SQL with `docs/DB-MIGRATION.md`, section "Cloud SQL → Railway / Local" (`scripts/db-export-cloudsql.sh`, then `scripts/db-import-railway.sh`).
5. Revert the paused wording in these files:
   - `.github/workflows/ci-railway.yml`: the PAUSED header comment above the workflow's name line.
   - `docs/RAILWAY-SETUP.md`: the Paused banner under the title.
   - `README.md`: restore the Railway badge, the Railway deploy section with its `docs/images/arch-railway.png` embed, and the two-platform wording in Architecture, Testing and Deploy.
   - `CLAUDE.md`: the `**Deploy:**` Stack bullet, the `test-frontend` gating sentence and the Railway line under "Deployment — Frontend Port".
   - `docs/DB-MIGRATION.md`, `docs/CLOUDFLARE-R2-SETUP.md`, `frontend/README.md` and `backend/README.md`: the Paused notes and the reworded intro lines.

   To find them: `git log --oneline --grep='(125' -- . ':(exclude).planning'` lists the commits that made these edits, including the later review fixes, and `git show <sha>` shows each change to undo. One of them also edits `PROJECT.md` in the planning directory: that edit records the milestone's no-script decision, not paused wording, so leave it. Do not revert this runbook.

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| `gh secret delete` says not found | Already deleted, or it is an environment secret | `gh secret list`, then `gh secret list --env production`; if it is there, run `gh secret delete RAILWAY_TOKEN --env production` |
| `gh` returns HTTP 403 or 404 on secrets | Not authenticated, or the account has no admin rights on the repository | `gh auth status`, `gh auth login`, or the browser path in step 2 |
| Billing still shows a paid plan after step 3 | Expected while it reads cancelled: a cancelled plan stays active until the end of the paid period. If it shows a renewal date instead, the subscription was not cancelled | Wait for the period-end date and recheck. If a renewal is scheduled, or a plan still shows after that date, redo step 3. A final invoice for past usage is expected |
| The Cloud Run site or its `api.` host stops resolving after step 4 | A Cloud Run record was deleted: a CNAME ending `.googlehosted.com`, or an A/AAAA record on the apex domain mapped in A-6 | Re-add it per `docs/CLOUD-RUN-SETUP.md` A-6 |
| A `Railway CI/CD` run fails at its deploy step | Expected: the token and the project are gone | Use `Cloud Run CI/CD`; to bring Railway back, follow step 5 |
| `dig` still shows the old CNAME | DNS caching | Wait for the TTL, or query the registrar's nameserver with `dig @<nameserver> +short CNAME <domain>` |
| A `GCP_*` secret is missing after step 2 | The wrong secret was deleted | Recreate it per `docs/CLOUD-RUN-SETUP.md` A-8 before the next Cloud Run deploy |
