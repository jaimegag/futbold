# Requirements: v2.2 UX & Prod Fixes

**Milestone:** v2.2
**Status:** Active
**Created:** 2026-04-15

---

## Photo Storage

- [ ] **PHOTO-01**: Photos uploaded in prod are stored in Cloudflare R2 and served from the R2 public URL (persistent across container redeploys)
- [ ] **PHOTO-02**: Photo upload falls back to local filesystem when no R2 credentials are configured (local dev workflow unchanged)

## Prod Bugs

- [ ] **BUG-02**: Manager sees Edit and Get Link buttons in `/players/{id}` when authenticated via session cookie in prod (Railway/Docker)

## UX Improvements

- [ ] **UX-04**: Position breakdown in `/players/{id}` shows horizontal progress bars colored by usage percentage, replacing the current table layout
- [ ] **CARD-08**: Player card uses dynamic CSS gradients and color design elements for a visually rich, colorful presentation

---

## Future Requirements

- Migrate existing locally-stored player photos to R2 (not in v2.2 scope — existing photos can be re-uploaded)

## Out of Scope

- MinIO or local blobstore emulation for dev — local filesystem fallback is sufficient
- Alternative blobstore providers (AWS S3, Railway Volume) — R2 chosen for v2.2
- Player avatar redesign beyond the card/breakdown views

---

## Traceability

| REQ-ID   | Phase | Plan |
|----------|-------|------|
| PHOTO-01 | 27    | —    |
| PHOTO-02 | 27    | —    |
| BUG-02   | 28    | —    |
| UX-04    | 29    | —    |
| CARD-08  | 29    | —    |
