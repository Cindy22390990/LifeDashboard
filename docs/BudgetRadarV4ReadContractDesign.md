# Budget Radar V4 Read Contract Design

## 1. Business Definition

This is a proposed contract, not an approved product or data-model change.
The current implementation and its data sources are summarized in
[BudgetRadarReadSliceReview.md](./BudgetRadarReadSliceReview.md) and
[BudgetRadarReadSliceContractReview.md](./BudgetRadarReadSliceContractReview.md).

### Disposable Budget

For one payday period, define the initially unallocated amount as:

```text
period income
- fixed commitments
- goal reservations
- outstanding planned expenses
= disposable budget
```

`period income` in the current read path means income transactions recorded in
the period. The Feature Intent describes expected income, but no forecast-income
source is currently used by the Radar service. The contract must identify
whether income is actual, expected, or a separately exposed combination; it
must not label actual transaction totals as expected income.

The four inputs have different ownership and availability:

- Fixed commitments come from active `FixedCommitment` records for the
  period's payroll month.
- Goal reservations need an explicit amount and target period. A goal's
  `TargetAmount - CurrentAmount` is a long-term gap, not a period reservation.
- Planned expenses need an explicit outstanding amount and target period.
- Current `Goal` and `SystemSetting` records do not provide either reservation
  amount. No authoritative planned-expense or separate living-budget-limit
  source was found in the reviewed flow.

The equation defines an allocation before actual variable spending. To show
the current remaining amount, subtract eligible posted variable expenses from
that allocation. The expense policy must prevent double counting:

- Count a posted expense once as actual spending.
- Reduce or settle the corresponding outstanding plan/reservation when it is
  realized; do not count both its original full planned amount and the posted
  transaction.
- Do not subtract fixed-commitment transactions a second time if the
  commitment was already deducted as a fixed commitment.
- Define explicitly whether goal-purchase transactions consume a goal
  reservation, the general disposable budget, or a separate allocation.

Until those sources and matching rules exist, goal reservations and planned
expenses cannot truthfully be returned as authoritative amounts. They must be
unavailable, not silently defaulted to zero.

### Daily Safe Amount

For a period inclusive of its start and end dates:

```text
remaining days = max(0, period end date - as-of date + 1)
available balance = disposable budget - eligible posted variable expenses
daily safe amount = max(available balance, 0) / remaining days
```

Round the displayed amount to the currency's supported precision. The existing
implementation rounds to two decimal places using midpoint-away-from-zero; the
V4 contract should keep one server-side rounding policy and document it.

Edge cases:

- **Zero days remaining:** return `remainingDays: 0` and
  `dailySafeAmount: null`; never divide by zero. A closed-period snapshot is
  not `Healthy`.
- **Negative available balance:** preserve the signed negative
  `availableBalance` so the deficit remains visible, but return a daily safe
  amount of zero. Health is `Danger`.
- **No income:** zero is a valid actual-income aggregate, not proof that the
  user has no expected income. Return the income basis and data status. If the
  product has no forecast source, do not claim the period's expected income is
  zero; health should be `InsufficientData` until the user-facing policy for
  zero recorded income is approved.
- **Unresolved reservations or expense inputs:** do not calculate a
  complete disposable budget as if the missing values were zero. Mark the
  affected amount unavailable and return `InsufficientData`.

### Budget Health Status

Proposed enum:

```text
Healthy
Warning
Danger
InsufficientData
```

The intent shows safe, near-limit, and over-limit presentation for category
budgets, but it does not define global health thresholds. The following is a
starting policy for product approval, evaluated against the current
discretionary spending allocation (not against an inferred category cap):

1. `InsufficientData` if the period, income basis, or required budget inputs
   are unavailable, or if the period has zero remaining days.
2. `Danger` if the signed available balance is below zero.
3. Otherwise project variable spending through period end using elapsed
   period days:
   `projectedSpend = postedVariableSpend / elapsedDays * totalPeriodDays`.
   If elapsed days are zero, use current spend without extrapolation.
