---
ID: AI-20261223-001-remove-v3-legacy-pages
AI: Copilot
Session: 6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Date: 2026-12-23
Branch: main
Commit: None (uncommitted)
Author: Copilot
---

# Task

Remove unreferenced LifeDashboard.Web V3 legacy pages.

## Objective

Remove legacy report and fixed-commitment pages and preserve V3 routes only as redirects to their V4 counterparts.

## Summary

Updated `LifeDashboard.Web/src/AuthApp.tsx` so `/responsibilities`, `/stats`, and `/accounts` redirect to `/dashboard-v4/recurring`, `/dashboard-v4/reports`, and `/dashboard-v4/accounts`.

Removed the no-longer-referenced `MonthlyReportPage` and `FixedCommitmentPage` TSX/CSS files. Preserved `AccountPage` because [App.tsx](../LifeDashboard.Web/src/App.tsx) still uses it in the account settings modal.

No source code modified. No API, migration, V4 page, or settings file was changed.

## Git Summary

- Files Changed: 8
- Files Added: 1
- Files Deleted: 4
- Insertions: 13
- Deletions: 52

Counts cover this task's attributed implementation and AI history files. Git status was not used to calculate these metrics.

## Files Added

- `docs/AI_HISTORY/REPORTS/AI-20261223-001-remove-v3-legacy-pages.md` — task report.

## Files Modified

- `LifeDashboard.Web/src/AuthApp.tsx` — replaced legacy route renders with V4 redirects.
- `docs/AI_HISTORY/INDEX.md` — indexed this report.
- `docs/AI_HISTORY/AI_SESSION.md` — recorded the current task and validation state.

## Files Deleted

- `LifeDashboard.Web/src/presentation/pages/MonthlyReportPage.tsx` — no references remained after route cleanup.
- `LifeDashboard.Web/src/presentation/pages/MonthlyReportPage.css` — owned by the removed legacy report page.
- `LifeDashboard.Web/src/presentation/pages/FixedCommitmentPage.tsx` — no references remained after route cleanup.
- `LifeDashboard.Web/src/presentation/pages/FixedCommitmentPage.css` — owned by the removed legacy fixed-commitment page.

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

- `/responsibilities` now redirects to `/dashboard-v4/recurring`.
- `/stats` now redirects to `/dashboard-v4/reports`.
- `/accounts` now redirects to `/dashboard-v4/accounts`.
- Legacy report and fixed-commitment pages were removed.

## Database Changes

None.

## Tests

- `npm test` — failed: 305 passed, 3 failed, 72 test files (71 passed, 1 failed). Failures are in `ReportsPage.test.tsx` privacy masking assertions.
- `npm run build` — failed on existing mapper test call signatures in `reportMappers.test.ts`: 3 TypeScript `TS2554` argument-count errors.
- No source-code fix was made for those unrelated failures.

Trace: Created/updated for changed program and source files.

## Risks

- `AccountPage` remains because it is still used by the account settings modal in `App.tsx`.
- The three redirect routes should be tested after the next frontend test/build baseline is repaired.

## Next Suggested Step

Fix the Reports privacy test/build failures separately, then add route redirect coverage for `/responsibilities`, `/stats`, and `/accounts`.
