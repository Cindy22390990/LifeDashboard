# Dashboard V4 Feature Implementation Status

## Current Feature

Goals

## Migration Progress

| Feature | Migration Status | Notes |
|---|---|---|
| Home | Integrated | V4 Home read flow is integrated. |
| Transactions | Read / Create / Delete migrated | Update is not included; no supported update contract was identified during its audit. |
| Accounts | Read / Create / Update / Deactivation / Restore / Expense default migrated | Default Expense uses the V4 preference API and is only applied to Expense Quick Create; disable clears it and restore does not reinstate it. The V4 Quick Create hook currently has no UI caller. Account icon selection and the disabled-list visibility toggle remain unimplemented. |
| Fixed Commitments | Read / Create / Update / Delete migrated | V4 CRUD migration is complete. |
| Categories | Read / Create / Update / Delete migrated | V4 CRUD migration is complete. |
| Goals | Read / Create / Deposit / Purchase migrated; legacy frontend cleanup complete | Update and Delete are not migrated. |
| Reports | Not migrated | Requires a separate capability audit before implementation. |
| Budget | Not migrated | Requires a separate capability audit before implementation. |
| Settings | Not migrated | Requires a separate capability audit before implementation. |

## Completed Migration

### Goals Read

- `GoalsPage` reads from `useGoalsReadQuery`.
- `DashboardGoalsPreview` also uses `useGoalsReadQuery`; both share the same React Query cache.
- `useGoalsReadQuery` uses `dashboardV4Keys.plan.goals()`.
- `dashboardV4Client.getGoals()` calls `GET /api/goals`.
- The existing Goals UI structure and derived progress/summary values are retained.
- The read DTO reflects the current API response; it does not invent a goal month or deadline.

### Goals Create

- `dashboardV4Client.createGoal()` calls `POST /api/goals`.
- `useCreateGoalMutation` invalidates `dashboardV4Keys.plan.goals()` after success.
- `GoalCreateModal` is retained with its existing fields and validation; its submit now uses the V4 mutation.
- The modal displays API error detail, disables actions while pending, and closes after success.

### Goals Deposit

- `dashboardV4Client.depositGoal(id, request)` calls `POST /api/goals/{id}/deposit`.
- `useDepositGoalMutation` invalidates `dashboardV4Keys.plan.goals()` and reuses `invalidateAfterTransactionWrite`.
- The shared transaction-write invalidation covers transactions, home, accounts, and assets.
- `GoalDepositModal` and its existing amount/account selection UI are retained. The page supplies mutation pending/error state and closes on success.
- The page refreshes its legacy `AccountRepository` account list after a successful deposit so balances shown on the next deposit are current.

### Legacy Goal Frontend Boundary

- Legacy frontend `GoalPage.tsx`, `goalStore.ts`, and `infrastructure/api/GoalService.ts` have been removed after repository reference checks found no active frontend consumers.
- The legacy frontend cleanup is complete; V4 Goals Read/Create/Deposit and Dashboard Goals Preview remain on React Query and the V4 client.
- Backend `LifeDashboard.Application/Services/GoalService.cs` remains in place because it is used by the API/Application layer. Do not confuse it with the removed frontend `GoalService.ts`.

### Goals Purchase

- `GoalsPage` opens `GoalPurchaseModal` for active purchase goals.
- The modal submits actual purchase amount, account, expense category, and note through `usePurchaseGoalMutation`.
- `dashboardV4Client.purchaseGoal()` calls `POST /api/goals/{id}/purchase`.
- Success invalidates the goals cache and shared transaction-write reads such as transactions, Home, accounts, and assets.
- API conflict/error details keep the modal open and are shown to the user.
- Living-bucket categories are excluded from the purchase category selector because the backend rejects them for Goal Purchase.

## Current Data Flow

### Goals Read

```text
GoalsPage
  -> useGoalsReadQuery
  -> dashboardV4Client.getGoals()
  -> GET /api/goals
  -> React Query cache: dashboardV4Keys.plan.goals()
```

### Goals Create

```text
GoalCreateModal
  -> GoalsPage submit handler
  -> useCreateGoalMutation
  -> dashboardV4Client.createGoal()
  -> POST /api/goals
  -> invalidate Goals query
```

### Goals Deposit

```text
GoalDepositModal
  -> GoalsPage submit handler
  -> useDepositGoalMutation
  -> dashboardV4Client.depositGoal()
  -> POST /api/goals/{id}/deposit
  -> invalidate Goals, transactions, home, accounts, and assets
```

### Dashboard Goals Preview

```text
DashboardGoalsPreview
  -> useGoalsReadQuery
  -> shared dashboardV4Keys.plan.goals() cache
```

### Goals Purchase

```text
GoalsPage
  -> GoalPurchaseModal
  -> usePurchaseGoalMutation
  -> dashboardV4Client.purchaseGoal()
  -> POST /api/goals/{id}/purchase
  -> invalidate Goals and transaction-write reads
```

## Backend Contract

The existing backend contracts used by the completed Goals slices are:

| Endpoint | Response |
|---|---|
| `GET /api/goals` | `200 OK`, list of `GoalDto` |
| `POST /api/goals` | `201 Created`, created `GoalDto` |
| `POST /api/goals/{id}/deposit` | `200 OK`, updated `GoalDto` |
| `POST /api/goals/{id}/purchase` | `200 OK`, updated `GoalDto` |

The current `GoalDto` does not provide a goal month or deadline. Do not add these fields to frontend DTOs, create mock values for them, or otherwise assume they exist without a backend contract change.

## Intent Gaps / Not Yet Migrated

- Goal month / deadline: not supported by the current Backend or Domain contract; do not mock or add frontend fields.
- Goal Update: not migrated.
- Goal Delete: not migrated.

## Recommended Next Steps

Choose the next migration after reviewing product priority and the existing contract:

1. Goal Update/Delete migration using only existing Backend contracts.
2. Another unfinished Feature Intent item: Reports, Budget, or Settings.

Do not modify Backend contracts or add Goal fields such as month/deadline without an approved Backend contract change. Preserve `GoalController` and backend `GoalService.cs`; only the retired frontend legacy boundary was removed.

## Latest Completed Work

Goal Purchase migration:

- Added V4 Goal Purchase mutation and modal integration on the Goals page.
- Reused the existing `POST /api/goals/{id}/purchase` contract without changing the Backend.
- Added pending/error/loading behavior and shared cache invalidation.
- Verification:
  - Goal Purchase/Goals tests passed: 32 tests across 3 targeted test files.
  - `npm run build` succeeded.
  - Vite reported only the existing large-chunk warning.

Dashboard Goals Preview and legacy Goal frontend cleanup:

- Updated `src/presentation/components/dashboard-v4/dashboard/DashboardGoalsPreview.tsx` to use `useGoalsReadQuery`.
- Added `src/presentation/components/dashboard-v4/dashboard/DashboardGoalsPreview.test.tsx`.
- Removed the unused frontend `src/presentation/pages/GoalPage.tsx`, `src/application/stores/goalStore.ts`, and `src/infrastructure/api/GoalService.ts` after confirming no frontend consumers.
- Verification:
  - `npm test -- DashboardGoalsPreview` passed.
  - `npm test -- Goals` passed after frontend legacy cleanup.
  - ESLint passed for the Dashboard Goals Preview changes.
  - `npx vite build` succeeded (the build reports a large-chunk warning).
  - `git diff --check` passed.