4. `Danger` if projected spend exceeds the applicable spend allocation.
5. `Warning` if projected spend is at least 90% and no more than 100% of that
   allocation.
6. `Healthy` if projected spend is below 90% of the allocation.

The 90% threshold, projection method, and treatment of a zero allocation are
proposals only. A zero allocation with no spend should be `InsufficientData`
or a separately approved `NoBudget` state, not automatically `Healthy`.
Category-level health remains separate and requires category budget sources.

## 2. Proposed Read DTO

The DTO represents one payday-period snapshot, not a historical series. Money
fields use the application's currency precision and currency code. Nullable
or unavailable values mean the source is not authoritative or not configured;
they must not be serialized as success-shaped zeroes.

```json
{
  "asOfDate": "YYYY-MM-DD",
  "period": {
    "startDate": "YYYY-MM-DD",
    "endDate": "YYYY-MM-DD"
  },
  "currency": "TWD",
  "income": {
    "amount": 0,
    "basis": "ActualTransactions"
  },
  "fixedCommitments": {
    "amount": 0,
    "items": []
  },
  "goalReservations": {
    "amount": null,
    "items": null,
    "availability": "NotConfigured"
  },
  "plannedExpenses": {
    "outstandingAmount": null,
    "items": null,
    "availability": "NotConfigured"
  },
  "disposableBudget": null,
  "expenses": {
    "postedVariableAmount": 0,
    "todayAmount": 0,
    "uncategorizedCount": 0,
    "uncategorizedAmount": 0
  },
  "availableBalance": null,
  "daily": {
    "remainingDays": 0,
    "safeAmount": null
  },
  "healthStatus": "InsufficientData",
  "categoryBudgets": null
}
```

| Field | Type | Source | Calculation | Required |
|---|---|---|---|---|
| `asOfDate` | Date | Request date | The date used to select and calculate the snapshot. | Yes |
| `period.startDate`, `period.endDate` | Date | Payday setting and period resolver | Inclusive start and end dates for the selected payday cycle. | Yes |
| `currency` | String | User/account currency configuration | No conversion is implied; all amounts in the snapshot use this currency. | Yes, after currency ownership is confirmed |
| `income.amount` | Decimal | Period income transactions in the current implementation | Sum income transactions for the authenticated user and period. If forecast income is later supported, its source and basis must be explicit. | Yes when available |
| `income.basis` | Enum | Income source policy | `ActualTransactions` for the current repository source; do not represent it as expected income. | Yes |
| `fixedCommitments.amount` | Decimal | Active fixed commitments | Sum commitments effective for the payroll period. | Yes |
| `fixedCommitments.items` | Array, optional | `FixedCommitment` records | Optional itemized explanation of the amount; item amounts must sum to the aggregate. | No |
| `goalReservations.amount` | Decimal or null | Proposed per-period reservation source; none found in current `Goal` model | Sum unspent goal allocations assigned to this period. Must not derive from target gap alone. | Required for a complete formula; unavailable until a source is approved |
| `goalReservations.items` | Array or null | Same as above | Goal identifier/label and period reservation amount, subject to privacy/product decisions. | No |
| `goalReservations.availability` | Enum | Application determination | Distinguishes configured, not configured, and unavailable/error states. | Yes |
| `plannedExpenses.outstandingAmount` | Decimal or null | Proposed planned-expense source; none found in reviewed slice | Sum future/unsettled planned amounts for the period, net of realized transactions. | Required for a complete formula if planned expenses are in scope |
| `plannedExpenses.items` | Array or null | Same as above | Optional itemized planned expenses with outstanding amounts. | No |
| `plannedExpenses.availability` | Enum | Application determination | Makes missing planning data explicit rather than treating it as zero. | Yes |
| `disposableBudget` | Decimal or null | Income, commitments, goal reservations, planned expenses | `income - fixedCommitments - goalReservations - plannedExpenses`; null if a required input is unavailable. | Yes for a complete read |
| `expenses.postedVariableAmount` | Decimal | Period transactions and approved budget-attribution rules | Sum eligible posted variable expenses once; exclude any fixed commitment already deducted and settle matched plans/reservations to avoid double counting. | Yes |
| `expenses.todayAmount` | Decimal | Same transaction source, filtered to `asOfDate` | Sum eligible posted variable expenses for the as-of date. | Yes |
| `expenses.uncategorizedCount`, `uncategorizedAmount` | Integer, decimal | Period expense transactions with no budget attribution | Count and sum records according to the agreed inclusion policy. The current API only returns the amount. | Yes if the intent's warning is implemented |
| `availableBalance` | Decimal or null | `disposableBudget` and eligible posted variable expenses | `disposableBudget - postedVariableAmount`; retain a negative value to expose deficit. | Yes for a complete read |
| `daily.remainingDays` | Integer | Period boundaries and `asOfDate` | Inclusive days remaining, clamped to zero for a closed period. | Yes |
| `daily.safeAmount` | Decimal or null | `availableBalance`, remaining days | `max(availableBalance, 0) / remainingDays`; null when remaining days are zero or required inputs are unavailable. | Yes |
| `healthStatus` | Enum | Available balance, spend history, approved policy | Apply the proposed rules above only when all required inputs are available. | Yes, including `InsufficientData` |
| `categoryBudgets` | Array or null | No authoritative category-budget source found | Limits, spend, remaining, and status per category after source and inclusion rules are approved. | No; null means unsupported/unconfigured, empty means configured with no categories |

