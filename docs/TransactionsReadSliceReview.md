# Transactions Read Slice Architecture Review

## Scope

Read-only review of the current Transactions UI boundary. No code or existing documentation is changed.

## 1. Component Dependency Check

| Component | Dependency | Status | Notes |
|---|---|---|---|
| `TransactionsHeader` | Navigation only | Ready | No mock, DTO or HTTP dependency. |
| `TransactionToolbar` | Filter ViewModel/primitives and callbacks | Ready | `TransactionFilter` is derived from ViewModel filter types. |
| `SearchBar` | Search string and callback | Ready | Pure UI state boundary. |
| `TransactionSummaryCards` | Summary primitives + privacy store | Ready | Values are display-only; not responsible for totals. |
| `TransactionList` | `TransactionViewModel[]` | Ready | Receives already-mapped list, but currently maps date groups in the component. |
| `TransactionDateGroup` | `TransactionViewModel[]` + net amount | Ready | Uses ViewModel only; net is passed in. |
| `TransactionItem` | `TransactionViewModel` | Ready | No mock, DTO or HTTP dependency. |
| `LoadMoreBar` | Visible/total counts and callback | Ready | UI pagination boundary only. |

Component scan result:

- No transaction component imports `MockTransaction`.
- No transaction component imports `TransactionApiItemDto`.
- No transaction component calls `dashboardV4Client`.
- No transaction component imports Axios, HTTP or TanStack Query.

Minor isolation improvement:

- `TransactionDateGroup` currently receives a net value and a transaction array.
- `TransactionList` currently calls `mapTransactionDateGroups`; moving group mapping out of the component would make UI even more purely ViewModel-driven.

## 2. Data Flow Review

### Current Mock Flow

```text
transactionsMock
  ↓
mapMockTransaction
  ↓
TransactionViewModel
  ↓
Transaction Page / Transaction Components
```

Status:

- Established.
- Mock adapter is centralized in `transactionsMock.ts`.
- Page maps mock items before filtering.
- Components do not consume mock data directly.

### Future API Flow

```text
GET /api/transactions
  ↓
TransactionApiItemDto
  ↓
mapTransactionApiItem
  ↓
TransactionViewModel
  ↓
Transaction Page / Transaction Components
```

Status:

- Adapter boundary exists.
- `TransactionApiItemDto` exists with:
  - `id`
  - `note`
  - `amount`
  - `transactionType`
  - `transactionDate`
  - optional account/category fields
- `mapTransactionApiItem` maps canonical enum strings and fallback titles.
- A TanStack Query hook is not yet connected, but replacement point is clear.

## 3. Mapper Review

`transactionMapper.ts` responsibilities:

Allowed and present:

- API DTO to ViewModel mapping
- Mock model to ViewModel mapping
- Enum fallback
- Note/title fallback
- DateOnly string-to-display-date mapping
- Date grouping
- Net and summary derived display values

Not present:

- API HTTP call
- React state
- Component rendering
- Privacy masking

Review result:

- The mapper boundary is clear.
- `mapMockTransaction` keeps the UI independent from current mock fields.
- `mapTransactionApiItem` keeps the UI independent from backend DTO fields.
- `mapTransactionDateGroups` is a derived view adapter and is acceptable for this read layer.

The existing shared `src/mappers/dashboardV4/transactionMapper.ts` and feature-local `transactionMapper.ts` both exist. Future integration should select one canonical location rather than maintaining two parallel mappers.

## 4. State Management Review

Current state:

- `query`: local React state
- `account`: local React state
- `filter`: local React state
- `monthOffset`: local React state
- `visibleCount`: local React state

Current recommendation:

- Keep these states local for the Read Slice.
- Local state is appropriate because:
  - no cross-page reuse
  - no server mutation
  - no persistent preference requirement
  - simple filtering and load-more behavior

When to use URL Query:

- month
- account
- transaction type
- search
- pagination/page
- when browser back/refresh/shareable filter state is required

When to use Global Store:

- no global store is needed for the current UI
- use TanStack Query for server state
- use URL state for shareable filter state
- use a store only for cross-page/UI preference state

Zustand should not store the transaction list or API response.

## 5. Read Slice Checklist

| Item | Status | Evidence |
|---|---|---|
| UI Component Boundary | Ready | Components receive ViewModel or primitive props. |
| ViewModel Boundary | Ready | `TransactionViewModel`, summary and date-group types exist. |
| DTO Boundary | Ready | `TransactionApiItemDto` exists separately from ViewModel. |
| Mapper Boundary | Ready | Mock and API adapters plus date/summary mapping exist. |
| Mock Isolation | Ready | Mock is centralized in `transactionsMock.ts` and adapter-mapped. |
| API Replacement Ready | Ready | Replacing mock adapter with TanStack Query result requires no component redesign. |
| Test Boundary | Missing / Partial | No dedicated frontend Transactions component/mapper test suite found. |

Read Slice Status:

- **Ready for API replacement**
- **Not ready for freeze until frontend test boundary is added**

## 6. Future Template Recommendation

Transactions can serve as the template for Accounts, Categories and bounded read features.

Recommended standard flow:

```text
Mock or API
  ↓
Adapter / DTO Mapper
  ↓
Feature ViewModel
  ↓
Page State
  ↓
Feature Components
```

For a future feature:

1. Create `feature/types/`:
   - API DTO
   - ViewModel
   - Filter state if needed
2. Create `feature/mapper.ts`:
   - API mapping
   - mock mapping
   - derived display fields
   - grouping/summary mapping
3. Create Page:
   - owns local filter state
   - owns TanStack Query hook when API is enabled
   - passes ViewModels to components
4. Create Components:
   - receive ViewModel/primitives
   - do not import mock or DTO
   - do not call HTTP
5. Keep Loading/Empty/Error:
   - API hook owns loading/error
   - page chooses fallback UI
   - components remain presentational

Recommended first replacements:

- Accounts:
  - DTO/Reader already exists; use existing account ViewModel as template.
- Categories:
  - DTO/Reader exists; add Category ViewModel adapter before replacing mock/skeleton.
- Goals/Budget/Reports:
  - domain and API contracts must be frozen before creating their Read Slice adapters.

## Remaining Risks

- Frontend test coverage is missing for:
  - Mock-to-ViewModel mapping
  - API enum fallback
  - date grouping
  - null account/category names
  - search/account/type filter combination
  - load-more boundary
- The existing shared mapper and feature-local mapper overlap.
- The Page still owns mock filtering, which is acceptable for UI skeleton but must be moved to Query/filter parameters later.

## Final Architecture Decision

- **UI Component Boundary:** Ready
- **ViewModel Boundary:** Ready
- **DTO Boundary:** Ready
- **Mapper Boundary:** Ready
- **Mock Isolation:** Ready
- **API Replacement:** Ready
- **Automated Frontend Test Boundary:** Missing

Overall:

**Transactions Read Slice Architecture: READY FOR API ADAPTER INTEGRATION, pending frontend test coverage before final feature freeze.**
