# Cloudflare R2 Setup Runbook

This runbook documents every manual step required to provision Cloudflare R2 object storage
for player photo uploads (Phase 27). Follow in order. All steps require the Cloudflare dashboard
and Railway dashboard — Claude cannot automate them.

Status reference:
- `backend/src/main/java/com/futbold/storage/R2StorageService.java` — R2 upload implementation
- `backend/src/main/java/com/futbold/storage/StorageConfig.java` — reads the 5 env vars below

The backend activates R2 automatically when all 5 env vars are set. Local dev (no vars) continues
to use the local filesystem with no code changes required.

---

## 1. Create a Cloudflare Account (if you don't have one)

1. Go to https://dash.cloudflare.com/sign-up
2. Sign up with your email
3. You do NOT need to add a domain or configure DNS — R2 works without a Cloudflare-managed domain

## 2. Enable R2

1. Log in to https://dash.cloudflare.com
2. In the left sidebar, click **R2 Object Storage**
3. If prompted, click **Purchase R2** (or **Enable R2**) — R2 has a generous free tier:
   - 10 GB storage/month free
   - 1 million Class A operations/month free
   - 10 million Class B operations/month free
4. Enter a payment method if prompted (required to activate, but you won't be charged under free tier limits)

## 3. Create a Bucket

1. R2 dashboard → click **Create bucket**
2. **Bucket name:** `futbold-photos` (or any name — note it for step 7)
3. **Location:** leave as automatic (Cloudflare selects the nearest region)
4. Click **Create bucket**

## 4. Enable Public Access on the Bucket

Player photos must be publicly readable (no signed URLs) so the frontend can load them directly.

1. Inside the `futbold-photos` bucket → click the **Settings** tab
2. Scroll to **Public Development URL**
3. Click **Enable**
4. Confirm the dialog — Cloudflare assigns a public URL like `https://pub-<hash>.r2.dev`
5. **Copy that full URL** — this is your `R2_PUBLIC_URL` value (step 7). It is an opaque hash; you cannot reconstruct it from the account ID or bucket name.

> **Custom domain (optional):** If you want photos served from your own domain
> (e.g. `https://media.futbold.example.com`), go to bucket Settings → Custom Domains → Add Domain.
> Requires the domain to be managed by Cloudflare DNS. The custom domain URL replaces the
> `pub-<hash>.r2.dev` URL as your `R2_PUBLIC_URL` value.

## 5. Get Your Account ID

1. Any page in the Cloudflare dashboard → look at the URL: `https://dash.cloudflare.com/<account-id>/...`
2. Alternatively: right sidebar of the R2 overview page shows **Account ID**
3. Copy it — this is your `R2_ACCOUNT_ID` value (step 7)

## 6. Create an R2 API Token

1. R2 dashboard → click **Manage** next to **API Tokens** (right side, under Account Details)
2. Click **Create Account API Token**
3. **Token name:** `futbold-backend`
4. **Permissions:** select **Object Read & Write**
5. **Bucket:** choose **Specific bucket** → select `futbold-photos`
6. Leave TTL as **Forever** (or set a rotation schedule if preferred)
7. Click **Create Account API Token**
8. Cloudflare shows the token exactly once — copy both values immediately:
   - **Access Key ID** → this is your `R2_ACCESS_KEY_ID`
   - **Secret Access Key** → this is your `R2_SECRET_ACCESS_KEY`

> If you lose the Secret Access Key, you must delete this token and create a new one.

## 7. Set Environment Variables in Railway

Add all 5 variables to the `backend` Railway service (Settings → Variables):

| Variable | Value |
|----------|-------|
| `R2_ACCOUNT_ID` | Cloudflare account ID from step 5 |
| `R2_ACCESS_KEY_ID` | API token Access Key ID from step 6 |
| `R2_SECRET_ACCESS_KEY` | API token Secret Access Key from step 6 |
| `R2_BUCKET_NAME` | `futbold-photos` (or whatever you named it in step 3) |
| `R2_PUBLIC_URL` | `https://pub-<hash>.r2.dev` from step 4 (no trailing slash) |

All 5 must be set together. Setting only some will cause the backend to fail at startup
with `IllegalStateException: Partial R2 configuration` — this is intentional (fail-fast safety).

## 8. Start the Backend with the 5 Env Vars

The backend activates R2 whenever all 5 env vars are present at startup — this works the same
whether running locally, in Docker, or on Railway.

**Local dev:**
```bash
R2_ACCOUNT_ID=... R2_ACCESS_KEY_ID=... R2_SECRET_ACCESS_KEY=... R2_BUCKET_NAME=futbold-photos R2_PUBLIC_URL=https://pub-<hash>.r2.dev \
  mvn spring-boot:run -pl backend
```
Or export them in your shell session, then start the backend normally.

**Railway (prod):**
After adding the 5 variables in Railway (Settings → Variables), trigger a redeploy:
push a commit to `main` (GHA CI/CD deploys automatically) or click **Redeploy** on the `backend` service.

In the startup logs you should see the Spring context load without errors. The absence of any
`IllegalStateException` confirms R2 was wired correctly.

## 9. Verify R2 is Active

1. Upload a player photo via the manager UI (Edit player → upload photo → Save)
2. Open browser DevTools → Network tab → find the player photo request
3. Confirm the image URL starts with `https://pub-<hash>.r2.dev/` (not `/api/files/photos/`)
4. Open the R2 bucket in the Cloudflare dashboard → **Objects** tab → confirm the uploaded file appears

## 10. Verify Persistence After Redeploy

1. Upload a photo (step 9)
2. Railway dashboard → `backend` service → **Redeploy**
3. After redeploy completes, reload the manager UI
4. Confirm the photo still loads — proves it is stored in R2, not on the container's ephemeral filesystem

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| Backend fails at startup with `Partial R2 configuration` | Some but not all 5 R2 env vars are set | Set all 5 vars in Railway (step 7) |
| Backend fails at startup with `IllegalArgumentException` or missing bean | One var value is blank or whitespace | Check Railway variable values — none should be empty |
| Photo upload returns 500 | Wrong `R2_ACCESS_KEY_ID` or `R2_SECRET_ACCESS_KEY` | Delete and recreate the API token (step 6), update both vars in Railway |
| Uploaded photo returns 403 or 404 | Public access not enabled on bucket | Redo step 4 — confirm R2.dev subdomain access is allowed |
| Photo URL is still `/api/files/photos/...` in prod | `R2_PUBLIC_URL` not set or missing — backend fell through to `LocalStorageService` | Confirm all 5 vars are set; redeploy after setting them |
| `R2_PUBLIC_URL` has the wrong hash | Copied from the wrong place | Go to bucket Settings → Public access — copy the `pub-<hash>.r2.dev` URL shown there |
| Photos uploaded before R2 was enabled don't load | Pre-R2 photos were stored on the container filesystem (now gone) | Re-upload manually via the manager UI |
