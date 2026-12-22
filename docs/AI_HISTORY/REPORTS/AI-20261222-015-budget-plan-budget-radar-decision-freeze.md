---
ID: AI-20261222-015-budget-plan-budget-radar-decision-freeze
AI: Copilot
Session: 6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Date: 2026-12-22
Branch: main
Commit: None (uncommitted)
Author: Copilot
---

# Task

BudgetPlan / BudgetRadar Decision Freeze

## Objective

Record decision status for the four integration topics raised in report 014. No product decision was provided in this task, so all unresolved choices remain Pending.

## Summary

No source code modified.

Created a decision-freeze document that lists alternatives and open questions for BudgetPlan's BudgetRadar role, Active plan selection, remaining-budget calculation, and API direction. Recommendations from report 014 are not recorded as accepted decisions.

## Git Summary

- Files Changed: 3
- Files Added: 1
- Files Deleted: 0
- Insertions: Not available
- Deletions: Not available

Counts describe this task's attributed documentation paths. The repository already contained extensive uncommitted changes; line counts cannot be reliably attributed from the current Git baseline.

## Files Added

- `docs/AI_HISTORY/REPORTS/AI-20261222-015-budget-plan-budget-radar-decision-freeze.md` — decision status and unresolved options.

## Files Modified

- `docs/AI_HISTORY/INDEX.md` — indexed this report.
- `docs/AI_HISTORY/AI_SESSION.md` — updated the current phase and pending decisions.

## Files Deleted

None.

## DTO Changes

None.

## API Changes

None. API contract direction is documented as Pending.

## Repository Changes

None.

## Service Changes

None.

## Controller Changes

None.

## UI Changes

None.

## Database Changes

None.

## Tests

Not run (reason: documentation-only decision record; no code was changed).

`git diff --check` — passed.

Trace: Skipped (no program files changed).

## Risks

The worktree already contains extensive uncommitted BudgetRadar, Dashboard, Frontend, and BudgetPlan changes. This task only adds/updates documentation; no production code was modified. No files were staged or committed.

## Next Suggested Step

Obtain explicit product decisions for the Pending items below before implementing BudgetPlan read integration.

# BudgetPlan / BudgetRadar Integration Decisions

All decision statuses in this document are **Pending**. The report 014 recommendations are design suggestions only and are not approvals.

## 1. BudgetPlan as a BudgetRadar Source

**Decision Status: Pending**

Open question: Should BudgetPlan provide an optional planned-limit value to the BudgetRadar read flow?

Alternatives to decide:

- Keep BudgetPlan independent and expose its planning read separately.
- Integrate it as an optional input to BudgetRadar while preserving all current recorded-data fields.

Boundary that must remain explicit: BudgetPlan may describe a configured plan limit, but it does not replace Transaction as the source of actual activity or become an income/forecast source. Whether and how it is composed with BudgetRadar is not decided.

## 2. Active BudgetPlan Selection Policy

**Decision Status: Pending**

Open questions:

- Which period-matching rule selects a plan for a BudgetRadar request: exact start/end match, containing `currentDate`, or another rule?
- What should the read do when no Active plan matches?
- What should the read do when multiple Active plans match?
- Should Active date ranges be required to be non-overlapping, and if so, how will activation enforce that atomically?

No selection strategy is approved. Do not select the first/newest/largest plan or sum multiple limits by default. `GetActiveAsync` returns all matching plans, and the overlap helper is not currently wired into CRUD or activation.

## 3. Remaining Budget Calculation Boundary

**Decision Status: Pending**

The existing `RemainingLivingBudget` calculation remains:

```text
PeriodIncome - FixedCommitmentTotal - PeriodLivingExpense
```

It is a legacy BudgetRadar value, not a BudgetPlan remainder. A possible plan comparison is:

```text
BudgetPlan limit - eligible actual expenses within the matched period
```

This formula and its presentation are not approved. Product decisions are needed for:

- Which actual expenses count, including Living, uncategorized, Goal Purchase, transfer, refund, soft-deleted, and fixed-commitment payment transactions.
- Whether a negative remainder is preserved to show overspending or clamped.
- How fixed commitments are represented without double-counting payments already in actual expenses.
- How an explicit zero limit differs from no configured plan.
- Currency, precision, and rounding for comparison.

Do not rename or overwrite `RemainingLivingBudget`, `TodayRemaining`, or other existing Radar values as a plan remainder.

## 4. API Contract Direction

**Decision Status: Pending**

Options from report 014:

- **Additive BudgetRadar response:** add a nullable, distinct BudgetPlan section to the existing `GET /api/budget/radar?currentDate=...` response while preserving all current fields and meanings.
- **Separate planning read endpoint:** expose a plan-versus-actual read separately from BudgetRadar.

The choice, response shape for no-plan and multiple-plan cases, and error/status behavior are not decided. No contract change is approved for implementation.

## Decision Register

| Topic | Status | Decision |
|---|---|---|
| BudgetPlan is an optional BudgetRadar input | Pending | None |
| Period matching / Active plan selection | Pending | None |
| Multiple Active plan behavior | Pending | None |
| Plan remaining formula and eligible actual-spend rules | Pending | None |
| Additive BudgetRadar DTO or separate endpoint | Pending | None |

Other related items remain Pending as recorded in report 014, including canonical period basis, active-range overlap enforcement, money/currency/rounding policy, and access to Domain lifecycle transitions through Application/API operations.
