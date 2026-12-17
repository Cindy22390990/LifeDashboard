# Budget API Contract Review

## Scope and conclusion

This review covers the backend contracts for a Budget Period & Fund Summary Read Slice.

**Conclusion:** the backend has enough data and query behavior to assemble most of the requested values by combining existing endpoints, but no single endpoint returns the complete summary. The backend does not expose a separately configured **expected income** value: its budget calculation uses the sum of recorded income transactions in the selected payroll period. Period dates are also not returned directly by the public Budget response.

## Budget-related controllers and endpoints

### Direct Budget endpoint

| Controller / endpoint | Response | Relevance |
|---|---|---|
| `GET /api/budget/radar?currentDate=yyyy-MM-dd` | `RadarStateDto` | The direct Budget read endpoint. Returns daily limit, today spent/remaining, remaining days, total/remaining living budget, and uncategorized expense amount. Requires `currentDate`; missing value returns 400. |

`BudgetRadarService` obtains the user's payday, calculates the payroll period, sums recorded income for that period, loads active fixed commitments and expenses, and assembles a `BudgetSnapshot`. The returned `RadarStateDto` is a narrower projection: it omits the period dates, period income, fixed commitment total, and period living expense.

### Supporting read endpoints

| Controller / endpoint | Response | Relevance |
|---|---|---|
| `GET /api/setting` | `SystemSettingDto` | Supplies `Payday` and allocation percentages. It does not contain an expected income amount. |
| `GET /api/fixed-commitments` | `FixedCommitmentDto[]` | Returns configured commitments, including monthly amount and active month range. Client-side filtering and aggregation would be needed to reproduce a period total. |
| `GET /api/fixed-commitments/summary?month=yyyy-MM` | `FixedCommitmentSummaryDto` | Returns the active commitments and `TotalAmount` for the supplied payroll-period month. It uses the same active-period repository query as the Budget Radar calculation. |
| `GET /api/transactions?startDate=...&endDate=...&transactionType=Income&page=...&pageSize=...` | `TransactionListResponseDto` | Supports a date-range income total in `TotalIncome`. The totals are calculated over the filtered query before pagination, so the aggregate is not limited to the returned page. This is recorded income, not planned/expected income. |
| `GET /api/dashboard/v4/home` | `DashboardV4HomeDto` | Returns daily spending values from a separate calendar-month calculation. It does not provide the requested payroll-period summary and is not a substitute for the Budget Radar endpoint. |

Other routes on the supporting controllers are mutations rather than additional Budget summary reads:

- `/api/setting`: `POST`, `PUT`
- `/api/fixed-commitments`: `POST`, `PUT /{id}`, `DELETE /{id}`
- `/api/transactions`: `POST`, `POST /quick`

## DTOs, read models, and query models

### Public response DTOs

- `RadarStateDto`: `DailySafeLimit`, `TodaySpent`, `TodayRemaining`, `RemainingDays`, `TotalLivingBudget`, `RemainingLivingBudget`, `UncategorizedExpenseAmount`.
- `SystemSettingDto`: `Payday` and allocation percentages (`Living`, `Savings`, `Investment`, `Entertainment`); no income amount.
- `FixedCommitmentDto`: commitment identity, monthly amount, type, start/end month, and due day.
- `FixedCommitmentSummaryDto`: month, total amount, and active commitment items.
- `TransactionListResponseDto`: `TotalIncome`, `TotalExpense`, and paged transaction items.
- `DashboardV4HomeDto`: business date and daily spending values plus monthly progress and today's transactions.

### Internal models involved in Budget calculation

- `BudgetRadarReadModel` contains a `BudgetSnapshot` and active commitment details. It is not returned directly from an API.
- `BudgetSnapshot` contains `PeriodStartDate`, `PeriodEndDate`, `PeriodIncome`, `FixedCommitmentTotal`, `TotalLivingBudget`, `PeriodLivingExpense`, and `RemainingLivingBudget`.
- `BudgetExpenseSummary` contains period living expense, today's living expense, and uncategorized expense total.
- `GoalPurchaseAggregate` supplies goal-purchase expense/count data used in the Radar calculation; it is not part of `RadarStateDto`.
- `V4TransactionListProjection` and `V4HomeProjection` are internal read projections for their respective V4 endpoints, not Budget period summary responses.

## Repository interfaces and implementations

| Interface / reader | Implementation | Use in this review |
|---|---|---|
| `IBudgetRadarQueryRepository` | `BudgetRadarQueryRepository` | Queries period expense summary and goal-purchase aggregate for Budget Radar. |
| `ITransactionRepository` | `TransactionRepository` | Calculates recorded income over the Radar payroll period. |
| `IFixedCommitmentRepository` | `FixedCommitmentRepository` | Loads commitments active for the payroll-period month. |
| `ISettingRepository` | `SettingRepository` | Supplies settings (including payday) through `ISettingService`. |
| `IV4TransactionReader` | `V4TransactionReader` | Implements the public transaction date-range totals and list. |
| `IV4HomeReader` | `V4HomeReader` | Supplies the separate calendar-month Dashboard V4 calculation. |

There is no dedicated Budget Period/Fund Summary repository interface or public read model.

## Services

- `IBudgetRadarService` / `BudgetRadarService`: builds the Budget Radar result from setting, transaction, expense, and fixed-commitment queries.
- `BudgetRadarAssembler`: creates the internal `BudgetRadarReadModel` / `BudgetSnapshot` and maps the snapshot to the narrower `RadarStateDto`.
- `ISettingService` / `SettingService`: reads and writes system settings.
- `IFixedCommitmentService` / `FixedCommitmentService`: exposes commitment list and month summary operations.
- `IV4TransactionService` / `V4TransactionService`: serves the transaction list and aggregate response.
- `IV4HomeService` / `V4HomeService`: serves Dashboard V4's separate daily-budget response.

