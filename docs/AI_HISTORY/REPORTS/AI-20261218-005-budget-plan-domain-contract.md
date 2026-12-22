---
ID: AI-20261218-005-budget-plan-domain-contract
AI: Copilot
Session: 6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Date: 2026-12-18
Branch: main
Commit: None (uncommitted)
Author: Copilot
---

# Task

BudgetPlan Domain Contract Design

## Objective

Define a proposed domain contract and implementation boundaries for a future BudgetPlan, based on the current Domain, Budget Radar read flow, and prior Budget Planning reviews. This is a design document only.

## Summary

No source code modified.

Proposed BudgetPlan as a user-owned Aggregate Root for one explicit total cap and persisted period boundaries. Transactions, FixedCommitments, and Goals remain independently owned sources; a BudgetPlan read may query their data but must not take ownership of it. The period basis, money precision/currency, plan status transitions, and uniqueness policy remain product decisions.

## Git Summary

- Files Changed: 3
- Files Added: 1
- Files Deleted: 0
- Insertions: Not available
- Deletions: Not available

## Files Added

- `docs/AI_HISTORY/REPORTS/AI-20261218-005-budget-plan-domain-contract.md` — proposed aggregate boundary, model contract, relationships, and implementation sequence.

## Files Modified

- `docs/AI_HISTORY/INDEX.md` — indexes this report.
- `docs/AI_HISTORY/AI_SESSION.md` — records the domain-contract design stage and remaining decisions.

## Files Deleted

None.

## DTO Changes

None. The report proposes future read-contract responsibilities only.

## API Changes

None. No endpoint was created or changed.

## Repository Changes

None. No repository was created or changed.

## Service Changes

None. No application service was created or changed.

## Controller Changes

None.

## UI Changes

None.

## Database Changes

None. No entity or migration was created.

## Tests

Not run (reason: documentation-only domain contract design; no test is required).

Trace: Skipped (no program files changed).

## Risks

This contract is a proposal, not product approval. The worktree contains pre-existing uncommitted Budget Radar changes; this task did not modify them. Graphify returned a truncated broad query, so domain and read-flow facts were checked against the requested source files. No files were staged or committed.

## Next Suggested Step

Approve the canonical period and persisted amount/currency policy, decide plan uniqueness and lifecycle transitions, then translate this contract into a focused implementation plan before adding an Entity or migration.

# 1. BudgetPlan Aggregate Boundary

## Aggregate Root

**Proposal: `BudgetPlan` is an Aggregate Root** for the first Budget Planning release, provided the approved purpose remains a user-authored total spending cap for one period. The root owns the invariants for that cap and its period, and becomes the consistency boundary for any future child allocations.

This is a proposed design boundary, not a product decision or implementation.

### Owner

- `UserId` identifies the authenticated user who owns the plan.
- The Application layer must resolve the owner from the authenticated identity; it must not trust an arbitrary owner ID supplied by the client.
- Any future Category, Goal, or settlement reference must be validated as belonging to the same user.

### Identity

- Proposed identity: server-generated `Guid Id`, consistent with `FixedCommitment`, `Category`, and `SystemSetting`.
- Do not use a date or period as the entity identity. Period uniqueness is a separate business constraint.
- Whether a user may have only one plan for a given period, and whether overlapping periods are allowed, remain product decisions.

### Lifecycle

The model needs a `Status` if plans can be closed or otherwise leave the editable state. A minimal proposal is `Active` and `Closed`; a `Draft` state is needed only if users must save an incomplete plan before activating it. Exact status names, allowed transitions, and whether a started period remains editable are **not frozen** by this document.

The status must not imply that actual transactions are blocked. A plan is a target for comparison, not transaction authorization.

### Transaction Boundary

- Create/update/close commands operate on the BudgetPlan and, if introduced, its bounded child allocations in one aggregate transaction.
- A plan write does not create, update, or delete Transaction, FixedCommitment, Goal, Category, or SystemSetting records.
- Actual spending is queried separately and is not copied into the aggregate.
- A database uniqueness constraint for `(UserId, period)` is appropriate only after the product approves a canonical period and one-plan-per-period rule.

### Included and Excluded Data

**Included in BudgetPlan:**

- `BudgetPeriod`: the resolved period boundaries used by this plan.
- `TotalBudgetAmount`: the explicit user-entered cap.
- Identity, owner, lifecycle status, and audit timestamps.

