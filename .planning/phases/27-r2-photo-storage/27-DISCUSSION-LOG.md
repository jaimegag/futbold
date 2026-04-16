# Phase 27: R2 Photo Storage - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-15
**Phase:** 27-r2-photo-storage
**Areas discussed:** Fallback trigger, URL storage format, Storage abstraction, Old photo cleanup

---

## Fallback trigger

| Option | Description | Selected |
|--------|-------------|----------|
| Env vars present | If all 4 R2 env vars are set, use R2; otherwise local filesystem | ✓ |
| Spring profile (prod) | If active profile is 'prod', use R2 | |

**User's choice:** Env vars present
**Notes:** Activation is credential-driven, not profile-driven.

| Option | Description | Selected |
|--------|-------------|----------|
| 4 vars: account, key, secret, bucket | R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME | ✓ |
| 5 vars: add public URL base | Add R2_PUBLIC_URL as a required var | |

**User's choice:** 4 vars

| Option | Description | Selected |
|--------|-------------|----------|
| Fail fast at startup | Partial config throws an error on startup | ✓ |
| Silently fall back to local | Treat partial config the same as no config | |

**User's choice:** Fail fast at startup

---

## URL storage format

| Option | Description | Selected |
|--------|-------------|----------|
| Full R2 public URL | Store complete URL directly in DB | ✓ |
| Filename only, resolve at serve time | Backend constructs URL when returning PlayerDto | |

**User's choice:** Full R2 public URL

| Option | Description | Selected |
|--------|-------------|----------|
| Constructed from account ID | Build from R2_ACCOUNT_ID + R2_BUCKET_NAME | ✓ |
| Add R2_PUBLIC_URL env var | Explicit base URL env var (custom domain support) | |

**User's choice:** Constructed from account ID
**Notes:** Implementer must verify the correct R2 public serving URL format (S3-compatible endpoint vs. r2.dev public subdomain).

---

## Storage abstraction

| Option | Description | Selected |
|--------|-------------|----------|
| StorageService interface | Interface + LocalStorageService + R2StorageService implementations | ✓ |
| Conditional in PlayerService | Branch logic stays inside PlayerService | |

**User's choice:** StorageService interface

| Option | Description | Selected |
|--------|-------------|----------|
| com.futbold.storage/ | New feature slice (consistent with project pattern) | ✓ |
| com.futbold.config/ | Alongside WebConfig as infrastructure config | |

**User's choice:** com.futbold.storage/

---

## Old photo cleanup

| Option | Description | Selected |
|--------|-------------|----------|
| No cleanup, same as local | Don't delete old R2 objects on replace | ✓ |
| Delete old from R2 on replace | Delete old object before storing new one | |

**User's choice:** No cleanup, same as local

---

## Claude's Discretion

- AWS SDK v2 for R2 (S3-compatible) — endpoint config left to researcher/planner
- Spring bean wiring strategy for StorageService — planner decides
- WebConfig resource handler fate when R2 is active — planner decides

## Deferred Ideas

- Migrate existing locally-stored photos to R2 — out of scope (v2.2 REQUIREMENTS.md explicitly excludes)
- MinIO/local blobstore emulation — out of scope
- Custom domain in front of R2 — future enhancement
