# Dashboard V4 Feature Implementation Matrix

Status: Audit snapshot (code inspection only). Reference UI intent: [`DashboardV4FeatureIntent.md`](./DashboardV4FeatureIntent.md).

**Rules applied:** No new APIs, mocks, or backend changes assumed. Where the MD requires behavior with no matching HTTP contract, rows are marked **Backend capability missing**.

---

## 1. Architecture snapshot

### Frontend layering

| Layer | Path | Notes |
| --- | --- | --- |
| Pages | `LifeDashboard.Web/src/presentation/pages/dashboard-v4/*` | 8 feature pages + `transactions/` mappers & types |
| Components | `LifeDashboard.Web/src/presentation/components/dashboard-v4/*` | Feature-specific UI; `common/` shared (incl. `TransactionBottomSheet`) |
| Hooks | `LifeDashboard.Web/src/hooks/dashboardV4/*` | TanStack Query; transactions write/read, accounts/categories read, home |
| API client | `LifeDashboard.Web/src/api/dashboardV4/dashboardV4Client.ts` | Implements `dashboard-v4/clients/dashboardV4Client.ts` |
| DTOs | `LifeDashboard.Web/src/api/dashboard-v4/dto/*` | Contract types |
| Mappers | `LifeDashboard.Web/src/mappers/dashboardV4/*` | DTO → view models |
| Query keys | `LifeDashboard.Web/src/api/queryKeys.ts` → `dashboardV4Keys` | Transactions key prefix `['transactions']` for invalidation |

**Related (not one of the 8 pages):** `HomePage` (`/dashboard-v4/home`) uses `useDashboardHomeQuery` + legacy `dashboardSummaryStore` for previews.

### Backend V4 surface (HTTP)

| Route | Methods | Service | Used by V4 client? |
| --- | --- | --- | --- |
| `GET /api/dashboard/v4/home` | Read | `IV4HomeService` | Yes (`getHome`) |
| `GET /api/transactions` | Read (paged) | `IV4TransactionService.GetTransactionsAsync` | Yes |
| `POST /api/transactions` | Create | `IV4TransactionService.CreateAsync` | Yes |
| `POST /api/transactions/quick` | Quick create | `IV4TransactionService.QuickCreateAsync` | Yes (hook only) |
| `GET /api/accounts` | Read | `IV4AccountsService` | Yes |
| `GET /api/categories` | Read | `IV4CategoriesService` (same controller as legacy write) | Yes |
| `GET /api/me/assets` | Read | `IV4MeAssetsService` | Yes (client; no feature page wired) |
| `GET /api/dashboard/summary` | Read | `IV4DashboardSummaryService` | DTO in repo; **not** on `dashboardV4Client` |

**V4 transactions list query params (server):** `year`, `month`, `date`, `keyword`, `type`, `accountId`, `categoryId`, `transactionType`, `startDate`, `endDate`, `sortBy`, `sortDirection`, `page`, `pageSize`. Frontend infinite query uses subset: `year`, `month`, `keyword`, `type`, `page`, `pageSize`.

### Legacy / non-V4 APIs (exist in repo; different error shapes unless path matches V4 handler)

| Domain | Route | CRUD | V4 ProblemDetails on write? |
| --- | --- | --- | --- |
| Accounts | `api/Account` | GET/POST/PUT/DELETE | No (legacy) |
| Categories | `api/categories` | POST/PUT/DELETE (GET is V4 read DTO) | Partial (GET V4; mutate legacy responses) |
| Goals | `api/goals` | Full + deposit/purchase | No |
| Budget radar | `api/budget/radar` | GET | No |
| System settings | `api/setting` | GET/POST/PUT (payroll / allocation) | No |
| Fixed commitments | `api/fixed-commitments` | Full | No |
| Reports | `api/reports/monthly` | GET | No |
| Transactions | `api/Transaction` | GET/POST/DELETE | No |
| User | `api/user/me` | GET (id + username only) | No |

**Registered but no HTTP controller found:** `IUserPreferenceService` (save defaults only; used by quick-create resolver / tests).

### Mock / placeholder inventory (frontend)

| File | Used by | Action for slices |
| --- | --- | --- |
| `accounts/accountsMock.ts` | `AccountsPage` | Replace with `useAccountsReadQuery` |
| `transactions/transactionsMock.ts` | Unused | Remove when cleaning |
| `FeatureComingSoon` | Goals, Budget, Reports, Recurring, Settings, partial Categories | Replace per slice |

---

## 2. Implementation matrix (by page)

Legend:

- **UI Status:** `Done` | `Partial` | `Placeholder` | `Missing`
- **API Status (page):** `Integrated` | `Hook only` | `Not wired` | `N/A`
- **Existing Backend:** V4 route, Legacy route, or **Backend capability missing**
- **Next Slice:** Suggested vertical slice name (priority order in §3)

### 2.1 Transactions (`/dashboard-v4/transactions`)

