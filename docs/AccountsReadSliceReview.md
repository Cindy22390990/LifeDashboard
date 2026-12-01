# Accounts Read Slice Review

## Scope

Frontend-only Accounts Read Slice implementation based on the Dashboard V4 Read Slice template.

No Backend, API, Domain, database, contract or existing documentation was changed.

## 1. Mock Data Shape

The current mock response is:

```json
{
  "totalAssets": 63721,
  "items": [
    {
      "id": "acct-1",
      "name": "華南銀行",
      "accountType": "Cashflow",
      "balance": 42821
    }
  ]
}
```

## 2. Current API DTO Boundary

The existing frozen Accounts API DTO shape is represented by:

- `totalAssets`
- `items[]`
- `id`
- `name`
- `accountType`
- `balance`

No pagination, account status, net-worth, liability or CRUD fields are included.

## 3. Mapping Gap

The mock and API shapes are structurally close.

Differences:

- Account API enum is canonical string:
  - `Cashflow`
  - `Saving`
  - `Invest`
- ViewModel enum is normalized:
  - `cashflow`
  - `saving`
  - `invest`
  - `unknown`
- ViewModel has presentation-ready item grouping and account count.
- The mapper owns total-assets copy and account-item normalization.

## 4. ViewModel Boundary

Created:

- `AccountViewModel`
- `AccountsViewModel`
- `AccountViewModelType`

ViewModel fields:

- `id`
- `name`
- `accountType`
- `balance`
- `totalAssets`
- `accountCount`
- `items`

The components depend on ViewModel fields only.

## 5. Component Boundary

Created components:

- `AccountSummaryCards`
- `AccountTypeSection`
- `AccountItem`
- `AccountEmptyState`
- `AccountsLoadingState`

Component rules:

- No component imports the mock response.
- No component imports API DTO types.
- No component calls HTTP.
- No component performs backend total-assets calculation.
- Account grouping is supplied from the mapped ViewModel.

## 6. Mock Adapter

Created:

- `accountsMock.ts`
- `accountMapper.ts`

The mock adapter maps the mock response through the same ViewModel mapper used for future API DTO mapping.

## 7. State Boundary

Current mock page state:

- no server state
- no global account store required

Future API integration:

- TanStack Query owns loading, success, error and cache.
- Page/feature components consume mapped ViewModel.
- Local state is not needed for account list data.
- Zustand is not used for Account server data.

## 8. Loading / Empty / Error

The component boundary includes:

- Summary loading/error props
- Type-section loading
- Empty account-type state
- Dedicated loading state

Current mock page:

- renders summary and account sections immediately
- can be extended to TanStack Query states without changing item components

## 9. API Replacement Point

Future API integration should occur in:

- `AccountsPage.tsx`
- a dedicated TanStack Query hook
- `accountMapper.ts`

No component redesign should be required.

## 10. Read Slice Readiness

| Item | Status |
|---|---|
| UI Component Boundary | Ready |
| ViewModel Boundary | Ready |
| DTO Boundary | Ready |
| Mapper Boundary | Ready |
| Mock Isolation | Ready |
| API Replacement Ready | Ready |
| Automated Frontend Test Boundary | Missing |

Final status:

- Accounts Read Slice UI is ready for API adapter replacement.
- Frontend component/mapper tests are still recommended before final feature freeze.

## 11. Implementation Review

### Component Dependency Check

| Component | Dependency | Status | Finding |
|---|---|---|---|
| `AccountsPage` | Mock adapter + ViewModel | Ready with mock | Page currently maps `accountsMockResponse` itself; it should switch to the TanStack Query hook for API replacement. |
| `AccountSummaryCards` | ViewModel primitives + privacy store | Ready | Includes loading/error props, but the mock page does not currently pass loading/error state. |
| `AccountTypeSection` | `AccountViewModel[]` | Ready | Components receive grouped ViewModels. |
| `AccountItem` | `AccountViewModel` | Ready | No API/DTO/mock/HTTP dependency. |
| `AccountEmptyState` | Primitive label | Ready | Presentational only. |
| `AccountsLoadingState` | No feature data | Ready | Presentational only. |

### Data Flow Review

Current mock flow:

```text
accountsMockResponse
  ↓
accountMapper
  ↓
AccountsViewModel
  ↓
AccountsPage
  ↓
Account components
```

Future API flow:

```text
GET /api/accounts
  ↓
AccountsReadDto
  ↓
existing accountsReadMapper or canonical feature mapper
  ↓
AccountsViewModel
  ↓
useAccountsReadQuery
  ↓
AccountsPage / Account components
```

There are currently two mapping locations:

- existing shared `src/mappers/dashboardV4/accountsReadMapper.ts`
- feature-local `src/presentation/pages/dashboard-v4/accounts/accountMapper.ts`

The implementation should select one canonical mapper location before API activation to avoid duplicate mapping rules.

### API Replacement Readiness

Ready:

- ViewModel boundary exists.
- Account item components do not depend on DTO.
- Account grouping is presentation-ready.
- Existing `useAccountsReadQuery` already defines the API replacement path.

Needs adjustment:

- `AccountsPage` must consume `useAccountsReadQuery` when switching from mock to API.
- Loading/Error state must be passed from the query to summary/type sections.
- Existing shared `accountsReadMapper` and feature-local `accountMapper` must be reconciled.
- Mock adapter should remain available only for isolated mock mode or remove it after cutover.

### State Review

Current state:

- Mock ViewModel is computed synchronously in `AccountsPage`.
- There is no account filter/server state in the Read Slice.

Recommended:

- Keep `no local filter state` unless account filtering is frozen.
- Use TanStack Query for API server state.
- Use Zustand only for privacy/UI preferences.
- Do not store Account API response arrays in Zustand.

### Differences from Transactions Template

1. Accounts data is non-paginated, while Transactions has pagination/load-more.
2. Accounts requires grouping by account type, while Transactions requires grouping by date.
3. Accounts has a total-assets summary; Transactions has income/expense/net summary.
4. Accounts has no search or filter state in the Read v1 contract.
5. Both use ViewModel-only components and privacy masking.
6. Both should use TanStack Query for future API replacement.

### Readiness Decision

Component and mapper boundaries:

- **Ready**

Mock/API replacement:

- **Ready at file boundary**

Loading/error integration:

- **Needs final page wiring**

Frontend test boundary:

- **Missing**

Overall Accounts Read Slice status:

- **READY FOR API ADAPTER WIRING**
- **NOT YET READY FOR FINAL FREEZE until mapper deduplication and test coverage are addressed**
