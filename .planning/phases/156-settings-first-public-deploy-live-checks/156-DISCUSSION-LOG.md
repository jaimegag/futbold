# Phase 156: Settings, First Public Deploy & Live Checks - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-27
**Phase:** 156-Settings, First Public Deploy & Live Checks
**Areas discussed:** Live passwords, Deploy and log audit, Player link test, Login lock test, Timing

---

## Live passwords

| Option | Description | Selected |
|--------|-------------|----------|
| Check, replace if weak | A local script reads each password unseen and prints pass or fail for length and repository matches | |
| Replace both now | Set two new generated passwords before the deploy | |
| I check them myself | The operator looks at both and answers pass or replace; nothing searches the history | ✓ |

**User's choice:** I check them myself
**Notes:** Asked twice. The first answer was that nothing is in Google Secret Manager. A names-only read of
the live service showed that both passwords are there, and the question was asked again in plainer words.

---

## Deploy and log audit

| Option | Description | Selected |
|--------|-------------|----------|
| Push, deploy, delete on leak | One yes covers all three; a second deploy needs a new yes | ✓ |
| Push and deploy only | Stop and ask before deleting a leaking run | |
| Separate yes for each step | Approve push, deploy and deletion one at a time | |

**User's choice:** Push, deploy, delete on leak

| Option | Description | Selected |
|--------|-------------|----------|
| Audit, diagnose, ask again | A failed run is audited and diagnosed, then the operator is asked before another | ✓ |
| One automatic retry if infrastructure | One more run without asking when the log is clean and the banner says INFRASTRUCTURE | |

**User's choice:** Audit, diagnose, ask again

---

## Player link test

| Option | Description | Selected |
|--------|-------------|----------|
| One with no shared link | Nobody loses access; one unshared link is left behind | ✓ |
| One whose link is shared | The holder loses access until the new link is sent | |
| A temporary test player | Added to the live roster and deleted afterwards | |

**User's choice:** One with no shared link

---

## Login lock test

| Option | Description | Selected |
|--------|-------------|----------|
| Mac locked, phone logs in | Claude sends the wrong logins from the Mac, some with a faked address; the operator logs in by phone on mobile data | ✓ |
| Phone locked, Mac logs in | Wifi stays usable, faked address not tested | |
| You do both sides | No scripted requests, faked address not tested | |

**User's choice:** Mac locked, phone logs in

---

## Timing

| Option | Description | Selected |
|--------|-------------|----------|
| Whenever I approve it | No fixed window | ✓ |
| Not on match days | No approval request on a Saturday or Sunday | |

**User's choice:** Whenever I approve it

---

## Claude's Discretion

- The plan split, the exact commands, reuse of the existing log-check tool, and checkpoint wording.

## Deferred Ideas

- A way to remove a player link without creating a new one.
