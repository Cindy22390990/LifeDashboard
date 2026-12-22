---
ID: AI-20261222-014-budget-plan-budget-radar-integration-review
AI: Copilot
Session: 6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Date: 2026-12-22
Branch: main
Commit: None (uncommitted)
Author: Copilot
---

# Task

BudgetPlan Phase 5 — BudgetRadar Integration Review Only

## Objective

Review the boundary and possible integration of BudgetPlan with the existing BudgetRadar flow. This is analysis only; do not modify production code or decide pending product rules by assumption.

## Summary

No source code modified.

Reviewed the Phase 0 decision/readiness reports, BudgetPlan API/domain reports, and the current BudgetRadar service, assembler, read model, and controller. BudgetRadar currently has no BudgetPlan dependency. The report distinguishes its existing recorded-data calculations from a proposed plan-cap comparison and identifies the product decisions needed before integration.

## Git Summary

- Files Changed: 3
- Files Added: 1
- Files Deleted: 0
- Insertions: Not available
- Deletions: Not available

Counts describe only this review's attributed files. The worktree already contained extensive uncommitted changes, and the new report has no Git diff baseline for line counts.

## Files Added

- `docs/AI_HISTORY/REPORTS/AI-20261222-014-budget-plan-budget-radar-integration-review.md` — current integration boundary, options, recommendations, and pending decisions.

## Files Modified

- `docs/AI_HISTORY/INDEX.md` — indexed this report.
- `docs/AI_HISTORY/AI_SESSION.md` — updated the current phase and review follow-ups.

## Files Deleted

None.

## DTO Changes

None. DTO changes are discussed only as API contract options.

## API Changes

None. No route or response contract was changed.

## Repository Changes

None. Existing BudgetPlan and BudgetRadar repository behavior is reviewed only.

## Service Changes

None.

## Controller Changes

None.

## UI Changes

None.

## Database Changes

None.

## Tests

Not run (reason: documentation-only integration review; no code was changed).

`git diff --check` — passed.

Trace: Skipped (no program files changed).

## Risks

- The worktree already contained uncommitted BudgetRadar, Dashboard, Frontend, and BudgetPlan changes. This task changed documentation only; those production files were not edited.
- The canonical BudgetPlan period and eligible actual-spend definition are unresolved, so selecting a plan or computing plan remaining against the existing Payday period would be premature.
- There are no staged files; no commit was created.

## Next Suggested Step

Resolve the pending period matching, actual-spend attribution, multiple-active-plan behavior, remaining-value semantics, and response-contract decisions before implementing any BudgetRadar integration.

# BudgetPlan and BudgetRadar Integration Review

## 1. BudgetPlan Responsibility Boundary

BudgetPlan is the user's explicit plan limit over a persisted period. Its responsibility is the configured cap and plan lifecycle; it is not the actual transaction ledger, income source, fixed-commitment schedule, or spending-analysis engine.

The current BudgetRadar responsibility is a read composition of recorded income/expenses, active FixedCommitments, Goal Purchase aggregates, and the current Payday period. If integrated, BudgetPlan should be an additional, optional planning input. It must not replace Transaction data or change the meaning of existing BudgetRadar values.

Verified current flow:

```text
BudgetRadarController
    → BudgetRadarService
        → transaction / expense / Goal Purchase / FixedCommitment reads
        → BudgetRadarAssembler
            → BudgetRadarReadModel (BudgetSnapshot + commitments + uncategorized count)
        → BudgetRadarReadDto
```

BudgetPlan is absent from the controller, service dependencies, assembler inputs, and read model. The current `/api/budget-plans` CRUD creates Draft plans; there is no Application/API operation to activate one. Therefore the current API flow cannot yet provide an Active plan to BudgetRadar.

## 2. Should BudgetPlan Become a BudgetRadar Data Source?

**Recommendation: yes, as an optional source of planned-limit data only; not as a source of actuals.** Keep Transaction as the source for recorded activity. An unconfigured plan must not prevent BudgetRadar from returning its existing data.

Integration should wait until the plan period can be matched unambiguously to the requested Radar period. Report 007 recommends Payday Cycle for compatibility, but records that recommendation as Pending. BudgetRadar derives its period from `SystemSetting.Payday`; BudgetPlan stores explicit dates. A Calendar Month plan or a changed Payday could produce a date window different from the one used by Radar.

Preserve the existing response fields and meanings. A configured plan limit must be separately named and must not overwrite `TotalLivingBudget`, `RemainingLivingBudget`, `DailySafeLimit`, or recorded income/expense fields.

## 3. Dashboard Behavior When Multiple Active Plans Match

The repository's `GetActiveAsync(userId, asOfDate)` returns a collection of every same-user Active plan satisfying the inclusive date test:

```text
StartDate <= asOfDate <= EndDate
```

The query deliberately does not choose a first result. The Domain Rules phase added an overlap-existence query but did not wire it into CRUD or activation, so multiple Active plans covering the same date remain possible. The no-overlap policy is not being enforced.

Recommended read behavior:

