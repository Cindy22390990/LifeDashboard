---
ID: AI-20261218-006-budget-plan-implementation-design
AI: Copilot
Session: 6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Date: 2026-12-21
Branch: main
Commit: None (uncommitted)
Author: Copilot
---

# Task

BudgetPlan Implementation Design

## Objective

Design the proposed BudgetPlan entity, persistence, repository, service, and Budget Radar read integration before implementation. This task is documentation-only; no production code or migration is to be changed.

## Summary

No source code modified.

Proposed a minimal user-owned BudgetPlan with required dates, explicit total cap, status, and audit timestamps. The design follows the existing direct entity properties, DbContext Fluent mapping, Application repository interface / Infrastructure implementation split, and reversible EF Core migration style. Period choice, status transitions, money policy, and overlap semantics remain unresolved.

## Git Summary

- Files Changed: 3
- Files Added: 1
- Files Deleted: 0
- Insertions: Not available
- Deletions: Not available

## Files Added

- `docs/AI_HISTORY/REPORTS/AI-20261218-006-budget-plan-implementation-design.md` — implementation design for BudgetPlan, persistence, application boundaries, and risks.

## Files Modified

- `docs/AI_HISTORY/INDEX.md` — indexes this report using the task date.
- `docs/AI_HISTORY/AI_SESSION.md` — records the implementation-design stage and pending decisions.

## Files Deleted

None.

## DTO Changes

None. Read-model and DTO integration is described only.

## API Changes

None. No endpoint was added or changed.

## Repository Changes

None. The repository contract is proposed only.

## Service Changes

None. Application service responsibilities are proposed only.

## Controller Changes

None.

## UI Changes

None.

## Database Changes

None. No table or migration was created.

## Tests

Not run (reason: documentation-only design; no tests are required).

Trace: Skipped (no program files changed).

## Risks

The period basis, plan overlap policy, amount precision/currency, zero-cap meaning, and state transitions are not approved. A unique index on identical period boundaries would not prevent different overlapping ranges. The worktree contains pre-existing uncommitted Budget Radar changes; this task did not modify them. No files were staged or committed.

## Next Suggested Step

Approve the canonical period, money precision, overlap/uniqueness policy, and Draft/Active/Completed/Cancelled transition rules. Then create an implementation task for the Entity and mapping before generating a migration.

# 1. Entity Design

## Proposed BudgetPlan Shape

```text
BudgetPlan
{
    Id: Guid,
    UserId: Guid,
    StartDate: DateOnly,
    EndDate: DateOnly,
    TotalBudgetAmount: decimal,
    Status: BudgetPlanStatus,
    CreatedAt: DateTime,
    UpdatedAt: DateTime
}
```

| Field | Classification | Proposed contract |
|---|---|---|
| `Id` | Required; generated | Server-generated `Guid`, consistent with `FixedCommitment`, `Category`, and `SystemSetting`. |
| `UserId` | Required | Immutable owner; derive from authenticated identity in the Application layer, not from an untrusted request body. |
| `StartDate` | Required | Inclusive start date of the stored plan period; cannot be `default`. |
| `EndDate` | Required | Inclusive end date; cannot be `default` and cannot precede `StartDate`. |
| `TotalBudgetAmount` | Required | Explicit user-entered cap; it is not derived from income, current spending, Goal progress, or commitments. Must be non-negative. Whether zero is valid or means an explicit zero cap needs product approval. |
| `Status` | Required | Defined lifecycle enum. Valid transitions are specified in Section 2; enum names alone do not authorize arbitrary state changes. |
| `CreatedAt` | Required; generated | UTC timestamp created by the domain/entity creation path. Existing code mixes `CreatedAt` and `CreatedAtUtc` naming; choose and document one convention before implementation. |
| `UpdatedAt` | Required; generated | UTC timestamp initialized at creation and updated only when a successful domain change occurs. Align naming with the chosen audit convention. |

No optional fields are proposed for this MVP shape. There are no derived persisted fields: remaining budget and variance are read calculations, not stored entity state. `Status` must not be derived by comparing dates alone because a user may explicitly cancel a plan and date boundaries can be affected by product policy.

There is no shared `Entity` or auditable base class in the reviewed Domain. Existing entities declare identity and timestamps directly and inconsistently (`CreatedAt`, `CreatedAtUtc`, or no timestamps). Do not introduce a generic base class solely for this feature; either follow the closest local convention or make a separately scoped architecture decision.

## Collections Explicitly Excluded

Do not add `Transaction`, `Goal`, or `FixedCommitment` collections to `BudgetPlan`.

- Transactions are actual ledger records with separate ownership, category/account associations, date, and soft-delete lifecycle. They should be queried for the period read, not loaded into a plan aggregate.
- Goals own their targets, progress, and status independently. A future GoalReservation is a separate period-specific concept.
- FixedCommitments are recurring monthly obligations with their own effective dates and due day. Copying them into every plan creates duplicate sources of truth and does not model individual payment occurrences.

