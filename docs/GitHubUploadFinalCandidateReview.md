# GitHub Upload Final Candidate Review

## Review Snapshot

Review date: 2026-12-16. At the start of this check, Git reported 586
untracked files and no tracked modifications or deletions. The prior
`GitHubUploadAudit.md` and `GitHubPreCommitReview.md` counts are earlier
snapshots; do not use them as a current add list.

No source values classified as sensitive are reproduced in this document.
Keyword matches are evidence for review, not proof that a file contains a
credential.

## Step 1 - `.gitignore` Review

| Item | Present? | Finding |
|---|---|---|
| `graphify-out/` | No | The 357 observed Graphify paths are unignored. Suggest excluding the generated directory; until then, omit it from every staging set. |
| `bin/` | Yes | Root `.gitignore` contains `**/bin/`. |
| `obj/` | Yes | Root `.gitignore` contains `**/obj/`. |
| `node_modules/` | Yes | Root and Web ignore files contain this rule. |
| `coverage/` | No | No coverage-specific ignore rule was found. Suggest adding one if generated coverage output is used. |
| `dist/` | Yes | Root and Web ignore files contain build-output rules. |
| `.env` | Yes | Root `.gitignore` contains `.env` and `.env.*`. No `.env` file was found in the working tree. |
| Local settings | No explicit rule | No rule covers `appsettings.Development.json` or other local appsettings. This file is tracked; adding an ignore rule alone would not untrack it. Review/removal requires a separate approved change. |

No ignore file was modified. These are suggestions only.

## Application Source

The following are application-source candidates for the first commit, after
the explicit exclusions and review gates below:

- **Backend:** `LifeDashboard.Api/`
- **Application:** `LifeDashboard.Application/`
- **Domain:** `LifeDashboard.Domain/`
- **Infrastructure:** `LifeDashboard.Infrastructure/`
- **Frontend:** `LifeDashboard.Web/src/`
- Required solution and project inputs: `LifeDashboard.slnx`, runtime
  `.csproj` files, and the Web package manifests/lockfile and Vite/TypeScript
  configuration.

A source-path scan found no common credential-shaped token patterns. The
keyword scan did find expected authentication/security terms in code and test
names; those references alone are not credentials. The application source is
a **conditional public candidate**, not a line-by-line public-release
certification.

Exclude or resolve before treating the whole source tree as ready:

- `LifeDashboard.Api/appsettings.json`: the `JwtSettings.SecretKey` value is
  non-empty and not obviously a placeholder. Do not publish it as-is. The
  file has local Git history, so review the history that would be pushed and
  rotate the value if it is real.
- `LifeDashboard.Api/appsettings.Development.json`: local settings; exclude
  unless deliberately sanitized as a public template.
- `LifeDashboard.Api/.agents/` and `LifeDashboard.Web/.agents/`: bundled
  agent-skill material, not application runtime source. Confirm ownership,
  licensing, and intent before including; otherwise exclude.
- The two Dashboard V4 `README.md` files identified by the earlier audit
  remain documentation candidates requiring an explicit keep/exclude decision.
- Keep `bin/`, `obj/`, `node_modules/`, `dist/`, `coverage/`, and
  `graphify-out/` output out of source commits.

## Tests

Commit test source separately:

- Backend: `LifeDashboard.Tests/` — 49 C# files outside `bin/` and `obj/`,
  including `Account/`, `BudgetRadar/`, `Category/`, `Dashboard/`,
  `FixedCommitment/`, `Goal/`, `Helpers/`, `Onboarding/`, `Registration/`,
  `Reports/`, `Transaction/`, and `V4/`.
- Frontend: 68 `*.test.ts` / `*.test.tsx` files under
  `LifeDashboard.Web/src/`, across presentation, hooks, application, API,
  and mapper folders.

Include maintained fixtures and test project/configuration files. Exclude
generated test output, coverage, temporary databases, and runner caches.
Review test credentials and fixtures to ensure values are dummy-only.

## AI Collaboration System

### `.github/`

- `.github/copilot-instructions.md` and
  `.github/skills/ai-history/SKILL.md` are candidates for Commit 3.
