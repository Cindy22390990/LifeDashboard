---
Status: Archived
Replaced By: AssetTrendRepositoryPrototypePlan.md
Reason: Documentation Cleanup
---

# Asset Trend Repository Prototype Implementation Review

## Status and Scope

This is a read-only implementation-planning review based on the Asset Trend design documents and the current Account, Transaction, and reader/service code. It does not approve any pending product or technical decision and does not authorize coding.

The prototype remains gated by the unresolved account scope, `InitialBalance` effective date and historical boundary, monthly point cutoff, empty-month behavior, and reconciliation criteria. In particular, a request range alone is not necessarily a sufficient transaction scan range: movements before the requested range may be needed to establish opening balances.

## 1. Queries the Repository Prototype Needs

1. **Load candidate eligible accounts for the user**
   - Filter by `UserId`.
   - Exclude `IsDeleted` and `IsSystemAccount`.
   - Do not add an `AccountType` filter under the current prototype plan.
   - Project only account identity and calculation/reconciliation fields.

2. **Load relevant active transactions**
   - Scope by `Transaction.UserId`.
   - Exclude soft-deleted transactions; the EF Core global query filter already does this.
   - Include the history needed by the approved initial-balance baseline through the final required point/comparison cutoff. Do not assume that `fromInclusive` is the earliest needed transaction date.
   - Select `TransactionDate`, `Amount`, `Type`, `AccountId`, and `ToAccountId`.

3. **Aggregate transaction movements**
   - Income and Expense movements apply to the source `AccountId`.
   - Transfer Out applies to `AccountId`; Transfer In applies to `ToAccountId`.
   - Only movements belonging to eligible accounts contribute.

4. **Optionally load current balances for reconciliation**
   - The eligible-account query can select `CurrentBalance` alongside `InitialBalance`, avoiding a separate per-account lookup.
   - Comparison is meaningful only if the approved comparison date and account scope match.

No navigation collection or display-name query is required for the prototype's aggregate result.

## 2. LINQ Patterns That Can Be Reused

- **Account eligibility predicate:** reuse the predicate from `V4MeAssetsReader`:
  `UserId == userId && !IsDeleted && !IsSystemAccount`.
  The current Account scope in `DashboardSummaryReader` uses the same conditions.
- **Read-only query shape:** use `AsNoTracking()` and database-side projection, as in `V4MeAssetsReader`, `V4TransactionReader`, and `DashboardSummaryReader`.
- **Half-open transaction date filter:** reuse the pattern from `ReportRepository.GetReportTransactions`:
  `TransactionDate >= startDate && TransactionDate < endDateExclusive`.
  This supports the prototype's `[fromInclusive, toExclusive)` boundary, but does not by itself solve the earlier-history requirement.
- **Database aggregate conventions:** nullable `SumAsync` with a zero fallback is used by existing readers. Reuse only where an empty SQL aggregate is intended to mean zero; do not use zero to hide an unknown baseline or incomplete history.
- **Transaction user scoping and type comparisons:** the `UserId` and `TransactionType` filters in `V4TransactionReader` are useful patterns. Its list/paging query should not be reused wholesale.

## 3. Queries That Must Be Designed Anew

- **Reconstruction-history selection:** existing transaction readers are designed for lists, reports, or bounded summary totals. None selects all the pre-range history needed to construct monthly opening balances from per-account baselines.
- **Eligible-account movement matching:** the prototype must account for both source and destination account eligibility. Existing readers do not implement this complete rule.
- **Transfer movement normalization:** represent a transfer as a debit movement for the source and a credit movement for the destination before aggregating. Existing `V4TransactionReader` returns transaction rows; it does not calculate a trend movement series.
- **Per-account monthly movement aggregation and cumulative points:** existing `ReportRepository` groups daily expenses or report totals, but does not combine account baselines with monthly cumulative movements.
- **Reconciliation comparison:** no existing reader compares reconstructed per-account balances with current account balances at an approved matching cutoff.
- **Monthly point generation:** the selected point cutoff and empty-month policy are unresolved; query boundaries and output generation must be designed after these decisions.

## 4. Entity Sufficiency

### Account: sufficient candidate calculation fields

The current `Account` entity contains:

- `Id`, `UserId`
- `InitialBalance`, `CurrentBalance`
- `IsDeleted`, `IsSystemAccount`
- `Type`
- `CreatedAtUtc`, `UpdatedAtUtc`

For the current no-`AccountType`-filter prototype candidate, the calculation can use `Id`, `UserId`, deletion/system flags, `InitialBalance`, and `CurrentBalance`. `CreatedAtUtc` is only needed if a future decision explicitly uses it as a historical boundary.

### Transaction: sufficient candidate movement fields

The current `Transaction` entity contains:

- `UserId`
- `TransactionDate`, `Amount`, `Type`
- `AccountId`, nullable `ToAccountId`
- `IsDeleted`

These are sufficient to represent the candidate Income, Expense, and Transfer movements.

## 5. Entity/Data Limitations

The entities do not supply the information needed to assert complete historical truth:

