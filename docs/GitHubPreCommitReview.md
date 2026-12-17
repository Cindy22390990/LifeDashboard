# GitHub Pre-Commit Review

## Scope and Current Git State

This is a read-only pre-commit review. No files were staged, committed, pushed,
or built, and no tests were run.

At review time, `git status --short --untracked-files=all` reported 583
untracked files and no tracked modifications or deletions. The repository was
on `main` at HEAD `08c0d26`. This status is a working-tree snapshot, not an
approval to stage all listed files.

## 1. Stage 1 - Core Application

### Can be considered for upload after path-by-path staging

- Backend source under `LifeDashboard.Api/`, `LifeDashboard.Application/`,
  `LifeDashboard.Domain/`, and `LifeDashboard.Infrastructure/`.
- Frontend source under `LifeDashboard.Web/src/`.
- `LifeDashboard.slnx`, the backend `.csproj` files, and the frontend
  `package.json`, `package-lock.json`, and `vite.config.ts`.
- A targeted scan found no common credential-shaped token strings in the
  source/configuration paths inspected. This is not a guarantee that every
  file is free of sensitive data.

### Requires exclusion or further review

- Do not include `LifeDashboard.Api/appsettings.json` as-is; see
  [Configuration Review](#2-configuration-review).
- Do not include generated `graphify-out/` content; see
  [Generated Files Review](#4-generated-files-review).
- Stage exact application paths rather than using a repository-wide add.
- Migrations and tests are source assets, but remain separate review/staging
  groups per the upload plan.

## 2. Configuration Review

| File or pattern | Classification | Finding |
|---|---|---|
| `LifeDashboard.Api/appsettings.json` | **Risk — blocked** | `JwtSettings.SecretKey` is non-empty and not obviously a placeholder. Its value is intentionally not reproduced here. Treat it as a secret until its owner confirms otherwise; replace it with a safe template/environment-based configuration before publication. The default connection-string setting also appears development/local-oriented and needs owner review. |
| `LifeDashboard.Api/appsettings.Development.json` | **Risk — local settings** | No secret-like values were found by the key/value check, but this is a developer-specific configuration file and should not be included as-is. |
| `.env` / `.env.*` | **No files found** | A filename scan found no environment files in the working tree. |
| `package.json`, `package-lock.json`, `vite.config.ts`, project and solution files | **Candidate** | These are required project inputs. No common credential-shaped token strings were found in the targeted scan. |
| `.gitignore` files | **Candidate** | Existing rules ignore .NET `bin/` and `obj/`, and Web `node_modules/` and `dist/`. No ignore rule currently excludes `graphify-out/`. No ignore file was changed during this review. |

The two `appsettings` files are tracked and have local Git history. The
repository has an `origin` remote configured; this review did not contact the
remote and cannot establish whether any historical commit was previously
published. If the non-placeholder-looking signing key is real, rotate it and
assess the full Git history before publishing.

## 3. AI Infrastructure Review

Reviewed `.github/` and `docs/AI_HISTORY/` for personal-information patterns,
absolute user-home paths, and common credential-shaped values.

- No email address, matching personal-name pattern, or absolute home-directory
  path was found in the scanned AI collaboration files.
- The six existing AI History reports include a `Session` UUID in metadata.
  This is not a direct name or email, but it is a linkable internal session
  identifier. Treat it as a privacy review item and decide whether to redact
  session identifiers before making the history public.
- No common credential-shaped token strings were found in these files.
- `.github/copilot-instructions.md` and `.github/skills/ai-history/SKILL.md`
  appear suitable as shareable workflow material, subject to the same final
  review gate.

## 4. Generated Files Review

| Path | Present | Ignore status | Decision |
|---|---:|---|---|
| `graphify-out/` | Yes; 357 status entries | **Not ignored** | Exclude. The graph, cache, and report outputs are generated artifacts and currently appear as untracked files. |
| `bin/` | Yes | Ignored by `.gitignore` | Keep excluded. |
| `obj/` | Yes | Ignored by `.gitignore` | Keep excluded. |
| `LifeDashboard.Web/node_modules/` | Yes | Ignored by `LifeDashboard.Web/.gitignore` | Keep excluded. |
| `LifeDashboard.Web/dist/` | Yes | Ignored by `LifeDashboard.Web/.gitignore` | Keep excluded. |
| `coverage/` | Not found | — | No coverage output was present at review time. |

No generated outputs were staged or removed.

## Commit Ready

**No complete commit set is ready yet.** The signing-key configuration and
AI History session identifiers need resolution, and Graphify output must stay
out of any staging set.

Conditional commit order after those review gates are resolved:

1. **First commit — Project and core application**
   - Solution, project files, package manifests/lockfile, and safe tooling
     configuration.
   - Backend and frontend application source, excluding local settings and
     generated output.
   - Include only explicitly reviewed paths; do not stage the entire
     repository.
2. **Second commit — Tests and approved collaboration material**
   - Maintained test source and fixtures, excluding generated test results.
   - `.github/` collaboration files and `docs/AI_HISTORY/` only after the
     session-identifier privacy decision and any required redaction.

## Blocked Items

- `LifeDashboard.Api/appsettings.json`: non-empty signing-key field is not
  obviously a placeholder. Replace/confirm it before publication; rotate it
  if it is a real secret. Review local Git history because the file is
  tracked.
- `LifeDashboard.Api/appsettings.Development.json`: local configuration;
  exclude unless deliberately sanitized for a public template.
- `docs/AI_HISTORY/REPORTS/`: decide whether the session UUID metadata is
  acceptable for public release; redact if not.
- `graphify-out/`: 357 generated entries are unignored and must be excluded
  from staging. No ignore-file change was made.
- The review did not inspect every source line or contact the configured
  remote. These checks do not certify the full repository history or every
  possible secret format.
