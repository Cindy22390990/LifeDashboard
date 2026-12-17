# AI File Traces

This folder contains append-only, per-program-file histories. Add a trace entry
only when an AI task actually adds, modifies, or deletes that program file.
Do not backfill older changes or infer an AI from current source contents.

## Trace filenames

- Use `<basename>.<extension>.md`, such as `DashboardPage.tsx.md`.
- If two files have the same basename, use a stable path-qualified filename.
- Keep a trace if the corresponding source file is later deleted.

## Entry template

Append each new task entry; never replace previous entries:

```markdown
## YYYY-MM-DD

AI：<Copilot / ChatGPT / Claude / Cursor / other>
Session：<session identifier or Not available>
Branch：<branch or Not available>
Commit：<task commit or None (uncommitted)>

Summary

<Short summary specific to this file>

新增：

- <additions or None>

修改：

- <modifications or None>

移除：

- <removals or None>

Report：
[AI-YYYYMMDD-NNN-topic](../REPORTS/AI-YYYYMMDD-NNN-topic.md)
```

The Report link must point into `REPORTS/` and display the report's unique ID.
If a task changes no program code, it creates no per-file trace entry; the
required task report records that the trace step was skipped.