**Not included in the MVP aggregate:**

- **Transaction:** high-volume historical facts with their own lifecycle, category, account, and soft-delete behavior. The BudgetPlan read flow queries eligible transactions; it does not own or embed them.
- **FixedCommitment:** a recurring monthly obligation with its own start/end months and optional due day. Copying it into every plan would duplicate its source of truth and still would not represent payment occurrences.
- **Goal:** owns its target, progress, type, status, and optional target month. A period plan must not copy or control Goal progress. Goal reservations, if later approved, should reference a Goal and store only a period-specific reservation amount.

The cap's exact treatment of fixed-commitment payments, Goal Purchases, transfers, and uncategorized transactions requires explicit attribution rules. Until approved, do not subtract a commitment or Goal amount from `TotalBudgetAmount` and call the result disposable funds.

# 2. Domain Model Contract

## BudgetPlan

Proposed logical shape:

```text
BudgetPlan
{
    Id: Guid,
    UserId: Guid,
    Period: BudgetPeriod,
    TotalBudgetAmount: decimal,
    Status: BudgetPlanStatus,
    CreatedAtUtc: DateTime,
    UpdatedAtUtc: DateTime
}
```

| Member | Contract |
|---|---|
| `Id` | Server-generated stable identity. |
| `UserId` | Required owner; immutable after creation. |
| `Period` | Required value object containing the exact start and end dates used for this plan. |
| `TotalBudgetAmount` | Explicit user-entered spending cap; it is not inferred from actual income, Goal progress, commitments, or `AllocationRatio`. Must be non-negative. Whether zero means a deliberate zero cap or is disallowed must be decided before implementation. |
| `Status` | Required lifecycle marker. `Active`/`Closed` is a minimal proposal; `Draft` and transition/edit rules remain open. |
| `CreatedAtUtc` | UTC audit timestamp set at creation. |
| `UpdatedAtUtc` | UTC audit timestamp updated on successful plan changes. |

`decimal` is used above to show the logical amount, not to settle storage precision. The existing `Money.cs` currently contains only a placeholder `Class1`, not a usable monetary Value Object. Existing `Transaction.Amount` is decimal and `SystemSetting.AllocationRatio` is a percentage Value Object; neither establishes currency, precision, or rounding policy for BudgetPlan. Decide those policies before implementing the amount field. Do not reuse `AllocationRatio` as a budget amount.

## BudgetPeriod Value Object

Proposed shape:

```text
BudgetPeriod
{
    StartDate: DateOnly,
    EndDate: DateOnly
}
```

Contract rules:

- Both dates are required, valid, and not `default`.
- Boundaries are inclusive.
- `StartDate <= EndDate`; a reversed or empty period is rejected.
- `BudgetPeriod` represents resolved dates, not a live reference to `SystemSetting.Payday`.
- Once a plan is created, changing Payday must not silently shift its stored boundaries.
- Do not require month-start/month-end dates in the Value Object: Payday Cycle periods can cross months. A Calendar Month factory may enforce calendar boundaries if that basis is approved.
- Whether different plans may overlap, and whether a period can be edited after activation, remain open.

The current `BudgetRadarService` has a private nested `BudgetPeriod` record for query calculation. That helper is not a Domain Value Object and currently also carries a payroll-month key. The future Domain `BudgetPeriod` should represent the plan's own validated date range; it should not absorb repository-specific query keys.

## AllocationAmount Value Object

**Defer for the total-cap MVP.** A separate `AllocationAmount` adds no invariant beyond the plan amount while BudgetPlan has only one total. First settle the shared currency/precision policy and the total amount's non-negative rule.

Introduce a dedicated allocation amount only if a future `BudgetAllocation` needs distinct invariants, such as a non-negative per-category value, precision rules, or aggregate sum constraints. Do not add a generic Value Object solely to anticipate future types. Reassess using a shared `Money` Value Object only after the existing placeholder is replaced by an approved monetary contract.

# 3. Relationship Mapping

