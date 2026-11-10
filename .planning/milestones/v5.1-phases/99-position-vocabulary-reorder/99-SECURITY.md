---
phase: "99"
slug: "position-vocabulary-reorder"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-19"
---

# Phase 99 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> Reconstructed from phase artifacts (State B) — the register was authored at plan time across all
> four PLAN files' `<threat_model>` blocks, so this run verifies mitigations rather than scanning
> for new threats.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| none newly crossed (99-01, 99-02) | No new input, request path, parser, or deserialization surface. The enum and array are compile-time constants; `columnRank` receives codes already flowing through the existing stats read path. | None |
| browser → `/api/players` (99-03) | Pre-existing and unchanged. Writes already require the MANAGER role via `SecurityConfig`; this phase alters only the serialised order and static type of a field already returned on that path. | Player preferred-position codes (non-sensitive, already exposed) |
| verifier shell → local Postgres (99-04) | The one boundary that mattered in this phase. A mistargeted datasource URL or an exported variable reaches the real `futbold` dev database instead of the throwaway `futbold_demo`. | Local dev/demo roster data (includes real minors' PII in `futbold`) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-99-01 | Tampering | The four vocabulary lists | medium | mitigate | Cross-stack byte-identity diff + both drift guards in the same task. Verified: `GUARDS-BYTE-IDENTICAL ok` (diff of both `EXPECTED` lists empty at HEAD `9bbd486c`) | closed |
| T-99-02 | Tampering | `player_positions` / `player_match_position_minutes` persisted values | low | accept | No ordinal is persisted — `@Enumerated(EnumType.STRING)` and a plain string column. Documented as RISK-99-01 | closed |
| T-99-03 | Repudiation | D-96-07 decision record | low | mitigate | Append-only supersession + zero-deleted-lines assertion. Verified: `SUPERSESSION-RECORDED ok` and `ORIGINAL-TEXT-INTACT ok` against `96-CONTEXT.md` | closed |
| T-99-04 | Denial of Service | `columnRank` unknown-code path | low | mitigate | T-90-21's `-1 → 99` fallback retained. Verified: `PositionBreakdownTable.tsx:49` `columnRank()` present with fallback; unmapped-code test renders last | closed |
| T-99-05 | Repudiation | Test E | medium | mitigate | Observed fail-first RED against the pre-phase order. Verified: all three D-99-07 flip pairs fixtured (`CDM`/`LM`, `RM`/`LCM`, `ST`/`RW`) across 5 `headerCellsFor` assertions, minutes values chosen to defeat a minutes-derived regression | closed |
| T-99-06 | Tampering | `frontend/src/types/player.ts` | low | mitigate | Content assertion that `POSITIONS` still reads canonical after the transient fail-first revert. Verified: `VOCAB-CANONICAL ok` at HEAD; working tree clean | closed |
| T-99-07 | Information Disclosure | `PlayerResponse.positions` | low | accept | Same field, same values, same audience — only order and collection type changed. Documented as RISK-99-02 | closed |
| T-99-08 | Tampering | `toResponse()` sort placement | medium | mitigate | Order-sensitive IT whose canonical and alphabetical results differ. Verified: `PlayerService.java:134-136` `.sorted()` precedes `.map(Position::name)`; `PlayerControllerIT#createPlayer_returnsPositionsInCanonicalOrder` green | closed |
| T-99-09 | Denial of Service | Request DTOs | low | mitigate | Request DTOs left as sets so duplicates still dedupe. Verified: `PlayerDto.java:14` response is `List<String>`; lines 32 and 46 remain `Set<String>` | closed |
| T-99-10 | Tampering | `futbold_demo` / real `futbold` database | high | mitigate | Recorded prohibition on `scripts/seed-demo.sh` + read-only evidence guard before start + data gap closed through the app, not SQL. Verified post-hoc: `futbold_demo` still holds 4 `LCM`/`RCM` rows across 16 distinct codes — `seed-demo.sh` would have truncated to 14, so it provably never ran | closed |
| T-99-11 | Tampering | Shell environment | high | mitigate | One-shot `SPRING_DATASOURCE_URL` prefix required, never an export. Verified: the override is visible only in pid 71760's own process environment; the two databases remain distinct (`futbold` 12 players vs `futbold_demo` 13), so the real dev database was not written through the demo binding | closed |
| T-99-12 | Repudiation | The verification evidence | medium | mitigate | Observed sequences recorded verbatim; computed `display` checked rather than tag name. Verified: `99-04-SUMMARY.md` records per-surface DOM readbacks cross-checked against both alphabetical and pre-phase orders; the one item that fell short (D5) self-flagged to human sign-off instead of passing silently | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

No `T-99-SC` supply-chain row in any plan: this phase installs no npm, pip, or cargo package, so
the package-legitimacy gate never fired.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| RISK-99-01 | T-99-02 | Reordering cannot corrupt stored data: `Player.positions` is `@Enumerated(EnumType.STRING)` and `player_match_position_minutes` stores a plain string column, so no enum ordinal is persisted anywhere. Established by inspection in D-99-02 rather than assumed. | Plan 99-01 threat model (operator-approved at planning) | 2026-09-19 |
| RISK-99-02 | T-99-07 | `PlayerResponse.positions` returns the same field with the same values to the same audience; only serialised order and static collection type changed. No field added, no authorisation rule touched. | Plan 99-03 threat model (operator-approved at planning) | 2026-09-19 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-19 | 12 | 12 | 0 | Claude (/gsd-secure-phase, Step 3 short-circuit) |

Audit depth: ASVS L1 (`workflow.security_asvs_level: 1`), blocking threshold
`workflow.security_block_on: high`. Per secure-phase §3, `threats_open: 0` with
`register_authored_at_plan_time: true` at ASVS L1 short-circuits to the file write — grep-depth
verification is sufficient at this level, so `gsd-security-auditor` was deliberately not spawned.
Every `mitigate` threat above carries re-run evidence captured at HEAD `9bbd486c`, not a citation
of the executor's own narration.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer) — 9 mitigate, 3 accept (T-99-02, T-99-07 logged above; T-99-02's sibling dispositions all mitigate)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-19