- The inspected files did not show personal home paths or email addresses.
- The skill contains generic examples and sensitive-term names; these are
  instructions, not credential values.

### `docs/AI_HISTORY/`

- Existing Reports 001–008 contain actual `Session` UUID metadata. Treat
  these identifiers as linkable internal metadata and redact them before
  public release unless explicitly approved.
- Report 009 follows the same required metadata format and will need the same
  treatment before Commit 3.
- `AI_SESSION.md` and reports describe branch, commit, task, and pending-work
  context. Review those details for public suitability; do not include
  personal operation notes.
- The README's template placeholder for a Session field is not an actual
  session identifier.

## Documentation

Commit 4 is selective. These categories are keep candidates only after
confirming they are current, approved, and consistent with the implementation:

### Keep

- **Architecture:** current, maintained architecture decisions or diagrams.
- **ADR:** approved and still-applicable Architecture Decision Records.
- **API contract:** current contracts, for example the approved Dashboard V4
  backend/API contracts.
- **Feature design:** current product intent/specifications, including
  `DashboardV4FeatureIntent.md` and its maintained supporting specification.

### Exclude

- AI session handoffs, AI History reports, and per-task traces from Commit 4;
  AI History is handled separately in Commit 3 after redaction.
- Personal operation records, temporary checklists, raw session notes, and
  status snapshots.
- Draft, superseded, duplicate, or implementation-misaligned documents.
- Any document containing credentials, private paths, or unreviewed
  personal information.

Do not add all of `docs/` by extension or directory.

## Step 3 - Sensitive Scan

Case-insensitive keyword scan: `password`, `secret`, `key`, `token`,
`connection string`, `jwt`, and `signing`. Values are intentionally omitted.

| File / path group | Risk | Recommendation |
|---|---|---|
| `LifeDashboard.Api/appsettings.json` | **High** — a non-empty signing-key value is not obviously a placeholder; the connection-string setting appears development/local-oriented. | Exclude until replaced or confirmed safe. If the key is real, rotate it and review reachable Git history before publishing. |
| `LifeDashboard.Api/appsettings.Development.json` | **Medium** — local configuration; the key/value check found no non-empty secret-like setting. | Exclude as local settings unless deliberately sanitized as a template. |
| Auth/security implementation in `LifeDashboard.Api/`, `LifeDashboard.Application/`, `LifeDashboard.Domain/`, `LifeDashboard.Infrastructure/Security/`, and `LifeDashboard.Web/src/` | **Low / expected matches** — keyword hits are primarily authentication concepts and code identifiers. No common credential-shaped token pattern was identified in the scanned source paths. | Keep as source candidates after normal path review; inspect any literal configuration or test fixture before publication. |
| `LifeDashboard.Tests/` and frontend `*.test.*` files | **Low / fixture review** — password/token terminology is expected in auth tests; keyword matches alone do not indicate real credentials. | Keep test source in Commit 2; confirm fixture values are dummy-only. |
| `.github/skills/ai-history/SKILL.md` | **Low** — generic template terms and examples. | Candidate for Commit 3 after routine content review; do not mistake placeholders for credentials. |
| `.agents/` bundles under Api and Web | **Medium / ownership review** — keyword hits are in bundled skill guidance, not runtime source. | Exclude unless repository ownership, license, and inclusion intent are confirmed. |
| `docs/**/*.md` | **Review required** — the scan found keyword references across documentation; this is not evidence that all matching documents contain secrets. | Select only current Architecture, ADR, API contract, and Feature design documents; inspect each selected file. Exclude personal/AI operation records. |
| `docs/AI_HISTORY/REPORTS/` | **Medium / privacy** — actual Session UUID metadata is present. | Redact or obtain explicit approval before Commit 3. |

## Final Candidate Decision

- Application source and tests are **conditional candidates**, not approved
  for bulk staging.
- `.github/` is a candidate after content review.
- `docs/AI_HISTORY/` requires Session UUID/privacy review before publication.
- Commit 4 should contain only individually reviewed Architecture, ADR, API
  contract, and Feature design documents.
- The signing-key history and Graphify exclusions remain release blockers.

No files were staged, committed, pushed, built, or tested. No source code or
ignore files were modified.
