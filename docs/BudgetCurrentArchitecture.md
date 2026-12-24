# Budget Current Architecture

## Scope and evidence

This is a read-only inventory of Budget-related code present in the repository
working tree at the time of inspection. It describes source declarations and
references; it does not infer requirements from `DashboardV4FeatureIntent.md`.
No application code was changed, and no build or test command was run for this
inventory.

## Summary

- The dedicated Budget API is `GET /api/budget/radar`.
- The V4 Dashboard Home API also calculates and returns daily budget values,
  but is a general Home response rather than a Budget feature API.
- The dedicated API computes its response from transactions, categories,
  system settings, fixed commitments, and goal-purchase transactions. There is
  no dedicated Budget aggregate/entity or category-budget CRUD path in the
  inspected implementation.
- The V4 Budget page and the Dashboard V4 budget preview use the TanStack
  Query read hook. An older Zustand store/client path and a mock summary
  component remain in the frontend but have no active application importers.
- Historical evidence from the V3 migration: a Legacy V3 Dashboard Budget widget
  was mapped by the pre-cleanup V3 response flow, which supplied its Budget
  section as `pending`. This widget and mapper flow are not the current
  frontend implementation.

## 1. Budget-related API routes

| Route | Request | Response DTO / fields | Status evidence | Current use |
|---|---|---|---|---|
| `GET /api/budget/radar?currentDate=yyyy-MM-dd` | Required `currentDate` query parameter; authenticated user supplies the user id | `RadarStateDto`: `DailySafeLimit`, `TodaySpent`, `TodayRemaining`, `RemainingDays`, `TotalLivingBudget`, `RemainingLivingBudget`, `UncategorizedExpenseAmount` | `200 OK` with calculated state; `400 Bad Request` when date is missing; `404 Not Found` when required system setting is missing; `[Authorize]` also requires authentication | **In use.** `BudgetPage` and Dashboard V4 read `useBudgetRadarReadQuery`; API tests exercise success, validation, authorization, and missing-setting cases. |
| `GET /api/dashboard/v4/home` | No query parameter; date is selected by the controller from UTC date; authenticated user supplies user id | `DashboardV4HomeDto`: `BusinessDate`, `DailySpendingLimit`, `DailySpent`, `DailyRemaining`, `MonthlyProgress`, `TodayTransactions` | Declares `200 OK`; `[Authorize]` | **In use.** `useDashboardHomeQuery` reads the route and `DashboardPage` renders the daily budget fields. This is a Home API with budget-related values, not the dedicated Budget endpoint. |

### Related source APIs (not Budget-owned)

These APIs manage or expose inputs that Budget calculations use. The Radar
backend reads those inputs through Application services/repositories; the
Budget page does not directly orchestrate these endpoints.

| Route | Request / response | Status evidence | Relationship to Budget |
|---|---|---|---|
| `GET /api/setting` | Returns `SystemSettingDto` (`UserName`, `Payday`, `Living`, `Savings`, `Investment`, `Entertainment`) | `200 OK`; `404 Not Found` if setting is absent; `500` on unexpected error; authenticated | Existing shared settings supply the payday and allocation ratio used by Budget calculations. This is not a dedicated Budget configuration DTO/API. The Legacy System Settings UI uses it. |
| `POST /api/setting` | Accepts `SystemSettingDto`; returns a creation message | `201 Created`; `400 Bad Request` for invalid initialization; `500` on unexpected error; authenticated | Initializes the same shared settings used by Budget. |
| `PUT /api/setting` | Accepts `SystemSettingDto`; returns an update message | `200 OK`; `400 Bad Request` for invalid allocation/input; `404 Not Found` if setting is absent; `500` on unexpected error; authenticated | Updates payday and allocation ratios; not a category-budget limit write API. |
| `GET /api/fixed-commitments` | Returns `IEnumerable<FixedCommitmentDto>` | `200 OK`; authenticated | Lists commitments. The Radar service uses the fixed-commitment repository directly rather than calling this HTTP route. |
| `GET /api/fixed-commitments/summary?month=yyyy-MM` | Returns `FixedCommitmentSummaryDto` | `200 OK`; `400 Bad Request` for invalid month; authenticated | Related commitment summary, but not a Budget-period read model. |
| `POST /api/fixed-commitments`, `PUT /api/fixed-commitments/{id}`, `DELETE /api/fixed-commitments/{id}` | Fixed commitment mutation DTOs / no-content response | `201 Created`, `204 No Content`, `400 Bad Request`, or `404 Not Found` as appropriate; authenticated | Manages source commitments, not Budget setup or category limits. |

