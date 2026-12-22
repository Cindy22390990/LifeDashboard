# Budget Radar V4 Read Slice Contract Review

## 1. Current Read Slice

```text
Database
  ↓
Repositories
  - ISettingRepository / SettingService: payday setting
  - ITransactionRepository: period income
  - IBudgetRadarQueryRepository: expense and goal-purchase aggregates
  - IFixedCommitmentRepository: active commitments for payroll month
  ↓
BudgetRadarService
  - selects payday period and coordinates reads
  ↓
BudgetRadarAssembler
  - constructs BudgetSnapshot and BudgetRadarReadModel
  - projects a subset into RadarStateDto
  ↓
BudgetRadarController
  - GET /api/budget/radar
  ↓
dashboardV4Client.getBudgetRadar
  ↓
useBudgetRadarReadQuery(currentDate)
  ↓
BudgetPage / V4 DashboardPage
  ↓
DashboardBudgetPreview
```

The diagram follows the read-data direction. The HTTP request enters the
controller first, which calls the application service; the repositories then
read the database before the response returns through the assembler and API.

Relevant implementation:

- Backend: [BudgetRadarController.cs](../LifeDashboard.Api/Controllers/BudgetRadarController.cs),
  [BudgetRadarService.cs](../LifeDashboard.Application/Services/BudgetRadarService.cs),
  [BudgetRadarAssembler.cs](../LifeDashboard.Application/Services/BudgetRadarAssembler.cs),
  [BudgetRadarReadModel.cs](../LifeDashboard.Application/Models/ReadModels/BudgetRadarReadModel.cs),
  [RadarStateDto.cs](../LifeDashboard.Application/Models/DTOs/RadarStateDto.cs),
  [BudgetRadarQueryRepository.cs](../LifeDashboard.Infrastructure/Repositories/BudgetRadarQueryRepository.cs).
- Frontend: [dashboardV4Client.ts](../LifeDashboard.Web/src/api/dashboardV4/dashboardV4Client.ts),
  [useBudgetRadarReadQuery.ts](../LifeDashboard.Web/src/hooks/dashboardV4/useBudgetRadarReadQuery.ts),
  [BudgetPage.tsx](../LifeDashboard.Web/src/presentation/pages/dashboard-v4/budget/BudgetPage.tsx),
  [DashboardBudgetPreview.tsx](../LifeDashboard.Web/src/presentation/pages/dashboard-v4/dashboard/components/DashboardBudgetPreview.tsx),
  [dashboardBudgetCalculations.ts](../LifeDashboard.Web/src/presentation/pages/dashboard-v4/dashboard/utils/dashboardBudgetCalculations.ts),
  [budgetRadar.ts](../LifeDashboard.Web/src/domain/budgetRadar.ts).

## 2. Current API Contract

### Endpoint

- **URL:** `/api/budget/radar`
- **Method:** `GET`
- **Request parameter:** required query parameter `currentDate` in `yyyy-MM-dd` format.
- **Authorization:** required.
- **Observed error behavior:** missing `currentDate` returns 400; missing user system settings returns 404.
- **Response:** `RadarStateDto`; the V4 client calls the same unversioned API route.

### Response fields

| Field | Source | Current calculation | Business meaning / limitation |
|---|---|---|---|
| `dailySafeLimit` | `BudgetSnapshot.RemainingLivingBudget` and `RemainingDays` | `remainingLivingBudget / remainingDays`, rounded to 2 decimal places using `AwayFromZero`. Remaining days include `asOfDate`. | Suggested daily amount for the rest of the payroll cycle. It uses the current living-budget calculation, which does not include uncategorized expenses or goal purchases. |
| `todaySpent` | Transactions in `BudgetRadarQueryRepository` | Sum of current-date expenses in the `Living` bucket, for the authenticated user and payroll period; linked Goal Purchase expenses are excluded. | Today's categorized living expenses. |
| `todayRemaining` | `todaySpent` and `dailySafeLimit` | `dailySafeLimit - todaySpent`; it may be negative. | Remaining suggested spend for today under the current formula. |
| `remainingDays` | Payday period from `BudgetRadarService` | Inclusive day count: `periodEndDate - asOfDate + 1`. | Number of days remaining in the current payroll cycle, including the query date. |
| `totalLivingBudget` | Period income and active fixed commitments | `periodIncome - sum(activeCommitment.MonthlyAmount)`. | Currently labeled a living-budget total, but in fact represents disposable funds after fixed commitments. It is not sourced from a separate living-budget cap. |
| `remainingLivingBudget` | `totalLivingBudget` and categorized living expenses | `totalLivingBudget - periodLivingExpense`; uncategorized and Goal Purchase expenses are not deducted. | Remaining amount under the current formula, which can overstate remaining day-to-day funds if excluded expense types should count against it. |
| `uncategorizedExpenseAmount` | Period expenses with `CategoryId == null` | Sum for the authenticated user and payroll period; Goal Purchase expenses are excluded by the base expense query. | Total unattributed expense amount. The response has no count or remediation link. |

