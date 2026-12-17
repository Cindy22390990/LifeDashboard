# AI Change History v3

## Purpose

`docs/AI_HISTORY/` is a shared, evidence-based history for work performed by
Copilot, ChatGPT, Claude, Cursor, and other AI assistants. Every task produces
a unique-ID report; `INDEX.md` catalogs reports, `AI_SESSION.md` supports
handoff, and `TRACES/` links changed program files to the reports that changed
them.

Reports supplement Git history; they do not replace commits or pull requests.
Never attribute pre-existing changes to a task, overwrite a report, or guess
historical changes.

## Folder structure

```text
.github/
└── skills/
    └── ai-history/
        └── SKILL.md

docs/
└── AI_HISTORY/
    ├── README.md
    ├── INDEX.md
    ├── AI_SESSION.md
    ├── REPORTS/
    │   └── AI-YYYYMMDD-NNN-topic.md
    └── TRACES/
        ├── README.md
        └── <program-file-name>.md
```

- `REPORTS/` contains every current-format report.
- `INDEX.md` links to reports using relative links.
- `AI_SESSION.md` summarizes current feature/slice, branch, commit, recent
  reports, pending work, and the next step.
- `TRACES/` holds append-only per-program-file histories.
- `.github/skills/ai-history/SKILL.md` defines the cross-assistant workflow and
  required templates.

## Report ID and filename

Every report is named:

```text
AI-YYYYMMDD-NNN-topic.md
```

- `YYYYMMDD` is the report date.
- `NNN` starts at `001` each day and increments to the next unused sequence.
- `topic` is kebab-case.
- Example: `AI-20261216-001-budget-api-gap.md`.
- The report ID is also written in its metadata. Never overwrite an existing
  report; inspect the date's IDs and take the next sequence.

## How to create a report

1. Load the AI History skill, preferably before task work, and record the
   starting Git status to separate this task from existing changes.
2. At task completion, inspect staged/unstaged diffs and status, including
   untracked files. Report only changes attributable to this task.
3. Create a report in `REPORTS/` with the required metadata and full template.
   Include a Git Summary for changed/added/deleted files and insertions/
   deletions. If Git cannot provide a metric, write `Not available`; do not
   estimate.
4. Update `INDEX.md` with the report ID and relative link, preserving existing
   rows and sorting newest date/sequence first.
5. Update `AI_SESSION.md`, including the five newest report links (or fewer if
   fewer exist).
6. For each changed program file, append a trace entry linked by Report ID.
   If no program code changed, state that trace was skipped in the report.
7. Never backfill old traces unless explicitly asked and supported by existing
   reports. Do not invent author, commit, or file-change history.

## Report metadata

Every report begins with:

```yaml
---
ID: AI-20261216-001-budget-api-gap
AI: Copilot
Session: <session identifier or Not available>
Date: 2026-12-16
Branch: main
Commit: None (uncommitted)
Author: Copilot
---
```

`Commit` is the task commit only if one was actually created; otherwise use
`None (uncommitted)`. The report also includes a `## Git Summary` section with
Files Changed, Files Added, Files Deleted, Insertions, and Deletions.

## How to read INDEX

`INDEX.md` has one row per report:

| ID | Date | AI | Topic | Branch | Commit | Files | Report |
|----|------|----|-------|--------|--------|-------|--------|

Rows are sorted by date descending, then ID sequence descending. Use the ID,
AI, topic, branch, or date to find a report; click the relative Report link
for its complete details. `Files` is the Git Summary's Files Changed value or
`Not available`.

## How to create and read a Trace

- Create/update a trace only for program files changed by the task. Use
  `<FileName>.<extension>.md`, such as `DashboardPage.tsx.md`.
- If two files have the same basename, use a stable path-qualified filename.
- Append a dated section with AI, Session, Branch, Commit, Summary, 新增,
  修改, 移除, and a Report link that displays the Report ID.
- Keep existing entries and traces, including traces for files later deleted.
- Do not backfill prior changes. If a task changes no program code, Trace may
  be skipped; the report must state that it was skipped.

## How to hand off a Session

1. Read `AI_SESSION.md` for current feature, vertical slice, branch, commit,
   recent reports, pending items, and the next suggested step.
2. Follow the links to the recent reports for full task context.
3. Check `INDEX.md` and relevant file traces before continuing. Treat `Not
   available` as unknown, not as permission to infer.
4. At the end of the next task, create a report and refresh `AI_SESSION.md`.

## How to search a file's history

1. Look for its trace by basename under `TRACES/`.
2. Search `TRACES/` or report file lists for the basename or repository-relative
   path using VS Code search or `rg`.
3. Use each trace's Report ID link to open the corresponding report in
   `REPORTS/` and verify its metadata and Git Summary.
4. If there is no evidence-backed trace, do not guess which AI changed the
   file; the change may predate v3 or may not have been logged.

## Cross-assistant use

GitHub Copilot can discover `.github/skills/ai-history/SKILL.md` in this
repository. ChatGPT, Claude, Cursor, Gemini, and other assistants may need to
load/register the same instructions through their own supported skill or
project-instructions mechanism. Adding this file alone does not automatically
enable it in every AI product.
