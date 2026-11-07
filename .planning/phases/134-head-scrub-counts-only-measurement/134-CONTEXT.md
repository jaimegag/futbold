# Phase 134: HEAD Scrub & Counts-Only Measurement - Context

**Gathered:** 2026-11-05
**Status:** Ready for planning

<domain>
## Phase Boundary

Build a counts-only measurement that lives in `local/` and is never tracked. It reports hits by
category (player names, team name and derived forms, GCP identity values) and by scope. Record a
baseline with it before any edit. Then replace every real player name and real team form in HEAD's
tracked files with the synthetic Riverbend FC set from `scripts/seed-demo.sql`, as ordinary commits
on top of the existing `main`, with every gate green and no test weakened. Re-measure to show HEAD
reads 0 for names and team forms. History is untouched (Phase 135) and nothing is pushed
(Phase 136). The GCP identity values are measured here but not scrubbed from HEAD (SEC-05, Phase
135).

**Standing rule:** no real player name, real team name or GCP identity value goes into any tracked
file, commit message or planning artifact, including this file. Counts, paths and labels only.

</domain>

<decisions>
## Implementation Decisions

### Name forms to match (PRIV-01, PRIV-02)
- **D-01:** Each of the 18 real players (amended 2026-11-07, see D-20) is matched in five forms, each word-bounded:
  - the **full name**, case-insensitive (this catches `first-last` slugs and test ids)
  - the **first name alone**, case-sensitive
  - the **surname alone**, case-sensitive
  - **first name + surname initial** (`Firstname L.`), case-sensitive
  - **initial + surname** (`F. Surname`), case-sensitive

  The baseline reports each form's counts separately.

  Why first names and surnames alone: the discussion-time probe at HEAD `0697bc05` found full names
  in 19 files but real first names in 42. Seventeen of those 42 carry two or more distinct real first
  names, and 10 of the 17 carry no full name at all. All 10 are CSV-import planning docs under
  `.planning/milestones/` (phases 04, 12, 43, 59, 96): narrated sub lines that use first names only.
  The source todo's full-names-only measurement missed them.
- **D-02:** Some part names are ordinary English words (several first names and two surnames are in
  `/usr/share/dict/words`), so part-name hits include coincidences. The baseline classifies every
  part-name-only hit (a file with a first name or surname but not the full name) as real or
  coincidental. Coincidental hits go into an exclusion list in `local/`, keyed by **label + path**,
  never by value. The measurement subtracts them. The scrub leaves them alone.

  **Constraint for Phase 135:** `git filter-repo --replace-text` applies globally and cannot honor a
  per-path exclusion. Make the expressions precise (regex context where a part name is a common
  word) so that applying them everywhere would not touch an excluded hit, and keep the exclusion list
  small. If an exclusion can't be expressed that way, record it by label + path for Phase 135 to
  handle.
- **D-03:** The team category covers three forms, each case-insensitive:
  - the **full team name**
  - **abbreviations and initials** of it
  - the **custom-domain slug**

  The club token alone (the club part without age group and color) is **not** listed (operator
  choice). The operator writes the actual strings into the `local/` expressions file. A hook blocks
  agents from reading `frontend/.env.local`, and agents must not try to work around it.
- **D-04:** None of the 13 Phase 129 identity labels is a team form or a custom domain:

  > PROJECT_ID, PROJECT_NUMBER, SA_RUNTIME, SA_DEPLOYER, SA_COMPUTE_DEFAULT, SQL_INSTANCE,
  > SQL_CONNECTION, AR_PATH, WIF_POOL, WIF_PROVIDER, RUN_HOST_BACKEND, RUN_HOST_BACKEND_PN,
  > RUN_HOST_FRONTEND_PN

  So the team category does not overlap the identity category, and the custom-domain slug is a team
  form under PRIV-01. The identity category reuses `local/seed-001-values.txt` as-is.
