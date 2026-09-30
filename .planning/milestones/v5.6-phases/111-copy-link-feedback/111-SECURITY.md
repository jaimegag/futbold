---
phase: "111"
slug: "copy-link-feedback"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-30"
---

# Phase 111 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Calibrated per CLAUDE.md rule 4. The phase takes no untrusted external input: it writes an
app-built share URL to the clipboard and adds CSS classes to an existing dialog. No endpoint, route,
stored data or dependency is added. The register is the two plans' `<threat_model>` blocks, merged
(111-02 continues 111-01's numbering). Neither SUMMARY raised a threat flag. The register was written
at plan time, ASVS is level 1, and no threat is at or above `security_block_on: high`, so the
workflow's L1 short-circuit applies: evidence below is grep/test level, gathered by the orchestrator.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| app → browser clipboard | The app writes its own share URL to the OS clipboard; nothing is read back | Share URL carrying a bearer token to a minor's stats page (sensitive) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-111-01 | Information disclosure | handleCopy catch branch and copy-error paragraph | low | mitigate | Fixed error string; `console.error('Copy failed:', err)` logs only the prefix and the error object, never `shareUrl` (`GetLinkDialog.tsx:158`). C3 asserts neither the alert nor any console.error argument contains the token (`GetLinkDialog.test.tsx:391,395`). Still holds after `9264ed54` moved the log above the supersession guard (IN-04); C15 pins that order | closed |
| T-111-02 | Information disclosure | 111-01 end-of-phase browser checks | medium | mitigate | No image file added anywhere in the repo since the phase began (`git diff --diff-filter=A d8cabfee~1 HEAD`: zero png/jpg/gif/webp). UAT test 5 records no capture committed and scratch captures deleted | closed |
| T-111-03 | Denial of service | 111-01 end-of-phase browser checks | medium | mitigate | UAT test 5 (`111-UAT.md:35`, result pass): Regenerate was never clicked on a real player. Regenerate reset proven in jsdom by C6 | closed |
| T-111-04 | Information disclosure | 111-02 real-browser measurement | medium | mitigate | 111-02-SUMMARY M lines hold numbers and labels only, no URL or token. No image committed (same check as T-111-02). The post-review re-measurement for `9264ed54` used a scratch replica with a fabricated name and no real token, deleted afterwards | closed |
| T-111-05 | Denial of service | 111-02 Task 1 step 4 (confirm-regenerate / Generate views) | medium | mitigate | Step 4 produced one measurement line only; no Generate/Regenerate was submitted (UAT test 5: Regenerate never clicked on a real player). The DevTools request block itself is not separately recorded — the outcome control (no POST) is what is evidenced | closed |
| T-111-SC | Tampering | npm installs | low | accept | Zero new dependencies: `git diff d8cabfee~1 HEAD -- frontend/package.json frontend/package-lock.json` is empty. Check icon comes from the already-installed lucide-react | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-111-01 | T-111-SC | No install task and no dependency change; nothing to verify beyond the empty lockfile diff | jaime (plan-time disposition, 111-01/111-02 PLAN) | 2026-09-30 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-30 | 6 | 6 | 0 | orchestrator (L1 short-circuit, /gsd-secure-phase 111) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-30
