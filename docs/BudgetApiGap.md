# Budget V4 API Gap

## Scope and conclusion

This gap analysis compares the current backend contracts with the Budget UI and
setup requirements in `DashboardV4FeatureIntent.md`, especially its period fund
summary, lifestyle budget progress, category budgets, and recommendations.

**No code is implemented by this document.**

The current Radar calculation has much of the raw data needed for a period
summary, but its public DTO exposes only a subset. More importantly, the
current `BudgetSnapshot.TotalLivingBudget` is calculated as
`PeriodIncome - FixedCommitmentTotal`. In the feature intent these are distinct
values: that subtraction is disposable income, while the lifestyle budget is
a separately configured cap. The current `RemainingLivingBudget` and daily
safe limit are based on the former, not the specified lifestyle cap.

## Existing contracts to reuse

| Existing contract | Reusable capability | Limitation |
|---|---|---|
| `GET /api/budget/radar?currentDate=...` → `RadarStateDto` | Current payroll-period Radar calculations, period expense, uncategorized expense amount, daily values | Does not return period dates, income, commitment total, period spend, or an explicit lifestyle budget cap. Current total/remaining values use income less commitments as the budget base. |
| `BudgetRadarReadModel` → `BudgetSnapshot` | Internal period dates, recorded period income, fixed commitment total, total and remaining living budget, expense totals | These are internal calculation data. There is no planned-income or separate lifestyle-cap value. |
| `ITransactionRepository.GetTotalAmountAsync(...)` | Sum recorded income for an arbitrary period | Returns actual transaction income, not expected/planned income. |
| `IFixedCommitmentRepository.GetActiveForPayrollPeriodAsync(...)` | Active commitments for the payroll-period month | The aggregate is calculated in the assembler; the Radar response does not return the total or details. |
| `IBudgetRadarQueryRepository.GetExpenseSummaryAsync(...)` | Period spend for `BucketType.Living`, today's Living spend, uncategorized amount | The query currently includes only Living bucket spend; it does not return Entertainment spend, uncategorized count, or per-category spend. |
| `GET /api/fixed-commitments/summary?month=yyyy-MM` | Commitment total and active items for a month | Supporting commitment API; not a single Budget period response. |
| `GET/POST/PUT /api/setting` → `SystemSettingDto` | Payday and allocation percentages | No expected income or period lifestyle budget cap. |
| `IV4CategoryReader.GetCategoriesAsync(...)` | Category metadata and usage information for a date range | Does not return a category budget limit, amount spent, remaining amount, or recommendation. |

## Missing contracts by capability

“Missing” below means no existing public V4 contract with the required meaning.
Where existing internals or methods can be reused, that is called out rather
than proposing a duplicate.

### 1. Period fund summary

| Layer | Gap / current state |
|---|---|
| DTO | **Missing V4 summary DTO.** `RadarStateDto` does not expose `PeriodStartDate`, `PeriodEndDate`, recorded period income, fixed commitment total, period living expense, or named disposable income. |
| ReadModel | **Partially present.** `BudgetRadarReadModel` contains a `BudgetSnapshot` with dates, actual income, commitment total, and expenses. It is not a V4 summary contract and has no planned income or distinct lifestyle cap. Reuse and extend it rather than duplicating the existing period data. |
| Repository method | **No new aggregation method needed for the current actual-data summary**, provided current Living-only expense semantics are intended. The existing Radar query filters period spend to `BucketType.Living`; the intent's category-limit section also discusses Entertainment categories. If Entertainment spend is meant to contribute to the overall lifestyle budget, extend the existing expense aggregation rather than add a duplicate query. |
| Service | **Partially present.** `BudgetRadarService` calculates the period and `BudgetRadarAssembler` builds the internal snapshot, but the service maps only to the smaller Radar DTO. |
| Controller endpoint | **Missing a V4 period-summary response.** `GET /api/budget/radar` exists, but its current response does not satisfy this contract. |

### 2. Expected income and lifestyle budget configuration

The feature intent shows both an expected income input and a separate
per-period lifestyle budget cap. Neither is represented by the current
`SystemSetting` contract.

| Layer | Gap / current state |
|---|---|
| DTO | **Missing fields.** `SystemSettingDto` has no expected-income or lifestyle-cap property. A Budget summary response also needs to expose the values used for the selected period. |
| ReadModel | **Missing values.** `BudgetRadarReadModel` and `BudgetSnapshot` have actual `PeriodIncome`, but no planned/expected income or separately configured lifestyle cap. |
| Repository method | **No additional method required if these values are persisted on `SystemSetting`.** Existing `ISettingRepository.GetByUserIdAsync`, `AddAsync`, and `UpdateAsync` already read/write that entity. The entity and database schema would still need the new persisted values. |
| Service | **Missing Budget semantics.** `SettingService` can carry new setting fields through its existing read/write path, but the Budget calculation does not load or use them. Extend the existing Budget service/assembler or a V4 summary service. |
| Controller endpoint | **No new settings route required for the smallest design.** Extend `GET/POST/PUT /api/setting` with the configuration fields. The values must also be returned by the proposed period-summary endpoint. |

