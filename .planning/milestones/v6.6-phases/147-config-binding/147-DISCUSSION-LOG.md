# Phase 147: Config Binding - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-13
**Phase:** 147-config-binding
**Areas discussed:** Missing-secret behavior, Record layout, Proving 'every key read', R2 check placement

Scout finding raised before the questions: Spring's `Binder` keeps an unresolvable placeholder as
literal text where `@Value` fails. A plain move would let prod boot on a literal
`${MANAGER_USERNAME}`, and would make "no R2 vars set" look like all five are set, because
`application-prod.yml`'s `app.r2.*` lines have no `:` default.

---

## Missing-secret behavior

**Prod secrets**

| Option | Description | Selected |
|--------|-------------|----------|
| Validate in records | Reject blank or unresolved `${...}`; startup fails naming the key; regression test | ✓ |
| Blank check only | `@NotBlank` only; misses the literal-placeholder case | |
| Accept the change | Rely on deploy setting secrets; record as named residual | |

**Prod R2**

| Option | Description | Selected |
|--------|-------------|----------|
| Delete prod's r2 block | Base yml already maps all five with empty defaults; zero vars means local storage | ✓ |
| Add `:` defaults in prod | Same result, duplicated lines | |
| Require R2 in prod | Changes documented "R2 optional" behavior | |

**User's choice:** Validate in records, and delete prod's r2 block.

---

## Record layout

**Layout**

| Option | Description | Selected |
|--------|-------------|----------|
| Per concern | R2Properties, UploadProperties, security record(s) beside consumers | ✓ |
| One `app` record | AppProperties with nested r2/upload/allowedOrigin + manager/viewer records | |
| You decide | Planner picks | |

**Origin type**

| Option | Description | Selected |
|--------|-------------|----------|
| Bind as List | Native comma splitting; values byte-identical | ✓ |
| Keep String + split | Smallest change | |

**User's choice:** Per concern, and bind the origin as a List.
**Notes (added when writing CONTEXT):** a `@ConfigurationProperties` record binds one prefix, so
the "security record" becomes two or three small records (`manager`, `viewer`, `app.allowed-origin`).
Their split within `config/` is left to the planner.

---

## Proving 'every key read'

| Option | Description | Selected |
|--------|-------------|----------|
| One-time audit | Key-by-key table in VERIFICATION; no new guard (rules 1, 5) | ✓ |
| Add a test | New guard; needs a reason under calibration rules | |

**User's choice:** One-time audit.

---

## R2 check placement

| Option | Description | Selected |
|--------|-------------|----------|
| Record constructor | Same ISE at binding; `isActive()`; test asserts root-cause message | ✓ |
| Keep it in StorageConfig | Check stays in `afterSingletonsInstantiated` | |
| You decide | Planner picks | |

**User's choice:** Record constructor.

---

## Claude's Discretion

- Validation mechanism (jakarta `@Validated` vs compact constructor), the package and default of
  `UploadProperties`, `@EnableConfigurationProperties` vs `@ConfigurationPropertiesScan`, viewer
  placeholder handling, and the configuration processor (leaning no).

## Deferred Ideas

- A half-set viewer failing startup: offered at the close, not taken up.
