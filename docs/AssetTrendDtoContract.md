---
Status: Archived
Replaced By: AssetTrendReadContract.md
Reason: Documentation Cleanup
---

# Asset Trend DTO Contract

Status: Proposed. This document describes a DTO contract only; it does not define or implement an API endpoint.

## 1. Purpose

This DTO is intended for Dashboard V4 Reports to present **Total Assets Trend**.

It is not Net Worth and must not imply that liabilities have been subtracted.

## 2. Response Shape

Candidate response:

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

| Field | Purpose |
|---|---|
| `from` | First requested month, using the proposed `YYYY-MM` representation. |
| `to` | Last requested month, using the proposed `YYYY-MM` representation. |
| `points` | Ordered monthly Total Assets Trend points returned for the requested range. |
| `points[].period` | The month represented by the point, using `YYYY-MM`. |
| `points[].totalAssets` | Raw numeric total for the approved asset scope and period rule. It is not net worth. |

Whether `from` and `to` are inclusive, and whether the response must contain every month in that range, remain open contract decisions.

## 3. Point Model

The proposed point model is `AssetTrendPoint`, containing:

- `Period`
- `TotalAssets`

`Period` identifies the month of the point. Monthly aggregation is the proposed first-version cadence in the Read Contract; a month-level period also avoids presenting the candidate calculation as a daily balance history.

The response represents one period's value. Whether that value is a month-start balance, month-end balance, or monthly average is not yet decided.

## 4. Naming Decision

Use **`TotalAssets`**, not **`NetWorth`**.

The current system has no:

- Liability model.
- Debt calculation.
- Currency conversion contract.
- Complete net-worth contract.

Calling the field `NetWorth` would imply an assets-minus-liabilities value that the current data cannot provide.

## 5. Empty Data Behavior

Two candidate behaviors:

### Option A: `points = []`

**Advantages**

- Uses a non-null collection and is straightforward for API consumers.
- Clearly indicates that no points were returned.

**Disadvantages**

- Does not distinguish no eligible accounts, no reliable historical baseline, or missing/incomplete source data.
- May be mistaken for an ordinary empty period unless the surrounding API defines the reason.

### Option B: `points = null`

**Advantages**

- Could be used to mean that the series is unavailable, if that meaning is explicitly defined.

**Disadvantages**

- Requires null handling by every consumer.
- Is ambiguous unless the API separately defines how null differs from an empty series.

**Decision:** Not made. Product/API owners must decide the behavior and define what it means. A period with no transactions must not automatically be treated as zero assets; known balances may carry forward.

## 6. Privacy Consideration

The DTO contains raw numeric amounts so the frontend can calculate and display the trend. It should not contain pre-masked display strings.

The frontend is responsible for applying `privacyDisplayStore` and masking displayed amounts. The DTO is not responsible for:

- Privacy formatting.
- Currency display or conversion.
- Chart formatting or scaling.

## 7. Future Extension

Potential future fields or related models may include:

- Liabilities.
- A net-worth value.
- Currency breakdown.
- Asset categories.

These are not included in this proposed first-version contract.

## 8. Open Questions

- Month definition: month-start, month-end, or monthly average.
- The first reliable historical point.
- The effective date used for `InitialBalance`.
- Whether months without transactions receive carried-forward values, zero values, or no point.
- Whether multiple currencies are supported and how they are handled.
- Whether `from` and `to` are inclusive and whether all requested months must be returned.
- Whether empty data is represented by `points = []` or `points = null`, and what each state means.