# 2. Status State Machine

Proposed states to evaluate:

```text
Draft → Active → Completed
  └────→ Cancelled
           ↑
Active ────┘
```

Suggested transition table:

| From | To | Proposal |
|---|---|---|
| `Draft` | `Active` | Activate after required period and cap values are valid. |
| `Draft` | `Cancelled` | Allow cancellation of a plan that was prepared but never activated. |
| `Active` | `Completed` | Complete after the period has ended and the plan is explicitly finalized, or by a documented close operation. Avoid silently completing solely on a background date check if users can edit/confirm closeout. |
| `Active` | `Cancelled` | Allow only under an approved policy (for example, before the period begins, or when replacing a plan); define the treatment of actual spend already recorded in the period. |
| `Completed` | Any | No transition proposed. Reopening or correcting a completed plan requires an explicit product rule and audit behavior. |
| `Cancelled` | Any | No transition proposed. Re-creation should normally create a new plan rather than silently reactivate the cancelled record. |

The full four-state enum is **not yet justified as final**:

- `Draft` is useful only if incomplete plans must be persisted. If creation always requires valid dates and a cap, the plan could be created directly as `Active`.
- `Active` is needed to distinguish a plan currently being used for comparison from a draft, closed, or cancelled record.
- `Completed` is useful for period history and user-confirmed closeout, but automatic completion timing and editability need a rule.
- `Cancelled` is useful to retain an audit record for a plan intentionally abandoned. Define whether cancelling an active plan is permitted and how it affects reporting.

Before implementation, approve whether Draft is persisted, which actor completes a plan, whether Completed is immutable, and the legal cancellation window. Never make these statuses block or reject Transaction writes.

# 3. Database Design

Proposed SQL Server-oriented `BudgetPlans` table:

| Column | Type | Nullable | Index |
|---|---|---:|---|
| `Id` | `uniqueidentifier` | No | Primary key |
| `UserId` | `uniqueidentifier` | No | Foreign key; included in owner/period index |
| `StartDate` | `date` | No | Included in owner/period index |
| `EndDate` | `date` | No | Included in owner/period index |
| `TotalBudgetAmount` | `decimal(18,2)` (provisional) | No | None |
| `Status` | `int` | No | No standalone index initially |
| `CreatedAt` | `datetime2` | No | None |
| `UpdatedAt` | `datetime2` | No | None |

`decimal(18,2)` matches existing EF precision for transaction amounts, Goal amounts, account balances, and FixedCommitment monthly amounts. It is a compatibility proposal, not a confirmed currency policy; establish currency, scale, and rounding rules before freezing the schema. `Status` as `int` follows the current enum mapping pattern.

## Keys and Constraints

- **Primary key:** `Id`.
- **Foreign key:** `UserId` → `Users.Id`, required. Recommend `ON DELETE RESTRICT`, matching Category, Goal, and FixedCommitment ownership relations; do not cascade-delete a user's plan history without an explicit retention decision.
- **Unique constraint proposal:** `(UserId, StartDate, EndDate)` if the product confirms that one user cannot create duplicate plans for exactly the same boundaries.
- This exact-period uniqueness constraint **does not prevent overlapping periods** such as `[May 1, May 31]` and `[May 15, June 14]`. If overlap is forbidden, an ordinary unique index cannot enforce the interval exclusion rule. The Application/domain path needs validation plus a concurrency-safe persistence strategy; decide that policy explicitly.
- If overlapping plans are allowed, define which plan is used for a date and how the read API selects it. Do not rely on arbitrary “first active plan” behavior.

The proposed unique index also supports lookup by user and exact period. An additional `(UserId, Status, StartDate, EndDate)` index may help an active-plan query but should be added only after the actual query is known; avoid redundant indexes before measuring.

# 4. EF Core Mapping Design

Current persistence mapping is configured inline in `LifeDashboardDbContext.OnModelCreating` using `modelBuilder.Entity<T>(...)`. No production `IEntityTypeConfiguration<T>` classes or `ApplyConfigurationsFromAssembly` call were found. Follow the existing inline style for a focused first implementation; extracting configurations would be a separate refactor.

Proposed mapping responsibilities:

