---
ID: AI-20261217-003-budget-radar-v4-vertical-slice
AI: Copilot
Session: 6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Date: 2026-12-17
Branch: main
Commit: None (uncommitted)
Author: Copilot
---

# Task

Implement Budget Radar V4 Vertical Slice

## Objective

Implement the Budget Radar V4 read slice using `BudgetRadarV4ReadContractDesign.md` as the sole design reference. Expose only fields supported by authoritative existing sources, then connect the frontend query, mapper, Budget page, and Dashboard preview.

## Summary

Added a source-limited Budget Radar read DTO and backend read flow while preserving the legacy Radar response fields and service method used by Dashboard Summary. Added an uncategorized expense count and exposed actual recorded income, fixed commitments, living expenses, and actual Goal Purchase transactions. Connected the V4 frontend client, React Query hook, mapper, mutation invalidation, Budget page, and Dashboard preview. The UI does not infer Goal Reservation, Planned Expense, Category Budget Limit, disposable budget, daily safe amount, or health status.

## Git Summary

- Files Changed: 78
- Files Added: 41
- Files Deleted: 0
- Insertions: Not available
- Deletions: Not available

## Files Added

- `LifeDashboard.Application/Models/DTOs/BudgetRadarReadDto.cs` — backend read response and fixed-commitment item DTO.
- `LifeDashboard.Web/src/api/dashboard-v4/dto/budgetRadarReadDto.ts` — frontend API response type.
- `LifeDashboard.Web/src/mappers/budgetRadarMapper.ts` — maps the API DTO to the V4 view model.
- `docs/AI_HISTORY/REPORTS/AI-20261217-003-budget-radar-v4-vertical-slice.md` — task report.
- `docs/AI_HISTORY/TRACES/` — 37 new per-source-file traces: `BudgetRadarController.cs.md`, `BudgetRadarReadDto.cs.md`, `BudgetExpenseSummary.cs.md`, `BudgetRadarReadModel.cs.md`, `BudgetRadarAssembler.cs.md`, `BudgetRadarService.cs.md`, `IBudgetRadarService.cs.md`, `BudgetRadarQueryRepository.cs.md`, `BudgetRadarApiTests.cs.md`, `BudgetRadarAssemblerTests.cs.md`, `BudgetRadarQueryRepositoryTests.cs.md`, `BudgetRadarServiceTests.cs.md`, `TestDataFactory.cs.md`, `LifeDashboard.Web__src__api__dashboard-v4__clients__dashboardV4Client.ts.md`, `LifeDashboard.Web__src__api__dashboardV4__dashboardV4Client.ts.md`, `queryKeys.ts.md`, `budgetRadar.ts.md`, `invalidateAfterTransactionWrite.ts.md`, `useBudgetRadarReadQuery.test.tsx.md`, `useBudgetRadarReadQuery.ts.md`, `useCreateCategoryMutation.ts.md`, `useCreateFixedCommitmentMutation.ts.md`, `useCreateGoalMutation.ts.md`, `useDeleteCategoryMutation.ts.md`, `useDeleteFixedCommitmentMutation.ts.md`, `useDeleteGoalMutation.ts.md`, `useUpdateCategoryMutation.ts.md`, `useUpdateFixedCommitmentMutation.ts.md`, `useUpdateGoalMutation.ts.md`, `budgetRadarReadDto.ts.md`, `budgetRadarMapper.ts.md`, `BudgetPage.test.tsx.md`, `BudgetPage.tsx.md`, `DashboardPage.tsx.md`, `DashboardBudgetPreview.tsx.md`, `DashboardBudgetPreview.test.tsx.md`, and `DashboardPage.test.tsx.md`.

## Files Modified

