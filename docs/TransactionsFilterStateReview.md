# Transactions Filter State Review

## Scope

Frontend-only state boundary for the V4 Transactions Read Slice.

No Backend, API, mutation or governance document was changed.

## State Ownership

`TransactionsPage` owns the complete filter state:

```ts
interface TransactionFilterStateViewModel {
  query: string;
  selectedMonth: string;
  account: string;
  type: 'all' | 'income' | 'expense';
}
```

The Page remains the owner of:

- search text
- selected month
- selected account
- transaction type
- load-more visible count

The Toolbar is controlled through props and callbacks. It does not own or calculate filter state.

## Component Boundary

`TransactionToolbar` receives:

- `TransactionFilterStateViewModel`
- month display label
- account option labels
- callbacks

It does not:

- import mock data
- import API DTO
- call a mapper
- call HTTP
- calculate query parameters

Search, month, account and type controls only emit state callbacks.

## Query Mapping Readiness

The state can map directly to future `/api/transactions` query inputs:

| Filter State | Future Query |
|---|---|
| `query` | `keyword` |
| `selectedMonth` | `year`, `month` |
| `account` | `accountId` |
| `type` | `transactionType` |
| Load-more count | `page`, `pageSize` |

Before API integration:

- account display name must be replaced or supplemented with an account ID
- selected month must be validated as `YYYY-MM`
- type values must map to `Expense`, `Income` or `Transfer`

## State Choice

Local React state is appropriate for the current Read Slice:

- no cross-page filter reuse
- no persistent preference requirement
- no server mutation
- filters are presentation and mock-read concerns

URL Query is recommended for a future API-connected page if:

- browser refresh should preserve filters
- filters should be shareable
- pagination should be addressable

Zustand is not recommended for list/filter server state.

## Remaining Risks

- selected account currently stores display name rather than account ID
- mock filtering includes `selectedMonth`, but the future API should own month filtering
- load-more state is local UI state and will later align with `page/pageSize`
- search matching should move to API `keyword` semantics
- URL state and browser history are not implemented
