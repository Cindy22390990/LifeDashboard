# Documentation Implementation Audit

Audit scope: `docs/*.md`

Audit date: 2026-11-27

Read-only status: No application code or existing documentation was modified for this audit.

## 1. Classification Summary

| Category | Count | Interpretation |
|---|---:|---|
| Current V4 Contract / Implementation | ~28 | Current-phase API, UI, ADR, mapping and verification documents |
| V3 / Phase 5 Dashboard / Legacy | ~32 | Implemented or historical V3-era specifications and results |
| V2 / Goal Funding | ~18 | Mostly Phase 0 or future-concept material; should not be treated as V4 status |
| ADR / Architecture / Domain | ~24 | Decisions, some implemented, some pending or superseded |
| Plan / Review / Analysis | ~31 | Historical planning or targeted audit evidence; implementation status varies |

The following status labels are used:

- `Implemented`: corresponding code and, usually, tests exist.
- `Partial`: some code exists, but the full documented scope or integration is missing.
- `Pending`: no corresponding implementation evidence was found.
- `Frozen / Contract`: API boundary is accepted or explicitly frozen.
- `Changed`: implementation or contract diverges from the document.
- `Historical / Obsolete`: superseded by a newer phase or not the current source of truth.
- `Covered`: tests cover the described behavior.
- `Missing`: no matching test evidence was found.

## 2. Current V4 Documents

