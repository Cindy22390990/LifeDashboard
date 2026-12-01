# Documentation Source of Truth Review

Audit date: 2026-11-27

Scope:

- Dashboard
- Transaction
- Account
- Category
- Goal
- Budget
- Reports
- Settings
- ADR

Read-only review: no existing Markdown, code, route, API, or test was changed.

## Recommended Actions

Only the following actions are considered:

- **Keep**
- **Archive**
- **Update Later**
- **Create New Spec**

## Domain: Dashboard

### Current Source of Truth

| Document | Purpose | Code consistency |
|---|---|---|
| `docs/DashboardSummaryReadContract.md` | Frozen three-field Dashboard Summary v1 contract | Consistent: `GET /api/dashboard/summary` and `DashboardSummaryReadDto` contain only `totalAssets`, `monthlyIncome`, `monthlyExpense`. |
| `docs/DashboardSummaryDomainDecision.md` | Frozen asset, period, transfer, scope and balance decisions | Consistent with the Summary service and implementation tests. |
| `docs/DashboardSummaryReadContractFreezeReview.md` | Backend/frontend implementation and freeze status | Consistent with current code and frontend Summary Card integration. |
| `docs/DashboardV4BackendContract.md` | Broad V4 API boundary, including existing V4 Home and other planned APIs | Partially consistent: frozen slices are represented, but the document header remains Draft/Pending Review. |

### Conflicts

- `docs/DashboardSummaryApiContract.md` describes V3 `/api/dashboard/v3/summary`, not V4 `/api/dashboard/summary`.
- `docs/Phase5DashboardApiContract.md` and legacy `DashboardController` documentation describe a larger dashboard response with budget, accounts, goals and recent transactions.
- `docs/DashboardV4FeatureImplementationStatus.md` is stale relative to the implemented Summary, Accounts and Categories slices.
- `docs/DashboardV3FeatureCompletionAudit.md` remains valid for V3 Mock status, but should not be interpreted as V4 status.

### Missing Documentation

- No missing Summary contract or implementation report remains.
- Missing/unclear: exact business-date/timezone implementation note for current-month Summary.
- Missing: frontend route-cutover decision between legacy `/dashboard`, V3 `/dashboard-v3` and V4 `/dashboard-v4/home`.
- Missing: Dashboard Summary frontend test spec separate from backend API tests.

### Recommended Action

- **Keep** the four Dashboard Summary documents.
- **Archive** V3 and Phase 5 Dashboard contracts as versioned legacy references.
- **Update Later** `DashboardV4BackendContract.md`, `DashboardV4FrontendIntegrationReadinessReview.md` and `DashboardV4FeatureImplementationStatus.md`.
- **Create New Spec** only if a separate V3/V4 route cutover or Dashboard Activity API is approved.

## Domain: Transaction

### Current Source of Truth

| Document | Purpose | Code consistency |
|---|---|---|
| `docs/TransactionsContractSynchronization.md` | Frozen GET `/api/transactions` read contract | Consistent with `V4TransactionsController`, `V4TransactionReader`, DTO and tests. |
| `docs/TransactionsApiImplementationReport.md` | Records implemented read API architecture and differences | Consistent with current implementation report evidence. |
| `docs/TransactionSoftDeleteSpec.md` | Soft-delete domain/API behavior | Consistent with the `Transaction.MarkAsDeleted()` and V4 reader soft-delete filtering. |
| `docs/ADR-V4-TransactionDefaultResolver.md` | Quick Create resolver decisions and open product decisions | Partially consistent: implementation exists, but some resolver fallback/validation decisions remain documented as open. |

### Conflicts

- `docs/DashboardV4ApiContractPlan.md` includes candidate text for CRUD, Quick Create and pagination that is not all frozen.
- The `TransactionBottomSheetImplementationSpec.md` may describe V3 behavior rather than a frozen V4 bottom-sheet contract.
- `DashboardV4DomainModel.md` contains Transaction candidate/open-question sections that predate read-contract freeze and should not supersede the synchronization document.
- The Product Specification describes category search, editing and net totals beyond the currently frozen read API.

### Missing Documentation