- **Zero matches:** continue showing existing BudgetRadar data and represent the plan as unconfigured/null, not as a zero cap.
- **One match:** it may be included only if the product-approved plan period also matches the Radar period.
- **More than one match:** do not take the first, newest, largest, or sum the limits. Treat the result as ambiguous and surface an explicit conflict/data-integrity outcome, or an explicitly designed ambiguity state.

The precise HTTP status and Dashboard presentation for multiple matches remain Pending. An arbitrary single-plan selection would make the displayed cap dependent on query ordering and could make the plan-versus-actual figure misleading.

## 4. Remaining Budget Calculation

The current legacy BudgetRadar values are calculated by `BudgetSnapshot` as:

```text
TotalLivingBudget     = PeriodIncome - FixedCommitmentTotal
RemainingLivingBudget = TotalLivingBudget - PeriodLivingExpense
DailySafeLimit        = round(RemainingLivingBudget / inclusive RemainingDays, 2, AwayFromZero)
TodayRemaining        = DailySafeLimit - TodayLivingExpense
```

`GoalPurchaseExpenseTotal` is carried separately in the snapshot/read DTO; it is not part of the `RemainingLivingBudget` calculation. These legacy metrics are not a BudgetPlan limit or a plan-remaining value.

**Proposed separate plan comparison (not approved):**

```text
PlanRemaining = BudgetPlan.BudgetLimit - EligibleActualExpenseWithinMatchedPeriod
```

Keep the result signed so a negative value can communicate overspending; do not clamp it to zero or label it “safe to spend” without a separate product decision. The eligible actual-expense definition is not settled. In particular:

- Decide whether Living expenses, uncategorized expenses, and Goal Purchase transactions are included.
- Decide how transfers, refunds, and soft-deleted transactions are treated.
- Do not subtract FixedCommitment declarations again if their paid transactions are already included in actual spending; define how unpaid recurring commitments are displayed separately.
- Do not infer forecast income or subtract a planned item that has not been settled into an actual transaction.
- Keep an explicit zero cap distinct from no configured plan.

No plan-remaining calculation should be added until the spend attribution and period matching rules are approved.

## 5. API Contract Options

The existing read route is `GET /api/budget/radar?currentDate=yyyy-MM-dd`. It returns `BudgetRadarReadDto`; the controller requires `currentDate` and delegates to `IBudgetRadarService`. The separate BudgetPlan API currently exposes owner-scoped CRUD, not a current-plan query or lifecycle operation.

| Option | Benefits | Trade-offs |
|---|---|---|
| **A. Add an optional plan section to BudgetRadarReadDto** | One read call for the Dashboard; the response can keep plan limit/period/status separate from existing recorded and legacy fields. Existing BudgetRadar fields can remain unchanged. | Requires period matching and multi-match behavior first; changes the existing response shape and adds BudgetPlan query responsibility to the read path. |
| **B. Add a separate plan-vs-actual read endpoint** | Keeps BudgetPlan read contract and BudgetRadar's existing DTO/service boundary separate; can evolve independently. | Dashboard needs coordinated reads and loading/error states; period alignment and overlap ambiguity still need resolution, and duplicating actual-spend queries is a risk. |

**Recommendation (not a decision):** Prefer an additive optional BudgetPlan section on the existing BudgetRadar read response if the Dashboard needs one coherent period-vs-plan view. Preserve every current field's meaning, return no-plan distinctly, and define an explicit ambiguous-match outcome. Choose a separate endpoint if product/API ownership requires BudgetPlan to remain an independent read resource. Do not implement either option yet.

The response must not silently equate the current BudgetRadar Payday period with the BudgetPlan period until the canonical period and matching rule are accepted.

## 6. Pending Product Decisions

1. **Canonical period and matching:** Payday Cycle or Calendar Month for BudgetPlan; exact-boundary match versus containing-date match; treatment when stored plan dates differ from the Radar Payday period.
2. **Active-plan uniqueness and overlap:** whether concurrent Active plans for one user may overlap, how activation enforces the decision atomically, and what the read contract does when legacy/conflicting matches exist. `ExistsOverlapAsync` is currently only a helper.
3. **Actual-spend attribution:** inclusion/exclusion of Living, uncategorized, Goal Purchase, transfer, refund, soft-deleted, and fixed-commitment payment transactions.
4. **Remaining semantics:** whether over-budget values remain negative or clamp; name and presentation of the value; whether it is distinct from legacy `RemainingLivingBudget` and `TodayRemaining`.
5. **No-plan and zero-cap semantics:** represent missing plan separately from an explicit zero limit, including response shape and Dashboard state.
6. **Money policy:** currency assumption, precision, and rounding semantics for comparing the stored cap with transaction totals.
7. **Multiple Active matches:** error/ambiguity response and Dashboard recovery/display behavior; never select an arbitrary first result.
8. **API contract:** additive BudgetRadar DTO field or separate planning read endpoint; backward compatibility and ownership of combined-read orchestration.
9. **Lifecycle access:** how a Draft plan becomes Active through Application/API operations; the existing CRUD API does not expose the Domain transition methods.

The transition method rules themselves were implemented per the explicit user decisions recorded in report 013. That does not resolve the missing Application/API operations or the remaining period, overlap, amount, and read-contract decisions above.