| Document | Type | Status | Evidence | Missing / Recommendation |
|---|---|---|---|---|
| DashboardSummaryReadContract.md | Contract | Frozen / Implemented | `DashboardController`, `V4DashboardSummaryService`, `DashboardSummaryReadDto`, `DashboardSummaryApiTests` | Keep frozen; do not add fields. |
| DashboardSummaryReadContractFreezeReview.md | Contract Review | Implemented | Backend and frontend summary integration; 161 tests pass in the latest backend run | Keep; implementation status is synchronized. |
| DashboardSummaryDomainDecision.md | Domain Decision | Implemented | Asset, period, transfer, scope and balance decisions are reflected by the Summary implementation | None. |
| DashboardSummaryDomainFreezeReview.md | Freeze Review | Implemented / Current | Confirms blockers resolved and implementation scope | Preserve as review evidence. |
| DashboardSummaryReadAnalysis.md | Analysis | Implemented / Current | Evidence is consistent with existing account and transaction read paths | Historical proposal content remains superseded by later freeze docs. |
| DashboardSummaryReadContractProposal.md | Proposal | Historical / Superseded | Proposal-only document preceded frozen contract | Do not use as implementation source. |
| DashboardSummaryApiContract.md | V3 Contract | Frozen V3 / Legacy | `/api/dashboard/v3/summary` and V3 tests exist | Clearly identify it as V3, not V4 Summary. |
| TransactionsContractSynchronization.md | Contract Review | Frozen | Transactions API implementation and report align on GET/read pagination | Frontend shared DTO still contains legacy metadata claims outside this audit. |
| TransactionsApiImplementationReport.md | Implementation Report | Implemented | V4 transaction reader/controller/service/tests exist | Keep as implementation evidence. |
| AccountsReadContract.md | Contract | Frozen / Implemented | `V4AccountsController`, reader, DTO, service and tests | None. |
| AccountsReadApiFreezeReview.md | Contract Review | Implemented | Accounts API and frontend page integration exist | None. |
| AccountsReadApiAnalysis.md | Analysis | Implemented / Historical | Maps existing Account sources and frozen contract | Keep for audit traceability. |
| CategoriesReadContract.md | Contract | Frozen / Implemented | `CategoryController` GET, V4 category reader/service/DTO and tests | Existing CRUD remains outside read freeze. |
| CategoriesReadApiFreezeReview.md | Contract Review | Implemented | Category read API/frontend integration exist | None. |
| CategoriesReadApiAnalysis.md | Analysis | Implemented / Historical | Maps existing Category entity/API/frontend | Keep; expense/income and lifecycle remain open questions. |
| DashboardV4BackendContract.md | Contract | Partial / Changed | Core V4 endpoints exist; summary/account/category sections are present or partially updated | Update any remaining Summary/Account/Category status inconsistencies before reuse as sole source. |
| DashboardV4FrontendIntegrationReadinessReview.md | Readiness Review | Partial / Changed | V4 Home/Transaction/Accounts/Categories/summary UI evidence exists | V3/summary and mock notes need synchronization. |
| DashboardV4ApiContractPlan.md | Contract Plan | Historical / Partial | It contains superseded candidate status and open Questions | Use as plan history, not authoritative approved contract. |
| DashboardV4ArchitectureDecisionRecord.md | ADR | Implemented / Partial | V4 service/read architecture exists | Confirm status remains consistent with current implementation. |
| DashboardV4ADR005-DailyBudgetStrategy.md | ADR | Implemented | `AccumulatedDailyBudgetStrategy` and tests exist | None. |
| DashboardV4ADR006-StateManagement.md | ADR | Implemented / Partial | TanStack Query, Zustand privacy/store patterns exist | Legacy stores remain in legacy/V3 surfaces; prohibited only within V4 server state. |
| DashboardV4DomainModel.md | Domain Model | Partial / Decision Record | Transaction, Account and Category implementations exist; other domains remain planned | Contract Freeze depends on this document's unresolved conflicts. |
| DashboardV4ProductSpecification.md | Design Spec | Partial | V4 pages and several integration components exist | Goals/Reports/Budget/Recurring/Settings remain incomplete. |
| DashboardV4SpecificationGapAnalysis.md | Gap Analysis | Partial / Historical | Useful for unresolved feature gaps | Refresh against implemented Accounts/Categories/Summary. |
| DashboardV4FeatureIntent.md | Design Intent | Implemented Home / Partial Others | Home and shell pages exist; many feature actions remain unimplemented | Do not treat diagrams as approved business rules. |
| DashboardV4FeatureImplementationStatus.md | Status Report | Changed / Stale | Accounts/Categories/Summary now exceed the table's older status | Update status table before reuse. |
| DashboardV4UXArchitecture.md | Architecture Spec | Partial / Implemented | V4 navigation, Home and common components exist | API integration status for other features varies. |
| DashboardV4ErrorHandlingSpec.md | Contract | Implemented / Partial | `apiError.ts`, `parseProblemDetails`, backend exception handler exist | Verify all mutation paths use it consistently. |
| DashboardV4QueryKeyConvention.md | Convention | Implemented / Partial | `dashboardV4Keys` exists | Audit current key naming for accounts/categories/summary. |
| DashboardV4MappingConvention.md | Convention | Implemented / Partial | DTO and mapper layers exist | Existing legacy/store paths may not be V4 compliant. |
| DashboardV4ImplementationChecklist.md | Plan | Partial / Historical | Several V4 steps are complete | Do not treat checklist as proof for uncompleted steps. |
| DashboardV4MigrationPlan.md | Plan | Partial / Historical | V4 read slices exist incrementally | Remaining migration phases are not evidence of completion. |
| ADR-V4-TransactionDefaultResolver.md | ADR | Implemented / Partial | Quick resolver and tests exist | Preference fallback/category priority decisions need contract status verification. |

## 3. V3 / Legacy Dashboard / Phase 5 Documents

