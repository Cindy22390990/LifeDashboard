# Copilot Handover

## 1. Project Phase

### Current feature

The project is currently implementing **Category Initialization / Onboarding**.

The active flow is:

```text
Authenticated User
  -> Query Onboarding Status
  -> Completed / NotRequired / InProgress / RetryableFailure
  -> Retry when allowed
  -> Category Template Copy
  -> Completed
```

The phase also includes a Frontend capability guard for Category-dependent Transaction mutations.

### Completed phases

- Category capability backend: `SupportsExpense` and `SupportsIncome`.
- Static Application Category Template catalog.
- Default templates are limited to `FOOD`, `TRANSPORT`, and `ENTERTAINMENT`.
- `SourceTemplateKey` migration and model support.
- Copy Service with stable source-key behavior.
- `UserOnboarding` Entity, enum, repository, mapping, and migration.
- Category Initialization Coordinator.
- Onboarding Orchestrator.
- Authenticated `OnboardingController` status/retry endpoints.
- DI registration for Provider, Copy Service, Onboarding Repository, Coordinator, and Orchestrator.
- Frontend Onboarding types, API service, Zustand store, authentication bootstrap, guard component, pending/failure pages.
- Frontend guard for full and quick Transaction create mutation hooks.
- BottomSheet handling for `CATEGORY_INITIALIZATION_PENDING` and `CATEGORY_INITIALIZATION_FAILED`.
- Error code support in `ApiError`.
- Focused Backend and Frontend tests for the onboarding components.

### Not completed

- No database migration has been applied.
- `IOnboardingOrchestrator` and Category status are implemented but are not yet integrated into the full login/navigation UX beyond bootstrap.
- Onboarding guard component exists but is not mounted in `AuthApp` routes.
- Backend Transaction mutation guard has not been implemented.
- Retry concurrency/optimistic database protection is not implemented.
- Retry audit/count is not implemented.
- Existing-User rollout migration logic is only designed, not implemented.
- Soft deletion/tombstone behavior for deleted default Categories is not implemented.
- Backend-specific ProblemDetails mapping for onboarding error codes is not complete.
- No update Transaction flow currently exists.
- No route-level Onboarding retry UI is integrated into the full application.
- No full test suite is being used as the final validation gate.

## 2. Architecture Decisions

### Onboarding flow

Authentication and product initialization remain separate:

- `AuthService` handles login/register/JWT only.
- `IOnboardingOrchestrator` is the status dispatcher.
- `ICategoryInitializationCoordinator` owns Category initialization status and Copy invocation.
- `ICategoryTemplateCopyService` creates user-owned Categories.
- Missing `UserOnboarding` is an explicit data anomaly, not auto-created by an Orchestrator or guard.

### Existing User policy

Existing Users are not automatically given Template defaults.

The migration path is expected to seed existing Users as `NotRequired`; it must not create Categories or infer `SourceTemplateKey` from names.

New/post-rollout Users use `InProgress` then `Completed` or `RetryableFailure`.

### Category Template and source

The catalog remains Application static.

Only:

- `FOOD`
- `TRANSPORT`
- `ENTERTAINMENT`

are approved for copy. `SHOPPING` and `SALARY` remain unresolved and are not copied.

Template provenance is stored in nullable `Category.SourceTemplateKey`.

Existing Categories remain source-null; no name-based backfill is allowed.

A copied Category is still User-owned and independent of the static Template.

### Category status enum

```text
NotRequired = 1
InProgress = 2
RetryableFailure = 3
Completed = 4
```

There is intentionally no `Skipped` status.

`InProgress` is execution/pending.
`RetryableFailure` is an explicit retry state.
`Completed` means initialization succeeded.
`NotRequired` identifies an excluded/legacy user cohort.

### Retry API

Recommended route:

```http
POST /api/onboarding/retry
```

Only `RetryableFailure` is explicitly retryable.

`Completed` and `NotRequired` return not-applicable.
`InProgress` rejects re-entry.
Missing/invalid state is a data anomaly.

The API is delegated to `IOnboardingOrchestrator`, not to `AuthController` or Copy Service.

### Frontend state

Onboarding state belongs in a dedicated `onboardingStore`, not `authStore`.

The flow is:

```text
Auth token
  -> Authenticated bootstrap
  -> GET /api/onboarding/status
  -> OnboardingStore
  -> Capability guard
  -> Transaction mutation
```

Loading status sets `initialized=false`.
Retry does not immediately set `initialized=true`.
Success requires a status reload.

### Route guard strategy

`RequireAuth` remains authentication-only.