- Missing: V4 Transaction full detail/edit/delete contract.
- Missing: V4 Quick Create/BottomSheet frontend contract after implementation decisions are frozen.
- Missing: explicit search/keyword category matching contract.
- Missing: transaction amount precision and transfer rule test spec aligned with V4.

### Recommended Action

- **Keep** the Transaction synchronization and implementation report.
- **Keep** the soft-delete spec.
- **Update Later** `ADR-V4-TransactionDefaultResolver.md` after remaining resolver decisions are resolved.
- **Archive** V3/legacy BottomSheet and CRUD plan documents where scope is not V4.
- **Create New Spec** for V4 write/detail/edit/delete contract only after product freeze.

## Domain: Account

### Current Source of Truth

| Document | Purpose | Code consistency |
|---|---|---|
| `docs/AccountsReadContract.md` | Frozen Account Read Model v1 | Consistent with `/api/accounts`, reader, projection, DTO and tests. |
| `docs/AccountsReadApiFreezeReview.md` | Read implementation and deferred scope | Consistent with current backend/frontend integration. |
| `docs/Account Negative Balance Policy.md` | Negative-balance policy | Consistent with `Account.AllowNegativeBalance` and integration tests. |

### Conflicts

- Legacy `GET /api/Account` CRUD contract remains a separate API and may be confused with frozen `/api/accounts`.
- `DashboardV4ApiContractPlan.md` and `DashboardV4DomainModel.md` still contain account CRUD, net-worth and liability candidates.
- `DashboardV4BackendContract.md` and `MeAssetsController` overlap: `/api/accounts` and `/api/me/assets` both expose account balance data.

### Missing Documentation

- Missing: explicit relationship between `/api/accounts` and `/api/me/assets`.
- Missing: account CRUD v1 contract because legacy CRUD is not a frozen V4 contract.
- Missing: inactive/archive/status lifecycle contract.
- Missing: liability/net-worth contract.
- Missing: account detail/read-contract test spec beyond list/empty/unauthorized cases.

### Recommended Action

- **Keep** Accounts Read Contract and freeze review.
- **Archive** legacy Account/Phase 5 account design as V3/legacy reference.
- **Update Later** `DashboardV4BackendContract.md` to reconcile `/api/accounts` and `/api/me/assets`.
- **Create New Spec** for account CRUD/detail only after domain freeze.

## Domain: Category

### Current Source of Truth

| Document | Purpose | Code consistency |
|---|---|---|
| `docs/CategoriesReadContract.md` | Frozen Category Read Model v1 | Consistent with `GET /api/categories`, reader/service/DTO and tests. |
| `docs/CategoriesReadApiFreezeReview.md` | Read implementation and deferred scope | Consistent with current backend and V4 page integration. |

### Conflicts

- `DashboardV4BackendContract.md` has no comprehensive Categories section at the same level of freeze.
- `DashboardV4ProductSpecification.md` describes expense/income category tabs, default category and monthly usage count not implemented by Read v1.
- Legacy Category CRUD DTO uses `BucketType`, while V4 UI and Product Intent imply expense/income category semantics.
- The API Contract Plan mixes read, CRUD and set-default candidates.

### Missing Documentation

- Missing: expense/income category type contract.
- Missing: default category contract and UserPreference relationship.
- Missing: category lifecycle/archive/delete/merge contract.
- Missing: category monthly usage count formula.
- Missing: category icon catalog contract.

### Recommended Action

- **Keep** Category read contract and freeze review.
- **Archive** legacy Category CRUD/spec documents for separate write scope.
- **Update Later** `DashboardV4BackendContract.md` and `DashboardV4ProductSpecification.md`.
- **Create New Spec** for Category management and default semantics.

## Domain: Goal

### Current Source of Truth

No full V4 Goal source of truth is currently frozen.

### Current Evidence

| Evidence | Status |
|---|---|
| `GoalController.cs` supports list/detail/create/update/delete/deposit/purchase | Implemented legacy/application API |
| Goal deposit/purchase services and tests exist | Implemented but not clearly frozen as V4 contract |
| `GoalsPage.tsx` remains skeleton/placeholder | UI not integrated |
| `DashboardV4BackendContract.md` only describes a planned `GET /api/goals/summary` | Pending contract |

### Conflicts

