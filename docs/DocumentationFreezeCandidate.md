# Documentation Freeze Candidate

Audit date: 2026-11-27

Scope:

- Dashboard
- Transaction
- Account
- Category
- Goal
- Budget
- Reports
- Settings

Read-only review. No existing Markdown, code, contract, test or architecture was changed.

## Status Legend

- `READY_FOR_FREEZE`: Source of Truth, implementation evidence and validation are sufficient for the explicitly identified scope.
- `NEEDS_REVIEW`: some implementation exists, but a same-level contract conflict or remaining domain boundary prevents full freeze.
- `PENDING_IMPLEMENTATION`: no complete Source of Truth and implementation/test coverage for the V4 domain slice.

---

## Dashboard

Status:

`READY_FOR_FREEZE`

Scope:

- Dashboard Summary Read Model v1 only.
- This status does not freeze the complete Dashboard page, V3 Dashboard, Budget, Goal, Calendar or Reports.

Evidence:

- Spec:
  - `docs/DashboardSummaryDomainDecision.md`
  - `docs/DashboardSummaryReadContract.md`
  - `docs/DashboardSummaryReadContractFreezeReview.md`
- Code:
  - `LifeDashboard.Api/Controllers/DashboardController.cs`
  - `LifeDashboard.Application/Features/V4/Services/V4DashboardSummaryService.cs`
  - `LifeDashboard.Application/Features/V4/Dtos/DashboardSummaryReadDto.cs`
  - `LifeDashboard.Web/src/presentation/components/dashboard-v4/home/DashboardSummaryCard.tsx`
  - `LifeDashboard.Web/src/application/stores/dashboardSummaryStore.ts`
- Test:
  - `LifeDashboard.Tests/V4/DashboardSummaryApiTests.cs`
  - Updated legacy Dashboard controller and regression tests
  - Backend suite passed: 161 passed, 2 skipped
  - Frontend build, TypeScript and modified-file ESLint passed

Risks:

- Legacy and V3 Dashboard contracts still use different response shapes.
- The overall Dashboard route cutover is not frozen.
- Business timezone/current-month semantics should remain documented but are not a reason to expand Summary v1.

Recommendation:

**Keep**

Keep Summary-specific documents and freeze only the three-field Summary slice.

---

## Transaction

Status:

`READY_FOR_FREEZE`

Scope:

- `GET /api/transactions` Read API v1 only.
- CRUD write, detail, edit and delete contracts remain outside this freeze candidate.

Evidence:

- Spec:
  - `docs/TransactionsContractSynchronization.md`
  - `docs/TransactionsApiImplementationReport.md`
- Code:
  - `LifeDashboard.Api/Controllers/V4TransactionsController.cs`
  - `LifeDashboard.Application/Features/V4/Services/V4TransactionService.cs`
  - `LifeDashboard.Application/Features/V4/Interfaces/IV4Readers.cs`
  - `LifeDashboard.Infrastructure/Repositories/V4TransactionReader.cs`
- Test:
  - `LifeDashboard.Tests/V4/V4TransactionApiTests.cs`
  - Full transaction filter/pagination/soft-delete coverage exists
  - Backend suite passed

Risks:

- Full V4 Transaction write/detail/edit/delete contract is not frozen.
- Quick Create resolver fallback/category priority and BottomSheet UI contract contain open decisions.
- Keyword/category search semantics are not fully confirmed.

Recommendation:

**Keep**

Keep the read-contract documents. Create a new spec later for write/detail behavior without changing the read freeze.

---

## Account

Status:

`READY_FOR_FREEZE`

Scope:

- `/api/accounts` Account Read Model v1 only.
- Account CRUD, detail, net-worth and lifecycle are outside this freeze.

Evidence:

- Spec:
  - `docs/AccountsReadContract.md`
  - `docs/AccountsReadApiFreezeReview.md`
- Code:
  - `LifeDashboard.Api/Controllers/V4AccountsController.cs`
  - `LifeDashboard.Application/Features/V4/Services/V4AccountsService.cs`
  - `LifeDashboard.Infrastructure/Repositories/V4AccountsReader.cs`
  - Accounts page and TanStack Query hook
- Test:
  - `LifeDashboard.Tests/V4/V4AccountsApiTests.cs`
  - API tests cover authenticated response, empty state, system/deleted account exclusion and user isolation

Risks:

- `/api/accounts` and `/api/me/assets` overlap in account balance semantics.
- Full Account CRUD/detail/status contract is not frozen.
- Net Worth and liability rules remain deferred.

Recommendation:

**Keep**

Keep Account Read v1 as frozen. Use a separate future spec for account management and net-worth/liability.

---

## Category

Status:

`READY_FOR_FREEZE`

Scope:

- `GET /api/categories` Category Read Model v1 only.
- Category management, expense/income type, defaults and monthly usage counts are outside this freeze.

Evidence:

- Spec:
  - `docs/CategoriesReadContract.md`
  - `docs/CategoriesReadApiFreezeReview.md`
- Code:
  - `CategoryController` read action
  - `LifeDashboard.Application/Features/V4/Services/V4CategoriesService.cs`
  - `LifeDashboard.Infrastructure/Repositories/V4CategoryReader.cs`
  - Categories page, DTO, mapper and TanStack Query hook
