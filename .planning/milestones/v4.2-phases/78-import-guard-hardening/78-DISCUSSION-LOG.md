# Phase 78: Import Guard Hardening - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-08-05
**Phase:** 78-import-guard-hardening
**Areas discussed:** Malformed-URL posture, AR-01 enforcement route, Fix shape (parser vs patches), Expected-value change protocol

**Pre-discussion scouting facts that shaped the options:**
- `bash 3.2.57` is the only bash present — **no Homebrew bash installed**.
- **`shfmt` is not installed.**
- Both routes Phase 77 rejected on cost therefore still carry that cost; neither became "free for another reason", which is the condition PROJECT.md set for revisiting AR-01.

---

## Malformed-URL posture

### Q1 — When the guard cannot confidently derive a database name, what should it do?

| Option | Description | Selected |
|--------|-------------|----------|
| Fail closed — abort | Refuse to proceed on any URL the parser can't confidently resolve. A destructive guard that guesses is worse than one that stops. | ✓ |
| Best-effort derive, never abort | Always produce some name; let type-to-confirm be the safety net. | |
| Hybrid — derive where unambiguous, abort where not | Fix trailing-slash and `?query`-slash, abort only on no-path-segment. | |

**User's choice:** Fail closed — abort
**Notes:** Combined with Q2 and the later Fix-shape Q2, this resolved to: fail-closed is the *posture*; once the URL is parsed properly, trailing-slash and `?query`-slash become confidently resolvable and derive normally, so the abort applies only to the no-path-segment case.

### Q2 — For no-path-segment specifically, libpq defaults dbname to the username. How should the guard treat that?

| Option | Description | Selected |
|--------|-------------|----------|
| Abort — require an explicit dbname | Operator must state the database they intend to truncate. | ✓ |
| Derive the libpq default (username) | Mirror libpq; truthful, but asks someone to type a username to authorize a TRUNCATE. | |
| You decide | Let the planner choose based on the importers' real URLs. | |

**User's choice:** Abort — require an explicit dbname

### Q3 — Should the Phase 74 integration suite passing unmodified stay the gate?

| Option | Description | Selected |
|--------|-------------|----------|
| Yes — must still pass unmodified | Same proof Phase 77 used; degenerate shapes aren't in it, so it should pass untouched. | ✓ |
| Allow it to change with review | Permit modification if hardening legitimately alters end-to-end behavior. | |

**User's choice:** Yes — must still pass unmodified

---

## AR-01 enforcement route

**Context presented:** a third route Phase 77 did not consider — the F-2 fail-open exists because `exit 1` inside `$( )` kills only the subshell, but variable assignments inside a subshell equally fail to reach the parent. A sentinel set by the guard and asserted by the importer therefore fails closed on exactly the condition that made F-2 dangerous, with no enumeration of shell syntax, on bash 3.2.57, with no new dependency.

### Q1 — Which route closes AR-01?

| Option | Description | Selected |
|--------|-------------|----------|
| Runtime sentinel + positive assertion | Guard sets a variable on success; importer asserts it before TRUNCATE. Subshell capture fails closed at runtime. Converts the fragile negative regex into a robust positive one. | ✓ |
| Baseline bash 4+ (BASHPID) | Closes the class at the source, but needs Homebrew bash (absent) plus shebang changes to manual ops scripts. | |
| shfmt / AST parsing in CI | Correct, but adds a binary dependency to `test-scripts` in both workflows — the cost that got shellcheck rejected in Phase 77 (D-09). | |

**User's choice:** Runtime sentinel + positive assertion
**Notes:** Satisfies ROADMAP.md Phase 78 success criterion 4, which required the route be chosen during the phase with recorded evidence rather than pre-decided.

### Q2 — Keep the existing negative regex assertions alongside?

| Option | Description | Selected |
|--------|-------------|----------|
| Keep both — defence in depth | Negative assertions still catch accidental literal copy-paste cheaply and already exist. | ✓ |
| Replace — delete them | Redundant scaffolding once capture fails closed at runtime. | |

**User's choice:** Keep both — defence in depth

### Q3 — Where should the pre-TRUNCATE check line live?

| Option | Description | Selected |
|--------|-------------|----------|
| In each importer, before the destructive step | Check sits where the danger is and is visible to an auditor. Costs two copies of one line. | ✓ |
| A lib function the importers call | Single-sourced, but re-introduces a call that could itself be subshell-wrapped or dropped. | |
| You decide | Let the planner choose. | |

**User's choice:** In each importer, before the destructive step

---

## Fix shape: parser vs patches

### Q1 — How should the URL handling be fixed?

