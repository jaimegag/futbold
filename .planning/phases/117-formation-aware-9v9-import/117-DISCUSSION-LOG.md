# Phase 117: Formation-Aware 9v9 Import - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-07
**Phase:** 117-formation-aware-9v9-import
**Areas discussed:** Option choice (IMPT-17), 1-3-2-3 role map, Picker placement & visibility, Edge rules

---

## Option choice (IMPT-17)

| Option | Description | Selected |
|--------|-------------|----------|
| A. Picker, not stored | No schema change; re-import relies on re-picking | |
| B. Stored on match | Picker at import + `matches.formation` (V17); re-import defaults to stored | ✓ |
| C. On the tournament | Formation fixed per tournament, no picker | |
| D. Tournament default + override | Most flexible, most code | |

**User's choice:** B.
**Notes:** The operator confirmed the formation can vary from match to match within one 9v9
tournament, which rules out C. They asked to clarify before picking, then chose B.

Follow-ups:
- Backfill: 9v9 matches → `1-2-1-2-2-1`, the rest NULL (chosen) vs all NULL.
- Editing after import: re-import only (chosen) vs also editable on the match form.

---

## 1-3-2-3 role map

| Option | Description | Selected |
|--------|-------------|----------|
| As proposed | LF/RF→LW/RW, LB/RB/CM verbatim | |
| CM still → CDM | | |
| Let me describe it | | ✓ |

**User's choice:** Free text. SubTime's 1-3-2-3 uses GK; LB CB RB; LM RM for two side-by-side
central mids; LF CF RF. The operator leaned toward translating LM/RM → CM over introducing a new
label, and asked for Claude's opinion.
**Notes:** Claude agreed on CM and rejected LCM/RCM, since they sit at y=31 as advanced mids.
Claude raised the collision case: a player who played both LM and RM would hit D-116-05's 400.
The operator locked summing for that deliberate merge, with every other collision still a 400.

CF → ST scope: Claude first recommended applying it under 1-3-2-3 only, claiming that applying it
everywhere would change the default map. The operator questioned that, since CF has never appeared
elsewhere. Claude corrected itself (no observable change) and recommended Everywhere, which also
keeps a stray CF out of the stored codes. **Chosen: Everywhere.**

---

## Picker placement & visibility

| Question | Options | Selected |
|----------|---------|----------|
| Placement | Upload step / Preview step | Upload step |
| Visibility | Only for 9v9 / Always, disabled outside 9v9 | Only for 9v9 |
| Control | Select dropdown / Two-button toggle | Select dropdown |

---

## Edge rules

| Question | Options | Selected |
|----------|---------|----------|
| Formation on non-9v9 or unknown value | Reject 400 / Ignore | Reject 400 |
| Initial picker value | Stored value, else 1-2-1-2-2-1 / Always 1-2-1-2-2-1 | Stored value, else 1-2-1-2-2-1 |

---

## Claude's Discretion

Wire field name and type; formation representation; V17 SQL, type and constraint; whether to
write a migration IT; exposing formation on the match DTO; how attach mode resolves `squadSize`;
400 wording; browser-verification data.

## Deferred Ideas

- Show the formation on the match detail page.
- Edit the formation from the match form.
- A dedicated code for flat central midfielders.
