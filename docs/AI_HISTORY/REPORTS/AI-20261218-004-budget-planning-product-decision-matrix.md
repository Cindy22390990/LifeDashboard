---
ID: AI-20261218-004-budget-planning-product-decision-matrix
AI: Copilot
Session: 6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Date: 2026-12-18
Branch: main
Commit: None (uncommitted)
Author: Copilot
---

# Task

Budget Planning Product Decision Matrix

## Objective

Compare unresolved product rules for Budget Period, BudgetPlan purpose, category allocations, PlannedExpense lifecycle, and MVP scope before implementing a BudgetPlan domain model. No production code, entity, or migration changes.

## Summary

No source code modified.

Compared the period, plan-purpose, allocation, and planned-expense options against current Budget Radar, Goal, FixedCommitment, and transaction semantics. The recommendations below are provisional decision support, not approved product rules.

## Git Summary

- Files Changed: 3
- Files Added: 1
- Files Deleted: 0
- Insertions: Not available
- Deletions: Not available

## Files Added

- `docs/AI_HISTORY/REPORTS/AI-20261218-004-budget-planning-product-decision-matrix.md` — product-rule comparison, provisional recommendations, and MVP proposal.

## Files Modified

- `docs/AI_HISTORY/INDEX.md` — indexes this report.
- `docs/AI_HISTORY/AI_SESSION.md` — records this decision-matrix stage and remaining product decisions.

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

Not run (reason: documentation-only product decision analysis).

Trace: Skipped (no program files changed).

## Risks

The recommendations are not product approvals. Payday-cycle compatibility and calendar-month Goal semantics were verified in the prior readiness review; a final period choice, budget behavior, and settlement rules remain open. The worktree contains pre-existing uncommitted Budget Radar changes; this task did not modify them. No files were staged or committed.

## Next Suggested Step

Review the provisional recommendations and explicitly approve or revise the canonical period, the meaning/source of the spending cap, allocation behavior, and PlannedExpense settlement rules before defining the BudgetPlan domain contract.

## 1. Budget Period

### Comparison

| Criterion | A. Payday Cycle | B. Calendar Month | C. Dual Period |
|---|---|---|---|
| User understanding | Fits “本期” for users who budget around payday; users must understand a period that crosses month boundaries. | Most familiar for monthly bills, category budgets, and month-to-month comparisons. | Can answer both payday cash-flow and calendar-month questions, but users may see two different totals and ask which is authoritative. |
| Current BudgetRadar compatibility | **High.** Current Radar uses `SystemSetting.Payday` to resolve start/end dates and scopes transaction aggregation to that cycle. | **Medium-low.** Requires changing or separately adapting current Radar aggregation windows and labels. | **Medium technically, low semantically until defined.** Existing payday view can remain, but the calendar view needs its own aggregation and clear purpose. |
| Goal compatibility | **Medium-low.** `Goal.TargetMonth` is month-based; a payday cycle can straddle the target month. A rule is needed for which plan period owns that Goal deadline. | **High.** Target months align directly with calendar-month plans. | **Medium.** Calendar reporting aligns with Goal targets, but a Goal reservation must still identify one authoritative plan period. |
| Future reporting | Period comparisons may have different day counts and cross months; monthly statements need an explicit allocation or a separate calendar aggregation. | Simple monthly history and year-over-year comparisons; less direct alignment with payday cash flow. | Broadest reporting, but requires reconciliation rules so one transaction is not counted twice and one plan is not mistaken for two budgets. |
| Domain complexity | **Medium.** Resolve cycle boundaries, snapshot them on saved plans, and decide what happens when Payday changes. | **Low-medium.** Stable month boundaries; still needs rules for partial first/last months and late edits. | **High.** Needs canonical plan identity, alternate-view aggregation, date overlap rules, and UI/API navigation for both. |

### Assessment

Payday Cycle is the closest fit to the current BudgetRadar period calculation and the Dashboard’s “current period” display. Calendar Month is more consistent with existing Goal target months and easier for monthly budgeting and reporting. Neither is universally superior: the product must decide whether Budget Planning is primarily payday cash-flow control or calendar-month planning.

**Provisional recommendation:** select one canonical period for the first BudgetPlan release. Do not treat “Dual Period” as two independently editable budgets. If both views are later required, keep one canonical plan and define the second as a reporting projection. In either single-period option, persist resolved start/end dates on each plan so a later Payday setting change does not silently rewrite history.

