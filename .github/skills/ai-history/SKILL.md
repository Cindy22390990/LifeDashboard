---
name: ai-history
description: Create an ID-based AI Change History report, update INDEX and AI_SESSION, and append verified per-program-file traces after every completed task.
---

# AI Change History v3

At the end of every completed repository task, do all of the following:
create one report in `docs/AI_HISTORY/REPORTS/`, update `INDEX.md`, update
`AI_SESSION.md`, and evaluate/update the relevant program-file traces. Do not
silently skip a step. If no program code changed, record that fact and skip
trace entries; still create and index the report and update the session.
Describe only changes attributable to the task.

## Workflow

1. **Establish attribution and inspect Git.**
   - If possible, record the starting `git status --short --untracked-files=all`
     at the beginning of the task. Compare it with the ending status to isolate
     changes made during this task.
   - At task completion, inspect `git status --short --untracked-files=all`,
     `git diff --name-status`, and `git diff --cached --name-status`. The diffs
     show tracked edits; status also reveals untracked files.
   - Use staged and unstaged diff statistics to populate Git Summary without
     double-counting paths. If an untracked or otherwise unavailable diff
     prevents a reliable total, mark the affected metric `Not available`.
   - Inspect relevant diffs before describing them. Classify paths as Added,
     Modified, or Deleted. Treat a rename as the old path deleted and the new
     path added, noting the rename in the summary if useful.
   - Do not claim pre-existing user changes as task changes. If no starting
     baseline exists, use the task actions and available conversation context
     to attribute changes. If attribution is uncertain, disclose that in
     **Risks** rather than guessing.

2. **Create an ID-based report.**
   - Use the current local date, without time, to form `YYYYMMDD`. Scan
     `docs/AI_HISTORY/REPORTS/` for IDs from that date. Start at `001` each
     day; choose the next unused three-digit sequence for that date.
   - Use a short kebab-case topic and this exact path pattern:
     `docs/AI_HISTORY/REPORTS/AI-YYYYMMDD-NNN-topic.md`
     (example: `AI-20261216-001-budget-api-gap.md`).
   - Check for a path collision before writing. If the sequence exists, move
     to the next sequence; never overwrite a report.
   - Add this metadata block at the very top of every report, before `# Task`,
     with these keys in this order: `ID`, `AI`, `Session`, `Date`, `Branch`,
     `Commit`, `Author`.
   - The report ID must match its filename. Do not base report IDs on time.
   - Use the actual assistant identity (`Copilot`, `ChatGPT`, `Cursor`,
     `Claude`, `Gemini`, or another explicit identity). Use `Not available`
     for an unavailable session or branch. `Commit` is the task's commit hash
     only when a commit was actually created; otherwise use `None
     (uncommitted)`. `Author` is the relevant commit author, or the AI agent
     when there is no task commit and the agent made the changes. Do not infer
     values from unrelated commits.
   - Use every heading in the template below, in order.

3. **Summarize accurately.**
   - Record only facts supported by the diffs, files inspected, commands run,
     and task context. Explain the purpose and concrete effect of each relevant
     change.
   - Add the required **Git Summary** section with Files Changed, Files Added,
     Files Deleted, Insertions, and Deletions. Use Git diff/status evidence.
     If Git cannot provide a metric (for example, relevant untracked content
     has no diff baseline), write `Not available` for that metric. Never
     estimate or invent counts.
   - Populate DTO, API, Repository, Service, Controller, UI, and Database
     sections when applicable. Write `None.` when a section does not apply.
   - In **Tests**, list only validation actually performed and its result.
     Write `Not run (reason: ...)` when no tests were run. Do not run builds or
     tests solely to fill in the report.
   - If no application source code changed, include this exact sentence in
     **Summary**: `No source code modified.`
     Documentation, tests, and configuration may still have changed; list
     those files normally.
   - Do not copy secrets, credentials, personal data, or sensitive code into
     reports or traces. File paths and concise descriptions are normally
     sufficient.

4. **Update the index without losing history.**
   - Create `docs/AI_HISTORY/INDEX.md` if needed. Keep the title
     `# AI History Index` and columns:
     `| ID | Date | AI | Topic | Branch | Commit | Files | Report |`.
   - Add one row for every report, retaining all prior rows. `Report` must be
     a relative Markdown link into `REPORTS/`, such as
     `[AI-20261216-001-topic](REPORTS/AI-20261216-001-topic.md)`.
   - Use `—` for an uncommitted report. Set `Files` to the Git Summary's
     Files Changed value; use `Not available` if that value is unavailable.
   - Sort by Date descending; for reports on the same date, sort by sequence
     descending. Never drop or replace an older row.

5. **Update AI_SESSION.md.**
   - On every report, create or update `docs/AI_HISTORY/AI_SESSION.md` with
     `# Current Session` and these fields: 目前 Feature, 目前 Vertical Slice,
     目前 Branch, 目前 Commit, 最近五份 Reports, 目前 Pending, 下一步建議.
   - Derive feature, slice, pending items, and next step from the current task
     context and evidence. Use `Not available` or `None identified` instead of
     guessing. Link the five newest report IDs from `REPORTS/` (or fewer if
     fewer exist). Record the current HEAD separately from the task commit.