| Feature | UI Status | API Status | Existing Backend | Missing | Next Slice |
| --- | --- | --- | --- | --- | --- |
| Page chrome `[≡]` + title + date + `(C)` | Partial | N/A | N/A | Hardcoded date; no avatar `(C)`; hamburger non-functional | Transactions Polish |
| Toolbar: search | Done | Integrated | `GET /api/transactions?keyword=` | — | — |
| Toolbar: month `‹ ›` | Done | Integrated | `year` + `month` | — | — |
| Toolbar: type chips 全部/支出/收入 | Done | Integrated | `type=Expense\|Income` | Transfer not in toolbar filter | Transactions Polish |
| Toolbar: account filter | Partial | Not wired | `accountId` supported on GET | Dropdown只有「全部帳戶」; TODO in page | Transactions Account Filter |
| Toolbar: 月曆 | Placeholder | **Backend capability missing** | No dedicated calendar API | Button only | — |
| `+ 新增交易` placement (MD: toolbar row) | Partial | N/A | N/A | Button below header, not in toolbar row | Transactions Polish |
| Summary 本月收入/支出/淨收支 | Done | Integrated | Totals in list response | Transfers excluded from totals (by design) | — |
| List grouped by date + 淨額 | Done | Integrated | List + client grouping | — | — |
| Row: 備註 + 分類·帳戶 / 轉帳→ | Partial | Integrated | Item DTO | Income w/o category shows `· 帳戶` only | Transactions Polish |
| Load more | Done | Integrated | Page/size | Copy differs from MD `(第 n/m 頁)`; no total pages | — |
| Create expense/income/transfer | Done | Integrated | `POST /api/transactions` | — | — |
| Create errors (ProblemDetails) | Done | Integrated | V4 handler | — | — |
| Edit transaction | Missing | — | **Backend capability missing** (no V4 PUT/PATCH) | Legacy `api/Transaction` only | — |
| Delete transaction | Missing | — | **Backend capability missing** (no V4 DELETE) | Legacy delete only | — |

### 2.2 Accounts (`/dashboard-v4/accounts`)

| Feature | UI Status | API Status | Existing Backend | Missing | Next Slice |
| --- | --- | --- | --- | --- | --- |
| 總資產 hero + 👁 + 類型小計 + `+ 新增帳戶` | Placeholder | Not wired | `GET /api/accounts` → `totalAssets` | Page uses **mock**; no eye; no type subtotals; no CTA | **Accounts Read Slice** |
| 生活/儲蓄/投資分區 | Partial | Not wired | Items include `accountType` | Structure exists; data mock | **Accounts Read Slice** |
| Account row: balance | Partial | Not wired | `balance` in DTO | Mock data | **Accounts Read Slice** |
| 預設快速記帳帳戶標示 | Missing | — | **Backend capability missing** | `AccountsReadDto` has no default flag; `UserPreference` not exposed via HTTP | Accounts Read Slice (omit badge) or backend later |
| 查看明細 → transactions | Missing | N/A | Transactions filter by `accountId` | No navigation / filter preset | Accounts Read → Transactions link |
| 編輯帳戶 | Missing | — | Legacy `PUT api/Account/{id}` | Not V4 contract; page not built | Accounts Write (needs contract decision) |
| 新增帳戶 | Missing | — | Legacy `POST api/Account` | Same as above | Accounts Write |
| 刪除帳戶 | Missing | — | Legacy `DELETE api/Account/{id}` | Same as above | Accounts Write |

### 2.3 Categories (`/dashboard-v4/categories`)

| Feature | UI Status | API Status | Existing Backend | Missing | Next Slice |
| --- | --- | --- | --- | --- | --- |
| 支出分類 / 收入分類 tabs | Placeholder | Not wired | **Backend capability missing** | `Category` entity has `BucketType`, not income/expense type; GET returns single list | Categories Read Slice (single list) |
| 分類清單 read | Partial | Integrated | `GET /api/categories` | Plain list UI vs MD cards | **Categories Read Slice** |
| 本月 N 筆 | Missing | — | **Backend capability missing** | No per-category usage count API | — |
| 預設分類 / 設為預設 | Missing | — | **Backend capability missing** | `UserPreference` default category not readable via HTTP | — |
| `+ 新增分類` | Missing | Hook only | `POST /api/categories` (legacy body) | No client method / mutation / UI | Categories Write Slice |
| 編輯分類 | Missing | — | `PUT /api/categories/{id}` | Not wired | Categories Write Slice |

### 2.4 Goals (`/dashboard-v4/goals`)

| Feature | UI Status | API Status | Existing Backend | Missing | Next Slice |
| --- | --- | --- | --- | --- | --- |
| 進行中數 + 累計/達成率摘要 | Placeholder | Not wired | Legacy `GET /api/goals` | All `—` / ComingSoon | Goals Read Slice |
| 目標卡片 + 進度條 + 投入資金 | Placeholder | Not wired | Legacy goals + `POST .../deposit` | No V4 page data | Goals Read Slice |
| `+ 新增目標` | Placeholder | — | Legacy `POST /api/goals` | UI not built | Goals Write Slice |

### 2.5 Budget (`/dashboard-v4/budget`)

