---
ID: AI-20261218-009-budget-plan-entity-specification
AI: Copilot
Session: 6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Date: 2026-12-21
Branch: main
Commit: None (uncommitted)
Author: Copilot
---

# Task

BudgetPlan Entity Specification

## Objective

Specify the proposed BudgetPlan entity's responsibilities, properties, construction, behavior, validation, lifecycle, repository expectations, and integration boundary based on reports 005–008. This is a design document only.

## Summary

No source code modified.

Created an entity specification that preserves unresolved product decisions as Pending and reflects the actual project patterns. It does not assume a shared Entity base class or a completed Money Value Object.

## Git Summary

- Files Changed: 3
- Files Added: 1
- Files Deleted: 0
- Insertions: Not available
- Deletions: Not available

## Files Added

- `docs/AI_HISTORY/REPORTS/AI-20261218-009-budget-plan-entity-specification.md` — proposed BudgetPlan entity contract.

## Files Modified

- `docs/AI_HISTORY/INDEX.md` — indexes this report using the task date.
- `docs/AI_HISTORY/AI_SESSION.md` — records this entity specification and remaining decisions.

## Files Deleted

None.

## DTO Changes

None.

## API Changes

None.

## Repository Changes

None. Repository expectations are described only.

## Service Changes

None. No service was created or changed.

## Controller Changes

None.

## UI Changes

None.

## Database Changes

None. No entity or migration was created.

## Tests

Not run (reason: documentation-only specification; no tests are required).

Trace: Skipped (no program files changed).

## Risks

The period basis, status lifecycle, amount policy, timestamp naming, and overlap rules remain Pending in the referenced decision documents. The worktree contains pre-existing uncommitted Budget Radar changes; this task did not modify them. No files were staged or committed.

## Next Suggested Step

Approve the Pending decisions, then implement only the agreed BudgetPlan entity contract and domain tests as a separate task.

# BudgetPlan Entity Specification

## 1. Entity Responsibility

`BudgetPlan` is proposed as a user-owned Aggregate Root for one explicitly configured total spending limit over a persisted date range. It owns only the plan's identity, owner, period boundaries, total limit, lifecycle status, and audit timestamps.

Its responsibility is to:

- Preserve the user's explicit plan amount and period.
- Validate the plan's own invariants.
- Control its own lifecycle transitions.
- Provide stable identity and ownership for future owner-scoped application operations.

It is not the actual ledger, a forecast, a transaction authorization rule, or a calculation service. Actual spending remains sourced from Transaction records and is composed in the read/application path.

**Decision status:** the Aggregate Root boundary is a proposal in reports 005–008; no product rule is recorded as Accepted. Keep it Pending until approved.

## 2. Proposed Entity Properties

Proposed logical shape:

```text
BudgetPlan
{
    Id: Guid,
    UserId: Guid,
    StartDate: DateOnly,
    EndDate: DateOnly,
    TotalBudgetAmount: decimal,
    Status: BudgetPlanStatus,
    CreatedAtUtc: DateTime,
    UpdatedAtUtc: DateTime
}
```

| Property | Requirement | Proposed meaning |
|---|---|---|
| `Id` | Required | Server-generated `Guid` identity, consistent with several current entities. |
| `UserId` | Required, immutable | Owner of the plan. The Application layer derives it from authenticated identity. |
| `StartDate` | Required | Inclusive start date of the stored period; cannot be default. |
| `EndDate` | Required | Inclusive end date; cannot be default or earlier than `StartDate`. |
| `TotalBudgetAmount` | Required | User-entered spending limit; never inferred from income, current spending, Goals, or commitments. Negative values are invalid. Zero-value meaning is Pending. |
| `Status` | Required | A `BudgetPlanStatus` enum is proposed, but the four-state set and transition policy remain Pending. No such enum currently exists in the Domain. |
| `CreatedAtUtc` | Required, generated | Creation timestamp. Whether to use the UTC suffix is Pending because existing entities have mixed `CreatedAt` and `CreatedAtUtc` naming. |
| `UpdatedAtUtc` | Required, generated | Updated on accepted state/amount changes. Naming and timestamp ownership convention are Pending. |

No optional or derived properties are proposed for the MVP entity. Remaining amount, overspend, and variance belong to a read model, not persisted entity state.

### Date Range Representation

Reports 005 and 006 describe a `BudgetPeriod` Value Object in the conceptual contract, while the implementation design and readiness checklist show direct `StartDate`/`EndDate` entity properties. This specification keeps the externally persisted entity shape as the two date properties. A validated `BudgetPeriod` may encapsulate their rules internally, but that implementation choice is **Pending**; `Money.cs` is not a reason to assume an existing completed Value Object pattern.

The Domain currently has no shared `Entity` or `AuditableEntity` base class in the reviewed paths. Do not derive BudgetPlan from a base type that does not exist. Implementing standalone properties is consistent with the current Domain shape.

## 3. Constructor Design

Proposed public construction concept:

```text
BudgetPlan(
    userId,
    startDate,
    endDate,
    totalBudgetAmount
)
```

Construction should:

- Reject an empty/default owner identifier.
- Validate the date range and amount before the entity is considered valid.
- Generate the entity ID and initialize creation/update timestamps.
- Set an initial status through an approved lifecycle rule; callers should not pass an arbitrary status value that bypasses transitions.

**Initial status is Pending:** if Draft is accepted, new plans may begin as Draft; if all required values must be supplied at creation and Draft is rejected, a plan may begin Active after period-conflict validation. Do not implement either default until product approval.

An EF Core private parameterless constructor is consistent with several existing entities. It may be included during implementation for persistence, but it does not replace domain validation in the public construction path.

