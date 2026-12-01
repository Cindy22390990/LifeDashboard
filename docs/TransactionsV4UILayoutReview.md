# Transactions V4 UI Layout Review

## Scope

Frontend-only Read Slice layout review for Dashboard V4 Transactions.

No Backend, API, Contract, mutation, governance document or application data source was changed.

## Original Mismatch

Before this layout alignment, the implementation already had correct Read Slice components but presented them too much like generic feature placeholders:

- the header had no wireframe-like menu/title/date hierarchy
- the search control included label-like styling instead of a direct search placeholder
- the toolbar did not clearly separate search/month from filter/account/calendar
- the summary section was a generic three-card block with insufficient wireframe emphasis
- date groups existed but the overall page spacing and hierarchy did not place the transaction list as the primary content
- the old create affordance and navigation residue were not fully removed in documentation and CSS residue

No component was reorganized as a duplicate; the fix is composition and CSS alignment.

## Old UI Removed

Removed or no longer used by the Transactions Read Slice:

- old transaction creation-first form layout
- `BottomNavigation` in the Transactions page
- mutation/add-transaction action
- old feature-card/list composition

The toolbar retains an optional visual empty slot but does not render a mutation button.

## New Layout Mapping

Current structure:

```text
TransactionsPage
  TransactionsHeader
  TransactionToolbar
  TransactionSummaryCards
  TransactionList
    TransactionDateGroup
      TransactionItem
  LoadMoreBar
```

Header:

- menu button
- transaction title
- current date

Toolbar:

- search
- month selector
- type filter
- account selector
- calendar affordance
- no create/mutation button

Summary:

- monthly income
- monthly expense
- net amount

List:

- grouped by date
- date label
- daily net amount
- transaction rows

Load More:

- visible/total page indicator
- load-more control

Aligned wireframe order:

```text
Header
  menu
  title
  date
Toolbar
  search
  month selector
Filter row
  all/expense/income
  account
  calendar
Summary
  income
  expense
  net
Transaction list
  date group
  daily net
  transaction rows
Load more
```

## Layout Implementation

- header uses a 42px menu area, title column and date column
- transaction title has no extra eyebrow text
- search is a direct placeholder input
- month selector is grouped beside search
- filter controls occupy a separate row
- summary cards occupy a three-column row on desktop
- transaction list remains the primary full-width content
- date group headers split date and daily net
- load-more is a dedicated section

## Screenshots

No screenshot artifact was available in this session.

## Component Boundary

`TransactionsPage` owns:

- local filter state
- mock-to-ViewModel mapping
- date-group ViewModel creation
- list/summary/page composition

ViewModel boundary:

- `TransactionViewModel`
- `TransactionDateGroupViewModel`
- `TransactionSummaryViewModel`

Components receive only ViewModel/primitive props.

No transaction component:

- imports mock data
- imports API DTO
- calls mapper
- calls HTTP/client
- performs business calculations

## Date and Summary Responsibility

`transactionMapper.ts` owns:

- mock/API item mapping
- date display label mapping
- date grouping
- daily net calculation
- summary income/expense/net mapping

Components only render mapped values.

## Remaining Gaps

### API Integration

- mock data is still used
- `TransactionApiItemDto`/`TransactionApiSummaryDto` are not yet connected to TanStack Query
- future API hook must replace mock adapter only

### Mutation

- no create/update/delete UI behavior
- no mutation hook or request state

### Tests

- no dedicated frontend Transactions component/mapper test suite found
- add tests for:
  - mock/API item mapping
  - date grouping
  - summary net calculation
  - filtering
  - load-more boundary
  - empty/loading/error states

## Responsive Layout

- desktop: toolbar/search/month/filter aligned in rows
- mobile: toolbar and summary stack vertically
- transaction rows remain readable
- date headers remain separated
- load-more remains full-width
