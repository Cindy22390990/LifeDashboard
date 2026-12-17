# Asset Trend Implementation Plan

Status: **Draft**

The decision-freeze sequence is maintained in `AssetTrendDecisionFreezeExecutionPlan.md`. Phase-specific Repository Prototype tasks are maintained in `AssetTrendRepositoryPrototypeCodingTaskBreakdown.md`.

The phases below are high-level delivery stages. The Coding Task Breakdown splits the Repository Prototype stage into finer-grained phases; the two documents' phase numbers are not interchangeable.

## 1. Implementation Goal

Define an implementation sequence for the first Reports V4 Asset Trend Vertical Slice without creating code ahead of the required product and data decisions.

The first version is **Asset Trend / Total Assets Trend**, not Net Worth. It represents the total for the approved asset-account scope and does not subtract liabilities. It does not define or perform currency conversion while currency semantics remain undecided.

The Reports wireframe currently labels the chart「淨資產趨勢」. That product-facing naming must not be used to claim a Net Worth calculation. The UI/API terminology must be resolved before release and must accurately describe the supported Total Assets data.

## 2. Implementation Boundary

### Included

- Repository read query using the approved data source and calculation rules.
- Application Service coordination and mapping.
- Approved DTO response contract.
- Approved API endpoint and response contract.
- Frontend chart integration using the existing privacy behavior.

### Excluded

- Liability model or liability calculations.
- Balance snapshot model, table, or write process.
- Investment valuation beyond balances represented by existing account and transaction data.
- Multi-currency conversion.
- Any claim that the result is Net Worth.

The included implementation is conditional on resolving the open decisions listed in this plan and the related decision documents. The inclusion list does not itself approve an API shape, route, account scope, or calculation rule.

## 3. Development Order

Resolve the product and data decisions that affect calculation semantics before implementing a query. Keep each phase within the approved contract; a later phase must not silently decide an earlier phase's open questions.

### Phase 1: Repository Query

After the historical and account-scope rules are approved, implement the read query using Account and Transaction data, subject to confirming that transaction reconstruction can produce reliable results.

The query design must define:

- **Query range:** approved granularity, period boundaries, requested range, and range limits.
- **Transaction reconstruction:** how `InitialBalance` and dated balance movements produce each approved point.
- **Account eligibility:** user scope, included account types, deleted/system accounts, negative balances, and historical eligibility limitations.
- **Transfer handling:** debit the source and credit the destination; transfers between two included accounts must not inflate total assets.
- **Soft delete handling:** exclude soft-deleted transactions and account for how this may change reconstructed history.
- **History and reconciliation:** establish supported historical coverage and the required comparison with `CurrentBalance`.

Do not return partial or unknown history as a complete total, and do not substitute `CurrentBalance` for historical values.

### Phase 2: Application Service

After the repository result contract is established:

- Map repository points to the approved application/API response shape.
- Preserve the approved period and `TotalAssets` semantics.
- Define how an empty result differs from unavailable or incomplete history.
- Map empty and incomplete outcomes explicitly; do not silently turn unknown history into zero or a success-shaped empty result.

### Phase 3: API

Proceed only after the endpoint and response decisions are approved:

- Select either the existing Monthly Report contract extension or a separate Asset Trend endpoint; neither is selected by the current API decision document.
- Freeze request range parameters, response fields, boundary rules, and empty/incomplete-history behavior.
- Keep field and route naming explicit about Total Assets and avoid `NetWorth` naming.

### Phase 4: Frontend

Integrate only against the approved API contract:

- Render the approved trend points and labels.
- Apply the existing privacy display behavior to monetary values.
- Provide loading, error, and empty/unavailable states consistent with the distinction in the API contract.
- Use wording that does not imply liabilities are included.

## 4. Testing Strategy

Add focused tests alongside each implementation phase after its semantics are approved.

### Repository Tests

- Income increases the relevant account balance.
- Expense decreases the relevant account balance.
- Transfer Out and Transfer In are applied to the correct accounts and do not inflate totals when both accounts are included.
- Soft-deleted transactions are excluded.
- Month boundary and range handling follow the approved period convention.
- `InitialBalance` is applied according to the approved effective-date rule.
- Reconstructed balances reconcile with `CurrentBalance` under the approved scope and cutoff.
- Unknown baselines or incomplete history are not presented as complete totals.

### Application Tests

- Repository points map to the approved response fields and period representation.
- Empty data follows the approved behavior.
- Incomplete or unavailable history remains distinguishable from ordinary empty data.

### API Tests

- Endpoint request and response conform to the approved API contract.
- Range validation and boundary behavior match the approved rules.
- Empty and incomplete-history outcomes are represented as specified.

### Frontend Tests

- Loading state is handled.
- Empty and unavailable states follow the approved contract.
- Privacy mode masks monetary values while preserving the approved trend presentation.
- Rendered labels and terminology do not claim Net Worth.

## 5. Remaining Decisions Before Coding

The following items are not frozen by this plan:

- **Net Worth naming:** the wireframe says「淨資產趨勢」, while current data supports at most Total Assets Trend. Approve accurate product-facing wording before release.
- **Asset Trend endpoint:** decide whether to extend `GET /api/reports/monthly` or add a separate endpoint.
- **`InitialBalance` effective date:** decide when the opening balance applies and whether `CreatedAtUtc` is a valid boundary or fallback.
- **Historical start date:** define the earliest period for which complete, reliable points may be returned and how transaction completeness is established.
- **Account eligibility:** approve included account types and the treatment of negative balances, deleted/system accounts, and historical eligibility.
- **Month point semantics and range:** decide monthly versus daily granularity, month-start/month-end/monthly-average meaning, range presets/boundaries, and how the wireframe's「本週」selection relates to monthly points.
- **Missing months:** decide whether to omit, return zero, or carry forward a known value. Unknown baselines must not be represented as zero.
- **Reconciliation and incomplete history:** define the required comparison with `CurrentBalance` and how discrepancies or unavailable history are exposed.
- **Currency:** decide whether the first version assumes one currency or discloses another limitation; currency conversion remains excluded.
- **Empty response contract:** decide how an ordinary empty result is represented and distinguished from incomplete history.

Do not begin implementation until the decisions required by the selected phase are resolved. In particular, repository calculations must not embed assumptions for the unresolved account scope, period convention, or historical baseline.

## 6. First Coding Task Proposal

**Proposed first task: implement only the Repository Query** after the query's required product and data rules have been approved.

Scope:

- Implement the approved read query and its focused Repository tests.
- Use the approved account scope, period boundaries, reconstruction rules, and explicit handling for incomplete history.

Out of scope for this first task:

- Do not create an API endpoint.
- Do not modify the Frontend.
- Do not add a Migration or snapshot storage.
- Do not decide or introduce DTO/API contract behavior.

This is a sequencing proposal only; it does not authorize implementation before the relevant decisions are frozen.
