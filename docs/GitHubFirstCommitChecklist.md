# GitHub First Commit Checklist

This is a path-selection proposal for the four requested commits. It is not
an instruction to stage all files under any listed directory. Inspect the
exact path list and staged diff before each commit.

## Commit 1 - Application Source

### Include

- `LifeDashboard.Api/` application source, excluding local settings and
  non-runtime agent bundles
- `LifeDashboard.Application/`
- `LifeDashboard.Domain/`
- `LifeDashboard.Infrastructure/`, including required migrations and their
  related model changes
- `LifeDashboard.Web/src/` application code and assets, excluding test files
  and test-only helpers
- `LifeDashboard.slnx`
- Runtime `.csproj` files, Web `package.json`/lockfile, and required Vite or
  TypeScript project configuration

### Exclude

- `LifeDashboard.Tests/` and frontend `*.test.*` / `*.spec.*` files; these
  belong in Commit 2
- `LifeDashboard.Api/appsettings.json` and
  `LifeDashboard.Api/appsettings.Development.json` until sanitized and
  explicitly approved
- Secrets, credentials, private keys, local connection strings, `.env*`, and
  machine-specific settings
- `LifeDashboard.Api/.agents/` and `LifeDashboard.Web/.agents/` unless their
  ownership, license, and purpose are confirmed
- `bin/`, `obj/`, `node_modules/`, `dist/`, `.vite/`, `coverage/`, and
  `graphify-out/`
- Documentation and AI collaboration files; they are handled in Commit 3 or
  Commit 4

Before any public push of repository history, review reachable history for
the non-empty signing-key field in the tracked appsettings file. Excluding a
current file from this commit does not erase prior versions.

## Commit 2 - Tests

### Include

- `LifeDashboard.Tests/` maintained C# tests, test helpers, and fixtures
- Frontend `*.test.ts`, `*.test.tsx`, and other maintained test files under
  `LifeDashboard.Web/src/`
- Test project files and test-runner configuration required by those tests

### Exclude

- `bin/`, `obj/`, coverage, test-result output, caches, temporary databases,
  and runner-generated files
- Application implementation files already grouped in Commit 1
- Any real credentials or personal data in fixtures; confirm test values are
  dummy-only

## Commit 3 - `.github` AI System

### Include

- `.github/copilot-instructions.md`
- `.github/skills/**`
- `docs/AI_HISTORY/` index, session handoff, reports, and traces

### Exclude

- Any actual secrets, personal data, absolute local paths, or unapproved
  operational notes
- AI History reports with unredacted Session UUIDs unless that metadata is
  explicitly approved for public release
- Application source, tests, and non-AI product documentation

## Commit 4 - Selected Documentation

### Include

- Individually selected, current Architecture documents
- Approved and applicable ADRs
- Current API contracts
- Current Feature intent/design/specification documents

### Exclude

- AI session handoffs, AI History reports, and traces; these belong to
  Commit 3 and require privacy review
- Personal operation records, temporary notes, drafts, superseded documents,
  and historical checklists not needed by repository users
- All other unreviewed `docs/` files; do not stage the entire directory
- Documents containing credentials, personal information, or local paths

## Stop Conditions

Do not proceed to staging until the signing-key/history risk, AI History
Session UUID decision, Graphify exclusion, and selected-document review are
resolved. This checklist does not run `git add`, commit, push, build, or tests.
