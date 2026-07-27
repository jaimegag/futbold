---
phase: 73
slug: readme-screenshot-refresh
status: approved
nyquist_compliant: true
wave_0_complete: true
created: 2026-07-26
---

# Phase 73 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

**Reconstructed retroactively (State B)** — no VALIDATION.md existed; rebuilt from the 3 PLAN/SUMMARY
pairs and 73-VERIFICATION.md after execution, then three gaps were closed by `gsd-nyquist-auditor`.
Triggered by the v4.0 milestone audit, which flagged Phase 73 as Nyquist-unaudited.

**Framing note:** on its face this is a screenshot/docs phase where most value looks manually
verified. That framing turned out to be misleading — Phase 73 also shipped
**`scripts/seed-demo.sh`, a destructive `TRUNCATE` script**, whose safety guard had no tests at all.
That is where the real automatable risk lived.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Plain bash + sourced assert-helper library (`scripts/__tests__/_helpers.sh`, from Phase 74) |
| **Config file** | none — `_helpers.sh` owns `PASS_COUNT`/`FAIL_COUNT` and `print_results` |
| **Quick run command** | `bash scripts/__tests__/seed-demo.test.sh` (DB-free, ~1s) |
| **Full suite command** | `bash scripts/__tests__/seed-demo.test.sh && bash scripts/__tests__/db-import-local.test.sh && bash scripts/__tests__/csv-cleanup.test.sh` |
| **Estimated runtime** | ~2s total (all three are DB-free) |
| **Prerequisites** | None — no Docker, no Postgres. Every guard branch under test rejects via string inspection before any connection is attempted |

Naming follows the D-11 convention established in Phase 74: DB-free tests are `<subject>.test.sh`;
Docker-requiring ones carry an `.integration.` infix. `seed-demo.test.sh` is deliberately DB-free.

---

## Sampling Rate

- **After every task commit:** `bash scripts/__tests__/seed-demo.test.sh`
- **After every plan wave:** all three DB-free bash suites
- **Before `/gsd:verify-work`:** full suite green
- **Max feedback latency:** ~2 seconds

---

## Per-Task Verification Map

| Clause | Plan | Requirement | Secure Behavior | Test Type | Evidence | Status |
|--------|------|-------------|-----------------|-----------|----------|--------|
| **G-01** | 73-01 | `seed-demo.sh` guard — query-string override | A `?host=` / `?dbname=` param cannot redirect the TRUNCATE (libpq honours these as real connection parameters, so the URL string lies about its target) | smoke (DB-free) | `seed-demo.test.sh` — `?host=evil.example.com` and `?dbname=futbold` cases both exit 1 | ✅ green *(gap closed 2026-07-26)* |
| **G-02** | 73-01 | `seed-demo.sh` guard — multi-host URL | psql cannot fail over to a remote host | smoke | comma-separated `localhost,evil.example.com` case exits 1 | ✅ green *(gap closed)* |
| **G-03** | 73-01 | `seed-demo.sh` guard — dbname allowlist | The destructive path is unreachable outside `futbold_demo` — **including against the real local `futbold` dev database** | smoke | URL naming `futbold` (not `futbold_demo`) exits 1 | ✅ green *(gap closed)* |
| **G-04** | 73-01 | `seed-demo.sh` guard — non-localhost host | No remote target accepted | smoke | non-localhost host case exits 1 | ✅ green *(gap closed)* |
| **G-05** | 73-01 | Guard applies to `DEMO_ADMIN_URL` too | The admin/maintenance connection is guarded at the host/query-string/multi-host layer | smoke | same rejection classes asserted against `DEMO_ADMIN_URL` | ✅ green *(gap closed)* |
| **DOC-11** | 73-01, 73-02, 73-03 | Fully synthetic data — no real PII in the repo | Real data cannot silently return to the seed file | smoke (positive assertion) | `seed-demo.sql` asserted to contain exactly the known synthetic roster (13 players) and 5 synthetic opponents, with roster-size assertion so an addition is caught | ✅ green *(gap closed)* |
| **DOC-10** | 73-02, 73-03 | All README screenshots refreshed to v4.0 | A screenshot cannot go missing or become a broken link unnoticed | smoke | all 4 v4.0 images asserted to exist and be referenced from README.md; broken-image-link guard asserts every `docs/images/*.png` referenced in README exists on disk | ✅ green *(automatable portion; visual portion manual — see below)* |
| **DOC-12** | 73-02, 73-03 | Anonymous trading card, newest design | Asset present and wired | smoke | `docs/images/player-card.png` exists and is referenced | ✅ green *(automatable portion)* |