The current response does **not** return `asOfDate`, period start/end, period
income, fixed-commitment total/details, goal-purchase total/count, category
budgets, or a budget-health status. These values must not be inferred by the
client from fields that have different semantics.

## 3. Feature Intent Comparison

The reference is [DashboardV4FeatureIntent.md](./DashboardV4FeatureIntent.md),
section 「5. 預算（Budgets）」 and the review in
[BudgetRadarReadSliceReview.md](./BudgetRadarReadSliceReview.md).

| Intent | Current support | Missing | Risk |
|---|---|---|---|
| 可支配生活預算 | Period income less active fixed commitments is calculated and returned as `totalLivingBudget`. | The Intent separates disposable funds from a smaller living-budget limit and other available funds. No independent cap source is used by Radar. | Showing disposable funds as the living-budget limit may mislead users about their spending boundary. |
| 今日安全額度 | Daily safe limit, today spent/remaining, and remaining days are calculated and displayed. | A confirmed living-budget cap and a decision about uncategorized expense treatment are prerequisites for aligning the amount with the intended safety boundary. | The daily suggestion inherits the current budget-base mismatch and excluded-expense behavior. |
| 預算健康狀態 | No health-status field or threshold policy exists in the V4 Radar response. The intent shows safe/near/over states for category progress; legacy mock UI contains illustrative status. | Approved status vocabulary and thresholds, and authoritative inputs for evaluating them. | Reusing mock status or inventing thresholds would present unsupported conclusions as real user data. |
| 固定支出影響 | Active commitments for the payroll month are queried; their `MonthlyAmount` values are summed and subtracted from period income. | The total and optional itemized breakdown are not returned by the API. | Users cannot see or verify the source of the amount deducted from available funds. |
| 目標支出影響 | Goal Purchase transactions are aggregated separately by the query repository; amount/count are passed into `BudgetSnapshot`. | The response omits those metrics; current remaining living budget excludes them. The rule for how they affect disposable/other funds is not expressed in the API. | Goal spending is invisible in this read contract, and callers cannot distinguish it from other excluded spending. |
| 週期性分析 | A caller may supply a date and the service selects the corresponding payday cycle. | The response omits cycle boundaries; the V4 page requests today's date only. No historical-cycle series or comparison is returned. | UI cannot label or navigate periods reliably, or compare multiple periods from this response. |

## 4. Source of Truth Review

| Question | Current source of truth | Finding |
|---|---|---|
| Budget limit comes from where? | `BudgetSnapshot.Calculate`: `periodIncome - fixedCommitmentTotal`. | There is no separate persisted living-budget limit in this flow. `SystemSettingDto` has a `Living` allocation value, but `BudgetRadarService` reads only `Payday`; the allocation is not currently used as a Radar cap. Do not assume it is the approved source. |
| Category budget comes from where? | No category-budget repository, entity/read DTO, or API was found in the reviewed flow. | No authoritative category limit source is currently available to this read slice. |
| Goal impact comes from where? | Period transactions linked by `GoalId` to a user-owned goal whose type is `Purchase`. | The repository calculates expense total and count; the assembler passes both into the snapshot. They are separate from living expenses and omitted from `RadarStateDto`. |
| Fixed commitment impact comes from where? | `IFixedCommitmentRepository.GetActiveForPayrollPeriodAsync(userId, payrollPeriodMonth)`. | The assembler sums active commitments' `MonthlyAmount`; the snapshot subtracts that total from income. |
| Transaction aggregation comes from where? | Persisted transactions through `ITransactionRepository` and EF Core `BudgetRadarQueryRepository`, scoped by user and period. | Income is aggregated by `TransactionType.Income`; living expenses by `Expense` plus `BucketType.Living`; today's expenses use the same classification; uncategorized expenses use `CategoryId == null`. Goal Purchase expenses are separately aggregated and excluded from the general expense query. |

## 5. Recommended V4 Read Contract

