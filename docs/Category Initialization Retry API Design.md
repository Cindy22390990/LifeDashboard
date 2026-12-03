# Category Initialization Retry API Design

## Purpose

This document defines how a failed Category initialization is retried through an authenticated Application/API flow.

It is consistent with:

- [Authenticated Onboarding Integration Design.md](./Authenticated%20Onboarding%20Integration%20Design.md)
- [Category Initialization Guard Design.md](./Category%20Initialization%20Guard%20Design.md)
- [Category Initialization Coordinator Design.md](./Category%20Initialization%20Coordinator%20Design.md)
- [Category Initialization Persistence Decision.md](./Category%20Initialization%20Persistence%20Decision.md)

No API, Controller, Service, Repository, Entity, migration, or Frontend behavior is implemented here.

## 1. Retry API Decision

### Option A — `POST /api/onboarding/retry`

**REST semantics**

The endpoint retries all applicable User onboarding work. For the current implementation, it retries Category initialization.

**Maintainability**

Good. It creates one onboarding entry point even as Budget, Preference, or Radar initialization are added.

**Extensibility**

Strong. `IOnboardingOrchestrator` can dispatch the current and future initialization Coordinators.

**Coordinator fit**

Strong. The route obtains the authenticated User ID, calls `IOnboardingOrchestrator`, and does not directly call Copy or mutate Category state.

**Drawback**

The route contract must clearly identify whether it retries a specific missing capability or all pending capability initializers.

### Option B — `POST /api/category-initialization/retry`

**REST semantics**

The endpoint is specific to Category initialization.

**Maintainability**

Good for the current phase, but another feature-specific retry route is likely to proliferate.

**Extensibility**

Weak for future onboarding. Budget, Preference, and Radar would require separate routes or a shared abstraction.

**Coordinator fit**

Good at the Application layer: it can call `ICategoryInitializationCoordinator` directly. However, it bypasses the existing top-level Onboarding status dispatcher.

**Drawback**

It may duplicate authentication and status DTO behavior as more initialization types appear.

### Option C — Automatically retry after Login

**REST semantics**

No retry resource or explicit operation; Login becomes a recovery trigger.

**Maintainability**

Weak. Authentication behavior becomes coupled to business initialization and infrastructure retry.

**Extensibility**

Weak. Future failed features would complicate Login and make authentication return semantics ambiguous.

**Coordinator fit**

Poor. Login should remain independent of `IOnboardingOrchestrator`; Copy state does not belong in `AuthService`.

**Drawback**

Every login may create concurrent or hidden retries. It is not explicit to the Client and may couple JWT issuance to transient database failures.

### Recommendation

Use **Option A: `POST /api/onboarding/retry`** for a future explicit API.

It keeps the route at the Onboarding capability level and delegates to `IOnboardingOrchestrator`, not directly to Copy or Category Controller logic.

For the current implementation, the route should retry only Category if no other initialization coordinators exist. It must not silently retry all features until their own status machines and policies are defined.

Login/first authenticated Home entry may invoke the same Orchestrator for automatic bounded recovery, but it must not use the retry endpoint as a hidden Authentication side effect.

## 2. Retry Sequence

```text
Client
  |
  | POST /api/onboarding/retry
  | Authorization: Bearer JWT
  v
Authentication Middleware
  |
  | authenticated principal / UserId
  v
Onboarding Retry API entry
  |
  v
IOnboardingOrchestrator.EnsureInitializedAsync(UserId)
  |
  v
Read UserOnboarding
  |
  +-- Completed ----------> Retry Not Allowed
  |
  +-- NotRequired --------> Retry Not Allowed
  |
  +-- InProgress ---------> Retry Not Allowed / Already Running
  |
  +-- RetryableFailure
          |
          v
  ICategoryInitializationCoordinator.InitializeAsync(UserId)
          |
          v
  set InProgress / retain catalog version
          |
          v
  ICategoryTemplateCopyService.CopyDefaultCategoriesAsync(UserId)
          |
          +-- Copy success
          |       |
          |       v
          |  set Completed / CompletedAtUtc
          |       |
          |       v
          |  return Retry Success
          |
          +-- Copy failure
                  |
                  v
             set RetryableFailure
             save failure state
                  |
                  v
             rethrow / Retry Failed
```

The API must obtain `UserId` only from the authenticated principal. It must not accept another User's ID in request body or query parameters.

The Request can be empty. The retry target is the authenticated User.

## 3. Allowed Retry States

| State | Retry allowed | Reason |
|---|---:|---|
| `Completed` | No | Initialization succeeded; retry would be redundant and could only produce duplicate work. |
| `NotRequired` | No | Legacy/excluded User is outside automatic Category initialization. It is not a failed state. |
| `InProgress` | No re-entry | Starting another copy is unsafe or redundant. Return an already-running/in-progress result. |
| `RetryableFailure` | Yes | Copy previously failed and is the only state that represents an explicit retry request. |
| Record missing | No; data anomaly | Do not create, infer, or retry Category initialization. |
| Unknown status | No; data anomaly | Do not assume retry eligibility. |

