# Category Initialization Guard Design

## Purpose

This document defines a future guard for Category initialization before Category-dependent authenticated APIs are executed. It does not implement the guard.

The design follows:

- [Authenticated Onboarding Integration Design.md](./Authenticated%20Onboarding%20Integration%20Design.md)
- [Category Initialization Coordinator Design.md](./Category%20Initialization%20Coordinator%20Design.md)
- [Existing User Initialization Policy.md](./Existing%20User%20Initialization%20Policy.md)

## 1. APIs Requiring a Category Initialization Guard

### Hard guard

These operations create or change data that can depend on an initialized Category:

| API | Required guard | Reason |
|---|---|---|
| `POST /api/transaction` | Category initialization guard | Legacy create flow resolves `CategoryId` and attaches a Category Entity. |
| `POST /api/transactions` | Category initialization guard | V4 create flow resolves the selected Category. |
| `POST /api/transactions/quick` | Category initialization guard | Quick Create resolves a default or selected Category. |
| `PUT /api/transactions/{id}` | Category initialization guard if update can change Category | Category assignment is part of the Transaction update/write path. |
| Legacy/V4 Transaction delete | No Category initialization guard for delete by itself | Delete does not create or assign a new default Category. Ownership and Transaction validation remain required. |
| Category create/update | No Category initialization guard | A custom Category is a supported recovery path and may exist before initialization completion. |

Update endpoints are required only for operations that assign a Category. A future guard should mark this by operation capability rather than by entire Controller.

### Conditional guard

These APIs may read Category-derived data but do not create the Category capability themselves:

| API | Recommendation |
|---|---|
| `GET /api/dashboard/v4/home` | No hard guard initially; show data with existing Categories and no requirement for a Template set. |
| V4/legacy Dashboard summary and calendar reads | No hard guard initially; reads should remain available for partial initialization. |
| `GET /api/reports/monthly` | No hard guard initially; aggregate existing Transactions and return available data. |
| `GET /api/budget/radar` | No hard guard initially unless Radar is specifically changed to require a completed Budget Initialization later. |
| `GET /api/transactions` | No hard guard initially; existing Transactions can be read independently of default Category initialization. |
| `GET /api/categories` | No hard guard; it is needed to inspect/custom-create Categories during recovery. |
| Account reads | No guard. |

### No guard

Category initialization must not block:

- Login
- Refresh Token, if added
- Logout
- `GET /api/user/me`
- Profile read/update
- `UserPreference` read/update
- System settings read/update
- Account read/write APIs, except when a specific write requires a Category
- Home/Dashboard reads that can operate on partial or zero Category data

The default policy is to allow independent account/product APIs and block only APIs that require creating or changing a Category-dependent Transaction.

## 2. Guard Placement

### Option A — Controller guard

The Controller checks `UserOnboarding` before calling a business service.

**Advantages**

- Fast and visible in route code.
- Easy to distinguish create/update endpoints.
- HTTP 409/problem response can be returned directly.

**Disadvantages**

- Repeated across legacy and V4 Controllers.
- HTTP concerns leak into multiple controllers.
- A new Transaction creation path can bypass the guard.
- Controller unit or integration coverage becomes route-specific.

**Clean Architecture**

Weakest fit: HTTP policy belongs outside Domain, but guard state reading and status mapping still becomes duplicated presentation logic.

### Option B — Application Service guard

The relevant Transaction/Application Service receives a guard or status reader and checks initialization before mutating data.

**Advantages**

- Covers every caller of `TransactionService` or `V4TransactionService`, not only one Controller.
- Keeps HTTP status mapping separate from business behavior.
- Easier to reuse for future write services.
- Clean Architecture can express it as an Application port or use-case guard.

**Disadvantages**

- Read and write services need individual integration.
- Some services should allow custom Category creation even while initialization is pending.
- A service-level exception must be mapped consistently to HTTP.

**Clean Architecture**

Strong fit. The guard can depend on `IUserOnboardingRepository` or a small Application status reader and throw a domain/Application initialization exception.

### Option C — Middleware

Authentication middleware also checks `UserOnboarding` and blocks matching routes.

**Advantages**

- Centralized for route policy.
- No per-Controller duplication.
- Can run before Controllers execute.

**Disadvantages**

- Middleware generally has poor awareness of operation-level intent.
- It can block reads and custom-recovery APIs by mistake.
- It makes persistence state part of the HTTP pipeline.
- Route metadata/authorization policy is easier to evolve than manual middleware branching.