- V2/Goal Funding documents provide overlapping ADR, database and implementation plans.
- Goal Funding ADRs mix funding mechanics, progress and future UI behavior.
- `DashboardV4ProductSpecification.md` still contains unresolved contribution/funding semantics.
- Legacy Dashboard Goal display and V4 `/goals/summary` are separate concepts.

### Missing Documentation

- Missing: V4 Goal Read Contract.
- Missing: Goal lifecycle/status contract.
- Missing: funding source and contribution relationship contract.
- Missing: target/progress/remaining calculation contract.
- Missing: V4 frontend integration/test spec.

### Recommended Action

- **Keep** existing legacy Goal API implementation reports/tests as evidence.
- **Archive** older V2 Goal Funding proposals after V4 scope is separated.
- **Update Later** V4 Product Specification and Backend Contract.
- **Create New Spec** for a frozen V4 Goal domain and API contract.

## Domain: Budget

### Current Source of Truth

No frozen V4 Budget source of truth exists.

### Current Evidence

| Evidence | Status |
|---|---|
| `BudgetRadarController.cs` provides legacy `/api/budget/radar` | Implemented legacy API |
| Budget Radar service/query/repository/tests exist | Implemented legacy calculation |
| `DashboardV4BackendContract.md` describes planned `/api/budgets/current` | Not V4-frozen |
| V4 `BudgetPage.tsx` remains placeholder/skeleton | Not integrated |

### Conflicts

- Legacy Budget Radar uses `/api/budget/radar?currentDate`; V4 contract proposes `/api/budgets/current?year&month`.
- Budget Category and Fixed Commitment concepts are mixed in several documents.
- Budget formulas and fixed commitment reservation rules are not reconciled across V3/V4 specifications.

### Missing Documentation

- Missing: V4 Budget Read Contract.
- Missing: period, allocation, remaining-budget and fixed-commitment calculation rules.
- Missing: category-budget relationship contract.
- Missing: V4 frontend Query Key and test spec.

### Recommended Action

- **Keep** legacy Budget Radar implementation and test reports as evidence.
- **Archive** older V2/V3 Budget proposals that do not define V4 boundaries.
- **Update Later** `DashboardV4BackendContract.md`.
- **Create New Spec** for Budget domain and `/api/budgets/current`.

## Domain: Reports

### Current Source of Truth

No frozen V4 Reports source of truth exists.

### Current Evidence

| Evidence | Status |
|---|---|
| `ReportsController.cs` supports `/api/reports/monthly` | Implemented legacy monthly report |
| `ReportRepository.cs` calculates totals/category breakdown | Implemented partial report read model |
| `ReportsPage.tsx` remains skeleton | No V4 frontend integration |
| V4 Product Specification and API Contract Plan describe broader reports | Candidate/pending |

### Conflicts

- Legacy monthly report contract, V3 calendar/report concepts and V4 feature intent use different period/response semantics.
- Category reporting documents mix category, budget and transfer rules.
- Net asset trend, CSV export and savings rate lack frozen calculation contracts.

### Missing Documentation

- Missing: V4 Report Read Contract.
- Missing: period granularity and timezone contract.
- Missing: chart-series field contract.
- Missing: category/report transfer/refund semantics.
- Missing: CSV export contract/test spec.

### Recommended Action

- **Keep** legacy monthly report endpoint and repository as implementation evidence.
- **Archive** V3 reporting placeholders and superseded proposals.
- **Update Later** V4 Product/Gap documents after report domain decisions.
- **Create New Spec** for V4 Reports and export.

## Domain: Settings

### Current Source of Truth

No complete frozen V4 Settings source of truth exists.

### Current Evidence

| Evidence | Status |
|---|---|
| `SettingController.cs` supports setting GET/initialize/update | Implemented legacy settings API |
| `UserPreferenceService/Validator/Repository` exist | Implemented preference pieces |
| Privacy display store exists | Implemented client UI preference |
| `SettingsPage.tsx` remains skeleton | No complete V4 integration |

### Conflicts

- Legacy `SettingController` and V4 preference/UserPreference concepts are not fully reconciled.
- Privacy/multi-currency/language ADRs overlap and may lack server persistence decisions.
- Default expense account/category belongs to preference, but no complete V4 Settings contract exists.

### Missing Documentation