### 3. Disposable income, other available funds, and lifestyle progress

The intent defines:

- `DisposableIncome = ExpectedIncome - FixedCommitmentTotal`
- `OtherAvailableFunds = DisposableIncome - LifestyleBudget`
- `RemainingLifestyleBudget = LifestyleBudget - PeriodLivingExpense`

The current Radar formula instead sets `TotalLivingBudget` to recorded income
minus commitments and subtracts living expenses from that total. That does not
represent the separate lifestyle cap and other-funds breakdown shown in the
intent.

| Layer | Gap / current state |
|---|---|
| DTO | **Missing distinct fields** for `ExpectedIncome`, `DisposableIncome`, `LifestyleBudget`, `OtherAvailableFunds`, and `RemainingLifestyleBudget` with the intent's meanings. Existing `TotalLivingBudget` / `RemainingLivingBudget` names are not sufficient because their current calculation uses a different base. |
| ReadModel | **Missing distinct calculations.** The current snapshot has a derived income-minus-commitments total and its remaining amount, but not the lifestyle cap or other available funds. |
| Repository method | **No extra aggregation method needed** once expected income and lifestyle cap have a persisted source. Existing repositories already provide active commitments and period spend. |
| Service | **Missing calculations against the configured cap.** Compute disposable income, other available funds, remaining lifestyle budget, and daily safe limit using their defined inputs. |
| Controller endpoint | **Missing V4 response fields.** Include these values in the period-summary response; do not silently relabel the existing Radar values. |

### 4. Uncategorized-spend count

The feature intent displays both a transaction count and total amount for
expenses without a Budget assignment. The existing Radar query returns amount
only.

| Layer | Gap / current state |
|---|---|
| DTO | **Missing `UncategorizedExpenseCount`.** |
| ReadModel | **Missing count** in `BudgetExpenseSummary` and the public-facing summary model. |
| Repository method | **Extend the existing `GetExpenseSummaryAsync` query/result** to aggregate the count alongside the amount; a separate repository method is unnecessary. |
| Service | **Extend the existing assembler/service mapping** to carry the count. |
| Controller endpoint | **Add the count to the period-summary response.** No separate endpoint is needed. |

The feature intent describes expenses with no Budget attribution. Current code
counts only expenses with no category ID. `Category.BucketType` is non-nullable,
so a categorized-but-unassigned-to-a-Budget-bucket state is not represented by
the current Category model. The intended meaning of “unassigned” must be
aligned with the domain before treating the existing amount as equivalent.

### 5. Category limits and progress

The feature intent includes optional per-category budget limits and progress
(spent, remaining, percentage, and threshold state). No category-limit
configuration or progress contract was found.

The intent says an unset category-level limit does not remove that category's
spend from the period lifestyle total. It presents both Living and
Entertainment categories for optional individual limits, while the current
Radar period-spend aggregate includes only `BucketType.Living`. The total-spend
inclusion rule should be made consistent with that behavior.

| Layer | Gap / current state |
|---|---|
| DTO | **Missing** category-limit write DTO and category progress response item. |
| ReadModel | **Missing** a category-budget item containing the category, configured limit (nullable for unlimited), actual period spend, remaining amount, usage percentage, and status. |
| Repository method | **Missing** category-limit persistence operations and a date-range query that returns spend grouped by category. Existing category reads provide metadata/usage counts, not spend aggregates or limits. |
| Service | **Missing** category-limit management and period progress composition. |
| Controller endpoint | **Missing** write API for category limits and a read response. The smallest surface can return category progress as part of the period summary and use one bulk `PUT` to save limits. |

### 6. Three-period category recommendations

The feature intent describes recommendations based on the latest three
completed Budget periods, with a data-insufficient state before three periods
are available. No recommendation DTO, read model, query, or service exists.

| Layer | Gap / current state |
|---|---|
| DTO | **Missing** recommendation result, history-availability status, period range, per-category historical average, and proposed amount. |
| ReadModel | **Missing** completed-period spend history and recommendation projection. |
| Repository method | **Missing** a query for category spend grouped by each of the latest completed payroll periods. Existing transaction aggregation does not provide this grouped history. |
| Service | **Missing** completed-period selection, average/recommendation calculation, and the fewer-than-three-period state. |
| Controller endpoint | **Missing** recommendation read contract. It may be an opt-in `includeRecommendations` part of the period summary or a separate on-demand GET. Saving selected recommendations can use the category-limit bulk write API. |

## Missing-contract summary

