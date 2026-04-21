---
status: complete
phase: 27-r2-photo-storage
source: [27-01-SUMMARY.md, 27-02-SUMMARY.md, 27-03-SUMMARY.md]
started: 2026-04-16T00:00:00Z
updated: 2026-04-17T00:00:00Z
---

## Current Test

[testing complete]

## Tests

### 1. Cold Start Smoke Test
expected: Kill the running backend (if any). Start the backend fresh with no R2 env vars set (local dev). It should boot without errors and the Spring context should load cleanly — no IllegalStateException, no missing-bean errors.
result: pass

### 2. Local Dev Photo Upload Still Works
expected: In local dev, navigate to a player's edit form and upload a photo. After saving, the player card/avatar should display the uploaded photo. The URL in the browser network tab should be `/api/files/photos/{uuid}.jpg` (or similar) — NOT an R2 URL.
result: pass

### 3. Partial R2 Config Fails Fast
expected: Set only SOME of the 5 R2 env vars (e.g., export R2_ACCOUNT_ID=test only), then restart the backend. The server should fail at startup with a clear error message about "Partial R2 configuration" — it must NOT silently fall back to local storage.
result: pass

### 4. R2 Photo Storage in Prod (manual / prod-only)
expected: With all 5 R2 env vars set (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_PUBLIC_URL), upload a player photo. The stored URL in the DB / returned by the API should start with the R2_PUBLIC_URL value (e.g., https://pub-xxx.r2.dev/...). After a service restart, the photo should still load.
result: pass

## Summary

total: 4
passed: 4
issues: 0
pending: 0
skipped: 0

## Gaps

[none yet]
