# Asset Trend Read Contract

Status: Proposed. This is the source of truth for candidate data meaning, point semantics, and read shape. The open decisions below must be resolved before implementation.

## 1. Purpose

Provide asset trend data for the Reports trend chart.

The first version is **not Net Worth**. It does not represent assets minus liabilities and does not include:

- Liability
- Debt
- Currency conversion
- Investment valuation changes not represented by existing account and transaction data

This document defines a proposed response shape, not an API route or an implemented DTO.

## 2. Terminology

### Asset Trend

The total amount of in-scope asset accounts calculated for a point in time.

Asset Trend is not Net Worth.

### Net Worth

Net Worth means:

```text
Assets - Liabilities
```

The current system does not support a complete Net Worth calculation.

## 3. Data Contract

Proposed response:

```json
{
  "from": "2026-01",
  "to": "2026-12",
  "points": [
    {
      "period": "2026-01",
      "totalAssets": 120000
    }
  ]
}
```

| Field | Description |
|---|---|
| `from` | First requested month, using the proposed `YYYY-MM` representation. |
| `to` | Last requested month, using the proposed `YYYY-MM` representation. |
| `points` | Ordered monthly Total Assets Trend points returned for the requested range. |
| `points[].period` | The month represented by the trend point, using `YYYY-MM`. |
| `points[].totalAssets` | The asset total for that period under the approved account scope and calculation rule. |

This is a candidate read shape, not an approved DTO or API contract. Whether `from` and `to` are inclusive and whether every month in the range must be returned remain open. The response shape does not establish whether `totalAssets` means a period opening balance, closing balance, or average balance.

## 4. Period Definition

### Granularity

Monthly points are the proposed first version because the Reports wireframe labels its trend by month. Daily points are an alternative that would require reliable daily history and defined daily cutoffs; daily granularity is not approved.

### Point Meaning

The point's calculation remains undecided. Candidate interpretations recorded across the design material are:

- Month-start balance.
- Month-end balance.
- Last transaction day of the month.
- Monthly average.
- Period closing balance with a defined cutoff.

These are alternatives, not selected semantics. The cutoff must define which dated movements contribute to a point.

### Query Range

The wireframe presents「本週」、「本月」、「近半年」and「本年」without exact boundaries or a defined mapping to monthly points. Candidate request strategies are:

- Fixed recent 12 months.
- Client-specified `from` / `to` month range.
- Named preset month intervals.

Preset boundaries, whether the current partial month is included, maximum range, and whether「本週」has meaning for a monthly series remain undecided.

### Empty Months and Empty Series

Candidate handling for a month without transactions:

- Omit the month.
- Return zero.
- Carry forward a previous known balance.

A month without transactions is not necessarily a month with zero assets. Zero must not represent an unknown baseline or incomplete history. Carry-forward requires a known prior balance and complete history.

For an empty series, candidate API representations are `points = []` or `points = null`. Their meanings, including how no eligible accounts differ from unavailable or incomplete history, remain undecided. No empty representation is approved.

## 5. Data Source Candidate

### Transaction Reconstruction

Candidate sources:

- `Account.InitialBalance`
- `Transaction`

**Advantages**

- Does not require a new database table.
- Can potentially derive historical account balances from existing records.

**Limitations**

- The effective date of `InitialBalance` is not defined.
- Results depend on transaction-history completeness.
- Deleting or correcting transactions may change reconstructed history.
- Reconstruction must account for source and destination effects of transfers.
- Results need a reconciliation rule against `Account.CurrentBalance`.

### Balance Snapshot

Candidate source:

- Account Balance Snapshot records.

**Advantages**

- Preserves balances as recorded for each snapshot period.
- Avoids recalculating all past balances from the current transaction set.

**Limitations**

- Requires a new database table.
- Requires a reliable snapshot write process and decisions about timing and missing snapshots.
- Does not automatically provide historical values from before snapshot collection begins.

## 6. Account Scope

Current Account types are:

- `Cashflow`
- `Saving`
- `Investment`

The existing Accounts read contract scopes accounts to the current user, excluding deleted and system accounts. This eligibility scope is the starting candidate for Asset Trend, not a final decision about account types.

The following remains to be decided:

- Which Account types are included as assets.
- Whether `Cashflow` accounts are included.
- Whether `Investment` accounts are included.

## 7. Transfer Rule

A Transfer is movement between accounts.

If both the source and destination accounts are in the approved Asset Scope, the transfer must not increase or decrease total assets.

Behavior when only one side is in scope must be decided along with the Account Scope.

## 8. Privacy

Frontend display must use the existing `privacyDisplayStore` privacy setting.

Amounts must support:

- Normal display.
- Masked display when privacy mode is enabled.

## 9. Open Decisions

- Asset Trend UI and API naming; the Reports wireframe currently says「淨資產趨勢」, while this proposed contract is for asset totals only.
- Point granularity and value semantics, including month-start, month-end, last transaction day, monthly average, or a precisely defined period closing balance.
- Query-range strategy, preset boundaries, partial-month treatment, `from`/`to` inclusivity, and the relationship between「本週」and monthly points.
- Empty-month behavior and whether an empty series uses `points = []` or `points = null`.
- Effective-date rule for `InitialBalance`.
- Account Scope, including included Account types.
- Currency assumptions and whether limitations need to be disclosed.
- Whether Account Balance Snapshots are needed.
- Historical start date, transaction completeness, deletion behavior, and reconciliation policy for reconstructed balances.

`AssetTrendDtoContract.md` and `AssetTrendQueryPeriodDecision.md` are archived source analyses retained for history; this section is the consolidated reference for their candidate read-shape and period alternatives.