| Feature | UI Status | API Status | Existing Backend | Missing | Next Slice |
| --- | --- | --- | --- | --- | --- |
| 月份 + 剩餘可用 + 今日建議可花 + 固定支出預留 | Placeholder | Not wired | `GET /api/budget/radar` (partial overlap) | Radar ≠ MD monthly budget card fields | Budget Read Slice (contract TBD) |
| 分類預算進度列表 | Placeholder | — | **Backend capability missing** | No category budget list DTO/API found | — |
| 編輯總預算 / 新增分類預算 | Placeholder | — | `api/setting` (allocation) may relate | Not mapped to MD; no dedicated budget CRUD | — |

### 2.6 Recurring / Fixed (`/dashboard-v4/recurring`)

| Feature | UI Status | API Status | Existing Backend | Missing | Next Slice |
| --- | --- | --- | --- | --- | --- |
| 本月固定總額 / 已繳 / 待扣款 | Placeholder | Not wired | Legacy `GET /api/fixed-commitments` | Metrics `—` | Fixed Commitments Read Slice |
| 每月固定清單 + 狀態 | Placeholder | Not wired | Same + payment status in domain | UI not built | Fixed Commitments Read Slice |
| `+ 新增固定支出` | Placeholder | — | `POST /api/fixed-commitments` | UI not built | Fixed Commitments Write Slice |

### 2.7 Reports (`/dashboard-v4/reports`)

| Feature | UI Status | API Status | Existing Backend | Missing | Next Slice |
| --- | --- | --- | --- | --- | --- |
| 區間 chips + 匯出 CSV | Placeholder | Not wired | **Backend capability missing** (export) | Chips disabled; no CSV endpoint found | — |
| 支出趨勢 / 收支對比 / 分類佔比 / 淨資產趨勢 | Placeholder | Not wired | `GET /api/reports/monthly` (partial) | No chart data wiring; no V4 client | Reports Read Slice |

### 2.8 Settings (`/dashboard-v4/settings`)

| Feature | UI Status | API Status | Existing Backend | Missing | Next Slice |
| --- | --- | --- | --- | --- | --- |
| 個人資料 | Placeholder | Not wired | `GET /api/user/me` (minimal) | No edit profile API in audit | Settings Profile Slice |
| 快速記帳預設帳戶/分類 | Placeholder | — | **Backend capability missing** | `IUserPreferenceService` has no GET/PUT controller | — |
| 深色模式 / 隱私顯示 / 語言 | Placeholder | N/A | Frontend stores / i18n | `PrivacyToggle` exists elsewhere; not wired on page | Settings Preferences (client-only) |
| 匯出資料 | Placeholder | — | **Backend capability missing** | No export endpoint | — |
| 安全性 / 登出 | Placeholder | Partial | Auth routes exist | UI placeholders only | Settings Shell Slice |

---

## 3. Priority order (execution sequence)

As requested:

1. **Accounts** — unblock real data for create-transaction account pickers at scale; remove mock.
2. **Categories** — list polish + write using existing `POST/PUT/DELETE` on same route (contract decision: legacy DTO vs V4 read shape).
3. **Transactions improvements** — wire `accountId` filter; MD layout polish; no edit/delete until V4 backend exists.
4. **Budget**
5. **Goals**
6. **Recurring Expenses**
7. **Reports**
8. **Settings**

---

## 4. Suggested next vertical slice

### **Accounts Read Slice** (priority #1)

**Goal:** `AccountsPage` matches MD layout structure with **live** `GET /api/accounts` data (no mock).

**In scope (frontend only):**

- Replace `accountsMockResponse` with `useAccountsReadQuery`.
- Map `totalAssets` + group `items` by `accountType` (Cashflow / Saving / Invest).
- Compute MD-style type subtotals client-side from grouped balances.
- Reuse `usePrivacyDisplayStore` for amount masking on summary (pattern from transactions).
- Loading / error / empty states (reuse account components’ props where present).

**Explicitly out of scope for this slice:**

- 新增/編輯/刪除帳戶 (legacy `api/Account` — separate write slice + contract).
- 預設快速記帳標示 (**Backend capability missing**).
- 查看明細 deep-link (optional follow-up with Transactions account filter).

**Invalidation:** Account create/update (future) should touch `dashboardV4Keys.accounts.all()` and transactions/home as today’s `invalidateAfterTransactionWrite` already does for writes.

---

## 5. Summary

| Page | Overall UI | V4 API integration | Primary gap |
| --- | --- | --- | --- |
| Transactions | **Strongest** | Read + Create integrated | Account filter, MD chrome, edit/delete |
| Accounts | Shell + **mock** | Hook exists, page not wired | **Accounts Read Slice** |
| Categories | List partial | Read integrated | MD cards/tabs; write not wired |
| Goals | Placeholder | None on page | Legacy API available |
| Budget | Placeholder | None | Category budgets API missing |
| Recurring | Placeholder | None | Legacy API available |
| Reports | Placeholder | None | Charts + export |
| Settings | Placeholder | None | UserPreference + export missing |

**Do not start implementation in this audit task** — use this matrix to plan slices against [`DashboardV4FeatureIntent.md`](./DashboardV4FeatureIntent.md).