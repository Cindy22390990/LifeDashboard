# Documentation Decision Matrix

Audit date: 2026-11-27

Scope: `docs/*.md`

Read-only result. No Markdown, code, or file names were changed.

## Decision Legend

- **A - Current Source of Truth**: used by current implementation and/or an active frozen contract; maintain.
- **B - Historical Reference**: completed or superseded phase evidence; not primary implementation authority.
- **C - Pending Implementation**: describes functionality that lacks complete code and test coverage.
- **D - Outdated / Needs Review**: conflicts with current architecture, duplicates a newer document, or has stale status.

## Category A - Current Source of Truth

| Document | Path | Reason | Evidence | Related Code / Tests | Recommended Action |
|---|---|---|---|---|---|
| Dashboard Summary Read Contract v1 | `docs/DashboardSummaryReadContract.md` | Frozen three-field summary contract | Explicit frozen contract and implementation freeze review | `DashboardController.cs`, `V4DashboardSummaryService.cs`, `DashboardSummaryReadDto.cs`, `DashboardSummaryApiTests.cs` | Maintain as Summary source of truth. |
| Dashboard Summary Contract Freeze Review | `docs/DashboardSummaryReadContractFreezeReview.md` | Records implemented/backend/frontend status | Backend and frontend integration are present | Summary DTO, store, mapper, card, controller and tests | Keep synchronized. |
| Dashboard Summary Domain Decision | `docs/DashboardSummaryDomainDecision.md` | Defines frozen asset, period, transfer, scope and balance rules | Ready status and accepted decisions | `V4DashboardSummaryService.cs`, Summary read contract | Keep as domain authority. |
| Transactions Contract Synchronization | `docs/TransactionsContractSynchronization.md` | Final read contract for Transactions | Frozen status and implementation report | `V4TransactionsController.cs`, `V4TransactionReader.cs`, `V4TransactionApiTests.cs` | Maintain; preserve legacy-compatible parameter section. |
| Accounts Read Contract v1 | `docs/AccountsReadContract.md` | Frozen read-only Accounts contract | Implementation status and freeze review | `V4AccountsController.cs`, `V4AccountsReader.cs`, `V4AccountsService.cs`, `V4AccountsApiTests.cs` | Maintain as Accounts source of truth. |
| Categories Read Contract v1 | `docs/CategoriesReadContract.md` | Frozen read-only Categories contract | Existing `/api/categories` read projection and tests | `CategoryController.cs`, `V4CategoryReader.cs`, `V4CategoriesService.cs`, `V4CategoriesApiTests.cs` | Maintain for read scope only. |
| V4 Query Key Convention | `docs/DashboardV4QueryKeyConvention.md` | Defines TanStack Query key structure | V4 hooks and `src/api/queryKeys.ts` use centralized keys | Home, Transactions, Accounts, Categories, Summary frontend code | Maintain and add implemented Summary key if not already explicit. |
| V4 Mapping Convention | `docs/DashboardV4MappingConvention.md` | Defines DTO-to-ViewModel boundary | V4 mapper files are separated under `src/mappers/dashboardV4/` | Transaction, Account, Category and Summary mappers | Maintain; reconcile DTO naming drift. |
| V4 Error Handling Spec | `docs/DashboardV4ErrorHandlingSpec.md` | Defines RFC7807/ApiError behavior | Existing parser and exception handler | `apiError.ts`, `V4ProblemDetailsExceptionHandler.cs` | Maintain; verify all mutation/error surfaces separately. |
| V4 Daily Budget Strategy ADR | `docs/DashboardV4ADR005-DailyBudgetStrategy.md` | Defines implemented daily budget formula | `AccumulatedDailyBudgetStrategy` and tests exist | `V4HomeReader.cs`, `V4HomeService.cs`, `DailyBudgetStrategyTests.cs` | Maintain. |
| Transaction Soft Delete Spec | `docs/TransactionSoftDeleteSpec.md` | Soft-delete behavior is active in entity, API and tests | V4 transaction reads exclude deleted transactions | `Transaction.cs`, `V4TransactionReader.cs`, soft-delete tests | Maintain. |
| Account Negative Balance Policy | `docs/Account Negative Balance Policy.md` | Active account policy and test coverage | Account entity and API tests implement negative-balance behavior | `Account.cs`, `AccountNegativeBalanceApiTests.cs` | Maintain. |
| V4 State Management ADR | `docs/DashboardV4ADR006-StateManagement.md` | Defines Server State via TanStack and UI State via Zustand | V4 implemented hooks/stores follow the split | V4 hooks, privacy store, Home/Accounts/Categories/Summary pages | Maintain while legacy Zustand store usage remains outside V4. |

