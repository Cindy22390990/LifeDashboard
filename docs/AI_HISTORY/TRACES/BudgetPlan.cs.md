## 2026-12-21

AI：Copilot
Session：6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Branch：main
Commit：未提交

Summary

Added the user-owned BudgetPlan entity with explicit date bounds and validated decimal(18,2) cap.

新增：

- BudgetPlan identity, owner, dates, BudgetLimit, Draft status, and UTC timestamps.

修改：

- None

移除：

- None

Report：
[AI-20261218-010-budget-plan-entity-implementation](../REPORTS/AI-20261218-010-budget-plan-entity-implementation.md)

## 2026-12-22

AI：Copilot
Session：6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Branch：main
Commit：未提交

Summary

Added a minimal update operation for Application CRUD, reusing existing entity validation.

新增：

- `UpdateDetails` updates dates, BudgetLimit, and UpdatedAt.

修改：

- Shared date/amount validation between construction and update.

移除：

- None

Report：
[AI-20261221-011-budget-plan-application-crud](../REPORTS/AI-20261221-011-budget-plan-application-crud.md)

## 2026-12-22

AI：Copilot
Session：6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Branch：main
Commit：未提交

Summary

Added lifecycle transition methods with UTC date-window validation.

新增：

- `Activate`, `Archive`, `Close`, and `ReopenDraft`; invalid transitions throw `InvalidOperationException`.

修改：

- None

移除：

- None

Report：
[AI-20261222-013-budget-plan-domain-rules](../REPORTS/AI-20261222-013-budget-plan-domain-rules.md)
