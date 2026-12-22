---
ID: AI-20261218-003-budget-planning-readiness-review
AI: Copilot
Session: 6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Date: 2026-12-18
Branch: main
Commit: None (uncommitted)
Author: Copilot
---

# Task

Budget Planning Implementation Readiness Review

## Objective

Assess product rules and architectural boundaries that must be decided before implementing BudgetPlan, BudgetAllocation, PlannedExpense, or GoalReservation. Do not modify production code, add entities, or create migrations.

## Summary

No source code modified.

Reviewed current domain entities, Budget Radar read contract, and Dashboard V4 budget UI. A BudgetPlan is conditionally recommended as an aggregate root if a plan owns a period spending cap and its allocations. Payday Cycle best matches the existing Radar implementation, but calendar and custom periods have meaningful product and migration trade-offs and no final period choice is made. Planned expenses need explicit non-duplication and transaction settlement rules; GoalReservation depends on a settled BudgetPlan period and should follow it.

## Git Summary

- Files Changed: 3
- Files Added: 1
- Files Deleted: 0
- Insertions: Not available
- Deletions: Not available

## Files Added

- `docs/AI_HISTORY/REPORTS/AI-20261218-003-budget-planning-readiness-review.md` — readiness findings and decision checklist.

## Files Modified

- `docs/AI_HISTORY/INDEX.md` — indexes this report.
- `docs/AI_HISTORY/AI_SESSION.md` — records readiness decisions still pending.

## Files Deleted

None.

## DTO Changes

None.

## API Changes

None.

## Repository Changes

None.

## Service Changes

None.

## Controller Changes

None.

## UI Changes

None.

## Database Changes

None. No entity or migration was added.

## Tests

Not run (reason: read-only architecture and product-rule review).

Trace: Skipped (no program files changed).

## Risks

The graph query was broad and truncated; graphify also reported missing call edges for some repository calls. Direct read-only source inspection was used to verify those paths. The worktree contains prior uncommitted Budget Radar changes; this task did not modify them. No files were staged or committed.

## Next Suggested Step

Obtain explicit product decisions on period basis, spending-cap source, allocation constraints, fixed/planned expense reconciliation, transaction settlement cardinality, and GoalReservation lifecycle before implementing the MVP.

## 1. Current State

### A. Should BudgetPlan be an Aggregate Root?

**Recommendation: Adopt conditionally.** Use `BudgetPlan` as an aggregate root if the MVP has one user-authored plan per period with a total spending limit and child allocations that must obey shared invariants. If the product only wants independent category caps with no total cap, publish/close lifecycle, or cross-allocation invariants, reassess whether a plan root is justified.

Existing records cannot simply be extended to mean a plan:

- `Transaction` records actual dated income, expenses, transfers, categories, and optional Goal links. It is an actual ledger, not a future spending intention.
- `FixedCommitment` records a recurring monthly obligation and its active months. It does not contain a period spending cap or payment state.
- `Goal` records target/current amount, type, status, and optional target month. `CurrentAmount` is progress, not the amount reserved from a particular budget period.
- `SystemSetting` owns `Payday` and `AllocationRatio`; neither is a user-authored budget amount.

If adopted, the root would own the plan period, explicit cap, lifecycle, and allocation invariants; enforce one plan per user/period if that rule is approved; and control child allocations and future planned entries. It should not own or copy all actual transactions.

Duplication risks:

- Do not copy or independently edit `Payday` in the plan as a second global setting. Use the setting to propose boundaries, then persist the selected period boundaries on the plan.
- Do not copy Goal target/current/status into a reservation. Reference the owned Goal and store only the period reservation.
- Do not copy recurring FixedCommitment rows into each plan as independent PlannedExpense rows.

Main risks are an aggregate growing without bound if it owns long-lived transaction history, unclear concurrency/version behavior while editing allocations, and duplication of SystemSetting, Goal, or FixedCommitment responsibilities if ownership is not explicit.

### B. Budget Period Definition

| Option | Current dependencies and fit | Advantages | Costs and risks |
|---|---|---|---|
| **A. Payday Cycle** | `BudgetRadarService` reads `SystemSetting.Payday`, calculates a cycle from payday to the day before the next payday, and queries income/expenses by those dates. It also passes the cycle start month to the fixed-commitment repository. | Closest to current Budget Radar and its “本期” UI; minimizes changes to current aggregations. | Existing `FixedCommitment` activation is month-based, not an exact due-date occurrence. A plan must decide whether period boundaries are snapshotted if Payday changes. |
| **B. Calendar Month** | `Goal.TargetMonth` and `FixedCommitment.StartMonth`/`EndMonth` are normalized to the first of a month. The existing Radar does not use this as its period boundary. | Natural fit for category month budgets, monthly comparisons, and goal target months. | Changes Radar aggregation windows and commitment mapping; users moving from payday-cycle summaries may see different totals and labels. |
| **C. User-defined Period** | No period editor or arbitrary-range plan navigation is present in the reviewed Budget V4 UI. Current query is date-scoped and the server resolves one payday cycle. | Flexible for irregular pay schedules or personal planning windows. | Requires overlap/gap rules, uniqueness rules, UI selection/navigation, cache invalidation, and a policy for assigning monthly commitments and Goal target months to arbitrary ranges. |

