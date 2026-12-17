# GitHub Upload Staging Plan

## Purpose and Audit Baseline

This plan follows the four-commit order requested for the GitHub upload. The
earlier audit snapshot contained 579 status entries (162 Upload Candidates,
413 Exclude Candidates, and 4 Review Needed). The later Pre-Commit Review
observed 583 untracked entries before this plan update. These counts describe
different working-tree snapshots; neither is an instruction to stage all
listed files.

This plan is advisory only. No files have been staged, committed, or pushed.

## Commit 1 - Initial Application Source

Include:

- `LifeDashboard.Api/`
- `LifeDashboard.Application/`
- `LifeDashboard.Domain/`
- `LifeDashboard.Infrastructure/`
- `LifeDashboard.Web/src/` application code and assets
- Solution and project files, including `LifeDashboard.slnx`, backend
  `.csproj` files, and required frontend manifests/lockfiles and Vite or
  TypeScript configuration
- Required migrations alongside their related model changes

Exclude from this commit:

- Test projects, test files, test fixtures, and generated test results; stage
  maintained tests separately in Commit 2.
- `LifeDashboard.Api/appsettings.json` and
  `LifeDashboard.Api/appsettings.Development.json` until sanitized and
  explicitly approved. The current `appsettings.json` has a non-empty,
  not-obviously-placeholder signing-key field. Because the settings files
  have local Git history, excluding them from this commit alone does not
  remove earlier versions from the history being pushed.
- Secrets, credentials, private keys, local connection strings, `.env*`,
  machine-specific settings, and generated `bin/`, `obj/`, `node_modules/`,
  `dist/`, or `.vite/` content.
- `graphify-out/`; its 357 observed entries are generated and currently are
  not ignored.

Purpose: establish the initial application source and the project files
needed to restore and build it, without including tests or local secrets.

## Commit 2 - Tests

Include maintained test source and fixtures, separately from application
implementation:

- `LifeDashboard.Tests/`
- Frontend tests and test helpers under `LifeDashboard.Web/src/`
- Test project files and test-runner configuration required by those tests

Exclude generated test results, coverage reports, temporary databases, and
test-runner caches.

Purpose: preserve regression coverage in a commit distinct from the initial
application source.

## Commit 3 - AI Collaboration System

Include, after the privacy and content review gates below:

- `.github/`, including `copilot-instructions.md` and `skills/**`
- `docs/AI_HISTORY/`, including `INDEX.md`, `AI_SESSION.md`, `REPORTS/`, and
  `TRACES/`

Purpose: share repository-specific AI workflows and the cross-assistant
change-history system.

The existing AI History reports contain linkable Session UUID metadata.
Resolve whether that metadata is acceptable for public release and redact it
if required before staging this commit. Do not copy any actual credentials,
personal data, or sensitive implementation details into the reports.

## Commit 4 - Selected Documentation

Select and review individual, maintained documents rather than adding all of
`docs/`. Candidate groups include:

- Current product intent and specifications, such as
  `DashboardV4FeatureIntent.md` and `DashboardV4ProductSpecification.md`
- Approved, current architecture decisions and API contracts
- The upload decision records, if useful to repository contributors:
  `GitHubUploadAudit.md`, `GitHubUploadStagingPlan.md`, and
  `GitHubPreCommitReview.md`

Before including a document, verify that it is current, not superseded or a
draft, and contains no private data, local paths, credentials, or misleading
status claims. Exclude AI work reports from this commit; they belong to
Commit 3. Do not include all historical planning, review, or execution
documents by extension alone.

Purpose: publish only documentation that is useful and accurate for ongoing
project maintenance.

## Excluded

Do not stage:

- .NET build outputs: `**/bin/`, `**/obj/`
- Node dependencies and build output: `node_modules/`, `dist/`, `.vite/`
- Graphify output and cache: `graphify-out/**`
- Generated test output: coverage, test results, temporary reports, test
  databases, and runner caches
- Temporary and backup files: `*.tmp`, `*.temp`, `*.bak`, logs, local database
  files, and cache files
- Secrets and local environment files: `.env*`, credentials, private keys,
  local connection strings, and unsanitized local settings

Existing ignore rules cover .NET `bin/` and `obj/`, and Web `node_modules/`
and `dist/`. `graphify-out/` is not currently ignored and must be excluded
from each staging set. This plan does not modify `.gitignore`.

## Review Gates Before Staging

1. Resolve the signing-key risk in `LifeDashboard.Api/appsettings.json`.
   Because that file has local Git history, review the history that would be
   pushed and rotate the key if it is real; removing the file from a new
   commit is not sufficient if a real secret remains in reachable history.
2. Decide whether AI History Session UUIDs may be published; sanitize the
   relevant metadata if necessary.
3. Keep `graphify-out/` and all generated/local files out of every commit.
4. Select Commit 4 documents individually and verify that each is current and
   suitable for public release.
5. Inspect the exact staged path list and staged diff before each commit.

## Execution Boundary

This file is a plan only. It does not stage files, alter ignore rules, create
commits, push, build, or run tests.
