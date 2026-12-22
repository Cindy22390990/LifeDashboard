---
ID: AI-20261221-012-budget-plan-api-crud
AI: Copilot
Session: 6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Date: 2026-12-22
Branch: main
Commit: None (uncommitted)
Author: Copilot
---

# Task

Budget Planning V4 Phase 3 — BudgetPlan API CRUD

## Objective

Expose the existing BudgetPlan Application CRUD through authenticated API routes, following the project's controller, DI, response, and Swagger conventions. Do not change BudgetRadar, Dashboard, or Frontend behavior.

## Summary

Added an authenticated `BudgetPlanController` for list, get-by-ID, create, update, and delete. The controller delegates to `IBudgetPlanService`, obtains UserId from the authenticated principal, maps expected validation/not-found exceptions to existing HTTP response patterns, and documents response types. Registered the existing BudgetPlan service and repository implementations in API DI.

## Git Summary

- Files Changed: 9
- Files Added: 6
- Files Deleted: 0
- Insertions: Not available
- Deletions: Not available

Line counts are unavailable because the new controller, tests, report, and traces are untracked files, while the repository already contained unrelated uncommitted changes. Counts above are task-attributed paths only.

## Files Added

- `LifeDashboard.Api/Controllers/BudgetPlanController.cs` — authenticated CRUD endpoints and expected exception-to-status mapping.
- `LifeDashboard.Tests/BudgetPlan/BudgetPlanApiTests.cs` — authenticated SQLite integration tests for CRUD, validation, and owner isolation.
- `docs/AI_HISTORY/REPORTS/AI-20261221-012-budget-plan-api-crud.md` — this report.
- `docs/AI_HISTORY/TRACES/BudgetPlanController.cs.md` — controller source trace.
- `docs/AI_HISTORY/TRACES/Program.cs.md` — DI registration source trace.
- `docs/AI_HISTORY/TRACES/BudgetPlanApiTests.cs.md` — API test source trace.

## Files Modified

- `LifeDashboard.Api/Program.cs` — registered `IBudgetPlanRepository`/`BudgetPlanRepository` and `IBudgetPlanService`/`BudgetPlanService`.
- `docs/AI_HISTORY/INDEX.md` — indexed this report.
- `docs/AI_HISTORY/AI_SESSION.md` — updated the current phase, pending work, and next step.

## Files Deleted

None.

## DTO Changes

None. Reused the existing `CreateBudgetPlanRequest`, `UpdateBudgetPlanRequest`, and `BudgetPlanResponseDto`.

## API Changes

Added the following authenticated routes:

| Method | Route | Success response |
|---|---|---|
| GET | `/api/budget-plans` | `200 OK` with a collection |
| GET | `/api/budget-plans/{id}` | `200 OK`; `404 Not Found` when missing or not owned |
| POST | `/api/budget-plans` | `201 Created` with response DTO and `Location` |
| PUT | `/api/budget-plans/{id}` | `204 No Content` |
| DELETE | `/api/budget-plans/{id}` | `204 No Content` |

Invalid create/update details return `400 Bad Request`. Unauthorized requests are rejected by the existing `[Authorize]` convention with `401 Unauthorized`. The controller does not duplicate Application validation, define new error response contracts, or add lifecycle/overlap behavior.

## Repository Changes

None. The service and repository were already registered by the API composition root in this task.

## Service Changes

None. The controller uses only `IBudgetPlanService`.

## Controller Changes

Added `BudgetPlanController` with route prefix `/api/budget-plans`, `[ApiController]`, and `[Authorize]`. It reads owner identity from `User.GetUserId()`, forwards cancellation tokens, returns standard action results, and catches only expected argument and not-found exceptions.

## UI Changes

None.

## Database Changes

None. The integration tests use the existing SQLite-backed `CustomWebApplicationFactory`; no schema or migration was added.

## Tests

- `dotnet build .\LifeDashboard.slnx --no-restore` — succeeded, 0 errors; 3 NU1903 warnings for `Microsoft.Bcl.Cryptography` 10.0.2 (GHSA-jhxf-6qff-p2jg).
- `dotnet test .\LifeDashboard.Tests\LifeDashboard.Tests.csproj --filter FullyQualifiedName~BudgetPlan` — 20 passed, 0 failed. Includes the new API integration tests and existing BudgetPlan Entity/Repository/Application tests.
- `git diff --check` — passed.
- The two Dashboard failures recorded in report 011 are known pre-existing failures. The full suite was not rerun in this API phase; no unrelated UI tests were run.

Trace: Created/updated for changed program files.

## Risks

- API Controller and DI now expose the existing CRUD service; pending period basis, status transitions, overlap rules, and active-plan selection remain intentionally unimplemented.
- Build continues to emit the existing NU1903 package advisory warning.
- The worktree contains pre-existing uncommitted BudgetRadar, Dashboard, Frontend, and BudgetPlan phase changes. This task did not modify those files except the requested API DI registrations. No files were staged or committed.

## Next Suggested Step

Review the API contract and authentication behavior, then plan BudgetRadar read integration as a separate phase without resolving pending period or lifecycle rules by assumption.
