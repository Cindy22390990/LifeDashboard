---
Status: Archived
Replaced By: AssetTrendRepositoryPrototypePlan.md
Reason: Documentation Cleanup
---

# Asset Trend Repository Prototype Test Scenario Design

## 1. Status

Status: **Draft**

**Prototype Test Design**

**Not implemented**

This document defines candidate test data and expected behavior. It is not a test program or an approved production contract.

## 2. Test Objective

The tests do not verify Net Worth. They evaluate whether the existing data can support a candidate Total Assets Trend by validating:

- Transaction reconstruction from `InitialBalance`.
- Monthly aggregation.
- Transfer handling.
- Account eligibility filtering.
- Feasibility of reconciliation with `CurrentBalance`.

Do not treat passing prototype tests as proof that all historical balances are complete or authoritative.

## 3. Test Data Model

### Account

Provide test Accounts with:

- `UserId`
- `InitialBalance`
- `CurrentBalance`
- `IsDeleted`
- `IsSystemAccount`

Do not apply an `AccountType` filter in these scenarios. Use separate account identities so source, destination, excluded-account, and different-user cases can be distinguished.

### Transaction

Provide test Transactions with:

- `TransactionDate`
- `Amount`
- `Type`
- `AccountId`
- `ToAccountId`
- `IsDeleted`

Use the existing Income, Expense, and Transfer transaction types. A Transfer uses `AccountId` as its source and `ToAccountId` as its destination.

## 4. Basic Calculation Cases

### Case 1: InitialBalance Only

**Given**

- One eligible Account with `InitialBalance = 1000`.
- No applicable Transactions.

**Expected**

- Candidate baseline balance: `1000`.

**Limitation:** The effective date of `InitialBalance` is unresolved; this case verifies the baseline arithmetic only, not a historically valid period.

### Case 2: Income

**Given**

- One eligible Account with `InitialBalance = 1000`.
- One non-deleted Income of `500` for that Account.

**Expected**

- Reconstructed balance after the Income: `1500`.

### Case 3: Expense

**Given**

- One eligible Account with `InitialBalance = 1000`.
- One non-deleted Expense of `300` for that Account.

**Expected**

- Reconstructed balance after the Expense: `700`.

### Case 4: Transfer

**Given**

- Eligible Account A with `InitialBalance = 1000`.
- Eligible Account B with `InitialBalance = 500`.
- A non-deleted Transfer of `200` from A to B.

**Expected**

- Reconstructed A balance: `800`.
- Reconstructed B balance: `700`.
- Total Assets before Transfer: `1500`.
- Total Assets after Transfer: `1500` (unchanged).

## 5. Eligibility Cases

### Soft-Deleted Account

Given an Account with `IsDeleted = true`, expect it to be excluded from the eligible set and aggregate.

### System Account

Given an Account with `IsSystemAccount = true`, expect it to be excluded from the eligible set and aggregate.

### Different User

Given an Account owned by a different `UserId`, expect it to be excluded from the query result and aggregate.

These scenarios use the current candidate eligibility conditions: user ownership matches, and deleted and system Accounts are excluded. They do not establish historical account-eligibility behavior.

## 6. Date Boundary Cases

Use `fromInclusive` and `toExclusive` to verify the half-open interval:

| Transaction date | Expected treatment |
|---|---|
| Before `fromInclusive` | Not a transaction inside the requested interval; it may still be needed to reconstruct the opening balance from the approved baseline. |
| Exactly `fromInclusive` | Included in the interval. |
| Inside the interval | Included in the interval. |
| Exactly `toExclusive` | Excluded from the interval. |

The query must not discard pre-range movements needed to calculate the opening balance of a requested point. The baseline and monthly cutoff rules must be defined before interpreting these cases as complete historical values.

## 7. Multi-Month Cases

Use one eligible Account with `InitialBalance = 1000` and non-deleted transactions:

- January: Income `+100`.
- February: Expense `-50`.
- March: Income `+25`.

Verify:

- January, February, and March are grouped into separate ordered monthly points.
- Each month's point follows the selected monthly cutoff rule.

If month-end cumulative balances are selected for this scenario, the illustrative expected values are:

| Period | TotalAssets |
|---|---:|
| January | 1100 |
| February | 1050 |
| March | 1075 |

These values are conditional on month-end cumulative semantics; they do not select or approve that period rule.

## 8. Reconciliation Cases

At a matching as-of point and for the same eligible Accounts, compare:

```text
Prototype calculated value
vs.
Account.CurrentBalance
```

Record:

- Calculated and current balance per Account.
- Per-account difference and aggregate difference.
- The relevant Transactions and eligibility used in the calculation.

Do not assume an allowed tolerance or silently adjust the calculated result. `CurrentBalance` is current-state data and cannot validate an arbitrary historical point unless the comparison cutoff represents the same as-of state.

Possible difference causes include:

- `InitialBalance` has no defined effective date.
- Historical Transactions are missing.
- A soft-deleted Transaction changes the reconstructed history; verify whether its balance reversal is reflected in the current balance.
- A manual balance adjustment is not represented by a Transaction.
- Backdated Transactions affect periods before an account's creation date or the selected reconstruction baseline.

## 9. Known Limitations

The prototype cannot validate:

- True Net Worth, meaning assets less liabilities.
- Liability data or calculations.
- Currency conversion or a base-currency aggregate.
- Investment valuation changes not represented by existing account and transaction data.

It also cannot prove historical completeness without an approved `InitialBalance` effective date, history boundary, account-scope policy, and reconciliation tolerance.

## Final Status

**No test implementation approved.**

**Scenario design only.**