- `HasKey(plan => plan.Id)`.
- Mark `UserId`, `StartDate`, `EndDate`, `TotalBudgetAmount`, `Status`, `CreatedAt`, and `UpdatedAt` required.
- Configure `TotalBudgetAmount.HasPrecision(18, 2)` only after the amount policy is approved.
- Configure `Status` as required integer enum storage, consistent with current enums.
- Configure `HasOne<User>().WithMany().HasForeignKey(plan => plan.UserId).OnDelete(DeleteBehavior.Restrict)`, following the current Category/Goal/FixedCommitment mapping.
- Configure the exact-period unique index on `{ UserId, StartDate, EndDate }` only if that rule is approved; otherwise use a non-unique lookup index.
- Do not configure navigation collections for Transaction, Goal, or FixedCommitment.
- If a `BudgetPeriod` owned/value-object mapping is chosen later, ensure the physical columns still match the proposed `StartDate` and `EndDate` contract. The requested entity shape here uses direct date properties, so no owned type is required for this design.

The current DbContext uses a global soft-delete query filter for Transaction; BudgetPlan has no proposed soft-delete field. Cancellation is a domain status, not deletion.

# 5. Repository Contract

Proposed Application-layer interface (signatures illustrative):

```text
IBudgetPlanRepository
    Task<BudgetPlan?> GetByIdAsync(Guid id, Guid userId, CancellationToken cancellationToken)
    Task<BudgetPlan?> GetByPeriodAsync(Guid userId, DateOnly startDate, DateOnly endDate, CancellationToken cancellationToken)
    Task<IReadOnlyList<BudgetPlan>> GetByRangeAsync(Guid userId, DateOnly startDate, DateOnly endDate, CancellationToken cancellationToken)
    Task<BudgetPlan?> GetActiveAsync(Guid userId, DateOnly asOfDate, CancellationToken cancellationToken)
    Task AddAsync(BudgetPlan plan, CancellationToken cancellationToken)
    Task SaveChangesAsync(CancellationToken cancellationToken)
```

| Method | Purpose |
|---|---|
| `GetByIdAsync` | Load only a plan owned by the requested user; avoid leaking another user's plan. |
| `GetByPeriodAsync` | Find a plan with exact approved boundaries and support duplicate prevention/update flows. |
| `GetByRangeAsync` | Read historical or overlapping candidates for a requested date range; include only if the product/API needs period navigation. |
| `GetActiveAsync` | Find the active plan containing `asOfDate`; only unambiguous if overlapping active plans are prohibited or selection semantics are defined. |
| `AddAsync` | Track a new domain entity for persistence. |
| `SaveChangesAsync` | Persist the unit of work using the current repository pattern, or delegate to the project's chosen UnitOfWork convention. |

Existing repository patterns are not fully uniform: GoalRepository uses cancellation tokens, `AddAsync`, and `SaveChangesAsync`; FixedCommitmentRepository has no cancellation tokens and separate Add/Remove/Save methods. Prefer cancellation-aware owner-scoped methods for a new contract, but do not perform a broad repository refactor as part of this feature.

An `UpdateAsync` method is not necessarily needed with EF Core tracked entities: load by owner, invoke a domain method, then save. If the project chooses detached updates, define concurrency behavior before adding an update method. Repository methods should not calculate remaining budget or aggregate transactions; those are query/read responsibilities.

# 6. Application Service Design

Proposed `BudgetPlanService` responsibilities:

- Create a plan after validating authenticated owner, period boundaries, amount policy, duplicate/overlap policy, and initial status.
- Activate a valid Draft plan if Draft persistence is approved.
- Update editable plan fields using domain methods; reject edits to immutable states according to approved lifecycle rules.
- Load and save through `IBudgetPlanRepository`, handling expected duplicate/concurrency outcomes explicitly.
- Keep authorization and same-user checks at the Application boundary.

Do **not** make this command service:

- Calculate Transaction aggregates.
- Calculate remaining budget or variance.
- Analyze spending patterns or produce forecast/safe-to-spend values.
- Mutate Transaction, Goal, FixedCommitment, Category, or SystemSetting.

Those responsibilities belong in a read/query orchestration path that composes BudgetPlan with actual read data. If a separate read service is needed, keep its purpose distinct from the plan command service.

# 7. Read Model Integration

Current Budget Radar flow:

```text
Transaction + FixedCommitment + SystemSetting
    → BudgetRadarService
    → BudgetRadarAssembler
    → BudgetRadarReadModel(BudgetSnapshot, active commitments, uncategorized count)
    → BudgetRadarReadDto
```

The service resolves a Payday Cycle using `SystemSetting.Payday`, queries recorded income, eligible expense summaries, Goal Purchase aggregates, and active FixedCommitments. `BudgetSnapshot` computes current legacy Radar fields. These current values represent recorded data and existing calculations; they are not a persisted user BudgetPlan.

Proposed future composition:

```text
BudgetPlan (configured cap and dates)
                  +
Transaction query (eligible actual spending)
                  ↓
Budget planning read model (plan cap, actual spend, variance/remaining-vs-plan)
                  ↓
BudgetRadarAssembler or a focused planning assembler
                  ↓
Additive or intentionally versioned API DTO
```