## Category B - Historical Reference

| Document | Path | Reason | Evidence | Related Code / Tests | Recommended Action |
|---|---|---|---|---|---|
| V3 Dashboard Summary Contract | `docs/DashboardSummaryApiContract.md` | Documents `/api/dashboard/v3/summary`, not V4 Summary | V3 controller/query handler/tests exist | `DashboardController.cs`, `DashboardV3SummaryApiTests.cs` | Retain as V3-only historical contract. |
| V3 Feature Completion Audit | `docs/DashboardV3FeatureCompletionAudit.md` | Accurately records prior V3 Mock status | Audit evidence remains useful | `/dashboard-v3`, `MockDashboardDataSource`, V3 API data source | Historical / Superseded; Not current implementation reference. Removed frontend items: `DashboardV3Page`, `useDashboardData`, `DashboardV3SummaryService`, `dashboardV3ApiMapper`, and the `/dashboard-v3` frontend route. Retain as historical audit. |
| V3 Backend Contract Specification | `docs/DashboardV3BackendContractSpecification.md` | V3-era contract | V3 summary/calendar implementation exists | V3 controllers/readers/tests | Retain under V3 scope label. |
| V3 UX Design Spec | `docs/DashboardV3UXDesignSpec.md` | V3 visual/interaction reference | Historical evidence: During V3 migration phase, V3 components existed and were used as the UI reference. | `DashboardV3Page.tsx`, V3 widgets | Historical / Superseded; Not current implementation reference. Removed frontend items: `DashboardV3Page`, `useDashboardData`, `DashboardV3SummaryService`, `dashboardV3ApiMapper`, and the `/dashboard-v3` frontend route. Retain as historical UI reference. |
| V3 Migration / Integration Plans | `docs/DashboardV3ApiOnlyMigrationPlan.md`, `docs/DashboardV3BackendIntegrationPlan.md`, `docs/DashboardV3FrontendIntegrationSpec.md` | Describe completed or partial migration stages | Historical evidence: During V3 migration phase, the Mock/V3 cutover remained incomplete. | `/dashboard-v3`, API and Mock data sources | Historical / Superseded; Not current implementation reference. Removed frontend items: `DashboardV3Page`, `useDashboardData`, `DashboardV3SummaryService`, `dashboardV3ApiMapper`, and the `/dashboard-v3` frontend route. Retain for history; do not use as current implementation or completion evidence. |
| V3 Calendar Implementation Spec | `docs/DashboardV3CalendarImplementationSpec.md` | Calendar implementation phase record | V3 calendar controller and tests exist | `DashboardV3CalendarApiTests.cs`, calendar reader/handlers | Retain as backend/API contract history. Mark its frontend flow Historical / Superseded; Not current implementation reference. Removed frontend items: `DashboardV3Page`, `useDashboardData`, `DashboardV3SummaryService`, `dashboardV3ApiMapper`, and the `/dashboard-v3` frontend route. |
| Transactions API Implementation Report | `docs/TransactionsApiImplementationReport.md` | Records completed Transactions read implementation | Controller, reader, service and tests exist | `V4TransactionsController.cs`, `V4TransactionApiTests.cs` | Retain as implementation evidence. |
| Accounts Read Analysis | `docs/AccountsReadApiAnalysis.md` | Analysis predates frozen implementation | Contract and API now exist | Account entity, reader, controller, tests | Retain for audit background. |
| Categories Read Analysis | `docs/CategoriesReadApiAnalysis.md` | Analysis predates frozen implementation | Contract and API now exist | Category entity, reader, controller, tests | Retain for audit background. |
| Dashboard Summary Proposal | `docs/DashboardSummaryReadContractProposal.md` | Proposal was superseded by frozen contract | It contains candidate fields and status not accepted | Summary frozen contract | Mark historical/superseded. |
| Dashboard Summary Analysis / Freeze Review | `docs/DashboardSummaryReadAnalysis.md`, `docs/DashboardSummaryDomainFreezeReview.md` | Decision process evidence | Later Domain Decision and Contract freeze exist | Summary implementation | Retain as traceability only. |
| V2 Phase 0 / UX / Mobile / Product Docs | `docs/DashboardV2Phase0ApprovedScope.md`, `docs/DashboardV2Phase0UISpec.md`, `docs/DashboardV2ImplementationPlan.md`, `docs/DashboardV2MobileUXProposal.md`, `docs/DashboardV2MobileViewportDecision.md`, `docs/DashboardV2UXBlueprint.md`, `docs/DashboardV2UXReview.md`, `docs/DashboardV2UXRevisionProposal.md` | Separate historical V2 phases | V4 is the active architecture | V2/V3/V4 components | Do not use as current V4 source of truth. |
| V2 Goal Funding Concept / Decisions | `docs/DashboardV2GoalFundingConcept.md`, `docs/DashboardV2GoalFundingDecision.md`, `docs/DashboardV2GoalFundingDecision.md` | Future-concept material and partial goal implementation | Goal funding remains deferred in V4 scope | Goal controller, deposit/purchase services/tests | Retain history; require separate funding freeze. |
| Goal Funding ADR / Implementation Plans | `docs/GoalFundingDatabaseDesignADR.md`, `docs/GoalFundingDomainModelADR.md`, `docs/GoalFundingImplementationPlan.md`, `docs/GoalFundingMigrationPlan.md` | Goal funding has partial implementation, but not a frozen V4 feature | Goal deposit/purchase code exists | Goal controllers/services/entities/tests/migrations | Retain as domain history, not current V4 freeze. |
| Phase 5 Dashboard ADR / Contract / Plans | `docs/Phase5ApiContractDecisionADR.md`, `docs/Phase5ScopeFreezeADR.md`, `docs/Phase5DashboardApiContract.md`, `docs/Phase5BackendImplementationPlan.md`, `docs/phase5-dashboard-api-contract.md` | Legacy Phase 5 dashboard scope | Legacy DashboardController and summary service exist | Legacy Dashboard DTO/service/readers | Do not use for V4 Summary or API boundary. |
| Budget Radar Phase 3/4 Reports | `docs/dashboard-budget-radar-phase3a.md`, `docs/dashboard-budget-radar-phase3b-review.md`, `docs/dashboard-budget-radar-phase3c-decision.md`, `docs/dashboard-budget-radar-phase4a-result.md`, `docs/dashboard-budget-radar-phase4a-regression-review.md` | Completed/rerecorded phase work | Budget radar code and tests exist | BudgetRadar controller/service/query/repository/tests | Retain as implementation history. |
| Design Token Phase Reports | `docs/dashboard-design-token-review.md`, `docs/dashboard-token-migration-phase2a.md`, `docs/dashboard-token-migration-phase2b.md`, `docs/dashboard-token-migration-phase2c-review.md`, `docs/global-token-migration-phase5-audit.md`, `docs/global-token-migration-phase5a-decision.md`, `docs/global-token-migration-phase5b-result.md`, `docs/design-token-phase1-fix.md`, `docs/design-token-phase1-result.md` | Phase reports for visual hardening | CSS variables/theme and components exist | CSS/theme files | Retain unless a direct token audit is requested. |
| JWT Phase 2 Documents | `docs/JWT_Authentication_Status_and_Next_Task.md`, `docs/JWT_Phase2_Final_修正版.md`, `docs/JWT_Phase2_修正規格書.md` | Completed JWT phase history | Authentication code exists | `AuthController.cs`, JWT settings/Program, auth tests | Historical reference. |

