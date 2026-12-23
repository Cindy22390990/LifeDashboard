# Budget Gap Analysis

## Scope and basis

This document records gaps visible from the current repository source. It does
not infer product requirements from `DashboardV4FeatureIntent.md`, wireframes,
or other specifications. A capability is called missing only where no
corresponding implementation or API contract was found in the inspected
source.

No application code was changed, and no build or test command was run for this
analysis.

## 1. Current API coverage

| Capability visible in source | Current implementation | Assessment |
|---|---|---|
| Read a current payroll-period Radar | `GET /api/budget/radar?currentDate=...` returning `RadarStateDto` | Present and used by V4 Budget and Dashboard pages. |
| Read daily budget values for Dashboard Home | `GET /api/dashboard/v4/home` returning daily spending limit/spent/remaining | Present and used by Dashboard V4. It is not a dedicated Budget API. |
| Category budget limits and progress | No endpoint/response DTO found | No implementation found. Category read exposes bucket classification and usage count, not a budget limit, spent/remaining-by-limit, or status. |
| Budget setup/read/write | No dedicated Budget configuration endpoint found. Related `GET/POST/PUT /api/setting` accepts/returns `SystemSettingDto` with payday and allocation ratios. | Shared system settings exist and are used by calculations, but do not represent dedicated Budget/category-limit configuration. |
| Budget recommendations | No endpoint or response model found | No implementation found. |
| Budget-period breakdown/details | Radar response contains aggregate values only | No endpoint/DTO found for an explicit period object with commitment details or itemized fund breakdown. |

Fixed commitments have their own authenticated list/summary/CRUD endpoints
under `/api/fixed-commitments`; these manage commitment source records. The
Radar service reads active commitments directly from the repository. They are
not a Budget endpoint or a per-period Budget detail response.

The existing Radar endpoint returns status codes evidenced by the controller
and API tests:

- `200 OK` with `RadarStateDto`.
- `400 Bad Request` if `currentDate` is absent.
- `404 Not Found` when the required system setting cannot be loaded.
- Unauthorized requests are rejected because the endpoint is authenticated.

The Dashboard V4 Home route is also authenticated and declares `200 OK`.

## 2. Existing models versus missing models

### Present

- **Domain:** `BudgetSnapshot` holds a calculated snapshot for a date and
  payroll period.
- **Domain support:** `BucketType`, `AllocationRatio`, and
  `SystemSetting.Payday`/`Allocation` participate in budget classification and
  calculation.
- **Application query/read structures:** `BudgetExpenseSummary`,
  `GoalPurchaseAggregate`, `FixedCommitmentDetailReadModel`, and
  `BudgetRadarReadModel`.
- **V4 Home projection:** `V4HomeProjection` contains the fields needed for
  the daily spending strategy, including available monthly budget and
  reserved future commitments.
- **DTOs:** `RadarStateDto` for Radar and `DashboardV4HomeDto` for Home daily
  metrics.

### Not found as dedicated structures

- A Budget aggregate/entity for persisted budget configuration or
  category-specific limits.
- A read model for category budget limit, actual spend, remaining amount,
  percentage, or threshold state.
- A read model/DTO for budget recommendations and the supporting historical
  period averages.
- A read model/DTO for uncategorized expense count; current Radar data has the
  aggregate amount only.
- A dedicated Budget setup/read/write DTO set. `SystemSettingDto` is present,
  but represents shared system payday/allocation settings.

`BudgetRadarReadModel` does contain `ActiveCommitments`, built by
`BudgetRadarAssembler`, but `ToRadarStateDto` does not include those details in
the public Radar response. The public DTO is a subset of the richer internal
snapshot and commitment data.

## 3. Repository coverage

### Present

- `IBudgetRadarQueryRepository`
- `BudgetRadarQueryRepository`

The concrete query repository reads transaction data and category bucket
classification for current-period expenses, today's living expenses,
uncategorized expense amount, and goal-purchase aggregates.

The Radar service also uses the existing transaction repository,
fixed-commitment repository, and setting service for income, active
commitments, and payday.

### Not found

- A repository for persisted Budget configuration or category limits.
- A query repository for category-level budget progress.
- A repository/query for historical budget recommendation inputs.

`V4HomeReader` performs related queries for the Dashboard Home calculation,
but is a Home reader rather than a Budget-specific repository.

## 4. Frontend coverage

### Present and connected

- **V4 Budget page:** `dashboard-v4/budget/BudgetPage.tsx` calls
  `useBudgetRadarReadQuery` and displays live Radar values.
- **V4 Dashboard preview:** `DashboardPage.tsx` reads Radar and passes
  display-ready values to `DashboardBudgetPreview`.
- **Read hook/client:** `useBudgetRadarReadQuery` calls
  `dashboardV4Client.getBudgetRadar`.
- **Loading/error/empty states:** present in `BudgetPage`,
  `DashboardBudgetPreview`, and the hook-backed tests.
- **Daily budget display:** V4 Dashboard reads daily limit/spent/remaining
  values from the Home API.

### Present but incomplete or legacy

