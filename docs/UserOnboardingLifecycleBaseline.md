# UserOnboarding Lifecycle Baseline

Baseline for Dashboard V4 feature development, as of 2026-12-03.

## 1. User Registration Flow

```text
Register
  → AuthController
  → AuthService.RegisterAsync
  → RegisterUserWorkflow
  → Create User
  → Create UserOnboarding(Pending)
  → Commit transaction
```

`AuthService` delegates registration to the Application-layer workflow. The workflow persists the User and its initial `UserOnboarding` state within the same UnitOfWork transaction. The onboarding record is created as `Pending`; category initialization is not run inside the registration transaction.

## 2. Category Initialization Lifecycle

```text
Pending
  → InProgress
      → Completed
      → RetryableFailure
          → InProgress (retry)

NotRequired
```

- **Pending** — A new user has an onboarding record; category initialization has not started.
- **InProgress** — The coordinator has claimed initialization and is running category copy.
- **RetryableFailure** — The copy attempt failed and can be retried.
- **Completed** — Category initialization finished successfully.
- **NotRequired** — Existing users backfilled by the onboarding migration; this does not mean category initialization ran.

The repository conditionally claims `Pending` or `RetryableFailure` before the coordinator runs the copy. A successful copy transitions to `Completed`; a copy exception transitions to `RetryableFailure`.

## 3. Backend API Contract

All onboarding endpoints require authentication. The current user ID is obtained from the JWT claim.

| Endpoint | Responsibility | Accepted state / result |
|---|---|---|
| `GET /api/onboarding/status` | Read the current user's onboarding status; does not initialize. | Returns status, catalog version, retryability, and initialized flag. |
| `POST /api/onboarding/initialize` | Start category initialization. | Accepts `Pending`; otherwise returns `409` with the current status. |
| `POST /api/onboarding/retry` | Retry category initialization. | Accepts `RetryableFailure`; otherwise returns `409` with the current status. |

Initialization is claimed as `InProgress` before category copy begins. On success, the operation returns the resulting status. If the copy fails, the coordinator records `RetryableFailure` and propagates the error.

## 4. Frontend Behavior

### AuthApp route structure

Authenticated routes are nested under `RequireAuth`, then `RequireCategoryInitialization`. This includes the Dashboard V4 routes.

When authentication becomes active, the onboarding bootstrap loads status and calls initialize if the status is `Pending`. When unauthenticated, it resets onboarding state.

### RequireCategoryInitialization

- `Completed` and `NotRequired`: render the protected route.
- `RetryableFailure`: render the failure page.
- `Pending`, `InProgress`, or unknown/loading status: render the pending page.

### Pending page

Displays the initialization-in-progress view. When status is `InProgress`, it polls the status endpoint every 1.5 seconds. It does not initiate recovery for a stale `InProgress` state.

### Failure page

Displays the initialization failure and offers a retry action when the status is retryable. Retry calls `POST /api/onboarding/retry`; the store applies the returned status.

## 5. Current Limitations

- **InProgress recovery is not implemented.** If the process stops after the state is claimed, no current API or frontend flow reclaims it; polling can continue without resolving the state.
- **Backend APIs do not enforce onboarding state.** The frontend route guard gates pages, but authenticated V4 APIs do not require `Completed` or `NotRequired`.
- **Pending initialize failure recovery UX is limited.** If initialize fails and a subsequent status read still returns `Pending`, applying that status clears the store error. The pending page has no action to call initialize again; bootstrap only runs on an authentication transition.

## 6. V4 Development Rules

- Do not use or change `UserOnboarding` to represent V4 budget onboarding. Category initialization and enabling a budget feature are separate lifecycles.
- Put new V4 workflows in a feature-specific Application boundary; keep HTTP handling in Controllers and persistence in repositories.
- Controllers must derive `userId` from the authenticated JWT claim (for example, `User.GetUserId()`). Do not accept the authoritative user ID from request bodies, query parameters, or frontend state.
