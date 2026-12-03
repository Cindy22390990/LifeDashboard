# Category Initialization Route Integration Design

## Purpose

This document defines where the Frontend Category Initialization capability guard belongs in the existing React Router hierarchy.

It does not implement routing or modify React source.

The design follows:

- [Frontend Onboarding State Integration Design.md](./Frontend%20Onboarding%20State%20Integration%20Design.md)
- [Category Initialization Guard Design.md](./Category%20Initialization%20Guard%20Design.md)
- [Authenticated Onboarding Integration Design.md](./Authenticated%20Onboarding%20Integration%20Design.md)

## 1. Current Route Structure

The Application uses `BrowserRouter` with nested JSX `<Route>` declarations in [AuthApp.tsx](../LifeDashboard.Web/src/AuthApp.tsx).

### Public routes

```text
/login
/register
/*
  fallback redirect
```

`/login` and `/register` are outside `RequireAuth`.

Wildcard routes redirect to `/`.

### Authentication boundary

After `/login` and `/register`, [RequireAuth](../LifeDashboard.Web/src/presentation/RequireAuth.tsx) wraps all application routes.

```text
RequireAuth
  |
  +-- DashboardShell
  |     +-- /dashboard
  |     +-- /dashboard-v4/transactions
  |     +-- /dashboard-v4/accounts
  |     +-- /dashboard-v4/accounts/:accountId
  |     +-- /dashboard-v4/goals
  |
  +-- Independent authenticated routes
  |     +-- /dashboard-v3
  |     +-- /dashboard-v4/home
  |     +-- /dashboard-v4/reports
  |     +-- /dashboard-v4/budget
  |     +-- /dashboard-v4/recurring
  |     +-- /dashboard-v4/categories
  |     +-- /dashboard-v4/settings
  |     +-- /dashboard-v4/plan
  |     +-- /dashboard-v4/me
  |     +-- /transactions -> redirect
  |
  +-- Legacy Dashboard shell
        +-- /responsibilities
        +-- /goals -> redirect
        +-- /stats
        +-- /accounts
```

`RequireAuth` only checks `isAuthenticated` and returns `Outlet` or redirects to `/login`. It does not read onboarding status.

### DashboardShell

`DashboardShell` contains the V3/V4 primary shell for:

- `/dashboard`
- `/dashboard-v4/transactions`
- `/dashboard-v4/accounts`
- `/dashboard-v4/accounts/:accountId`
- `/dashboard-v4/goals`

It also provides the bottom navigation and modal system for Account/System Settings. It is a layout, not an initialization capability boundary.

The separate legacy `Dashboard` shell contains legacy pages:

- `/responsibilities`
- `/stats`
- `/accounts`

## 2. Guard Placement Decision

### Option A — App root

Place `RequireCategoryInitialization` outside or inside `RequireAuth` for the whole application.

**Rejected for the current phase**

- Blocks dashboard reads, reports, settings, profile, and account pages.
- Does not distinguish read versus Category-dependent write operations.
- Adds initialization state to the whole application shell.
- Duplicates the Backend guard risk by turning a capability guard into a global prerequisite.

### Option B — DashboardShell

Wrap `DashboardShell` or `App` with `RequireCategoryInitialization`.

**Rejected for the current phase**

- `/dashboard-v4/transactions` read view can be useful before initialization.
- Dashboard, accounts, goals, and independent legacy shell pages should remain accessible.
- The shell is a layout, not a mutation capability.

### Option C — Feature route

Place the guard around feature routes that require the Category capability.

**Partially suitable**

- Useful for `/dashboard-v4/transactions` only if the entire page is gated.
- Less suitable if read and create share the same route, because reads would be blocked.

The route-level UI should wrap a capability-specific create/edit component or nested route only if the product decides to hide the page entirely.

### Option D — Create/write flow route

Guard Category-dependent UI actions and Application write services:

- Transaction create
- Quick create
- Category assignment update
- any future Category-dependent mutation

**Recommended**

- Keep `/dashboard-v4/transactions` readable.
- Guard the Create/Quick Create UI or submit operation.
- Pair frontend capability guarding with Backend Application guard enforcement.
- Do not use route-level guard as the only security boundary.

### Final decision

Route hierarchy:

```text
/login, /register
  |
  | public
  v
RequireAuth
  |
  +-- dashboard/layout routes
  |
  +-- read-only or independent routes
  |
  +-- Category create/write route/action
          |
          v
       RequireCategoryInitialization
```

Do not wrap `RequireAuth` inside `RequireCategoryInitialization`: authentication and capability are separate.

Do not place `RequireCategoryInitialization` at App root or around `DashboardShell`.

## 3. Route Classification Table

