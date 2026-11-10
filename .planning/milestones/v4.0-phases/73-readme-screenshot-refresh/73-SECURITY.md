---
phase: 73
slug: readme-screenshot-refresh
status: verified
threats_open: 0
asvs_level: 1
created: 2026-07-25
---

# Phase 73 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|----------------|
| real local `futbold` DB → committed repo | Real player names (minors) could be copied into a committed fixture | Player PII (names) |
| seed script → any Postgres instance | A destructive `TRUNCATE` could be pointed at the real dev or a production DB | Destructive DDL/DML target |
| dev-only fixture → CI/prod pipelines | A demo fixture could be mistaken for a migration and executed on real infrastructure | Schema/data mutation |
| rendered browser viewport → committed PNG | Anything on screen (names, tokens, URL bar, credentials) becomes a permanent repo artifact | Screenshot pixels |
| backend datasource selection → captured pixels | Pointing at the real `futbold` database would render real minors' names into images | Player PII (names) |
| developer's `.env.local` → capture-time branding | The real club name/crest must not reach images or be disturbed on disk | Branding config |
| uncommitted capture → permanent git object | Once committed, an image cannot be un-leaked without rewriting history | Screenshot pixels |
| prior git history → public repo | The old `roster.png`/`match-view.png` blobs still contain real minors' data | Historical PII (accepted) |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-73-01-01 | Information Disclosure | `scripts/seed-demo.sql` | mitigate | All 13 player names fabricated (Owen Marsh … Dorian Wells); `photo_url` NULL on every row | closed |
| T-73-01-02 | Tampering / DoS | `scripts/seed-demo.sh` | mitigate | Host+dbname allowlist guard, hardened post-review to reject multi-host failover lists, `?host=` query strings, and add an authoritative post-connection `current_database()`/`inet_server_addr()` check | closed |
| T-73-01-03 | Elevation of Privilege | `player_access_tokens` | mitigate | Zero `INSERT` into `player_access_tokens`; table only appears in the `TRUNCATE` list | closed |
| T-73-01-04 | Tampering | Flyway migration chain | mitigate | Fixture lives in `scripts/`, absent from `backend/src/main/resources/db/migration/`; runner's §4 schema precondition refuses to create schema itself | closed |
| T-73-01-SC | Tampering | package-manager installs | accept | No installs this plan; `pom.xml`/`package.json` history shows no phase-73 commits | closed |
| T-73-02-01 | Information Disclosure | `player_access_tokens` / `/players/:id?token=` / Get Link dialog | mitigate | Capture procedure never opens a token URL or Get Link dialog (73-02-SUMMARY §Verification); demo DB has 0 `player_access_tokens` rows | closed |
| T-73-02-02 | Information Disclosure | backend datasource | mitigate | Backend started with `SPRING_DATASOURCE_URL` → `futbold_demo`; session-auth `curl` confirmed 13 synthetic players + match 2 penalty fields before capture (73-02-SUMMARY Deviation 1) | closed |
| T-73-02-03 | Information Disclosure | `VITE_TEAM_NAME`/`VITE_TEAM_LOGO_URL`/`VITE_CARD_TEMPLATE_URL` | mitigate | Fabricated identity via shell env override; `frontend/.env.local` md5 `16f326f1a3698158bb7e85b78268cbb2` unchanged before/after (73-02-SUMMARY, 73-03-SUMMARY) | closed |
| T-73-02-04 | Information Disclosure | browser chrome in capture frame | mitigate | Window-targeted `screencapture -l <CGWindowID>` captures only the page buffer — no URL bar, tab strip, or extension popover (73-02-SUMMARY Deviation 2, 4) | closed |
| T-73-02-05 | Repudiation | reproducibility of the shots | mitigate | Route, CSS viewport, device scale factor, scroll offset, and exact capture recipe recorded per image in 73-02-SUMMARY | closed |
| T-73-02-SC | Tampering | package-manager installs | accept | No installs; only existing dev server + Maven backend run | closed |
| T-73-03-01 | Information Disclosure | unreviewed image reaching a commit | mitigate | Blocking `checkpoint:human-verify` gate preceded `git add`; 73-03-SUMMARY confirms 0 staged files at gate time, user replied "approve all 4" | closed |
| T-73-03-02 | Information Disclosure | real player names surviving in tracked text | mitigate | `git grep -F -f` sweep against real DB names re-run live: **0 matches** in current working tree. Scope grew mid-phase — sweep found real PII in `.planning/research/PITFALLS.md` and 6 other planning docs; redacted in commits `ca37c96`, `07c2fe6` | closed |
| T-73-03-03 | Information Disclosure | prior-history PII blobs | accept | Deliberately deferred per D-13 (see Accepted Risks Log below); confirmed no history-rewrite ran (`git reflog \| grep -Eic "filter-repo\|filter-branch"` → 0) | closed (accepted) |
| T-73-03-04 | Tampering | `scripts/seed-demo.*` adopted by a pipeline | mitigate | `grep -rl "seed-demo" .github/ docker-compose.yml backend/src/` returns nothing (re-verified live) | closed |
| T-73-03-05 | Tampering | scope creep into unrelated binaries/markup | mitigate | `git show --stat d432dd8` lists exactly 4 files, all `docs/images/*.png`; no `arch-*.png`; `git log` shows no README.md change since 68-01 | closed |
| T-73-03-SC | Tampering | package-manager installs | accept | No installs; plan only greps, commits, and stops processes | closed |