## Category C - Pending Implementation

| Document | Path | Reason | Evidence | Related Code / Tests | Recommended Action |
|---|---|---|---|---|---|
| V4 Budget Contract | `docs/DashboardV4BackendContract.md` section 4.1 | Budget API remains planned | Budget Radar exists, but V4 Budget contract is not frozen | `BudgetRadarController.cs`, V3/legacy radar tests; no frozen V4 budget read contract | Keep pending; do not expand scope. |
| V4 Goal Contract | `docs/DashboardV4BackendContract.md` section 4.2; `docs/DashboardV4ProductSpecification.md` Goals | Goal UI/API remain partial | Goal CRUD/deposit/purchase backend exists, V4 summary contract absent | `GoalController.cs`, Goal services/tests; V4 Goals page is skeleton | Freeze only after domain and UI contract decisions. |
| V4 Reports Contract / Spec | `docs/DashboardV4ProductSpecification.md`, `docs/DashboardV4ApiContractPlan.md`, `Category_Reporting_Phase3_Specification.md` | Reports UI/API remain planned or partial | Report repository and monthly report endpoint exist; V4 report contract absent | `ReportsController.cs`, `ReportRepository.cs`, report tests, V4 Reports skeleton | Pending full V4 contract and frontend integration. |
| V4 Recurring Expenses | `docs/DashboardV4ProductSpecification.md`, `docs/DashboardV4ApiContractPlan.md` | No corresponding frozen read/write contract | FixedCommitment is separate legacy/CRUD functionality | `FixedCommitmentController.cs`, fixed commitment services/tests | Pending V4 recurrence contract. |
| V4 Settings | `docs/DashboardV4ProductSpecification.md`, `docs/DashboardV4BackendContract.md` | Settings page and preferences remain partial | Auth, Setting and UserPreference pieces exist | `SettingController.cs`, `UserPreference*`, V4 Settings skeleton | Pending complete V4 settings contract. |
| Full Categories Management | `docs/DashboardV4ProductSpecification.md` and Categories read/plan docs | Category read is frozen, CRUD/default/expense-income semantics are not | Existing legacy CRUD exists | `CategoryController.cs`, `CategoryService.cs`, category store/modal | Pending, not mixed into read freeze. |
| Spendable Amount / Privacy Mode | `docs/ADR-0001-SpendableAmount.md`, `docs/ADR-0002-FinancialPrivacyMode.md` | Future decisions and only partial privacy UI implementation | Privacy store/formatter exist | `privacyDisplayStore.ts`, V3/V4 UI masking | Pending server/business rules. |
| Net Worth / Liability / Investment Valuation | `docs/DashboardSummaryReadContract.md`, Account/Summary docs | Explicitly excluded by frozen Dashboard Summary | Account balance and V4 account read exist | Account Summary/Me Assets; no liability read model | Pending separate domain and contract. |
| Goal Funding v2/Future Concept | `docs/DashboardV2GoalFundingConcept.md`, `docs/GoalFundingDomainModelADR.md` | Funding behavior and UI remain incomplete | Partial deposit/purchase implementation exists | Goal controller/services/tests | Pending full funding contract. |
| Recurring / Fixed Commitment V4 | `docs/DashboardV4ProductSpecification.md` | V4 feature is skeleton | Fixed commitment legacy CRUD exists | `FixedCommitmentController.cs`, page/store/service/tests | Pending V4 recurrence semantics.
| Reports/Category Reporting | `docs/Category_Reporting_Phase3_Frontend_Specification.md`, `docs/Category_Reporting_Phase3_Specification.md` | Category report UI/API contract remains incomplete | Category breakdown repository exists | `ReportRepository.cs`, `ReportsController.cs`, V4 Reports skeleton | Pending contract and frontend integration. |

