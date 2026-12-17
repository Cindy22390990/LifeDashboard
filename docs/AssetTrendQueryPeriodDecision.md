---
Status: Archived
Replaced By: AssetTrendReadContract.md
Reason: Documentation Cleanup
---

# Asset Trend Query Period Decision

Status: **Pending Product Decision**. This document compares period options; it does not freeze query behavior or an API contract.

## 1. Context

The Dashboard V4 Reports wireframe includes a「淨資產趨勢」chart. The chart labels show months (August through November), and the Reports controls show「本週」、「本月」、「近半年」and「本年」as selectable time ranges.

The current data design can at most support a proposed **Total Assets Trend**. It cannot provide Net Worth because liabilities and the other required Net Worth semantics are not defined. The wireframe establishes a month-labeled trend presentation, but does not specify the exact period boundaries, point calculation convention, or how the selected time range maps to trend points.

## 2. Period Granularity

### Option A: Monthly Point

Example periods:

```text
2026-01
2026-02
```

**Advantages**

- Matches the month labels shown in the Reports trend wireframe.
- Produces fewer points and a smaller response for multi-month ranges.
- Aligns with the proposed monthly aggregation in the Asset Trend read contract.

**Disadvantages**

- Does not show day-to-day changes.
- Still requires a decision about whether each point represents a month-start balance, month-end balance, or monthly average.

### Option B: Daily Point

Example period:

```text
2026-01-01
```

**Advantages**

- Provides finer-grained trend detail.

**Disadvantages**

- Increases the number of points and trend response data.
- Does not match the month-labeled trend axis shown in the current wireframe.
- Would require reliable daily historical values and clearly defined daily cutoffs.

The current design favors evaluating monthly points against the wireframe, but the granularity is not approved by this document.

## 3. Query Range

The wireframe presents selectable presets:「本週」、「本月」、「近半年」and「本年」. It does not define the exact date boundaries for those presets or whether each preset changes the trend's point granularity.

### Option A: Fixed Recent 12 Months

The query always returns the latest 12 monthly points.

**Impact**

- Provides a consistent chart width and predictable response size.
- Does not directly follow the wireframe's selected「本週」、「本月」or「本年」range.
- Requires a rule for whether the current, incomplete month is included.

### Option B: Frontend-Specified `from` / `to`

The client sends the requested start and end periods.

**Impact**

- Allows the frontend to map selected range controls to explicit periods.
- Requires a contract for inclusive/exclusive boundaries, validation, maximum range, and partial months.
- Makes the frontend responsible for choosing the range unless presets are separately defined by the API.

### Option C: Preset Month Intervals

The request selects a supported preset, such as a month interval corresponding to「近半年」or「本年」.

**Impact**

- Maps naturally to the wireframe's preset controls while keeping period selection explicit.
- Requires product definitions for each preset's exact start and end months, including the current partial month.
- May need extension if custom ranges are later required.

The wireframe's labels do not establish which query-range option to use. Preset semantics and the relationship between「本週」and monthly trend points require a product decision.

## 4. Empty Month Handling

A month without transactions is not necessarily a month with zero assets. The behavior also depends on whether a trustworthy opening balance is known.

### Option A: Omit Months Without Data

Return no point for a month with no qualifying data.

**Impact**

- Avoids inventing a value for a month without a reliable balance.
- Can produce gaps or irregular spacing in a chart.
- Needs a distinction between a month with no transactions but a known carried balance and a month whose balance is unknown.

### Option B: Return Zero

Return a point such as:

```json
{
  "period": "2026-01",
  "totalAssets": 0
}
```

**Impact**

- Produces a complete, regular series.
- A zero can falsely imply that the user's assets were known to be zero, rather than that data was unavailable.
- Must not be used as a fallback for an unknown baseline.

### Option C: Carry Forward the Previous Month's Value

Return the preceding known balance for a month with no transactions.

**Impact**

- Represents an unchanged balance when the prior balance is known and the data is complete.
- Requires a known starting value and a rule for account additions, deletions, and eligibility changes.
- Cannot resolve an unknown or incomplete historical baseline.

The treatment of empty months requires a product/API decision. A month without transactions must not automatically be interpreted as zero.

## 5. InitialBalance Boundary

`Account.InitialBalance` has no defined effective date. Transaction reconstruction therefore cannot establish a reliable historical starting point from the current data alone.

Before selecting a query range, decide:

- The earliest date or month for which a complete Total Assets point may be returned.
- Whether `Account.CreatedAtUtc` is an acceptable boundary or fallback for `InitialBalance`.
- How a UTC account-creation timestamp aligns with date-only transaction dates.
- How to treat transactions dated before account creation.
- Whether every included account must have a known baseline before a period is considered complete.

Until these rules and transaction-history completeness are established, do not treat an unproven historical period as a complete trend or substitute `CurrentBalance` for a historical value.

## 6. Decision Status

**Pending Product Decision.** This document does not select a point granularity, query-range strategy, empty-month behavior, or historical boundary.

Decisions required before implementation:

- Monthly or daily trend points.
- Exact meaning of a monthly point: month-start, month-end, or monthly average.
- Query-range strategy and the exact definitions of the wireframe presets.
- Whether「本週」has a meaningful mapping to a month-granularity trend.
- Empty-month behavior: omit, return zero, or carry forward a known value.
- Earliest reliable historical period and whether `CreatedAtUtc` limits the use of `InitialBalance`.
