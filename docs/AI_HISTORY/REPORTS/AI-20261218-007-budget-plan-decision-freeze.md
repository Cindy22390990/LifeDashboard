---
ID: AI-20261218-007-budget-plan-decision-freeze
AI: Copilot
Session: 6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Date: 2026-12-21
Branch: main
Commit: None (uncommitted)
Author: Copilot
---

# Task

Budget Plan Decision Freeze

## Objective

Consolidate the pre-implementation BudgetPlan decisions into a proposed MVP contract, based on the domain contract and implementation design. No production code or migration changes.

## Summary

No source code modified.

Recorded recommended defaults for period, lifecycle, uniqueness, and money representation, plus an explicit MVP exclusion boundary and implementation-readiness checklist. Since no product approval was provided, recommendations are marked **Pending**, not Accepted; this document does not claim that product decisions have been approved.

## Git Summary

- Files Changed: 3
- Files Added: 1
- Files Deleted: 0
- Insertions: Not available
- Deletions: Not available

## Files Added

- `docs/AI_HISTORY/REPORTS/AI-20261218-007-budget-plan-decision-freeze.md` — proposed decision defaults and pre-implementation readiness checklist.

## Files Modified

- `docs/AI_HISTORY/INDEX.md` — indexes this report using the task date.
- `docs/AI_HISTORY/AI_SESSION.md` — records the decision-freeze proposal and pending approvals.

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

None. No migration or schema change was created.

## Tests

Not run (reason: documentation-only decision design; no tests are required).

Trace: Skipped (no program files changed).

## Risks

All recommendations remain pending product approval. The worktree contains pre-existing uncommitted Budget Radar changes; this task did not modify them. No files were staged or committed.

## Next Suggested Step

Approve or revise the proposed period, lifecycle, active-plan overlap rule, and money representation. Once accepted, update this decision record and proceed to BudgetPlan Entity/EF mapping as a separate implementation task.

# 1. Budget Period Decision

## Comparison

| Option | Benefits | Trade-offs |
|---|---|---|
| **Payday Cycle** | Closest to current BudgetRadar: `BudgetRadarService` resolves a cycle from `SystemSetting.Payday`, and the current UI presents a current period. Preserves continuity for users who plan around income timing. | Cycles can cross calendar months. `Goal.TargetMonth` and `FixedCommitment.StartMonth`/`EndMonth` are calendar-month based, so mapping those concepts to a payday cycle needs explicit read rules. Changing Payday must not silently alter saved plan dates. |
| **Calendar Month** | Familiar for monthly budgets and reporting; aligns with Goal target months and FixedCommitment effective months. Easier to compare month-over-month. | Less compatible with current Radar's payday-bounded transaction aggregation and “本期” view; changing the window could change displayed totals and user expectations. |

**Recommended Decision:** MVP uses **Payday Cycle**, with inclusive `StartDate` and `EndDate` stored on each BudgetPlan. Resolve boundaries from Payday at plan creation; later changes to `SystemSetting.Payday` do not rewrite existing plans.

**Decision Status:** **Pending** — this is the implementation recommendation based on current Radar compatibility, not an accepted product decision. Calendar Month remains a viable alternative if monthly budgeting/reporting is the primary product goal.

## Period Application Rules (Proposed)

- Persist concrete start/end dates on each plan; do not make a stored plan dynamically follow the current Payday setting.
- Use one canonical plan period in the MVP. Do not create a second independently editable calendar-month plan as a parallel view.
- Define the date range as inclusive. Reject default dates and `StartDate > EndDate`.
- The existing Radar uses a payroll-month key to query monthly FixedCommitments. Keep that read behavior separate from the BudgetPlan's exact date boundaries until a product rule explicitly defines commitment allocation across a payday cycle.

# 2. BudgetPlan Lifecycle Decision

## Proposed Status Set

Use the requested four-state candidate set for the design:

```text
Draft
Active
Completed
Cancelled
```

Whether all four need persistence remains pending. In particular, if a plan is always complete at creation, `Draft` may be unnecessary; `Completed` is useful for history only if users explicitly close out a period.

## State Transitions

```text
Draft ───────→ Active ───────→ Completed
  │              │
  └→ Cancelled   └→ Cancelled (only before StartDate)
```

| Transition | Proposed rule |
|---|---|
| `Draft → Active` | Allowed only after owner, dates, amount, and period-conflict validation pass. |
| `Draft → Cancelled` | Allowed at any time before activation; retain the record for audit/history. |
| `Active → Completed` | Allowed only after `EndDate`; use explicit close/complete operation in MVP rather than an implicit status change based solely on a read. |
| `Active → Cancelled` | Allow only before `StartDate`. After the period begins, retain the active plan for an accurate plan-vs-actual history; do not erase it to avoid over-budget results. |
| `Completed → *` | No transition proposed. Reopening or correction requires a separate approved rule. |
| `Cancelled → *` | No transition proposed. Create a replacement plan if needed rather than silently reactivating a cancelled record. |

