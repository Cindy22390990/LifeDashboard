# Budget Period & Fund Summary Read Design

## 1. Scope

This document defines the first Budget V4 Vertical Slice:

- Budget Period
- Fund Summary
- Existing-period read only

This slice covers the period/fund overview shown in
`DashboardV4FeatureIntent.md`:

- payroll period start/end dates
- expected income
- fixed commitments
- disposable income
- lifestyle budget limit
- other available funds
- remaining lifestyle budget
- period and today budget progress
- uncategorized expense notice

It excludes category limits, category recommendation, Budget onboarding write
flows, category-level persistence, and historical period analysis.

No application code or API is implemented by this document.

## 2. Source of Truth

For this slice, `DashboardV4FeatureIntent.md` is the only product source.
The repository inventory in the following documents is used only to identify
existing implementation inputs:

- `BudgetCurrentArchitecture.md`
- `BudgetGapAnalysis.md`
- `BudgetApiContractReview.md`
- `BudgetApiGap.md`

The existing `RadarStateDto.TotalLivingBudget` has legacy meaning:
recorded period income minus fixed commitment total. It must not be relabeled
as the configured lifestyle budget limit.

## 3. Required fields

| Field | Existing API / internal source | Available now | Read-slice decision |
|---|---|---|---|
| Budget period label | Pay period calculation in `BudgetRadarService` | Internal only | Add period start/end fields to the summary DTO |
| Period start date | `BudgetSnapshot.PeriodStartDate` | Internal only | Reuse snapshot value |
| Period end date | `BudgetSnapshot.PeriodEndDate` | Internal only | Reuse snapshot value |
| Expected income | `SystemSettingDto` / `SystemSetting` | Missing | Requires a Budget setup value in settings |
| Actual period income | `BudgetSnapshot.PeriodIncome` | Internal only | Reuse for reconciliation if exposed; do not replace expected income |
| Fixed commitments total | `BudgetSnapshot.FixedCommitmentTotal` and fixed-commitment summary | Internal plus supporting API | Reuse active commitment aggregation |
| Disposable income | `PeriodIncome - FixedCommitmentTotal` currently exists in concept | Missing as a public named field | Add calculation using expected income and fixed commitments |
| Lifestyle budget limit | Allocation/settings only | Missing | Requires a separately configured lifestyle limit |
| Other available funds | No existing contract | Missing | `DisposableIncome - LifestyleBudgetLimit` |
| Period living expense | `BudgetSnapshot.PeriodLivingExpense` | Internal only | Reuse Living-bucket expense query |
| Remaining lifestyle budget | `BudgetSnapshot.RemainingLivingBudget` | Existing internals; legacy calculation | Recalculate from lifestyle limit minus period living expense |
| Daily safe limit | `BudgetSnapshot.DailySafeLimit` | Public in `RadarStateDto` | Reuse after recalculation from lifestyle limit |
| Today spent | `BudgetSnapshot.TodayLivingExpense` | Public in `RadarStateDto.TodaySpent` | Reuse |
| Today remaining | `BudgetSnapshot.TodayRemaining` | Public in `RadarStateDto.TodayRemaining` | Recalculate against the configured lifestyle limit |
| Remaining days | `BudgetSnapshot.RemainingDays` | Public in `RadarStateDto.RemainingDays` | Reuse |
| Uncategorized expense amount | `BudgetSnapshot.UncategorizedExpenseTotal` | Public in `RadarStateDto.UncategorizedExpenseAmount` | Reuse |
| Uncategorized expense count | No existing public/read model field | Missing | Deferred from this read slice unless the existing expense query can be extended without category-limit work |

## 4. Fields already available

The following fields already have an implementation-backed source:

- period start date
- period end date
- actual period income
- fixed commitment total
- period living expense
- remaining days
- today Living expense
- uncategorized expense amount
- goal-purchase exclusion data used by the existing Budget expense query

The existing sources are:

- `BudgetSnapshot`
- `BudgetSnapshot.Calculate`
- `BudgetRadarService.GetBudgetPeriod`
- `ITransactionRepository.GetTotalAmountAsync`
- `IFixedCommitmentRepository.GetActiveForPayrollPeriodAsync`
- `IBudgetRadarQueryRepository.GetExpenseSummaryAsync`
- `BudgetRadarAssembler`

## 5. Fields that can be assembled from existing APIs

For read-only composition only, existing sources can provide:

- period start/end from the existing payday period calculation
- actual period income from the transaction repository or existing income
  transaction read
- fixed commitment total from active fixed commitments
- period Living expense from `BudgetRadarQueryRepository`
- today Living expense
- uncategorized expense amount
- remaining days

No frontend should combine multiple APIs to reconstruct the complete summary.
The read-slice design keeps composition in the existing Budget application
service.

The existing `GET /api/setting`, `GET /api/transactions`, and
`GET /api/fixed-commitments/summary` routes are supporting contracts, not the
design's preferred return surface for this page. They should remain supporting
APIs rather than becoming the frontend's orchestration layer.

## 6. Missing contracts

### Missing configuration

The feature intent requires a separately configured expected income and
lifestyle budget limit. The current `SystemSetting` and `SystemSettingDto`
only contain:

- `UserName`
- `Payday`
- allocation percentages

Required persisted/read fields for this slice are:

- `ExpectedMonthlyIncome`
- `LifestyleBudgetLimit`

If a lifecycle rule needs period-specific values instead of monthly values,
the contract must use period-specific names and persistence. This design does
not assume proration or inheritance rules that are not stated by the source
of truth.

### Missing public DTO

No public DTO returns the complete period/fund summary with the feature-intent
meaning. `RadarStateDto` must remain unchanged for compatibility.

A dedicated read DTO, for example `BudgetPeriodFundSummaryDto`, should expose
the required fields directly.

### Missing public read model

`BudgetRadarReadModel` and `BudgetSnapshot` already hold most period inputs,
but the existing snapshot is calculated with the legacy
`income - fixed commitments = total Living budget` formula.

For this slice, the read model must distinguish:

- actual/expected income
- fixed commitments
- disposable income
- configured lifestyle limit
- other available funds
- actual period living expense
- remaining lifestyle budget

The existing snapshot can be extended or a purpose-specific read model can be
introduced only if it keeps the legacy `/radar` calculation unchanged.

### Missing public endpoint

No existing endpoint returns all period/fund summary fields in one response.
The smallest design is an additional action on `BudgetRadarController`,
authenticated and parameterized by `currentDate`, rather than changing the
legacy `/api/budget/radar` response.

## 7. DTO reuse

Reuse existing types where their meaning remains compatible:

- `FixedCommitmentDetailReadModel`
- `BudgetExpenseSummary`
- `BudgetSnapshot`
- `BudgetRadarReadModel`
- `FixedCommitmentSummaryItemDto` only if fixed commitment details are needed;
  it is not required for the smallest summary
- `RadarStateDto` may remain as the legacy response

Add one purpose-specific read DTO for the summary instead of overloading
`RadarStateDto`:

- `BudgetPeriodFundSummaryDto`

Expected response sections:

```text
PeriodStartDate
PeriodEndDate
ExpectedIncome
ActualPeriodIncome
FixedCommitmentTotal
DisposableIncome
LifestyleBudgetLimit
OtherAvailableFunds
PeriodLivingExpense
RemainingLifestyleBudget
DailySafeLimit
TodaySpent
TodayRemaining
RemainingDays
UncategorizedExpenseAmount
```

The uncategorized count is not included in the first DTO unless a confirmed
contract and repository aggregation are added; an amount-only notice is enough
for the first Read Slice.

## 8. Repository reuse

Reuse without adding new repositories:

- `ITransactionRepository.GetTotalAmountAsync`
- `IFixedCommitmentRepository.GetActiveForPayrollPeriodAsync`
- `IBudgetRadarQueryRepository.GetExpenseSummaryAsync`
- `ISettingRepository.GetByUserIdAsync`

No new repository is required for:

- period calculation
- fixed commitment total
- actual income
- period Living expense
- uncategorized amount

The existing setting repository can read the expected-income and lifestyle
limit fields once those fields are added to `SystemSetting`.

No category-limit repository or recommendation repository belongs in this
slice.

## 9. Service reuse

Reuse `BudgetRadarService` for:

- resolving the user setting
- calculating the payroll period
- reading actual period income
- reading period expense summary
- reading active commitments
- assembling existing period data

Reuse `BudgetRadarAssembler` for assembling period inputs, but keep legacy
mapping separate:

- `ToRadarStateDto` remains unchanged
- a new period/fund summary mapping method is added only for the dedicated
  summary DTO

Reuse `ISettingService.GetSettingAsync` for payday and configured fund values.
No setting mutation is required for this read slice.

