## 2026-12-23

AI：Copilot
Session：6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Branch：main
Commit：未提交

Summary

Replaced legacy `/responsibilities`, `/stats`, and `/accounts` page renders with V4 route redirects.

新增：

- V4 redirects for recurring, reports, and accounts routes.

修改：

- Removed legacy imports and direct route renders from `AuthApp.tsx`.

移除：

- None.

Report：
[AI-20261223-001-remove-v3-legacy-pages](../REPORTS/AI-20261223-001-remove-v3-legacy-pages.md)
