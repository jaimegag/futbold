# Cloudflare R2 Setup Runbook

This runbook documents every manual step required to provision Cloudflare R2 object storage
for player photo uploads (Phase 27). Follow in order. All steps require the Cloudflare dashboard
and the settings of your deploy platform — Claude cannot automate them. On Cloud Run, the live target, the five R2 values are Secret Manager secrets (`docs/CLOUD-RUN-SETUP.md`, A-4). Railway is paused (`docs/RAILWAY-TEARDOWN.md`), so its steps below apply only after a restart.

Status reference:
- `backend/src/main/java/com/futbold/storage/R2StorageService.java` — R2 upload implementation
- `backend/src/main/java/com/futbold/storage/R2Properties.java` — binds the 5 values through the `app.r2.*` keys, which `backend/src/main/resources/application.yml` maps from the env vars below, and fails startup on a partial set
- `backend/src/main/java/com/futbold/storage/StorageConfig.java` — picks R2 when all 5 are set and local storage otherwise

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

> **Paused:** Railway is paused. On Cloud Run, set these five values as Secret Manager secrets (`docs/CLOUD-RUN-SETUP.md`, A-4); this step applies only after a Railway restart.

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
whether running locally, in Docker, on Cloud Run, or on Railway after a restart.

**Local dev:**
```bash
(cd backend && R2_ACCOUNT_ID=... R2_ACCESS_KEY_ID=... R2_SECRET_ACCESS_KEY=... R2_BUCKET_NAME=futbold-photos R2_PUBLIC_URL=https://pub-<hash>.r2.dev \
  ./mvnw spring-boot:run)
```
Or export them in your shell session, then start the backend normally.

**Cloud Run (prod):**
The five values are Secret Manager secrets (`docs/CLOUD-RUN-SETUP.md`, A-4), and the deploy reads each
one at `:latest`. After adding or changing a secret version, redeploy with
**Actions → Cloud Run CI/CD → Run workflow** so the new revision picks it up.

**Railway (paused; after a restart only):**
After adding the 5 variables in Railway (Settings → Variables), trigger a redeploy:
run **Actions → Railway CI/CD → Run workflow** (manual `workflow_dispatch`) or click **Redeploy** on the `backend` service.

In the startup logs you should see the Spring context load without errors. The absence of any
`IllegalStateException` confirms R2 was wired correctly.

## 9. Verify R2 is Active

1. Upload a player photo via the manager UI (Edit player → upload photo → Save)
2. Open browser DevTools → Network tab → find the player photo request
3. Confirm the image URL starts with `https://pub-<hash>.r2.dev/` (not `/api/files/photos/`)
4. Open the R2 bucket in the Cloudflare dashboard → **Objects** tab → confirm the uploaded file appears

## 10. Verify Persistence After Redeploy

On Cloud Run, the live target, redeploy with **Actions → Cloud Run CI/CD → Run workflow**; the Railway redeploy in step 2 applies only after a restart.

1. Upload a photo (step 9)
2. Railway dashboard → `backend` service → **Redeploy**
3. After redeploy completes, reload the manager UI
4. Confirm the photo still loads — proves it is stored in R2, not on the container's ephemeral filesystem

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| Backend fails at startup with `Partial R2 configuration` | Some but not all 5 R2 env vars are set | Set all 5 (Cloud Run: Secret Manager secrets per `docs/CLOUD-RUN-SETUP.md` A-4, then redeploy via Actions → Cloud Run CI/CD; Railway after a restart: step 7) |
| Backend fails at startup with `IllegalArgumentException` (`Illegal character in authority`) | `R2_ACCOUNT_ID` holds a character a host name cannot (a space, a quote, a brace). A blank value is a different case: it counts as unset, which gives the `Partial R2 configuration` row above | Check `R2_ACCOUNT_ID` for a stray space, quote or brace, often pasted in with the value (Cloud Run: `gcloud secrets versions access latest --secret=<NAME>` for each R2 secret, add a corrected version, then redeploy via Actions → Cloud Run CI/CD; Railway after a restart: its variables) |
| Photo upload returns 500 | Wrong `R2_ACCESS_KEY_ID` or `R2_SECRET_ACCESS_KEY` | Delete and recreate the API token (step 6), then update both values (Cloud Run: a new version of both secrets, then redeploy via Actions → Cloud Run CI/CD; Railway after a restart: both vars) |
| Uploaded photo returns 403 or 404 | Public access not enabled on bucket | Redo step 4 — confirm R2.dev subdomain access is allowed |
| Photo URL is still `/api/files/photos/...` in prod | None of the 5 R2 vars reached the backend, so it fell through to `LocalStorageService`; one to four set fails startup instead (first row) | Confirm all 5 vars are set; redeploy after setting them |
| `R2_PUBLIC_URL` has the wrong hash | Copied from the wrong place | Go to bucket Settings → Public access — copy the `pub-<hash>.r2.dev` URL shown there |
| Photos uploaded before R2 was enabled don't load | Pre-R2 photos were stored on the container filesystem (now gone) | Re-upload manually via the manager UI |

## 11. CORS Policy for Client-Side Card Export (Phase 61)