## Category D - Outdated / Needs Review

| Document | Path | Reason | Evidence | Related Code / Tests | Recommended Action |
|---|---|---|---|---|---|
| V4 Backend Contract | `docs/DashboardV4BackendContract.md` | Header says Draft/Pending Review but is labelled source of truth; new v1 freeze docs exist for some slices | Implemented Transactions/Accounts/Categories/Summary/Home/Me endpoints | V4 controllers/readers/services/tests | Reconcile status and Dashboard Summary section before future reuse. |
| V4 Frontend Integration Readiness Review | `docs/DashboardV4FrontendIntegrationReadinessReview.md` | Contains stale partial/mock and pagination statements | Implemented V4 read pages exist; Historical evidence: During V3 migration phase, the frontend route was Mock-backed. | V4 hooks/pages and V3 route/API mapper | Refresh against current code and freeze reports. V3 frontend flow is Historical / Superseded; Not current implementation reference. Removed frontend items: `DashboardV3Page`, `useDashboardData`, `DashboardV3SummaryService`, `dashboardV3ApiMapper`, and the `/dashboard-v3` frontend route. |
| V4 API Contract Plan | `docs/DashboardV4ApiContractPlan.md` | Candidate/proposal text remains for implemented Transactions, Accounts and Categories | Frozen reports now exist | Read contracts and implementation files | Retitle/reduce to pending features only, or mark superseded sections. |
| V4 Feature Implementation Status | `docs/DashboardV4FeatureImplementationStatus.md` | Transactions/Accounts/Categories/Summary status stale relative to implementation | Recent integration work is complete | V4 pages/hooks/controllers/tests | Update status table; otherwise stop using as source. |
| V4 Domain Model | `docs/DashboardV4DomainModel.md` | Some candidate/conflict sections predate frozen read slices | Transaction/Account/Category implementations now exist | V4 DTO/readers/services | Reconcile confirmed vs candidate; do not silently promote. |
| V4 Specification Gap Analysis | `docs/DashboardV4SpecificationGapAnalysis.md` | Gaps may be resolved or stale for implemented slices | Transactions/Accounts/Categories/Summary have freeze docs | Freeze reports and tests | Re-run gap audit. |
| Phase 5 Dashboard API Contract | `docs/Phase5DashboardApiContract.md`, `docs/phase5-dashboard-api-contract.md` | Legacy contract and empty placeholder conflict with current `/api/dashboard/summary` | `/api/dashboard/summary` now frozen three-field contract | `DashboardController.cs`, Summary service/tests | Mark legacy/obsolete and distinguish V3/V4. |
| V3 Dashboard Summary Contract | `docs/DashboardSummaryApiContract.md` | `dashboard/summary` name may be confused with V4 `/api/dashboard/summary` | V3 endpoint is `/api/dashboard/v3/summary` | V3 controller/tests | Retain as the V3 backend contract and distinguish it from the V4 `/api/dashboard/summary` contract. |
| V3 Dashboard/Mock Audit | `docs/DashboardV3FeatureCompletionAudit.md` | Historical evidence: During V3 migration phase, the route was Mock-backed while some implementation status docs implied parity. | Historical evidence: During V3 migration phase, `AuthApp` injected Mock DataSource for `/dashboard-v3`. | `MockDashboardDataSource`, V3 components | Historical / Superseded; Not current implementation reference. Removed frontend items: `DashboardV3Page`, `useDashboardData`, `DashboardV3SummaryService`, `dashboardV3ApiMapper`, and the `/dashboard-v3` frontend route. Do not use its route or Mock status as current implementation evidence. |
| V2 API Contract / Phase Plans | `docs/DashboardV2ApiContract.md`, `docs/DashboardV2ImplementationPlan.md`, `docs/DashboardV2DesignProposal.md` | Multiple superseded V2 designs | Active implementation is V3/V4 | V3/V4 code | Mark as historical/obsolete. |
| Dashboard UISpec | `docs/DashboardUISpec.md` | Generic name mixes V3, V2 and V4 UI assumptions | Historical evidence: During V3 migration phase, separate V3/V4 pages existed. | V3/V4 components | Mark V3 UI assumptions Historical / Superseded; Not current implementation reference. Removed frontend items: `DashboardV3Page`, `useDashboardData`, `DashboardV3SummaryService`, `dashboardV3ApiMapper`, and the `/dashboard-v3` frontend route. Use current V4 UX documentation for active frontend guidance. |
| V4 Product Specification | `docs/DashboardV4ProductSpecification.md` | Contains unresolved candidates and pending features; useful but not all approved | Implemented read slices coexist with unresolved pages | V4 pages/API contracts | Mark per-feature status; do not treat candidate text as code requirement. |
| V4 Feature Intent | `docs/DashboardV4FeatureIntent.md` | UI intent is not approved product/domain contract | Some pages are implemented, others remain skeleton | V4 shell/pages | Use as UX intent only. |
| ADR 0001 / 0002 / Privacy / Multi-Currency | `docs/ADR-0001-SpendableAmount.md`, `docs/ADR-0002-FinancialPrivacyMode.md`, `docs/ADR-PrivacyDisplay.md`, `docs/ADR-MultiLanguage-MultiCurrency.md` | Partial future decisions with overlapping privacy/currency scope | UI privacy/currency implementations exist, server rules may not | Privacy store, formatters, i18n files | Reconcile ADR scope and mark deferred decisions. |
| V4 ADR Transaction Default Resolver | `docs/ADR-V4-TransactionDefaultResolver.md` | Code decisions exist, but category resolver priority/account validation remain open | Quick create implementation/tests exist | Transaction resolver, preference validator, tests | Update unresolved decisions or mark Draft. |
| Nullable Contract Audit | `docs/NullableContractAudit.md` | Older audit may not reflect later DTO/response changes | V4 freeze docs and DTO implementation now exist | V4 DTO/mappers/tests | Re-audit rather than reuse as current. |
| Goal Funding Documents | `docs/GoalFunding*.md`, `docs/DashboardV2GoalFunding*.md` | Overlapping proposals, ADRs and implementation plans conflict on scope | Partial Goal deposit/purchase code exists | Goal controllers/services/tests | Consolidate or mark one source; all remain partial. |
| Empty/Placeholder Markdown | `docs/phase5-dashboard-api-contract.md` | Zero-length placeholder | No implementation evidence | None | Remove or archive only in a future cleanup phase; currently classify as obsolete. |