| Document | Type | Status | Evidence | Missing / Recommendation |
|---|---|---|---|---|
| DashboardV3FeatureCompletionAudit.md | Audit | Covered / Historical | At the audit date, it recorded `/dashboard-v3` as Mock-backed and accurately captured the pre-cleanup frontend route state | Retain as historical audit. |
| DashboardV3SummaryReleaseChecklist.md | Release Checklist | Partial | V3 summary API/tests exist | At the audit date, Mock cutover and remaining UI sections were incomplete; this is pre-V4-cleanup evidence. |
| DashboardV3BackendContractSpecification.md | Contract | Implemented / Partial | V3 summary/calendar APIs exist | Calendar and summary contract parts vary; keep V3-only. |
| DashboardV3BackendContractGapAnalysis.md | Gap Analysis | Historical | Evidence predates later V3/V4 changes | Reconcile before reuse. |
| DashboardV3FrontendContractSpecification.md | Contract | Partial / Historical | Pre-cleanup V3 mapper and component evidence existed | The audited route was Mock-backed at that time, before the V4 frontend migration. |
| DashboardV3FrontendIntegrationSpec.md | Integration Spec | Partial / Historical | Pre-cleanup UI components and API data source evidence existed | Some sections recorded Mock/pending state for the migration period. |
| DashboardV3BackendIntegrationImplementationSpec.md | Implementation Spec | Implemented / Partial | Backend summary/calendar code exists | Not all planned V3 sections are complete. |
| DashboardV3BackendIntegrationPlan.md | Plan | Historical / Partial | Corresponding backend pieces exist | Do not treat remaining plan items as done. |
| DashboardV3BackendProductionReadinessReview.md | Readiness Review | Partial / Historical | APIs and tests exist; build/test suite passed at the audit date | At that time, route and UI cutover were incomplete; this does not describe the cleaned-up V4 frontend. |
| DashboardV3BackendSprint1ImplementationSpec.md | Sprint Spec | Implemented / Partial | Core backend V3 structures exist | Sprint history only. |
| DashboardV3CalendarImplementationSpec.md | Implementation Spec | Partial / Changed | Calendar backend/controllers/tests exist for V3 | Preserve the historical frontend route status at the time of this audit. |
| DashboardV3ApiOnlyMigrationPlan.md | Migration Plan | Partial / Historical | V3 API classes exist | At the audit date, the Mock route was injected in `AuthApp`; this describes the pre-cleanup frontend state. |
| DashboardV3ApiUiVerification.md | Verification | Partial / Historical | API/UI mapping files exist | Route verification findings may supersede older status. |
| DashboardV3DataArchitectureSpec.md | Architecture Spec | Partial | EF Core and read models exist | Not all architecture recommendations are current. |
| DashboardV3DataSourceCutoverAnalysis.md | Cutover Analysis | Partial / Historical | Historical evidence captured both API and Mock sources | The Mock route was active at the audit date before the frontend cutover cleanup. |
| DashboardV3Step1ContractVerification.md | Verification | Historical | Contract verification evidence exists | Verify against later contract changes. |
| DashboardV3UXDesignSpec.md | Design Spec | Implemented / Partial / Historical | The audit captured pre-cleanup V3 page/component evidence | At that time, some widgets were mock/pending; they are not current V4 frontend references. |
| DashboardV3SummaryReleaseChecklist.md | Release Checklist | Partial | V3 summary endpoint/tests exist | UI integration not complete. |
| DashboardSummaryApiContract.md | V3 Contract | Frozen V3 / Legacy | `/api/dashboard/v3/summary` implementation and tests exist | V4 Summary contract is separate. |
| Phase5ApiContractDecisionADR.md | ADR | Implemented / Historical | Phase 5 Dashboard legacy contract exists | Keep with Phase 5 scope label. |
| Phase5BackendImplementationPlan.md | Plan | Historical / Partial | Dashboard legacy components exist | Do not map to V4. |
| Phase5DashboardApiContract.md | Contract | Historical / Legacy | Legacy Dashboard DTOs/controller exist | `/dashboard/summary` has changed to V4 three-field contract. |
| phase5-dashboard-api-contract.md | Contract | Obsolete / Empty | File length is zero | Obsolete placeholder; no implementation evidence. |
| Phase5ImplementationDecision.md | Decision | Historical | Legacy implementation decisions exist | Verify no conflict with later frozen contracts. |
| Phase5ScopeFreezeADR.md | ADR | Historical / Changed | Legacy Phase 5 scope exists | V4 Summary supersedes only the summary part. |
| Phase5TestCompatibilityDecisionADR.md | ADR | Historical | Test compatibility decisions exist | Retain as migration evidence. |
| Phase5TotalAssetsScopeADR.md | ADR | Historical / Changed | Existing account-sum code | Net-worth semantics remain excluded. |

