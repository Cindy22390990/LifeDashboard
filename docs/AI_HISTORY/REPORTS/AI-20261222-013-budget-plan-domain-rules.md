---
ID: AI-20261222-013-budget-plan-domain-rules
AI: Copilot
Session: 6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Date: 2026-12-22
Branch: main
Commit: None (uncommitted)
Author: Copilot
---

# Task

LifeDashboard BudgetPlan Phase 4 — Domain Rules

## Objective

Implement the user-confirmed BudgetPlan status transitions and add owner-scoped repository queries for overlap, active plans on a date, and plans intersecting a period. Preserve existing CRUD behavior and do not modify BudgetRadar, Dashboard, or Frontend.

## Summary

Added `Activate`, `Archive`, `Close`, and `ReopenDraft` to the BudgetPlan Entity. Illegal transitions throw `InvalidOperationException`, consistent with existing Domain entities. Added repository overlap and period queries without wiring them into CRUD or Application service behavior. Added transition, repository, and no-overlap-call tests.

## Git Summary

- Files Changed: 15
- Files Added: 3
- Files Deleted: 0
- Insertions: Not available
- Deletions: Not available

The worktree already contained extensive uncommitted changes, and the BudgetPlan source and trace files were untracked before this task. Reliable line-count attribution is unavailable; the file counts describe task-attributed paths only.

## Files Added

- `LifeDashboard.Tests/BudgetPlan/BudgetPlanTransitionTests.cs` — transition success, rejection, and terminal-state tests.
- `docs/AI_HISTORY/REPORTS/AI-20261222-013-budget-plan-domain-rules.md` — this report.
- `docs/AI_HISTORY/TRACES/BudgetPlanTransitionTests.cs.md` — source trace for the new transition tests.

## Files Modified

- `LifeDashboard.Domain/Entities/BudgetPlan.cs` — added the four status transition methods and UTC-date eligibility rules.
- `LifeDashboard.Application/Repositories/Interfaces/IBudgetPlanRepository.cs` — added `ExistsOverlapAsync`, `GetActiveAsync`, and `FindByPeriodAsync` contracts.
- `LifeDashboard.Infrastructure/Repositories/BudgetPlanRepository.cs` — implemented owner-scoped inclusive range queries.
- `LifeDashboard.Tests/BudgetPlan/BudgetPlanRepositoryTests.cs` — covered overlap, date selection, status filtering, and owner scoping.
- `LifeDashboard.Tests/BudgetPlan/BudgetPlanServiceTests.cs` — asserts create CRUD does not call the overlap helper.
- `docs/AI_HISTORY/INDEX.md` — indexed this report.
- `docs/AI_HISTORY/AI_SESSION.md` — recorded Phase 4 status and remaining work.
- `docs/AI_HISTORY/TRACES/BudgetPlan.cs.md` — appended the transition-method trace.
- `docs/AI_HISTORY/TRACES/IBudgetPlanRepository.cs.md` — appended the new query contracts.
- `docs/AI_HISTORY/TRACES/BudgetPlanRepository.cs.md` — appended the query implementation trace.
- `docs/AI_HISTORY/TRACES/BudgetPlanRepositoryTests.cs.md` — appended repository test coverage.
- `docs/AI_HISTORY/TRACES/BudgetPlanServiceTests.cs.md` — appended the CRUD overlap-exclusion test trace.

## Files Deleted

None.

## DTO Changes

None.

## API Changes

None. No endpoints were added or changed.

## Repository Changes

Added the following Application contracts and Infrastructure implementations:

- `ExistsOverlapAsync(userId, startDate, endDate, excludingBudgetPlanId, cancellationToken)` checks only same-user Active plans, uses inclusive range intersection, and can exclude a plan ID.
- `GetActiveAsync(userId, asOfDate, cancellationToken)` returns all same-user Active plans containing the date, inclusively; it does not select an arbitrary single row.
- `FindByPeriodAsync(userId, startDate, endDate, cancellationToken)` returns all same-user plans whose periods intersect the requested range inclusively, regardless of status.

Existing repository methods and CRUD operations remain unchanged. The overlap helper is not called by current CRUD or service code.

## Service Changes

None. Added a test assertion confirming create CRUD does not invoke `ExistsOverlapAsync`.

## Controller Changes

None.

## UI Changes

None.

## Database Changes

None. No entity schema, EF mapping, or migration changed.

## Tests

- `dotnet build .\LifeDashboard.slnx` — succeeded, 0 errors; 6 NU1903 warnings for `Microsoft.Bcl.Cryptography` 10.0.2 (GHSA-jhxf-6qff-p2jg).
- `dotnet test .\LifeDashboard.Tests\LifeDashboard.Tests.csproj --filter FullyQualifiedName~BudgetPlan` — 32 passed, 0 failed.
- `dotnet test .\LifeDashboard.Tests\LifeDashboard.Tests.csproj --filter FullyQualifiedName~BudgetPlanRepositoryTests` — 4 passed, 0 failed.
- `git diff --check` — passed.
- The full test suite was not run.

Trace: Created/updated for changed program files.

## Risks

- `Archive` maps to the existing `Cancelled` enum state because no `Archived` state exists. It allows Draft plans, and Active plans only before their start date.
- `Close` requires UTC today to be strictly later than `EndDate`, as confirmed for this task.
- Repository overlap lookup is available for future use but intentionally does not enforce a rule; existing CRUD and service behavior continue to permit overlapping plans.
- Canonical period basis and money/currency/rounding decisions remain unresolved. The worktree had pre-existing BudgetRadar, Dashboard, Frontend, and BudgetPlan changes; this task did not modify out-of-scope areas.

## Next Suggested Step

If needed, add separately scoped Application operations that call these domain transitions and repository queries; keep the period basis and monetary policy explicit and do not wire overlap rejection into CRUD without a separate approved requirement.