## 10. Controller minimal extension

The minimum additive controller surface is:

- `GET /api/budget/v4/period-fund-summary?currentDate=yyyy-MM-dd`

It belongs on `BudgetRadarController` because it is a Budget-period read and
reuses the existing Budget calculation path.

Behavior:

- authenticated
- required `currentDate`
- missing setting/setting values: follow existing Not Found behavior
- legacy `/api/budget/radar` behavior remains unchanged
- no mutation route
- no category-limit route
- no recommendation route

The frontend is not required to call `GET /api/setting`,
`GET /api/fixed-commitments/summary`, or transaction APIs for this summary.

## 11. Read flow

```text
BudgetPage
  -> useBudgetPeriodFundSummaryReadQuery(currentDate)
  -> dashboardV4Client.getBudgetPeriodFundSummary(currentDate)
  -> GET /api/budget/v4/period-fund-summary?currentDate=...
  -> BudgetRadarController
  -> BudgetRadarService.GetPeriodFundSummaryAsync
  -> ISettingService
  -> payroll-period calculation
  -> ITransactionRepository
  -> IFixedCommitmentRepository
  -> IBudgetRadarQueryRepository
  -> BudgetRadarAssembler / period summary read model
  -> BudgetPeriodFundSummaryDto
  -> BudgetPage
```

Existing legacy Radar flow remains separate:

```text
BudgetPage legacy / Dashboard preview
  -> /api/budget/radar
  -> RadarStateDto
```

The V4 read slice should not silently replace the legacy endpoint or alter the
legacy calculation.

## 12. Calculation rules

The minimum calculation rules, derived from `DashboardV4FeatureIntent.md`, are:

```text
FixedCommitmentTotal
  = sum of fixed commitments active for the selected payroll period

DisposableIncome
  = ExpectedIncome - FixedCommitmentTotal

OtherAvailableFunds
  = DisposableIncome - LifestyleBudgetLimit

PeriodLivingExpense
  = sum of period expense transactions in Budget buckets counted by the
    approved period-lifestyle rule

RemainingLifestyleBudget
  = LifestyleBudgetLimit - PeriodLivingExpense

RemainingDays
  = period end date - current date + 1

DailySafeLimit
  = RemainingLifestyleBudget / RemainingDays

TodayRemaining
  = DailySafeLimit - TodaySpent
```

The implementation must confirm whether Entertainment/other Budget buckets
count toward overall Living spending. `BudgetRadarQueryRepository` currently
counts only `BucketType.Living`, so this Read Slice must not silently expand
bucket semantics without product/spec confirmation.

## 13. Frontend read-slice design

The smallest frontend change is:

- add a dedicated summary DTO in `LifeDashboard.Web`
- add `getBudgetPeriodFundSummary`
- add `useBudgetPeriodFundSummaryReadQuery`
- switch `BudgetPage` period/fund cards to the new summary fields
- keep loading/error/empty behavior
- keep legacy `/radar` for Dashboard preview until that is separately migrated

The existing `RadarStateDto` and `useBudgetRadarReadQuery` remain in use for
Dashboard or legacy preview compatibility.

No mock data should be introduced for:

- expected income
- fixed commitment total
- disposable income
- lifestyle budget
- other available funds

## 14. Minimal implementation order

The first implementation should proceed only as one Vertical Slice:

1. Add persisted/read fields for expected income and lifestyle limit.
2. Extend setting DTO/entity/service mapping.
3. Add `BudgetPeriodFundSummaryDto`.
4. Extend the existing Budget service and assembler mapping.
5. Add one summary read action to `BudgetRadarController`.
6. Add one frontend summary DTO/client method/query.
7. Connect only `BudgetPage` period/fund cards.

No category-limit or recommendation implementation is included.

## 15. What should not be changed

- Legacy `/api/budget/radar`
- Legacy `RadarStateDto`
- Legacy Dashboard preview behavior
- category-limit persistence
- recommendation calculations
- other Dashboard V4 features
- Shared UI architecture
- query-key organization
- existing mapper locations
- mock or store paths

## 16. Final design conclusion

The smallest complete Read Slice requires one additive Budget read endpoint,
one dedicated summary DTO, reuse of existing Budget/setting/transaction/
commitment repositories and the existing Budget assembler/service path, plus
two missing persisted configuration values:

- expected monthly income
- lifestyle budget limit

The period/fund read can be implemented without a new aggregation repository
or a category-budget domain model.