No Entity base class, audit base class, Money Value Object, or navigation collections are assumed.

## 4. Domain Methods

Proposed methods, subject to acceptance of the lifecycle:

| Method | Responsibility |
|---|---|
| `UpdateBudgetAmount(newAmount)` | Change the explicit cap only when the current status permits editing; validate negative/zero rules and update the timestamp. |
| `Activate()` | Transition a valid Draft to Active. Period conflict/overlap checking requires same-user repository data and therefore belongs to the Application service before/around this domain transition. |
| `Complete()` | Transition Active to Completed only when the approved close rule permits it (the 007 proposal allows completion after `EndDate`). |
| `Cancel()` | Transition Draft to Cancelled; transition Active to Cancelled only within the approved cancellation window. |
| `UpdatePeriod(startDate, endDate)` | Not proposed for active plans in the MVP. The 007 proposal recommends a replacement plan for period changes after activation, but this is Pending. |

These are a behavioral specification, not code. Domain methods must not load repositories, query transactions, compute actual spend, or block transaction writes.

## 5. Validation Rules

### Entity-Level Rules

- `UserId` is required and immutable.
- `StartDate` and `EndDate` are required and non-default.
- `StartDate <= EndDate`; the range is inclusive.
- `TotalBudgetAmount` must not be negative.
- Whether `TotalBudgetAmount == 0` is valid is **Pending**; zero must not represent a missing plan.
- Status values must be valid and transitions must follow the accepted lifecycle.
- Timestamps are generated/updated consistently; exact property naming and clock abstraction are not currently standardized by a shared base class.

### Application-Level Rules

- Derive owner from authentication and scope all repository operations by owner.
- Check same-user Active plan conflicts before activation.
- Enforce overlap policy atomically enough to handle concurrent activations; a simple unique index on identical period fields cannot guarantee no interval overlap.
- Translate persistence conflicts into explicit outcomes rather than silent fallback.

### Rules Not Yet Frozen

- Period basis: Payday Cycle versus Calendar Month.
- Currency assumption, decimal precision, and rounding/scale behavior.
- Zero cap semantics.
- Draft availability, Active editing, completion timing, and cancellation window.
- Whether Active ranges must not overlap and how that invariant is enforced under concurrency.

All are **Pending**; the recommendations in report 007 are not approvals.

## 6. Status Lifecycle

Candidate status values:

```text
Draft
Active
Completed
Cancelled
```

Candidate transitions from report 007:

```text
Draft → Active → Completed
  └→ Cancelled
Active → Cancelled (only before StartDate, if accepted)
```

- `Draft → Active`: after required data and same-user period conflict validation pass.
- `Draft → Cancelled`: retain the cancelled plan for history.
- `Active → Completed`: proposed after `EndDate` through explicit completion, not a side effect of a read.
- `Active → Cancelled`: proposed only before `StartDate`; after the period begins preserve the plan-vs-actual history.
- No transitions out of Completed or Cancelled are proposed.
- Status must never prevent or reject Transaction creation.

**Lifecycle decision: Pending.** Whether all four values are necessary, the initial status, editability, exact transition rules, and whether completion is explicit remain unapproved.

## 7. Repository Expectations

Proposed interface location follows the existing pattern:

```text
LifeDashboard.Application.Repositories.Interfaces.IBudgetPlanRepository
```

Proposed EF implementation location:

```text
LifeDashboard.Infrastructure.Repositories.BudgetPlanRepository
```

Expected operations:

- `AddAsync` / create a new plan.
- Load by plan ID and UserId.
- Load by exact period and UserId.
- Load active plan(s) for a UserId and date; define whether this returns one containing plan or a list.
- Persist changes through the repository's existing `SaveChangesAsync` or the explicitly chosen UnitOfWork convention.
- Tracked entity update may be load → domain method → save; a separate `UpdateAsync` is not inherently required.

Existing repository interfaces are in Application and implementations are in Infrastructure. Their cancellation-token and save conventions vary. A new repository should choose a consistent approach without refactoring unrelated repositories. It must not own Transaction aggregation, remaining-budget calculations, or spending analysis.

## 8. BudgetRadar Integration Boundary

Current BudgetRadar continues to own the read orchestration of recorded Transaction data, active FixedCommitment declarations, and Goal Purchase transaction aggregates. `BudgetRadarService` resolves the current period using `SystemSetting.Payday`; `BudgetRadarAssembler` builds the existing snapshot/read model and `BudgetRadarReadDto`.

Future composition is additive:

```text
BudgetPlan (configured limit and period)
                +
Existing Transaction Data (actuals)
                ↓
BudgetRadar Read Model
                ↓
UI
```

- BudgetPlan does not replace BudgetRadar or the Transaction source of truth.
- Keep configured plan limit separate from actual spending and any variance/remaining-vs-plan calculation.
- Preserve existing BudgetRadar DTO and legacy field meanings.
- Define actual-spend inclusion before integrating the cap; do not silently infer that FixedCommitment amounts, Goal Purchases, uncategorized transactions, or transfers are included/excluded.
- No plan configured must remain distinct from an explicit zero amount.

The period mismatch between the current Payday Cycle and calendar-month Goal/FixedCommitment boundaries remains a Pending integration concern.

## 9. Out of Scope

The MVP entity does not include:

- `Transaction` collections or actual spend snapshots.
- `Goal` collections or copied Goal progress.
- `FixedCommitment` collections or copied recurring commitments.
- `BudgetAllocation`.
- `PlannedExpense`.
- `GoalReservation`.
- Forecast Income or predictive disposable/safe-to-spend amounts.
- Transaction authorization/blocking behavior.
- API/DTO/Repository implementation, EF mapping, migration, or UI code in this specification task.
