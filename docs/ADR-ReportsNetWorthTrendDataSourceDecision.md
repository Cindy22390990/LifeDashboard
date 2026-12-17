# Reports Net Worth Trend Data Source Decision

## Context

The Dashboard V4 Reports wireframe includes a chart labeled「淨資產趨勢」with monthly labels. The wireframe does not define the calculation formula, liability scope, currency treatment, or historical data source.

The existing Accounts read contract exposes `totalAssets` as the sum of eligible accounts' current balances. It explicitly does not define liabilities or claim that `totalAssets` is net worth. The current account types are Cashflow, Saving, and Investment; there is no liability account model or account currency field.

## Problem

`Account.CurrentBalance` represents an account's current balance only; it does not provide past balances. The system has no `BalanceHistory` or `AccountSnapshot` data source.

The system also has no Liability model, so it cannot calculate assets minus liabilities. Without a defined base currency and exchange-rate treatment, it cannot guarantee a meaningful aggregate across multiple currencies if those are introduced.

Consequently, the available data cannot directly produce a trustworthy Net Worth Trend.

## Options

### Option A: NetWorthReadModel

Define a read model representing net worth for each point in the requested period.

**Advantages**

- Matches the Reports wireframe wording「淨資產趨勢」.
- Provides a clear contract for a future, complete net-worth feature.
- Can later expose asset and liability components to explain changes.

**Disadvantages**

- A read model does not itself provide historical data; it still needs transaction reconstruction or persisted snapshots.
- The current system has no liability records or rules for identifying liabilities.
- Currency and exchange-rate treatment are not defined.
- Naming a value `netWorth` now would imply assets-minus-liabilities semantics that the current data cannot support.

**Current blocker**

The missing Liability model and historical balance source prevent a correct implementation. Currency treatment is also unresolved.

### Option B: AssetTrendReadModel

Define this as a **Total Assets Trend**: the sum of eligible account balances at each point. It is not net worth and does not subtract liabilities.

**Available data**

- The existing Accounts read contract defines the eligible account scope: the current user, non-deleted accounts, and non-system accounts.
- Each account has `InitialBalance` and `CurrentBalance`.
- Transactions have `AccountId`, optional `ToAccountId`, `TransactionDate`, `Amount`, and `Type`.
- Income and expense affect one account; a transfer debits the source account and credits the destination account.

**Limitations**

- `CurrentBalance` alone supplies only a current point, not a trend.
- Historical points would need to be reconstructed from an opening balance and transactions. The effective date for `InitialBalance` is not explicitly defined as a date-only value.
- The V4 transaction validation does not require a transaction date to be on or after the account's creation date. Backdated transactions therefore need an explicit rule.
- Reconstruction depends on transaction completeness and reconciliation with `CurrentBalance`.
- Deleted or corrected transactions can change reconstructed historical values.
- This model would not include liabilities, non-transaction valuation changes, or currency conversion.

**Future expansion**

Keep the model and API explicitly named for total assets. If liability records, currency rules, and a historical source are later approved, define a separate net-worth calculation that combines the relevant asset and liability values.

### Option C: Account Balance Snapshot

Persist account balances at a defined daily or monthly interval.

**Advantages**

- Preserves balances as recorded at each snapshot, rather than recalculating the entire past from current transaction state.
- Supports efficient historical reads and can provide a reliable source for future trend charts.
- Can capture balance changes that are not represented by transactions, if the write process is designed to include them.

**Disadvantages**

- Requires a snapshot table, schema migration, and a reliable write process, such as a scheduled job or transactionally coordinated balance updates.
- Requires decisions about snapshot frequency, timing, missing snapshots, and account eligibility.
- Does not automatically backfill history before snapshot collection begins; transaction reconstruction may still be needed for initial data.
- Snapshots alone do not add liability classification or currency conversion.

**Introduction cost**

Higher than a read-only query: it changes persistence and balance-write flows and requires operational handling for snapshot creation and gaps.

## Decision

Do not create `NetWorthReadModel` at this time.

If implementing the smallest Reports Vertical Slice, prefer `AssetTrendReadModel`, explicitly presented as **Total Assets Trend** and not as net worth.

Before implementation using transaction reconstruction, confirm:

1. The effective-date rule for `InitialBalance`.
2. The historical start date the trend can reliably cover.
3. Whether transaction history is complete for that period.
4. Whether reconstructed balances reconcile with `CurrentBalance`.

If these conditions cannot be verified, defer the trend data source decision rather than presenting reconstructed values as authoritative history. Consider Option C for reliable history going forward.

## Consequences

If an AssetTrend is implemented initially:

- UI and API names must use **Total Assets Trend**, not **Net Worth** or「淨資產趨勢」as a claim about the calculation.
- Values represent only the sum of eligible account assets under the approved scope.
- Values do not represent assets minus liabilities.
- Historical coverage and reconstruction assumptions must be explicit; `CurrentBalance` alone must not be used to fabricate past points.
- A future Net Worth feature requires separate approval and data support for liabilities, currency treatment, and historical balances.
