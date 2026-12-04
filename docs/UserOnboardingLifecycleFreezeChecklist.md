# UserOnboarding Lifecycle — V4 Development Freeze Checklist

Reviewed: 2026-12-03

Purpose: freeze the current UserOnboarding lifecycle contract as the baseline for Dashboard V4 development. This checklist distinguishes current implementation from items that remain before production.

## 1. Registration Lifecycle

- [x] `AuthService.RegisterAsync` delegates registration to `RegisterUserWorkflow`.
- [x] The workflow creates the User and `UserOnboarding(Pending)`.
- [x] Both records are persisted within the same UnitOfWork transaction; category copy is not run in the registration transaction.
- [x] Repository `SaveChangesAsync` calls use the scoped DbContext covered by the outer transaction.
- [ ] Before production: enforce username uniqueness at the database boundary. The current existence check alone is not safe against concurrent registrations.

## 2. Initialization Lifecycle

| State | Baseline meaning | Current transition |
|---|---|---|
| `Pending` | New User has an onboarding record; initialization has not started. | Initialize can claim it and set `InProgress`. |
| `InProgress` | Initialization has been claimed; category copy is running. | Success sets `Completed`; copy failure sets `RetryableFailure`. |
| `RetryableFailure` | A copy attempt failed and can be retried. | Retry can claim it and set `InProgress`. |
| `Completed` | Category initialization completed successfully. | Protected frontend routes are allowed. |
| `NotRequired` | Existing User was backfilled by migration; it does not assert that categories were copied. | Protected frontend routes are allowed. |

- [x] Repository claim is conditional on the expected state, preventing concurrent claims from both starting copy.
- [x] Domain methods validate the normal Pending/RetryableFailure → InProgress → Completed/RetryableFailure transitions.
- [ ] **P1 before production:** implement recovery for stale `InProgress`; current initialize/retry flow does not reclaim it.
- [ ] **P1 before production:** define consistency/recovery for category copy succeeding while the separate final onboarding status write fails.

## 3. Frontend Lifecycle

- [x] Authenticated bootstrap loads status and calls initialize when status is `Pending`; unauthenticated state resets the onboarding store.
- [x] Store applies status returned by the API and exposes loading, retryability, and error state.
- [x] `RequireCategoryInitialization` allows `Completed` and `NotRequired`, shows the pending page for `Pending`/`InProgress`, and shows the failure page for `RetryableFailure`.
- [x] Failure page retries through `POST /api/onboarding/retry`.
- [x] Pending page polls status every 1.5 seconds while `InProgress`.
- [ ] **P2 after V4 implementation:** improve recovery UX when initialize fails but the subsequent status remains `Pending`. The status refresh clears the error, and the Pending page has no action to invoke initialize again.
- [ ] **P1 before production, if required by product policy:** decide whether onboarding completion is a backend access invariant. The current route guard is frontend-only; authenticated APIs do not enforce onboarding state.

## 4. Backend API Contract

- [x] `GET /api/onboarding/status` reads the authenticated user's status.
- [x] `POST /api/onboarding/initialize` accepts `Pending`; other statuses return `409` with current status.
- [x] `POST /api/onboarding/retry` accepts `RetryableFailure`; other statuses return `409` with current status.
- [x] Controllers obtain the user ID from the authenticated JWT claim.
- [ ] Confirm the intended backend policy for V4 requests from authenticated users whose onboarding status is not `Completed` or `NotRequired`.

## 5. V4 Extension Rules

### V4 pages may depend on

- The authenticated user's identity as derived by the backend from the JWT claim.
- Existing V4 Application services, API clients, and user-scoped readers where their use cases match.
- The frontend onboarding route gate as a user experience flow.

### V4 pages and features must not

- Reuse or modify `UserOnboarding` to represent budget-mode onboarding; that is a separate feature lifecycle.
- Accept an authoritative `userId` from a request body, query parameter, or frontend state.
- Put business workflows in Controllers or persistence operations in page components.
- Assume the frontend route guard enforces onboarding state for direct API calls.

### Required Application boundary

- Use a feature-specific Application boundary for new V4 workflows that coordinate business rules or multiple persistence operations.
- Keep `UserOnboarding` responsible for User/category initialization only.

## 6. Remaining Technical Debt

### P1 — resolve before production

- [ ] Stale `InProgress` recovery after process interruption.
- [ ] Consistency/recovery when category copy and final onboarding status persistence do not complete together.
- [ ] Database-level username uniqueness for concurrent registration.
- [ ] Decide whether backend APIs must reject V4 operations until onboarding is complete; implement enforcement only if that is a product invariant.

### P2 — schedule after V4 implementation

- [ ] Add an in-page recovery action for Pending initialization failures that remain `Pending`.
- [ ] Review the unrestricted `MarkNotRequired()` transition; no current lifecycle caller is expected to change arbitrary states to `NotRequired`.
- [ ] Confirm the client-facing error contract when initialization fails after persisting `RetryableFailure`.

## V4 Development Freeze Decision

- [x] **V4 feature implementation may proceed** using the rules above.
- [ ] **Production readiness is not implied by this freeze.** Close the applicable P1 items before production release; treat backend onboarding enforcement as required only if product policy requires it.
