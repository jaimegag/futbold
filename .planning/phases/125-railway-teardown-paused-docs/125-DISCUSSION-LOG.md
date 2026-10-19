# Phase 125: Railway Teardown & Paused Docs - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-19
**Phase:** 125-railway-teardown-paused-docs
**Areas discussed:** Script shape & name, Committed test scope, Custom-domain DNS cleanup, README & workflow 'paused' wording

---

## Script shape & name

| Option | Description | Selected |
|--------|-------------|----------|
| scripts/railway-teardown.sh | Matches the runbook name | ✓ (later superseded) |
| scripts/teardown-railway.sh | Verb-first | |
| Dry run by default | Needs --execute plus the typed name | ✓ (later superseded) |
| Real run by default, --dry-run flag | Typical CLI | |
| Name from the Railway CLI / hard-coded futbold-production | Source of the typed name | — |
| Fail loudly, print the manual gh command | Partial-failure handling | ✓ (later superseded) |

**User's choice on the name source:** "I don't have the railway CLI installed, we never used it for anything. I'm not going to install it now that we are planing to use Railway less."

Follow-up: how to delete the project without the CLI?

| Option | Description | Selected |
|--------|-------------|----------|
| Dashboard delete, drop the script | Runbook only; amend OPS-22 | ✓ |
| Dashboard delete, small gh-only script | Script removes the secret only | |
| Run the CLI via npx, no install | Keeps OPS-22; still needs a browser login | |

**Notes:** OPS-22 and ROADMAP SC2 amended. The earlier script answers are superseded.

## Committed test scope

Moot once the script was dropped. No committed test.

## Custom-domain DNS cleanup

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, a removal step in the runbook | Avoids subdomain takeover; restart re-adds | ✓ |
| Not needed, Cloud Run uses the same names | | |
| Not sure, have the runbook check first | | |

## README & workflow 'paused' wording

| Option | Description | Selected |
|--------|-------------|----------|
| Short paused section, drop the badge | | ✓ |
| Keep the section, add a paused banner | | |
| Rename workflow to "Railway CI/CD (paused)" + comment | | |
| Header comment only | | ✓ |
| Correct wrong claims + paused notes in other docs | | ✓ |
| Only the four OPS-23 files | | |

**Notes:** The user asked what "Actions UI / dropdown" meant. I explained that it is the GitHub Actions tab
sidebar label that comes from `name:`. The user then chose a header comment only.

## Claude's Discretion

- Runbook prose, step ordering, and paused-note wording.

## Deferred Ideas

None.
