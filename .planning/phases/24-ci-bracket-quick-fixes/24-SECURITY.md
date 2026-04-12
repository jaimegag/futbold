---
phase: 24
slug: ci-bracket-quick-fixes
status: verified
threats_open: 0
asvs_level: 1
created: 2026-04-12
---

# Phase 24 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| CI runner → GitHub Actions marketplace | Workflow downloads and executes versioned action bundles from GitHub's CDN | Action code (Node.js scripts) — no secrets transmitted to actions beyond what CI already passes |
| Browser → TanStack Query cache | Client-side cache invalidation triggered on match mutation success | `tournamentId` (numeric, server-sourced or Zod-validated form input) — stays in-memory, never sent to a new endpoint |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-24-01 | Tampering | `.github/workflows/ci.yml` | accept | GitHub-owned actions (`checkout`, `setup-java`, `setup-node`) pinned to `@v5` major tag. SHA-pinning is stronger but not standard for this project scale. Acceptable trust level. | closed |
| T-24-02 | Information Disclosure | `useMatchMutations.ts` | accept | `tournamentId` passed as a mutation variable is used only for `invalidateQueries` (client-side cache bust). No server call is made with this value. Incorrect value causes at most stale or over-invalidated cache — no data exposure risk. | closed |

*Status: open · closed*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-24-01 | T-24-01 | GitHub-owned actions are maintained by GitHub. Major version tags (`@v5`) are stable release lines, not arbitrary commits. Full SHA-pinning adds operational friction without meaningful risk reduction at this project's scale and threat model. | orchestrator | 2026-04-12 |
| AR-24-02 | T-24-02 | `tournamentId` for cache invalidation is purely client-side. It originates from `editingMatch.tournamentId` (server-fetched) or `dto.tournamentId` (Zod `z.number()` validated). No security boundary is crossed. | orchestrator | 2026-04-12 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-04-12 | 2 | 2 | 0 | gsd-secure-phase (orchestrator inline) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter
