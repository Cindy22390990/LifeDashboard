---
Status: Archived
Replaced By: ADR-AssetTrendDecisionDraft.md
Reason: Documentation Cleanup
---

# Asset Trend Decision Review Summary

## Status

- Current status: **Draft / Pending Decision**
- Implementation status: **Blocked until decisions freeze**

This summary consolidates the unresolved product and architecture decisions before coding. It does not approve any of the listed options.

## Confirmed Decisions

- Do not create a `NetWorthReadModel` at this time. The existing data does not support a reliable assets-minus-liabilities trend.
- If a first version is pursued with current data, its data meaning is **Total Assets Trend**, not an assets-minus-liabilities result. The final product-facing name still requires approval.
- The Repository Prototype is a feasibility exercise, separate from a formal production Read Model and API contract.
- Prototype design documents do not authorize an API, DTO, database migration, snapshot, or frontend implementation.
- The current Accounts read scope is the reference candidate: user-owned, non-deleted, non-system accounts. Prototype documents do not add an `AccountType` filter; product approval of the account scope is still pending.
- `CurrentBalance` is current-state data, not a historical balance source. Reconstructed historical results must not be presented as complete without a validated baseline and sufficient transaction history.
- No reviewed Asset Trend document proposes changing the existing `AccountsReadContract`; it remains the baseline reference for this review.

## Pending Decisions

### 1. Feature Naming

#### Decision Item

Approve the product and technical names for the first version, reconciling the Reports wireframe label「淨資產趨勢」with the supported data meaning.

#### Current Options

- Retain “Net Worth Trend” /「淨資產趨勢」.
- Use “Asset Trend” or “Total Assets Trend” in the UI and technical contracts.

#### Impact if Selected

- Retaining “Net Worth Trend” would imply a calculation the current data cannot provide.
- “Total Assets Trend” accurately limits the claim to the approved account balance scope, but requires resolving the wireframe's display terminology.
- Naming affects repository/read-model naming, DTO properties, API naming, UI labels, and user expectations.

#### Affected Documents

- `DashboardV4FeatureIntent.md`
- `ADR-ReportsNetWorthTrendDataSourceDecision.md`
- `AssetTrendReadContract.md`
- `AssetTrendDtoContract.md`
- `AssetTrendApiContractDecision.md`
- `AssetTrendDecisionFreezeChecklist.md`

#### Blocking Level

**Blocks coding and release naming.** Prototype type and method names must not make a claim that differs from the eventual approved meaning.

### 2. Account Eligibility

#### Decision Item

Approve which accounts contribute to each Total Assets point, including whether current eligibility can be applied to historical periods.

#### Current Options

- Reuse the current `V4MeAssetsReader` scope: matching `UserId`, excluding deleted and system accounts, with no `AccountType` filter.
- Define a separate Asset Scope, including selected `AccountType` values and explicit handling for account state and negative balances.

#### Impact if Selected

- Reusing the current scope aligns the prototype with the existing assets summary, but uses present-day deletion state for historical calculations because account eligibility history is unavailable.
- A new Asset Scope may better fit product semantics but can change totals and transfer treatment.
- Transfers where only one side is eligible affect the aggregate on that side only; this behavior must be explicit.

#### Affected Documents

- `ReportsAssetTrendDecisionChecklist.md`
- `AssetTrendReadContract.md`
- `AssetTrendRepositoryDesign.md`
- `AssetTrendRepositoryPrototypePlan.md`
- `AssetTrendRepositoryPrototypeInterfaceDesign.md`
- `AssetTrendRepositoryPrototypeQueryAlgorithmDesign.md`
- `AssetTrendDecisionFreezeChecklist.md`

#### Blocking Level

**Blocks Repository Query coding.** Eligibility determines account selection, transaction movements, transfer effects, and reconciliation totals.

### 3. Historical Reconstruction Boundary

#### Decision Item

Define the starting point and completeness boundary for reconstructing balances from `InitialBalance` and transactions.

#### Current Options

- Treat `InitialBalance` as effective from an explicitly selected date.
- Use `Account.CreatedAtUtc` as a candidate boundary.
- Use the first available transaction date as a candidate boundary, with an explicit rule for the starting balance.

