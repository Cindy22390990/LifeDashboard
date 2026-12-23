# Budget Radar Read Slice Review

## Feature Intent

Source of truth: [DashboardV4FeatureIntent.md](./DashboardV4FeatureIntent.md),
section 「5. 預算（Budgets）」 and its desktop/mobile wireframes.

The intent is to help users understand the current payday-cycle cash position,
keep day-to-day living expenses within a safe budget, and identify expenses
whose budget attribution is missing. Category budgets and recommendations are
shown as optional advanced capabilities.

| 項目 | Intent | 目前狀態 | 缺口 |
|---|---|---|---|
| Current-cycle fund funnel | Show expected income, fixed expenses, disposable funds, living-budget cap, and other available funds separately. | Radar computes period income and fixed commitment total internally, but its response exposes neither. `TotalLivingBudget` is currently calculated as income minus fixed commitments. The page shows placeholders for income, fixed expenses, and other available funds. | The intent distinguishes disposable funds from a lower living-budget cap; the current model has no separate cap source or response field. |
| Cycle and period | Show the selected payday-cycle dates and allow cycle navigation. | The API accepts a date and calculates the containing payday period. The response omits period start/end dates. The V4 page always requests today's browser-local date and states that period navigation is unavailable. | No returned period boundaries or selected-period navigation. |
| Living-budget progress | Show total, remaining, spent amount, and usage percentage. | The API returns total and remaining living budget; the page derives spent amount and percentage. | The current total is disposable income after fixed commitments, not the distinct living-budget cap depicted in the intent. |
| Daily safe amount | Show remaining days, suggested daily amount, amount already spent today, and today's remainder. | Implemented with real Radar response fields and displayed by the V4 page and dashboard preview. | No material read-flow gap for these values; they depend on resolving the living-budget-cap semantics. |
| Unattributed expenses | Show count and total, with an action to review/fix attribution. | API returns only the amount where `CategoryId` is null. The page shows an amount notice but not a count or action link. | Missing count and remediation navigation. |
| Category budget progress | Show per-category limits, spent/remaining amounts, progress, and over-limit state. | The V4 page explicitly says category budget read/settings/history suggestions are unsupported. No corresponding Radar response collection was found. | Category budget read model, source/settings, and presentation are absent from this slice. |
| Recommendations and setup | Offer system suggestions, onboarding/data-insufficient states, and settings entry points. | Not implemented on the V4 Budget page; the page identifies mode selection and category suggestions as unavailable. | Recommendation and settings data/actions remain outside the current read implementation. |

## Current Architecture

### Backend files

| 檔案 | 用途 | 目前狀態 |
|---|---|---|
| [BudgetRadarController.cs](../LifeDashboard.Api/Controllers/BudgetRadarController.cs) | Authenticated `GET /api/budget/radar?currentDate=yyyy-MM-dd`; requires `currentDate`, returns `RadarStateDto`. | Endpoint exists; missing date returns 400 and missing system setting is translated to 404. |
| [BudgetRadarService.cs](../LifeDashboard.Application/Services/BudgetRadarService.cs) | Resolves payday period, obtains income, expense summary, goal-purchase aggregate, and active fixed commitments. | Read orchestration exists. |
| [BudgetRadarAssembler.cs](../LifeDashboard.Application/Services/BudgetRadarAssembler.cs) | Builds the domain snapshot/read model and projects the API DTO. | Calculation/projection exists; projection intentionally exposes only a subset of read-model data. |
| [BudgetRadarReadModel.cs](../LifeDashboard.Application/Models/ReadModels/BudgetRadarReadModel.cs) | Holds `BudgetSnapshot` and active fixed-commitment details. | Exists; commitment details are not included in the returned DTO. |
| [RadarStateDto.cs](../LifeDashboard.Application/Models/DTOs/RadarStateDto.cs) | Response contract: daily safe limit, today spent/remaining, remaining days, total/remaining living budget, uncategorized amount. | Exists; no period, income, fixed-commitment, category-budget, or uncategorized-count fields. |
| [IBudgetRadarQueryRepository.cs](../LifeDashboard.Application/Repositories/Interfaces/IBudgetRadarQueryRepository.cs) | Defines expense summary and goal-purchase aggregate reads. | Exists. |
| [BudgetRadarQueryRepository.cs](../LifeDashboard.Infrastructure/Repositories/BudgetRadarQueryRepository.cs) | Uses EF Core `AsNoTracking` queries over transactions/goals for living expenses, today's expenses, uncategorized expenses, and goal purchases. | Uses the application's database context and filters by user; not a mock repository. |
| [BudgetSnapshot.cs](../LifeDashboard.Domain/ValueObjects/BudgetSnapshot.cs) | Computes `TotalLivingBudget = periodIncome - fixedCommitmentTotal`, remaining amount, days remaining, daily limit, and today remainder. | Exists; current formula equates disposable funds with the living-budget total. |
| [Program.cs](../LifeDashboard.Api/Program.cs) | Registers Radar service, query repository, and assembler; configures the DbContext provider. | DI is wired; runtime production data was not independently exercised in this read-only review. |