## Special Review: Dashboard

Category A:

- `DashboardSummaryReadContract.md`
- `DashboardSummaryReadContractFreezeReview.md`
- `DashboardSummaryDomainDecision.md`
- `DashboardSummaryDomainFreezeReview.md`

Category B:

- `DashboardSummaryApiContract.md`
- `DashboardV3FeatureCompletionAudit.md`
- `Phase5DashboardApiContract.md`
- `DashboardV3SummaryReleaseChecklist.md`

Category C:

- Budget and Goal sections in `DashboardV4BackendContract.md`
- V4 Reports/Recurring/Settings specifications

Category D:

- `DashboardV4FeatureImplementationStatus.md`
- `DashboardV4ApiContractPlan.md`
- `DashboardV4FrontendIntegrationReadinessReview.md`
- `Phase5ScopeFreezeADR.md`

## Special Review: Transaction

Category A:

- `TransactionsContractSynchronization.md`
- `TransactionsApiImplementationReport.md`
- `TransactionSoftDeleteSpec.md`
- `ADR-V4-TransactionDefaultResolver.md` as a partial implementation decision record

Category B:

- V3/V2 bottom-sheet and legacy transaction plans

Category C:

- Full V4 edit/delete/detail contract and BottomSheet specification

Category D:

- `DashboardV4ApiContractPlan.md`
- older transaction input flow specs that conflict with frozen read scope