## 4. V2 and Goal Funding Documents

| Document | Type | Status | Evidence | Missing / Recommendation |
|---|---|---|---|---|
| DashboardV2Phase0ApprovedScope.md | Phase Freeze | Historical / Obsolete | V2 Phase 0 scope is separate from current V4 | Do not treat as current implementation scope. |
| DashboardV2Phase0CompletionChecklist.md | Checklist | Historical | V2 completion evidence is separate | Keep for Phase 0 history. |
| DashboardV2Phase0UISpec.md | Design Spec | Historical / Partial | V2 UI may not exist in current V4 routes | Do not infer V4 implementation. |
| DashboardV2ImplementationPlan.md | Plan | Historical | V2 planning only | Not a V4 implementation source. |
| DashboardV2ApiContract.md | Contract | Historical / Changed | Legacy/V2 boundary differs from V4 | Mark as historical. |
| DashboardV2DesignProposal.md | Design Proposal | Obsolete / Superseded | Replaced by later V2/V4 specs | No current implementation claim. |
| DashboardV2MobileUXProposal.md | Proposal | Historical | Mobile UX decisions may inform V4, but are not a freeze | Verify against current V4. |
| DashboardV2MobileViewportDecision.md | Decision | Historical | Viewport decision only | Keep historical. |
| DashboardV2GoalFundingConcept.md | Concept | Pending / Future Concept | GoalFundingUI/domain docs exist, implementation partial | Do not implement without separate freeze. |
| DashboardV2GoalFundingDecision.md | Decision | Historical / Partial | Goal deposit/purchase backend exists | Funding concept scope must remain explicit. |
| DashboardV2ProductDecisionChecklist.md | Checklist | Historical | V2 decisions | Not current V4 gate. |
| DashboardV2UXBlueprint.md | UX Spec | Historical | V2 UX only | Use V4 specs instead. |
| DashboardV2UXReview.md | Review | Historical | V2 review | No V4 authority. |
| DashboardV2UXRevisionProposal.md | Proposal | Historical / Superseded | Older proposal | No current implementation claim. |
| DashboardUISpec.md | Design Spec | Partial / Historical | Current V3/V4 UIs partially follow or differ | Use latest V4 UX docs. |
| GoalFundingADRReview.md | ADR Review | Partial | Goal deposit/purchase code exists | Funding progression semantics may remain future. |
| GoalFundingADRRevisionProposal.md | Proposal | Historical | Older ADR proposal | Not implementation evidence. |
| GoalFundingDatabaseDesignADR.md | ADR | Partial / Pending | Goal and deposit entities/services exist, migration scope uncertain | Verify migration and funding state. |
| GoalFundingDomainModelADR.md | ADR | Partial | Goal, deposit and purchase code exists | Check full domain scope. |
| GoalFundingDomainModelADRReview.md | ADR Review | Partial | Goal deposit/purchase tests exist | Remaining funding rules need review. |
| GoalFundingImplementationPlan.md | Plan | Partial / Implemented | Goal deposit/purchase APIs/tests exist | Remaining future scope stays pending. |
| GoalFundingImplementationPlanReview.md | Review | Historical | Goal implementation review exists | Verify against current code. |
| GoalFundingImplementationReadinessReview.md | Readiness Review | Partial | Core goal backend exists | UI and full funding contract remain unresolved. |
| GoalFundingMigrationPlan.md | Migration Plan | Partial | Goal tables/migrations exist | Verify migration history matches ADR. |
| Goal_Pyramid_Specification.md | Design Spec | Partial / Historical | Goal UI/domain code exists | No full funding pyramid evidence. |

## 5. Core Feature / ADR / Architecture Documents

