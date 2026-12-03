# Category Initialization Feature Integration Analysis

## Scope

This analysis maps Frontend Category-dependent mutations to the proposed `RequireCategoryInitialization` capability guard.

It is read-only and does not change React source, routes, API contracts, or Backend enforcement.

The analysis covers the existing Transaction, Category, Budget/Radar, Dashboard, and Report feature paths.

## 1. Mutation Dependency Map

| Feature | Action | Depends on Category | Hard Guard | Reason |
|---|---|---:|---:|---|
| V4 Transaction | Create Expense | Yes | Yes | `TransactionBottomSheet` requires `categoryId` for Expense and sends it through `useCreateTransactionMutation`. |
| V4 Transaction | Create Income | Yes | Yes | The mutation accepts Category; Income can use Category even though the UI currently labels it as optional. Backend validation determines compatibility. |
| V4 Transaction | Create Transfer | No | No | The bottom sheet explicitly sends `categoryId: null` and hides the Category selector. |
| V4 Transaction | Quick Create | Possibly/Backend-resolved | Yes | `useQuickCreateTransactionMutation` sends transaction type/amount; backend resolves account, Category, and date. A backend-failed Category resolution should not bypass the initialization policy. |
| V4 Transaction | Edit / change Category | Yes, if assignment changes | Yes | No V4 edit mutation is currently implemented in the searched Frontend. A future update operation should require the guard when it assigns or changes Category. |
| V4 Transaction | Read/list/filter/delete | No | No | Read and filter flows use `useTransactionsInfiniteQuery`/read APIs and do not require a default Template Category. |
| Legacy Transaction | Create | Yes | Yes | `TransactionRepository.create` creates an Expense/Income transaction and `transactionStore.addTransaction` is the mutation boundary. |
| Legacy Transaction | Delete | No | No | `TransactionRepository.delete` and store `removeTransaction` do not assign a Category. |
| Category | Read | No | No | `useCategoriesReadQuery` and `CategoryService.getAll` only read Categories. |
| Category | Create | No | No | Custom Category creation is a recovery/self-service action. It should remain available while initialization is pending. No current UI create mutation exists, but the store/API helper supports it. |
| Category | Update/Edit | No direct initialization dependency | No | `CategoriesPage` uses `CategoryService.update`; editing an existing Category should not require default-copy completion. |
| Category | Delete | No direct initialization dependency | No | `categoryStore.removeCategory` exists but is not currently called by `CategoriesPage`. Deletion should not recreate or initialize Templates. |
| Category Template Copy | UI copy action | Yes | Yes | No Template copy UI or API call currently exists in the searched Frontend. Future copy UI should use the capability guard and server-side Copy API rather than direct category mutation. |
| Accounts | Create/update/read | No | No | Account mutations do not assign or require a Category. |
| Goals | Create/update/read | Usually no | No | No current Goal mutation selects a Category; category filtering is not in the searched creation flow. |
| Fixed commitments | Create/update/read | Usually no | No | No direct Category dependency is visible in its current Frontend API/store. |
| Budget Radar | Read | No in current API | No | `BudgetRadarService.getRadar` reads Radar state and does not contain Category initialization logic. Future Budget initialization would need a separate capability guard. |
| Dashboard | Read | No | No | Dashboard/Home/Summary APIs aggregate existing data and do not require creation of default Categories. |
| Reports | Read/filter | No | No | `ReportsPage` reads monthly report data and changes period locally. Existing report data remains readable without initialization. |
| Statistics | Read | No | No | Statistics are read aggregations, not Category-copy mutations. |
| Settings/Profile | Read/update | No | No | Authentication and product settings remain independent of Category capability. |

## 2. Guard Placement

### A. Route level

**Fit: partial**

Route-level guarding can wrap a dedicated `/transactions/create` route or a future `/categories/template-copy` route.

It is not the best fit for the current `/dashboard-v4/transactions` route because the page combines:

- transaction list reads;
- filters;
- account/category reads;
- opening the create bottom sheet.

A route guard would block reading existing Transactions and independent UI data.

### B. Page component level

**Fit: partial**

`TransactionsPage` could hide or replace the Create button and bottom sheet.

Advantages:

- Small change surface.
- Visible in the page using the mutation.

Disadvantages:

- It does not protect direct calls from another component/store.
- Read-only route behavior could be mixed with write behavior.
- Legacy and V4 mutation entry points can diverge.

### C. Feature component level

**Fit: strongest for Transaction UI**

Wrap or inspect capability at [TransactionBottomSheet](../LifeDashboard.Web/src/presentation/components/dashboard-v4/common/TransactionBottomSheet.tsx):

- Expense/Income create UI;
- Quick Create UI, if it is added to this component;
- Category selector and submit handler;
- mutation pending/error UI.

It can hide/disable submit for `InProgress` or `RetryableFailure`, while still allowing Transfer and read-only UI according to product rules.

