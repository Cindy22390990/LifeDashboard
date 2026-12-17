# Reports Asset Trend Decision Checklist

Use this checklist to resolve data semantics and limitations before implementing an `AssetTrendReadModel`. The Reports wireframe currently labels the chart「淨資產趨勢」, while the existing Accounts read contract defines `totalAssets` as eligible current account balances and explicitly excludes liability and net-worth treatment.

## 1. Feature Definition

- [ ] Confirm whether the wireframe display name remains「淨資產趨勢」.
- [ ] If current data supports only total assets, accept changing the display name to **Total Assets Trend**.
- [ ] Confirm that the feature must not be presented as assets minus liabilities unless liability data and rules are introduced.

## 2. Historical Calculation Rule

- [ ] Define the effective date of `InitialBalance`.
- [ ] Define the earliest date for which the trend may show values.
- [ ] Decide whether transactions dated before an account's creation date are allowed and how they affect reconstruction.
- [ ] Decide whether deleting a transaction recalculates past trend values or preserves previously recorded values.

## 3. Reconciliation Rule

- [ ] Decide whether transaction-reconstructed balances must equal `Account.CurrentBalance`.
- [ ] If the values differ, define the acceptable tolerance and handling:
  - [ ] Show a warning.
  - [ ] Exclude or suppress the affected trend value.
  - [ ] Ignore the discrepancy.
  - [ ] Other: ______________________________

## 4. Account Scope

Current `AccountType` values:

- `Cashflow`
- `Saving`
- `Investment`

- [ ] Define which account types count as assets.
- [ ] Decide whether `Cashflow` accounts are included.
- [ ] Decide whether `Investment` accounts are included.
- [ ] Confirm the eligible-account scope matches the existing Accounts read contract: current user, non-deleted accounts, and non-system accounts.

## 5. Transfer Handling

- [ ] Confirm a transfer affects both its source and destination account balances.
- [ ] Confirm a transfer between two included accounts is an internal movement and does not change total assets.
- [ ] Define behavior when only one side of a transfer is in the eligible account scope.

## 6. Currency

The current Account and Transaction models do not expose a currency code; this does not establish an explicit single-currency product rule.

- [ ] Confirm whether the first version is explicitly single-currency.
- [ ] If multiple currencies are possible, define the base currency and conversion source before aggregating balances.
- [ ] Decide whether the UI/API must disclose a currency limitation when conversion is unsupported.

## 7. Implementation Boundary

If AssetTrend is approved, confirm the first version is limited to:

- [ ] A monthly sequence.
- [ ] Existing account data.
- [ ] Existing transaction data.

Confirm the first version does not include:

- [ ] Liabilities.
- [ ] Investment valuation changes not represented by transactions.
- [ ] Currency conversion.
- [ ] Account balance snapshots.

## Outstanding Decisions

- Feature name and whether the wireframe label should change.
- `InitialBalance` effective date and historical start date.
- Backdated transaction and deleted-transaction behavior.
- Reconciliation requirements and discrepancy handling.
- Included account types and transfer scope.
- Currency assumptions and disclosure requirements.
- Confirmation of the first-version implementation boundary.