| Existing concept | Relationship from BudgetPlan | Ownership and boundary |
|---|---|---|
| **Transaction** | Query dependency for actual income/expense comparisons; no aggregate reference or embedded collection in the MVP. | Transaction remains the source of actual activity and is owned by its `UserId`. Reads are filtered by owner, type, date range, and approved budget-attribution rules. Current Radar separately aggregates Goal Purchase and Living expenses; preserve those semantics until a new plan attribution rule is approved. |
| **FixedCommitment** | Query dependency only when a read needs to display or analyze recurring obligations; not copied into the plan. | FixedCommitment remains independently user-owned and month-effective. Current Radar selects commitments using a payroll-period month key; its monthly schedule is not an exact occurrence or payment record. Do not treat it as an actual transaction. |
| **Goal** | No direct relationship for the total-cap MVP. A future GoalReservation may reference `GoalId`; Goal Purchase transactions remain actual Transaction facts. | Goal retains ownership of target/current amount, type, status, and target month. `CurrentAmount` and `TargetAmount - CurrentAmount` are not period reservations. Any future Goal reference requires same-user validation. |
| **Category** | No relationship for the total-cap MVP. A future BudgetAllocation may reference `CategoryId`. | Category remains user-owned and defines bucket and transaction capability, not a spending limit. Validate same-user ownership and expense support before attaching an allocation. Define behavior for category edits/deletion and reclassification. |
| **SystemSetting** | Period resolution input only if Payday Cycle is approved; no owned entity relationship. | `Payday` is mutable user configuration. Resolve the dates when a plan is created and persist those dates. `AllocationRatio` describes asset proportions and is not a cap. Do not copy all settings into BudgetPlan. |

The aggregate must not hold a transaction history or navigational collections of all related records. Application read orchestration composes plan data with query results and returns a read model.

# 4. Budget Period Decision

The Product Decision Matrix and current implementation establish different compatibility strengths; they do not make a final product choice.

| Option | Domain complexity | User understanding | Existing-system compatibility |
|---|---|---|---|
| **A. Payday Cycle** | Medium. Resolve cycle boundaries, snapshot them per plan, and define the effect of Payday changes. FixedCommitment activation remains month-based, so mapping a payday-spanning cycle to active commitments needs a rule. | Natural for “本期” and payday cash-flow planning; less familiar for standard monthly category budgets because a period can span two months. | High with current Radar: `BudgetRadarService` calculates the current Payday cycle from `SystemSetting.Payday`, and transactions are queried by its date bounds. `FixedCommitment` and `Goal.TargetMonth` still use calendar-month semantics. |
| **B. Calendar Month** | Low-medium. Stable first-to-last day boundaries; decide only how edits and partial first/last plan periods work. | Familiar for monthly bills, reports, and category planning. | Medium-low with current Radar: requires changing or separately adapting the existing payday-cycle read. High alignment with Goal target months and FixedCommitment start/end months. |

**MVP recommendation (not a decision):** use one canonical period. Payday Cycle has the least disruption to the current BudgetRadar “本期” query and UI, so it is the provisional compatibility recommendation. Calendar Month may be the better product choice if monthly reporting and Goal alignment are primary. A final choice requires product approval.

Whichever option is approved, persist `StartDate` and `EndDate` on each plan. Do not implement Dual Period as two overlapping authoritative plans in this contract. A future second view should be a reporting projection unless the product explicitly defines separate plans and reconciliation rules.

# 5. Future Extension Boundary

## BudgetAllocation

- Add only after category-level budgets are approved.
- Prefer a bounded child of BudgetPlan if category allocations must obey plan-wide invariants, such as the provisional rule that allocation totals cannot exceed the total cap.
- Store a Category reference and allocation amount; do not copy Category name, bucket, or ownership.
- Validate category ownership and expense capability in the Application layer using an authoritative category query.
- Define category deletion/reclassification and unallocated remainder semantics before relying on historical comparisons.

## PlannedExpense

- Keep outside the MVP BudgetPlan aggregate as a separate future concept for a one-off future expense with its own lifecycle.
- Do not use it to duplicate recurring FixedCommitment obligations.
- Require explicit settlement links to actual expense transactions; never infer a match from note, date, category, or amount.
- Decide partial-payment cardinality, refund/edit/soft-delete behavior, and double-count prevention before adding any read calculation.
- If an approved product rule requires all planned entries to be atomically constrained by the plan cap, revisit whether a bounded plan child is needed; do not assume that boundary now.

## GoalReservation

