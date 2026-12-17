# Asset Trend Application Service Design

Status: Proposed design only. No Service class, DTO, endpoint, or implementation is created by this document.

## 1. Purpose

The Application Service coordinates the Asset Trend Read Model data and prepares the result required by Dashboard V4 Reports.

The current target is **Total Assets Trend**.

It is **not Net Worth Trend** and must not imply that liabilities have been subtracted.

## 2. Current Architecture Fit

The existing read flow follows:

```text
Controller
    ↓
Application Service
    ↓
Repository
```

Asset Trend should follow the same layering:

- The Controller obtains request parameters and the authenticated user identity.
- The Application Service validates and coordinates the request.
- The Repository queries Account and Transaction data and returns prepared monthly points.
- The Application Service maps those points into the API response contract.

The Repository interface and `AssetTrendPoint` shape are design candidates only; they have not been implemented.

## 3. Service Responsibility

### Service responsibilities

- Accept the requested period range and user scope.
- Validate the period range before querying.
- Call the Asset Trend Repository with normalized range boundaries and cancellation.
- Coordinate the repository result and map it to the response shape once the DTO contract is approved.
- Preserve explicit distinctions between empty data and unavailable/incomplete history.

### Not Service responsibilities

- Calculate UI chart widths, labels, or other chart presentation.
- Apply privacy masking.
- Format currency for display.
- Decide the product meaning of assets, liabilities, or account eligibility.

The Service may enforce approved calculation policies, but it does not define an unapproved asset-versus-liability model.

## 4. API Ownership Reference

Endpoint ownership alternatives and their impacts are maintained only in `AssetTrendApiContractDecision.md`. No endpoint is selected. This service design does not recommend an option.

## 5. Mapping Boundary

The Repository should return an Application-level read model, not an API DTO. The candidate point and response shapes are maintained in `AssetTrendReadContract.md`.

Keeping this boundary avoids coupling the Repository or Infrastructure layer to an API contract. It also lets API response metadata evolve without changing the repository projection. A separate Application Read Model is warranted only when it represents data or status the Repository result does not already express; do not duplicate identical shapes without a need.

The DTO must use `TotalAssets` semantics and raw numeric values. It must not introduce a property named `NetWorth`.

## 6. Error Handling

### Invalid date range

Reject invalid or reversed ranges explicitly before querying. Do not silently swap dates, default the range, or return an empty success-shaped response. The eventual API layer must map the validation failure to the agreed client error.

### No data

No transactions in a month does not necessarily mean zero assets; known balances may carry forward. The Service should preserve the repository's defined empty result and map it according to the approved empty-data contract. The choice between an empty `points` array and `null` remains open.

### Insufficient initial balance or incomplete history

Do not treat an unknown baseline as zero and do not return a partial total as complete. The current candidate repository interface returns a list and does not distinguish an ordinary empty result from an incomplete historical calculation. Before implementation, the Repository result contract must either:

- Signal an explicit unavailable/incomplete-history outcome; or
- Define a reliable rule for suppressing incomplete periods without representing them as valid zero values.

The Service should propagate or map that outcome explicitly, rather than silently presenting partial data.

Cancellation should be propagated through the Repository call.

## 7. Open Questions

- API ownership and endpoint selection, as recorded in `AssetTrendApiContractDecision.md`.
- Maximum and earliest supported historical period.
- The effective-date rule for `InitialBalance`.
- Whether months without transactions carry balances forward, return zero, or have no point.
- How the Service and API represent incomplete history distinctly from ordinary empty data.
- The monthly point definition and requested range boundaries, as recorded in `AssetTrendReadContract.md`.