- Test:
  - `LifeDashboard.Tests/V4/V4CategoriesApiTests.cs`
  - API tests cover response, empty result, user isolation and unauthorized access

Risks:

- `BucketType` and Product Intent's expense/income category type are not reconciled.
- Default category and category lifecycle semantics remain undefined.
- Legacy Category CRUD can be confused with V4 read contract.

Recommendation:

**Keep**

Keep Category Read v1 frozen. Create a new spec later for category management.

---

## Goal

Status:

`PENDING_IMPLEMENTATION`

Evidence:

- Spec:
  - `docs/DashboardV4ProductSpecification.md`
  - `docs/DashboardV4BackendContract.md` planned Goal Summary section
  - Multiple overlapping Goal Funding ADR/plan documents
- Code:
  - `LifeDashboard.Api/Controllers/GoalController.cs`
  - Goal service/deposit/purchase implementation
  - V4 `GoalsPage.tsx` remains a skeleton
- Test:
  - Goal deposit/purchase API and service tests exist
  - No frozen V4 Goal summary contract or V4 frontend integration test

Risks:

- No complete V4 Goal Source of Truth.
- Goal lifecycle, progress, funding contribution and UI semantics are unresolved.
- Existing legacy Goal API can be mistaken for a frozen V4 Summary API.

Recommendation:

**Create New Spec**

First freeze a V4 Goal domain/API contract, then implement UI integration.

---

## Budget

Status:

`PENDING_IMPLEMENTATION`

Evidence:

- Spec:
  - `docs/DashboardV4BackendContract.md` describes `/api/budgets/current` as planned
  - Budget Radar specifications describe legacy scope
- Code:
  - `LifeDashboard.Api/Controllers/BudgetRadarController.cs`
  - Budget Radar service/query/repository
  - V4 `BudgetPage.tsx` remains a placeholder
- Test:
  - Budget Radar API, service, query and regression tests exist
  - No frozen V4 `/api/budgets/current` contract or frontend integration test

Risks:

- `/api/budget/radar` and `/api/budgets/current` are separate endpoint models.
- Period, allocation, remaining budget and Fixed Commitment rules are not reconciled.
- Category Budget and Fixed Commitment concepts overlap.

Recommendation:

**Create New Spec**

Create and freeze a V4 Budget contract before implementation.

---

## Reports

Status:

`PENDING_IMPLEMENTATION`

Evidence:

- Spec:
  - `docs/DashboardV4ProductSpecification.md`
  - `docs/DashboardV4ApiContractPlan.md`
  - category reporting specs
- Code:
  - `LifeDashboard.Api/Controllers/ReportsController.cs`
  - `LifeDashboard.Application/Services/ReportService.cs`
  - `LifeDashboard.Infrastructure/Repositories/ReportRepository.cs`
  - V4 `ReportsPage.tsx` remains a skeleton
- Test:
  - Legacy report soft-delete and repository tests exist
  - No frozen V4 report contract or complete frontend integration test

Risks:

- Period, chart fields, export and transfer/refund semantics are unresolved.
- Legacy monthly report and V4 feature intent use different scopes.
- Category reporting documents may mix budget and reporting calculations.

Recommendation:

**Create New Spec**

Freeze the V4 Reports read contract before adding charts or export.

---

## Settings

Status:

`PENDING_IMPLEMENTATION`

Evidence:

- Spec:
  - `docs/DashboardV4ProductSpecification.md`
  - settings-related preference and privacy documents
- Code:
  - `LifeDashboard.Api/Controllers/SettingController.cs`
  - `UserPreferenceService.cs`, `UserPreferenceValidator.cs`, `UserPreferenceRepository.cs`
  - privacy display store
  - V4 `SettingsPage.tsx` remains a skeleton
- Test:
  - UserPreference validator/service tests exist
  - No complete V4 Settings read/update contract or frontend integration test

Risks:

- Legacy Setting API and V4 preference model are not reconciled.
- Default account/category, privacy persistence and language/theme server semantics are incomplete.
- Profile/export/security endpoints are not frozen.

Recommendation:

**Create New Spec**

Create a V4 Settings contract and domain decision set before integration.

---

## Overall Freeze Candidate Summary

| Domain | Status | Scope |
|---|---|---|
| Dashboard | READY_FOR_FREEZE | Summary Read v1 only |
| Transaction | READY_FOR_FREEZE | Read API v1 only |
| Account | READY_FOR_FREEZE | Read Model v1 only |
| Category | READY_FOR_FREEZE | Read Model v1 only |
| Goal | PENDING_IMPLEMENTATION | Full V4 Goal domain |
| Budget | PENDING_IMPLEMENTATION | Full V4 Budget domain |
| Reports | PENDING_IMPLEMENTATION | Full V4 Reports domain |
| Settings | PENDING_IMPLEMENTATION | Full V4 Settings/preference domain |

## Governance Recommendation

- Keep the four existing read-slice freeze candidates.
- Do not expand these four freezes into full Domain freeze.
- Do not classify legacy Goal/Budget/Reports/Settings code as a V4 frozen contract.
- Create new domain/API specs only for Goal, Budget, Reports and Settings.
