# Authenticated Onboarding Integration Design

## Purpose

This document defines how authentication and Category initialization remain separate in the future Application/API pipeline.

It follows:

- [Category Initialization Trigger Decision.md](./Category%20Initialization%20Trigger%20Decision.md)
- [Category Initialization Coordinator Design.md](./Category%20Initialization%20Coordinator%20Design.md)
- [Category Initialization Persistence Decision.md](./Category%20Initialization%20Persistence%20Decision.md)
- [Existing User Initialization Policy.md](./Existing%20User%20Initialization%20Policy.md)

No API, Controller, AuthService, Frontend, Repository, migration, or Entity behavior is implemented by this document.

## 1. Login to Home Sequence

```text
User submits Login
        |
        v
AuthController calls IAuthService.LoginAsync
        |
        v
AuthService validates User credentials
        |
        v
JwtTokenGenerator creates JWT containing UserId
        |
        v
Login API returns LoginResponse with JWT
        |
        v
Client stores JWT and sends Authorization: Bearer
        |
        v
ASP.NET authentication middleware validates JWT
        |
        v
Authenticated Principal contains UserId
        |
        v
Client enters first-login onboarding or Home load
        |
        v
Authenticated Onboarding Pipeline calls IOnboardingOrchestrator.EnsureInitializedAsync(UserId)
        |
        v
OnboardingOrchestrator reads UserOnboarding
        |
        +-- NotRequired --> no initialization; continue
        |
        +-- Completed --> no initialization; continue
        |
        +-- InProgress
        |       |
        |       v
        +-- RetryableFailure
                |
                v
        ICategoryInitializationCoordinator.InitializeAsync(UserId)
                |
                v
        ICategoryTemplateCopyService copies approved Templates
                |
                +-- success --> Coordinator persists Completed
                |
                +-- failure --> Coordinator persists RetryableFailure; rethrow
        |
        v
Onboarding status is returned to authenticated Home flow
        |
        v
Home / other independent APIs
```

The Login request itself ends after credential validation and JWT creation. It does not run Category initialization.

The Onboarding Pipeline should run after authentication and before Category-dependent business APIs. It should not be a side effect of `AuthService.LoginAsync`.

## 2. AuthService Boundary

`AuthService` remains responsible for:

- Register
- Login
- password verification
- JWT generation for successful authentication

`AuthService` must not:

- read or create `UserOnboarding`
- call `IOnboardingOrchestrator`
- call `ICategoryInitializationCoordinator`
- call `ICategoryTemplateCopyService`
- create Categories
- initialize Budget, Radar, Preferences, or other products

The boundary is intentional:

- Authentication can succeed even if product initialization fails.
- Registration does not become coupled to Category persistence.
- Repeated login should not copy Categories.
- Authentication can be replaced or extended without carrying product setup rules.

The JWT remains an authentication artifact. It must not encode Category initialization status or act as onboarding state.

## 3. OnboardingOrchestrator Boundary

`IOnboardingOrchestrator.EnsureInitializedAsync(userId)` is the application entry for overall onboarding.

It may:

- read `UserOnboarding`
- inspect `CategoryInitializationStatus`
- short-circuit `NotRequired` and `Completed`
- delegate `InProgress` and `RetryableFailure` to `ICategoryInitializationCoordinator`
- return or rethrow initialization failure

It must not:

- implement missing-record repair
- create or update `UserOnboarding`
- create or update Categories
- call Category Template Provider directly
- read or write Transactions
- inspect category names or infer `SourceTemplateKey`

Missing `UserOnboarding` is an explicit error or a separate rollout-cohort repair flow. It is not an instruction for the Orchestrator to guess and create state.

## 4. CategoryInitializationCoordinator Boundary

`ICategoryInitializationCoordinator.InitializeAsync(userId)` owns only Category initialization orchestration.

It may:

- read the existing `UserOnboarding`
- call `CategoryTemplateCopyService`
- set `InProgress`, `RetryableFailure`, or `Completed`
- set `CategoryCatalogVersion`
- set `CompletedAtUtc`
- preserve and rethrow Copy failures

It must not:

- validate credentials
- generate or inspect JWT
- write Login/Register state
- read a Controller request body for User identity
- contain Frontend behavior
- create direct Category policy based on display names

The Copy Service remains responsible for creating user-owned Template Categories and writing `SourceTemplateKey`.

## 5. Authenticated API Integration

Recommended conceptual pipeline:

```text
Incoming HTTP Request
        ↓
JWT Authentication Middleware
        ↓
Authenticated Principal / UserId
        ↓
Onboarding Orchestrator
        ↓
Business API / Controller
        ↓
Domain/Application Service
```

The preferred integration is a pipeline/middleware or explicit orchestrator call from the authenticated application entry, not:

```text
CategoryController
        ↓
CategoryTemplateCopyService
```

or:

```text
TransactionController
        ↓
Category copy logic
```

The pipeline should be responsible for initialization status, but normal business Controllers should remain unaware of whether the user came through onboarding unless they need to enforce a Category-dependent capability.

## 6. Retry Flow

