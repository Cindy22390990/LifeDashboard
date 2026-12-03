# Onboarding API Implementation Plan

## Purpose

This plan describes the future implementation of an authenticated Onboarding retry API.

It does not implement the API or change any existing contract.

The plan follows:

- [Category Initialization Retry API Design.md](./Category%20Initialization%20Retry%20API%20Design.md)
- [Authenticated Onboarding Integration Design.md](./Authenticated%20Onboarding%20Integration%20Design.md)
- [Category Initialization Guard Design.md](./Category%20Initialization%20Guard%20Design.md)

## 1. Controller Location Decision

### Option A — Add `OnboardingController`

Example route:

```text
/api/onboarding
```

**Responsibility**

The Controller is presentation-only:

- authenticate the request;
- obtain `UserId` from claims;
- call `IOnboardingOrchestrator`;
- map success or initialization exceptions to HTTP responses.

It does not call `ICategoryInitializationCoordinator`, `ICategoryTemplateCopyService`, or Repository implementations.

**Authentication boundary**

The Controller and API route are authorized. Authentication remains in ASP.NET JWT middleware. It does not contain Login or JWT creation.

**Future extension**

Strongest option. The controller can expose shared onboarding status/retry operations and dispatch future Budget, Preference, and Radar Coordinators through `IOnboardingOrchestrator`.

**Clean Architecture**

Best fit for this feature: Onboarding is a separate Application use case, not authentication or profile behavior.

### Option B — Add retry to `AuthController`

**Responsibility**

AuthController would mix credential/JWT operations with product initialization.

**Authentication boundary**

Retry requires an already-authenticated request, unlike Login and Register.

**Future extension**

Weak. Budget/Preference/Radar retry would continue to expand an authentication controller.

**Clean Architecture**

Poor fit.

### Option C — Add retry to `UserController`

**Responsibility**

UserController is profile/account identity presentation.

**Authentication boundary**

It is already authenticated, so it can derive `UserId`.

**Future extension**

Moderate, but profile and onboarding lifecycle are distinct concerns.

**Clean Architecture**

Less appropriate than a dedicated OnboardingController.

### Recommendation

Create a dedicated `OnboardingController`.

It keeps Login/Register out of retry and keeps User/Profile APIs independent. Future onboarding features share one route group and Application Orchestrator.

## 2. Endpoint Design

### Route

```http
POST /api/onboarding/retry
Authorization: Bearer <token>
```

No client-provided User ID.

### Request DTO

For the initial synchronous implementation, use an empty request and no body DTO:

```csharp
// No request DTO
```

Future generic retry can add an optional feature list, but it should not be added now.

### Success response DTO

Conceptual shape:

```csharp
public sealed class OnboardingRetryResponseDto
{
    public string Status { get; init; } = "Completed";
    public string CategoryInitializationStatus { get; init; } = "Completed";
    public bool Retryable { get; init; }
}
```

JSON:

```json
{
  "status": "Completed",
  "categoryInitializationStatus": "Completed",
  "retryable": false
}
```

### Not-allowed and retry-failure DTO

Conceptual Problem/response shape:

```json
{
  "errorCode": "CATEGORY_INITIALIZATION_IN_PROGRESS",
  "message": "分類初始化正在執行中。",
  "status": "InProgress",
  "retryable": false
}
```

Copy failure:

```json
{
  "errorCode": "CATEGORY_INITIALIZATION_RETRY_FAILED",
  "message": "分類初始化重試失敗，請稍後再試。",
  "status": "RetryableFailure",
  "retryable": true
}
```

Existing `V4ProblemDetailsExceptionHandler` can remain responsible for generic ProblemDetails. Onboarding-specific mapping should add an explicit Application exception category and `errorCode` extension rather than returning raw exception messages.

### HTTP statuses

| Outcome | Status |
|---|---|
| Retry succeeded | `200 OK` |
| Completed/not allowed | `409 Conflict` |
| NotRequired/not applicable | `409 Conflict` |
| InProgress/re-entry | `409 Conflict` |
| Copy/repository transient failure | `503 Service Unavailable` or `409 Conflict` |
| Missing/invalid UserOnboarding | `500 Internal Server Error` |
| Missing/invalid JWT | `401 Unauthorized` |

