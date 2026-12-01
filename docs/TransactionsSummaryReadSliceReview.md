# Transactions Summary Read Slice Review

## Scope

Frontend-only enhancement of the Transactions Summary Cards for the existing Dashboard V4 Read Slice.

No Backend, API, Contract or documentation behavior was changed.

## DTO Boundary

Mock summary adapter:

```ts
{
  income: number;
  expense: number;
  net: number;
}
```

Future API summary DTO boundary:

```ts
{
  totalIncome: number;
  totalExpense: number;
}
```

The DTO shapes remain separate from the UI ViewModel.

## ViewModel Boundary

`TransactionSummaryViewModel` is the single UI data source:

```ts
{
  income: number;
  expense: number;
  net: number;
}
```

`TransactionSummaryCards` receives only this ViewModel.

The component:

- does not read mock summary data
- does not read API DTO fields
- does not calculate `net`
- only renders and formats ViewModel values

## Mapper Responsibility

`mapTransactionMockSummary()` maps mock data to `TransactionSummaryViewModel`.

`mapTransactionApiSummary()` maps:

- `totalIncome`
- `totalExpense`

to:

- `income`
- `expense`
- `net`

The mapper calculates `net = income - expense`.

This calculation is presentation/model aggregation, while React components contain no business calculation.

## Component Dependency

`TransactionSummaryCards` dependencies:

- `TransactionSummaryViewModel`
- privacy display store
- currency formatter

It does not depend on:

- `transactionMockSummary`
- `TransactionApiSummaryDto`
- HTTP/client state
- Account/Transaction DTOs

## Page Boundary

`TransactionsPage` maps mock summary data through `mapTransactionMockSummary()` and passes the resulting ViewModel to `TransactionSummaryCards`.

Future API integration should replace only:

- mock adapter
- page data source/hook

It should not change component props or item rendering.

## Future API Replacement

Future API flow:

```text
Transaction API response summary
  ↓
TransactionApiSummaryDto
  ↓
mapTransactionApiSummary
  ↓
TransactionSummaryViewModel
  ↓
TransactionSummaryCards
```

No component redesign is required.

## Read Slice Readiness

| Item | Status |
|---|---|
| ViewModel single data source | Ready |
| Component isolation | Ready |
| Mock adapter | Ready |
| API summary mapper | Ready |
| No component business calculation | Ready |
| HTTP/DTO dependency in component | Missing |
| Automated summary test | Missing |

Overall:

- Summary Read Slice boundary is ready for API adapter replacement.
- Frontend test coverage should be added before feature freeze.
