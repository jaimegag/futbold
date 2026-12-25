---
phase: 150-pre-flip-sweep-exposure-review
plan: 02
requirement: PUB-03
status: complete
---

# Phase 150 Exposure Review (PUB-03)

Counts and labels only (D-13). No matched value, name, address, path from the operator's machine, hostname,
opponent or tournament appears in this file. The patterns, value lists, hit rows and redacted examples live
only in the untracked `local/150/` directory.

## Scope and method

Scope: the tracked `.planning/`, `CLAUDE.md` and `mockup/` at HEAD, beyond the v6.2 scrub list (players P01 to
P18, the team forms and the GCP values), which Plan 150-05 re-measures over all objects (D-08). The scan reads
HEAD blobs through `git ls-tree` and one `git cat-file --batch`, never the working tree, for the four D-14
categories: (1) operator machine setup, (2) opponent clubs and schedule, (3) contact and identity, (4) security
detail. A file with a NUL byte in its first 8,192 bytes is counted as binary and not read. Every pattern must
match its own synthetic probe string before any count, so a 0 is never a silent pattern failure.

```
SCAN: files=2228 text=2223 binary=5 controls=ok
SCAN-ESCALATE: minor_names=0 credentials=0
```

Both lines are copied verbatim from the scan run before any fix. Zero minors' names and zero Trivy secret
findings: no D-07 stop.

## Operator dispositions (D-13)

The operator's reply: categories 1, 2 and 3 fix; category 4 keep. Category 3 carries one named exception, the
six Trivy image-scan JSON dumps from Phases 129 to 131 (the email-shaped text in them is package signing-key
file names, not contacts). The default fix methods were used (D-13 context): a repo checkout prefix became a
repo-relative path, any other home prefix became `~/`, a session path became `<session-scratchpad>/...`, a
local data file name became `local/<export-file>`; category 2 values became `Opponent NN`, `Club NN` and
`Tournament NN` in first-seen order, the same value getting the same label everywhere; an email address became
`<email>`, the credited maintainer stays.

Matches that are not personal contact data are out of scope for category 3 and are counted on their own row:
Maven artifact coordinates that merely look like an address, the `noreply` co-author trailer, `github.com` SSH
remotes, example and placeholder domains and the example-project service accounts. The operator named these
as keep.

## Counts per category and label

Files and Hits are the pre-fix scan (the same run as the `SCAN:` line above). After is the post-fix scan. A
line matching labels in two categories is counted once in each, so category totals can overlap. Every label is
listed, zeros included.

| Category | Label | Files | Hits | Disposition | Exceptions | After |
|----------|-------|-------|------|-------------|------------|-------|
| 1 | home_path | 198 | 824 | fix | 0 | 0 |
| 1 | session_path | 15 | 40 | fix | 0 | 0 |
| 1 | var_folders | 1 | 1 | fix | 0 | 0 |
| 1 | hostname | 0 | 0 | n/a (no hits) | 0 | 0 |
| 1 | local_file_name | 26 | 54 | fix | 0 | 0 |
| 2 | opponent | 12 | 20 | fix | 0 | 0 |
| 2 | venue | 0 | 0 | n/a (no hits) | 0 | 0 |
| 2 | tournament | 12 | 25 | fix | 0 | 0 |
| 2 | club | 14 | 21 | fix | 0 | 0 |
| 2 | with_date (co-occurrence helper, not in the category total) | 22 | 115 | fix | 0 | 0 |
| 3 | email, as first scanned (every email-shaped match) | 43 | 655 | fix | 6 files | 456 hits in 5 files, all inside the exceptions |
| 3 | email, of which not personal (out of scope, reclassified after the first scan) | 39 | 190 | keep | 0 | 190 in 39 files |
| 3 | phone | 0 | 0 | n/a (no hits) | 0 | 0 |
| 3 | player_name | 0 | 0 | n/a (no hits) | 0 | 0 |
| 3 | guest_name | 0 | 0 | n/a (no hits) | 0 | 0 |
| 3 | credited_maintainer (presumed keep, not in the category total) | 20 | 39 | keep | 0 | 39 |
| 4 | security_record | 100 | 100 | keep | 0 | 100 |
| 4 | accepted_risk_id | 119 | 342 | keep | 0 | 342 |
| 4 | threat_model | 421 | 844 | keep | 0 | 844 |
| 4 | iam_posture | 27 | 86 | keep | 0 | 86 |
| 4 | support_ticket | 48 | 95 | keep | 0 | 84 |

