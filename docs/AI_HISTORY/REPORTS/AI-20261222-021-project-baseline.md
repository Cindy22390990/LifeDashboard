---
ID: AI-20261222-021-project-baseline
AI: Composer
Session: 7dc1bb66-50ee-4172-b449-ce7f8c0dda9e
Date: 2026-12-22
Branch: main
Commit: c63860322f8bbd3cd91c4890449b9fb892236b91
---

# Project Baseline

Sprint 0 read-only audit. No source, config, migration, `git add`, or `git commit` was performed. Only this report file was created/updated.

## Environment

| Item | Value |
| --- | --- |
| Audit date | 2026-12-22 |
| .NET SDK | `10.0.404` |
| Solution | `LifeDashboard.slnx` |
| Projects | `LifeDashboard.Api`, `Application`, `Domain`, `Infrastructure`, `Tests` — all `net10.0` |
| Frontend root | `LifeDashboard.Web` |
| Package manager | npm (`package-lock.json` present) |
| Node.js | `v24.22.0` |
| npm | `11.19.1` |
| Frontend scripts | `dev`, `build` (`tsc -b && vite build`), `test` (`vitest run`), `lint`, `preview` |
| DB connection (committed `appsettings.json`) | `DefaultConnection` is empty string (local connection not in repo) |

**Structure (high level):** Clean Architecture backend; React 19 + Vite 7 + TanStack Query v5 frontend; V4 routes under `/dashboard-v4/*`.

## Git State

| Field | Value |
| --- | --- |
| Branch | `main` |
| HEAD | `c638603` — `chore: remove local database connection from appsettings` |
| Staged | *(none)* |
| Unstaged (tracked) | `LifeDashboard.Api/.agents/skills/dotnet-backend-patterns/references/dapper-patterns.md` |
| | `docs/AI_HISTORY/AI_SESSION.md` |
| | `docs/AI_HISTORY/INDEX.md` |
| Untracked | `docs/AI_HISTORY/REPORTS/AI-20261222-020-dapper-example-credential-placeholders.md` |
| | `docs/AI_HISTORY/REPORTS/AI-20261222-021-project-baseline.md` (this file) |

**Conclusion:** Working tree contains prior-session documentation/skill edits that are **not committed**. Application feature code was not part of those unstaged diffs at audit time.

## Backend Build

**Command:** `dotnet build LifeDashboard.slnx`

| Result | Detail |
| --- | --- |
| Default output | **Failed** |
| Cause | `LifeDashboard.Api` process **PID 12992** locked DLLs under `LifeDashboard.Api/bin/Debug/net10.0/` |
| Errors | `MSB3027` / `MSB3021` (could not copy Application, Domain, Infrastructure assemblies after 10 retries) |
| Warnings | `NU1903` — `Microsoft.Bcl.Cryptography` 10.0.2 high-severity advisory (GHSA-jhxf-6qff-p2jg) on Api, Infrastructure, Tests |

**Compile verification (same audit, no repo changes):** `dotnet build` with `-p:OutDir=<temp>` succeeded — **0 errors**, **6 warnings** (NU1903 only). Indicates source compiles; default-path failure is environmental (running API), not necessarily compile errors.

## Backend Test

**Command:** `dotnet test LifeDashboard.slnx` (with `-p:OutDir=<temp>` when build to default output is blocked)

| Metric | Count |
| --- | ---: |
| Total | 315 |
| Passed | 311 |
| Failed | 2 |
| Skipped | 2 |
| Duration | ~13–35 s (depending on build path) |

**Failed tests**

| Test | Failure summary |
| --- | --- |
| `DashboardPhase5ReadModelTests.Summary_returns_approved_fields_with_user_owned_accounts_and_filtered_transactions` | `Assert.Equal`: expected **1000**, actual **5000** |
| `DashboardSoftDeleteRegressionTests.Deleted_transaction_does_not_affect_dashboard_summary` | `Assert.Equal`: expected **1000**, actual **0** |

**Skipped tests (SQL Server–gated)**

- `SqlServerAccountConcurrencyTests.Concurrent_debits_do_not_overdraw_or_persist_failed_transaction`
- `SqlServerAccountConcurrencyTests.Concurrent_policy_update_and_debit_are_serialized_by_rowversion`