No `202 Accepted` is required for the current synchronous copy batch.

## 3. Application Flow

```text
OnboardingController
        |
        v
IOnboardingOrchestrator.EnsureInitializedAsync(userId)
        |
        v
OnboardingOrchestrator
  - reads UserOnboarding through repository
  - short-circuits Completed/NotRequired
  - delegates InProgress/RetryableFailure
        |
        v
ICategoryInitializationCoordinator.InitializeAsync(userId)
        |
        v
CategoryInitializationCoordinator
  - validates existing state
  - pins/retains catalog version
  - calls Copy
  - persists InProgress/RetryableFailure/Completed
        |
        v
ICategoryTemplateCopyService.CopyDefaultCategoriesAsync(userId)
        |
        v
IUserOnboardingRepository
  - read/save UserOnboarding
```

### Controller responsibility

- enforce `[Authorize]`;
- extract `UserId`;
- invoke Orchestrator;
- return success DTO or error mapping.

### Orchestrator responsibility

- status dispatch;
- no Category creation;
- no Repository save;
- no JWT handling.

### Category Coordinator responsibility

- Category retry status lifecycle;
- Copy invocation;
- state transition to failure/completion.

### Copy Service responsibility

- static Template read;
- only approved Template keys;
- user-owned Category creation;
- `SourceTemplateKey`;
- name-independent duplication prevention.

### Repository responsibility

- read/save `UserOnboarding`;
- no copy state or Category construction.

## 4. Error Handling

| Failure | HTTP | Error Code | Message | Frontend Action |
|---|---:|---|---|---|
| `UserOnboarding` missing | `500` | `ONBOARDING_STATE_NOT_FOUND` | 無法取得初始化狀態。 | Stop retry, show data anomaly/support action, do not create record. |
| Status `Completed` | `409` | `CATEGORY_INITIALIZATION_NOT_ALLOWED` | 分類初始化已完成。 | Close retry UI and reload/onboard complete state. |
| Status `NotRequired` | `409` | `CATEGORY_INITIALIZATION_NOT_ALLOWED` | 此帳戶不需要分類初始化。 | Close retry UI and continue. |
| Status `InProgress` | `409` | `CATEGORY_INITIALIZATION_IN_PROGRESS` | 分類初始化正在執行中。 | Show waiting state and poll or wait. |
| Unknown status | `500` | `ONBOARDING_STATE_INVALID` | 初始化狀態異常。 | Stop retry and show support/data anomaly. |
| Copy failure | `503` or `409` | `CATEGORY_INITIALIZATION_RETRY_FAILED` | 分類初始化重試失敗，請稍後再試。 | Keep retry button, state becomes RetryableFailure. |
| Repository read/save failure | `503` or `500` | `ONBOARDING_REPOSITORY_ERROR` | 無法讀取或儲存初始化狀態。 | Show retry after infrastructure recovery. |
| Timeout | `503` | `ONBOARDING_RETRY_TIMEOUT` | 初始化重試逾時。 | Allow retry, remain source-key idempotent. |
| Unexpected exception | `500` | `ONBOARDING_RETRY_UNEXPECTED_ERROR` | 發生未預期錯誤。 | Show generic error and log correlation ID. |

Messages should not expose SQL details or repository exceptions.

## 5. DI Requirements

### Already completed

The API composition currently registers:

- `ICategoryTemplateProvider` Singleton;
- `ICategoryTemplateCopyService` Scoped;
- `IUserOnboardingRepository` Scoped;
- `ICategoryInitializationCoordinator` Scoped.

### Still missing

- `IOnboardingOrchestrator` / `OnboardingOrchestrator` is not currently registered.
- `OnboardingController` is not added.
- Any Onboarding-specific Application exception/ProblemDetails mapping is not implemented.

### Future position