`RequireCategoryInitialization` remains a capability guard.

Do not mount it at App root or around `DashboardShell`.

The preferred placement is:

- Transaction create/quick-create UI or mutation handler;
- future Category assignment update mutation;
- future Template copy UI.

Transaction read/list/delete, Dashboard, Reports, Accounts, Settings, Profile, and Category CRUD should not be globally blocked.

Transfer transactions should not use Category initialization guard.

### Explicitly not changed

The implementation intentionally does not:

- add onboarding fields to `authStore`;
- modify `RequireAuth`;
- modify Login/Register or `AuthController`;
- modify Category Entity update semantics beyond source-key migration/factory needed earlier;
- modify `CategoryTemplateProvider` or Copy rules;
- add update Transaction flow;
- add migration execution or database update;
- mount the capability guard in current routes;
- add route-level onboarding retry UI;
- automatically retry from a mutation;
- infer Category source by name.

## 3. Backend Status

### Completed backend files

#### Category Templates

- `LifeDashboard.Application/CategoryTemplates/CategoryTemplate.cs`
- `LifeDashboard.Application/CategoryTemplates/ICategoryTemplateProvider.cs`
- `LifeDashboard.Application/CategoryTemplates/CategoryTemplateProvider.cs`
- `LifeDashboard.Application/CategoryTemplates/ICategoryTemplateCopyService.cs`
- `LifeDashboard.Application/CategoryTemplates/CategoryTemplateCopyService.cs`

Responsibilities:

- static catalog;
- stable keys;
- approved default filter;
- copy eligible templates into User-owned Categories;
- set `SourceTemplateKey`;
- avoid duplicate source-key copies.

#### Category Initialization

- `LifeDashboard.Application/CategoryInitialization/ICategoryInitializationCoordinator.cs`
- `LifeDashboard.Application/CategoryInitialization/CategoryInitializationCoordinator.cs`

Responsibilities:

- read `UserOnboarding`;
- delegate Copy for `InProgress`/`RetryableFailure`;
- mark `RetryableFailure` or `Completed`;
- rethrow Copy exceptions.

#### Onboarding

- `LifeDashboard.Application/Onboarding/IOnboardingOrchestrator.cs`
- `LifeDashboard.Application/Onboarding/OnboardingOrchestrator.cs`
- `LifeDashboard.Api/Controllers/OnboardingController.cs`

Responsibilities:

- status dispatch;
- status response;
- retry dispatch;
- no direct Copy or Category mutation;
- no record creation for missing onboarding state.

#### Persistence

- `LifeDashboard.Domain/Enums/CategoryInitializationStatus.cs`
- `LifeDashboard.Domain/Entities/UserOnboarding.cs`
- `LifeDashboard.Application/Repositories/Interfaces/IUserOnboardingRepository.cs`
- `LifeDashboard.Infrastructure/Repositories/UserOnboardingRepository.cs`
- `LifeDashboard.Infrastructure/Data/LifeDashboardDbContext.cs`
- `LifeDashboard.Infrastructure/Migrations/20261203010719_AddUserOnboarding.cs`
- `LifeDashboard.Infrastructure/Migrations/20261203010719_AddUserOnboarding.Designer.cs`
- `LifeDashboard.Infrastructure/Migrations/LifeDashboardDbContextModelSnapshot.cs`

Responsibilities:

- one-to-one per-User onboarding state;
- unique `UserId`;
- status and catalog version;
- timestamps;
- existing Users `NotRequired` migration seed.

#### Category source and capability

- `LifeDashboard.Domain/Entities/Category.cs`
- `LifeDashboard.Infrastructure/Migrations/20261202091628_AddCategorySourceTemplateKey.cs`
- `LifeDashboard.Infrastructure/Migrations/20261202091628_AddCategorySourceTemplateKey.Designer.cs`
- `LifeDashboard.Infrastructure/Migrations/20261202054003_AddCategoryCapability.cs`
- relevant Category DTO/read/projection/reader/service files.

Responsibilities:

- nullable `SourceTemplateKey`;
- SupportsExpense/SupportsIncome read/write;
- no existing Category name-based source inference.

#### API endpoints

```http
GET /api/onboarding/status
POST /api/onboarding/retry
```

Both are in `OnboardingController`.

Both use JWT-derived `UserId` through `User.GetUserId()`.

No request body is required for Retry.

### DI completed

Registered in `LifeDashboard.Api/Program.cs`:

- `ICategoryTemplateProvider`
- `ICategoryTemplateCopyService`
- `IUserOnboardingRepository`
- `ICategoryInitializationCoordinator`
- `IOnboardingOrchestrator`