| Capability | DTO | ReadModel | Repository method | Service | Controller endpoint |
|---|---|---|---|---|---|
| Period dates and actual-data summary | Missing public fields | Existing snapshot is reusable | Existing methods suffice | Existing path needs output mapping | Missing V4 summary response |
| Expected income and lifestyle cap | Missing setting/response fields | Missing values | No new method if persisted on existing setting; entity/schema fields are missing | Existing settings path can persist; Budget calculation must consume | Extend existing settings routes and add summary response |
| Disposable/other funds and cap-based progress | Missing distinct fields | Missing distinct values/calculation | Existing input queries suffice | Missing correct calculation | Include in summary response |
| Uncategorized expense count | Missing | Missing count | Extend existing expense-summary query | Extend mapping | Include in summary response |
| Category limits/progress | Missing | Missing | Limit CRUD and grouped spend query missing | Missing | Bulk write plus summary read |
| Recommendations | Missing | Missing | Three-period category aggregate missing | Missing | Opt-in summary section or on-demand GET |

## Smallest proposed API additions

This proposal minimizes new routes and reuses the existing Budget and Settings
paths. It is a contract proposal only.

### 1. Extend existing settings fields

Add the Budget setup values to `SystemSettingDto` and its existing
`GET/POST/PUT /api/setting` contract:

- `ExpectedMonthlyIncome`
- `LifestyleBudgetLimit`

Persist them on the existing settings record. The current settings repository
already reads and writes that record, so a new repository method is not needed
for this approach. A schema change is still required. Confirm whether the
lifestyle limit is per payroll period and whether the monthly expected-income
value is applied unchanged to each payroll period; the contract should not
silently assume a different proration rule.

### 2. Add one V4 period-summary read

Add an authenticated
`GET /api/budget/v4/period-summary?currentDate=yyyy-MM-dd` to the existing
`BudgetRadarController`, returning a dedicated `BudgetPeriodSummaryDto`.
Keep `/api/budget/radar` and its existing DTO semantics unchanged.

The response should contain, at minimum:

- `PeriodStartDate`, `PeriodEndDate`
- `ExpectedIncome` and, if useful for reconciliation, `ActualPeriodIncome`
- `FixedCommitmentTotal`, `DisposableIncome`
- `LifestyleBudgetLimit`, `OtherAvailableFunds`
- `PeriodLivingExpense`, `RemainingLifestyleBudget`
- `DailySafeLimit`, `TodaySpent`, `TodayRemaining`, `RemainingDays`
- `UncategorizedExpenseAmount`, `UncategorizedExpenseCount`
- `CategoryBudgets` (empty when none are configured; each item includes limit,
  spent, remaining, and progress/status fields)

The summary can reuse the existing period calculation, active commitment
lookup, and expense query. Extend the current internal Radar read model (or
introduce a V4-specific equivalent only if needed to keep legacy semantics
separate); do not duplicate the existing raw queries.

### 3. Add one bulk category-limit write

Add an authenticated
`PUT /api/budget/v4/category-limits` accepting a list of category IDs and
optional limits. The period-summary GET returns the saved limits, so a separate
category-limit GET is not required.

This requires persistence for per-category limits and a corresponding
repository operation. Saving accepted recommendations uses the same bulk PUT;
no separate recommendation-apply route is needed.

### 4. Include recommendations only on demand

For the recommendation drawer, either:

- add `includeRecommendations=true` to the period-summary GET and include
  recommendation readiness/results in its DTO; or
- add one on-demand `GET /api/budget/v4/recommendations?currentDate=...`.

The first option has fewer routes; the second isolates the historical query
and avoids that work for ordinary page loads. Both require the missing
three-completed-period category-spend query and recommendation calculation.

## Non-goals and compatibility notes

- Do not reinterpret `RadarStateDto.TotalLivingBudget` as the configured
  lifestyle cap. Its current calculation represents recorded period income
  minus commitments.
- Do not treat recorded transaction income as expected income. They are
  different values in the feature intent.
- Keep category limits optional; an unset limit must not prevent a category's
  spend from contributing to the overall lifestyle budget.
- Confirm which category buckets contribute to period lifestyle spend. The
  current Radar aggregate filters to `BucketType.Living`, while the intent also
  shows optional limits for `BucketType.Entertainment`.
- The proposed endpoint should be additive and should not change legacy
  Dashboard or Radar response behavior.
- This document proposes contracts only. It does not modify source code,
  persistence, API routes, or product specifications.

## Evidence

- `docs/DashboardV4FeatureIntent.md` — Budget period/fund summary, setup,
  uncategorized-spend notice, category limits, and recommendations.
- `docs/BudgetApiContractReview.md` — Existing backend endpoint, DTO,
  repository, and calculation inventory for the period/fund summary.
- `docs/BudgetGapAnalysis.md` — Existing category-budget, configuration, and
  recommendation gaps.