- `LifeDashboard.Api/Controllers/BudgetRadarController.cs` — returns the new read DTO from the existing endpoint and adds response metadata.
- `LifeDashboard.Api/LifeDashboard.Api.http` — adds a request example for the existing Radar endpoint.
- `LifeDashboard.Application/Models/Queries/BudgetExpenseSummary.cs` — includes uncategorized expense count.
- `LifeDashboard.Application/Models/ReadModels/BudgetRadarReadModel.cs` — carries the uncategorized expense count.
- `LifeDashboard.Application/Services/BudgetRadarAssembler.cs` — projects source-backed fields into the new DTO.
- `LifeDashboard.Application/Services/BudgetRadarService.cs` — adds the new read method while retaining the legacy method.
- `LifeDashboard.Application/Services/Interfaces/IBudgetRadarService.cs` — declares the V4 read method.
- `LifeDashboard.Infrastructure/Repositories/BudgetRadarQueryRepository.cs` — queries the uncategorized expense count.
- `LifeDashboard.Tests/BudgetRadar/BudgetRadarApiTests.cs` — verifies the response contract and unsupported fields are absent.
- `LifeDashboard.Tests/BudgetRadar/BudgetRadarAssemblerTests.cs` — verifies DTO projection and existing behavior.
- `LifeDashboard.Tests/BudgetRadar/BudgetRadarQueryRepositoryTests.cs` — covers the count query.
- `LifeDashboard.Tests/BudgetRadar/BudgetRadarServiceTests.cs` — covers the new service method and legacy behavior.
- `LifeDashboard.Tests/Helpers/TestDataFactory.cs` — supports the updated test data.
- `LifeDashboard.Web/src/api/dashboard-v4/clients/dashboardV4Client.ts` — updates the client response type.
- `LifeDashboard.Web/src/api/dashboardV4/dashboardV4Client.ts` — updates the client response type.
- `LifeDashboard.Web/src/api/queryKeys.ts` — defines the Radar query key.
- `LifeDashboard.Web/src/domain/budgetRadar.ts` — adds source-backed view-model fields.
- `LifeDashboard.Web/src/hooks/dashboardV4/invalidateAfterTransactionWrite.ts` — centralizes Radar query invalidation.
- `LifeDashboard.Web/src/hooks/dashboardV4/useBudgetRadarReadQuery.test.tsx` — tests query selection and cache behavior.
- `LifeDashboard.Web/src/hooks/dashboardV4/useBudgetRadarReadQuery.ts` — fetches and maps Radar data with cache settings.
- `LifeDashboard.Web/src/hooks/dashboardV4/useCreateCategoryMutation.ts` — invalidates Radar data after successful writes.
- `LifeDashboard.Web/src/hooks/dashboardV4/useCreateFixedCommitmentMutation.ts` — invalidates Radar data after successful writes.
- `LifeDashboard.Web/src/hooks/dashboardV4/useCreateGoalMutation.ts` — invalidates Radar data after successful writes.
- `LifeDashboard.Web/src/hooks/dashboardV4/useDeleteCategoryMutation.ts` — invalidates Radar data after successful writes.
- `LifeDashboard.Web/src/hooks/dashboardV4/useDeleteFixedCommitmentMutation.ts` — invalidates Radar data after successful writes.
- `LifeDashboard.Web/src/hooks/dashboardV4/useDeleteGoalMutation.ts` — invalidates Radar data after successful writes.
- `LifeDashboard.Web/src/hooks/dashboardV4/useUpdateCategoryMutation.ts` — invalidates Radar data after successful writes.
- `LifeDashboard.Web/src/hooks/dashboardV4/useUpdateFixedCommitmentMutation.ts` — invalidates Radar data after successful writes.
- `LifeDashboard.Web/src/hooks/dashboardV4/useUpdateGoalMutation.ts` — invalidates Radar data after successful writes.
- `LifeDashboard.Web/src/presentation/pages/dashboard-v4/budget/BudgetPage.test.tsx` — covers source-backed Budget page rendering.
- `LifeDashboard.Web/src/presentation/pages/dashboard-v4/budget/BudgetPage.tsx` — replaces unsupported budget calculations with recorded transaction and commitment facts.
- `LifeDashboard.Web/src/presentation/pages/dashboard-v4/dashboard/DashboardPage.tsx` — supplies read-slice data to the dashboard preview.
- `LifeDashboard.Web/src/presentation/pages/dashboard-v4/dashboard/components/DashboardBudgetPreview.tsx` — displays source-backed Radar data only.
- `LifeDashboard.Web/src/presentation/pages/dashboard-v4/dashboard/tests/DashboardBudgetPreview.test.tsx` — covers preview rendering.
- `LifeDashboard.Web/src/presentation/pages/dashboard-v4/dashboard/tests/DashboardPage.test.tsx` — covers dashboard page query integration.
- `docs/AI_HISTORY/INDEX.md` — adds this report.
- `docs/AI_HISTORY/AI_SESSION.md` — updates the current feature, worktree state, pending items, and next step.

## Files Deleted

None.

## DTO Changes

Added `BudgetRadarReadDto` and a fixed-commitment item DTO. New fields describe the payday period, recorded income, fixed commitment total and details, recorded living expenses, uncategorized expense count, and actual Goal Purchase expense total/count. Existing Radar summary properties remain for compatibility. No reservation, planned-expense, category-budget-limit, or inferred-value fields were added.

## API Changes

The existing authorized `GET /api/budget/radar` endpoint now returns `BudgetRadarReadDto`; no new route was introduced. The optional `currentDate` query parameter and existing validation/error behavior remain. Dashboard Summary continues to use the legacy service method.

## Repository Changes

Added an uncategorized expense count using the existing user, period, category, and Goal Purchase filters. Existing authoritative transaction and commitment queries supply the other exposed values. No migration or database schema changes were made.

## Service Changes

Added a V4 read method that shares the existing read-model assembly path. Retained the existing Radar state method and its semantics for legacy consumers.

## Controller Changes

Updated the existing controller response type and service call, and documented the success and existing error response codes.

## UI Changes

Added the V4 DTO type and mapper, a date-keyed React Query hook with configured cache lifetimes, and Radar query invalidation after transaction, goal, fixed commitment, and category writes. BudgetPage and Dashboard preview now render only source-backed values; unsupported budget-derived metrics are omitted.

## Database Changes

None. No migration was created or run.

## Tests

- `dotnet test` — Budget Radar tests passed, 30/30. The run reported an existing `Microsoft.Bcl.Cryptography 10.0.2` NU1903 warning.
- Focused frontend Vitest run for the query hook, BudgetPage, DashboardBudgetPreview, and DashboardPage — 4 files and 12 tests passed.
- `npm run build` — TypeScript build and Vite production build passed. Vite emitted a large-chunk size advisory.
- ESLint on changed frontend files other than `DashboardPage.test.tsx` passed. Including that test file had reported three unused `_props` errors in its existing mock; those were not changed as part of this task.
- `git diff --check` — passed.

Trace: Created for all 37 changed program files.

## Risks

The authoritative data sources for Goal Reservation, Planned Expense, and Category Budget Limit are still absent, so disposable budget, daily safe amount, and health status remain intentionally unavailable. `npm ci` restored the existing lockfile dependencies after the focused test environment lacked `jsdom`; it did not change dependency manifests, and its audit output reported 15 package vulnerabilities (13 moderate, 2 critical). Three untracked Budget Radar analysis/design documents were present before this implementation task and were not modified. No files are staged and no commit was created.

## Next Suggested Step

Identify and approve authoritative sources and business definitions for Goal Reservation, Planned Expense, and Category Budget Limit before extending the read contract or adding derived budget metrics.