- Missing: V4 Settings Read/Update Contract.
- Missing: profile fields and API.
- Missing: default account/category semantics.
- Missing: privacy/language/theme persistence contract.
- Missing: export/security contract.

### Recommended Action

- **Keep** existing Setting/UserPreference implementation and test evidence.
- **Archive** older localization/privacy proposals where superseded.
- **Update Later** V4 Product/Backend documents.
- **Create New Spec** for V4 Settings, preferences and privacy.

## Domain: ADR

### Current Source of Truth

Active ADR/source status must be feature-scoped:

| ADR / Decision | Purpose | Code consistency |
|---|---|---|
| `DashboardV4ADR005-DailyBudgetStrategy.md` | Daily budget formula | Consistent and implemented |
| `DashboardV4ADR006-StateManagement.md` | TanStack Query/Zustand boundary | Largely consistent for V4; legacy Zustand stores remain outside V4 |
| `TransactionSoftDeleteSpec.md` | Soft-delete behavior | Consistent |
| `Account Negative Balance Policy.md` | Negative balance behavior | Consistent |
| `DashboardSummaryDomainDecision.md` | Summary domain freeze | Consistent and implemented |

### Conflicts

- Multiple ADR/spec documents overlap for privacy, localization, currency and Goal Funding.
- V2/V3 ADR scope is not always labeled as legacy.
- Some documents claim source-of-truth status while remaining Draft/Pending.
- Candidate docs may conflict with frozen read slices.

### Missing Documentation

- Missing: a concise ADR index with status and supersession links.
- Missing: frozen ADR for Net Worth/Liability.
- Missing: frozen ADR for V4 Budget/Goal/Reports/Settings.
- Missing: clear ADR for legacy vs V4 API coexistence.
- Missing: server-backed privacy/currency/language decision records.

### Recommended Action

- **Keep** active implemented ADRs.
- **Archive** completed V2/V3/Phase 5 ADR sets as historical evidence.
- **Update Later** V4 broad architecture contracts and feature status docs.
- **Create New Spec** or ADR for pending domains and ADR supersession.

## Cross-Domain Documentation Conflicts

1. `DashboardV4BackendContract.md` declares source-of-truth status but remains `Draft - Pending Architecture Review`.
2. Frozen slice contracts exist independently: Summary, Transactions, Accounts and Categories.
3. V2, V3 and Phase 5 docs continue to describe overlapping Dashboard/Account/Goal/Report endpoints.
4. Product Specification and Feature Intent mix UX intent with inferred product rules.
5. Legacy `/api/dashboard/summary` and V4 `/api/dashboard/summary` share a path/contract history even though they now have different response scopes.
6. V4 Feature Implementation Status is stale relative to implemented read slices.
7. Goal, Budget, Reports and Settings lack one complete active source for both domain and API contract.

## Final Source of Truth Set

Until reconciliation occurs, use this set by domain:

| Domain | Current Source |
|---|---|
| Dashboard Summary | `DashboardSummaryDomainDecision.md`, `DashboardSummaryReadContract.md`, `DashboardSummaryReadContractFreezeReview.md` |
| Transactions | `TransactionsContractSynchronization.md` plus the implementation report |
| Accounts | `AccountsReadContract.md` plus the freeze review |
| Categories | `CategoriesReadContract.md` plus the freeze review |
| V4 State / Mapping / Error | Corresponding ADR and convention documents |
| V4 Soft Delete | `TransactionSoftDeleteSpec.md` |
| Account Negative Balance | `Account Negative Balance Policy.md` |
| Goal | No complete V4 source; legacy implementation evidence only |
| Budget | No complete V4 source; legacy Budget Radar evidence only |
| Reports | No complete V4 source; legacy monthly report evidence only |
| Settings | No complete V4 source; legacy Setting/UserPreference evidence only |
| ADR | Use only feature-specific active ADRs; treat older ADR sets as historical unless explicitly frozen |

## Overall Recommended Actions

Only proposed actions:

- **Keep** frozen contracts and active implemented ADR/convention documents.
- **Archive** completed V2/V3/Phase 5 and proposal-only documents as history.
- **Update Later** stale V4 broad contracts and status documents.
- **Create New Spec** for Goal, Budget, Reports, Settings, full Account/Category management and V4 route-cutover decisions.
