# Phase 27: R2 Photo Storage - Context

**Gathered:** 2026-04-15
**Status:** Ready for planning

<domain>
## Phase Boundary

Player photos uploaded in prod are stored in Cloudflare R2 and served from R2's public URL, surviving container redeploys. Local dev (no R2 credentials configured) continues to use the local filesystem without any change to the upload UX. No new manager-facing UI steps — the existing photo upload form is unchanged.

</domain>

<decisions>
## Implementation Decisions

### Fallback Trigger
- **D-01:** R2 activation is credential-driven, not profile-driven. If all four required env vars are present (`R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`), use R2. If none are set, fall back to local filesystem.
- **D-02:** Partial config (some vars set but not all) must cause a fail-fast error at startup — not a silent fallback. Prevents misconfiguration in prod going unnoticed.
- **D-03:** Four required R2 env vars: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`. No additional `R2_PUBLIC_URL` var.

### URL Storage Format
- **D-04:** In prod (R2 active), `player.photoUrl` stores the full R2 public URL directly (e.g., `https://{accountId}.r2.cloudflarestorage.com/{bucket}/filename`). Frontend uses it as-is — no resolution step at serve time.
- **D-05:** The R2 public base URL is constructed from the `R2_ACCOUNT_ID` and `R2_BUCKET_NAME` env vars. No extra env var for the base URL.
  - **Note for implementer:** Verify the correct R2 public serving URL format. The S3-compatible endpoint (`https://{accountId}.r2.cloudflarestorage.com`) is for uploads; the public serving URL may differ (e.g., the r2.dev subdomain assigned when enabling public access). Researcher/planner must confirm the right URL format to store and whether R2 public bucket access needs to be enabled separately.
- **D-06:** Local filesystem uploads continue to store `/api/files/photos/filename` (relative path) — no change to existing local behavior.

### Storage Abstraction
- **D-07:** Implement a `StorageService` interface with two implementations: `LocalStorageService` and `R2StorageService`. Spring wires the correct implementation at startup based on whether R2 env vars are all present.
- **D-08:** The `StorageService` package lives at `com.futbold.storage/` — a new feature slice, consistent with the project's feature-slice pattern (`player/`, `tournament/`, etc.).
- **D-09:** `PlayerService` is updated to depend on `StorageService` (injected) — no R2 or filesystem awareness remains in `PlayerService` itself.

### Old Photo Cleanup
- **D-10:** No cleanup of old photos on re-upload — same behavior as the current local implementation. Old R2 objects are left in the bucket. Consistent, simple, and R2 storage cost is negligible.

### Claude's Discretion
- AWS SDK v2 is the standard approach for R2 (R2 is S3-compatible) — use it with a custom endpoint URL. Researcher to confirm the correct endpoint and SDK configuration.
- Bean wiring strategy for `StorageService` (e.g., `@ConditionalOnProperty` vs. constructor check) — planner to decide based on Spring best practices.
- Whether `WebConfig` resource handler for `/api/files/photos/**` should be removed or kept (it's only needed for local mode) — planner to decide.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements
- `.planning/REQUIREMENTS.md` — PHOTO-01, PHOTO-02 acceptance criteria

### Existing Implementation
- `backend/src/main/java/com/futbold/player/PlayerService.java` — `uploadPhoto()` method (lines ~80–105): current local filesystem upload logic to be replaced/delegated
- `backend/src/main/java/com/futbold/config/WebConfig.java` — `addResourceHandlers()`: currently serves local photos; behavior may change for R2 paths
- `backend/src/main/resources/application.yml` — `app.upload.dir` property and multipart config
- `backend/src/main/resources/application-prod.yml` — prod profile env var pattern (how to add new vars)

No external specs — requirements fully captured in decisions above.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `PlayerService.uploadPhoto()`: existing validation logic (content type check, 5MB limit, UUID filename generation) should be preserved and moved into the storage service or kept in `PlayerService` pre-call
- `app.upload.dir` property: already externalized — `LocalStorageService` should continue reading it

### Established Patterns
- Feature slices: new `com.futbold.storage/` package follows the existing pattern
- `@Value` injection for config properties — used throughout; `R2StorageService` will use the same pattern for R2 env vars
- `ResponseStatusException` for error handling — `StorageService` implementations should throw these on failure
- `application-prod.yml` reads all secrets from env vars (no committed secrets) — R2 vars follow the same pattern

### Integration Points
- `PlayerService.uploadPhoto()` — the single call site where `StorageService` is injected and invoked
- `WebConfig.addResourceHandlers()` — currently maps `/api/files/photos/**` to local filesystem; this handler is only needed when local storage is active
- `Player.photoUrl` DB column (VARCHAR 500) — stores the full URL returned by `StorageService`; no schema migration needed

</code_context>

<specifics>
## Specific Ideas

No specific references beyond decisions above.

</specifics>

<deferred>
## Deferred Ideas

- Migrate existing locally-stored player photos to R2 — explicitly out of scope for v2.2; existing photos can be re-uploaded manually (noted in REQUIREMENTS.md)
- MinIO or local blobstore emulation for dev — out of scope; local filesystem fallback is sufficient
- Custom domain in front of R2 — possible future enhancement; not needed for v2.2

</deferred>

---

*Phase: 27-r2-photo-storage*
*Context gathered: 2026-04-15*
