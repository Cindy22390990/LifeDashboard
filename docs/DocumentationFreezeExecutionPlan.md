# Documentation Freeze Execution Plan

Audit date: 2026-11-27

Scope:

- READY_FOR_FREEZE: Dashboard Summary Read v1, Transaction Read API v1, Account Read Model v1, Category Read Model v1
- PENDING_IMPLEMENTATION: Goal, Budget, Reports, Settings

Read-only plan. No existing Markdown, code, contract or test is modified by this report.

---

## Dashboard Summary Read v1

Current Status:

- READY_FOR_FREEZE
- Backend implementation completed.
- Frontend Summary integration completed.
- Frozen contract has a dedicated Domain Decision and Freeze Review.

Source of Truth:

- `docs/DashboardSummaryDomainDecision.md`
- `docs/DashboardSummaryReadContract.md`
- `docs/DashboardSummaryReadContractFreezeReview.md`

Freeze Action:

- Keep the three documents in the active Source of Truth set.
- Retain `DashboardSummaryReadContract.md` as the only Summary response contract.
- Retain `DashboardSummaryReadContractFreezeReview.md` as implementation evidence.
- Lower authority of `DashboardSummaryReadContractProposal.md`, `DashboardSummaryReadAnalysis.md`, `DashboardSummaryDomainFreezeReview.md` and legacy Dashboard Summary contracts.

Required Before Freeze:

- No additional Summary contract document is required.
- Confirm route coexistence separately; route cutover is not part of Summary freeze.
- Keep `balance`, `netWorth`, liability, investment, recent activity and transfer summary out of scope.

Risks:

- V3 and legacy Dashboard contracts have different response shapes.
- `/api/dashboard/summary` also existed historically for a legacy composite response.
- Broad V4 status documents may become stale and should not redefine frozen fields.

Recommendation:

- Keep
- Archive legacy/composite Dashboard Summary contracts only in a later documentation cleanup phase.

---

## Transaction Read API v1

Current Status:

- READY_FOR_FREEZE
- Read API implemented and tested.
- Write/detail/edit/delete scope is not included.

Source of Truth:

- `docs/TransactionsContractSynchronization.md`
- `docs/TransactionsApiImplementationReport.md`
- `docs/TransactionSoftDeleteSpec.md`
- Implementation evidence in `V4TransactionsController`, `V4TransactionReader`, `V4TransactionService` and tests

Freeze Action:

- Keep the synchronization document as the authoritative Read API contract.
- Keep the implementation report for evidence and differences.
- Keep soft-delete policy as a separate cross-cutting contract.
- Lower authority of `DashboardV4ApiContractPlan.md` for implemented read fields and parameters.

Required Before Freeze:

- Clearly preserve Read v1 scope in all future references.
- Keep unresolved keyword/category search, full CRUD and Quick Create/BottomSheet contracts outside Read freeze.
- Ensure the broad Backend Contract does not contradict the synchronization response or pagination decision.

Risks:

- V4 Quick Create and BottomSheet behavior may be mistaken for frozen Read behavior.
- Legacy transaction DTO/filter metadata may remain in candidate documents.
- Search, category and date semantics have open product questions.

Recommendation:

- Keep
- Create New Spec later for write/detail/edit/delete
- Update Later stale plan and readiness text

---

## Account Read Model v1

Current Status:

- READY_FOR_FREEZE
- `/api/accounts` read implementation and tests completed.
- Frontend integration completed.

Source of Truth:

- `docs/AccountsReadContract.md`
- `docs/AccountsReadApiFreezeReview.md`
- `docs/Account Negative Balance Policy.md` only for negative-balance policy

Freeze Action:

- Keep the Account Read Contract and freeze review as the active read source.
- Retain `/api/me/assets` as a separate read context until account read reuse is explicitly decided.
- Lower authority of legacy `/api/Account` and Account CRUD proposals.

Required Before Freeze:

- Explicitly identify `/api/accounts` and `/api/me/assets` as separate read endpoints or reconcile them in a later architecture decision.
- Keep CRUD, status, detail, net worth and liability outside Read Model v1.
- Keep total-assets semantics as asset balance sum, not net worth.

Risks:

- `/api/accounts` and `/api/me/assets` can duplicate account balance data.
- Legacy CRUD contract may be mistaken for V4 read contract.
- Account lifecycle and net-worth rules remain unresolved.

Recommendation:

- Keep
- Create New Spec later for account CRUD/detail/lifecycle
- Update Later broad V4 Account sections

---

## Category Read Model v1

Current Status:

- READY_FOR_FREEZE
- Category read endpoint and frontend integration completed.
- Read contract remains narrower than Category management.

Source of Truth:

- `docs/CategoriesReadContract.md`
- `docs/CategoriesReadApiFreezeReview.md`
- Current Category entity, reader, service and tests as implementation evidence

Freeze Action:

- Keep read contract and freeze review as active read sources.
- Preserve `BucketType` numeric-domain semantics; do not reinterpret them as Expense/Income type.
- Lower authority of legacy Category CRUD DTO and open set-default/expense-income proposals.

Required Before Freeze:

- Clearly state that CRUD, default category, expense/income category type and usage count are outside v1.
- Preserve Category Icon and `createdAt` meanings only as they exist in the frozen read contract.
- Keep legacy and V4 category sources separated.

Risks:

- Product Intent implies expense/income/category tabs not defined by Read v1.
- `BucketType` can be confused with transaction category type or Budget category allocation.
- Default Category, lifecycle and icon catalog are unresolved.

Recommendation:

- Keep
- Create New Spec later for Category management/default/lifecycle
- Archive legacy Category CRUD design only after later governance work

---

## Goal

Current Status:

