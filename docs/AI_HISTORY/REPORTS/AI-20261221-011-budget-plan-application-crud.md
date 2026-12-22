---
ID: AI-20261221-011-budget-plan-application-crud
AI: Copilot
Session: 6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Date: 2026-12-22
Branch: main
Commit: None (uncommitted)
Author: Copilot
---

# Task

Budget Planning V4 Phase 2 — BudgetPlan Application CRUD

## Objective

Implement BudgetPlan create, update, delete, get-by-id, and owner-scoped list operations in the Application layer, following the approved Phase 1 Entity and existing repository/UnitOfWork conventions. Do not add API, UI, Dashboard, BudgetRadar, or future planning features.

## Summary

Added `BudgetPlanService`, its Application interface, create/update request DTOs, response DTO, validation, owner-scoped CRUD orchestration, and focused tests. Writes use repository add/remove operations and commit through `IUnitOfWork.SaveChangesAsync()`.

The existing Entity had no mutator and the Repository had no all-plans query or remove operation. With the user's approval, added the minimal `BudgetPlan.UpdateDetails` Domain method and the corresponding `GetAllByUserAsync`/`Remove` Repository contract and Infrastructure implementation. The update method validates only the existing date and amount constraints, updates the three detail fields and `UpdatedAt`, and does not change status.

No user-existence lookup was added: current Application services accept the caller's `userId`, and persistence enforces the User FK. No status transitions, overlap checks, active-plan selection, period parsing, or other pending product rules were added.

## Git Summary

- Files Changed: 21
- Files Added: 11
- Files Deleted: 0
- Insertions: Not available
- Deletions: Not available

Counts describe this task's attributed files. Several source and trace files were already untracked at task start, so Git cannot provide a reliable line-count baseline for those files. Pre-existing unrelated BudgetRadar, Dashboard, frontend, and AI History worktree changes are excluded.

## Files Added

- `LifeDashboard.Application/Models/DTOs/BudgetPlanDtos.cs` — create/update request DTOs and response DTO.
- `LifeDashboard.Application/Services/Interfaces/IBudgetPlanService.cs` — Application CRUD service contract.
- `LifeDashboard.Application/Services/BudgetPlanService.cs` — CRUD orchestration, validation, UnitOfWork commits, and mapping.
- `LifeDashboard.Tests/BudgetPlan/BudgetPlanServiceTests.cs` — focused Application CRUD tests.
- `LifeDashboard.Tests/BudgetPlan/BudgetPlanRepositoryTests.cs` — SQLite owner-scoped list and removal test.
- `docs/AI_HISTORY/REPORTS/AI-20261221-011-budget-plan-application-crud.md` — this report.
- `docs/AI_HISTORY/TRACES/BudgetPlanDtos.cs.md` — source trace.
- `docs/AI_HISTORY/TRACES/IBudgetPlanService.cs.md` — source trace.
- `docs/AI_HISTORY/TRACES/BudgetPlanService.cs.md` — source trace.
- `docs/AI_HISTORY/TRACES/BudgetPlanServiceTests.cs.md` — source trace.
- `docs/AI_HISTORY/TRACES/BudgetPlanRepositoryTests.cs.md` — source trace.

## Files Modified

- `LifeDashboard.Domain/Entities/BudgetPlan.cs` — added `UpdateDetails` while preserving existing fields, invariants, and status.
- `LifeDashboard.Application/Repositories/Interfaces/IBudgetPlanRepository.cs` — added all-by-user collection query and Remove; removed repository SaveChanges so Application writes use UnitOfWork.
- `LifeDashboard.Infrastructure/Repositories/BudgetPlanRepository.cs` — implemented owner-scoped ordered listing and entity removal.
- `LifeDashboard.Tests/BudgetPlan/BudgetPlanEntityTests.cs` — covered update behavior and invalid-update non-mutation.
- `docs/AI_HISTORY/INDEX.md` — indexed this report.
- `docs/AI_HISTORY/AI_SESSION.md` — updated current feature, pending items, and next step.
- `docs/AI_HISTORY/TRACES/BudgetPlan.cs.md` — appended the Domain update-method trace.
- `docs/AI_HISTORY/TRACES/IBudgetPlanRepository.cs.md` — appended the collection-query/removal contract trace.
- `docs/AI_HISTORY/TRACES/BudgetPlanRepository.cs.md` — appended the list/removal implementation trace.
- `docs/AI_HISTORY/TRACES/BudgetPlanEntityTests.cs.md` — appended update invariant test trace.

