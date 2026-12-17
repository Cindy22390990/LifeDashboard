# Asset Trend Repository Design

Status: Proposed query design. Implementation remains conditional on the decisions in `AssetTrendReadContract.md` and `ReportsAssetTrendDecisionChecklist.md`.

## 1. Query Goal

Produce a sequence of **Monthly Asset Trend Points** for the approved period range.

Each point contains:

```text
Date:
TotalAssets:
```

`Date` identifies the month under the period convention selected by Product. The contract has not yet decided whether a point represents month-start, month-end, or monthly average.

`TotalAssets` is the calculated total for the approved account scope. It is **not Net Worth** and does not mean assets minus liabilities.

## 2. Application Boundary Candidate

The production repository boundary is a candidate asynchronous read for a user and a half-open date range, with cancellation support. Its result is an ordered read-only sequence of monthly points; it must not expose `Account` or `Transaction` entities to the Application Service.

Candidate point fields:

```text
Period
TotalAssets
```

`Period` is a canonical month representation to be selected after point semantics are approved. This production boundary is distinct from the Repository Prototype's candidate `Year`/`Month` projection described in `AssetTrendRepositoryPrototypePlan.md`. Neither shape is an implemented interface or approved contract.

The repository owns approved account eligibility, baseline, transaction, transfer, date, and aggregation rules. UI formatting, privacy masking, chart behavior, and product terminology remain outside its responsibility.

## 3. Data Source

### Account

Use `Account` for:

- Account identity and user scope.
- `InitialBalance` as a candidate opening amount.
- `CreatedAtUtc` as a possible, but not yet approved, baseline-date fallback.
- `CurrentBalance` for reconciliation only; it is not a historical balance source.
- `Type`, `IsDeleted`, and `IsSystemAccount` for the approved account scope.

### Transaction

Use `Transaction` for dated balance changes:

- `TransactionDate`
- `Amount`
- `Type`
- `AccountId`
- `ToAccountId`
- `IsDeleted`

Transactions are required because `CurrentBalance` represents only the current account amount, and the system has no balance-history or snapshot records. `TransactionDate` also provides the date used to attribute each change to a trend point.

## 4. Calculation Rule

For each included account and monthly point, the candidate reconstruction is:

```text
InitialBalance
+ Income
- Expense
+ Transfer In
- Transfer Out
```

Only active, in-scope transactions on or before the point's approved cutoff are applied. The effective date of `InitialBalance` and the cutoff convention are still open decisions.

Transaction effects:

- Income: `+Amount` to `AccountId`.
- Expense: `-Amount` to `AccountId`.
- Transfer: `-Amount` to source `AccountId`; `+Amount` to destination `ToAccountId`.

To avoid transfer double-counting, treat Transfer as two account balance movements, not as Income or Expense. Sum the resulting balances only for accounts in the approved Asset Scope. If both transfer accounts are included, the negative and positive movements cancel in the total. If only one side is included, apply only that in-scope side; this behavior must be confirmed with the final scope decision.

Soft-deleted transactions must be excluded. Because that changes the set of transactions used for every historical point, deleting a transaction can recalculate prior values.

## 5. Account Scope

Current Account types are `Cashflow`, `Saving`, and `Investment`.

The existing V4 current-assets reader includes all three types without a type filter, and limits accounts to the current user, non-deleted accounts, and non-system accounts. This is a candidate scope, not final Product approval.

| Account condition | Candidate treatment | Qualification |
|---|---|---|
| `Cashflow` | Include | Matches the current assets reader; confirm in the Account Scope decision. |
| `Saving` | Include | Matches the current assets reader; confirm in the Account Scope decision. |
| `Investment` | Include | Matches the current assets reader; this does not add investment valuation. |
| Negative balance | Include as a signed amount | The existing reader sums `CurrentBalance` without clamping negatives. This does not classify the account as a liability. |
| Inactive account | No separate active flag exists | If “inactive” means `IsDeleted`, exclude it. Any other inactive-state behavior is undefined. |
| Soft-deleted account | Exclude | Matches the existing current-assets reader. There is no status history to determine its eligibility at past dates. |
| System account | Exclude | Matches the existing current-assets reader. |

Using current `IsDeleted` state for all historical periods would not reproduce historical account eligibility. A deleted or restored account has no dedicated status-history record.

## 6. Historical Boundary

- `InitialBalance` has no explicit effective date.
- `CreatedAtUtc` is a possible fallback, but is not yet approved. It is a UTC timestamp while `TransactionDate` is a date-only value, and the current V4 transaction validation does not prevent backdated transactions before account creation.
- The earliest trend date must be limited to a point where every included account has a known baseline and sufficient transaction history.
- Do not substitute `CurrentBalance` for an unknown historical value or fill an unreconstructable point with zero.
- Do not return a partial total as if it were complete. With the proposed point shape containing only `Date` and `TotalAssets`, suppress points whose completeness cannot be established, or revisit the contract if explicit completeness metadata is required.
- Whether a monthly point uses month-start, month-end, or monthly average remains undecided and must be fixed before query boundaries are implemented.

## 7. Query Strategy

### A. Calculate from Transactions on Each Read

Candidate query flow:

1. Select the current user's eligible accounts using the approved scope.
2. Select their active transactions, including the history needed to establish each requested point's opening balance.
3. Aggregate source-account movements by account and transaction date. For Transfer, include a corresponding destination-account movement from `ToAccountId`.
4. Apply the approved `InitialBalance` baseline and accumulate movements through each monthly cutoff.
5. Sum only accounts eligible for each point and return ordered monthly points.

**Advantages**

- Does not require a new database table.
- Uses existing Account and Transaction records.
- Can provide historical points if baselines and transaction history are validated.

**Disadvantages**

- Query work grows with transaction history and requested range.
- Historical results can change after transaction deletion or correction.
- Missing baselines, incomplete transactions, and historical account-status changes prevent a guaranteed complete result.
- Must be reconciled against `CurrentBalance` before values can be treated as reliable.

### B. Build Account Balance Snapshots

Persist account balances at an approved monthly or daily boundary and read trend points from those records.

**Advantages**

- Keeps recorded historical values stable when later transactions are edited or deleted.
- Makes trend reads more predictable and efficient after snapshots exist.

**Disadvantages**

- Requires a new snapshot table and a reliable write process.
- Requires decisions about snapshot timing, missed periods, and account eligibility.
- Does not backfill history from before snapshot collection starts.
- Does not resolve liability, currency, or investment valuation semantics.

### First-Version Strategy

Candidate first version: **Strategy A, transaction reconstruction**, because it reuses existing data and does not require a schema change.

This is conditional on confirming the `InitialBalance` effective-date rule, historical start date, transaction completeness, and reconciliation with `CurrentBalance`. If these conditions cannot be verified, do not publish reconstructed values as authoritative; defer the trend or decide whether to adopt snapshots.

## 8. Validation Requirement

Future Repository tests must cover at least:

- Multiple transactions in the same month are accumulated into the correct monthly points.
- A transfer between two included accounts does not increase total assets.
- Expense reduces the correct account balance.
- Income increases the correct account balance.
- Soft-deleted transactions are excluded.
- Reconstructed current balances reconcile with `Account.CurrentBalance` under the approved cutoff and scope.