`GET /api/dashboard/summary` returns `DashboardSummaryReadDto` with total
assets, monthly income, and monthly expense; it has no Budget field.
`GET /api/dashboard/v3/summary` returns the V3 `DashboardSummaryDto`, which
also has no Budget field. The `DashboardSummaryDto` under
`Application.Models.DTOs` that contains a `RadarStateDto Budget` property is
not the DTO returned by either current Dashboard Controller route.

### Dedicated Radar request flow

```text
BudgetPage / DashboardPage
  -> useBudgetRadarReadQuery(currentDate)
  -> dashboardV4Client.getBudgetRadar(currentDate)
  -> GET /api/budget/radar
  -> BudgetRadarController
  -> IBudgetRadarService / BudgetRadarService
  -> repositories + BudgetRadarAssembler
  -> RadarStateDto
```

The API endpoint uses a required `currentDate` and the authenticated user. The
backend calculates the payroll period using `SystemSetting.Payday`, clamps
payday to the selected month length, and derives the Radar values from
transactions and active commitments.

## 2. Backend inventory by layer

### API

- `LifeDashboard.Api/Controllers/BudgetRadarController.cs`
  - Authenticated `GET /api/budget/radar`.
  - Returns `RadarStateDto`.
- `LifeDashboard.Api/Controllers/DashboardV4Controller.cs`
  - Authenticated `GET /api/dashboard/v4/home`.
  - Returns `DashboardV4HomeDto`, including daily budget metrics.
- `LifeDashboard.Api/Controllers/SettingController.cs`
  - Authenticated settings GET/POST/PUT used for the payday/allocation data
    on which Budget calculations depend.
- `LifeDashboard.Api/Controllers/FixedCommitmentController.cs`
  - Authenticated commitment CRUD/list/summary API; the Radar calculation
    accesses commitments through the repository, not by making an HTTP call.
- `LifeDashboard.Api/Program.cs`
  - Registers `IBudgetRadarService`, `IBudgetRadarQueryRepository`,
    `BudgetRadarAssembler`, `IDailyBudgetStrategy`, and
    `AccumulatedDailyBudgetStrategy`.
  - Also registers `IDashboardService` / `DashboardService`; that service is
    not injected by the current `DashboardController`.

### Application

Dedicated Radar service path:

- `Services/Interfaces/IBudgetRadarService.cs`
- `Services/BudgetRadarService.cs`
- `Services/BudgetRadarAssembler.cs`
- `Repositories/Interfaces/IBudgetRadarQueryRepository.cs`
- `Models/ReadModels/BudgetRadarReadModel.cs`
- `Models/ReadModels/FixedCommitmentDetailReadModel.cs`
- `Models/Queries/BudgetExpenseSummary.cs`
- `Models/Queries/GoalPurchaseAggregate.cs`
- `Models/DTOs/RadarStateDto.cs`

The service reads period income through `ITransactionRepository`, living and
uncategorized expenses plus goal-purchase aggregates through
`IBudgetRadarQueryRepository`, active payroll-period commitments through
`IFixedCommitmentRepository`, and payday through `ISettingService`.
`BudgetRadarAssembler` builds a `BudgetSnapshot` and then projects a subset of
its values into `RadarStateDto`.

Budget-related V4 Home calculation:

- `Features/V4/Services/IDailyBudgetStrategy.cs` defines
  `DailyBudgetContext`, `DailyBudgetResult`, and `IDailyBudgetStrategy`.
- `Features/V4/Services/AccumulatedDailyBudgetStrategy.cs` calculates daily
  spending limit and remaining amount.