`InProgress` is an execution state, not a permanent failure state. An explicit retry endpoint should not rerun copy concurrently. A client may poll a status or wait for the original operation to finish.

`RetryableFailure` does not mean a user skip. It means a previous copy attempt did not complete successfully and should be eligible for a later call.

## 4. HTTP API Design

### Method and route

```http
POST /api/onboarding/retry
Authorization: Bearer <token>
```

### Request

No body is required.

Conceptually:

```http
POST /api/onboarding/retry
Authorization: Bearer <token>
Content-Length: 0
```

### Success response

Status:

- `200 OK` for a completed retry
- `202 Accepted` may be used only if retry becomes asynchronous

Response concept:

```json
{
  "status": "Completed",
  "categoryInitializationStatus": "Completed",
  "retryable": false
}
```

The synchronous design is preferred for the current copy batch. If future copy operations become long-running, `202 Accepted` and a status resource can be introduced; that is a separate API design.

### Retry not allowed

Examples:

```json
{
  "errorCode": "CATEGORY_INITIALIZATION_NOT_ALLOWED",
  "status": "Completed",
  "retryable": false
}
```

or:

```json
{
  "errorCode": "CATEGORY_INITIALIZATION_IN_PROGRESS",
  "status": "InProgress",
  "retryable": false
}
```

### Retry failed

Concept:

```json
{
  "errorCode": "CATEGORY_INITIALIZATION_RETRY_FAILED",
  "status": "RetryableFailure",
  "retryable": true
}
```

Do not expose infrastructure exception text, SQL state, or raw repository details.

### Recommended status codes

| Outcome | Status |
|---|---|
| Retry completed | `200 OK` |
| `RetryableFailure` copy attempt failed | `503 Service Unavailable` or `409 Conflict` |
| `Completed` retry not needed | `409 Conflict` |
| `NotRequired` retry not applicable | `409 Conflict` |
| `InProgress` re-entry prevented | `409 Conflict` |
| Missing record | `500 Internal Server Error` |
| Invalid status | `500 Internal Server Error` |
| Unauthorized/missing JWT | `401 Unauthorized` |

The exact 503 vs 409 choice should remain open until the API problem contract is approved:

- `503` is appropriate for a transient Copy/repository outage.
- `409` is appropriate for invalid state transitions.

### Frontend behavior

- Success: mark onboarding complete, refresh Categories, and continue to Home or the guarded API.
- Retry Failed: retain the current `RetryableFailure` state and show retry again.
- Completed/NotRequired: treat as already initialized and do not show retry.
- InProgress: show waiting/progress state and poll or wait before retrying.
- Missing/invalid state: show a data anomaly and do not offer an automatic retry.
- Unauthorized: return to Login.

## 5. Concurrency

### Policy

Only one copy/retry operation should execute for a given User at a time.

Concurrent retry requests should be:

- idempotent;
- serialized or coordinated per User; and
- not create duplicate Template Categories.

### State transition

Before copy:

```text
RetryableFailure
    -> InProgress
```

The second concurrent request may observe `InProgress` and return `CATEGORY_INITIALIZATION_IN_PROGRESS` instead of starting another copy.

After copy success:

```text
InProgress -> Completed
```

After copy failure:

```text
InProgress -> RetryableFailure
```

### Idempotency

Copy remains idempotent through `Category.SourceTemplateKey`:

- existing source keys are skipped;
- custom same-name Categories are not mistaken for Template copies;
- no duplicate is intended.

If the database does not enforce uniqueness, concurrent calls can still race. The current design recommends a future filtered unique index or equivalent per-User/source-key constraint.

Concurrency can be implemented with:

1. an optimistic state transition or row-version update;
2. a database transaction/lock for `UserOnboarding`;
3. an application-level per-User lock; or
4. a combination of optimistic and database constraints.

An application-only lock is process-local and not enough for multiple API instances.

If two requests read `RetryableFailure` before either writes `InProgress`, both may attempt copy. The first/last persisted state may be wrong if the implementation lacks a conditional state transition. A future API task must add a database/optimistic guard rather than relying on `StartCategoryInitialization` alone.

## 6. Failure Handling

### Copy failure

- Convert no business Copy exception into success.
- Set state to `RetryableFailure`.
- Preserve the existing pinned `CategoryCatalogVersion`.
- Save the failure state.
- Re-throw or map to `CATEGORY_INITIALIZATION_RETRY_FAILED`.

The Coordinator must not mark `Completed` if Copy throws.

### Repository failure

If repository Save fails after Copy success:

- do not claim Retry Success;
- status may remain `InProgress` or `RetryableFailure` depending on whether the repository returned a durable state;
- return a repository/data anomaly response;
- allow a retry because Copy is source-key idempotent.

