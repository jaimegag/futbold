# Phase 134: HEAD Scrub & Counts-Only Measurement - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-05
**Phase:** 134-head-scrub-counts-only-measurement
**Areas discussed:** Which name forms to match, Measurement scope & output, Real→synthetic mapping, Archived docs & fingerprints

All probes during discussion were counts-only. Values went only to the session scratchpad and
are not reproduced here.

---

## Which name forms to match

Probe at HEAD `0697bc05` before asking: full names in 19 files, real first names in 42. Seventeen
of the 42 carry two or more distinct real first names, and 10 of those 17 carry no full name (all
CSV-import planning docs). Surnames alone also hit more files than full names.

| Option | Description | Selected |
|--------|-------------|----------|
| Full + first + surname | Match each form word-bounded; classify part-name hits real/coincidental; coincidental ones go to a local/ exclusion list keyed by label+path | ✓ |
| Full + first name only | Skip surnames alone to avoid dictionary-word false positives | |
| Full names only | The todo's measurement; misses first-name-only docs and commit subjects | |

| Option (team forms, multi-select) | Description | Selected |
|--------|-------------|----------|
| Full team name | Exact VITE_TEAM_NAME, case-insensitive | ✓ |
| Club token / short name | The club part alone | |
| Abbreviations & initials | Any acronym or short code | ✓ |
| Custom-domain slug | The slug of the custom domain, if any | ✓ |

| Option (live custom domain?) | Description | Selected |
|--------|-------------|----------|
| No live custom domain | Slug is prose only | |
| Yes, but via a var only | Literal only in prose/archived docs | |
| Yes, a literal in a live file | Replace at source with a var in its own commit | |
| Not sure — researcher checks | Counts/paths-only check, planner applies the branch | ✓ |

| Option (initial forms) | Description | Selected |
|--------|-------------|----------|
| Yes, both forms | `Firstname L.` and `F. Surname`, counts separate | ✓ |
| Only if baseline finds any | Measure once, list only nonzero labels | |
| No | Parts already cover them | |

| Option (matching mode) | Description | Selected |
|--------|-------------|----------|
| Full names ci, parts cs | Full names case-insensitive; parts case-sensitive, word-bounded | ✓ |
| Everything case-insensitive | Max recall, more exclusions | |
| You decide | Planner picks per form | |

**Notes:** A hook blocked reading `frontend/.env.local`, so the team strings are operator-supplied
into `local/`. None of the 13 Phase 129 identity labels is a team form or a domain.

---

## Measurement scope & output

| Option (extra scopes) | Description | Selected |
|--------|-------------|----------|
| Yes, as extra scopes | Paths, ref names, annotated-tag messages, stash/notes | ✓ |
| Tag messages only | | |
| No, PRIV-02 three only | | |

| Option (output) | Description | Selected |
|--------|-------------|----------|
| Category × scope + per-label + HEAD paths | Plus a summary-only mode | ✓ |
| Category × scope only | | |
| You decide | | |

| Option (format) | Description | Selected |
|--------|-------------|----------|
| filter-repo --replace-text syntax | Same file feeds Phase 135 | ✓ |
| Own format + generator | Two files to keep in sync | |

| Option (record) | Description | Selected |
|--------|-------------|----------|
| Committed counts-only record in phase dir | e.g. 134-MEASUREMENT.md, labels only | ✓ (conditional) |
| Only in SUMMARY files | | |

| Option (blob unit) | Description | Selected |
|--------|-------------|----------|
| Distinct blobs + commits | Comparable with SEED-001 and the todo | ✓ |
| Distinct blobs only | | |

**User's choice on record:** "Are we making sure we are not committing anything we are trying to
scrub? If yes, I choose #1". Answered yes, with the mechanism recorded as D-11: by construction,
a per-commit local value gate extending `local/129-value-gate.sh`, and a commit-message check.

---

## Real→synthetic mapping

| Option | Description | Selected |
|--------|-------------|----------|
| One fixed map, order-preserving | Same map everywhere; parts follow the person; change the map, never an assertion | ✓ |
| One fixed map, by jersey number | Simple; likely breaks name-sort tests | |
| You decide | | |

| Option (team map) | Description | Selected |
|--------|-------------|----------|
| Riverbend FC family | `Riverbend FC` / `RFC` / `riverbend-fc` | ✓ |
| Keep age-group/color shape | Mirror the real structure | |

| Option (opponents) | Description | Selected |
|--------|-------------|----------|
| Out of scope | Public adult organizations, not minors' data | ✓ |
| In scope | Needs a REQUIREMENTS edit | |

---

## Archived docs & fingerprints

Probe: fingerprinted VERIFICATION reports covering edited files in archived phases 97 (v1),
100 (v1), 112 (v2), 124 (v3).

| Option | Description | Selected |
|--------|-------------|----------|
| Accept stale, record it | Named, reasoned residual | |
| Re-fingerprint each affected report | Stretches the current CLAUDE.md condition | |
| Add a CLAUDE.md carve-out, then re-fingerprint | Amend § Verification fingerprints first | ✓ |

| Option (carve-out wording) | Description | Selected |
|--------|-------------|----------|
| Proven mechanical edit only | Scrub replacements or commit-map SHA repoints, proven by an empty re-apply diff; covers Phase 135 | ✓ |
| Scrub token swaps only | Phase 135 would need its own decision | |
| Any privacy/provenance edit | No mechanical proof | |

| Option (edit style) | Description | Selected |
|--------|-------------|----------|
| Archived: tokens only; live docs: reword | Reword only where a swap is false or self-contradictory | ✓ |
| Tokens only, everywhere | Leaves the CLAUDE.md branding note self-contradictory | |
| Reword freely everywhere | Archived docs drift from Phase 135's output | |

---

## Claude's Discretion

- Script name, language and location under `local/`
- Commit granularity and order after the baseline
- `134-MEASUREMENT.md` layout and the label scheme
- Which synthetic players fill the map, within the order rule
- Short failure-mode register

## Deferred Ideas

- None deferred. Opponent club names were rejected as a non-goal (D-14).
