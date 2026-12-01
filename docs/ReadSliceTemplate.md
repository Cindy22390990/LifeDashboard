# Dashboard V4 Read Slice Template

This document extracts reusable frontend implementation rules from the Transactions Read Slice Architecture Review.

It is an implementation guideline, not a governance or contract-freeze document.

## 1. Standard Read Slice Flow

```text
Mock or API
  ↓
DTO / Mock Adapter
  ↓
Mapper
  ↓
Feature ViewModel
  ↓
Page State
  ↓
Presentational Components
```

Rules:

- Components must not call HTTP or read raw response DTOs.
- Components must receive a Feature ViewModel or primitive props.
- Mock and API mappings must be isolated behind an adapter/mapper.
- Date, grouping and derived display fields belong in the mapper/view-model layer.
- Privacy masking may be UI-store behavior, but must not alter raw ViewModel values.
- Loading, Empty and Error are page/query concerns, not item components.

## 2. Standard Directory Structure

```text
presentation/pages/dashboard-v4/<feature>/
  <Feature>Page.tsx
  <feature>Mock.ts
  <feature>Mapper.ts
  types/
    <Feature>ApiDto.ts
    <Feature>ViewModel.ts
    index.ts

presentation/components/dashboard-v4/<feature>/
  <Feature>Header.tsx
  <Feature>Toolbar.tsx
  <Feature>SummaryCards.tsx
  <Feature>List.tsx
  <Feature>Item.tsx
  <Feature>EmptyState.tsx
  <Feature>LoadMoreBar.tsx
```

Keep shared UI primitives in `presentation/components/dashboard-v4/common/`.

## 3. Standard Types

Each Read Slice should separate:

- API DTO:
  - reflects backend JSON names and canonical enum strings
  - nullable fields remain explicit
- ViewModel:
  - presentation-ready names
  - normalized enums
  - display labels and grouped rows
- Filter State:
  - local UI state
  - URL state if shareable
  - server state via TanStack Query only

Do not place API types in components.

Do not let components import `transactionsMock.ts`, mock account arrays or mock goal arrays.

## 4. Standard Mapper Rules

Allowed:

- DTO -> ViewModel mapping
- Mock -> ViewModel mapping
- enum normalization and fallback
- null/empty handling
- date parsing for display
- grouping
- derived display values
- summary totals already supplied by backend

Avoid:

- HTTP requests
- React hooks or component state
- Axios/fetch error parsing
- Zustand mutations
- UI rendering decisions
- calculating backend-owned financial totals in the frontend

The backend owns money totals and domain calculations. The frontend may only derive presentation-only values such as labels, formatting and grouping.

## 5. State Template

Use:

- local state:
  - search text
  - selected filter
  - month navigation
  - visible count for a mock-only page
- URL query:
  - search
  - month/date
  - account/category/type
  - pagination
  - state that must survive refresh or share
- TanStack Query:
  - API server state
  - loading/error/empty/cache/invalidate behavior
- Zustand:
  - cross-page UI preference
  - privacy display
  - bottom-sheet UI state
  - not transaction/account/category/goal server lists

Zustand must not store API response arrays for Read Slices.

## 6. Loading / Empty / Error

Every Read Slice page should define:

- Loading:
  - skeleton or loading placeholder
- Empty:
  - no data or no matching data
- Error:
  - use `ApiError`
  - no component parses Axios/fetch error
- Retry:
  - page/query boundary
- Success:
  - render only ViewModels

## 1. Accounts Read Slice

Status:

- Account Read Contract v1 exists.
- Backend `GET /api/accounts` exists.
- frontend AccountsPage read integration exists.

Recommended structure:

```text
AccountsPage
  - AccountSummaryCards
  - AccountTypeSection
  - AccountItem
  - AccountEmptyState
  - AccountLoading/Error
```

DTO boundary:

- `id`
- `name`
- `accountType`
- `balance`
- `totalAssets`

ViewModel:

- normalized account type
- display name
- formatted/bare balance
- grouped Cashflow/Saving/Invest items

Rules:

- frontend must not sum account balances to recreate `totalAssets`
- no Net Worth label
- no account CRUD fields in Read v1
- no pagination/filter unless a later contract freezes it

API replacement:

- use existing TanStack Query hook/path
- components depend on Account ViewModel only

## 2. Categories Read Slice

Status:

- Category Read Contract v1 exists.
- Backend `GET /api/categories` exists.
- frontend page is integrated.

Recommended structure:

```text
CategoriesPage
  - CategoryToolbar
  - CategorySummaryCards
  - CategoryList
  - CategoryItem
  - CategoryEmptyState
  - LoadMore/ComingSoon if approved
```

DTO boundary:

- `id`
- `name`
- `icon`
- `bucketType`
- `createdAt`

ViewModel:

- display name
- display icon
- bucket label
- normalized bucket enum

Rules:

- Do not infer Expense/Income category type from `bucketType`.
- Do not add default category or monthly count without a frozen contract.
- Do not mix Category CRUD/management state into Read v1.
- Components receive ViewModel only.

API replacement:

- use TanStack Query
- mapper owns canonical bucket labels and fallback

## 3. Budgets Read Slice

Status:

- Legacy Budget Radar exists.
- V4 `/api/budgets/current` is not yet frozen.
- V4 BudgetPage is still a skeleton.

Recommended structure:

```text
BudgetPage
  - BudgetPeriodToolbar
  - BudgetSummaryCards
  - BudgetProgress
  - CategoryBudgetList
  - CategoryBudgetItem
  - FixedCommitmentSummary
  - BudgetEmpty/Error
```

DTO boundary:

- only use fields approved by the frozen Budget contract
- do not mix legacy Radar DTO fields with V4 Budget fields

ViewModel:

- period
- total budget
- spent
- remaining
- progress percent
- category allocations
- fixed commitment reserved amount

Rules:

- backend owns total and remaining calculations
- frontend may calculate only display progress percentage if the contract explicitly allows it
- do not mix Category Budget and Fixed Commitment without frozen relationship rules
- do not infer missing period/year/month semantics

API replacement:

- wait for contract freeze
- use TanStack Query with a dedicated budget key
- components receive ViewModel only

## 4. Goals Read Slice

Status:

- Legacy Goal CRUD/deposit/purchase exists.
- V4 GoalsPage is still a skeleton.
- V4 Goal summary contract is not frozen.

Recommended structure:

```text
GoalsPage
  - GoalsSummaryCards
  - GoalProgressBar
  - GoalList
  - GoalItem
  - GoalEmpty/Error
```

DTO boundary:

- wait for a frozen V4 Goal read DTO
- do not reuse legacy `GoalDto` without mapper review

ViewModel:

- goal id
- name
- target
- current
- remaining
- progress percent
- target date
- status

Rules:

- backend owns amount/progress calculations
- funding source and transaction relationship must be frozen
- do not mix Goal funding with Transaction write without contract approval
- no frontend goal aggregation if the backend supplies summary fields

API replacement:

- define a dedicated TanStack Query hook
- components receive ViewModel only

## 5. Dashboard Home API Integration

Dashboard Home is a read composition, but it is not a general Dashboard Summary replacement.

Existing V4 Home API:

- business date
- daily spending limit
- daily spent
- daily remaining
- monthly saved/invested progress
- today's transactions

Recommended structure:

```text
DashboardV4HomePage
  - DashboardHero
  - DashboardSummaryCards
  - QuickActions
  - RecentTransactions
  - AccountsPreview
  - GoalsPreview
  - BudgetPreview
  - Insights
```

Rules:

- `Dashboard Summary` is a separate read slice and must not be mixed into V4 Home DTO unless the contract is frozen.
- Account preview can use Accounts Read Model, but must not call the legacy account store.
- Goal/Budget previews require their own frozen read models.
- Recent Transactions uses the Transactions read ViewModel, not direct DTO.
- Insights must not calculate financial truth without a backend contract.

Current replacement point:

- use existing `useDashboardHomeQuery` for V4 Home
- use existing account/category/transaction hooks for real previews only after integration freeze
- keep mock previews isolated until backend read contracts are approved

## 7. Cross-Feature Implementation Checklist

Before implementing a future Read Slice:

1. Freeze domain meaning.
2. Freeze API/DTO contract.
3. Identify Source of Truth.
4. Define ViewModel.
5. Create mapper, including API and mock adapters.
6. Create TanStack Query hook.
7. Use local state only for UI/filter state.
8. Build presentational components.
9. Add Loading/Empty/Error.
10. Add frontend mapper/component tests.
11. Verify no component imports mock/DTO/HTTP.
12. Run build, type check and lint.

## 8. Common Test Boundary

At minimum, each Read Slice should test:

- DTO -> ViewModel mapping
- enum fallback
- null/empty handling
- date display or grouping
- filter combination
- loading state
- empty state
- error state
- privacy masking if money is displayed

Mock adapter tests are useful while backend integration is pending.

## 9. Final Architecture Decision

Transactions established the reusable frontend Read Slice pattern:

- Mock/API adapter
- DTO/ViewModel separation
- mapper-owned derivation
- local filter state
- TanStack Query for API server state
- presentational components
- testable boundary

Use this template for Accounts and Categories, and wait for domain/API freeze before applying it to Goals, Budgets or Reports.