| Option | Description | Selected |
|--------|-------------|----------|
| One shared decomposition | Parse once into scheme / userinfo / authority / path / query; both functions consume the parts. Kills the bug class. | ✓ |
| Targeted patches to each sed | Minimal diff, easiest line-by-line review — but leaves two parsers free to drift apart again. | |

**User's choice:** One shared decomposition

### Q2 — Trailing-slash and `?query`-slash: derive correctly, or reject as malformed?

| Option | Description | Selected |
|--------|-------------|----------|
| Derive correctly | Both unambiguous once the query is stripped before the path is read. Fail-closed then applies only where there is genuinely no answer. | ✓ |
| Reject both as malformed | Strictest reading of fail-closed, but a trailing slash is a common harmless typo. | |

**User's choice:** Derive correctly

### Q3 — How should `sanitize_db_url` handle a raw unencoded `/` in the password?

| Option | Description | Selected |
|--------|-------------|----------|
| Reject the URL as malformed | Consistent with fail-closed and honest: if the userinfo boundary can't be located, the credential can't be promised stripped. | ✓ |
| Parse to the last @ in the authority | Keeps such URLs working — but they're already invalid per RFC 3986. | |
| Never display the URL at all | Show only derived name and host; removes the leak surface entirely but changes what the operator sees. | |

**User's choice:** Reject the URL as malformed

---

## Expected-value change protocol

### Q1 — How should the four pinned KNOWN LIMITATION cases be rewritten?

| Option | Description | Selected |
|--------|-------------|----------|
| Flip in place, relabel + cite OPS-13 | Same case numbers and inputs, new expected values, `KNOWN LIMITATION` → `HARDENED`, comments cite the sanctioning requirement. | ✓ |
| Keep old cases, add new ones alongside | Nothing lost, but asserts contradictory expectations for the same input. | |
| Delete and write fresh cases | Smallest final file, but the diff no longer shows what the behavior used to be. | |

**User's choice:** Flip in place, relabel + cite OPS-13

### Q2 — How should the deliberateness be made durable?

| Option | Description | Selected |
|--------|-------------|----------|
| Both — in-file marker and doc | Dedicated test-file block naming the four sanctioned changes with requirement ids, plus the DB-MIGRATION.md update. | ✓ |
| In-file marker only | Less to keep in sync, but operators reading the docs won't learn the behavior changed. | |
| Doc only | Let the test file speak through its diff. | |

**User's choice:** Both — in-file marker and doc
**Notes:** Directly answers Phase 77's D-08, which treats a moved expected value as evidence of behavior drift. Four move deliberately here, so the signal has to stay readable rather than being quietly consumed.

### Q3 — What should `docs/DB-MIGRATION.md` say now?

| Option | Description | Selected |
|--------|-------------|----------|
| Current behavior + dated "was" note | Accurate operator-facing text, trail preserved. | ✓ |
| Current behavior only | Cleanest to read; history lives in git and planning docs. | |

**User's choice:** Current behavior + dated "was" note

### Q4 — How specific should the abort message be?

| Option | Description | Selected |
|--------|-------------|----------|
| Specific and actionable | Name the problem and the fix. The operator is mid-migration on a prod database. | ✓ |
| Generic refusal | One message for any malformed URL. | |

**User's choice:** Specific and actionable

---

## Claude's Discretion

- Exact sentinel variable name, and whether it is defensively unset at the top of `confirm_target_db` before being set on success.
- Internal shape of the shared decomposition (single `sed` with capture groups, bash parameter expansion, or a small parse function returning parts) — constrained only by bash 3.2.57 compatibility and no new dependency.
- Exact wording of the specific abort messages.

## Deferred Ideas

- **Baselining bash 4+ across the ops scripts** — strictly stronger than the sentinel (closes the subshell class at the source via `BASHPID`), but needs Homebrew bash plus shebang changes. Revisit if a bash-4 dependency arrives for another reason.
- **`shfmt`/AST parsing in `test-scripts`** — structural assertions over real shell syntax instead of text matching. Revisit if `shfmt` enters the toolchain for another reason.
- **A proper URL-parsing utility** instead of shell-native decomposition — out of scope; these are dependency-free ops scripts by design.

### Reviewed Todos (not folded)

- **`2026-08-02-orphaned-bash-test-files-not-in-ci.md`** — matcher scored 0.9 on keyword overlap ("test", "import"), but it is already assigned `resolves_phase: 80`. Not folded.
- **`2026-08-02-parameterize-cloudsql-instance-and-database.md`** — scored 0.6; assigned `resolves_phase: 79`. Same file, different concern. Tracked as an integration point in CONTEXT.md, not folded.