| Document | Type | Status | Evidence | Missing / Recommendation |
|---|---|---|---|---|
| Account Negative Balance Policy.md | Policy / Contract | Implemented | Account negative-balance API tests and entity policy exist | Keep current policy synchronized. |
| ADR-0001-SpendableAmount.md | ADR | Pending / Deferred | No Spendable Amount contract freeze or implementation | Do not treat as active scope. |
| ADR-0002-FinancialPrivacyMode.md | ADR | Partial / Implemented UI | `privacyDisplayStore` exists | Persisted privacy/server preference may differ from this ADR. |
| ADR-MultiLanguage-MultiCurrency.md | ADR | Partial | i18n and currency formatter exist | Currency architecture may need broader verification. |
| ADR-PrivacyDisplay.md | ADR | Implemented / Partial | Privacy store and masking exist | Confirm server/policy scope. |
| ADR-TransactionInputFlowV3.md | ADR | Implemented / Partial | V3 transaction bottom sheet exists | V4 quick/full flow remains phased. |
| ArchitectureReview.md | Architecture Review | Historical / Partial | Architecture and current modules exist | Reconcile with later V4 Clean Architecture. |
| CoreTransactionBudgetRadarSpec.md | Contract/Spec | Implemented / Partial | BudgetRadar controller/service/repository/tests exist | Verify current product scope. |
| Category_Reporting_Phase3_Frontend_Specification.md | Design Spec | Partial | Reporting UI placeholder and category data exist | Full report UI/API pending. |
| Category_Reporting_Phase3_Specification.md | Spec | Partial | Category breakdown/report repository exists | UI integration and contract freeze incomplete. |
| financial-allocation-domain-analysis.md | Analysis | Pending / Historical | Allocation exists in V4 Home monthly progress | Investment/savings semantics need freeze. |
| monthly-income-analysis.md | Analysis | Implemented / Partial | Monthly income calculation exists | Verify refund/custom period semantics. |
| monthly-income-phase3a-readiness.md | Readiness | Historical | Income logic exists | Reconcile with Summary frozen period rules. |
| monthly-income-transaction-design.md | Design | Implemented / Partial | Income transaction/domain code exists | Refund/reversal rules remain open. |
| phase2-goal-transaction-boundary.md | Domain Spec | Implemented / Partial | Goal deposit/purchase transfer logic exists | Remaining goal domain may be pending. |
| phase3-budget-radar-design.md | Design | Implemented | Budget radar UI/backend pieces exist | Verify V4 scope. |
| phase3-budget-radar-query-contract-spec.md | Contract | Implemented | Budget radar repository/query tests exist | Keep V3/legacy scope label. |
| phase3-budget-radar-read-model-spec.md | Contract | Implemented | Budget radar read model exists | Verify formula freeze. |
| phase3-budget-radar-spec.md | Spec | Implemented | Budget radar feature exists | Ongoing UI/V4 integration uncertain. |
| dashboard-budget-radar-phase3a.md | Phase Report | Implemented | Budget radar code/tests exist | Historical. |
| dashboard-budget-radar-phase3b-review.md | Review | Implemented / Historical | Review evidence exists | No current action. |
| dashboard-budget-radar-phase3c-decision.md | Decision | Implemented | Radar calculation decision exists | Verify formulas against current UI. |
| dashboard-budget-radar-phase4a-regression-review.md | Regression Review | Covered | Budget radar regression tests exist | Historical. |
| dashboard-budget-radar-phase4a-result.md | Result | Covered | Radar test/result evidence exists | Historical. |
| phase3a-manual-verification-report.md | Test Report | Covered / Historical | Manual verification report exists | Not a substitute for automated tests. |
| phase3b-e03-blocked-report.md | Blocked Report | Historical | It documents a blocked phase | Confirm blocker resolved or retain history. |
| TransactionSoftDeleteSpec.md | Contract | Implemented | Soft-delete entity/API/tests exist | None. |
| TransactionBottomSheetImplementationSpec.md | Implementation Spec | Implemented / Partial | V3 bottom sheet exists | V4 bottom sheet remains separate. |
| NullableContractAudit.md | Audit | Implemented / Historical | Nullable contract fixes/tests may exist | Re-audit after later DTO changes. |
| JWT_Authentication_Status_and_Next_Task.md | Status Report | Implemented / Partial | JWT auth code/tests exist | Keep as phase history. |
| JWT_Phase2_Final_修正版.md | Spec | Implemented / Historical | JWT configuration exists | Mark as historical. |
| JWT_Phase2_修正規格書.md | Spec | Implemented / Historical | JWT configuration exists | Mark as historical. |

