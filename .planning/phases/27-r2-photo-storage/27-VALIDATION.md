---
phase: 27
slug: r2-photo-storage
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-04-15
---

# Phase 27 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | JUnit 5 + Mockito (Spring Boot Test) |
| **Config file** | `backend/src/test/java/com/futbold/storage/` |
| **Quick run command** | `cd backend && mvn test -pl . -Dtest="*StorageService*,*PlayerService*" -q` |
| **Full suite command** | `cd backend && mvn test -q` |
| **Estimated runtime** | ~30 seconds (unit tests, no containers) |

---

## Sampling Rate

- **After every task commit:** Run `cd backend && mvn test -pl . -Dtest="*StorageService*,*PlayerService*" -q`
- **After every plan wave:** Run `cd backend && mvn test -q`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 27-01-01 | 01 | 1 | PHOTO-01 | — | StorageService interface enforces contract | unit | `mvn test -Dtest="StorageServiceTest"` | ❌ W0 | ⬜ pending |
| 27-01-02 | 01 | 1 | PHOTO-01 | — | LocalStorageService saves file to disk | unit | `mvn test -Dtest="LocalStorageServiceTest"` | ❌ W0 | ⬜ pending |
| 27-01-03 | 01 | 1 | PHOTO-01 | — | R2StorageService calls S3Client.putObject | unit | `mvn test -Dtest="R2StorageServiceTest"` | ❌ W0 | ⬜ pending |
| 27-01-04 | 01 | 1 | PHOTO-02 | T-27-01 | Partial R2 config causes fail-fast at startup | unit | `mvn test -Dtest="StorageConfigTest"` | ❌ W0 | ⬜ pending |
| 27-02-01 | 02 | 1 | PHOTO-01 | — | PlayerService delegates upload to StorageService | unit | `mvn test -Dtest="PlayerServiceTest"` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `backend/src/test/java/com/futbold/storage/StorageServiceTest.java` — stubs for PHOTO-01 interface contract
- [ ] `backend/src/test/java/com/futbold/storage/LocalStorageServiceTest.java` — stubs for local filesystem behavior
- [ ] `backend/src/test/java/com/futbold/storage/R2StorageServiceTest.java` — stubs for R2 upload with mocked S3Client
- [ ] `backend/src/test/java/com/futbold/storage/StorageConfigTest.java` — stubs for PHOTO-02 fail-fast partial config

*Existing JUnit 5 + Spring Boot Test infrastructure covers all other phase requirements.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Photo persists after Railway redeploy | PHOTO-01 | Requires live Railway + R2 env | Upload photo in prod, redeploy service, verify photo still loads |
| r2.dev public URL served to frontend | PHOTO-01 | Requires live R2 bucket | Upload photo, inspect `player.photoUrl` in DB, confirm it starts with R2_PUBLIC_URL value |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