**Clean Architecture**

Weak-to-moderate fit. Middleware is appropriate for authentication and centralized HTTP policy, but not for detailed Application status semantics.

### Option C Problem

The earlier list uses four placements; there is no separate scheme named “Option C” in ASP.NET. Middleware is best limited to overall authenticated onboarding entry, not all business API enforcement.

### Option D — Authorization Policy

`[Authorize(Policy = "CategoryInitializationCompleted")]` applies metadata and a policy handler resolves the user's `UserOnboarding`.

**Advantages**

- Clear route-level intent.
- Central policy handler can return a standard problem response.
- Works independently for legacy/V4 controllers.
- Authorization metadata is easy to inspect.

**Disadvantages**

- Authorization policies usually describe access, not a multi-step product initialization workflow.
- It may require an Application-to-policy repository dependency.
- `NotRequired` and `Completed` need explicit policy branching.
- It can still leave non-HTTP callers without enforcement.

**Clean Architecture**

Moderate fit. Policies are HTTP infrastructure, so they should not contain copy or mutation logic. They can be a presentation-layer guard over a shared Application status port.

### Recommendation

Use **Application Service guard as the primary enforcement point**, with **Authorization metadata only as an optional route declaration**.

For future implementation:

- Create a small Application status service that reads `UserOnboarding` and returns a category initialization result.
- Inject or wrap relevant write services such as legacy/V4 Transaction creation/update.
- Map the Application guard exception to a standard HTTP problem in API exception handling.
- Do not place copy logic in Controller or middleware.
- Do not create a global middleware guard across every authenticated API.
- Use route metadata optionally to make enforcement expectations discoverable.

This protects every Application caller and preserves clean separation from Controller and Authentication concerns.

## 3. Guard Behavior

Status behavior:

| `UserOnboarding` state | Guard result | Behavior |
|---|---|---|
| `Completed` | Allow | Initialization succeeded for the pinned catalog version. |
| `NotRequired` | Allow | Legacy/excluded user is outside automatic initialization. |
| `InProgress` | Block | Return `CATEGORY_INITIALIZATION_REQUIRED`, HTTP 409. |
| `RetryableFailure` | Block | Return `CATEGORY_INITIALIZATION_RETRY_REQUIRED`, HTTP 503 or 409. |
| Record missing | Data anomaly | Return `ONBOARDING_STATE_NOT_FOUND`, HTTP 500 or 409; do not create record or copy. |
| Unknown/invalid status | Data anomaly | Return `ONBOARDING_STATE_INVALID`, HTTP 500. |

`InProgress` means initialization is pending, not permanently failed. `RetryableFailure` means a Copy attempt failed and needs an explicit retry.

The guard must read state for the authenticated User ID only. It must not classify a User from Category names or data.

## 4. HTTP Response

Recommended status codes:

- `409 Conflict`
  - `InProgress`
  - `RetryableFailure` if initialization can be retried immediately
- `503 Service Unavailable`
  - infrastructure Copy failure or transient RetryableFailure
- `500 Internal Server Error`
  - missing record
  - invalid status

Recommended conceptual DTO:

```json
{
  "errorCode": "CATEGORY_INITIALIZATION_RETRY_REQUIRED",
  "message": "分類初始化尚未完成，請重新嘗試。",
  "status": "RetryableFailure",
  "retryable": true,
  "onboardingRequired": true
}
```

Suggested error codes:

- `CATEGORY_INITIALIZATION_REQUIRED`
- `CATEGORY_INITIALIZATION_RETRY_REQUIRED`
- `ONBOARDING_STATE_NOT_FOUND`
- `ONBOARDING_STATE_INVALID`

Do not expose:

- infrastructure exception details;
- SQL error text;
- raw `UserOnboarding` IDs;
- source-key or internal Template data.

Frontend behavior:

- `CATEGORY_INITIALIZATION_REQUIRED`: show/poll onboarding initialization and hide or disable Category-dependent writes.
- `CATEGORY_INITIALIZATION_RETRY_REQUIRED`: show retry UI and call retry from the authenticated onboarding flow.
- `ONBOARDING_STATE_NOT_FOUND` / invalid: show a general data anomaly/re-authentication state; do not silently repeat initialization or send `Register`.
- Independent read APIs should not use these codes unless they choose to block globally.

## 5. Failure Retry

### APIs that may trigger retry

Retry should be initiated only by an explicit Application/Onboarding entry:

