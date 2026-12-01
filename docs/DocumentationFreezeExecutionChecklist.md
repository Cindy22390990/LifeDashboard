# Documentation Freeze Execution Checklist

Audit date: 2026-11-27

Purpose:

Confirm whether Ready Slice documentation and implementation can proceed to Freeze Review.

Freeze uses the unit of a **Read Slice**, not a complete Domain.

This checklist does not modify Source of Truth documents or implementation files.

---

## 1. Freeze Scope

Candidate Freeze Slices:

- Dashboard Summary Read v1
- Transaction Read API v1
- Account Read Model v1
- Category Read Model v1

### Dashboard Summary Read v1

| Check | Status | Evidence |
|---|---|---|
| Source of Truth identified | Pass | `DashboardSummaryDomainDecision.md`, `DashboardSummaryReadContract.md`, `DashboardSummaryReadContractFreezeReview.md` |
| Contract exists | Pass | Three-field frozen response: `totalAssets`, `monthlyIncome`, `monthlyExpense`; no query parameters |
| Implementation exists | Pass | `DashboardController`, `V4DashboardSummaryService`, `DashboardSummaryReadDto`, frontend service/store/mapper/card |
| Test boundary exists | Pass | `DashboardSummaryApiTests.cs`, legacy Dashboard regression/controller tests |
| No pending decision | Pass for Summary v1 | Asset balance sum, this month, transfer exclusion and no balance field are accepted |
| Dependency documented | Pass | Summary depends on eligible accounts and current-month Income/Expense transactions; it does not depend on Goal, Budget or other pending domains |

Known limitation:

- Route coexistence between legacy `/dashboard`, V3 `/dashboard-v3` and V4 `/dashboard-v4/home` remains outside this freeze.

---

### Transaction Read API v1

| Check | Status | Evidence |
|---|---|---|
| Source of Truth identified | Pass | `TransactionsContractSynchronization.md` and `TransactionsApiImplementationReport.md` |
| Contract exists | Pass | `GET /api/transactions` query, response, pagination and sorting are documented |
| Implementation exists | Pass | `V4TransactionsController`, `V4TransactionService`, `V4TransactionReader`, DTO and frontend infinite query |
| Test boundary exists | Pass | `V4TransactionApiTests.cs` covers filter, pagination, soft-delete, totals and validation |
| No pending decision | Pass for Read v1 | Write/detail/edit/delete and open keyword/UI decisions are explicitly outside this read slice |
| Dependency documented | Pass | Reader depends on Transaction, Account and Category data; no unresolved Budget/Goal/Reports dependency is used by Read v1 |

Known limitation:

- Quick Create, BottomSheet, detail/edit/delete and category search semantics are not included.

---

### Account Read Model v1

| Check | Status | Evidence |
|---|---|---|
| Source of Truth identified | Pass | `AccountsReadContract.md` and `AccountsReadApiFreezeReview.md` |
| Contract exists | Pass | `GET /api/accounts` has fixed `totalAssets` and `items[]` response |
| Implementation exists | Pass | `V4AccountsController`, `V4AccountsService`, `V4AccountsReader`, page, mapper and query hook |
| Test boundary exists | Pass | `V4AccountsApiTests.cs` covers success, empty, unauthorized and user isolation |
| No pending decision | Pass for Read v1 | Net worth, liability, CRUD and lifecycle are explicitly excluded |
| Dependency documented | Pass | Reader depends on eligible Account entities only; it does not depend on Transaction, Budget or Goal calculation |

Known limitation:

- `/api/accounts` and `/api/me/assets` relationship is not fully reconciled.

---

### Category Read Model v1

| Check | Status | Evidence |
|---|---|---|
| Source of Truth identified | Pass | `CategoriesReadContract.md` and `CategoriesReadApiFreezeReview.md` |
| Contract exists | Pass | `GET /api/categories` returns `id`, `name`, `icon`, `bucketType`, `createdAt` |
| Implementation exists | Pass | `CategoryController` read action, `V4CategoriesService`, `V4CategoryReader`, page and query hook |
| Test boundary exists | Pass | `V4CategoriesApiTests.cs` covers success, empty, unauthorized and user isolation |
| No pending decision | Pass for Read v1 | Expense/income type, default, CRUD and usage count are explicitly outside v1 |
| Dependency documented | Pass | Reader depends on Category entity data only; no Budget/Report aggregation dependency is included |

Known limitation:

- Legacy Category CRUD and Product Intent's expense/income/category default semantics remain separate.

---

## 2. Freeze Criteria

A Slice can enter Freeze Review only when all applicable criteria below pass.

### Contract

- API contract exists.
- DTO / Response Model is fixed.
- Field meanings have no unresolved decision.
- Forbidden fields are explicit.
- No query parameter is introduced unless the Contract allows it.

Dashboard Summary:

- Pass.
- Contract does not include `balance`, `netWorth`, liability, investment or recent activity.

Transaction:

- Pass for Read v1.
- Write/detail/edit/delete contracts are not part of the freeze.

Account:

- Pass for Read v1.
- Account CRUD, net worth and lifecycle are not part of the freeze.

Category:

- Pass for Read v1.
- Expense/income type, default and category management are not part of the freeze.

---

### Implementation

- Backend implementation exists.
- Frontend consumption exists where applicable.
- No mock-only state is used for the frozen read slice.
- Server-calculated values are not recalculated in the frontend.

Dashboard Summary:

- Pass.
- Backend and frontend card integration exist.
- V3 Mock route remains unrelated to Summary Slice freeze.

Transaction:

- Pass for the Read page and API.
- Prototype filter controls do not replace the frozen Read API boundary.

Account:

- Pass.
- Accounts page consumes TanStack Query and mapper.

Category:

- Pass.
- Categories page consumes TanStack Query and mapper.
- Legacy Category CRUD store is not the V4 read data source.

---

### Test

- API test or integration boundary exists.
- Core success, empty, unauthorized and user-isolation scenarios are covered.
- Validation or build evidence exists.

Current evidence:

- Dashboard Summary: API tests plus backend suite/build; frontend build/TypeScript/ESLint passed.
- Transaction: API integration tests cover read behavior.
- Account: API integration tests cover success/empty/unauthorized/user isolation.
- Category: API integration tests cover success/empty/unauthorized/user isolation.

Missing evidence is scope-specific:

- Dashboard Summary route-cutover regression is outside Summary read freeze.
- Transaction write/detail/edit/delete tests are outside Read freeze.
- Account CRUD/lifecycle tests are outside Read freeze.
- Category management/default tests are outside Read freeze.

---

### Documentation

- Source of Truth documents are identified.
- Freeze/implementation report status is synchronized.
- Historical or candidate documents are not used to contradict the active contract.

Current status:

- Dashboard Summary: pass.
- Transaction: pass for Read v1.
- Account: pass for Read v1.
- Category: pass for Read v1.

Remaining documentation conflicts:

- Broad `DashboardV4BackendContract.md` remains Draft/Pending Review.
- `DashboardV4ApiContractPlan.md` contains candidate text for implemented and pending features.
- V3 and legacy Dashboard contracts remain separate.

These conflicts do not invalidate each frozen read slice when their individual Source of Truth is explicit and scoped.

---

## 3. Pending Domain Boundary

The following domains must not enter Freeze:

- Goal
- Budget
- Reports
- Settings

Reason:

- Implementation exists partially.
- Contract/test boundary is incomplete.

Required flow:

```text
Domain Decision
↓
Contract
↓
Implementation
↓
Test
↓
Freeze Review
```

Pending boundary:

| Domain | Existing partial implementation | Missing freeze boundary |
|---|---|---|
| Goal | Legacy CRUD/deposit/purchase APIs and tests | V4 Goal domain/Read contract, UI integration, lifecycle/progress rules |
| Budget | Legacy Budget Radar API and tests | V4 budget period/formula/category/Fixed Commitment contract and frontend test |
| Reports | Legacy monthly report/repository/tests | V4 report period/chart/export contract and frontend integration |
| Settings | Legacy Setting/UserPreference/Privacy pieces | V4 profile/preference/privacy/theme/security contract and frontend test |

---

## 4. Freeze Review Template

### Dashboard Summary Read v1

Slice Name:

- Dashboard Summary Read v1

Decision Owner:

- Product + Architecture owner for the frozen Read contract

Source of Truth:

- `DashboardSummaryDomainDecision.md`
- `DashboardSummaryReadContract.md`
- `DashboardSummaryReadContractFreezeReview.md`

Contract:

- `GET /api/dashboard/summary`
- `totalAssets`, `monthlyIncome`, `monthlyExpense`
- No query parameters
- No `balance`, `netWorth`, liability, investment, recent activity or transfer summary

Implementation:

