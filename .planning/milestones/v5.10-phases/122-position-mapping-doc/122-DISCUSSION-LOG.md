# Phase 122: Position Mapping Doc - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-15
**Phase:** 122-position-mapping-doc
**Areas discussed:** Which rows each table lists, 11v11 table with no real export, Proving rows match the code, Audience and README placement

---

## Which rows each table lists

| Option | Description | Selected |
|--------|-------------|----------|
| Real columns + refused note | Real export's columns, plus "refused (400)" rows for labels the code refuses | ✓ |
| Real columns only | Refusals in prose only | |
| Every label the translator handles | Mirrors code, including unreachable cells | |

**User's choice:** Real columns + refused note (approved the 7v7 preview shape).

---

## 11v11 table with no real export

| Option | Description | Selected |
|--------|-------------|----------|
| Translator rules + caveat | Table from translator rules, flagged as unverified | |
| Placeholder only | State the rule, no table | |

**User's choice:** Free text, "Skip 11v11 table until we have a real 11v11 tournament".
**Notes:** This narrows DOC-27 and ROADMAP SC1 from four scenarios to three. Both were amended.

---

## Proving rows match the code

| Option | Description | Selected |
|--------|-------------|----------|
| One-time manual check | Row-by-row check recorded in SUMMARY, no new test | ✓ |
| Doc-vs-code test | Test parses doc tables against translate() | |
| Point the Javadoc at the doc | Manual check + Javadoc sync reminder | |

**User's choice:** One-time manual check.

---

## Audience and README placement

| Option | Description | Selected |
|--------|-------------|----------|
| Manager-facing, link on bullet | Plain tables + refusal fixes; link on Features bullet | ✓ |
| Manager-facing, new README section | Plus a short README section | |
| Developer-facing | D-ids and class names throughout | |

**User's choice:** Manager-facing, link on bullet.

---

## Claude's Discretion

- Doc headings and intro wording, whether refusal messages are quoted verbatim, and whether codes carry full names.

## Deferred Ideas

- 11v11 table, once a real 11v11 export exists (pairs with Phase 120's deferred 11v11 guard).
