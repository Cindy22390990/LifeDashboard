# Asset Trend Repository Prototype Plan

Status: **Draft**

## 1. Prototype Goal

Validate whether existing account and transaction data can be reconstructed into monthly asset-trend points for a specified user and date range.

This prototype:

- Tests the feasibility of transaction-based historical reconstruction.
- Represents a candidate **Asset Trend / Total Assets Trend**, not a formal Net Worth read model.
- Does not create an API or modify the database schema.
- Must not present reconstructed values as authoritative history until the baseline, period, completeness, and reconciliation rules are approved.

## 2. Query Scope

### Input

- `userId`
- `fromInclusive`
- `toExclusive`

The date interval is half-open: include transactions on or after `fromInclusive` and before `toExclusive`. Validate that the range is valid and ordered.

### Output Candidate

Repository-level point shape:

```text
AssetTrendPoint
    Year
    Month
    TotalAssets
```

Each point represents one monthly total within the requested range. This is a prototype read result, not an API DTO. The meaning of the point within the month (opening, closing, or another approved cutoff) remains a decision required before coding.

## 3. Query and Projection Boundary

The candidate repository operation accepts `userId`, `fromInclusive`, `toExclusive`, and a `CancellationToken`, and returns ordered monthly prototype points. The prototype projection remains `Year`, `Month`, and `TotalAssets`; it is not a Domain Entity or API DTO. The exact production read model and API shape are separate contracts.

Use the half-open interval `[fromInclusive, toExclusive)`: include a transaction on the lower bound and exclude one on the upper bound. The requested range limits emitted points, but earlier movements may be required to reconstruct the opening balance from the approved baseline.

Candidate query flow:

1. Select the user's candidate eligible accounts and project only IDs, `InitialBalance`, and `CurrentBalance` when reconciliation is needed.
2. Read active transactions for the relevant accounts and required history; retain only date, amount, type, source account, and destination account fields.
3. Normalize movements: Income is positive to the source, Expense is negative to the source, and Transfer is negative to the source and positive to the destination. Apply each side only if that account is eligible.
4. Aggregate movements in SQL by account and date/period where the provider can translate the query correctly.
5. In C#, initialize approved baselines, accumulate ordered movements, emit points at the approved cutoff, apply the approved empty-month rule, and calculate any reconciliation differences.

The database provider's ability to translate transfer normalization and date grouping must be verified during implementation. Monthly aggregation is not sufficient if an approved point rule requires daily weighting or another finer-grained calculation.

### Query Efficiency Constraints

- Reuse the existing user-owned, non-deleted, non-system account predicate and half-open date-filter pattern only as candidate query patterns; they do not settle product rules.
- Use `AsNoTracking()` and narrow scalar projections. No navigation `Include` is required for this aggregate read.
- Avoid per-account or per-month queries, loading `Account.Transactions`, and loading display-oriented account/category navigation data.
- Reduce movements in SQL when the selected rules and provider translation permit it; keep the small cumulative balance state in C# rather than materializing full transaction entities or unrelated object graphs.
- Reconciliation should use `CurrentBalance` selected with eligible account data, not a separate lookup per account. Compare only at a matching as-of point and scope.

## 4. Account Eligibility

Use the existing assets-reader eligibility conditions:

```text
account.UserId == userId
!account.IsDeleted
!account.IsSystemAccount
```

Do not add an `AccountType` filter. Do not invent additional account types or eligibility rules in this prototype.

For each transaction movement, apply the movement only to the account if that account is in this eligible set. A transfer may therefore affect the aggregate on only one side when its other account is outside the eligible set; if both sides are eligible, its movements cancel in the total.

This is the current-scope candidate, not a decision about historical account eligibility. The system has no account eligibility history, so current deletion state may not describe which accounts belonged in older points.

## 5. Transaction Reconstruction Rules

Use each eligible account's `InitialBalance` as the candidate starting amount, then apply dated movements up to each monthly point's approved cutoff:

```text
Reconstructed balance = InitialBalance + applicable transaction movements
```

Transaction effects:

- **Income:** add `Amount` to `AccountId` when that account is eligible.
- **Expense:** subtract `Amount` from `AccountId` when that account is eligible.
- **Transfer:**
  - If the source `AccountId` is eligible, subtract `Amount` from the source.
  - If the destination `ToAccountId` is eligible, add `Amount` to the destination.

Exclude soft-deleted transactions. Verify that the query respects the existing Transaction soft-delete filter; do not bypass it. `InitialBalance` has no defined effective date, and transaction history may be incomplete, so the baseline date and supported historical boundary must be decided before interpreting results.

## 6. Validation Scenarios

Use focused Repository tests to verify the candidate reconstruction behavior:

### Case 1: Initial Balance and Income

- Initial balance: `1000`
- Income: `500`
- Expected reconstructed account balance: `1500`

### Case 2: Initial Balance and Expense

- Initial balance: `1000`
- Expense: `200`
- Expected reconstructed account balance: `800`

### Case 3: Transfer Between Two Eligible Accounts

- Apply `-500` to the eligible source account.
- Apply `+500` to the eligible destination account.
- Expected aggregate Total Assets change: `0`.

### Case 4: Soft-Deleted Transaction

- Include a transaction marked soft-deleted in the test data.
- Expected: it does not affect the reconstructed point.

### Case 5: System Account

- Include a system account and a movement involving it.
- Expected: the system account is excluded from the aggregate according to the existing eligibility rule.

### Case 6: Monthly Grouping

- Include qualifying transactions in January 2026 and February 2026.
- Expected: emit separate points for `2026-01` and `2026-02`, using the approved monthly cutoff rule.

Also verify the date boundary: a transaction on `fromInclusive` is included; a transaction on `toExclusive` is excluded.

Additional focused tests should verify:

- Accounts belonging to another user, deleted accounts, and system accounts are excluded.
- Movements before the requested lower bound are applied when needed to establish a later opening balance.
- A known balance may carry through an empty month only if that is the approved rule; unknown history is never represented as zero.
- Reconciliation records per-account and aggregate differences without silently adjusting results.

## 7. Reconciliation Plan

Compare:

```text
Reconstructed Total Assets at the last included date
vs.
CurrentBalance total for the same eligible accounts
```

Because `toExclusive` is exclusive, the last included calendar date is `toExclusive - 1 day`. Only compare like-for-like: the reconstruction cutoff and the balances being compared must represent the same as-of point and the same eligible account set.

Record before coding:

- Allowed difference/tolerance: **Pending decision**.
- Whether a mismatch fails validation, is reported for investigation, or is handled another approved way: **Pending decision**.

Analyze any discrepancy for at least:

- Unknown `InitialBalance` effective date.
- Missing or incomplete transaction history.
- Deleted transactions and how their balance reversal is represented.
- Backdated transactions, including transactions dated before account creation.
- A mismatch between the requested historical cutoff and the current-balance comparison date.

Do not silently adjust the reconstructed result to force a match with `CurrentBalance`.

## 8. Explicit Prohibitions

- Do not use `NetWorth` in prototype type, method, or result names.
- Do not add an API.
- Do not add a database migration.
- Do not modify the `Account` entity.
- Do not modify the `Transaction` entity.
- Do not create a snapshot.

## 9. Coding Gate

This plan describes a prototype only. Implementation requires the relevant decisions to be frozen first, including:

- Account eligibility confirmation.
- `InitialBalance` starting-date and historical-boundary rules.
- Monthly point cutoff semantics.
- Reconciliation cutoff and allowed difference.
- Transaction-history completeness expectations.

**Status: Draft**

**Prototype implementation requires decision freeze before coding.**