- Backend Controller/Service/DTO/read composition
- Frontend Summary service/store/mapper/card

Test Evidence:

- Dashboard Summary API tests
- Legacy Dashboard regression/controller tests
- Frontend build, TypeScript and ESLint verification

Known Limitations:

- Complete Dashboard route cutover is not frozen.
- V3 and legacy Dashboard remain separate.
- Summary does not depend on Budget/Goal/Reports for its frozen fields.

Freeze Decision:

- [ ] Approved
- [ ] Pending

---

### Transaction Read API v1

Slice Name:

- Transaction Read API v1

Decision Owner:

- Product + Backend/Frontend Architecture owner

Source of Truth:

- `TransactionsContractSynchronization.md`
- `TransactionsApiImplementationReport.md`
- `TransactionSoftDeleteSpec.md`

Contract:

- `GET /api/transactions`
- Frozen query/response/pagination/sort behavior for Read v1
- Read v1 excludes write/detail/edit/delete scope

Implementation:

- V4 Transaction controller/service/reader/DTO
- TransactionsPage TanStack Query Read integration

Test Evidence:

- `V4TransactionApiTests.cs`
- Existing build/test verification

Known Limitations:

- Quick Create and BottomSheet contracts remain open.
- Keyword/category search and write/detail flows are outside freeze.

Freeze Decision:

- [ ] Approved
- [ ] Pending

---

### Account Read Model v1

Slice Name:

- Account Read Model v1

Decision Owner:

- Product + Backend/Frontend Architecture owner

Source of Truth:

- `AccountsReadContract.md`
- `AccountsReadApiFreezeReview.md`
- `Account Negative Balance Policy.md`

Contract:

- `GET /api/accounts`
- `totalAssets` and `items[]`
- No Account CRUD/status/net-worth/lifecycle contract

Implementation:

- V4 Account Controller/Service/Reader/DTO
- AccountsPage TanStack Query integration

Test Evidence:

- `V4AccountsApiTests.cs`
- User isolation, deleted/system exclusion, empty and unauthorized scenarios

Known Limitations:

- `/api/accounts` and `/api/me/assets` relationship is unresolved.
- Net Worth/liability and account CRUD are outside v1.

Freeze Decision:

- [ ] Approved
- [ ] Pending

---

### Category Read Model v1

Slice Name:

- Category Read Model v1

Decision Owner:

- Product + Backend/Frontend Architecture owner

Source of Truth:

- `CategoriesReadContract.md`
- `CategoriesReadApiFreezeReview.md`

Contract:

- `GET /api/categories`
- `id`, `name`, `icon`, `bucketType`, `createdAt`
- No Category CRUD/default/expense-income/usage-count contract

Implementation:

- Category read action and V4 Category Reader/Service/DTO
- CategoriesPage TanStack Query integration

Test Evidence:

- `V4CategoriesApiTests.cs`
- Success, empty, unauthorized and user-isolation scenarios

Known Limitations:

- Legacy Category CRUD and `BucketType` type semantics remain outside freeze.
- Default Category and category lifecycle are not frozen.

Freeze Decision:

- [ ] Approved
- [ ] Pending

---

## 5. Do Not Do

禁止:

- 修改既有 Markdown。
- Archive 文件。
- 修改任何 Source of Truth。
- 重構程式碼。
- 修改契約欄位或新增摘要欄位。
- 將 pending Domain 語意納入 Ready Slice。
- 將文件存在或測試存在視為完整 Domain Freeze。

除非完整 Freeze Review 已完成且經產品/架構決策批准，否則不執行以上變更。

---

## 6. Pre-Freeze Execution Summary

Ready for Freeze Review:

- Dashboard Summary Read v1
- Transaction Read API v1
- Account Read Model v1
- Category Read Model v1

Need evidence or separate freeze:

- Goal
- Budget
- Reports
- Settings
- Full Transaction write/detail contract
- Full Account management/lifecycle contract
- Full Category management/default contract
- Complete Dashboard route cutover

Dependency rule:

Before approving a Read Slice, verify that its implementation does not depend on an unresolved calculation owned by Goal, Budget, Reports or Settings.

Dashboard Summary is currently isolated from those domains:

- Total Assets uses eligible Account balances.
- Monthly Income uses current-month Transaction Income.
- Monthly Expense uses current-month Transaction Expense.

If a future implementation introduces Goal, Budget or Report-derived values into Summary, the Dependency documented condition fails and Freeze must be re-reviewed.
