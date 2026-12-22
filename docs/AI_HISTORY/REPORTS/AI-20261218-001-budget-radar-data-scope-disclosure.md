---
ID: AI-20261218-001-budget-radar-data-scope-disclosure
AI: Copilot
Session: 6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Date: 2026-12-18
Branch: main
Commit: None (uncommitted)
Author: Copilot
---

# Task

Clarify Budget Radar Data Scope in the UI

## Objective

Implement the agreed UI-only Budget Radar slice to clarify which recorded expenses are included and distinguish fixed commitment amounts from payments. Keep the existing backend, API contract, and data model unchanged.

## Summary

Updated the Budget page and Dashboard Budget preview copy to explain that fixed commitments are recorded obligations, not proof of payment, and Living-category totals exclude uncategorized and Goal Purchase transactions. Updated focused UI tests to assert these disclosures. No backend, API, React Query, or mapper changes were needed because the current read contract already supplies the displayed source-backed values.

## Git Summary

- Files Changed: 11
- Files Added: 1
- Files Deleted: 0
- Insertions: Not available
- Deletions: Not available

## Files Added

- `docs/AI_HISTORY/REPORTS/AI-20261218-001-budget-radar-data-scope-disclosure.md` — records this task.

## Files Modified

- `LifeDashboard.Web/src/presentation/pages/dashboard-v4/budget/BudgetPage.tsx` — clarifies fixed commitment and Living transaction scope labels/descriptions.
- `LifeDashboard.Web/src/presentation/pages/dashboard-v4/budget/BudgetPage.test.tsx` — asserts the new data-scope disclosure text.
- `LifeDashboard.Web/src/presentation/pages/dashboard-v4/dashboard/components/DashboardBudgetPreview.tsx` — clarifies commitment payment status and Living expense inclusion.
- `LifeDashboard.Web/src/presentation/pages/dashboard-v4/dashboard/tests/DashboardBudgetPreview.test.tsx` — asserts the preview disclosures.
- `docs/AI_HISTORY/INDEX.md` — indexes this report.
- `docs/AI_HISTORY/AI_SESSION.md` — records the current UI-only slice and pending design decisions.
- `docs/AI_HISTORY/TRACES/BudgetPage.tsx.md` — appends this task's trace.
- `docs/AI_HISTORY/TRACES/BudgetPage.test.tsx.md` — appends this task's trace.
- `docs/AI_HISTORY/TRACES/DashboardBudgetPreview.tsx.md` — appends this task's trace.
- `docs/AI_HISTORY/TRACES/DashboardBudgetPreview.test.tsx.md` — appends this task's trace.

## Files Deleted

None.

## DTO Changes

None.

## API Changes

None. The existing `/api/budget/radar` contract is unchanged.

## Repository Changes

None.

## Service Changes

None.

## Controller Changes

None.

## UI Changes

- BudgetPage labels the fixed commitment total as a commitment amount and states that it does not mean payment has occurred.
- BudgetPage clarifies that period and today's Living totals include recorded non-Goal-Purchase transactions classified as Living; uncategorized and Goal Purchase expenses are separate.
- DashboardBudgetPreview communicates the same boundaries and labels today's value as recorded Living expense.

## Database Changes

None. No entity, column, or migration was added.

## Tests

- Focused Vitest command for `BudgetPage.test.tsx` and `DashboardBudgetPreview.test.tsx`: 2 files passed, 7 tests passed.
- ESLint on the two components and two tests: passed.
- `git diff --check`: passed.
- An initial test command was run from the repository root and failed because no root `package.json` exists; rerunning from `LifeDashboard.Web` succeeded.
- Build not run; this slice changes UI copy only.

Trace: Updated traces for all four changed program files.

## Risks

This task adds explanatory copy only; it does not change calculation semantics or the API. Backend calculations continue to expose legacy derived fields for compatibility, although the reviewed BudgetPage and DashboardBudgetPreview do not display them. The worktree already contained uncommitted Budget Radar implementation changes before this task, so isolated insertion/deletion counts are unavailable. No files are staged and no commit was created.

## Next Suggested Step

Refresh the pre-implementation Budget Radar review documents to match the current DTO and UI, then resolve authoritative sources and business definitions before adding data or derived budget metrics.