**Product decision remains open:** choose Payday Cycle or Calendar Month as the canonical MVP period, including inclusive boundary and Payday-change behavior. Defer Dual Period unless both views have distinct, approved user purposes.

## 2. BudgetPlan Core Purpose

### Comparison

| Purpose | Meaning and data needs | Fit with LifeDashboard | Main risk |
|---|---|---|---|
| **A. Control “maximum to spend this period”** | A user-authored cap compared with eligible actual expense transactions. Does not require deriving a cap from income. Category allocations are optional unless category controls are part of MVP. | **Strongest MVP fit.** It advances the current recorded-spend Radar toward explicit budget management while keeping the cap a user-owned planning input. | “Control” may sound like the app prevents purchases. A tracking app should make clear that the cap is a warning/plan, not a transaction authorization rule. |
| **B. Track “what I planned to spend”** | Requires planned amounts, potentially per category or expense, and actual-vs-plan comparison. It can allow plans that do not sum to a single cap. | **Good supplementary capability.** It can be introduced through allocations or planned items, but is less decisive as the sole meaning of BudgetPlan. | Users may expect individual future expenses and commitments to be included even if only broad category targets are recorded. |
| **C. Forecast “how much remains available in the future”** | Requires authoritative future income, fixed-obligation timing, planned expenses, goal reservations, settlement state, and a defined treatment of uncertainty and pending transactions. | **Weak fit for the first release.** Current sources provide actual transactions, monthly FixedCommitment data, Goal progress, and Payday, but not all forecast inputs. | Highest expectation risk: a forecast can be mistaken for an authoritative disposable/safe-to-spend amount despite missing or uncertain inputs. |

### Assessment

**Provisional recommendation:** define the first BudgetPlan as an explicitly user-entered period spending cap (A), compared with a clearly named actual-spend measure. Support B through optional allocations if category planning is approved. Do not make C the MVP promise: current authoritative sources do not support a complete forecast, and missing inputs must not be silently treated as zero.

Keep actual income, actual expense, fixed commitment amount, user plan cap, and any future forecast as separate concepts. Do not derive the cap from actual income or reuse `SystemSetting.AllocationRatio`; it is not a spending budget.

**Product decision remains open:** confirm that the user is setting a planning limit rather than expected income, a list of planned purchases, or a predictive available balance. Also define behavior when no plan exists; “not configured” must remain distinct from an explicitly chosen zero cap.

## 3. Budget Allocation

### Is Category a Suitable Limit Unit?

Category is a plausible unit for variable spending users can review and adjust, such as Dining, Transportation, or Entertainment. It is not by itself a complete planning taxonomy:

- FixedCommitment is a recurring obligation with its own schedule and should not be duplicated as an ordinary discretionary category allocation.
- Goal contributions/reservations are not equivalent to category spending.
- Transfers and uncategorized transactions need explicit inclusion/exclusion rules.
- Category edits, deactivation, ownership, and transaction reclassification can change historical comparisons unless the plan or report has a stable category policy.

For the example Dining 8,000 + Transportation 2,000 + Entertainment 3,000, the configured category targets total 13,000. The product must decide whether this is the whole plan cap or only an allocated portion. A simple initial rule is that allocation totals may be less than or equal to the period cap, with the remainder shown as “unallocated”; the system should not silently invent a category target for the remainder.

### Overspending Behavior

| Policy | User effect | Assessment |
|---|---|---|
| Allow and show actual overage | Transactions remain an accurate record of what happened; the plan comparison shows the amount over target. | Best match for a personal finance tracker and preserves reality. |
| Allow and warn | Same as above, with a threshold or near-limit warning. | Reasonable follow-up, but requires approved threshold, notification timing, and dismissal behavior. |
| Block the transaction | A budget setting prevents recording or accepting an expense. | Not recommended: it can make the ledger inaccurate and implies transaction authorization that the current product does not provide. |

**Provisional recommendation:** allow overspending; present it as a soft plan variance, not a rejected transaction. Start with visible status/amount rather than push notifications. Decide warning thresholds and whether overspending is calculated on gross actual spending before adding automated alerts.

**Product decisions remain open:** category inclusion rules; whether allocations must equal or may be below the total cap; and whether a warning is merely displayed or additionally notified. Category allocation is a **Should Have** for the narrow cap-vs-actual MVP unless category-level planning is a launch requirement.

## 4. PlannedExpense Lifecycle

### Proposed States

`Draft → Confirmed → Paid`