- **D-05:** **Researcher checks the custom-domain question** (operator not sure). Is there a real
  custom domain whose literal value sits in a live tracked file (deploy script, workflow, CORS origin,
  domain mapping, setup doc), or is it reached only through a `${{ vars.X }}` or placeholder? Check
  with counts and paths only. A literal in a live file whose behavior depends on it is replaced at the
  source with a var or placeholder in its own ordinary commit, and the deploy path is checked to
  still resolve it. A literal in prose or archived docs is swapped like any other token.

### Measurement scope & output (PRIV-02)
- **D-06:** Scopes:
  - the three PRIV-02 names: **HEAD**, **every blob of every ref** (branches and all 43 tags) and
    **every commit message**
  - **extra scopes:** **file paths** ever committed, **ref names**, **annotated-tag messages** (40
    of the 43 tags are annotated), and **stash and notes refs**

  The probe found 0 name-part hits in paths, ref names and tag messages today. That is still a
  recorded result, and Phase 135 needs different filter-repo options if one ever turns nonzero.
- **D-07:** History is counted in two units. **Distinct blob objects** reachable from any ref that
  contain the label, plus **commits whose diff adds or removes it** (`git log --all -S`). The second
  is the same unit as SEED-001's 97/23 baseline and the source todo's "19 commits", so the numbers
  are comparable.
- **D-08:** Each run prints:
  - a **category × scope** summary table
  - a **per-label** breakdown: P01…P18 by form, TEAM_* labels, the 13 GCP labels
  - **HEAD file paths** per category, which is the scrub's worklist and shows a 0 can be checked

  A summary-only mode prints just the table. An empty, missing or too-short expressions list fails
  (nonzero exit, setup-error class) instead of reporting 0, the same shape as
  `local/129-value-gate.sh` (exit 2, minimum value length).
- **D-09:** The expressions file uses **filter-repo `--replace-text` syntax** (`literal:REAL==>SYNTH`
  / `regex:…==>…`), with each line's label in a sidecar or trailing comment that the parser
  understands. The measurement parses the left side. Phase 135 feeds the same file to
  `--replace-text` (and its message form to `--replace-message`), so HEAD and history carry identical
  replacements. Neither the file, the script nor the exclusion list is tracked, and `git ls-files`
  must show none of them.
- **D-10:** Before and after results are recorded in a **committed counts-only record in the phase
  directory** (e.g. `134-MEASUREMENT.md`): the category × scope tables and the per-label counts,
  labels only, written from the script's output. Raw output stays in the session scratchpad. This
  follows the Phase 129 D-08 labels-only pattern.
- **D-11:** **Nothing scrubbed gets committed (operator condition on D-10).** Enforced three ways:
  - **By construction:** the script never prints a value, and the record is built from its output.
  - **Before every commit in this phase:** run a local value gate over the pending diff and the
    untracked files. Extend `local/129-value-gate.sh`, or add a sibling in `local/`, to read the new
    expressions file as well as `seed-001-values.txt`. It exits 1 on any hit and prints paths only.
    This covers the measurement record, plans, summaries and reviews, not only the scrub edits.
  - **After each commit:** the new commit message is checked against the same list. Commits stay
    local until Phase 136, so a hit is fixed by amending before anything else builds on it.

  This is a local procedure step, not a tracked guard (calibration rules 1 and 5).

### Real→synthetic mapping (PRIV-01)
- **D-12:** **One fixed map, order-preserving.** Each real player maps to exactly one synthetic
  player from `scripts/seed-demo.sql`, and that map is used everywhere: HEAD now, history in Phase
  135. Name parts follow the person: first name → that synthetic first name, surname → that synthetic
  surname, initials derived from the synthetic name.

  Pairs are chosen so that alphabetical order by full name, by first name and by surname matches the
  real order wherever a test or doc compares them. `PlayerTable.test.tsx` (1,139 lines) has
  name-header sort tests. If no single map satisfies every order a test asserts, change the map,
  **never the assertion**. Each edited test must assert the same behavior on synthetic data
  (success criterion 3). The pool has 19 synthetic players (12 active plus seven inactive; ids 14-19 added 2026-11-07, see
  D-20); which ones are used is the planner's call.

  **Reversibility:** costly. Phase 135's rewrite applies the same map to every historical blob, so
  changing it after Phase 135 means a second rewrite.