Changing the cap or dates while Active is not settled by the state machine. MVP recommendation: allow amount edits while Active, preserve the same period, and record the updated timestamp; period changes should require cancellation and a replacement plan. **Pending product approval.**

Statuses are planning lifecycle only. They must never block or reject Transaction creation.

**Decision Status:** **Pending** — accept or revise the four-state set and transition policy before implementing status validation.

# 3. BudgetPlan Uniqueness Rule

## Proposed Rule

- **Multiple Draft plans per user:** Allowed, including drafts for the same or overlapping dates. A draft is not yet the plan used by the Radar read.
- **Multiple Active plans per user:** Allowed only when their inclusive date ranges do not overlap. This supports planning future, distinct periods without two authoritative plans for the same day.
- **Overlapping Active dates:** Not allowed for the same user. For inclusive ranges, overlap exists when `new.StartDate <= existing.EndDate` and `existing.StartDate <= new.EndDate`.
- **Completed / Cancelled:** Preserve history. Cancelled plans do not participate in active-period selection. A completed plan should not be reactivated; any historical correction requires an explicit future policy.
- **Exact duplicate Active period:** Not allowed; this is also covered by the active-overlap rule.

These are recommended rules, not accepted product policy.

## Application Rule

Before activation (and before creating an already-active plan), the Application service should:

1. Load same-user Active plans whose date range could overlap the candidate.
2. Reject activation with a domain/application conflict if an inclusive overlap exists.
3. Perform the overlap check and state change atomically enough to prevent two concurrent activations from both passing. A normal unique index over `(UserId, StartDate, EndDate)` only prevents identical ranges; it does not prevent partial overlap. The persistence strategy for concurrency must be selected for the production database before implementation.
4. Scope all lookup and update operations by both plan ID and authenticated `UserId`.

Do not silently choose one of two overlapping active plans in `GetActiveAsync`; ambiguity is a conflict to prevent, not a read-ordering rule.

**Decision Status:** **Pending** — approve whether multiple draft plans are useful and whether non-overlapping active periods are the product rule before adding database constraints.

# 4. Money Representation

## MVP Recommendation

Use a `decimal` property, mapped to `decimal(18,2)`, for `TotalBudgetAmount` in the MVP. Do not introduce a BudgetPlan-specific `Money` Value Object yet.

Reasons:

- Existing `Transaction.Amount`, Goal amounts, FixedCommitment monthly amounts, and account balances use `decimal`.
- `LifeDashboardDbContext` maps those amounts with precision `(18, 2)`.
- The current `LifeDashboard.Domain/ValueObjects/Money.cs` contains only a placeholder `Class1`; there is no existing monetary Value Object to reuse.
- A new generic Money abstraction would expand scope without an approved currency, conversion, or precision policy.

## Required Constraints and Open Policy

- Reject negative amounts in the domain.
- Decide whether zero is a valid, intentional cap before implementation; do not conflate zero with “no plan configured.”
- Treat `(18,2)` as a compatibility proposal, not proof that the product is single-currency. Current reviewed entities do not expose an authoritative currency code on these amounts.
- MVP must explicitly define the currency assumption and must not perform implicit currency conversion.
- If multi-currency or currency-aware arithmetic becomes a requirement, design a shared Money Value Object and migration path before extending calculations.

**Decision Status:** **Pending** — the decimal representation is recommended; currency and zero-value semantics still require approval.

# 5. MVP Boundary

The BudgetPlan MVP includes only:

- User-owned plan identity.
- One persisted, inclusive period.
- An explicit total spending cap.
- Approved lifecycle status and owner-scoped create/read/update behavior.
- A separate read comparison of configured cap with eligible actual spending, after the spending inclusion policy is approved.

Explicitly exclude:

- **BudgetAllocation** — no category-level caps in the initial aggregate.
- **PlannedExpense** — no one-off future item or settlement lifecycle.
- **GoalReservation** — no per-period Goal earmark.
- **Forecast Income** — do not infer expected income from recorded Transaction income or other amounts.

Also out of scope: predicted disposable balance, AI-derived safe-to-spend values, and any behavior that blocks transactions based on the cap.

# 6. Implementation Ready Checklist

| Area | Status | Remaining gate |
|---|---|---|
| **Entity ready** | **Not ready** | Approve period basis, status set/transitions, amount zero semantics, edit rules, and overlap policy. |
| **EF ready** | **Not ready** | Confirm physical amount precision/currency assumption, FK delete behavior, and whether active-overlap enforcement needs a provider-specific concurrency strategy. |
| **Migration ready** | **Not ready** | Depends on frozen Entity/EF contract and approved active-period uniqueness semantics. No migration is part of this document. |
| **Repository ready** | **Not ready** | Confirm lookup behavior for active plan by date, multiple drafts, cancellation, and owner scoping; define concurrency result handling. |
| **API ready** | **Not ready** | Approve create/update/activation contract and plan-vs-actual read semantics without changing legacy BudgetRadar fields. |

No item is marked ready because this document is a proposal and no decision has been recorded as Accepted. After product review, update each status to Accepted/Ready only when its listed gate is resolved.