- `InitialBalance` has no effective date.
- There is no account eligibility/deletion history to reconstruct past scope.
- There is no recorded historical balance or snapshot.
- There is no explicit transaction-history completeness marker or history start marker.
- Currency/base-currency and historical investment valuation are not represented in this calculation.
- `CurrentBalance` is a current value, not a historical balance source.

These are decision/data limitations, not a reason to add fields or schema as part of this prototype review.

## 6. Fields to Select or Include

Use scalar projections rather than loading full entities:

| Entity | Candidate fields | Purpose |
|---|---|---|
| Account | `Id`, `InitialBalance`, `CurrentBalance` | Movement matching, opening balance, optional reconciliation |
| Account | `UserId`, `IsDeleted`, `IsSystemAccount` | Eligibility filter; need not be returned if filtering in SQL |
| Account | `CreatedAtUtc` | Only if an approved historical-boundary rule requires it |
| Transaction | `TransactionDate`, `Amount`, `Type`, `AccountId`, `ToAccountId` | Movement calculation and grouping |
| Transaction | `UserId` | User filter; need not be returned if filtering in SQL |
| Transaction | `IsDeleted` | Exclusion is already enforced by the EF global filter; explicit predicate may document intent |

No `Include` is needed if the query projects these scalar fields. `Account.Transactions` should not be loaded as a navigation collection. Names, category, note, goal, and account navigation objects do not contribute to the trend calculation.

## 7. N+1 Query Risks

The current `V4MeAssetsReader` and `V4TransactionReader` do not issue an explicit per-row query in their shown read paths; they materialize a single projected account result or a single paged transaction result (plus the two separate income/expense aggregate queries).

Potential N+1 patterns to avoid in the prototype:

- Loop over eligible accounts and issue a transaction query for each account.
- Loop over months/accounts and call `SumAsync` for each point.
- Fetch each account's `CurrentBalance` separately during reconciliation.
- Access lazy-loaded navigation properties while processing transaction rows.

Prefer a batched eligible-account query, a batched movement query, and (if needed) one reconciliation comparison from already selected account balances. Do not add `Include` as a workaround for scalar data that can be projected directly.

## 8. Large Memory Allocation Risks

- Materializing every full `Transaction` entity for a long history retains columns and object graphs the calculation does not need.
- Reusing `V4TransactionReader`'s display-oriented `Include` of `Account` and `CategoryEntity` loads unnecessary navigation data; the prototype also needs destination-account effects, not display names.
- Materializing all raw transactions and then creating separate filtered lists, grouped copies, and monthly point lists multiplies allocations.
- Loading `Account.Transactions` for all eligible accounts creates a large object graph.
- The `V4MeAssetsReader` materializes all account projections with `ToArrayAsync` before summing. The prototype can follow its filtering/projection shape, but should choose materialization according to account count and whether `CurrentBalance` reconciliation data is needed.

Prefer a narrow projection and database-side reduction before materialization. The prototype may still need a bounded set of aggregated account/month movements in memory for cumulative point calculation; its size is then closer to eligible accounts × periods than raw transaction count, subject to the selected grouping semantics.

## 9. Candidate SQL Aggregation

After baseline, point semantics, and transfer rules are approved, the database can potentially reduce transaction rows before they reach C#:

- Filter by user, active transaction state, required history range, and transaction types.
- Normalize source and destination effects into account movements:
  - Income: positive source movement.
  - Expense: negative source movement.
  - Transfer: negative source movement and positive destination movement.
- Sum movements by eligible account and period (or by account and transaction date if the selected period semantics require finer detail).

This is attractive because summation is associative and avoids loading each transaction merely to add its amount. A correct transfer normalization and eligibility match are prerequisites. EF Core translation of unions, date grouping, and provider-specific date extraction must be verified for the configured database provider; this review does not assume a particular SQL translation.

Monthly grouping is insufficient if the eventual rule requires daily weighting or a monthly average. A period cutoff that distinguishes the last transaction day from month end also needs explicit point-generation rules.

## 10. Candidate C# Aggregation

C# is a suitable place for the small, explicit stateful part of the prototype:

- Initialize each eligible account from its approved baseline.
- Apply already aggregated movements in date/period order.
- Capture account and total balances at the approved monthly cutoff.
- Handle periods with no movements according to the approved empty-month rule.
- Produce reconciliation differences for accounts and aggregate totals.

Keeping this logic in C# can make transfer handling and cumulative state transitions easier to inspect in the prototype. Avoid moving the entire unbounded transaction history into C# if SQL can safely aggregate movement sums first. The exact split depends on the approved baseline and point semantics.

## Implementation Planning Conclusion

Existing code provides reusable eligibility, no-tracking projection, user-scope, and half-open date-filter patterns. It does not provide the core historical reconstruction query. Account and Transaction fields support a prototype calculation shape, but not proof of historical completeness. A batched scalar-projection query, SQL movement reduction where translatable, and a small C# cumulative aggregation are candidate implementation boundaries—not approved code or product decisions.

No coding was started as part of this review.