Recommended retry sequence:

```text
Login succeeds
        ↓
JWT issued
        ↓
Orchestrator reads RetryableFailure
        ↓
Orchestrator calls CategoryInitializationCoordinator
        ↓
Coordinator pins/retains catalog version
        ↓
Copy succeeds
        ↓
Coordinator marks Completed
        ↓
Onboarding retry flow continues
```

Retry is Application/Onboarding behavior, not Login or Register behavior.

The retry location should be:

- first authenticated onboarding request;
- an explicit onboarding retry endpoint/action, if a client needs a separate user action; or
- the next explicitly authenticated onboarding call.

It should not rerun registration or silently retry on every ordinary API request. Retry can be repeated by the Onboarding Pipeline only while status is `InProgress` or `RetryableFailure`.

If the Copy partially creates Categories and the final copy save succeeds, retries rely on `SourceTemplateKey` to skip existing copies. Category names must not be used to detect duplicates.

## 7. Failure Handling

### Login

When Category copy fails:

- Login has already succeeded.
- The JWT remains valid.
- Authentication should not be revoked or failed again.
- The Onboarding status becomes `RetryableFailure`.

The failure must not be converted into an authentication exception.

### Home

Home should be shown with an explicit degraded/retry state if the Frontend is intended to present onboarding.

The Home API itself may remain available for data that does not depend on initialized Categories.

### Blocked APIs

APIs that require a usable default Category set may be blocked or return a retry-required status until initialization succeeds, for example:

- Category-dependent Transaction creation;
- a user flow that assumes one of the approved default copies exists.

The exact HTTP status/response contract is still open and is not specified here.

### Available APIs

Unrelated authenticated APIs can remain usable, such as:

- account reads;
- authentication/profile reads;
- dashboard data that is already available;
- custom Category creation, if allowed by the existing Category contract.

This is consistent with the existing Trigger Decision: authentication remains intact and only Category-dependent work is withheld or clearly degraded.

### Copy failure persistence

The Category Coordinator must:

1. mark `RetryableFailure`;
2. save that status before rethrowing;
3. preserve the original Copy exception for diagnostics and UI mapping.

The Orchestrator must not catch or swallow it.

## 8. Future Extension

Add an independent initialization Coordinator for each future domain rather than expanding `AuthService` or `OnboardingOrchestrator` with domain logic.

Examples:

```text
IBudgetInitializationCoordinator
IRadarInitializationCoordinator
IPreferenceInitializationCoordinator
```

The top-level `IOnboardingOrchestrator` can read state for each feature and delegate in a defined order. It remains the dispatcher and must not implement Budget, Radar, or Preference persistence itself.

Recommended pattern:

```text
OnboardingOrchestrator
    ├── CategoryInitializationCoordinator
    ├── BudgetInitializationCoordinator
    ├── RadarInitializationCoordinator
    └── PreferenceInitializationCoordinator
```

Each future Coordinator should:

- own a single initialization use case;
- persist its own status or a shared onboarding step if later approved;
- be independently retryable;
- not depend on Login/JWT;
- not be called from `AuthService`;
- not let one feature failure silently mark unrelated features completed.

`CategoryInitializationStatus` remains category-specific. It should not become a generic status for unrelated domains unless a future design intentionally expands the model.

## 9. Decision

### Confirmed Decisions

- Login and JWT generation remain in AuthService.
- Login success does not perform Category copying.
- Onboarding runs after authentication in a separate Application pipeline/flow.
- `IOnboardingOrchestrator` is a status dispatcher, not a Repository or domain mutation layer.
- `ICategoryInitializationCoordinator` owns only Category initialization status and Copy invocation.
- Missing `UserOnboarding` is not created by the Orchestrator or Coordinator.
- `NotRequired` and `Completed` short-circuit initialization.
- `InProgress` and `RetryableFailure` delegate to Category Coordinator.
- Copy failure does not invalidate Login/JWT.
- Existing Users remain `NotRequired` unless explicitly opted into initialization.
- Existing Categories are never classified or completed by name matching.

### Open Questions

- Whether onboarding runs in middleware automatically for every authenticated request or only for a dedicated first-login/Home entry.
- Exact HTTP status and frontend contract for copy failure or retry-required state.
- Which non-Category APIs are explicitly blocked while initialization is incomplete.
- Whether missing `UserOnboarding` repair belongs in an authenticated application bootstrap or a separate recovery task.
- Whether soft deletion or physical deletion is used for deleted default Categories.

### Future Tasks

1. Decide the authenticated entry point for `EnsureInitializedAsync`.
2. Add an API/status contract if the Frontend needs explicit onboarding progress and retry.
3. Add scoped DI registration for `IOnboardingOrchestrator` if it is not already composition-ready.
4. Implement authenticated middleware or an explicit first-login orchestrator call.
5. Define category-dependent API gating and retry-required response behavior.
6. Add failure/diagnostic logging without exposing sensitive state or raw infrastructure exceptions.
7. Extend the pipeline with future Budget/Radar/Preference Coordinators only when their persistence models are approved.