#### Impact if Selected

- `InitialBalance` has no effective date, so none of these options can be assumed without approval.
- `CreatedAtUtc` is a timestamp while `TransactionDate` is date-only; alignment and transactions dated before account creation need a rule.
- The first available transaction does not by itself establish the opening balance or prove that earlier history is complete.
- An unknown baseline can make every subsequent cumulative point incomplete.

#### Affected Documents

- `ADR-ReportsNetWorthTrendDataSourceDecision.md`
- `AssetTrendReadContract.md`
- `AssetTrendRepositoryDesign.md`
- `AssetTrendRepositoryInterfaceDesign.md`
- `AssetTrendRepositoryPrototypePlan.md`
- `AssetTrendRepositoryPrototypeQueryAlgorithmDesign.md`
- `AssetTrendRepositoryPrototypeTestScenarioDesign.md`

#### Blocking Level

**Critical coding and validation blocker.** Without a baseline and earliest reliable date, a query can produce arithmetic results but cannot establish complete historical values.

### 4. Monthly Point Definition

#### Decision Item

Define which point-in-time balance each monthly Total Assets value represents.

#### Current Options

- Month Start.
- Month End.
- Period Closing Balance, using a defined cutoff within the selected period.

#### Impact if Selected

- The selected rule determines which transactions are applied to each point and how adjacent periods are interpreted.
- Range boundaries must align with the point convention to avoid gaps or double counting.
- “Period Closing Balance” needs a precise definition; it must not be treated as synonymous with month end until confirmed.

#### Affected Documents

- `AssetTrendReadContract.md`
- `AssetTrendRepositoryDesign.md`
- `AssetTrendRepositoryInterfaceDesign.md`
- `AssetTrendDtoContract.md`
- `AssetTrendQueryPeriodDecision.md`
- `AssetTrendRepositoryPrototypePlan.md`
- `AssetTrendRepositoryPrototypeQueryAlgorithmDesign.md`
- `AssetTrendRepositoryPrototypeTestScenarioDesign.md`

#### Blocking Level

**Blocks monthly aggregation and expected-value tests.** A month label without a cutoff rule is not a fully defined balance point.

### 5. Empty Month Handling

#### Decision Item

Define the output for months without transactions and distinguish them from months with unknown or incomplete history.

#### Current Options

- Fill the month with zero.
- Carry forward a previous known balance.
- Return only existing points for months meeting the approved data rule.

#### Impact if Selected

- Filling with zero can falsely imply that assets are known to be zero.
- Carry-forward is valid only when the prior balance and account history are known and eligibility changes are handled.
- Returning existing points only can create chart gaps and still needs rules for months with no transactions but known balances.
- Empty results must not conceal unavailable or incomplete history.

#### Affected Documents

- `AssetTrendReadContract.md`
- `AssetTrendRepositoryDesign.md`
- `AssetTrendRepositoryInterfaceDesign.md`
- `AssetTrendDtoContract.md`
- `AssetTrendApplicationServiceDesign.md`
- `AssetTrendQueryPeriodDecision.md`
- `AssetTrendRepositoryPrototypeQueryAlgorithmDesign.md`
- `AssetTrendRepositoryPrototypeTestScenarioDesign.md`

#### Blocking Level

**Blocks final series semantics and API/UI empty-state behavior.** It may be possible to inspect raw prototype calculations, but no complete monthly series behavior is approved.

### 6. Reconciliation Rule

#### Decision Item

Define how reconstructed balances are compared with `CurrentBalance`, how discrepancies are investigated, and what difference is acceptable.

#### Current Options

- Compare reconstructed balances against `CurrentBalance` at a matching as-of point.
- Define an approved discrepancy policy, such as report for investigation, suppress an affected result, or another explicit handling.
- Set an allowed tolerance, including whether it is exact equality or a non-zero threshold.

#### Impact if Selected

- A like-for-like comparison can validate current reconstruction feasibility but cannot validate arbitrary past dates because no historical balance snapshots exist.
- A tolerance and discrepancy policy determine whether the prototype passes reconciliation.
- Differences may arise from the `InitialBalance` baseline, missing history, soft deletion and its balance reversal, backdated transactions, or manual balance adjustments not recorded as transactions.
- Values must not be silently adjusted to force a match.