`goalReservations`, `plannedExpenses`, and a separate living-budget cap are
not available from the current reviewed data model. The Feature Intent's
living-budget limit and “other available funds” also require an explicit
allocation source. `SystemSetting.Allocation` is an asset-allocation ratio and
is not currently used by Radar as an approved budget cap. Do not equate it with
a living-budget limit without a product decision.

The existing `RadarStateDto` fields (`totalLivingBudget`,
`remainingLivingBudget`, and daily values) must not be silently redefined as
these proposed fields. Preserve their current semantics during a compatible
transition or introduce a versioned contract if a breaking semantic change is
approved.

## 3. Data Ownership

| Data | Current source of truth | Contract implication |
|---|---|---|
| Income | Persisted `Transaction` records of type Income, aggregated for the period. | Current source is actual recorded income; the Feature Intent's expected income needs a separate forecast source or an explicit product decision to use actual income. |
| Fixed commitments | User-owned `FixedCommitment` records effective for the payroll period, using `MonthlyAmount`. | Current source is available. Define whether commitment amounts are treated as reserved for the full period regardless of payment transaction status. |
| Goals | `Goal` records contain target/current amounts, type, status, and optional target month. | They do not contain a period reservation amount. Add/approve a reservation source before returning goal-reserved funds. Goal target gap is not a substitute. |
| Transactions | Persisted user transactions, queried by type, date, and budget attribution. Goal Purchase aggregates are currently separate from general living expenses. | Use transaction aggregation as the source for posted spending; freeze inclusion rules for uncategorized, fixed-commitment, and goal-linked transactions. |
| Planned expenses | No authoritative planned-expense model/source was found in the reviewed Budget Radar flow. | Do not assume a forecast or manual plan exists. A complete disposable-budget formula requires a source or an approved out-of-scope decision. |
| Category budgets | No authoritative category-budget entity/read model was found in the reviewed flow. | Category progress remains unavailable until a source, period behavior, and category attribution policy are approved. |
| System settings | `SystemSetting` provides the payday and `AllocationRatio`. | Payday determines period boundaries. Allocation ratios describe asset allocation in the current model; they are not an approved budget cap or income forecast. |

## 4. API Decision

