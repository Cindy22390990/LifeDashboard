## 2026-12-22

AI：Copilot
Session：6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Branch：main
Commit：未提交

Summary

Registered BudgetPlan CRUD dependencies in the API composition root.

新增：

- Scoped registrations for IBudgetPlanRepository and IBudgetPlanService.

修改：

- None

移除：

- None

Report：
[AI-20261221-012-budget-plan-api-crud](../REPORTS/AI-20261221-012-budget-plan-api-crud.md)

## 2026-12-22

AI：Copilot
Session：6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Branch：main
Commit：未提交

Summary

Validate the JWT secret during API startup using the final JwtBearer options configuration.

新增：

- Added `ValidateOnStart` for the JwtBearer options.

修改：

- Validate `JwtSettings:SecretKey` inside JwtBearer options setup, allowing host/test configuration sources to be applied before startup validation.

移除：

- Removed the eager configuration read and validation from the earlier Program setup path.

Report：
[AI-20261222-018-jwt-secret-startup-validation](../REPORTS/AI-20261222-018-jwt-secret-startup-validation.md)