## Required-field assessment

| Required information | Exists in backend? | Current availability |
|---|---|---|
| Budget period | Partially | The Radar service calculates it internally; no named period or date range is returned. |
| Period start date | Yes, internal only | `BudgetSnapshot.PeriodStartDate`; not in a public response DTO. Can be calculated from `currentDate` and `Payday` using the Radar period rule. |
| Period end date | Yes, internal only | `BudgetSnapshot.PeriodEndDate`; not in a public response DTO. Can be calculated from the same rule (or inferred from `currentDate` and `RemainingDays`). |
| Expected income | **No, if this means planned income** | `SystemSettingDto` has no income amount. `PeriodIncome` in the snapshot is the sum of recorded income transactions in the period, not an expected/planned figure. The transaction endpoint can return this actual-income aggregate. |
| Fixed commitments total | Yes | Internal snapshot field and public `FixedCommitmentSummaryDto.TotalAmount` for the payroll-period month; omitted from `RadarStateDto`. |
| Disposable income | No separately named field | No `DisposableIncome` contract. The current model calculates `TotalLivingBudget = PeriodIncome - FixedCommitmentTotal`, which may represent disposable income depending on the product definition. |
| Lifestyle budget | Yes | `RadarStateDto.TotalLivingBudget`; internally calculated as period income minus active fixed commitments. |
| Remaining lifestyle budget | Yes | `RadarStateDto.RemainingLivingBudget`; internally calculated as total living budget minus period living expense. |

## Existing endpoint combination

For **recorded period income** (not planned expected income), the requested summary can be assembled from:

1. `GET /api/setting` to obtain `Payday`.
2. `GET /api/budget/radar?currentDate=...` for `TotalLivingBudget`, `RemainingLivingBudget`, and `RemainingDays`.
3. Derive the payroll-period start/end dates using the same payday clamping and period-boundary rule currently used by `BudgetRadarService`. The API does not expose those dates directly.
4. `GET /api/transactions?startDate={start}&endDate={end}&transactionType=Income&page=1&pageSize=...` for the recorded income aggregate in `TotalIncome`.
5. `GET /api/fixed-commitments/summary?month={yyyy-MM}` using the first day of the payroll-period start month for `TotalAmount` and active commitment items.

The current formula makes `TotalLivingBudget` equal to recorded period income minus the fixed commitment total. A separately named disposable-income value is not available; if the requirement means a distinct product concept or a planned amount, that contract is missing.

## Missing contract summary

- No single endpoint returns all requested fields together.
- No public Budget response includes `PeriodStartDate` and `PeriodEndDate`.
- No configured/planned `ExpectedIncome` field or endpoint exists; only recorded income totals are available.
- No public field is named `DisposableIncome`. The existing `TotalLivingBudget` uses the same subtraction formula, but equivalence depends on the product definition.
- `RadarStateDto` omits `PeriodIncome` and `FixedCommitmentTotal`, despite both being present in the internal calculation.

## Source files reviewed

- `LifeDashboard.Api/Controllers/BudgetRadarController.cs`
- `LifeDashboard.Api/Controllers/DashboardV4Controller.cs`
- `LifeDashboard.Api/Controllers/SettingController.cs`
- `LifeDashboard.Api/Controllers/FixedCommitmentController.cs`
- `LifeDashboard.Api/Controllers/V4TransactionsController.cs`
- `LifeDashboard.Application/Services/BudgetRadarService.cs`
- `LifeDashboard.Application/Services/BudgetRadarAssembler.cs`
- `LifeDashboard.Application/Models/DTOs/RadarStateDto.cs`
- `LifeDashboard.Application/Models/DTOs/SystemSettingDto.cs`
- `LifeDashboard.Application/Models/DTOs/FixedCommitmentDtos.cs`
- `LifeDashboard.Application/Features/V4/Dtos/V4TransactionDto.cs`
- `LifeDashboard.Application/Features/V4/Dtos/DashboardV4HomeDto.cs`
- `LifeDashboard.Application/Models/ReadModels/BudgetRadarReadModel.cs`
- `LifeDashboard.Application/Models/Queries/BudgetExpenseSummary.cs`
- `LifeDashboard.Application/Features/V4/Models/V4HomeProjection.cs`
- `LifeDashboard.Domain/ValueObjects/BudgetSnapshot.cs`
- `LifeDashboard.Application/Repositories/Interfaces/IBudgetRadarQueryRepository.cs`
- `LifeDashboard.Infrastructure/Repositories/BudgetRadarQueryRepository.cs`
- `LifeDashboard.Application/Repositories/Interfaces/ITransactionRepository.cs`
- `LifeDashboard.Infrastructure/Repositories/TransactionRepository.cs`
- `LifeDashboard.Application/Repositories/Interfaces/IFixedCommitmentRepository.cs`
- `LifeDashboard.Infrastructure/Repositories/FixedCommitmentRepository.cs`
- `LifeDashboard.Application/Repositories/Interfaces/ISettingRepository.cs`
- `LifeDashboard.Infrastructure/Repositories/SettingRepository.cs`
- `LifeDashboard.Application/Features/V4/Interfaces/IV4Readers.cs`
- `LifeDashboard.Infrastructure/Repositories/V4TransactionReader.cs`
- `LifeDashboard.Infrastructure/Repositories/V4HomeReader.cs`

No source code was modified. No build or tests were run.
