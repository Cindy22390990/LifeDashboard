# Transactions Date Grouping Read Slice Review

## Scope

Frontend-only refactor of the Transactions Read Slice date-grouping responsibility.

No Backend, API, Contract, mutation or governance document behavior was changed.

## Before

The previous flow was:

```text
TransactionViewModel[]
  ↓
TransactionList
  ↓
Map by date
  ↓
TransactionDateGroup props
```

Issues:

- `TransactionList` owned grouping logic.
- `TransactionDateGroup` received split primitive props instead of a single group ViewModel.
- Component code partially repeated mapper responsibilities.
- Future API integration would require moving grouping logic again.

## After

The refactored flow is:

```text
TransactionViewModel[]
  ↓
mapTransactionDateGroups
  ↓
TransactionDateGroupViewModel[]
  ↓
TransactionList
  ↓
TransactionDateGroup
```

Responsibilities:

- Page:
  - owns mock/API data source selection
  - owns filter state
  - maps transaction ViewModels
  - asks the mapper to create date groups
- Mapper:
  - groups by date key
  - derives date display label
  - derives daily net amount
  - creates `TransactionDateGroupViewModel[]`
- `TransactionList`:
  - receives only date groups
  - handles empty state
  - renders date groups
- `TransactionDateGroup`:
  - receives one `TransactionDateGroupViewModel`
  - renders date label, net amount and items
- `TransactionItem`:
  - receives one `TransactionViewModel`
  - renders only item presentation

## Updated ViewModel

`TransactionDateGroupViewModel` contains:

- `date`
- `dateLabel`
- `netAmount`
- `transactions`

## Mapper Responsibility

`mapTransactionDateGroups()` owns:

- grouping transactions by date
- selecting the display date label
- calculating the daily net amount
- returning a stable date-group array

React components do not calculate daily net or group records.

## Component Dependency Check

| Component | Dependency | Status |
|---|---|---|
| `TransactionList` | `TransactionDateGroupViewModel[]` | Ready |
| `TransactionDateGroup` | `TransactionDateGroupViewModel` | Ready |
| `TransactionItem` | `TransactionViewModel` | Ready |

No component imports:

- Mock DTO
- API DTO
- API client
- HTTP library
- mapper

## Reusability

The date-group pattern can be reused by future read slices with grouped records:

- Accounts:
  - group by account type
- Categories:
  - group by bucket type
- Transactions:
  - group by date
- Goals:
  - group by status or target period
- Budgets:
  - group by category or period

The mapper should remain responsible for the grouping key and derived aggregate.

## Remaining Risks

- Date display grouping depends on `transactionDate` being a valid ISO date.
- Empty and invalid date behavior should be covered by tests.
- Group ordering is currently insertion/group order; a future API flow should define explicit sort order.
- Daily net calculation excludes transfer according to the existing transaction view model rules.
- Frontend test coverage is not present in the repository.

## Validation

Required validation:

- `npm run build`
- `npx tsc -b --pretty false`
- `npx eslint` for changed Transactions files

No backend or documentation behavior was changed.