### Why this is needed

The player trading card export feature (SHARE-01) uses `html-to-image` to rasterize the
card's DOM — including the cross-origin `VITE_CARD_TEMPLATE_URL` background image and each
player's `photoUrl` — into a `<canvas>`, then reads that canvas back out as a PNG `Blob` via
`toBlob()`.

Per the HTML Canvas spec, painting a cross-origin image onto a canvas **without** proof of
CORS (an `Access-Control-Allow-Origin` header on the image's GET response) taints the canvas.
A tainted canvas throws on `toBlob()`/`toDataURL()`/`getImageData()`. Both the card background
and the player photo are served from this R2 bucket's public URL, which is a different origin
than the app itself (the Cloud Run domain, or Railway's after a restart) — so the bucket must return
`Access-Control-Allow-Origin` on those GET responses or every export attempt fails.

### The CORS policy JSON

Configure a bucket-level CORS policy scoped to the app's real deployed origins — **never a
wildcard** (`"*"`), per the Information Disclosure hardening note in the Phase 61 threat model.
Substitute your real values for the placeholders below:

```json
[
  {
    "AllowedOrigins": [
      "https://<railway-app-domain>",
      "https://<cloud-run-app-domain>",
      "http://localhost:5173"
    ],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": [],
    "MaxAgeSeconds": 3600
  }
]
```

Omit `https://<railway-app-domain>` unless Railway is restarted; Railway is paused (`docs/RAILWAY-TEARDOWN.md`).

- **`AllowedOrigins`** — the app's actual deployed origins (your Cloud Run custom domain, and your
  Railway custom domain only if Railway is restarted) plus `http://localhost:5173` for local dev. Do not use `"*"` — this
  bucket already serves public-read photo URLs directly (Phase 27), so CORS only gates
  *browser-JS canvas readback*, not the underlying object's public accessibility, but scoping
  is still correct practice.
- **`AllowedMethods`** — `GET` and `HEAD` only. This is a read-only image-fetch use case; the
  existing Phase 27 photo *upload* path (`PUT`) is unaffected by this policy and unrelated to
  card export.
- **`AllowedHeaders`** — leave **empty** (`[]`). A simple `<img src>` or CSS `background-image`
  GET sends no custom request headers, so no preflight is triggered and none are needed. Do
  **not** use `["*"]` — community reports indicate a bare wildcard is unreliable on R2 the way
  it is on AWS S3.
- **`MaxAgeSeconds`** — `3600` (1 hour). How long the browser may cache the preflight result;
  irrelevant for this simple-GET case but harmless to set.

### Dashboard path

1. Cloudflare dashboard → **R2 Object Storage** → your bucket (e.g. `futbold-photos`) →
   **Settings** tab
2. Scroll to **CORS Policy**
3. Click **Add CORS policy** (or **Edit** if one already exists)
4. Paste the JSON above (with your real origins substituted) and save

### Verification

Run a `curl -I` with an `Origin` header against a real, existing photo object in the bucket:

```bash
curl -I -H "Origin: https://<app-origin>" "https://pub-<hash>.r2.dev/<existing-photo-key>"
```

**PASS** looks like a response that includes an `access-control-allow-origin` header echoing
the origin you sent, e.g.:

```
access-control-allow-origin: https://<app-origin>
```

If that header is absent, the export feature's canvas capture will fail with a tainted-canvas
error for any cross-origin image (card background or player photo).

### r2.dev vs. custom domain — escalation note

Cloudflare's official CORS documentation describes CORS response headers being returned for
"custom domains connected to an R2 bucket," but does **not** explicitly confirm the same
behavior for the free **Public Development URL** (`pub-<hash>.r2.dev`, see §4 above) that this
project's `R2_PUBLIC_URL` currently uses.

If the verification curl above does **not** return `access-control-allow-origin` on the
`pub-<hash>.r2.dev` URL even after the CORS policy is saved:

1. Connect a **Custom Domain** to the bucket (§4's "Custom domain (optional)" note — bucket
   Settings → Custom Domains → Add Domain; requires the domain to be managed by Cloudflare DNS).
2. Re-point `R2_PUBLIC_URL` to the custom domain URL.
3. Redeploy the backend so the new `R2_PUBLIC_URL` takes effect.
4. Re-run the verification curl against the custom-domain URL instead of the `pub-<hash>.r2.dev`
   URL to confirm `access-control-allow-origin` is now present.
5. Re-confirm the existing photo pipeline (uploads and display) still works against the new
   `R2_PUBLIC_URL`, since this changes the URL every stored `photoUrl` value is built from.

### Cache-purge caveat

CORS policy changes do **not** retroactively apply to already-cached responses — a browser or
Cloudflare edge cache may keep serving a pre-change response with no CORS headers, making the
fix look like it didn't work. After changing the policy:

- Test with a cache-bypass request (add a cache-busting query param, use
  `-H "Cache-Control: no-cache"` on curl, or test in an incognito/private window)
- Prefer testing with a URL you haven't already requested in the current browser session
- If using Cloudflare's edge cache in front of the bucket, use **Cache Purge** for the affected
  object(s) before re-verifying