The following is a **proposal only**, not an implementation or an approved
product contract. Required fields that depend on an unresolved source of truth
must remain a contract-freeze decision.

```jsonc
{
  "asOfDate": "YYYY-MM-DD", // required; date used to calculate this snapshot
  "period": {               // required; one payday-cycle snapshot, not history
    "startDate": "YYYY-MM-DD",
    "endDate": "YYYY-MM-DD"
  },
  "funding": {
    "periodIncome": 0,             // required; transaction aggregate
    "fixedCommitmentTotal": 0,     // required; active commitment aggregate
    "disposableFunds": 0,          // calculated: income - fixed commitments
    "livingBudgetLimit": 0,        // required after authoritative source is decided
    "otherAvailableFunds": 0       // calculated only after meaning is approved
  },
  "livingBudget": {
    "periodSpent": 0,              // required; expense inclusion policy must be frozen
    "remaining": 0                 // calculated from limit and period spending
  },
  "daily": {
    "remainingDays": 0,             // required; inclusive of asOfDate
    "safeLimit": 0,                 // calculated from remaining / remainingDays
    "todaySpent": 0,                // required; classified transaction aggregate
    "todayRemaining": 0             // calculated: safeLimit - todaySpent
  },
  "uncategorizedExpenses": {
    "count": 0,                     // required if the intent's warning is supported
    "total": 0
  },
  "goalPurchases": {                // optional; separate from living spending
    "transactionCount": 0,
    "expenseTotal": 0
  },
  "fixedCommitments": {             // optional detail; total remains in funding
    "items": []
  },
  "budgetHealthStatus": "..." ,     // optional; only after thresholds are approved
  "categoryBudgets": []             // optional; only after data source and scope exist
}
```

### Field classification

- **Required context:** `asOfDate`, `period.startDate`, `period.endDate`. These
  make the date and payroll-cycle basis explicit.
- **Required source values:** `funding.periodIncome`,
  `funding.fixedCommitmentTotal`, `livingBudget.periodSpent`,
  `daily.todaySpent`, and `uncategorizedExpenses.count/total`.
- **Required after a product/data decision:** `funding.livingBudgetLimit`.
  Without an authoritative source, the contract cannot truthfully distinguish
  a cap from disposable funds.
- **Calculated:** `funding.disposableFunds`,
  `funding.otherAvailableFunds`, `livingBudget.remaining`,
  `daily.remainingDays`, `daily.safeLimit`, and `daily.todayRemaining`.
  Calculation semantics, rounding, and whether uncategorized/goal expenses
  reduce each balance must be frozen explicitly.
- **Optional:** goal-purchase summary, fixed-commitment details,
  category-budget items, and budget-health status. These remain optional until
  their product scope, source, and empty/unavailable semantics are approved.
- **Not included in this single-snapshot proposal:** historical cycle series.
  The current request is date-based and returns one cycle. A trend/history
  contract should be considered separately if multi-cycle analysis is approved.

The current `totalLivingBudget` and `remainingLivingBudget` fields should not
silently be reinterpreted. If the proposed distinct fields are adopted, retain
the existing fields with their existing behavior during a compatible
transition, or use a new version only if a breaking semantic change is
required.

## 6. Migration Decision

| Option | Trade-offs |
|---|---|
| **A. Keep existing API unchanged** | Lowest implementation risk and no contract migration, but cannot provide the Intent's separate cap/disposable amounts, cycle dates, goal/fixed breakdowns, category budgets, or health state. Suitable only for a deliberately smaller slice. |
| **B. Extend existing API (recommended)** | Smallest vertical-slice change. Add clearly named fields while retaining current fields and semantics, so existing consumers remain compatible. Requires resolving source-of-truth and expense-inclusion policies before the new fields are frozen. Avoid changing the meaning of `totalLivingBudget` in place. |
| **C. Create a new V4 API** | Clean versioned boundary if the old response must change meaning or a substantially different contract is approved. Adds another route and compatibility surface, and risks duplicating query/assembly logic unless both APIs share the same application read model. |

**Recommendation:** Choose **B, additive extension of the existing endpoint**,
because the V4 frontend already consumes it and the current slice can be
extended without introducing a second read path. Preserve old field semantics.
Choose C only if the product decision requires breaking semantics or a separate
versioned lifecycle; do not create a V4 route solely to rename the existing
response.

## Review Boundary

This is a contract review only. No production code, UI, schema, or existing
documentation was changed. No migration, build, or test was run. Only this
review file was added; it was not staged or committed.
