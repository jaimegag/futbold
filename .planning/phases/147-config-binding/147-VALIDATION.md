---
phase: "147"
slug: "config-binding"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-13"
---

# Phase 147 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | JUnit 5 + AssertJ + Spring Boot Test (`ApplicationContextRunner`, `@WebMvcTest`), Testcontainers for ITs |
| **Config file** | `backend/pom.xml` (Surefire `*Test`, Failsafe `*IT`); `backend/src/test/resources/application.properties` |
| **Quick run command** | `cd backend && ./mvnw -B test -Dtest='StorageConfigTest,SecurityPropertiesTest,ViewerAuthorizationTest'` |
| **Full suite command** | `cd backend && ./mvnw -B test`, then `cd backend && ./mvnw -B verify` (Docker; adds the 11 ITs) |
| **Estimated runtime** | ~60 seconds quick, ~3–5 minutes verify |

---

## Sampling Rate

- **After every task commit:** Run the quick run command
- **After every plan wave:** Run `cd backend && ./mvnw -B test`
- **Before `/gsd-verify-work`:** `cd backend && ./mvnw -B verify` must be green
- **Max feedback latency:** ~60 seconds (quick run)

---

## Per-Task Verification Map

Filled in from the plans once they exist. Requirement → proof, from 147-RESEARCH.md § Validation Architecture:

| Requirement | Behavior | Test Type | Automated Command | File Exists | Status |
|-------------|----------|-----------|-------------------|-------------|--------|
| CONF-04 | none / partial (exact root-cause message) / all five, through `app.r2.*` | unit (runner) | `./mvnw -B test -Dtest=StorageConfigTest` | ✅ (edit) | ⬜ pending |
| CONF-05 | unresolved `${...}` and empty origin list rejected; good values bind | unit (runner) | `./mvnw -B test -Dtest=SecurityPropertiesTest` | ❌ W0 | ⬜ pending |
| CONF-05 | roles, CORS and authorization unchanged, `@TestPropertySource` keys unchanged | `@WebMvcTest` | `./mvnw -B test -Dtest=ViewerAuthorizationTest` | ✅ | ⬜ pending |
| CONF-05 | IT context starts under the `it` profile | IT | `./mvnw -B verify` | ✅ | ⬜ pending |
| CONF-06 | `UploadProperties` feeds `LocalStorageService`; `WebConfig` constructor-injected | unit + slice | `StorageConfigTest`, `ViewerAuthorizationTest` | ✅ | ⬜ pending |
| CONF-06 | no `@Value` left in config classes | one-off grep | `grep -rn "@Value" backend/src/main/java/com/futbold/config backend/src/main/java/com/futbold/storage` (expect none) | n/a | ⬜ pending |
| CONF-07 | every yml key has a reader; `app.team` gone | one-time audit (D-07) + grep | `grep -rIn "app\.team\|APP_TEAM" --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=target --exclude-dir=.planning .` (expect none) | n/a | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `backend/src/test/java/com/futbold/config/SecurityPropertiesTest.java`: D-01 regression test (unresolved placeholder rejected), empty origin list rejected, good values bind. Red-checked by temporarily dropping the `${` clause.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Manager login works and a roster photo upload lands in R2 after the next Cloud Run deploy | CONF-04, CONF-05 (D-10) | No test reaches the real bucket or the Cloud Run login | After deploy: log in at the Cloud Run frontend URL as manager, upload a roster photo, confirm the object appears in the R2 bucket |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