### Frontend files

| 檔案 | 用途 | 目前狀態 |
|---|---|---|
| [budgetRadar.ts](../LifeDashboard.Web/src/domain/budgetRadar.ts) | Frontend `RadarStateDto` type. | Exists in the domain folder; no dedicated Radar DTO file was found under `api/dashboard-v4/dto`. |
| [dashboardV4Client.ts interface](../LifeDashboard.Web/src/api/dashboard-v4/clients/dashboardV4Client.ts) | Declares `getBudgetRadar(currentDate)`. | Exists. |
| [dashboardV4Client.ts implementation](../LifeDashboard.Web/src/api/dashboardV4/dashboardV4Client.ts) | Calls `/budget/radar` with `currentDate` through the shared HTTP client and normalizes errors. | Exists; connects to the backend endpoint. |
| [useBudgetRadarReadQuery.ts](../LifeDashboard.Web/src/hooks/dashboardV4/useBudgetRadarReadQuery.ts) | React Query read hook. | Exists; calls the V4 client. |
| [queryKeys.ts](../LifeDashboard.Web/src/api/queryKeys.ts) | Provides a date-specific Radar cache key: `['budgets', 'radar', { currentDate }]`. | Exists; not namespaced beneath the shared `['v4']` key. |
| [BudgetPage.tsx](../LifeDashboard.Web/src/presentation/pages/dashboard-v4/budget/BudgetPage.tsx) | V4 Budget page. | Uses real Radar query data; explicitly renders unsupported fields as unavailable rather than fabricating values. |
| [DashboardPage.tsx](../LifeDashboard.Web/src/presentation/pages/dashboard-v4/dashboard/DashboardPage.tsx) | V4 Home dashboard data preparation. | Calls the same hook and prepares preview data inline. |
| [DashboardBudgetPreview.tsx](../LifeDashboard.Web/src/presentation/pages/dashboard-v4/dashboard/components/DashboardBudgetPreview.tsx) | Displays remaining budget, daily limit, usage progress, and today amounts. | Receives prepared data and loading/error/empty states. |
| [dashboardBudgetCalculations.ts](../LifeDashboard.Web/src/presentation/pages/dashboard-v4/dashboard/utils/dashboardBudgetCalculations.ts) | Calculates and clamps dashboard usage percentage. | Exists; `BudgetPage` separately calculates its percentage inline. |

## Backend Status

- **Endpoint:** Present at `GET /api/budget/radar`, protected by authorization. The request requires `currentDate`; user identity is taken from the authenticated principal.
- **Response DTO:** Present, but limited to seven numeric fields. The internal snapshot also contains period boundaries, period income, fixed-commitment total, and goal-purchase metrics; those are not returned by `RadarStateDto`.
- **Query:** Implemented through the service, repositories, assembler, and `BudgetSnapshot`. The expense repository uses EF Core queries against persisted transactions/categories/goals; income and fixed commitments use their existing repositories.
- **Mock status:** No mock source is used by this backend read path. API tests seed database data and assert the resulting Radar response; tests were inspected but not run.
- **Important semantic mismatch:** The Feature Intent depicts disposable funds (income less fixed costs) as a parent amount, then a smaller living-budget cap and separate other available funds. `BudgetSnapshot` currently sets the living-budget total equal to disposable funds. No separate living-budget-cap source or category-budget persistence was found in the searched backend code.

## Frontend Status

