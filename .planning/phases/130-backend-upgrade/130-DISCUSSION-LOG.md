# Phase 130: Backend Upgrade - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-25
**Phase:** 130-backend-upgrade
**Areas discussed:** Spring 7-only CRITICALs, Explicit-version bumps, Base image pinning, Deploy timing

---

## Spring 7-only CRITICALs

The user interrupted to check which Spring Framework version is in use (6.2.3, from the Boot 3.4.3
parent). They verified independently that Spring 6.2.20 fixes both CVEs but is Enterprise-only, with
no OSS release, and then asked for the question again.

| Option | Description | Selected |
|--------|-------------|----------|
| Not-affected | R2 reachability note (no XsltView, no SSE/view fragments, JSON-only); names 6.2.20 as Enterprise-only and Boot 4 as the OSS path | ✓ |
| New disposition | Fourth "fix only in an excluded major or commercial line" disposition, deferred to Boot 4 | |
| Explicit 7.x override | Force spring-webmvc 7.0.9 under Boot 3.5; almost certainly breaks | |

| Option | Description | Selected |
|--------|-------------|----------|
| Same rule, case by case | R2 if reachability is clear, else R3 (fix) and a checkpoint instead of a guess | ✓ |
| Always stop and ask | Every excluded-major-only finding comes back to the user | |

| Option | Description | Selected |
|--------|-------------|----------|
| New 130 rescan record | `130-RESCAN.md` + JSON in Phase 130 dir; 129 frozen; SC2 wording prose-fixed | ✓ |
| Amend 129-SCAN-BASELINE.md | Change dispositions in place in Phase 129's record | |

---

## Explicit-version bumps

| Option | Description | Selected |
|--------|-------------|----------|
| Latest within major | AWS SDK 2.x, connector 1.x, Testcontainers 1.x latest | ✓ |
| Only what the rescan demands | Bump only on a fixable HIGH/CRITICAL | |
| Include Testcontainers 2.x | Also take the Testcontainers major | |

| Option | Description | Selected |
|--------|-------------|----------|
| You decide on evidence | Drop the explicit testcontainers-bom if Boot's pin ≥ latest 1.x, else keep it bumped | ✓ |
| Keep explicit import | Always keep, bumped | |
| Drop it, use Boot's | Remove outright | |

| Option | Description | Selected |
|--------|-------------|----------|
| Just bump, no exclusion | SDK bump moves netty to fixed versions | |
| Exclude netty-nio-client | Netty leaves the image; R2 path must be proven live | ✓ |

| Option | Description | Selected |
|--------|-------------|----------|
| Live photo upload on Cloud Run | Re-upload one existing player photo after the deploy | ✓ |
| Startup + unit only | Trust bean creation + mocked unit test | |

---

## Base image pinning

| Option | Description | Selected |
|--------|-------------|----------|
| Keep floating tags | Confirm current via a `--pull` rebuild; record the digest; brotli-libs gone | ✓ |
| Pin runtime by digest | Reproducible, but goes stale with no bumper | |
| Pin a versioned tag | Middle ground, still manual | |

---

## Deploy timing

| Option | Description | Selected |
|--------|-------------|----------|
| End of Phase 130 | Push + dispatch as the final plan; backend revertible on its own | ✓ |
| Once with Phase 131 | One deploy for both stacks | |

---

## Claude's Discretion

- Testcontainers BOM import kept or dropped, decided on BOM evidence (D-05).
- The exact 3.5.x patch, the plan split, the trivy invocation details, and trivial config-deprecation renames.

## Deferred Ideas

- Testcontainers 2.x migration (with Boot 4.0).
- Base-image pinning plus an automated bumper.
