## 2026-12-17

AI：Copilot
Session：6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Branch：main
Commit：未提交

Summary

Changed the Budget page to display source-backed Radar facts.

新增：

- Recorded income, commitments, period details, living expenses, and uncategorized transaction information.

修改：

- Empty state accounts for the complete source-backed read model.

移除：

- Unsupported disposable budget, daily safe amount, usage percentage, and budget health calculations.

Report：
[AI-20261217-003-budget-radar-v4-vertical-slice](../REPORTS/AI-20261217-003-budget-radar-v4-vertical-slice.md)

## 2026-12-18

AI：Copilot
Session：6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Branch：main
Commit：未提交

Summary

Clarified the data basis for fixed commitments and Living-category expenses.

新增：

- None

修改：

- Fixed commitment amounts are identified as recorded commitments, not completed payments; Living totals are explicitly scoped to classified non-Goal-Purchase transactions.

移除：

- None

Report：
[AI-20261218-001-budget-radar-data-scope-disclosure](../REPORTS/AI-20261218-001-budget-radar-data-scope-disclosure.md)