Lifetime:

- Template Provider Singleton
- Copy Service/Coordinator/Orchestrator/Repository Scoped

### Backend tests

- `CategoryTemplateProviderTests`
- `CategoryTemplateCopyServiceTests`
- `CategoryInitializationCoordinatorTests`
- `OnboardingOrchestratorTests`
- `OnboardingControllerTests`
- `OnboardingStatusControllerTests`

### Backend build

- Infrastructure Release build: success, 0 warnings, 0 errors.
- API Release build: success, 0 warnings, 0 errors.
- Application Release build: success, 0 warnings, 0 errors.

### Backend tests executed

- `CategoryTemplateCopyServiceTests`: 3 passed at latest run.
- `CategoryTemplateProviderTests`: 8 passed earlier.
- `CategoryInitializationCoordinatorTests`: 6 passed.
- `OnboardingOrchestratorTests`: 6 passed.
- `OnboardingControllerTests`: 3 passed.
- `OnboardingStatusControllerTests`: 4 passed.

### Backend not completed

- Apply migrations.
- Add transaction mutation guard on Backend.
- Add onboarding-specific ProblemDetails/error-code mapping.
- Add concurrency protection and source-key uniqueness.
- Add soft delete/tombstone or per-template deletion ledger.
- Implement existing-User migration seed precisely at rollout.
- Implement first-login missing-record repair.
- Add retry audit/count if required.
- Implement Update Transaction flow, only if explicitly requested later.

Do not modify `AuthService`, `AuthController`, Copy Service, or Coordinator merely to add API UX.

## 4. Frontend Status

### Completed frontend files

#### Onboarding API

- `LifeDashboard.Web/src/domain/onboarding.ts`
- `LifeDashboard.Web/src/infrastructure/api/onboardingApi.ts`

#### Onboarding store

- `LifeDashboard.Web/src/application/stores/onboardingStore.ts`
- `LifeDashboard.Web/src/application/stores/onboardingStore.test.ts`

Store fields:

- `status`
- `initialized`
- `canRetry`
- `isLoading`
- `error`

Actions:

- `loadStatus`
- `retryInitialization`
- `reset`

#### Auth bootstrap

- `LifeDashboard.Web/src/application/bootstrap/onboardingBootstrap.ts`
- `LifeDashboard.Web/src/application/bootstrap/useAuthenticatedOnboardingBootstrap.ts`
- `LifeDashboard.Web/src/application/bootstrap/onboardingBootstrap.test.ts`
- mount in `LifeDashboard.Web/src/AuthApp.tsx`

It only loads status for authenticated users and resets on logout/unauthenticated transition.

It does not modify `authStore` or `RequireAuth`.

#### Capability guard

- `LifeDashboard.Web/src/presentation/guards/RequireCategoryInitialization.tsx`
- `LifeDashboard.Web/src/presentation/guards/RequireCategoryInitialization.test.tsx`
- `LifeDashboard.Web/src/presentation/pages/onboarding/OnboardingPendingPage.tsx`
- `LifeDashboard.Web/src/presentation/pages/onboarding/OnboardingFailurePage.tsx`

The guard is implemented but not mounted in `AuthApp`.

States:

- Completed: allow
- NotRequired: allow
- InProgress: pending page
- RetryableFailure: failure page plus Retry

#### Transaction mutation guard

- `LifeDashboard.Web/src/hooks/dashboardV4/useCreateTransactionMutation.ts`
- `LifeDashboard.Web/src/hooks/dashboardV4/useQuickCreateTransactionMutation.ts`
- `LifeDashboard.Web/src/hooks/dashboardV4/useCreateTransactionMutation.test.ts`
- `LifeDashboard.Web/src/hooks/dashboardV4/useQuickCreateTransactionMutation.test.ts`

They block mutation in pending/loading and RetryableFailure states.

Completed and NotRequired allow API calls.

They do not call retry and do not mutate onboarding state.

#### BottomSheet integration

- `LifeDashboard.Web/src/presentation/components/dashboard-v4/common/TransactionBottomSheet.tsx`
- `LifeDashboard.Web/src/presentation/components/dashboard-v4/common/TransactionBottomSheet.test.tsx`

BottomSheet:

- maps pending/failure error codes;
- hides generic transaction error for initialization errors;
- renders pending/failure messages;
- failure state provides retry action;
- retry success does not resubmit Transaction.

#### Error contract

`LifeDashboard.Web/src/api/dashboardV4/apiError.ts` now exposes:

- `CATEGORY_INITIALIZATION_PENDING`
- `CATEGORY_INITIALIZATION_FAILED`
- optional `code` and `errorCode` parsing.

### Frontend flow

```text
AuthStore token/login
  -> AuthApp authenticated bootstrap hook
  -> useOnboardingStore.loadStatus()
  -> GET /api/onboarding/status
  -> Completed / NotRequired / InProgress / RetryableFailure
  -> Store
  -> Capability guard (ready for route/action mount)
  -> Transaction mutation guard
  -> POST /api/transactions or /quick
```

Retry flow:

```text
RetryableFailure
  -> POST /api/onboarding/retry
  -> Store reloadStatus
  -> Completed
  -> User re-submits Transaction manually
```

### Frontend tests

- `onboarding` filter:
  - 2 test files passed, 8 tests passed.
- `useCreateTransactionMutation` + `useQuickCreateTransactionMutation`:
  - 2 test files passed, 8 tests passed.
- `TransactionBottomSheet`:
  - 1 test file passed, 4 tests passed.
- Guard tests:
  - 5 tests passed in the earlier combined run.

No full frontend suite was used.

## 5. Testing Status

### Backend tests

| Target | Result |
|---|---:|
| CategoryTemplateCopyServiceTests | 3 passed |
| CategoryTemplateProviderTests | 8 passed |
| CategoryInitializationCoordinatorTests | 6 passed |
| OnboardingOrchestratorTests | 6 passed |
| OnboardingControllerTests | 3 passed |
| OnboardingStatusControllerTests | 4 passed |

Infrastructure/Application/API Release builds succeeded.

### Frontend tests

Current Vitest package uses:

```bash
npm test -- onboarding
npm test -- useCreateTransactionMutation useQuickCreateTransactionMutation
npm test -- TransactionBottomSheet
```

Latest targeted BottomSheet run:

- 1 file passed
- 4 tests passed

Latest combined mutation run:

- 2 files passed
- 8 tests passed

Latest onboarding/base run:

- 2 files passed
- 8 tests passed

No full frontend suite is validated.

## 6. Current Git Status

- Branch: `main`
- Working tree: clean
- No pending unstaged/staged changes
- Latest commit: `f7c0ea6 feat: add onboarding initialization retry flow and category guards`

The relevant implementation is already committed in that commit, with the broader Category capability and Dashboard V4 changes listed in its commit scope.

No extra handover file existed before this document.

Before committing future work, verify only the intended scope:

- Backend API/domain
- Frontend Onboarding feature
- tests
- design documents

Do not bundle unrelated Dashboard V4 UI changes unless intentional.

## 7. Next Recommended Steps

### Step 1: Validate persistence and migration

- Review/applied migration `AddUserOnboarding`.
- Apply migrations only after data review.
- Verify existing-User backfill status `NotRequired`.
- Verify `SourceTemplateKey` migration nullable/no-backfill behavior.
- Do not apply migrations in local feature validation unless explicitly approved.

### Step 2: Complete API/error contracts

- Add backend ProblemDetails/error-code mapping for onboarding states.
- Decide `RetryableFailure` HTTP status: `409` or `503`.
- Map missing/invalid onboarding state to sanitized responses.
- Ensure guard and retry responses share error codes.

### Step 3: Implement guarded integration

Priority:

1. Mount capability guard only around Transaction create/action UI if product UX requires it.
2. Keep Backend mutation guard authoritative.
3. Keep read routes and Category CRUD unblocked.
4. Integrate status bootstrap into the intended app shell if not already sufficient.
5. Add concurrency/source-key uniqueness tests and implementation.

Do not start a Transaction Update flow.
Do not add Budget/Radar/Preference initialization in this phase.

## 8. Important Rules for the Next Copilot

- Do not modify `AuthStore`.
- Do not add onboarding fields to authentication state.
- Do not modify `RequireAuth` identity semantics.
- Do not mount Category guard at App root or around `DashboardShell`.
- Keep status and capability guards in separate stores/components.
- Do not auto-retry initialization inside a Transaction mutation.
- Do not call retry during mutation submission.
- Do not infer Category source or existing User categories by name.
- Do not create a migration or database update unless explicitly requested.
- Do not assume an Update Transaction flow exists.
- Do not auto-create missing `UserOnboarding`.
- Do not hide independent Dashboard/Report/Account/Profile reads.
- Do not run the full frontend test suite unless explicitly asked.
- Preserve `SourceTemplateKey` and no-backfill migration behavior.
- Do not expose raw Repository or SQL errors to the Frontend.
