# Frontend Onboarding State Integration Design

## Purpose

This document defines how the React Frontend should consume the authenticated Onboarding status API and expose Retry behavior.

It follows:

- [Onboarding API Implementation Plan.md](./Onboarding%20API%20Implementation%20Plan.md)
- [Category Initialization Guard Design.md](./Category%20Initialization%20Guard%20Design.md)
- [Authenticated Onboarding Integration Design.md](./Authenticated%20Onboarding%20Integration%20Design.md)

No Frontend or Backend implementation is included.

## 1. Frontend Startup Flow

The current Application has `useAuthStore` for JWT/authentication and `RequireAuth` for route authentication. It does not currently maintain an onboarding status.

```text
Application Start
        |
        v
Read persisted auth token
        |
        +-- no token --> Login/Register routes
        |
        +-- token present
                |
                v
        Authenticated shell / RequireAuth
                |
                v
        GET /api/onboarding/status
                |
                v
        State Decision
                |
        +-------+----------------+----------------+
        |                        |                |
        v                        v                v
    Completed              NotRequired     InProgress
        |                        |                |
        v                        v                v
  allow normal UI          allow normal UI   show waiting UI
                                                         |
                                                         v
                                                  RetryableFailure
                                                         |
                                                         v
                                                show retry UI
```

The status request should run only after Authentication succeeds. It must not run as part of Login credentials or JWT issuance.

On application bootstrap:

1. Restore `token` and `isAuthenticated` from `useAuthStore`.
2. If unauthenticated, route to `/login`; do not call onboarding status.
3. If authenticated, enter a loading state while `GET /api/onboarding/status` runs.
4. Store or expose the returned state.
5. Render the Application shell and route guards according to that state.
6. Do not infer status from existing Categories or transaction data.

## 2. State Storage

### Option A — Auth Store

Add onboarding fields to `useAuthStore`.

**Advantages**

- Minimal navigation changes.
- Authentication and initialization are available in one place.
- Logout can clear all auth-adjacent state.

**Disadvantages**

- `authStore` becomes responsible for product initialization.
- Future Budget/Preference/Radar state would couple to Authentication.
- Auth state tests and persistence semantics become broader.

**Reusability**

Low to medium. Only the first initialization flow uses auth-adjacent state.

### Option B — Global App Store

Create a general application/store root with auth, onboarding, and future feature status.

**Advantages**

- Central startup/readiness view.
- One place for route guards and shell-level loading.
- Future feature readiness can be aggregated.

**Disadvantages**

- A broad global store can become a catch-all.
- Feature state may be updated by unrelated UI stores.
- Larger blast radius for future domain changes.

**Reusability**

Medium. Useful for global shell gating, but it does not justify loading every feature into auth.

### Option C — Onboarding Feature Store

Create a dedicated `onboardingStore`/feature state module.

State:

```text
status
catalogVersion
initialized
canRetry
isLoading
isRetrying
error
```

**Advantages**

- Clear ownership and responsibility.
- `RequireAuth` remains authentication-only.
- Route guards and retry UI subscribe to the same feature state.
- Future Budget/Preference/Radar state can use separate feature slices or Coordinators.

**Disadvantages**

- Requires a small new store plus status/retry repositories/hooks.
- Must coordinate logout to clear or reset state.

**Reusability**

Strongest. It is feature-oriented and avoids expanding auth or broad app state.

### Recommendation

Use **Option C** for initial implementation.

Keep JWT and `isAuthenticated` in `authStore`. Keep status/loading/retry state in an Onboarding feature store.

On logout:

- clear token through `authStore`;
- reset onboarding store to unauthenticated/idle;
- do not preserve a previous User's initialization state.

The store should not persist onboarding status in localStorage. It is server-derived and may change after Retry or account actions.

## 3. Route Guard

The existing `RequireAuth` guard should remain authentication-only.

Add a separate feature guard for routes that depend on Category initialization:

```text
RequireAuth
  -> RequireCategoryInitialization
  -> Protected route
```

### Routes requiring initialization

At minimum, Category-dependent transaction writes are guarded:

- `POST` actions in `/dashboard-v4/transactions`;
- opening or submitting the Transaction Create/Quick Create UI;
- future category-dependent edit flows that assign a Category.

Route-level blocking is a UX guard, not the only enforcement. Backend Application guards remain authoritative.

If product decides that a page itself is blocked until initialization:

- `/dashboard-v4/transactions` create action only;
- Category-dependent Onboarding/Transaction setup routes.

Not every Transactions read route should be blocked. Existing transaction lists can remain readable.

### Routes allowed

Allow these routes even if Category initialization is `InProgress` or `RetryableFailure`:

- `/login`
- `/register`
- `/dashboard-v4/home`
- `/dashboard-v4/reports`
- `/dashboard-v4/settings`
- `/dashboard-v4/me`
- `/dashboard-v4/accounts`
- `/dashboard-v4/categories`
- `/dashboard-v4/budget`, unless Budget initialization is introduced later
- `/dashboard-v4/goals`
- `/dashboard-v4/recurring`

The Home route may show Retry UI but not require initialization before displaying independent dashboard data.

No route guard should infer `initialized` from transaction or category names.

## 4. UI Flow

### `InProgress`

Display a progress/loading state:

- "正在初始化分類"
- disable only Category-dependent create actions;
- do not show a Retry button;
- optionally poll status or allow a bounded retry on entry.

### `RetryableFailure`

Display:

- "分類初始化失敗"
- sanitized retry explanation;
- Retry button;
- preserve JWT and access to independent APIs.

When Retry is clicked:

1. set `isRetrying = true`;
2. `POST /api/onboarding/retry`;
3. if `200 OK`, set a success transition and call `GET /api/onboarding/status`;
4. if status becomes `Completed`, clear the failure UI and reload Category-dependent queries;
5. if API returns retry failure, keep `RetryableFailure`, set `isRetrying = false`, and show the sanitized error;
6. do not retry automatically on every API call.

### `Completed`

- `initialized=true`
- `canRetry=false`
- remove the initialization/retry overlay;
- enable guarded actions;
- refresh Category query if Category data may have changed.

### `NotRequired`

- `initialized=true`
- `canRetry=false`
- treat Existing/legacy User as initialized for route policy;
- do not show default Category retry or onboarding copy UI.

## 5. API Contract

### Status

```http
GET /api/onboarding/status
Authorization: Bearer <token>
```

Expected fields:

```text
status
catalogVersion
initialized
canRetry
```

Frontend mapping:

| Status | `initialized` | `canRetry` |
|---|---:|---:|
| `Completed` | true | false |
| `NotRequired` | true | false |
| `InProgress` | false | false |
| `RetryableFailure` | false | true |

### Retry

```http
POST /api/onboarding/retry
Authorization: Bearer <token>
```

No Request body.

Frontend:

- success: refresh status;
- retry failure: keep/restore `RetryableFailure`;
- missing or invalid status: show a data anomaly state, not a Retry loop;
- 401: existing Axios interceptor logs out and redirects to Login.

Axios response interceptors already unwrap `response.data`, so a Frontend repository should expose typed DTOs and keep the existing HTTP 401 behavior.

## 6. Loading State

### Status loading

Before status is fetched:

```text
isLoadingStatus = true
```

UI:

- show a shell/app skeleton;
- do not infer Completed or NotRequired from absence of data;
- avoid firing Category-dependent create actions;
- allow authentication/profile shell only as appropriate.

No status request result means unknown/loading, not `Completed`.

### Retry processing

Before and during Retry:

```text
isRetrying = true
```

UI:

- disable Retry button;
- show spinner or progress text;
- prevent duplicate calls.

### Retry success transition

After Retry returns success:

1. call status again;
2. keep `isRetrying=true` until status reports `Completed`;
3. set success state;
4. re-enable guarded actions;
5. refresh relevant Category queries.

If the Retry API returns success but status remains `RetryableFailure`:

- do not mark Initialized;
- show a consistency warning/retry state;
- preserve an explicit Retry path.

## 7. Future Extension

The Frontend can eventually share one Onboarding feature store with independent capability fields:

```text
category:
  status, initialized, canRetry
budget:
  status, initialized, canRetry
preference:
  status, initialized, canRetry
radar:
  status, initialized, canRetry
```

This is not a generic all-features-completed boolean unless a future product rule explicitly requires it.

The Retry API can remain shared. The Response or status endpoint can later include feature statuses or pending/retryable features.

Route guards should remain capability-specific:

- Category guard for transaction/category write flows;
- Budget guard for budget initialization;
- Preference guard for required preference flows;
- Radar guard only if Radar is explicitly gated.

Do not let a successful Category initialization unlock Budget or Radar routes.

## 8. Implementation Order

### Phase 1 — Frontend state

1. Add typed status/retry API DTOs.
2. Add an Onboarding feature store.
3. Call status after authentication on app/bootstrap.
4. Reset onboarding state on logout.

### Phase 2 — Route guard

1. Keep `RequireAuth` authentication-only.
2. Add capability-specific Category initialization guard for guarded create/write routes.
3. Keep Dashboard, Profile, Settings, Accounts, Categories and independent reads allowed.
4. Do not block `/login` or `/register`.

### Phase 3 — Retry UI

1. Add `RetryableFailure` screen/banner.
2. Add Retry processing and duplicate-call prevention.
3. Refresh status after success.
4. Refresh Category query data.

### Phase 4 — Backend guard enforcement

1. Enforce Category initialization in Transaction create/write Application flows.
2. Keep independent read APIs unblocked.
3. Return the same error codes used by the Frontend.
4. Add missing-state anomaly handling.

## 9. Confirmed Decisions

- Authentication status remains in `useAuthStore`.
- Onboarding status belongs in a dedicated Feature Store, not Auth Store.
- `NotRequired` is treated as initialized for route policy.
- `Completed` enables Category-dependent actions.
- `InProgress` shows waiting state and disables Retry.
- `RetryableFailure` shows Retry and calls `/api/onboarding/retry`.
- Status polling/loading is needed before determining route availability.
- Existing Dashboard, Profile, Settings and independent reads remain available.
- Category-only guard does not imply guard for Budget/Radar/Preference.

## 10. Open Questions

- Should Home auto-call status/retry or should status bootstrap happen in the root app component.
- Should `InProgress` poll status automatically, and with what interval/timeout.
- Should `/dashboard-v4/transactions` reads be blocked while initialization fails or only create/write actions.
- Should Retry success reload all existing queries or only Categories and Transaction-related queries.
- Should one shared Onboarding shell overlay be used or an inline Home/banner UI.
- When future Budget/Preference/Radar initialization is added, should status API return a feature map.

## 11. Future Tasks

1. Add Frontend status DTOs and API repository.
2. Add dedicated Onboarding feature store.
3. Add startup status bootstrap after authentication.
4. Add capability-specific route guards.
5. Add retry UI and state transitions.
6. Add tests for four status mappings, logout reset, loading, retry success/failure, and route access.
7. Extend the store only after feature-specific initialization states are approved.