*Status: open · closed*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

### Notes on T-73-01-02 (register text superseded by shipped code)

The PLAN.md `threat_model` text describes the **original** guard (host + database-name string
match only). Code review (`73-REVIEW.md`, finding CR-01) proved that guard bypassable via a
libpq comma-separated multi-host failover list, and the orchestrator additionally found a
`?host=` query-string bypass while verifying the fix. The **shipped** guard in commit `9742f75`
is materially stronger than what the register describes:

- rejects query strings outright (libpq treats `?host=`/`?dbname=` as live connection params)
- rejects multi-host failover lists
- normalizes host case and tolerates IPv6 bracket literals (`::1`)
- extends the same host guard to `DEMO_ADMIN_URL` (WR-01), not just `DEMO_DATABASE_URL`
- adds an **authoritative post-connection check** (§4b) that queries `current_database()` and
  `inet_server_addr()` on the live connection — immune to any URL-level parsing trick, since it
  inspects what the server actually is, not what the URL string claims

Live re-verification during this audit (guard matrix): real `futbold` DB, non-local host,
multi-host failover string, and `?host=` query string all correctly `exit=1`; the real `futbold`
database was confirmed unaffected (still 12 players) after the matrix ran.

A later commit (`49b0afd`, UAT-driven) added an ownership/schema-writability precheck between
DB-creation and the schema precondition. Diff-reviewed directly: it does not touch `guard_url()`
or the §4b authoritative check — the guard is unweakened by that fix.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|--------------|------|
| AR-73-01 | T-73-01-SC, T-73-02-SC, T-73-03-SC | No package-manager installs occur in any of the three plans; supply-chain surface is unchanged. Verified via git history on `pom.xml`/`package.json`/`package-lock.json` showing no phase-73 commits. | gsd-security-auditor (phase 73 audit) | 2026-07-25 |
| AR-73-02 | T-73-03-03 | Prior-history PII blobs (old `roster.png`/`match-view.png`, and pre-redaction planning-doc text) remain in git history by deliberate, documented deferral (D-13, `73-CONTEXT.md` Deferred Ideas). A `git filter-repo`/BFG scrub would rewrite history, invalidate every clone/hash, and conflict with the project's "only push main + tags" policy. Replace-forward only: new synthetic images/redacted text are committed over the old, no force-push. Confirmed no history-rewriting command was run (`git reflog` shows 0 `filter-repo`/`filter-branch` entries). | User (via D-13 decision, reaffirmed at 73-03 approval gate) | 2026-07-25 |

*Accepted risks do not resurface in future audit runs.*

---

## Unregistered Flags

None. No `## Threat Flags` section was present in any of `73-01-SUMMARY.md`, `73-02-SUMMARY.md`,
or `73-03-SUMMARY.md`. The one piece of new attack surface discovered mid-phase — real PII text in
`.planning/research/PITFALLS.md` and 6 other planning docs — was discovered *by* running the
planned T-73-03-02 mitigation (the real-name `git grep` sweep) rather than appearing as an
unmapped flag; it is recorded as a scope extension of T-73-03-02 above, not a separate
unregistered flag, and was remediated in-phase (commits `ca37c96`, `07c2fe6`).

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|----------------|--------|------|--------|
| 2026-07-25 | 17 | 17 | 0 | gsd-security-auditor |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-07-25
