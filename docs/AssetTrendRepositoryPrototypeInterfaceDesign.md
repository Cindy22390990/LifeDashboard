---
Status: Archived
Replaced By: AssetTrendRepositoryPrototypePlan.md
Reason: Documentation Cleanup
---

# Asset Trend Repository Prototype Interface Design

## 1. Status

Status: **Draft**

**Prototype only**

**Not production contract**

This document defines candidate responsibility and data boundaries for validating transaction reconstruction. It does not create or approve a production interface.

## 2. Responsibility

### Repository Prototype responsibilities

- Read Accounts that meet the candidate eligibility conditions.
- Read Transactions for the requested user and date range, including the history needed to apply the selected starting balance.
- Reconstruct account balance movements by transaction date.
- Produce ordered monthly Asset Trend candidate points.

### Not Repository Prototype responsibilities

- Define or calculate Net Worth.
- Define liability or debt data and rules.
- Convert currencies.
- Create or read account balance snapshots.
- Format API responses or presentation values.
- Decide UI naming, privacy masking, or chart behavior.

## 3. Candidate Interface Shape

Candidate method name:

```text
GetMonthlyAssetTrendPrototypeAsync(
    userId,
    fromInclusive,
    toExclusive,
    cancellationToken)
```

Candidate parameters:

- `userId`: scopes the query to the user's data.
- `fromInclusive`: first included transaction date.
- `toExclusive`: exclusive upper date bound.
- `cancellationToken`: allows the caller to cancel the read.

This is a design candidate only. No C# interface or method has been created. The date interval is half-open; monthly point cutoff semantics remain undecided.

## 4. Projection Boundary

Candidate projection:

```text
AssetTrendProjection
    Year
    Month
    TotalAssets
```

This projection is:

- Not a Domain Entity.
- Not an API DTO.
- Not an API Contract.

It is only a candidate repository-to-application data shape for the prototype. Its field types and mapping to any future production read model or response remain subject to review.

## 5. Query Responsibilities

Candidate query flow:

1. Retrieve the user's Accounts matching the current eligibility candidate:
   - `UserId` matches `userId`.
   - Exclude `IsDeleted == true`.
   - Exclude `IsSystemAccount == true`.
   - Do not add an `AccountType` filter.
2. Retrieve the user's Transactions relevant to the requested date range and reconstruction baseline. Exclude soft-deleted Transactions.
3. Initialize eligible account balances from `InitialBalance`, subject to an approved baseline rule.
4. Reconstruct movements by account:
   - Income increases `AccountId`.
   - Expense decreases `AccountId`.
   - Transfer decreases the source account and increases the destination account, applying each movement only when that account is eligible.
5. Aggregate eligible balances for each monthly point using an approved cutoff rule.
6. Return the points ordered by year and month.

If both Transfer accounts are eligible, their effects cancel in Total Assets. If only one side is eligible, only that side affects the aggregate; this behavior remains a product/data-scope decision. Do not treat unknown or incomplete history as a complete point.

## 6. Decisions Not Made

This prototype interface design does not decide:

- The effective date of `InitialBalance`.
- The monthly point cutoff definition.
- Whether months without transactions receive a zero, carry-forward value, or no point.
- Transfer behavior when only one side meets eligibility.
- The allowed difference when reconciling with `CurrentBalance`.
- Whether or when this prototype is promoted to a formal Read Model.

The existing data-source and period decisions remain prerequisites; this document does not override them.

## 7. Test Boundary

Future Repository Prototype tests must cover:

- `InitialBalance` as the candidate starting value.
- Income increases the applicable account balance.
- Expense decreases the applicable account balance.
- Transfer applies source and destination movements without inflating the aggregate when both accounts are eligible.
- Soft-deleted Transactions do not affect results.
- System Accounts are excluded.
- `fromInclusive` is included and `toExclusive` is excluded.
- Transactions in multiple months produce separate, correctly ordered monthly points.

Reconciliation against `CurrentBalance` is a validation exercise in addition to the focused query tests; its cutoff, account scope, and allowed tolerance must be defined before interpreting the result.

## 8. Future Promotion Criteria

Before promoting the prototype to a formal Read Model:

- Complete and approve the Asset Trend Decision Freeze Checklist.
- Reconcile query results with `CurrentBalance` using an approved cutoff, account scope, and tolerance.
- Freeze the API Contract, including endpoint ownership and the response shape.
- Confirm the UI display name accurately describes Total Assets and does not imply a different calculation.

Until these criteria are met, the candidate method and projection remain prototype design only.