**V4 API test projects present:** `V4TransactionApiTests`, `V4AccountsApiTests`, `V4CategoriesApiTests`, `V4PreferencesApiTests` (passed in aggregate; no isolated failure list beyond the two Dashboard tests above).

## Frontend Build

**Command:** `npm run build` in `LifeDashboard.Web`

| Result | Detail |
| --- | --- |
| Status | **Success** |
| Steps | `tsc -b`, Vite production build |
| Warnings | Main bundle **1,036.67 kB** (gzip 310 kB) — over Vite 500 kB chunk advisory; PWA `generateSW` completed |

## Frontend Test

**Command:** `npm test` (`vitest run`)

| Metric | Count |
| --- | ---: |
| Test files | 68 (66 passed, **2 failed**) |
| Tests | 272 (270 passed, **2 failed**) |
| Duration | ~56 s |

**Failed tests**

| Test | Failure summary |
| --- | --- |
| `useDeleteGoalMutation > deletes the goal and invalidates only the Goals query` | Expected `invalidateQueries` **1** call, got **2** |
| `useUpdateGoalMutation > calls the V4 client with the Update payload and invalidates only Goals` | Same: expected **1**, got **2** |

## Feature Status

Baseline against **current code** (not aspirational MD). Status keys: API **Complete / Partial / Legacy / Missing**; UI **Integrated / Partial / Placeholder**; Tests **Yes / Partial / None**.

### Dashboard

| Layer | Status | Notes |
| --- | --- | --- |
| Backend | Partial | `GET /api/dashboard/v4/home`, `GET /api/dashboard/summary` (V4 read DTO); legacy `GET /api/dashboard/v3/*` calendar/summary |
| Frontend | Partial | V4 `HomePage` uses home query + legacy `dashboardSummaryStore`; V3 `/dashboard` still exists |
| Tests | Partial | Backend Dashboard tests exist (**2 failures** above); `useDashboardHomeQuery` / summary tests on frontend |
| Risk | V3/V4 parallel routes; default landing not unified |

### Accounts

| Layer | Status | Notes |
| --- | --- | --- |
| Backend | Complete (V4) | `GET/POST/PUT/DELETE /api/accounts`, `GET /api/accounts/{id}`, `PUT .../restore`, `includeDisabled`; `GET/PUT /api/preferences` |
| Frontend | Integrated | `AccountsPage` — read, create, update, delete, restore, default expense account, detail; not mock |
| Tests | Yes | `V4AccountsApiTests`, multiple `use*Account*` / preference Vitest files |
| Risk | Legacy `api/Account` still present for old clients |

### Transactions

| Layer | Status | Notes |
| --- | --- | --- |
| Backend | Partial | V4 `GET/POST /api/transactions`, `POST .../quick`; **no V4 update**; delete via legacy `api/Transaction` |
| Frontend | Partial | V4 list, filters (month/type/keyword), create, **delete**; account filter toolbar not wired to `accountId`; no edit |
| Tests | Yes | `V4TransactionApiTests`, transaction hook/page Vitest; SQL concurrency tests skipped |
| Risk | Delete uses legacy path `/api/Transaction/{id}` in client; edit gap |

### Goals

| Layer | Status | Notes |
| --- | --- | --- |
| Backend | Complete | `api/goals` CRUD + deposit + purchase (existing controller) |
| Frontend | Integrated | `GoalsPage` with read/create/update/delete/deposit/purchase modals |
| Tests | Partial | Backend tests in suite; frontend goal tests mostly pass — **2 mutation invalidation failures** |
| Risk | Docs may lag actual Goal UI migration |

### Budget

| Layer | Status | Notes |
| --- | --- | --- |
| Backend | Partial | `GET /api/budget/radar`; BudgetPlan domain/API separate from radar (not full MD “分類預算” list) |
| Frontend | Partial | `BudgetPage` renders **BudgetRadar** data; not full MD category budget grid |
| Tests | Yes | `useBudgetRadarReadQuery.test.tsx`, Budget page tests, backend budget tests |
| Risk | Product decisions on BudgetPlan ↔ Radar (see Known Issues) |