| Option | Advantage | Risk | Migration Cost | Recommendation |
|---|---|---|---|---|
| **A. Keep `/api/budget/radar` unchanged** | No API migration; preserves the existing seven-field response. | Cannot expose period boundaries, explicit income/commitment data, availability of missing inputs, or the proposed calculations. Existing semantic mismatch remains. | Lowest | Only if V4 deliberately keeps the current narrow slice. |
| **B. Extend `/api/budget/radar` additively** | Reuses the existing authenticated read path and V4 client; new fields can be added without changing old field meanings. | The endpoint remains unversioned. Requires careful null/availability semantics and cannot claim a complete formula until required data sources are approved. | Low to medium | **Recommended** for the current migration: add clearly named fields, preserve legacy fields and their meanings, and do not fabricate missing inputs. |
| **C. Create `/api/dashboard-v4/budget-radar`** | Establishes an explicit V4 contract and permits new semantics without overloading the legacy DTO. | Adds a second route/consumer lifecycle and risks duplicate orchestration or divergent calculations. Still requires authoritative data sources. | Medium to high | Choose only if the product approves a breaking semantic boundary or a distinct V4 lifecycle; share the application read model/calculation rather than duplicating it. |

Recommendation: **Option B, additive extension**, consistent with the earlier
contract review. If the product requires `disposableBudget` to have semantics
that cannot safely coexist with current `totalLivingBudget`, retain the old
field unchanged and expose the new field explicitly. Move to Option C only if
the resulting compatibility boundary is intentionally versioned.

## 5. Frontend Consumption Design

### React Query

- **Query key:** retain the existing date-scoped identity:
  `['budgets', 'radar', { currentDate }]`. A later key migration may place it
  beneath the V4 namespace, but should be coordinated with existing consumers.
- **Suggested freshness:** `staleTime: 2 minutes`, `gcTime: 30 minutes` as
  initial UX defaults, subject to product expectations for cross-tab and
  multi-user/session behavior. These are proposals; current QueryClient has no
  explicit global cache durations.
- **Invalidation:** invalidate the `['budgets', 'radar']` prefix after
  successful writes that can change any input. The date-scoped variants for
  the affected period should refetch; when period impact cannot be determined,
  invalidate the prefix rather than guessing a single date.

### Invalidation events

| Successful write | Radar invalidation reason |
|---|---|
| Transaction create | Changes income, period spend, today's spend, uncategorized totals, or a goal purchase. |
| Transaction update | May change amount, date, type, category/budget attribution, or goal relationship. |
| Transaction delete | Removes a contribution from any of the same aggregates. |
| Goal create/update/delete, deposit, or purchase | May change approved goal reservations or goal-linked purchase totals. |
| Fixed commitment create/update/delete | Changes the commitment total or active payroll-period membership. |
| Goal reservation or planned-expense create/update/delete/settle | Changes the disposable allocation and/or outstanding balance. These writes are future sources and need matching mutation flows. |
| Payday, income forecast, budget cap, category budget, or budget-attribution policy change | Changes period boundaries, income basis, spending limits, or classification. |

Invalidation should occur only after a successful mutation. Existing transaction
write invalidation does not currently include the Radar key, and existing goal
and fixed-commitment mutations invalidate their own query families rather than
the Radar family; this proposal makes the dependency explicit.

## 6. Implementation Order

1. **Phase 1 — Backend contract:** approve income basis, period semantics,
   expense inclusion/double-counting rules, missing-input behavior, and
   health thresholds. Confirm authoritative sources for goal reservations,
   planned expenses, and any separate living-budget cap.
2. **Phase 2 — API:** implement the approved read model and additive or
   versioned response without changing legacy field meanings.
3. **Phase 3 — React Query:** type the contract, keep the date-scoped query
   identity, set agreed cache durations, and invalidate after all relevant
   writes.
4. **Phase 4 — UI migration:** consume explicit values and availability
   states; render data-insufficient and closed-period states without
   placeholders that look authoritative.
5. **Phase 5 — Remove legacy:** only after consumers have migrated and the
   replacement contract is verified, remove obsolete legacy paths and
   duplicate calculations.

No implementation, migration, or test is included in this design.