In `Program.cs`, when implementation begins:

- register `IOnboardingOrchestrator` as Scoped;
- inject it into `OnboardingController`;
- do not register it as Singleton;
- do not add AuthService dependencies to onboarding classes.

No Onboarding DI change is included in this document.

## 6. Frontend Contract

### Login

After Login succeeds:

1. store JWT;
2. fetch authenticated onboarding status or enter a dedicated onboarding/Home bootstrap;
3. display one of:
   - `Completed`/`NotRequired`: continue to Home;
   - `InProgress`: show initialization progress;
   - `RetryableFailure`: show retry UI;
   - missing/invalid: show a data anomaly state.

### Retry button

Show Retry only for `RetryableFailure`.

Do not show:

- Retry for `Completed`;
- Retry for `NotRequired`;
- Retry for `InProgress`.

### Retry success

After `200 OK`:

1. set local onboarding state to `Completed`;
2. refresh Category queries;
3. clear retry UI;
4. continue to Home or the guarded Category-dependent operation.

### Retry failure

After `503` or `409` retry failure:

1. keep `RetryableFailure`;
2. show sanitized message;
3. keep Retry available;
4. do not clear existing Category reads or JWT.

## 7. Future Extension

Future initialization types can share `/api/onboarding/retry`:

- Category
- Budget
- Preference
- Radar

The route should not contain feature names in the Request. The Orchestrator dispatches pending/retryable Coordinators.

The response may later include feature status:

```json
{
  "status": "RetryableFailure",
  "pendingFeatures": ["Category", "Budget"],
  "retryableFeatures": ["Category"]
}
```

Each future feature retains:

- independent status;
- independent retry policy;
- independent error code;
- independent Coordinator.

Do not mark all onboarding completed because one feature succeeded.

## 8. Implementation Order

### Phase 1 — Backend API

1. Add Application/Domain onboarding exceptions and response mapping.
2. Register `IOnboardingOrchestrator`.
3. Add `OnboardingController` with `[Authorize]`.
4. Implement `POST /api/onboarding/retry`.
5. Map missing/in-progress/completed/failure states.
6. Add focused API/Application tests.

Do not modify AuthService or add retry logic to Login/Register.

### Phase 2 — Frontend Integration

1. Add onboarding status handling after Login.
2. Add Retry button for `RetryableFailure`.
3. Refresh Category queries after success.
4. Map error codes to UI states.
5. Keep Login/JWT unchanged.

### Phase 3 — Guard Enforcement

1. Add a Category initialization guard to Transaction create/write paths.
2. Keep read APIs and independent account/profile APIs unblocked.
3. Map guard exceptions to the same onboarding error codes.
4. Verify existing `NotRequired` Users are allowed.
5. Verify missing `UserOnboarding` is a data anomaly.

## 9. Confirmed Decisions

- Use a dedicated `OnboardingController`.
- Use `POST /api/onboarding/retry`.
- No Request body or client UserId.
- Controller delegates to `IOnboardingOrchestrator`.
- Controller does not call Repository or Copy Service.
- Only `RetryableFailure` is retryable.
- `Completed`/`NotRequired` are not retried.
- `InProgress` rejects re-entry.
- Missing state is a data anomaly.
- Retry success synchronously marks the Category feature Completed.
- Future initialization features share one route but remain independently stateful.

## 10. Open Questions

- Should Retry failure return `409` or `503`.
- Is a status-only bootstrap API needed before showing Retry.
- Should Retry be synchronous or support `202 Accepted` later.
- Which repository timeout policy should be returned to the client.
- Which UI details distinguish Copy failure from repository outage.
- Whether route metadata/Authorization policy should be added for guarded APIs.

## 11. Future Tasks

1. Implement only the Backend API in Phase 1.
2. Define exact ProblemDetails/error-code schema.
3. Add DI for `IOnboardingOrchestrator`.
4. Implement Frontend status/retry contract.
5. Apply Category guard to Transaction write paths.
6. Add Budget/Preference/Radar Coordinators only after their own status models are approved.
