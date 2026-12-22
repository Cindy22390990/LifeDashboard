---
ID: AI-20261218-002-budget-planning-domain-review
AI: Copilot
Session: 6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Date: 2026-12-18
Branch: main
Commit: None (uncommitted)
Author: Copilot
---

# Task

Budget Planning Domain Design Review

## Objective

Review current LifeDashboard domain concepts and propose a minimal Budget Planning Layer without implementation, DTO changes, migrations, or mock data.

## Summary

No source code modified.

The existing domain stores actual transactions, user goals, recurring fixed commitments, categories, payday settings, and asset-allocation ratios. It has no persisted period budget plan, category spending cap, one-off planned expense, or per-period goal reservation. Proposed a user-owned BudgetPlan with period and explicit spending cap, category allocations as children, then separate planned-expense and goal-reservation concepts with transaction settlement rules.

## Git Summary

- Files Changed: 3
- Files Added: 1
- Files Deleted: 0
- Insertions: Not available
- Deletions: Not available

## Files Added

- `docs/AI_HISTORY/REPORTS/AI-20261218-002-budget-planning-domain-review.md` — records this domain review.

## Files Modified

- `docs/AI_HISTORY/INDEX.md` — indexes this report.
- `docs/AI_HISTORY/AI_SESSION.md` — records the domain review and unresolved decisions.

## Files Deleted

None.

## DTO Changes

None.

## API Changes

None.

## Repository Changes

None.

## Service Changes

None.

## Controller Changes

None.

## UI Changes

None.

## Database Changes

None. No entity or migration was added.

## Tests

Not run (reason: read-only domain analysis).

Trace: Skipped (no program files changed).

## Risks

The proposed plan cap should be an explicit user-authored value unless product owners approve a distinct planned-income source and calculation policy. `SystemSetting.AllocationRatio` is an asset-allocation ratio, not a budget limit. Planned expenses, recurring fixed commitments, and goal reservations need explicit settlement and de-duplication rules before they are combined with actual transactions. Existing uncommitted worktree changes predate this review; no files were staged or committed.

## Next Suggested Step

Approve the BudgetPlan period basis, spending-cap source, category allocation validation, and plan-to-transaction settlement policy before implementation.
