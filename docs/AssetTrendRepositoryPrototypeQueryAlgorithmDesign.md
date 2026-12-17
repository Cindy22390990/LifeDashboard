---
Status: Archived
Replaced By: AssetTrendRepositoryPrototypePlan.md
Reason: Documentation Cleanup
---

# Asset Trend Repository Prototype Query Algorithm Design

## 1. Status

Status: **Draft**

**Prototype only**

**Algorithm proposal**

This document describes a candidate query algorithm for validating transaction reconstruction. It is not a production implementation or approved production contract.

## 2. Query Input

Candidate inputs:

- `userId`
- `fromInclusive`
- `toExclusive`

Use the half-open date interval:

```text
[fromInclusive, toExclusive)
```

Include a transaction on `fromInclusive`; exclude a transaction on `toExclusive`. Validate that the bounds are valid and ordered. Half-open boundaries avoid counting a transaction twice when adjacent query periods meet.

The requested interval determines which trend periods may be emitted. Reconstructing the opening balance for the first requested period may require transactions dated before `fromInclusive`, beginning from the approved `InitialBalance` baseline. Limiting the scan to the requested interval without accounting for prior movements would produce an incomplete opening balance.

## 3. Account Loading Algorithm

### Step 1: Load eligible accounts

Load Accounts matching the candidate eligibility rules:

```text
account.UserId == userId
account.IsDeleted == false
account.IsSystemAccount == false
```

Do not filter by `AccountType`.

Build the eligible-account set from these results and use it to decide which transaction movements contribute to the aggregate. This is a candidate based on the existing assets reader; it does not establish historical eligibility for past dates.

## 4. Initial Balance Handling

Candidate flow for each eligible Account:

1. Initialize its working balance from `InitialBalance`.
2. Apply applicable Transactions in `TransactionDate` order.
3. Capture the reconstructed balance at each selected monthly cutoff.

The baseline date is not defined. Transactions before an account's creation date are possible, and how they relate to `InitialBalance` is not decided.

Unresolved:

- The effective date of `InitialBalance`.
- Whether and how transactions dated before account creation affect the reconstruction.
- The earliest date for which a complete result can be claimed.

Do not treat an unknown baseline as zero or present a partial reconstruction as complete.

## 5. Transaction Processing Algorithm

Process applicable Transactions in ascending `TransactionDate` order. Exclude soft-deleted Transactions. For each movement, apply it only to an account in the eligible-account set:

### Income

```text
If AccountId is eligible:
    balance[AccountId] += Amount
```

### Expense

```text
If AccountId is eligible:
    balance[AccountId] -= Amount
```

### Transfer

```text
If source AccountId is eligible:
    balance[AccountId] -= Amount

If destination ToAccountId is eligible:
    balance[ToAccountId] += Amount
```

When both accounts are eligible, Transfer movements cancel in the aggregate. If only one side is eligible, only that side contributes; this behavior remains subject to account-scope approval.

For periods before `fromInclusive`, prior movements may still be needed to establish the opening balance. Apply the approved baseline and cutoff rules rather than treating the requested range as the entire account history.

## 6. Monthly Aggregation

After applying movements through each approved monthly cutoff, sum the balances of eligible accounts and emit ordered candidate points:

```text
Year
Month
TotalAssets
```

The meaning of the month remains **Pending Product Decision**. Candidate interpretations include:

- Month-end balance.
- Month-start balance.
- Balance after the last transaction in the month.

The chosen cutoff determines which dated movements belong in each point. A last-transaction-day value, in particular, is not necessarily the same as a month-end balance when there are no transactions later in that month.

## 7. Empty Month Handling

Candidate behaviors:

### Option A: Return Only Months With Data

Return points only for months meeting the approved data rule. This can leave gaps and must distinguish a month with no transactions but a known carried balance from a month with unknown history.

### Option B: Fill With Zero

Return a zero-valued point for an empty month. This can incorrectly imply that assets are known to be zero and must not represent an unknown baseline or incomplete history.

### Option C: Carry Forward the Previous Month's Balance

Carry forward a prior known value when the balance is known and history is complete. This requires approved account-eligibility and baseline rules.

**Status: Pending Decision.** No option is selected by this algorithm proposal.

## 8. Reconciliation Algorithm

After reconstruction, compare the calculated balance with `Account.CurrentBalance` for the same eligible accounts and a matching as-of point:

1. Calculate each eligible account's reconstructed balance at the selected comparison cutoff.
2. Retrieve its current balance.
3. Calculate the per-account difference and the aggregate difference.
4. Record the accounts and transaction history contributing to any discrepancy for investigation.
5. Apply no correction or tolerance unless explicitly approved.

The allowed difference remains undecided. `CurrentBalance` is a current value, so it can validate a historical reconstruction only when the comparison cutoff represents the same as-of state; it is not a substitute for historical balance data.

Investigate discrepancies for at least:

- The unknown `InitialBalance` baseline or effective date.
- Missing or incomplete transaction history.
- Soft-deleted Transactions and whether their balance reversal is reflected.
- Backdated Transactions, including those before account creation.
- A mismatch between the reconstruction cutoff and the current-balance comparison date.

Do not silently adjust reconstructed values to force reconciliation.

## 9. Performance Considerations

### Prototype

The prototype may scan the complete relevant transaction history needed to reconstruct balances from the candidate baseline. The requested output range alone may not contain enough information to calculate its opening balances.

### Future Considerations

If full-history reads become too expensive, future options may include:

- Account balance snapshots.
- A materialized read model.
- A period aggregation table.

These are future design options only; this prototype does not create or approve them.

## 10. Explicit Non-Goals

This algorithm does not:

- Calculate a Net Worth value.
- Model or calculate liabilities.
- Convert currencies.
- Value investments beyond movements represented in existing account and transaction data.

## Decision Gate

No production implementation is approved.

Coding may start only after the required decision freeze, including the baseline, period cutoff, account scope, empty-month behavior, and reconciliation policy.