- PENDING_IMPLEMENTATION
- Legacy/backend Goal APIs and deposit/purchase tests exist.
- V4 Goal page is not integrated.
- No complete V4 Goal Read/Domain contract is frozen.

Source of Truth:

- None fully qualified for V4 Goal.
- Existing evidence:
  - `LifeDashboard.Api/Controllers/GoalController.cs`
  - Goal services, entities, repositories and tests
  - `docs/DashboardV4BackendContract.md` planned Goal section
  - `docs/DashboardV4ProductSpecification.md` Goal section

Freeze Action:

- Do not mark existing legacy Goal API or V4 skeleton as frozen.
- Retain V2/Goal Funding documents only as historical or domain-analysis evidence.
- Create a V4 Goal contract freeze candidate after domain decisions.

Required Before Freeze:

- Goal lifecycle/status.
- Target, current, remaining and progress calculation.
- Funding/contribution source and relationship.
- Goal account/transaction relationship.
- V4 frontend interaction and test spec.
- V4 API response and error contract.

Risks:

- Overlapping V2 Goal Funding ADRs and implementation plans.
- Legacy Dashboard Goal data differs from future V4 Goal Summary.
- Goal funding and transaction write semantics may be conflated.

Recommendation:

- Create New Spec
- Archive historical funding plans only after a V4 source is established
- Update Later broad V4 Product/Backend documents

---

## Budget

Current Status:

- PENDING_IMPLEMENTATION
- Legacy Budget Radar API and tests exist.
- V4 Budget contract, domain rules and frontend integration are incomplete.

Source of Truth:

- None fully qualified for V4 Budget.
- Existing evidence:
  - `LifeDashboard.Api/Controllers/BudgetRadarController.cs`
  - Budget Radar service/query/repository/tests
  - `docs/DashboardV4BackendContract.md` planned `/api/budgets/current`

Freeze Action:

- Do not freeze legacy `/api/budget/radar` as V4 `/api/budgets/current`.
- Keep legacy Budget Radar docs and tests as implementation evidence.
- Create a V4 Budget domain/API freeze candidate.

Required Before Freeze:

- Period/year/month semantics.
- Total budget, spent, remaining and fixed commitment rules.
- Category allocation and category budget relationship.
- Calculation owner and frontend-only responsibility.
- V4 frontend query key and loading/empty/error test spec.

Risks:

- Legacy Radar and V4 Budget endpoints use different routes and scopes.
- Fixed Commitment and Category Budget domains can be mixed.
- Budget formula and remaining days logic may conflict across documents.

Recommendation:

- Create New Spec
- Update Later broad V4 Backend Contract
- Archive legacy Budget proposals only after V4 contract is frozen

---

## Reports

Current Status:

- PENDING_IMPLEMENTATION
- Legacy monthly report and category breakdown code exists.
- V4 Reports UI is a skeleton and V4 report contract is not frozen.

Source of Truth:

- None fully qualified for V4 Reports.
- Existing evidence:
  - `LifeDashboard.Api/Controllers/ReportsController.cs`
  - `LifeDashboard.Application/Services/ReportService.cs`
  - `LifeDashboard.Infrastructure/Repositories/ReportRepository.cs`
  - report and soft-delete tests

Freeze Action:

- Keep legacy monthly report endpoint as evidence only.
- Do not treat category breakdown as a V4 frozen chart contract.
- Create V4 Reports domain/contract freeze candidate.

Required Before Freeze:

- Period granularity and timezone.
- Income, expense, savings rate and category percentage formulas.
- Transfer/refund treatment.
- Chart series field and empty-data contract.
- Net asset trend scope.
- CSV export contract and test.

Risks:

- V3/V4/legacy report fields and periods differ.
- Category reporting can mix category, Budget and transfer semantics.
- Chart UI can imply formulas not approved by a contract.

Recommendation:

- Create New Spec
- Update Later V4 Product and Gap Analysis
- Archive V3 Reports placeholder/specifications after V4 contract is established

---

## Settings

Current Status:

- PENDING_IMPLEMENTATION
- Legacy Setting/UserPreference code exists.
- V4 Settings UI is a skeleton.
- No complete V4 Settings source of truth is frozen.

Source of Truth:

- None fully qualified for V4 Settings.
- Existing evidence:
  - `LifeDashboard.Api/Controllers/SettingController.cs`
  - `UserPreferenceService.cs`
  - `UserPreferenceValidator.cs`
  - `UserPreferenceRepository.cs`
  - privacy display store

Freeze Action:

- Keep legacy Setting/UserPreference implementation as evidence.
- Do not freeze V4 Settings from the placeholder page or broad Product Specification.
- Create a V4 Settings domain/API freeze candidate.

Required Before Freeze:

- Profile read/update contract.
- Default account/category semantics.
- Theme/privacy/language server persistence.
- Profile/security/export scope.
- Frontend state ownership and TanStack/Zustand boundary.
- Settings API error and test contract.

Risks:

- Legacy Setting API and V4 UserPreference model use overlapping concepts.
- Privacy, localization and theme ADRs are incomplete or duplicated.
- Default account/category may be confused with CRUD account/category contracts.

Recommendation:

- Create New Spec
- Update Later V4 Product/Backend documents
- Archive older localization/privacy proposals only after new ADRs are established

---

## Final Freeze Execution Sequence

1. Keep and maintain the four ready read-slice freezes.
2. Do not rename or archive existing documents in this phase.
3. Create separate domain/API specs in the following order:
   - Goal
   - Budget
   - Reports
   - Settings
4. After each pending domain is implemented and validated, create its freeze review.
5. Update stale broad V4 contracts only after pending domain freezes no longer conflict.
6. Reconcile V3/legacy and V4 routes/contracts through a separate documentation cleanup phase.