- `BudgetView` is a placeholder component used by the older Plan page.
- Historical evidence: During the V3 migration phase, `BudgetRadarWidget` was
  part of the Legacy Dashboard V3 UI and the V3 API mapper supplied
  `budgetRadar: { status: 'pending' }`. The page and mapper have since been
  removed; this is not current frontend consumer evidence.
- `BudgetRadarSummary` is not imported by application code and contains
  hard-coded illustrative status/progress data.
- The older Zustand `useBudgetRadarStore` and its `BudgetRadarService` client
  path have no external source importer found; the active V4 pages use React
  Query instead.
- `dashboardV4Keys.plan.budget(year, month)` is defined but has no caller
  found; the active Radar hook uses `dashboardV4Keys.budget.radar`.
- A mock Dashboard data source and mock Budget values remain in the Legacy
  dashboard area, but no importer for `mockDashboardDataSource` was found.

### UI capability gaps observable without consulting product specifications

- No connected UI for category-level budget limits/progress was found.
- No connected UI for reading or editing Budget-specific configuration was
  found.
- No connected UI for recommendations or historical budget comparisons was
  found.
- The V4 Budget page reports unavailable capability areas as explanatory
  text; it does not fabricate category lists or budget setting values.

These are implementation inventory observations, not a statement that every
capability is a product requirement.

## 5. Code with no active importer or response consumer found

These are reference-search findings, not deletion recommendations:

| Code | Evidence-based status |
|---|---|
| `presentation/components/dashboard/BudgetRadarSummary.tsx` and its CSS | No source importer found. The component includes hard-coded illustrative visuals. |
| `application/stores/budgetRadarStore.ts` | No importer of `useBudgetRadarStore` found outside its defining file. |
| `infrastructure/api/BudgetRadarService.ts` | Only imported by the unreferenced `budgetRadarStore`. |
| `dashboardV4Keys.plan.budget(year, month)` | Definition found; no call site found. |
| `infrastructure/dashboard/mock/MockDashboardDataSource.ts` | No importer found; the mock Budget values flow only through this mock source and its mapper. |
| `Application.Models.DTOs.DashboardSummaryDto` and `DashboardSummaryReadModel` | They are part of the registered/tested `DashboardService` path but are not returned by the current Dashboard Controller routes. Current `/api/dashboard/summary` returns the V4 `DashboardSummaryReadDto`, without Budget. |

Historical evidence: During the V3 migration phase, `BudgetRadarWidget` was
rendered by `DashboardV3Page`, and its API mapper supplied a pending state.
The page and mapper have since been removed, so this is not evidence of a
current frontend importer or consumer.

## 6. Answer: what is Budget actually missing?

| Area | Current repository status |
|---|---|
| **API** | A Radar read API and Dashboard Home daily budget fields exist. Dedicated category-budget, budget-configuration, and recommendation APIs were not found. |
| **Read Model** | A Radar snapshot/read model and V4 Home daily-budget projection exist. Dedicated category-progress, budget-configuration, and recommendation read models were not found. |
| **DTO** | `RadarStateDto` and Home response budget fields exist. Dedicated category-limit/progress, setup, and recommendation DTOs were not found. |
| **Repository** | A Radar query repository exists. No dedicated category-budget/configuration/recommendation repository was found. |
| **UI** | The V4 Radar page and Dashboard preview are connected. The Plan `BudgetView` is placeholder; no connected category-limit, settings, or recommendation UI was found. V3 UI components have since been removed; the previously identified mock/store artifacts remain separate cleanup candidates. |

## 7. Evidence paths

- Backend route and registration:
  `LifeDashboard.Api/Controllers/BudgetRadarController.cs`,
  `LifeDashboard.Api/Controllers/DashboardV4Controller.cs`,
  `LifeDashboard.Api/Program.cs`
- Budget calculation and query:
  `LifeDashboard.Application/Services/BudgetRadarService.cs`,
  `LifeDashboard.Application/Services/BudgetRadarAssembler.cs`,
  `LifeDashboard.Infrastructure/Repositories/BudgetRadarQueryRepository.cs`,
  `LifeDashboard.Domain/ValueObjects/BudgetSnapshot.cs`
- V4 Home calculation:
  `LifeDashboard.Application/Features/V4/Services/V4HomeService.cs`,
  `LifeDashboard.Application/Features/V4/Services/AccumulatedDailyBudgetStrategy.cs`,
  `LifeDashboard.Infrastructure/Repositories/V4HomeReader.cs`
- Frontend active path:
  `LifeDashboard.Web/src/hooks/dashboardV4/useBudgetRadarReadQuery.ts`,
  `LifeDashboard.Web/src/api/dashboardV4/dashboardV4Client.ts`,
  `LifeDashboard.Web/src/presentation/pages/dashboard-v4/budget/BudgetPage.tsx`,
  `LifeDashboard.Web/src/presentation/pages/dashboard-v4/dashboard/DashboardPage.tsx`
- Frontend legacy/orphan candidates:
  `LifeDashboard.Web/src/application/stores/budgetRadarStore.ts`,
  `LifeDashboard.Web/src/infrastructure/api/BudgetRadarService.ts`,
  `LifeDashboard.Web/src/presentation/components/dashboard/BudgetRadarSummary.tsx`