### Reports

| Layer | Status | Notes |
| --- | --- | --- |
| Backend | Partial | `GET /api/reports/monthly`, `.../range`, `.../account-balance-trend` |
| Frontend | Integrated | V4 `ReportsPage` — range selector, charts, **CSV export** (client-side) |
| Tests | Yes | `useDashboardReportRangeQuery`, report utils/mappers tests, backend report tests |
| Risk | Legacy error shapes on some routes if used outside V4 client |

### Authentication

| Layer | Status | Notes |
| --- | --- | --- |
| Backend | Complete | `POST /api/auth/register`, `POST /api/auth/login`; JWT; `[Authorize]` on V4 routes |
| Frontend | Integrated | `/login`, `/register`, `authStore`, axios 401 → logout |
| Tests | Partial | Registration/workflow tests; limited dedicated JWT API tests observed |
| Risk | Token in `localStorage` (XSS surface) |

### Onboarding

| Layer | Status | Notes |
| --- | --- | --- |
| Backend | Complete | `api/onboarding` — status, initialize, retry |
| Frontend | Integrated | `useAuthenticatedOnboardingBootstrap`, onboarding store; completion tied to first transaction in tests |
| Tests | Yes | Backend onboarding tests; `onboardingStore` / transaction mutation tests |
| Risk | Failure/retry paths need ongoing integrated verification |

**Categories / Fixed commitments / Settings (related V4 pages, requested in matrix docs):**

| Area | Backend | Frontend | Tests |
| --- | --- | --- | --- |
| Categories | `GET` V4 + `POST/PUT/DELETE` on `api/categories` | V4 categories page + mutations (hooks exist) | V4 + Vitest category hooks |
| Fixed expenses | `api/fixed-commitments` + summary | V4 recurring page wired (read/mutations per hooks) | Vitest fixed-commitment hooks |
| Settings | Preferences API exists | `SettingsPage` still mostly **Placeholder** (prefs live on Accounts / global stores) | Preference hook tests |

## Known Issues

### Security

- `Program.cs`: `EnableSensitiveDataLogging()` for EF Core.
- Several controllers return `ex.Message` to clients (e.g. legacy `TransactionController`, `SettingController`, parts of V4 account/preference not-found paths).
- JWT stored in browser `localStorage` (`authStore`).
- NuGet **NU1903** on `Microsoft.Bcl.Cryptography` 10.0.2.

### Architecture debt

- **V3 + V4** UIs and APIs coexist (`/dashboard` vs `/dashboard-v4/*`, `api/Transaction` vs `api/transactions`).
- Transaction **update** not implemented on V4; delete split across routes.
- **BudgetPlan** vs **BudgetRadar** not fully integrated in UI/API semantics.
- Dual account APIs: `api/Account` (legacy) vs `api/accounts` (V4).

### Documentation mismatch

- `docs/DashboardV4FeatureImplementationMatrix.md` / older status notes may understate current Accounts, Goals, Reports, Budget radar integration — reconcile after Sprint 0.
- `TransactionListResponseDto` on frontend still lists `totalCount`/`page` fields; V4 list response uses income/expense + items (pagination by page size).

### Pending product decisions

- BudgetPlan role in BudgetRadar and category budget UI (see AI_HISTORY reports `AI-20261222-015`–`017` if present).
- V4 default route cutover and legacy `/transactions` retirement.
- Transaction edit semantics (atomic balance adjustment) before V4 PUT.

## Next Sprint Candidate

1. **Unblock CI baseline:** Stop locking API process before `dotnet build`, or document standard `OutDir` workaround; fix **2 Dashboard** backend tests and **2 Goal mutation** frontend tests so green runs are reproducible.
2. **Security hygiene:** Address NU1903; review sensitive logging and error payload exposure for production.
3. **Documentation reconcile:** Refresh `DashboardV4FeatureImplementationMatrix.md` / implementation status to match audited code (Accounts, Goals, Reports, Budget radar).
4. **Transactions slice:** Wire `accountId` filter; decide V4 delete vs legacy path; plan V4 update separately.
5. **Settings / MD gap:** Wire `SettingsPage` to existing `GET/PUT /api/preferences` or defer explicitly.