`BudgetPlan` must not replace Transaction as the source of actual activity. Keep plan cap and actual spend as distinct fields; calculate a plan variance in the read path only after the inclusion policy is approved. A missing plan must be represented as not configured/unavailable, not as a zero cap. Preserve existing `BudgetRadarReadDto` and `BudgetSnapshot` meanings; do not rename a plan cap as “disposable budget” or silently change `TotalLivingBudget`.

# 8. Migration Strategy

This is a proposal only. No migration is created in this task.

| Phase | Scope | Gate |
|---|---|---|
| **Phase 1 — Entity** | Implement `BudgetPlan`, approved status behavior, required field validation, and direct domain methods. No Transaction/Goal/FixedCommitment collections. | Period, amount/currency policy, status transitions, and uniqueness/overlap rules approved. |
| **Phase 2 — Migration** | Add `BudgetPlans` table, required User FK, precision, indexes, and model snapshot via the normal EF Core migration workflow. Use reversible `Up`/`Down` operations like current migrations. | Mapping reviewed against production provider and constraints; migration applied only through the approved deployment path. |
| **Phase 3 — Repository** | Add Application interface and Infrastructure EF implementation with owner-scoped reads and persistence. | Duplicate/overlap policy and concurrency behavior implemented consistently. |
| **Phase 4 — API** | Add plan command/read use cases and expose plan-vs-actual values without changing existing Radar field semantics. | Query attribution rules and response contract approved. |
| **Phase 5 — UI** | Add plan setup/edit, configured/unconfigured states, and plan-vs-actual display. | API validated and user language distinguishes a soft cap from transaction blocking or predictive safe-to-spend. |

The repository currently has no separate `IEntityTypeConfiguration` pattern. Keep DbContext mapping changes focused unless there is a separate decision to standardize configuration classes.

# 9. Risk Review

1. **Payday Cycle decision is not fixed.** Current Radar uses Payday Cycle while Goal targets and FixedCommitment activation are calendar-month based. A mismatch can produce confusing period totals.
2. **BudgetPlan period may diverge from BudgetRadar period.** The API must identify which period's plan is selected; do not match only by current date if overlapping plans are possible.
3. **Budget cap can be confused with actual spending or income.** Keep plan, actual, remaining-vs-plan, and any forecast distinctly named; a cap is not expected income or disposable balance.
4. **Future PlannedExpense could be deducted twice.** If the planned item becomes a Transaction, the outstanding plan must be settled explicitly and excluded from duplicate future reservations.
5. **GoalReservation could be counted twice.** Goal progress/current amount and Goal Purchase transactions are not per-period reservations; future reservations need explicit settlement behavior.
6. **FixedCommitment and actual payment can overlap.** Current commitments are monthly declarations, not paid occurrences. A later read must not deduct a commitment and its matching expense twice.
7. **Exact-period uniqueness does not prevent interval overlap.** Database uniqueness on `(UserId, StartDate, EndDate)` cannot enforce no-overlap semantics; a concurrency-safe rule is required if overlap is disallowed.
8. **Status transitions and date-based completion may disagree.** Decide whether completion is explicit, automatic, editable, and reversible; do not let an undocumented background rule change user-visible state.
9. **Decimal precision/currency are not frozen.** Existing decimal(18,2) conventions are useful but no explicit currency code or multi-currency behavior is defined.
10. **Entity/audit conventions are inconsistent.** No shared auditable base exists and timestamp naming differs; avoid introducing a feature-only abstraction without a broader decision.
11. **Cancellation can hide historical plans.** Prefer a retained status over deletion and specify how cancelled plans appear in history and reports.
12. **Active-plan selection may be ambiguous.** `GetActiveAsync` is safe only when overlap/uniqueness semantics guarantee one applicable active plan.

## Existing Patterns Checked

- Domain entities use private parameterless constructors for EF Core and generally encapsulate property setters; no shared Entity or Auditable base class was found.
- Timestamp conventions are mixed: `User`/`Category` use `CreatedAt`, while Goal/SystemSetting and several other entities use UTC suffixes; FixedCommitment currently has no audit timestamps.
- EF mapping is inline in `LifeDashboardDbContext.OnModelCreating`; decimal values commonly use precision `(18, 2)`. Existing user-owned entities generally reference `User` with explicit delete behavior.
- Repository interfaces live under `LifeDashboard.Application.Repositories.Interfaces`; EF implementations live under `LifeDashboard.Infrastructure.Repositories`. Implementations use `LifeDashboardDbContext`, scoped queries, and `SaveChangesAsync`, with cancellation-token consistency varying by repository.
- EF migration files use paired reversible `Up`/`Down` methods; generated designer and model snapshot files accompany migrations.
- BudgetRadarAssembler builds the read model from query results; the service coordinates repositories and settings. This is the appropriate separation for future BudgetPlan plus actual-spending composition.