## Special Review: Account

Category A:

- `AccountsReadContract.md`
- `AccountsReadApiFreezeReview.md`
- `Account Negative Balance Policy.md`

Category B:

- `AccountsReadApiAnalysis.md`
- legacy Account/Phase 5 account docs

Category C:

- Account create/edit/delete contract beyond existing legacy implementation
- net worth/liability classification

Category D:

- `DashboardV4ApiContractPlan.md` account proposal section
- `DashboardV4DomainModel.md` account open/conflict sections until reconciled

## Special Review: Goal

Category B:

- `DashboardV2GoalFundingDecision.md`
- completed goal deposit/purchase implementation/review reports

Category C:

- `DashboardV4BackendContract.md` Goal Summary section
- `DashboardV4ProductSpecification.md` Goals section
- Goal Funding ADR/plan set

Category D:

- overlapping Goal Funding proposals and implementation plans
- V2 Goal Funding documents used outside their historical scope

## Special Review: Budget

Category B:

- Budget Radar phase reports and specifications
- legacy radar query/read-model contracts

Category C:

- V4 Budget read contract
- Budget UI integration
- category allocation semantics

Category D:

- documents that mix Budget and Transaction categories
- V3 or V2 planning docs used as V4 source of truth

## Special Review: Reports

Category C:

- V4 Reports product specification
- category reporting specifications
- report API contract and export contract

Category D:

- historical V3 ReportsPlaceholder/spec documents
- category report documents that mix budget and reporting semantics

## Special Review: Settings

Category C:

- V4 Settings product specification
- profile/preference/default account/default category API contracts
- multi-currency/privacy persistence decisions

Category D:

- V2 settings/localization plans used outside their phase
- overlapping privacy/localization ADRs

## Special Review: ADR

Category A:

- `DashboardV4ADR005-DailyBudgetStrategy.md`
- `DashboardV4ADR006-StateManagement.md`
- `Account Negative Balance Policy.md`
- active Transaction Soft Delete and frozen read contracts

Category B:

- completed JWT, V3 and Phase 5 ADRs
- historical Goal Funding ADRs

Category C:

- Spendable Amount
- Financial Privacy server preference
- Net Worth/Liability
- Multi-currency business rules
- remaining V4 Settings/Goal/Budget/Reports ADRs

Category D:

- overlapping privacy/localization/Goal Funding proposals
- ADRs with Draft/Pending status still used as source of truth

## Next Governance Recommendation

1. Preserve frozen contracts and implementation reports as the current source set.
2. Mark historical V2/V3/Phase 5 documents with explicit scope; do not delete or rename in this phase.
3. Before new implementation, freeze or complete the documents for Budget, Goal, Reports, Recurring and Settings.
4. Reconcile `DashboardV4BackendContract.md` and `DashboardV4FrontendIntegrationReadinessReview.md` rather than using stale candidate status as authority.
5. Keep this matrix read-only until a future documentation synchronization phase explicitly approves updates.