| Route or area | Authentication | Category initialization guard | Classification |
|---|---|---|---|
| `/login` | Public | No | Authentication entry |
| `/register` | Public | No | Authentication entry |
| `/dashboard-v4/home` | Required | No | Dashboard read |
| `/dashboard-v4/reports` | Required | No | Read/statistics |
| `/dashboard` and legacy `/stats` | Required | No | Dashboard/report read |
| `/dashboard-v4/accounts` and detail | Required | No | Account read/write; Account data does not require Category initialization |
| `/dashboard-v4/goals` | Required | No | Independent product flow |
| `/dashboard-v4/budget` | Required | No, unless future Budget initialization is adopted | Independent future initialization domain |
| `/dashboard-v4/recurring` | Required | No | Independent feature unless Category capability is added |
| `/dashboard-v4/settings`, `/dashboard-v4/plan`, `/dashboard-v4/me` | Required | No | Settings/profile/product preference |
| `/dashboard-v4/categories` read/create/update | No initialization guard | No | Category CRUD is recovery/self-service, not Category initialization |
| `/dashboard-v4/transactions` read/list/filter | No | No | Read flow remains available |
| `/dashboard-v4/transactions` create/quick create | Required | Yes | Category-dependent mutation |
| `/transactions` redirect | Required | No | Redirect only |
| `/dashboard-v4/transactions` edit with Category assignment | Required | Yes | Category-dependent mutation |
| `/responsibilities` | Required | No | Independent legacy feature |
| `/accounts` legacy | Required | No | Account read/write |
| `/goals` legacy redirect | Required | No | Redirect only |
| wildcard | N/A | No | Routing fallback |

Category create/update is allowed even when Category initialization is `InProgress` or `RetryableFailure` according to the existing Guard design. This provides a manual recovery path.

## 4. User Flow

### Completed or NotRequired

```text
Authenticated
  -> RequireAuth passes
  -> Dashboard/read routes remain available
  -> Category capability guard allows Transaction create/edit
```

### InProgress

```text
Authenticated
  -> RequireAuth passes
  -> independent Dashboard/routes remain available
  -> guarded Transaction create/action renders OnboardingPendingPage
```

The read/list route remains usable.

### RetryableFailure

```text
Authenticated
  -> RequireAuth passes
  -> independent Dashboard/routes remain available
  -> guarded Transaction create/action renders OnboardingFailurePage
  -> Retry calls OnboardingStore.retryInitialization
  -> success reloads status
  -> status Completed -> guard renders original action/children
```

No automatic copy occurs from the guard itself.

## 5. Failure Handling

### Missing onboarding status

The guard should treat `status === null` as loading or data anomaly according to store/loading state:

- while `isLoading=true`: `OnboardingPendingPage`;
- after a status read failure: no silent `Completed`/`NotRequired`;
- show an error state only if the status API contract provides one;
- do not create `UserOnboarding`.

Unknown status values are not allowed to become success or failure states through the Frontend.

### Status API failure

The status API is separate from Authentication:

- authentication remains valid;
- `OnboardingStore.error` records the failure;
- read routes remain accessible;
- Category write guard should not infer a false `Completed`;
- retry UI should not appear unless `canRetry=true` is explicitly provided.

## 6. Principle Confirmation

The following principles hold:

1. `RequireAuth` is only for authentication.
2. `RequireCategoryInitialization` is only for the Category capability.
3. Dashboard read flows are not globally blocked by initialization failure.
4. Category-dependent Transaction create/update mutations require a Hard Guard.
5. Transaction read/list/delete do not require Category initialization solely by route.
6. Category CRUD is a recovery/product capability and should not be used as a guard prerequisite.

## 7. Future Extension Rule

Future initialization domains should use independent capability guards:

```text
RequireBudgetInitialization
RequirePreferenceInitialization
RequireRadarInitialization
```

They should not be combined into one global Auth wrapper or a generic “all onboarding complete” route unless product requirements explicitly change.

Recommended future route nesting:

```text
RequireAuth
  -> RequireCategoryInitialization
      -> Transaction Create/Update

RequireAuth
  -> RequireBudgetInitialization
      -> Budget write flow

RequireAuth
  -> independent preference/radar route
      -> local capability guard
```

Each capability guard must consume only its own feature state and not infer another feature's initialization status.

## 8. Confirmed Decisions

- Use feature-level or create/write-level guards, not App root or DashboardShell.
- Keep `RequireAuth` separate and unchanged.
- Keep Dashboard/read routes and independent feature routes available during initialization failure.
- Guard Transaction create/quick-create and Category assignment updates.
- Allow Category CRUD without a Category initialization prerequisite.
- Keep deletion/read routes available.
- The `RequireCategoryInitialization` component is an optional UI wrapper, not Backend authorization.

## 9. Open Questions

- Should `/dashboard-v4/transactions` hide Create actions or render the pending/failure page for the entire route.
- Should the guard wrap `TransactionBottomSheet` create/quick-create actions directly.
- Should failed status API distinguish loading from no record.
- Should future route guard be reusable as an Application component or wrap only the write action.

## 10. Future Tasks

1. Decide whether `/dashboard-v4/transactions` create UI or the whole route is guarded.
2. Add route metadata or capability wrappers only after UX approval.
3. Add frontend tests for all route classifications.
4. Implement Backend Application guard on Transaction mutations.
5. Keep independent read routes free of initialization blocking.
6. Add separate guards for future Budget/Preference/Radar capabilities.