- **API call:** `dashboardV4Client.getBudgetRadar(currentDate)` sends `GET /budget/radar` with the date query parameter.
- **Query hook and cache:** `useBudgetRadarReadQuery` uses the date-specific `dashboardV4Keys.budget.radar(currentDate)` key.
- **Loading/error handling:** The hook exposes React Query state. `BudgetPage` renders loading, error with retry, and empty states; the V4 dashboard preview also receives loading/error/retry state. The API client converts thrown HTTP errors to the shared `ApiError`.
- **Mapper/view model:** No standalone Radar mapper was found. `RadarStateDto` is used directly; the V4 dashboard prepares a small display object inline. The Budget page computes its usage percentage inline, while the dashboard uses `getDashboardBudgetUsagePercentage`.
- **Calculation:** Daily safe values come from the backend. The frontend calculates usage percentage from total and remaining living budget; the dashboard helper clamps the result to 0–100%.
- **Component integration:** Both the V4 Budget page and V4 dashboard preview connect to the real Radar query. The Budget page explicitly leaves unsupported funnel and category-budget data unavailable.
- **Cache refresh gap:** The Radar key is referenced by the hook/tests but was not found in the transaction-write invalidation helper. Transaction writes invalidate transactions, V4 home, accounts, and assets, but not the date-specific Radar query; no explicit Radar invalidation was found for relevant writes.

## Data Flow

```text
V4 BudgetPage / V4 DashboardPage
  -> useBudgetRadarReadQuery(currentDate)
  -> dashboardV4Client.getBudgetRadar(currentDate)
  -> GET /api/budget/radar?currentDate=...
  -> BudgetRadarController (authorize, resolve user)
  -> BudgetRadarService
       -> settings/payday period
       -> transaction income repository
       -> IBudgetRadarQueryRepository (EF Core expense and goal-purchase reads)
       -> fixed-commitment repository
  -> BudgetRadarAssembler
  -> BudgetSnapshot + BudgetRadarReadModel
  -> RadarStateDto (subset projection)
  -> React Query data (typed directly; no dedicated mapper)
  -> BudgetPage / DashboardPage display preparation
       -> dashboard usage-percentage calculation
  -> DashboardBudgetPreview and Budget page components
```

## Gap Analysis

1. **Living-budget cap has no distinct data source.** The current formula uses all income remaining after fixed commitments as the living-budget amount, while the intent separates disposable funds, the living-budget cap, and other available funds. The source and ownership of the cap need a product/data decision before changing the read contract.
2. **Response omits information needed by the intended funnel and period UI.** The UI cannot show expected income, fixed-cost total/details, other available funds, or cycle start/end because the endpoint does not expose them.
3. **Uncategorized expense handling is incomplete.** The response has an amount only; the intent calls for a count and a path to resolve the attribution.
4. **Category budget progress/settings/recommendations are absent.** No supporting category-budget read contract or data source was found in this path; the current UI correctly identifies these as unsupported.
5. **Explicit cache invalidation is missing.** A successful transaction write does not currently invalidate the Radar query key, so already-mounted consumers can retain stale budget data until a later refetch.
6. **Historical V3 frontend references and mock artifacts.** The V4 Budget slice itself uses the real Radar endpoint. Historical evidence: During the V3 migration phase:
   - `BudgetRadarWidget` was rendered by `DashboardV3Page`; the V3 API mapper marked its Radar state as pending. The page and mapper have since been removed, so this is not current frontend consumer evidence.
   - An older `BudgetRadarService` and Zustand `budgetRadarStore`; no active consumer of that store was found.
   - An older `BudgetRadarSummary` with a hard-coded illustrative gauge; no active consumer was found.
   - `mockDashboardData` with budget values and `MockDashboardDataSource`; the configured `/dashboard` route uses `apiDashboardDataSource`, not the mock source.

## Recommended Next Step

Before implementation, agree on the source and semantics of the distinct
living-budget cap and category allocations. Then freeze the minimum read
contract against the intent: cycle boundaries, income/fixed-cost/disposable
breakdown, living-budget cap and remaining amount, daily values, and
uncategorized count/action requirements. Keep unsupported fields explicitly
unavailable until their authoritative data source is decided. After the
contract is approved, plan a narrow vertical slice that updates the backend
projection and the V4 page/dashboard consumers, including Radar cache
invalidation after writes. Do not treat the V3/mock presentation as the V4
source of truth.

Review scope was read-only. No implementation files were changed; no
migration, build, or test command was run.