- **D-20 (amended at the 134-03 checkpoint, 2026-11-07):** **18 real players, not 12.** The
  operator confirmed 15 current players plus 3 from last season; the source todo's count of 12 came
  from a stale local database. All 18 go in the names file as P01..P18, in any order the operator
  picks (the map sorts by name itself, so row order only fixes the labels, which are frozen once
  `--validate` passes). To give the map enough synthetic targets, `scripts/seed-demo.sql` gained six
  inactive players (ids 14-19), so the demo squads, stats and screenshots are unchanged, and
  `local/134-gen.py` now maps onto the whole pool (active and inactive). A former player with no hit
  anywhere simply measures 0.
- **D-13:** **Team forms map to the Riverbend FC family:**
  - full team name → `Riverbend FC` (the seed's existing identity, already used in the Phase 73
    screenshots and the v5.0 PNGs)
  - abbreviations and initials → `RFC`
  - domain slug → `riverbend-fc`, or a length- or shape-matched form where a test depends on it
- **D-14:** **Real opponent club names are out of scope.** PRIV-01 covers our players and our team
  only. Opponent clubs are adult organizations with public fixture lists, not minors' data, and
  adding them widens the list and its false positives for no privacy gain. This is an explicit
  non-goal, not an oversight.

### Archived docs & verification fingerprints
- **D-15:** **Edit style.** Archived planning docs under `.planning/milestones/` get **token swaps
  only**: exactly the expressions-file replacements, the same bytes Phase 135 produces in history for
  those files. Live docs and comments (CLAUDE.md, README, the live tests' comments) may be
  **reworded** where a token swap would leave a false or self-contradictory sentence. Each reword is
  listed (by path and line) in the SUMMARY.

  Known case: CLAUDE.md § UI Components, the branding-drift note. It contrasts "Riverbend FC" with the
  real team name, so a swap would read "showed Riverbend FC while `.env.local` said Riverbend FC".
  Reword it to say "the real team name" (or similar) for the second mention, so the lesson survives.
- **D-16:** **Add a narrow CLAUDE.md carve-out, then re-fingerprint.** The probe found
  fingerprinted VERIFICATION reports whose digests cover the edited files in four archived phases:
  97 (v1), 100 (v1), 112 (v2) and 124 (v3). Team-name and part-name files may add more, so
  re-derive the list. The current CLAUDE.md § "Verification fingerprints" allows re-fingerprinting
  only when a milestone-wide planning file is the sole change, and otherwise says re-verify, which
  makes no sense for a privacy token swap in an archived phase.

  New rule, scoped to **proven mechanical edits only**. An archived report may be re-fingerprinted
  when `git diff <verification-commit> HEAD` over its covered files shows that every changed line is
  one of these:
  - (a) an expressions-file replacement from the v6.2 scrub, or
  - (b) a SHA repoint from filter-repo's commit-map (Phase 135, DOC-33).

  The proof is mechanical: re-applying the replacements or repoints to the old bytes reproduces the
  new bytes, an empty diff. Re-fingerprint with `gsd_run query verification.fingerprint <phaseDir>
  <files...>` and add a `covered_files_note:` citing the phase. Any other change still means
  re-verify, and a digest is never hand-written. This one rule also covers Phase 135's repoint, so
  no second carve-out is needed. The carve-out edits CLAUDE.md, so re-run
  `bash scripts/__tests__/archive-policy.test.sh` and `doc-links.test.sh` after it.

  **Order note for the planner:** CLAUDE.md is itself a scrub target (D-15), so the carve-out, the
  branding reword and the token swaps there can share a commit or follow one another. Each commit
  passes the D-11 gate either way.

### Post-research amendments (operator, 2026-11-05, during /gsd-plan-phase 134)
- **D-17:** **TEAM_W12 is a team form (amends D-03).** The first two words of the team name (the
  club's own name without age group and colour) are added as a fourth team form, label `TEAM_W12`,
  mapped to `Riverbend FC`. Research found it in `LeagueStandingsTable.test.tsx` and one commit
  message where the full name is absent. The first word alone (`TEAM_W1`) stays out, as D-03 had it
  for the club token alone.
- **D-18:** **TEAM_ABBR matching is case-sensitive (amends D-03).** Abbreviations and initials match
  case-sensitively, word-bounded. Only an abbreviation of 3 or more letters may also be matched
  case-insensitively. A specific casing variant goes in as its own line in the expressions file.
  Research found that a 2-letter case-insensitive probe hit 13 HEAD files, mostly coincidental.
- **D-19:** **D-16 carve-out lands, but 0 archived reports qualify today.** Research found all 42
  fingerprinted archived VERIFICATION reports already `stale` from later non-scrub edits, including
  the four D-16 named (97, 100, 112, 124). Add the carve-out text anyway (it covers the v6.2 reports
  and Phase 135's SHA repoint), record "0 eligible" in the SUMMARY, and correct the CLAUDE.md
  fingerprint-version note (gsd-core 1.20.0 stamps `v4:`). Do not re-fingerprint or re-verify those
  four in this phase. File a pending todo, by phase number and path only, to fix the stale reports
  for phases 97, 100, 112 and 124 in a later phase.

### Claude's Discretion
- Script name, language and location under `local/`, e.g. `local/134-measure.sh`, bash, following
  `129-value-gate.sh`.
- Commit granularity and the order of edits, after the baseline is committed. For example: live
  tests plus gates in one commit, archived docs in another, CLAUDE.md with the carve-out in a third.
  Every commit must keep the gates green and pass the D-11 gate.
- Exact layout of `134-MEASUREMENT.md` and the label scheme (P01…P18 in any operator-chosen order is fine; frozen once validated).
- Which synthetic players fill the map, within D-12's order rule.
- The failure-mode register stays short (calibration rule 4). The phase takes no untrusted external
  input. Realistic failure modes: a missed spelling or form, an over-broad expression that rewrites
  a coincidental word, a value leaking into a record or message, and a test weakened to go green.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope and requirements
- `.planning/ROADMAP.md` § "Phase 134: HEAD Scrub & Counts-Only Measurement": goal, the four
  success criteria, scope notes (measure before scrub, `local/` only, no tracked CI guard,
  `--no-file-parallelism` for the true frontend result, scrub commits stay local)
- `.planning/REQUIREMENTS.md`: PRIV-01, PRIV-02, the standing rule, Out of Scope table
- `.planning/todos/pending/2026-11-03-scrub-minors-names-from-head-and-history.md`: source todo,
  the 2026-11-03 exposure measurement (full names only; see D-01 for what it missed) and the costs
  list

### Prior identity work (pattern to reuse, values never)
- `.planning/seeds/SEED-001-gcp-identity-history-scrub.md`: the identity NO-GO, the 2026-11-03
  precondition record, the minors'-data note
- `.planning/milestones/v6.1-phases/129-security-baseline-review-policy/129-CONTEXT.md` D-08…D-11:
  labels-only record, values in `local/`, `git log --all` as the history unit
- `.planning/milestones/v6.1-phases/129-security-baseline-review-policy/129-SEED-001-ASSESSMENT.md`:
  the 13-label identity inventory
- `local/129-value-gate.sh` (untracked): exit-code and refusal shape (0 clean, 1 hit with paths only,
  2 setup error, minimum value length) to extend for D-11
- `local/seed-001-values.txt` (untracked): `LABEL=value` lines for the 13 identity values

### Synthetic data
- `scripts/seed-demo.sql`: the Riverbend FC roster (13 players, ids 1–13, id 13 inactive),
  tournaments and opponents, the only source of replacement names (success criterion 2)

### Rules this phase edits or must obey
- `CLAUDE.md` § "Verification fingerprints": the rule D-16 adds a carve-out to
- `CLAUDE.md` § "Testing & Verification": frontend gate, `mvn -B verify` with Docker,
  `scripts/__tests__/*.test.sh`, the calibration rules (1, 2(b), 4, 5)
- `CLAUDE.md` § UI Components, branding-drift bullet: the known reword case (D-15)
- `CLAUDE.md` § "Temp / scratch files": scratch goes in the session scratchpad, never the repo root

### Live files known to carry names or the team name (re-measure, don't trust)
- `frontend/src/features/roster/PlayerTable.test.tsx`: names, plus name-sort tests (D-12)
- `frontend/src/features/tournament/LeagueStandingsTable.test.tsx`: team name

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `local/129-value-gate.sh`: counts/paths-only refusal over pending diffs and untracked files. This
  is the base for D-11's per-commit gate, and its value-file parsing and minimum-length check are the
  model for D-08's empty-list failure.
- `scripts/seed-demo.sql` / `scripts/seed-demo.sh`: the synthetic roster and team identity.
- `git grep -w -F`, `git log --all -S`, `git cat-file --batch-all-objects` are enough for every scope
  in D-06/D-07. `git filter-repo` is not installed and isn't needed until Phase 135.

### Established Patterns
- Labels-only records with values kept in `local/` (Phase 129 D-08), so there is a precedent for
  `134-MEASUREMENT.md`.
- Synthetic Riverbend FC data already replaced real data in the README screenshots (Phase 73) and
  the CSV fixtures (Phase 96, TEST-21). Phase 73 docs narrate that swap and may mention synthetic
  names already, so expect co-occurrence after the scrub.
- The frontend full suite is flaky under default parallelism on this box. Use
  `--no-file-parallelism` for the true result. `npm run build` is the deterministic type-check.

### Integration Points
- Discussion-time probe of the edit surface at HEAD `0697bc05`: 29 files (full names plus files with
  two or more real first names). That is 28 under `.planning/milestones/` across 12 archived phase
  directories or milestone docs, plus `PlayerTable.test.tsx`. The team-name files (8 per the todo,
  including CLAUDE.md and `LeagueStandingsTable.test.tsx`) and part-name singletons come on top.
  Re-measure in the baseline.
- No backend source file showed up in the probe, but `mvn -B verify` still runs per success
  criterion 3.

</code_context>

<specifics>
## Specific Ideas

- The operator wanted assurance that nothing being scrubbed is committed while doing the scrub.
  D-11 is the answer: by construction, a per-commit gate, and a commit-message check.
- Phase 135 should be able to take this phase's expressions file, map and exclusion list as-is. Any
  scrub decision that a global `--replace-text` cannot reproduce must be written down here, by label
  and path, for Phase 135 (D-02).

</specifics>

<deferred>
## Deferred Ideas

- Scrubbing real opponent club names: considered and rejected as a non-goal (D-14), not deferred.
  A future decision would need a REQUIREMENTS edit.

### Reviewed Todos (not folded)
- `2026-11-03-scrub-minors-names-from-head-and-history.md`: the milestone's source todo. Its
  `resolves_phase: 136` closes it at Phase 136 (DOC-34), so it is not folded here.
- `2026-11-05-make-repo-public-with-license.md`: Future Requirement, later milestone.
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: standing upstream monitor
  (D-10 of Phase 133). A keyword match only.

</deferred>

---

*Phase: 134-head-scrub-counts-only-measurement*
*Context gathered: 2026-11-05*