**Suite total: 48 assertions, 0 failed.**

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covered everything — `_helpers.sh` (delivered by Phase 74) supplied the
assert primitives, and `db-import-local.test.sh` provided the shape for a DB-free guard test. The new
suite added only local helper functions, leaving `_helpers.sh` untouched.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Screenshots visually depict the v4.0 roster and match-view redesigns | DOC-10 | Irreducibly visual — no automated assertion can confirm an image shows the redesigned UI rather than a stale capture. (Verified once at milestone-audit time via commit chronology: images committed `4753e71` on 2026-07-25, after P71's `ecb8522` and P72's `6a2fdfd` — a point-in-time check, not a repeatable test) | Open README, compare each screenshot against the live app at `/players` and a match detail page |
| Trading card reads as anonymous and uses the newest card design | DOC-12 | Visual + subjective judgement | Open `docs/images/player-card.png`; confirm synthetic identity (Jasper Quinn #10), initials fallback, tiered badges, current maroon/platinum palette |
| No real PII in the rendered *pixels* of any screenshot | DOC-11 | The synthetic-roster assertion guards the seed *data*; it cannot inspect image contents. A capture taken against a non-demo database would leak without failing any test | Regenerate screenshots only via `scripts/seed-demo.sh` against `futbold_demo`; visually confirm no real names appear before committing |

---

## Validation Audit 2026-07-26

| Metric | Count |
|--------|-------|
| Clauses audited | 8 |
| Covered before audit | 0 |
| Gaps found | 3 |
| Resolved | 3 |
| Escalated | 0 |

**Gap 1 — `seed-demo.sh` safety guard (MISSING). The real finding.**

`seed-demo.sh` performs a destructive `TRUNCATE` and carries ~12 `exit 1` rejection branches, none of
which had any test. This is the same class of finding Phase 74 surfaced — a destructive script whose
guard is exercised only on its happy path — and arguably more reachable, since a developer runs this
script locally whenever screenshots are regenerated.

The guard defends against a genuinely subtle attack: libpq honours `?host=` and `?dbname=` as real
connection parameters, so a URL string is **not** authoritative about what it will connect to. A
guard that parsed the URL and then handed the same string to `psql` would be defeated by a query
suffix. `seed-demo.sh` rejects any URL containing `?` outright for exactly this reason — and now
that behavior is locked down by test.

Closed by `scripts/__tests__/seed-demo.test.sh`. Critically, the case pointing at the **real local
`futbold` dev database** is asserted to exit 1 — the scenario the guard exists to prevent.

**Gap 2 — DOC-11 synthetic-data regression guard.**

A denylist test (grep for the real players' names, assert zero matches) was **explicitly rejected as
a design**: it would require committing children's names into the repo and permanently into git
history, creating the exact leak DOC-11 exists to fix. Inverted into a **positive** assertion
instead — `seed-demo.sql` must contain exactly the known synthetic roster and opponents, with a
size assertion. Real data swapped back in fails the test without the test ever naming a real person.

Verified independently: every capitalized name appearing in the new test file was cross-checked
against `scripts/seed-demo.sql`; all are pre-existing committed synthetic data. Zero new names.

**Gap 3 — DOC-10/DOC-12 asset existence and wiring.** Closed by assertions that the four v4.0
screenshots exist and are referenced from README, plus a broken-image-link guard. The visual
question — does the image *depict* the redesign — is recorded as manual-only, not faked.

**Scope correction made during the audit.** The gap brief stated the dbname allowlist applies to
both `DEMO_DATABASE_URL` and `DEMO_ADMIN_URL`. Reading the implementation, that is not true:
`DEMO_ADMIN_URL` connects to the `postgres` maintenance database **by design** (its default is
`.../postgres`), so only the host / query-string / multi-host layer of `guard_url()` applies to it.
The auditor tested the behavior that exists rather than asserting a requirement the script
deliberately does not have. This is a correction to the brief, not an implementation defect.

**Safety verification (orchestrator, independent).** Confirmed the new suite contains no `psql`,
`pg_isready`, or `docker` invocation — it is DB-free by construction, and every rejection happens
via string inspection at or before line 65 of `seed-demo.sh`, strictly before any network call. No
test case can reach a live database, real or demo.

**Non-vacuity check (auditor, adversarial).** One assertion's expected value was mutated in place
(`0` instead of `1` for the `?host=` case); the suite correctly turned red (`47 passed, 1 failed`)
with the exact mismatch printed, then the file was restored. The suite is behaviorally sensitive,
not a trivial pass.

**Gate output (re-run independently by the orchestrator, not taken from the agent's report):**

```
bash scripts/__tests__/seed-demo.test.sh        → Results: 48 passed, 0 failed
bash scripts/__tests__/db-import-local.test.sh  → Results:  4 passed, 0 failed
bash scripts/__tests__/csv-cleanup.test.sh      → Results: 13 passed, 0 failed
```

`git status --porcelain` showed only the one new test file; no implementation file, README, or image
was modified.

---

## Validation Sign-Off

- [x] All clauses have an automated verify or a documented manual-only entry
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none outstanding)
- [x] No watch-mode flags (one-shot bash only)
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-07-26