#### Affected Documents

- `ReportsAssetTrendDecisionChecklist.md`
- `AssetTrendReadContract.md`
- `AssetTrendRepositoryDesign.md`
- `AssetTrendRepositoryInterfaceDesign.md`
- `AssetTrendImplementationPlan.md`
- `AssetTrendDecisionFreezeChecklist.md`
- `AssetTrendRepositoryPrototypePlan.md`
- `AssetTrendRepositoryPrototypeQueryAlgorithmDesign.md`
- `AssetTrendRepositoryPrototypeTestScenarioDesign.md`

#### Blocking Level

**Blocks declaring reconstruction validated.** The prototype can collect differences, but cannot pass or fail reconciliation meaningfully until comparison cutoff, scope, tolerance, and handling are approved.

### 7. API Boundary

#### Decision Item

Choose the owner and eventual contract for serving Asset Trend data.

#### Current Options

- Extend the Monthly Report API.
- Add a separate Asset Trend endpoint.

#### Impact if Selected

- Extending Monthly Report combines a selected-month report with a multi-month trend and requires new range semantics.
- A separate endpoint isolates the trend contract and query lifecycle but requires another request and independent frontend loading/error handling.
- Endpoint choice affects DTO mapping, caching, response metadata, and the Vertical Slice boundary.

#### Affected Documents

- `AssetTrendApplicationServiceDesign.md`
- `AssetTrendApiContractDecision.md`
- `AssetTrendDtoContract.md`
- `AssetTrendImplementationPlan.md`
- `AssetTrendDecisionFreezeChecklist.md`
- `AssetTrendRepositoryPrototypeInterfaceDesign.md`

#### Blocking Level

**Blocks API and full Vertical Slice implementation.** The freeze checklist also lists API ownership before Phase 1 coding, while the proposed sequence places the full API contract decision after prototype validation. Clarify whether API ownership alone must be chosen before the Repository Prototype, with the full endpoint/response contract deferred until after validation.

### 8. Snapshot Future Strategy

#### Decision Item

Decide whether transaction reconstruction is the only source strategy for the first version or whether a future balance snapshot strategy should be introduced.

#### Current Options

- Continue with transaction reconstruction and its approved baseline/completeness limits.
- Introduce Account Balance Snapshots for stable historical values going forward.

#### Impact if Selected

- Transaction reconstruction reuses existing data and avoids schema changes, but results may change after transaction deletion/correction and rely on complete history.
- Snapshots can preserve recorded balances from their start date but require schema, write-flow, timing, missing-period, and operational decisions; they do not automatically backfill earlier history.
- Neither strategy defines account scope, currencies, or the meaning of Net Worth.

#### Affected Documents

- `ADR-ReportsNetWorthTrendDataSourceDecision.md`
- `AssetTrendReadContract.md`
- `AssetTrendRepositoryDesign.md`
- `AssetTrendRepositoryPrototypePlan.md`
- `AssetTrendRepositoryPrototypeInterfaceDesign.md`
- `AssetTrendRepositoryPrototypeQueryAlgorithmDesign.md`

#### Blocking Level

**Conditional.** This does not block a transaction-only prototype if that strategy and its limits are approved. It blocks a reliable historical-source decision if reconstruction cannot be validated; snapshots remain outside the current prototype boundary.

## Recommended Next Sequence

1. Freeze product meaning and naming.
2. Freeze data-source and historical reconstruction rules.
3. Implement the Repository Prototype.
4. Validate prototype results against `CurrentBalance` at a matching as-of point.
5. Decide and freeze the API contract.
6. Implement the approved Vertical Slice.

This is a sequence only, not a decision. Before coding, clarify the API ownership dependency noted under **API Boundary** so this sequence remains consistent with the Decision Freeze Checklist.

## Non Goals

The current Asset Trend work does not include:

- Liability model or liability calculations.
- Currency conversion.
- Investment valuation beyond existing account and transaction data.
- Historical correction mechanism or immutable historical snapshots.