No product choice is made here. **Payday Cycle is the closest fit to the existing Radar architecture**, which is a compatibility observation rather than a product recommendation.

Current UI impact: `BudgetPage` displays the returned start/end dates; `DashboardBudgetPreview` labels those values as the current period. Both currently request a date for “today”; neither presents period navigation. Calendar Month or Custom Period would require the plan input/read UI and query identity to express a selected plan period rather than only the current date.

### C. PlannedExpense and FixedCommitment Boundary

`FixedCommitment` is a recurring monthly schedule with `MonthlyAmount`, `StartMonth`, `EndMonth`, and optional `DueDay`. `PlannedExpense` should represent a discrete future expense, not another way to enter the same recurring obligation.

Overlap examples include rent entered both as a monthly FixedCommitment and as a separate upcoming rent PlannedExpense; an installment represented as a recurring commitment and as a one-off plan; or a utility obligation scheduled in both forms. The current FixedCommitment model has no individual occurrence/payment state, so matching a transaction to a recurring occurrence is not currently represented.

**Domain rule draft:**

1. A recurring obligation belongs to FixedCommitment. A PlannedExpense must not independently reserve the same obligation for the same period. If individual occurrences are required, they must explicitly identify the originating commitment occurrence.
2. A PlannedExpense must be explicitly associated with an actual transaction when settled. Do not infer settlement from matching description, date, category, or amount.
3. Keep the planned amount and actual transaction amount distinct. On settlement, reduce outstanding planned amount by the explicitly settled amount; do not count both the full plan and its full realization against the same budget limit.
4. Decide whether one PlannedExpense may be settled by multiple transactions (partial payments), and how refunds, transaction edits, and soft deletion reopen or adjust the settlement.
5. Validate owner and transaction type; a settled expense must be a non-deleted expense transaction owned by the same user. Existing `Transaction` has an optional Goal link but no PlannedExpense link.
6. If the FixedCommitment amount has already been reserved against a plan, its payment transaction must not consume the same budget a second time. Displaying a payment and reducing the planned balance are separate from recording actual spending.

### D. Is GoalReservation Necessary?

`GoalReservation` solves a different question from Goal progress: “How much of this specific budget period do I intend to set aside for this Goal?” `Goal.TargetAmount`, `CurrentAmount`, `TargetMonth`, and Goal Purchase transactions do not answer that question.

Without a reservation, the UI can show goal progress and actual Goal Purchase transactions, but cannot show a planned per-period contribution, an earmarked amount, or its effect on the user's remaining plan. Do not derive a reservation from `TargetAmount - CurrentAmount`.

**Recommended order: BudgetPlan first, GoalReservation later.** A reservation needs an agreed period, cap/allocation semantics, Goal ownership/type rules, and settlement behavior. It should reference a Goal rather than duplicate its state. Product owners must decide whether reservations support Saving goals, Purchase goals, or both, and how an actual deposit/purchase consumes the reservation.

### E. Minimum MVP Domain

| Layer | Priority | Minimum responsibility |
|---|---|---|
| **Entity: BudgetPlan** | **Must Have** | User-owned plan, persisted period, explicit user-entered spending limit, and lifecycle sufficient to create/update the plan. Do not derive the cap from actual income. |
| **Entity: BudgetAllocation** | **Should Have** | Child allocation keyed to an owned Category and plan period. Promote to Must Have only if category-level caps are required in the first product release. |
| **Entity: PlannedExpense** | **Later** | Separate one-off future item with explicit settlement relationship to actual transactions. |
| **Entity: GoalReservation** | **Later** | Period-specific earmark linked to Goal; implement after plan period and settlement rules are approved. |
| **Value Object: BudgetPeriod** | **Must Have** | Validated start/end dates; persist the resolved dates with the plan so later Payday changes do not silently rewrite an existing plan. |
| **Value Object: AllocationAmount** | **Must Have** | Validated non-negative plan/allocation amount; currency and precision policy must be decided before implementation. |
| **Repository: IBudgetPlanRepository** | **Must Have** | Persist and load plans by user and period; enforce the approved uniqueness and ownership boundary. Reuse existing transaction reads for actuals. |
| **Repository: Category ownership read** | **Should Have** | Validate Category belongs to the plan owner when category allocations enter the MVP. |
| **Application Service: BudgetPlan write service** | **Must Have** | Create/update the user's plan, verify user ownership and period rules, and apply domain invariants. |
| **Application Service: BudgetRadar read orchestration** | **Must Have** | Combine the plan with existing transaction and commitment reads without conflating planned amounts with actuals; preserve existing Radar contract semantics until a compatible contract is approved. |
| **Read Model: plan vs. actual** | **Must Have** | Distinguish configured plan cap, actual eligible spend, and remaining plan amount. Extend the current application read model or define a dedicated planning read model; do not duplicate transaction facts or report missing plan data as zero. |

