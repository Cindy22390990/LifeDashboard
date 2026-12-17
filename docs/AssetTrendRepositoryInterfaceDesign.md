---
Status: Archived
Replaced By: AssetTrendRepositoryDesign.md
Reason: Documentation Cleanup
---

# Asset Trend Repository Interface Design

Status: Proposed interface design only. No C# interface, read model, DTO, API, or implementation is created by this document.

## 1. Purpose

The repository provides the data required by an Asset Trend Read Model.

The proposed first version represents **Total Assets Trend** for the approved account scope. It is **not Net Worth** and does not calculate assets minus liabilities.

## 2. Application Layer Need

The Application service needs an ordered sequence of monthly points containing:

- The month represented by each point.
- The calculated total assets for that month.

The service should receive prepared read results, not access or expose `Account` or `Transaction` entities directly. The repository owns the data query and applies the approved account, transaction, date, and transfer rules.

## 3. Candidate Interface

Illustrative interface draft:

```csharp
public interface IAssetTrendRepository
{
    Task<IReadOnlyList<AssetTrendPoint>>
        GetMonthlyAssetTrendAsync(
            Guid userId,
            DateOnly fromInclusive,
            DateOnly toExclusive,
            CancellationToken cancellationToken);
}
```

### Method name

`GetMonthlyAssetTrendAsync` makes the monthly cadence and asset-trend scope explicit. It avoids claiming that the result is Net Worth.

### Parameters

- `userId` is required to scope the query to the authenticated user's accounts and transactions.
- `fromInclusive` and `toExclusive` define a half-open date range, avoiding ambiguous end-of-month boundaries. The Application service should normalize the range to month boundaries after the period rule is approved.
- `CancellationToken` allows the query to stop when its caller is cancelled.

The exact month-point date convention remains undecided. The date range and point convention must be finalized before implementation.

### Return type

`IReadOnlyList<AssetTrendPoint>` returns a read-only, ordered sequence of prepared results. A period with no transactions may still have a point if a known opening balance carries forward. An empty result must not be used to imply zero balances without an approved rule.

## 4. Read Model Shape

Illustrative Application read model shape; this is not an API DTO:

```csharp
public sealed record AssetTrendPoint(
    DateOnly Period,
    decimal TotalAssets);
```

`Period` identifies the month using a canonical date representation selected after the month-start/month-end/average decision. API DTO design may map this value to the proposed `YYYY-MM` contract.

The point deliberately does not contain:

- `Liability`: liability data and inclusion rules do not exist.
- `NetWorth`: the first version is Total Assets Trend, not assets minus liabilities.
- Account details: the Reports trend requires aggregate points, not account names, IDs, or per-account balances.

## 5. Query Responsibility Boundary

### Repository responsibilities

- Query accounts and transactions for the requested user and period range.
- Apply the approved account scope and historical baseline rules.
- Exclude soft-deleted transactions.
- Apply Income and Expense movements to the correct account.
- Apply Transfer Out to the source and Transfer In to the destination without treating transfers as new income or expense.
- Aggregate account balances into ordered monthly Total Assets points.
- Avoid returning an apparently complete point when required account history or a baseline is unknown.

The repository implements approved calculation rules; it does not decide the product's display name or redefine Total Assets as Net Worth.

### Not repository responsibilities

- UI formatting or localization.
- Chart rendering or visual scaling.
- Privacy masking.
- Selecting product terminology such as “Total Assets Trend” versus the wireframe label.

## 6. Edge Cases

### InitialBalance

`InitialBalance` has no explicit effective date.

- Decide whether `CreatedAtUtc` is an acceptable fallback or whether a separate historical start date is required.
- Account creation time is UTC while transaction dates are date-only; define how these align.
- Transactions dated before account creation are currently possible and need an explicit rule.
- Do not substitute `CurrentBalance` for an unknown historical baseline.

### Empty Period

- A month with no transactions is not necessarily a zero-balance month; known balances may carry forward.
- Decide whether a user with no eligible accounts receives zero-valued monthly points or an empty list.
- If an account's history is incomplete, do not return a partial aggregate as a complete point.

### Transfer

- Apply Transfer Out to the source account and Transfer In to the destination account.
- When both accounts are included, the effects cancel in the total assets calculation.
- Decide how transfers are treated when only one side is in scope.

### Account Scope

Current Account types are `Cashflow`, `Saving`, and `Investment`.

- Decide whether all three types are included.
- The existing current-assets reader scopes to the current user and excludes deleted and system accounts; confirm whether Asset Trend adopts that scope.
- Decide whether a negative balance is included as a signed asset balance.
- There is no separate active-state history. Current soft-delete state cannot establish an account's eligibility at every historical point.

### Soft Delete and Reconciliation

- Exclude soft-deleted transactions; this can change previously reconstructed historical points.
- Define whether transaction-reconstructed current balances must equal `Account.CurrentBalance`.
- If they differ, decide whether to warn, suppress the point, or apply another explicit policy.

## 7. Future Test Contract

Future Repository tests should cover:

- Month-range boundaries and correct monthly grouping.
- `InitialBalance` application from the approved effective date.
- Income increases the corresponding account balance.
- Expense decreases the corresponding account balance.
- Transfer Out and Transfer In do not inflate total assets when both accounts are included.
- Soft-deleted transactions are excluded.
- Reconstructed current balances reconcile with `Account.CurrentBalance` under the approved scope and cutoff.
- Months without transactions carry forward known balances according to the approved period rule.
- Unknown baselines or incomplete histories do not produce partial totals presented as complete.
