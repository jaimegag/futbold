# Phase 150: PUB-01 Sweep Record

This record holds labels and counts only. It never holds a commit id, the repository owner/name, the
origin URL or a served commit's content. The per-id rows stay in the untracked `local/150/sweep-raw.tsv`.

## Setup

- Tool: `python3 -I local/150-sweep.py` (untracked by design). Its request
  (`gh api repos/<slug>/commits/<sha> --silent`) and its 200 / 404-422 / error classification are copied
  verbatim from `local/136-probe.py` (D-01). `local/136-probe.py` was not edited (its sha256 was
  recorded before the run and read the same after), and it can no longer start: it reads the bare backup
  that Phase 136 deleted.
- Input: every old commit id in `local/136-commit-map` whose new id differs, de-duplicated, taken only
  after the map's sha256 matched the digest in `local/136/commit-map.sha256`.
- The 200 control is the remote `main` tip, read at run time with `git ls-remote`.
- Pacing: a 0.15 s gap between requests, and a rate-budget check before each pass.
- Nothing under `local/136/` was written.

## Sweep output

Output of `python3 -I local/150-sweep.py` (summary in `local/150/sweep-summary.txt`), copied verbatim.
Counts only.

```text
SWEEP: probed=3600 ok200=0 gone=3600 errors=0 controls=ok
```

No id came back as an error, so no second pass ran and there is no `SWEEP-RETRY` line.

## Controls

Before the pass, the remote `main` tip read 200 and an all-`f` id read 404 or 422, so the sweep is not
vacuous. The counts on the line sum to its probed total (0 + 3600 + 0 = 3600), and the probed total
equals the number of distinct differing old ids in the map.

## Split dropped (D-02)

The `tags`, `main`, `names` and `random` categories and the `PROBE-REMOTE` yes/no split that Phase 136
reported are not reported here. They came from the deleted backup's objects, and any 200 blocks the flip
whichever category it falls in.

## Reading

Clean: 0 of 3600 rewritten commit ids are fetchable on GitHub (PUB-01 met).