The email rows overlap: a line can hold both a personal-shaped and a non-personal match, so the two hit counts
add to the first-scan 655 exactly. After the reclassification the personal-shaped matches read 465 hits in 9
files before the fix.

The support_ticket After figure is 11 lines lower than before because the category 1 fix rewrote two
local data file names to `local/<export-file>`. Category 4 itself was kept
untouched.

Category totals before the fix, from the scan: category 1, 227 files, 919 hits; category 2, 25 files, 66 hits;
category 3, 43 files, 655 hits; category 4, 543 files, 1,467 hits. After the fix: category 1 and 2, 0 files;
category 3, 5 files, 456 hits (all inside the named exception); category 4, 543 files, 1,456 hits.

## Counts per surface (D-16, D-17)

Before the fix, from the scan:

- `.planning/` files=2226 hits=3102 binary=5
- `CLAUDE.md` files=1 hits=5 binary=0
- `mockup/` files=1 hits=0 binary=0

After the fix:

- `.planning/` files=2226 hits=1908 binary=5
- `CLAUDE.md` files=1 hits=4 binary=0
- `mockup/` files=1 hits=0 binary=0

`CLAUDE.md` held one category 1 hit (the generic scratchpad path shape, which now reads `claude-<uid>`) and
category 4 hits that stay. `mockup/card-design-phase40.html` held none.

## HEAD only (D-06)

A fix or untrack changes HEAD only. Every earlier commit still holds the earlier text, and it is published
with the repository; nothing here removed anything from history.

## Applied changes (D-18)

- Files changed by the fix commit: 254 in total. Per category, as files rewritten: category 1, 233; category 2,
  24; category 3, 4. A file can change under more than one category.
- Category 1 also covers the dash-encoded form of the operator's project directory path that Claude Code puts in
  a memory path. No scan label matches it, so it was swept with the home prefix by hand (6 files beyond the
  227 the scan counted).
- Paths untracked: 0. No `.gitignore` change. No `ALLOW_ABSENT` or SCAN_FILES change in
  `scripts/__tests__/doc-links.test.sh` and no repointed citation: no disposition moved or removed a path.
- `bash scripts/__tests__/doc-links.test.sh` in a clean-checkout worktree: 7 passed, 0 failed.
  `bash scripts/__tests__/archive-policy.test.sh`: 11 passed, 0 failed.
- `python3 -I local/150-scan.py --check-dispositions local/150/dispositions.tsv`: categories 1, 2 and 3 fix
  with residual 0 outside the named exceptions, category 4 keep, exit 0.
- Archived VERIFICATION reports: 146 tracked, 20 list a changed file in `covered_files`, 12 were themselves
  edited, and 69 sit in a phase directory whose PLAN or SUMMARY changed (the v3 and v4 digests hash those too).
  None is under `.planning/phases/`, so none gates anything. They are not re-fingerprinted: an archived stale
  report is history, not debt (CLAUDE.md, "Verification fingerprints").

## Limitations

- Binary files are counted, not read: 5 under `.planning/`, 0 under `CLAUDE.md`, 0 under `mockup/`.
- Personal names are matched only from lists (the minors' names and the credited maintainer's name forms); a
  personal name in no list has no structural signature, so this scan does not claim to cover one.
- The opponent, venue, tournament and club lists come from the newest local export and, where it answered, the
  local database. Production data newer than that export and absent locally cannot be listed. The team's own
  name forms are v6.2 territory and were left to Plan 150-05.
- Category totals can overlap when a line matches labels in two categories.
- Counting is per line, not per match, so a line with two matches counts once for its label.

## Accepted, out of scope

The operator's commit author email appears in the author metadata of the repository's commits, so it becomes
public with the history. The operator accepts this. No author-email history rewrite will be done. The three
scanned surfaces carry that address as text in no file at HEAD. One file outside the scanned surfaces, under
`docs/`, also carried it as prose; the orchestrator replaced it with a generic description in a follow-up commit
during this phase, so no tracked file carries the address as text.