## 6. Dashboard / Design Token / Localization Documents

| Document | Type | Status | Evidence | Missing / Recommendation |
|---|---|---|---|---|
| DashboardUISpec.md | Design Spec | Partial / Historical | V3/V4 UI components exist | Split V3 and V4 source status. |
| dashboard-design-token-review.md | Review | Partial / Implemented | CSS variables/theme files exist | Verify all pages use tokens. |
| dashboard-token-hardening-final-review.md | Review | Partial | Token hardening styles exist | Remaining hard-coded values may exist. |
| dashboard-token-migration-phase2a.md | Migration | Implemented / Partial | Token CSS exists | Verify coverage. |
| dashboard-token-migration-phase2b.md | Migration | Implemented / Partial | Token CSS exists | Verify coverage. |
| dashboard-token-migration-phase2c-review.md | Review | Partial | Migration review evidence exists | Remaining pages may remain. |
| design-token-phase1-fix.md | Fix Report | Implemented / Historical | Corresponding CSS changes likely exist | Verify git history or current CSS. |
| design-token-phase1-result.md | Result | Implemented / Historical | Corresponding CSS changes likely exist | Verify current usage. |
| global-token-migration-phase5-audit.md | Audit | Partial / Historical | Global token migration evidence exists | Re-run direct CSS audit if needed. |
| global-token-migration-phase5a-decision.md | Decision | Partial / Historical | Token decisions exist | No current implementation status claim. |
| global-token-migration-phase5b-result.md | Result | Partial / Historical | Migration result exists | Verify remaining hard-coded styles. |
| FrontendLocalizationImplementationPlan.md | Plan | Partial | i18n setup and locale JSON exist | Plan completeness unknown. |
| LocalizationCurrencyArchitectureReview.md | Architecture Review | Partial | i18n/currency formatters exist | Currency-domain scope needs product freeze. |
| LocalizationImplementationPlan.md | Plan | Partial | Locale files and i18n config exist | Verify all UI strings are localized. |
| ADR-MultiLanguage-MultiCurrency.md | ADR | Partial | i18n exists; currency mostly TWD formatter | Multi-currency business rules remain pending. |
| LifeDashboard UI 重構與核心功能整合實作計畫.md | Plan | Historical / Partial | UI and features exist incrementally | Do not treat whole plan as completed. |

## 7. Dashboard API / Report Documents

| Document | Type | Status | Evidence | Missing / Recommendation |
|---|---|---|---|---|
| phase4-dashboard-api-contract-spec.md | Contract | Historical / Partial | Legacy Dashboard controllers/read models exist | V4 Summary differs; keep scoped. |
| phase4-dashboard-application-service-spec.md | Service Spec | Historical / Partial | Dashboard services exist | Some specifications may be superseded. |
| phase5-dashboard-api-contract.md | Contract | Obsolete / Empty | File length is zero | No implementation evidence. |
| goal-deposit-dashboard-test-review.md | Test Review | Covered / Historical | Goal deposit API tests exist | Keep as regression evidence. |
| goal-progress-domain-review.md | Domain Review | Partial | Goal progress code exists | Funding/domain rules remain incomplete. |
| Category_Reporting_Phase3_Frontend_Specification.md | Frontend Spec | Partial | Reporting placeholders and components exist | Backend/frontend report contract incomplete. |
| Category_Reporting_Phase3_Specification.md | Spec | Partial | Category breakdown repository exists | Full category-report implementation pending. |