- `Features/V4/Services/V4HomeService.cs` invokes the strategy.
- `Features/V4/Models/V4HomeProjection.cs` carries available budget, reserved
  commitments, accumulated expenses, and daily totals for the Home read.
- `Features/V4/Dtos/DashboardV4HomeDto.cs` exposes the Home response fields.
- `Infrastructure/Repositories/V4HomeReader.cs` supplies the projection.

`Features/V4/Services/V4CategoriesService.cs` reads each category's
`BucketType` and usage count for the current payday period. It does not expose
per-category budget limits or remaining category budget.

There is also a separate, older composed service path:

- `Services/Interfaces/IDashboardService.cs`
- `Services/DashboardService.cs`
- `Models/ReadModels/DashboardSummaryReadModel.cs`
- `Models/DTOs/DashboardSummaryDto.cs`

`DashboardService` calls `IBudgetRadarService` and stores its result in
`DashboardSummaryReadModel`. The current `DashboardController` does not call
this service; it serves V4 summary and V3 query-handler routes instead. The
Budget-bearing `Application.Models.DTOs.DashboardSummaryDto` is consequently
not the active response DTO for those routes.

### Repositories and Infrastructure

- `Application/Repositories/Interfaces/IBudgetRadarQueryRepository.cs`
  - `GetExpenseSummaryAsync(...)`
  - `GetGoalPurchaseAggregateAsync(...)`
- `Infrastructure/Repositories/BudgetRadarQueryRepository.cs`
  - Queries user transactions by date and type.
  - Uses `Category.BucketType == Living` to aggregate period/today living
    expenses.
  - Aggregates uncategorized expense amount.
  - Separately aggregates purchase-goal expense amount and transaction count.
- `Infrastructure/Repositories/V4HomeReader.cs`
  - A V4 Home reader, not a dedicated Budget repository; it reads monthly
    income, commitments, transactions, and transfers for daily budget and
    monthly progress calculation.

The Radar service also depends on the existing transaction, fixed-commitment,
and system-setting repositories/services. No category-budget or budget-limit
repository was found in the current source inventory.

### Domain and persistence concepts

- `Domain/ValueObjects/BudgetSnapshot.cs` is the dedicated Budget domain
  value object. It captures the date/period, income, fixed commitments, total
  and remaining living budget, expense aggregates, goal-purchase aggregates,
  remaining days, daily safe limit, and today's remaining amount.
- `Domain/Enums/BucketType.cs` classifies categories into Living,
  Entertainment, Savings, Investment, and Responsibility.
- `Domain/ValueObjects/AllocationRatio.cs` represents the system setting's
  percentage allocation, including Living.
- `Domain/Entities/SystemSetting.cs` contains payday and allocation settings.
- `Category`, `Transaction`, `FixedCommitment`, and `Goal` are source domain
  entities used by the Budget calculations; they are not themselves a
  dedicated Budget aggregate.

The inspected implementation contains no dedicated `Budget` entity for
category limits or a Budget configuration aggregate. Current Radar values are
computed from the existing entities and read queries.

## 3. Frontend inventory

### API client and DTO/type

- Active client implementation:
  `LifeDashboard.Web/src/api/dashboardV4/dashboardV4Client.ts`
  - `getBudgetRadar(currentDate)` calls `/budget/radar`.
- Client contract:
  `LifeDashboard.Web/src/api/dashboard-v4/clients/dashboardV4Client.ts`
  - Declares `getBudgetRadar(currentDate): Promise<RadarStateDto>`.
- `LifeDashboard.Web/src/domain/budgetRadar.ts`
  - Defines the frontend `RadarStateDto` interface.
  - No separate V4 API DTO file is used for this response.
- Legacy client:
  `LifeDashboard.Web/src/infrastructure/api/BudgetRadarService.ts`
  - Calls the same endpoint through the older HTTP helper.
  - Its only source importer is the old `budgetRadarStore`.

### Query hook and state store

- Active query hook:
  `LifeDashboard.Web/src/hooks/dashboardV4/useBudgetRadarReadQuery.ts`
  - TanStack Query key: `dashboardV4Keys.budget.radar(currentDate)`.
  - Calls `dashboardV4Client.getBudgetRadar(currentDate)`.
  - Used by `dashboard-v4/budget/BudgetPage.tsx` and
    `dashboard-v4/dashboard/DashboardPage.tsx`.
