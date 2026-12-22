---
ID: AI-20261222-018-jwt-secret-startup-validation
AI: Copilot
Session: 6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Date: 2026-12-22
Branch: main
Commit: None (uncommitted)
Author: Copilot
---

# Task

JWT Secret Startup Validation

## Objective

Use the project's existing environment-variable configuration convention for the local JWT secret and fail during API startup when `JwtSettings:SecretKey` is missing, without changing Onboarding code or the JWT validation design.

## Summary

Moved the required-key guard into the JwtBearer options configuration and enabled `ValidateOnStart`, so final host configuration is available before validation and a missing key fails before the first request. The local user-scoped `JwtSettings__SecretKey` environment variable is present; its value is not recorded.

## Git Summary

- Files Changed: 5
- Files Added: 1
- Files Deleted: 0
- Insertions: Not available
- Deletions: Not available

Counts describe only this task's attributed files. The worktree already contains extensive uncommitted changes, including prior edits to `Program.cs`, `INDEX.md`, and `AI_SESSION.md`; the new report and trace also have no Git diff baseline for reliable line counts.

## Files Added

- `docs/AI_HISTORY/REPORTS/AI-20261222-018-jwt-secret-startup-validation.md` — records the JWT configuration fix and verification.

## Files Modified

- `LifeDashboard.Api/Program.cs` — validates the JWT secret when JwtBearer options are materialized and forces that validation at host startup.
- `docs/AI_HISTORY/INDEX.md` — indexed this report.
- `docs/AI_HISTORY/AI_SESSION.md` — updated the current task, test findings, and next steps.
- `docs/AI_HISTORY/TRACES/Program.cs.md` — appended the task-specific source trace.

## Files Deleted

None.

## DTO Changes

None.

## API Changes

No route or response contract changes. The API now fails during startup with a clear configuration error when the JWT secret is missing, instead of failing when authentication is first exercised.

## Repository Changes

None.

## Service Changes

None.

## Controller Changes

None. Onboarding controllers were not modified.

## UI Changes

None.

## Database Changes

None. No migration changes.

## Tests

- `dotnet build` — initial attempt failed because the running API process (PID 34708) held the API output files. A solution build using an isolated temporary output path and `UseAppHost=false` passed with 6 NU1903 warnings and 0 errors.
- Targeted `BudgetPlanApiTests.Endpoints_require_authentication` — passed (1/1), confirming test-host JWT configuration is available to startup validation.
- Full `LifeDashboard.Tests` project — 311 passed, 2 failed, 2 skipped (315 total). The failures are Dashboard assertions in `DashboardSoftDeleteRegressionTests` and `DashboardPhase5ReadModelTests`; related Dashboard code/tests were already modified in the worktree before this task, so they appear unrelated. No pre-change baseline was available to prove attribution.
- Isolated startup check with the process-level JWT key removed — API exited promptly with the expected missing-configuration exception.
- `git diff --check` — passed.

Trace: Updated for changed program file.

## Risks

- The currently running API process still uses the previously loaded assembly; restart it to use the updated code and inherit the user-scoped environment variable.
- The full test suite retains two Dashboard failures whose pre-existing status cannot be established without a clean baseline.
- Build and tests report NU1903 for `Microsoft.Bcl.Cryptography` 10.0.2; dependency remediation was outside scope.

## Next Suggested Step

Restart the API and verify `GET /api/onboarding/status`; then investigate the two Dashboard assertions and the package advisory separately.