6. **Append program-file traces.**
   - For every task-attributed added, modified, or deleted program/source file,
     create or append its trace in `docs/AI_HISTORY/TRACES/`. If no program
     code changed, explicitly record `Trace: Skipped (no program files
     changed)` in the report and create no per-file trace entry.
   - Use `<basename>.<extension>.md` (for example,
     `DashboardPage.tsx.md`). If two paths have the same basename, use a
     stable path-qualified filename with separators replaced by `__`.
   - Each trace entry must have the headings/labels in the trace template
     below: date, AI, Session, Branch, Commit, Summary, 新增, 修改, 移除,
     Report. Link to the report under `../REPORTS/` and show its ID.
   - Append; never overwrite prior entries. Keep entries in date order. Keep
     a trace after its source file is deleted. Do not backfill or infer prior
     changes. Exclude reports/index/session/trace files and the skill itself
     to prevent recursive tracking.

7. **Finish every step.**
   - Before responding, confirm the new report exists, its ID appears once in
     INDEX, AI_SESSION lists it, and every changed program file has a trace
     entry. A skipped trace step is valid only when no program code changed.

## Work log template

Begin with the metadata block below, then use every heading in order. Replace
bracketed guidance with task-specific content; use `None.` or
`Not applicable.` where appropriate.

```markdown
---
ID: AI-20261216-001-topic
AI: <Copilot / ChatGPT / Cursor / Claude / other>
Session: <session identifier or Not available>
Date: <YYYY-MM-DD>
Branch: <branch name or Not available>
Commit: <task commit hash or None (uncommitted)>
Author: <relevant commit author or AI agent>
---

# Task

<Short task title>

## Objective

<What was requested and the intended outcome.>

## Summary

<Concise factual summary. Include the exact sentence "No source code modified."
when no application source code changed.>

## Git Summary

- Files Changed: <count or Not available>
- Files Added: <count or Not available>
- Files Deleted: <count or Not available>
- Insertions: <count or Not available>
- Deletions: <count or Not available>

## Files Added

- <path — purpose>

## Files Modified

- <path — change>

## Files Deleted

- <path — reason>

## DTO Changes

<DTO/request/response contract changes, or None.>

## API Changes

<Routes, inputs, outputs, status behavior, or None.>

## Repository Changes

<Repository interfaces, queries, persistence access, or None.>

## Service Changes

<Business/application service changes, or None.>

## Controller Changes

<Controller/endpoint changes, or None.>

## UI Changes

<Pages, components, styles, or user-facing behavior, or None.>

## Database Changes

<Entities, schema, migrations, seeds, or None.>

## Tests

<Commands and outcomes actually observed, or Not run (reason: ...).>

Trace: <Created/updated for changed program files, or Skipped (no program files changed).>

## Risks

<Known risks, limitations, attribution uncertainty, or None identified.>

## Next Suggested Step

<One concrete follow-up, or None.>
```

## Index format

Sort rows by Date descending and ID sequence descending within each date:

```markdown
# AI History Index

| ID | Date | AI | Topic | Branch | Commit | Files | Report |
|----|------|----|-------|--------|--------|-------|--------|
| AI-20261216-001-budget-api-gap | 2026-12-16 | Copilot | budget-api-gap | main | — | 7 | [AI-20261216-001-budget-api-gap](REPORTS/AI-20261216-001-budget-api-gap.md) |
```

## Trace format

Create one trace per changed program file. Append an entry; do not overwrite:

```markdown
## 2026-12-16

AI：Copilot
Session：<session identifier>
Branch：main
Commit：未提交

Summary

<Short summary specific to this file>

新增：

- <new behavior or symbol, or None>

修改：

- <change to existing behavior or symbol, or None>

移除：

- <removed behavior or symbol, or None>

Report：
[AI-20261216-001-budget-api-gap](../REPORTS/AI-20261216-001-budget-api-gap.md)
```

## AI_SESSION.md format

Update this handoff file for every report:

```markdown
# Current Session

目前 Feature：<feature or Not available>
目前 Vertical Slice：<slice or Not available>
目前 Branch：<current branch or Not available>
目前 Commit：<current HEAD and whether task changes are committed>

## 最近五份 Reports

- [AI-20261216-001-topic](REPORTS/AI-20261216-001-topic.md)

## 目前 Pending

- <evidence-based pending item or None identified>

## 下一步建議

<Evidence-based next step or None.>
```

## Portability

This skill is portable. GitHub Copilot can discover it from
`.github/skills/ai-history/SKILL.md`. ChatGPT, Claude, Cursor, Gemini, and
other assistants may need the skill loaded or registered through their own
supported skills or project-instructions mechanism. Do not claim that adding
this file automatically enables it in every AI product.
