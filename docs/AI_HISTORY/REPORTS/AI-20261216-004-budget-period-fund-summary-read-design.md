---
ID: AI-20261216-004-budget-period-fund-summary-read-design
AI: Copilot
Session: 6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Date: 2026-12-16
Branch: main
Commit: None (uncommitted)
Author: Copilot
---

# Task

Budget Period & Fund Summary Read Slice Design

## Objective

Define the smallest read-only implementation design for the first Budget V4
Vertical Slice, based on the Dashboard V4 Feature Intent and the existing
Budget architecture inventory.

## Summary

Created `docs/BudgetPeriodFundSummaryReadDesign.md`. The design identifies
existing period, income, commitment, expense, and Radar fields; fields that can
be assembled by the existing Budget service; missing expected-income and
lifestyle-limit configuration; reusable DTOs/repositories/services; the
minimum controller extension; and the proposed read flow.

No source code modified.

## Git Summary

- Files Changed: Not available
- Files Added: Not available
- Files Deleted: Not available
- Insertions: Not available
- Deletions: Not available

## Files Added

- `docs/BudgetPeriodFundSummaryReadDesign.md` — Budget Period & Fund Summary
  Read Slice design.
- `docs/AI_HISTORY/REPORTS/AI-20261216-004-budget-period-fund-summary-read-design.md` —
  records this task.

## Files Modified

- `docs/AI_HISTORY/INDEX.md` — adds this report.
- `docs/AI_HISTORY/AI_SESSION.md` — updates the current feature and next slice.

## Files Deleted

None.

## DTO Changes

Designed a dedicated `BudgetPeriodFundSummaryDto` concept while preserving
`RadarStateDto` unchanged.

## API Changes

No API was implemented. The design proposes one additive read endpoint:
`GET /api/budget/v4/period-fund-summary?currentDate=yyyy-MM-dd`.

## Repository Changes

None. The design proposes reuse of existing transaction, fixed commitment,
Budget expense, and setting repository interfaces.

## Service Changes

None. The design proposes reuse and additive mapping in
`BudgetRadarService` and `BudgetRadarAssembler`.

## Controller Changes

None. The design proposes a future action on `BudgetRadarController` while
preserving the legacy `/api/budget/radar` route.

## UI Changes

None. The design proposes a future dedicated read hook and Budget Page
connection, without adding mock values or category-budget UI.

## Database Changes

None. The design identifies required future configuration fields for expected
income and lifestyle budget limit, but defines no migration or schema change.

## Tests

Not run (reason: read-only design task; build and tests were explicitly
excluded).

Trace: Skipped (no program files changed).

## Risks

The design distinguishes configured lifestyle budget semantics from the legacy
`RadarStateDto.TotalLivingBudget` calculation. It does not infer whether
Entertainment bucket spending belongs to period Living spending; that remains
a product-rule decision before implementation. The configuration persistence
rule for monthly versus period-specific expected income/lifestyle values is
also not assumed.

## Next Suggested Step

Implement the Period & Fund Summary Read Slice only, starting with the
configuration contract and dedicated read endpoint after the implementation
plan is approved.