If repository Save fails after marking `RetryableFailure`, the external response should not claim that the failure state was reliably persisted. It is a data persistence anomaly, not a successful retry.

### Timeout

A timeout before the Copy result is known:

- do not assume Copy or state transition succeeded;
- preserve or move state to `RetryableFailure`;
- re-enter through the retry API;
- rely on `SourceTemplateKey` and database uniqueness for safe reprocessing.

If the Copy operation saved Categories but the timeout prevents the success state update:

- the retry reads existing source keys and should not duplicate;
- the retry may then mark `Completed`.

### Unexpected exception

- mark `RetryableFailure` only if state persistence succeeds;
- return a sanitized unexpected-failure response;
- do not expose raw exception details;
- log the exception for operations.

Unknown Application status should be a data anomaly and should not automatically trigger Copy.

## 7. Audit / Logging

### Is retry audit required?

At minimum, operational logging is required for:

- retry start;
- retry success;
- retry failure;
- missing or invalid UserOnboarding;
- concurrent retry rejection.

A persistent audit record is optional for the current product scope. It is recommended if operations or support needs to diagnose repeated initialization failures.

### Logging fields

Safe fields:

- `UserId`
- `FromStatus`
- `ToStatus`
- `CategoryCatalogVersion`
- `AttemptTimestamp`
- `CorrelationId`
- retry result
- exception category, not raw exception or sensitive payload

Do not log:

- JWT
- password
- Transaction payload
- Category names containing sensitive user data
- SQL or infrastructure details to the client

### Retry count

A persisted `RetryCount` is optional.

An incremental count can answer support questions, but it adds:

- migration;
- concurrency updates;
- overflow/rollback semantics;
- another field that must remain consistent across partial writes.

The current design can initially use `LastAttemptAtUtc` and logs. A database `RetryCount` becomes appropriate if repeated failures need product or support metrics.

### `LastRetryAt`

`LastAttemptAtUtc` already exists in `UserOnboarding` and can represent retry timing. It does not need a separate `LastRetryAt` field unless the product distinguishes an initial attempt from a retry.

## 8. Future Extension

The retry route can become generic later:

```http
POST /api/onboarding/retry
```

The Orchestrator dispatches feature-specific Coordinators based on status.

Examples:

- Category retry
- Budget initialization retry
- Preference initialization retry
- Radar initialization retry

The route should not expose feature-specific copy behavior in the Request. Response status may include:

```json
{
  "status": "RetryableFailure",
  "pendingFeatures": ["Category", "Budget"],
  "retryableFeatures": ["Category"]
}
```

Each future feature should:

- use its own status/state;
- implement idempotent retry;
- report a feature-specific error code;
- avoid marking unrelated features Completed.

The generic endpoint can remain the user-facing retry operation while `IOnboardingOrchestrator` decides which Coordinators are eligible.

## 9. Concurrency and Idempotency Summary

- Retry is allowed only for `RetryableFailure`.
- One copy run per User should execute at a time.
- `InProgress` must be persisted before Copy to prevent re-entry.
- Copy is idempotent by `SourceTemplateKey`.
- Database uniqueness should be added when concurrent multi-instance execution is supported.
- A missing record is a data anomaly, not an implicit retry.

## 10. Confirmed Decisions

- Use `POST /api/onboarding/retry` as the conceptual retry API.
- Authentication supplies the User ID; no client User ID is accepted.
- Only `RetryableFailure` is explicitly retryable.
- `Completed` and `NotRequired` are not retried.
- `InProgress` rejects re-entry.
- Copy failure changes state to `RetryableFailure` and rethrows/maps an error.
- Copy success changes state to `Completed`.
- Retry remains synchronous unless future requirements justify `202 Accepted`.
- Copy retry must be source-key idempotent.
- Login/Register must not act as retry endpoints.
- Missing or invalid state is a data anomaly.

## 11. Open Questions

- Whether `RetryableFailure` maps to `409` or `503`.
- Whether concurrent re-entry uses optimistic state, database locking, or a distributed lock.
- Whether a separate status resource is needed for asynchronous retries.
- Whether retry count is required for product/support audit.
- Whether initial `InProgress` is used by the first attempt and retry, or whether retry starts with a separate state.
- Whether retry endpoint is always available or only shown after an onboarding failure.

## 12. Future Tasks

1. Add an authenticated retry API or decide the retry remains only in the onboarding entry flow.
2. Implement conditional state transitions to prevent concurrent re-entry.
3. Add source-key uniqueness or a per-User concurrency safeguard.
4. Add application/problem error mapping for retry outcomes.
5. Decide and implement retry audit fields/logging.
6. Add focused tests for all status transitions, concurrent requests, copy failure, repository failure, timeout, and missing state.
7. Extend `IOnboardingOrchestrator` for future independent initialization features.