- Add only after period and cap semantics are approved and the product defines eligible Goal types and settlement behavior.
- Reference an owned Goal; store the period reservation, not copied Goal progress or target data.
- Decide whether it is a BudgetPlan child or a separate aggregate based on lifecycle, reuse across periods, and atomicity needs.
- Reconcile Goal deposits/Purchases with reservations explicitly; never infer an amount from the Goal target gap.

These are extension seams, not current requirements. Do not introduce entities, relationships, enums, or migrations for them in the BudgetPlan total-cap MVP.

# 6. Application Layer Impact

Future responsibilities, not implementation instructions:

| Layer | Possible responsibility |
|---|---|
| **Application Service** | `BudgetPlanCommandService` (name illustrative) creates/updates/closes a plan, enforces authenticated ownership and period policy, and coordinates any child allocation invariants. A read orchestration service combines a plan with actual transaction summaries without making the Domain entity query its own history. |
| **Repository** | `IBudgetPlanRepository` loads/saves a plan by owner and identity/period. Add uniqueness enforcement only after one-plan-per-period semantics are approved. Transaction, FixedCommitment, Goal, and Category reads remain with their current repositories or focused query interfaces. |
| **Read Model** | Expose distinct configured cap, actual eligible spend, and remaining-vs-cap values. Keep `null`/not-configured distinct from an explicitly configured zero; do not call the cap “disposable” or “safe-to-spend.” |
| **DTO** | A plan read DTO should clearly distinguish period boundaries, plan amount, actual amount, and variance. Do not redefine legacy `BudgetRadarReadDto` or `BudgetSnapshot` fields. If the combined contract cannot preserve old meanings additively, version the API deliberately. |
| **API** | Preserve existing Budget Radar semantics. The prior read-contract proposal favors an additive extension to `/api/budget/radar`; create a separate V4 route only if the product approves a distinct lifecycle or breaking semantic boundary. No endpoint is specified as approved by this domain contract. |

# 7. Migration Strategy

The following phases describe a future sequence only. No code, schema, or migration is part of this task.

| Phase | Scope | Gate |
|---|---|---|
| **Phase 0 — Domain contract** | Approve the Aggregate Root boundary, one canonical period, amount/currency precision, cap meaning, lifecycle, no-plan semantics, and plan uniqueness/edit rules. | Product and technical contract review complete. |
| **Phase 1 — BudgetPlan Entity** | Implement the minimal entity and `BudgetPeriod` validation; add only approved amount and status invariants. Keep Transaction, FixedCommitment, Goal, and Category outside the aggregate. | Phase 0 decisions are frozen. |
| **Phase 2 — Repository** | Add persistence mapping and repository operations for owner-scoped create/load/update. Add database constraints/migration only for approved uniqueness and schema rules. | Entity contract and persistence constraints are agreed; migration reviewed separately. |
| **Phase 3 — Read API** | Add plan-vs-actual read orchestration, read model/DTO, and an additive or intentionally versioned API without changing legacy field meanings. | Actual-spend inclusion and response semantics are approved. |
| **Phase 4 — UI** | Add plan create/edit and period-vs-actual presentation with explicit unconfigured and over-cap states. Invalidate affected queries after successful mutations. | API contract and user-facing language are verified. |

## Current Domain Evidence

- `Goal` owns `TargetAmount`, `CurrentAmount`, `GoalType`, `Status`, and optional first-of-month `TargetMonth`; deposits and purchase completion change Goal-owned state.
- `FixedCommitment` owns a positive `MonthlyAmount`, first-of-month start/end bounds, and optional `DueDay`.
- `Transaction` is user-owned actual activity with type, amount, date, optional Category and Goal links, and soft-delete state.
- `Category` is user-owned and defines bucket type plus expense/income support; it does not define a spending cap.
- `SystemSetting` owns `Payday` and `AllocationRatio`. Payday validates to 1–31; `AllocationRatio` is a percentage distribution whose values must total 100.
- `BudgetSnapshot` calculates legacy Radar values from actual period income, fixed commitments, and Living expenses. It is not a stored user plan and must not be reinterpreted as BudgetPlan.
- `BudgetRadarService` resolves a Payday Cycle; `BudgetRadarQueryRepository` aggregates actual expenses over the resolved dates and separates Goal Purchase data from Living expense summaries.
- Domain enums describe transactions, Goals, commitments, categories, and accounts; there is no BudgetPlan lifecycle enum today.