For the narrowest MVP, start with a total user-entered period cap and actual-vs-plan comparison. Add category allocations when that UI scope is approved. PlannedExpense and GoalReservation are not prerequisites for this minimal cap comparison.

## 2. Missing Decisions

- Period basis: Payday Cycle, Calendar Month, or Custom; whether boundaries are inclusive; how payday changes affect saved plans.
- Cap source and meaning: user-entered spending cap versus an explicit planned-income basis. If planned income is used, define its source and keep it separate from actual income transactions.
- Whether allocations must sum exactly to, or may be less than, the plan cap; whether zero allocations and unallocated remainder are valid.
- Monetary currency and precision. `SystemSetting.AllocationRatio` is a percentage-based asset allocation, not an available budget amount.
- Whether FixedCommitment values reserve the full monthly amount regardless of payment, and how actual payments are displayed/reconciled.
- PlannedExpense lifecycle, recurring-commitment overlap, partial settlement, refunds, transaction deletion, and edit behavior.
- GoalReservation eligibility, period amount, relationship to Saving deposits and Purchase transactions, and how released or unused reserves carry forward.
- Plan lifecycle and edits after a period starts or closes; behavior when no plan is configured.

## 3. Architecture Impact

- **Domain:** place plan invariants in the plan aggregate and value objects. Keep actual Transaction, Goal state, and recurring FixedCommitment as separate sources; reference them rather than duplicating their facts.
- **Application:** use a write service for plan commands and reuse the existing Radar read orchestration for a combined plan-vs-actual view. Enforce user ownership for the plan, Category, Goal, and settlement transaction.
- **Infrastructure:** add persistence only after rules are approved; transaction reads already have a global soft-delete filter. Do not use a mock source.
- **Read contract/UI:** existing `BudgetRadarReadDto` and V4 UI expose recorded income, active fixed commitments, categorized Living expenses, uncategorized counts, Goal Purchase actuals, and cycle dates. The UI has no plan editing flow. A future contract must distinguish plan, actual, reserved, and unavailable states while preserving legacy Radar field meanings.
- **React Query:** retain date/period scoping only after defining the plan-period key. Successful plan mutations must invalidate the plan and Radar reads for affected periods; transaction settlements and edits must also invalidate them.

## 4. Recommended Implementation Order

1. **Phase 1 — Freeze period and cap semantics; implement BudgetPlan MVP.** Agree on period basis, user-entered cap, zero/unconfigured semantics, currency, and edit lifecycle. Persist BudgetPlan and BudgetPeriod; add plan read/write service and compare the cap to actual transactions. Keep category allocation optional unless confirmed in MVP.
2. **Phase 2 — Add BudgetAllocation if category budgets are approved.** Reference owned Category records, validate allocation amounts and total-cap constraints, and present each plan amount separately from actual category spending.
3. **Phase 3 — Add one future-outflow concept at a time.** Implement PlannedExpense with explicit transaction settlement first if one-off planning is required; add GoalReservation only after Goal-specific earmark and settlement rules are approved. In either case, reconcile FixedCommitment overlaps and prevent double counting before extending the Radar read contract.

## 5. Risks

- Treating actual income as expected income or calculating an authoritative disposable amount without a plan/income source.
- Duplicate representation of recurring fixed obligations in FixedCommitment and PlannedExpense.
- Counting both a planned item/reservation and its realized Transaction.
- Reusing `Goal.CurrentAmount` or `SystemSetting.AllocationRatio` as a period reservation or spending cap.
- Period inconsistencies: current Radar uses Payday Cycle; Goal.TargetMonth and commitment activation are calendar-month based.
- Unconfigured plans represented as zero could mislead users into thinking a zero budget was explicitly chosen.
- BudgetRadar's existing legacy calculated fields remain in the read contract; planning values must not silently change their meanings.
- Graphify's broad query was truncated and its caller cross-check reported missing graph edges for repository calls; direct source inspection verified the service/repository paths and the transaction global soft-delete filter.