## Files Deleted

None.

## DTO Changes

Added `CreateBudgetPlanRequest` and `UpdateBudgetPlanRequest` with `StartDate`, `EndDate`, and `BudgetLimit`. Added `BudgetPlanResponseDto` with `Id`, period, `BudgetLimit`, `Status`, `CreatedAt`, and `UpdatedAt`. No owner identifier or client-controlled status is exposed in the request DTOs.

## API Changes

None. No Controller, Swagger, or API dependency-injection registration was changed.

## Repository Changes

Added `GetAllByUserAsync` returning an owner-scoped collection and `Remove` for an already owner-scoped loaded entity. Existing exact-period and active-list queries still return collections. Removed the repository `SaveChangesAsync` entry point so writes are committed through the existing `IUnitOfWork`; the UnitOfWork interface currently has no CancellationToken parameter.

## Service Changes

Added `IBudgetPlanService` and `BudgetPlanService` with:

- `CreateBudgetPlanAsync`
- `UpdateBudgetPlanAsync`
- `DeleteBudgetPlanAsync`
- `GetBudgetPlanByIdAsync`
- `GetBudgetPlansAsync`

Mutations load records by both plan ID and UserId. Missing or non-owned records raise `KeyNotFoundException`. Create/update validate the date range and current BudgetLimit constraints; writes save through UnitOfWork. Update changes only dates and amount and preserves the existing Status. Listing maps only the collection returned for the requested UserId.

## Controller Changes

None.

## UI Changes

None.

## Database Changes

None. No migration or schema change was created.

## Tests

- `dotnet test .\LifeDashboard.Tests\LifeDashboard.Tests.csproj --filter FullyQualifiedName~BudgetPlan` — 17 passed.
- `dotnet build .\LifeDashboard.slnx --no-restore` — succeeded, 0 errors; 3 NU1903 warnings for `Microsoft.Bcl.Cryptography` 10.0.2 (GHSA-jhxf-6qff-p2jg).
- `dotnet test .\LifeDashboard.Tests\LifeDashboard.Tests.csproj` — 296 passed, 2 skipped, 2 failed (300 total).
- The two full-suite failures match the failures recorded in Phase 1 report 010 and are outside the BudgetPlan changes: `DashboardSoftDeleteRegressionTests.Deleted_transaction_does_not_affect_dashboard_summary` (expected 1000, actual 0) and `DashboardPhase5ReadModelTests.Summary_returns_approved_fields_with_user_owned_accounts_and_filtered_transactions` (expected 1000, actual 5000). No new BudgetPlan test failed.
- `git diff --check` — passed.

Trace: Created/updated for changed program files.

## Risks

- The service and repository are not registered in API dependency injection because API changes were expressly out of scope; they are not yet resolvable by an API consumer.
- The Repository permits multiple plans for the same or overlapping dates, as required by the pending decision. Consumers must not infer a unique current/active plan.
- User existence is left to the existing User FK because the current service pattern receives the authenticated UserId and the Application repository exposes no user-by-ID existence check.
- Full-suite Dashboard failures remain; the same failures were documented before this task in report 010. Package vulnerability warnings are unchanged.
- The worktree contained pre-existing uncommitted changes. This task did not modify BudgetRadar, Dashboard, API, or Frontend files. No files were staged or committed.

## Next Suggested Step

Add a separately scoped API integration task that registers the service and repository and defines authenticated routes, while leaving period overlap and status transitions pending until their product decisions are accepted.
