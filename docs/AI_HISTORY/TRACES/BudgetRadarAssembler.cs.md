## 2026-12-17

AI：Copilot
Session：6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Branch：main
Commit：未提交

Summary

Added projection from the existing read model to the new Radar read DTO.

新增：

- Mapping for period facts, active commitments, uncategorized count, and actual Goal Purchase aggregates.

修改：

- Read-model construction carries the uncategorized count; legacy projection remains.

移除：

- None

Report：
[AI-20261217-003-budget-radar-v4-vertical-slice](../REPORTS/AI-20261217-003-budget-radar-v4-vertical-slice.md)