Category editor and list are not category-initialization mutations. They do not need this guard.

### D. Mutation handler level

**Fit: strongest complete boundary**

Place capability checking in or immediately around mutation hooks/services:

- `useCreateTransactionMutation`;
- `useQuickCreateTransactionMutation`;
- future `useUpdateTransactionMutation`;
- future Template copy mutation;
- legacy `TransactionStore.addTransaction`.

The mutation layer is the single shared boundary across UI entry points.

However, the Frontend guard alone is not authoritative; Backend Application guard remains the final enforcement.

### Recommendation

Use both feature-component UX and mutation-handler protection:

1. Wrap or gate the Transaction mutation UI in `RequireCategoryInitialization`.
2. Also guard mutation functions in Application/mutation hooks before POST.
3. Do not guard read queries, Budget/Radar reads, Reports, Dashboard reads, Category reads, or Category CRUD.

Do not add the guard at App root or around `DashboardShell`.

## 3. Failure UX

### Pending

For `InProgress`:

- Render [OnboardingPendingPage](../LifeDashboard.Web/src/presentation/pages/onboarding/OnboardingPendingPage.tsx) for the guarded mutation route/action if the page is fully gated.
- If only the bottom sheet/action is gated, keep the transaction list visible and replace the Create/Submit UI with a pending message.
- Do not show Retry.
- Logout remains available through existing Authentication UI.

The read flow should not be blocked.

### RetryableFailure

For `RetryableFailure`:

- Render [OnboardingFailurePage](../LifeDashboard.Web/src/presentation/pages/onboarding/OnboardingFailurePage.tsx).
- Show `初始化失敗`.
- Enable Retry only while `canRetry=true`.
- Retry calls `useOnboardingStore.retryInitialization()`.
- On success, reload status and re-enable the original Transaction/Template mutation.
- Keep the existing JWT and allow independent pages/APIs.

### Mutation rejected

If the API rejects a mutation despite Frontend status:

- map the existing initialization error code;
- do not turn authentication into a login failure;
- do not retry automatically;
- direct Category-dependent writes to the failure/pending UX;
- keep existing form values when possible;
- preserve Account/Category selection state.

For Category update/create/delete or read flows, use existing feature errors rather than the Category initialization error unless Backend explicitly returns it.

### Status API error

If status loading fails:

- do not infer `Completed`;
- keep the mutation disabled for pending/inconclusive state;
- keep independent reads available;
- show `onboardingStore.error`;
- do not show `canRetry=true` unless API data explicitly says so.

## 4. Current Component Boundaries

The main mutation boundary is:

```text
TransactionsPage
  -> TransactionToolbar onCreate
  -> TransactionBottomSheet
      -> useCreateTransactionMutation
      -> dashboardV4Client.createTransaction
      -> POST /api/transactions
```

Recommended UX nesting:

```text
TransactionsPage
  -> existing read/filter/list UI
  -> RequireCategoryInitialization
      -> TransactionBottomSheet
```

Only the bottom sheet/action is guarded, not the transaction read route.

Category page boundary:

```text
CategoriesPage
  -> useCategoriesReadQuery
  -> update mutation
  -> CategoryService.update
```

It should not be wrapped in `RequireCategoryInitialization` for read/update.

Budget and Radar:

```text
BudgetPage
  -> useBudgetRadarStore.fetchRadar
  -> GET /api/budget/radar
```

No Category guard today. Future Budget initialization requires a separate guard.

Reports/Dashboard:

```text
Home/Dashboard/Reports
  -> read APIs/stores
  -> no Category copy mutation
```

No Category guard.

## 5. Confirmed Decisions

- Full transaction page does not need a global Category guard.
- The best frontend boundary is the Transaction create/quick-create mutation UI.
- Future mutation handler guard provides shared protection across UI entry points.
- Category CRUD is not blocked by Category initialization.
- Reads/Reports/Dashboard/Budget/Radar remain available unless future domain rules change.
- Transfer transactions do not require a Category guard.
- Quick Create can require guard because Backend resolves a Category.
- Legacy create store can require the same guard when used.

## 6. Open Questions

- Whether Income currently also requires guard or only Expense mutation is strictly blocked.
- Whether `TransactionBottomSheet` should always be wrapped or only render a warning inside it.
- Whether Quick Create is exposed in the current UI.
- Whether V4 edit transaction UI exists in later route/page work.
- Whether Category update should be a recovery action that remains enabled during `InProgress`.

## 7. Future Tasks

1. Add capability guard at `TransactionBottomSheet` create/submit boundary.
2. Add guard protection to `useCreateTransactionMutation` and future edit/quick hooks.
3. Leave read, delete, account, dashboard, report, and category CRUD behavior unguarded.
4. Map Backend initialization error codes to the pending/failure UI.
5. Do not wrap `DashboardShell` or entire read routes.
6. Add separate guards for future Budget/Preference/Radar mutations.