- first-login/Home onboarding request;
- a dedicated Onboarding status/initialize endpoint in a future API;
- an explicit Frontend retry action.

The following API classes should not silently trigger Copy:

- ordinary Transaction create/update;
- Dashboard reads;
- Category CRUD;
- Login/Register;
- Profile/UserPreference.

### Retry placement comparison

#### Explicit retry endpoint

**Advantages**

- Clear UX and API contract.
- The caller knows initialization is the operation being retried.
- Can isolate retry audit and throttling.
- No business service accidentally starts initialization.

**Disadvantages**

- Requires API and Frontend work.
- New endpoint contract must be maintained.

#### Automatic retry at Home/Onboarding entry

**Advantages**

- User can recover without a separate Category API.
- Existing `InProgress`/`RetryableFailure` can be retried once on entering onboarding.

**Disadvantages**

- Hidden infrastructure retry may surprise users.
- A global middleware/Home call can amplify concurrent requests.

#### Automatic retry on every guarded API

**Not recommended.**

- Transaction and Dashboard calls could mutate or repeat initialization unexpectedly.
- It couples business APIs to infrastructure.
- It may create multiple concurrent Copy attempts.

### Recommendation

Use an explicit Onboarding retry in the authenticated first-login/Home onboarding flow. For future API exposure, add a dedicated Onboarding Initialize/Retry operation rather than retrying Copy inside Transaction or Dashboard Services.

Automatic retry may be allowed only:

- at the onboarding entry point;
- with bounded attempts;
- with source-key idempotency; and
- with concurrency protection.

The `CategoryInitializationCoordinator` must own retry state and copy re-entry.

## 6. Future Extension

The Guard should remain Category-specific and should not become a generic “all onboarding must complete” gate unless a future product decision requires it.

Future state types can be added as separate guards:

- `IBudgetInitializationGuard`
- `IPreferenceInitializationGuard`
- `IRadarInitializationGuard`

An orchestrator can aggregate readiness for a feature view:

```text
OnboardingOrchestrator
    -> CategoryInitializationGuard
    -> BudgetInitializationGuard
    -> PreferenceInitializationGuard
    -> RadarInitializationGuard
```

Each guard:

- owns only its own status;
- returns a feature-specific error code;
- does not infer state from other domains;
- must not force `Completed` on unrelated features.

Category guard remains applicable to Category-dependent Transaction writes. Budget initialization should guard Budget write APIs. Preference initialization should guard APIs that require a required Preference. Radar initialization should guard Radar setup/read behavior only if the product makes Radar initialization a prerequisite.

## 7. Confirmed Decisions

- Hard guard should cover Category-dependent Transaction create/write operations.
- Transaction delete/read and independent Dashboard/Reports/Account reads should not be globally blocked by Category initialization.
- Existing `NotRequired` Users are allowed through.
- Missing `UserOnboarding` is a data anomaly and is never created by a guard.
- `InProgress` and `RetryableFailure` must have distinct frontend/error behavior.
- `Completed` and `NotRequired` allow execution.
- Copy retry belongs in Onboarding/Coordinator, not in Login, Register, or ordinary business APIs.
- The primary guard belongs in the Application service/use-case layer.
- Controller/route metadata may be optional and should not contain copy logic.

## 8. Open Questions

- Exact HTTP status for `RetryableFailure`: 409 or 503.
- Whether any Dashboard API is considered Category-dependent for product UX even if it can aggregate existing data.
- Whether Quick Create/Update APIs require separate guard metadata or share one Transaction guard.
- Whether custom Category create/update is permitted while Category initialization is in `InProgress`.
- Whether retry should be exposed through a dedicated endpoint or remain within Home/onboarding entry.
- Whether guard state is cached or read on every request.
- Whether future initialization features use one shared readiness DTO or feature-specific DTOs.

## 9. Future Tasks

1. Create an Application status/guard service that reads `IUserOnboardingRepository`.
2. Define an initialization-specific Application exception and ProblemDetails mapping.
3. Apply it first to V4 and legacy Transaction create/Category-dependent update paths.
4. Keep Dashboard, Reports, Transactions read, Account, Profile, and Preference reads unblocked.
5. Add a dedicated retry or onboarding entry operation before exposing explicit frontend retry.
6. Add route metadata or Authorization policy only after guard semantics and response contracts are approved.
7. Add tests for all statuses, missing records, write-path coverage, read-path availability, and retry behavior.
