# Asset Trend API Contract Decision

Status: **Pending Product Decision**. This document compares API options; it does not select or implement an endpoint.

## 1. Context

Dashboard V4 Reports needs to present **Total Assets Trend**. The trend is not Net Worth and must not imply that liabilities have been subtracted.

The Monthly Report API already exists at `GET /api/reports/monthly`. Asset Trend does not yet have an API endpoint. Its response shape and period behavior remain proposed; in particular, month-start/month-end/monthly-average semantics and the requested range rules are not finalized.

## 2. Option A

Extend:

```text
GET /api/reports/monthly
```

Add an `assetTrend` field to the existing response.

### Advantages

- The frontend can obtain monthly report and trend data in one request.
- Reports page integration can use a combined response.

### Disadvantages

- Adds trend responsibility and a larger response to the Monthly Report contract.
- The existing endpoint represents a selected month, while Asset Trend represents multiple months; the query period would need a defined contract.
- May constrain future range requests or require additional parameters and response semantics.
- Annual or custom-period trend requests may not fit naturally into the single-month endpoint.

## 3. Option B

Add:

```text
GET /api/reports/asset-trend
```

### Advantages

- Gives the Asset Trend Read Model a clear API responsibility.
- Supports period ranges independently of the selected monthly report.
- Provides a focused V4 Vertical Slice that can evolve without expanding the Monthly Report response.

### Disadvantages

- Adds an endpoint.
- The frontend needs an additional query and corresponding loading/error handling.
- Separate requests may observe different data states unless consistency requirements are defined.

## 4. Comparison

| 項目 | Option A: extend monthly report | Option B: separate asset-trend endpoint |
|---|---|---|
| Responsibility separation | Couples monthly summary and multi-month trend data. | Keeps the trend read responsibility separate. |
| Extensibility | Range, annual, or custom-period needs may expand the Monthly Report contract. | Period range can evolve independently, subject to a defined range contract. |
| Reports V4 fit | Simple for one combined Reports response, but alters the existing Monthly Report contract. | Fits a dedicated trend read slice; adds a separate frontend query. |
| API complexity | One endpoint, but more combined parameters and response semantics. | More endpoints, with a focused request and response contract. |

Neither option guarantees a consistent database snapshot merely by returning one response or using one endpoint. If cross-section consistency is required, it must be designed explicitly.

## 5. Decision

**Pending Product Decision.** Neither Option A nor Option B is selected by this document.

The available data and proposed contracts are not yet sufficient to freeze the API choice. Before deciding, clarify:

- The meaning of each monthly point: month-start, month-end, or monthly average.
- The requested period and range boundaries.
- How incomplete history is distinguished from ordinary empty data.
- Whether Asset Trend should be independently loaded and cached from the Monthly Report.
- The historical source and reliability limits documented in the Asset Trend data-source decision.

Do not treat the candidate route or `assetTrend` field above as an approved contract.

## 6. Future Consideration

The supported period choices affect endpoint parameters, range validation, response size, and point granularity:

- **Months:** Define `YYYY-MM` range boundaries and whether `from` and `to` are inclusive. Decide whether months with no transactions carry forward known balances or are omitted.
- **Half-year:** Clarify whether this means a rolling six-month range or a calendar half-year. Decide whether points remain monthly or become half-year aggregates.
- **Year:** Decide whether an annual request returns twelve monthly points or one annual point. An annual total-assets point needs its own period calculation rule.
- **Custom range:** Define date/month granularity, inclusive or exclusive boundaries, maximum range, and behavior for partial first or last months.

The selected endpoint must support the approved period model without changing the meaning of `TotalAssets`. Any response remains **Total Assets Trend**, not Net Worth.