## 8. Top Implementation Risks

1. **Legacy vs V4 Summary confusion**
   - `DashboardSummaryApiContract.md` is V3-only.
   - `/api/dashboard/summary` now uses the frozen V4 three-field contract.
   - Legacy controller tests and frontend state had to be reclassified.

2. **Historical V3 route mock dependency**
   - At the 2026-11-27 audit date, `/dashboard-v3` was Mock-backed.
   - At that audit date, `/dashboard` used legacy or V3 data paths inconsistently.
   - Pre-cleanup V3 UI completion was not counted as backend API integration.

3. **Feature status staleness**
   - `DashboardV4FeatureImplementationStatus.md` predates Accounts/Categories/Summary implementation.
   - `DashboardV4ApiContractPlan.md` retains candidate language for implemented read APIs.

4. **V2 documents can be mistaken for current scope**
   - V2 docs describe a separate phase and future Goal Funding concepts.
   - They must not be treated as V4 implementation evidence.

5. **Goal/Report/Budget/Recurring pages remain partial**
   - UI skeletons and/or backend pieces exist.
   - There is no evidence sufficient to mark all of these as fully integrated.

6. **Frontend server-state rule consistency**
   - TanStack/V4 hooks exist for implemented Home/Transactions/Accounts/Categories/Summary.
   - Legacy Zustand stores remain in V3/Account/Transaction/Goal surfaces and should not be assumed to violate V4 until a specific V4 component imports them.

## 9. Consolidated Recommendation

The documentation set is useful as an implementation history, but it is not uniformly a source of truth.

Recommended source hierarchy:

1. Frozen API contracts and final phase reports.
2. Current V4 backend contract, where synchronized.
3. Domain decisions and freeze reviews.
4. Historical plan/spec/review documents for context only.
5. V2/V3 documents only with explicit legacy or version scope.

Immediate document updates needed:

- Refresh `DashboardV4FeatureImplementationStatus.md`.
- Reconcile `DashboardV4ApiContractPlan.md` with implemented Transactions, Accounts, Categories and Summary contracts.
- Add explicit V3/legacy labels to Dashboard Summary and V3 documentation.
- Add an implementation-status header to any Plan or Proposal file reused as current status.
- Do not update frozen Summary Contract or implementation files in this audit.

## 10. Test Coverage Audit

| Area | Status | Evidence |
|---|---|---|
| V4 Transactions | Covered | `V4TransactionApiTests.cs` |
| V4 Accounts | Covered | `V4AccountsApiTests.cs` |
| V4 Categories | Covered | `V4CategoriesApiTests.cs` |
| V4 Dashboard Summary | Covered | `DashboardSummaryApiTests.cs` plus controller integration tests |
| V4 Home | Covered / Partial | Home service and V4 tests exist |
| V4 Quick Create | Covered | QuickCreate tests in `V4TransactionApiTests.cs` |
| V3 Dashboard Summary | Covered | `DashboardV3SummaryApiTests.cs` |
| V3 Calendar | Covered / Partial / Historical | Calendar API tests exist; the frontend route was Mock-backed at the audit date, before V4 frontend cleanup |
| Budget Radar | Covered | Budget Radar service/query/API tests |
| Goal Deposit/Purchase | Covered | Goal deposit/purchase API tests |
| Account negative balance | Covered | Account API tests |
| Transaction soft delete | Covered | Soft-delete API tests |
| Reports | Missing / Partial | Report repository/tests exist, but frontend integration is incomplete |
| Recurring | Missing | No corresponding read/API implementation evidence |
| Settings | Missing / Partial | Preference and settings pieces exist, but full V4 contract/status is unresolved |
| Budget V4 | Missing | Planned or partial, not frozen |
| Goals V4 full UI/API | Missing / Partial | Backend goal code exists; V4 full UI contract remains pending |