`Draft → Cancelled`

`Confirmed → Cancelled`

The proposed four states are a reasonable simple lifecycle, but they do not fully represent partial settlement. Do not introduce extra persisted states until the product confirms partial payments. If partial payments are supported, add `PartiallyPaid` or calculate a derived settlement state from explicit settlement records. “Overdue” should normally be derived from a confirmed item’s due date and outstanding amount, not stored as a manually maintained status.

### Transaction Relationship

- Link settlement explicitly; never infer that a transaction paid an item by matching name, date, category, or amount.
- Validate that the linked transaction is an expense owned by the same user and is not soft-deleted.
- Keep planned amount and actual transaction amount distinct. An overrun remains an actual amount and should not be silently capped to the plan.
- Decide whether one PlannedExpense can link to multiple transactions (partial payments), and whether one transaction can settle multiple planned items (for example, a combined purchase).
- If an explicit settlement link is removed, the outstanding planned balance must be restored; transaction edit/delete/refund behavior needs a corresponding rule.
- Avoid counting both the confirmed planned amount and the realized transaction as future outflow. A future-remaining view should count actual spending plus only the unsettled planned balance, while an actual-vs-plan view should retain actual spending as actual.

### Avoiding FixedCommitment Duplication

`FixedCommitment` already represents recurring monthly obligations. A one-off PlannedExpense should not independently reserve the same obligation in the same period. If the product needs individual occurrences of a recurring commitment, they should be identified as occurrences of that commitment—not silently entered as unrelated planned expenses. The current model has no occurrence/payment link, so commitment-to-transaction reconciliation is a product and domain prerequisite for a forecast that includes both.

**Provisional recommendation:** keep recurring obligations in FixedCommitment and one-off future purchases in PlannedExpense. Require an explicit link for settlement. Defer recurring occurrence generation and partial-payment support unless the initial release needs them. Never count both a commitment occurrence and its matching PlannedExpense as separate reserved outflows.

**Product decisions remain open:** whether to support partial payment, settlement cardinality, treatment of refunds/deleted transactions, and whether recurring commitment occurrences are in scope.

## 5. MVP Scope

| Priority | Candidate scope | Rationale / boundary |
|---|---|---|
| **Must Have** | One canonical BudgetPeriod with stored start/end dates. | A plan cannot be identified or compared consistently without a period. Product must approve Payday Cycle or Calendar Month first. |
| **Must Have** | User-entered BudgetPlan spending cap; create/update ownership and “not configured” semantics. | Establishes an authoritative planning input without deriving unavailable income or future amounts. |
| **Must Have** | Period actual-vs-cap read that clearly distinguishes plan cap from eligible actual transactions. | Delivers useful comparison while preserving the existing transaction source of truth and Radar meanings. |
| **Must Have** | Overspending allowed and represented as a variance; no transaction blocking. | Keeps recorded financial activity truthful. Confirm the UX language before release. |
| **Should Have** | Category allocations with an explicit rule for unallocated remainder and transaction/category eligibility. | Adds actionable category-level planning, but is not required for a total cap comparison. |
| **Should Have** | Visible approaching/over-limit status after thresholds and copy are approved. | Useful guidance; do not add notification behavior until thresholds and delivery rules are decided. |
| **Later** | PlannedExpense with explicit Transaction settlement link. | Adds one-off future outflows and settlement edge cases; not needed to establish a cap-vs-actual plan. |
| **Later** | FixedCommitment occurrence generation/payment reconciliation. | Requires occurrence identity and double-count prevention not present in the current model. |
| **Later** | GoalReservation. | Requires a canonical period and approved goal contribution/reservation and settlement rules. |
| **Later** | Forecast of future remaining/disposable/safe-to-spend amount. | Needs authoritative future income, obligations, plans, reservations, timing, and uncertainty semantics. |
| **Later** | Dual-period planning. | Keep one canonical plan first; add a secondary projection only after its meaning and reconciliation rules are clear. |

### Recommended Decision Order

1. Approve BudgetPlan purpose and cap source: explicit user-entered cap versus another planning concept.
2. Select one canonical period and decide how saved periods respond to Payday changes.
3. Approve total-cap and category-allocation rules, including soft overage behavior.
4. Approve whether PlannedExpense is needed in the first product release; if so, decide settlement cardinality and FixedCommitment overlap rules before modeling it.
5. Defer GoalReservation and predictive available amounts until their period and lifecycle rules have authoritative answers.