- Hook test:
  `LifeDashboard.Web/src/hooks/dashboardV4/useBudgetRadarReadQuery.test.tsx`.
- Legacy store:
  `LifeDashboard.Web/src/application/stores/budgetRadarStore.ts`
  - Zustand state for Radar result/loading/error and `fetchRadar`.
  - Not imported by another source file in the current frontend.
- `api/queryKeys.ts`
  - `dashboardV4Keys.budget.radar(currentDate)` is used.
  - `dashboardV4Keys.plan.budget(year, month)` is defined but has no caller in
    the current frontend source.

### Pages and components

| Code | Current role/status |
|---|---|
| `presentation/pages/dashboard-v4/budget/BudgetPage.tsx` | **In use.** Reads the Radar query and presents period/overview data, loading/error/empty states, and explicit notes where the endpoint does not provide additional data. |
| `presentation/pages/dashboard-v4/dashboard/DashboardPage.tsx` | **In use.** Reads Radar and prepares display values for the budget preview. |
| `presentation/pages/dashboard-v4/dashboard/components/DashboardBudgetPreview.tsx` | **In use.** Props-only Dashboard preview with loading/error/empty/data states. |
| `presentation/components/dashboard-v4/plan/BudgetView.tsx` | Placeholder rendering `BudgetView`; imported by `PlanPage`. |
| `presentation/components/dashboard-v3/BudgetRadarWidget.tsx` | Historical V3 migration evidence. During the pre-cleanup phase, the V3 mapper set `budgetRadar` to `pending`, so the widget did not receive live Radar data through that flow. The V3 widget and mapper flow have since been removed. |
| `presentation/components/dashboard/BudgetRadarSummary.tsx` | No importer found. Contains hard-coded `mockRadarVisual` status/progress and labels them as illustrative. |

Budget-related calculations and view-model code:

- `dashboard-v4/dashboard/utils/dashboardBudgetCalculations.ts` computes the
  preview usage percentage.
- `dashboard-v4/dashboard/tests/dashboardBudgetCalculations.test.ts` tests
  that calculation.
- `application/dashboard/models/DashboardViewModel.ts` defines the Legacy
  `BudgetRadarViewModel`.
- `infrastructure/dashboard/mappers/dashboardV3ApiMapper.ts` was historical
  pre-cleanup V3 migration evidence: it mapped V3 summary data but set
  `budgetRadar` to `pending`. The mapper is no longer part of the frontend.
- `infrastructure/dashboard/mappers/dashboardMapper.ts` maps mock Dashboard
  data into a `BudgetRadarViewModel`.
- `infrastructure/dashboard/mock/mockDashboardData.ts` contains mock Budget
  values; its `MockDashboardDataSource` has no importer found in the current
  application source.

### Frontend data flows

```text
V4 Budget page:
BudgetPage -> useBudgetRadarReadQuery -> dashboardV4Client -> /api/budget/radar

V4 Dashboard preview:
DashboardPage -> useBudgetRadarReadQuery -> dashboardV4Client -> /api/budget/radar

V4 Dashboard daily metrics:
DashboardPage -> useDashboardHomeQuery -> /api/dashboard/v4/home

Legacy store path (no application importer found):
useBudgetRadarStore -> BudgetRadarService -> /api/budget/radar
```

## 4. Budget tests currently present

- Backend: `BudgetRadarApiTests`, `BudgetRadarServiceTests`,
  `BudgetRadarAssemblerTests`, `BudgetRadarQueryRepositoryTests`,
  `BudgetSnapshotTests`, and `BudgetRadarSoftDeleteRegressionTests`.
- Backend V4 daily strategy: `DailyBudgetStrategyTests`.
- Frontend: `useBudgetRadarReadQuery.test.tsx`,
  `BudgetPage.test.tsx`, `DashboardBudgetPreview.test.tsx`, and
  `dashboardBudgetCalculations.test.ts`.

