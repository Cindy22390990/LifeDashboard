# Asset Trend Decision Impact Map

## Status

- Current Status: **Draft**
- Decision State: **Pending**

This map describes the possible impact of each option. It does not choose or approve a product or architecture decision.

The candidate decision record is `ADR-AssetTrendDecisionDraft.md`; live status and contract-update progress are in `AssetTrendDecisionFreezeTracking.md`. This map owns option-to-layer/code-area impacts only.

## Decision Area Impact Matrix

| Decision | Option | Impacted Layer | Documents | Code Area | Risk |
|---|---|---|---|---|---|
| Feature Naming | Net Worth Trend | Product/UI, Domain/read-model naming, DTO, API | `DashboardV4FeatureIntent.md`; `ADR-ReportsNetWorthTrendDataSourceDecision.md`; `AssetTrendReadContract.md`; `AssetTrendApiContractDecision.md` | UI labels; future read-model/type names; DTO fields; route or response naming | Claims a calculation unsupported by current data if the result does not subtract liabilities. |
| Feature Naming | Total Assets Trend | Product/UI, Domain/read-model naming, DTO, API | `AssetTrendReadContract.md`; `AssetTrendApiContractDecision.md`; `AssetTrendDecisionFreezeChecklist.md` | UI labels; future read-model/type names; `totalAssets` response field; route naming | Requires updating or reconciling the current wireframe wording; otherwise users may see inconsistent terminology. |
| Account Scope | Current V4 Assets eligibility | Infrastructure query, Repository tests | `AssetTrendRepositoryDesign.md`; `AssetTrendRepositoryPrototypePlan.md` | Repository filters for user ownership, `IsDeleted`, and `IsSystemAccount`; transaction movements and eligibility tests | Current deletion state may be applied to past periods despite no account eligibility history; one-sided eligible transfers change the aggregate. |
| Account Scope | New Asset Scope definition | Product/domain rules, Infrastructure query, tests | `ReportsAssetTrendDecisionChecklist.md`; `AssetTrendReadContract.md`; `AssetTrendRepositoryDesign.md`; `AssetTrendDecisionFreezeChecklist.md` | Repository account filters; account-type and balance inclusion rules; transfer handling; test fixtures | Can diverge from the existing current-assets total and requires explicit decisions for account types, negative balances, and historical eligibility. |
| Historical Reconstruction | Transaction reconstruction | Infrastructure Repository, query algorithm, tests, performance | `AssetTrendRepositoryDesign.md`; `AssetTrendRepositoryPrototypePlan.md` | Read-only account/transaction query; balance accumulator; date grouping; Repository tests | Depends on a valid `InitialBalance` baseline and complete history; transaction deletion/correction or backdating can change reconstructed history. |
| Historical Reconstruction | Snapshot-based history | Database/persistence, Repository, write process, operations, tests | `ADR-ReportsNetWorthTrendDataSourceDecision.md`; `AssetTrendReadContract.md`; `AssetTrendRepositoryDesign.md`; `AssetTrendImplementationPlan.md` | New snapshot schema and migration; snapshot writer/job; snapshot query; backfill and gap handling | Adds schema and operational cost; does not backfill earlier history automatically or resolve account scope and period semantics. |
| Monthly Point Definition | Month Start | Repository algorithm, data contract, frontend chart | `AssetTrendReadContract.md`; `AssetTrendRepositoryDesign.md`; `AssetTrendRepositoryPrototypePlan.md` | Monthly cutoff calculation; point value documentation; chart labels/axis | Requires a precise rule for transactions at the boundary and a known balance immediately before the month begins. |
| Monthly Point Definition | Month End | Repository algorithm, data contract, frontend chart | `AssetTrendReadContract.md`; `AssetTrendRepositoryDesign.md`; `AssetTrendRepositoryPrototypePlan.md` | Accumulation through the month-end cutoff; DTO meaning; chart axis | Partial current months and inclusive/exclusive boundaries can produce misleading comparisons if treated as complete month-end values. |
| Monthly Point Definition | Period Closing Balance | Repository algorithm, API semantics, frontend chart | `AssetTrendReadContract.md`; `AssetTrendRepositoryPrototypePlan.md` | Period cutoff and transaction inclusion; response documentation; chart point labels | “Closing” is ambiguous until its exact cutoff is defined and must not be assumed equivalent to month end. |
| API Boundary | Extend Monthly Report | API/controller, Application Service, DTO, existing frontend query | `AssetTrendApplicationServiceDesign.md`; `AssetTrendApiContractDecision.md`; `AssetTrendReadContract.md`; `AssetTrendImplementationPlan.md` | Monthly Reports controller/service/response DTO; existing monthly-report frontend DTO and query consumer | Couples a multi-month trend to a selected-month response and changes the existing Monthly Report contract and its consumers. |
| API Boundary | New Asset Trend Endpoint | API/controller, Application Service, DTO, frontend query | `AssetTrendApplicationServiceDesign.md`; `AssetTrendApiContractDecision.md`; `AssetTrendReadContract.md`; `AssetTrendImplementationPlan.md` | New controller action/route; trend response DTO; frontend query hook and loading/error lifecycle | Adds a request and independent failure/loading behavior; data consistency with the monthly report must be considered. |
| Validation Strategy | Reconcile with `CurrentBalance` | Repository prototype, validation records, automated tests | `AssetTrendRepositoryPrototypePlan.md`; `AssetTrendDecisionFreezeChecklist.md` | Per-account and aggregate comparisons; prototype acceptance criteria; Repository tests | Valid only at a matching as-of point and scope; an unresolved baseline or tolerance can make results inconclusive. |
| Validation Strategy | Compare with Snapshots | Persistence, Repository tests, validation process | `ADR-ReportsNetWorthTrendDataSourceDecision.md`; `AssetTrendRepositoryDesign.md`; `AssetTrendRepositoryPrototypePlan.md` | Snapshot read/write path; comparison tests; schema and migration if snapshots are introduced | No snapshot source currently exists; adding one changes the prototype boundary and requires snapshot timing, coverage, and gap rules. |

## Decision Area Notes

### 1. Feature Naming

The Reports wireframe currently says「淨資產趨勢」, while current data can support at most a candidate Total Assets Trend. Naming affects the UI label, domain/read-model naming, DTO naming, and API naming. The selected technical and display names must describe the same data meaning.

### 2. Account Scope

The existing V4 assets eligibility is a candidate filter: matching user, excluding deleted accounts, and excluding system accounts, without an AccountType filter. A separate Asset Scope would require new inclusion rules. Either choice affects Repository filters, transfer effects, and test expectations.

### 3. Historical Reconstruction

Transaction reconstruction reuses existing data and avoids a migration but relies on the starting balance and transaction history. Snapshot history would affect persistence, migrations, write processes, and query performance. Neither option is approved by this map.

### 4. Monthly Point Definition

The point definition changes the cutoff used by the algorithm and therefore the meaning of the monthly `TotalAssets` value. The candidate response shape and period alternatives are consolidated in `AssetTrendReadContract.md`.

### 5. API Boundary

Extending Monthly Report impacts its existing response contract and consumers. A new endpoint impacts controller/API surface, DTO ownership, and a separate frontend query hook. The current API decision remains pending.

### 6. Validation Strategy

`CurrentBalance` comparison can validate reconstruction only when the comparison date and eligible-account scope match. Snapshot comparison would require an actual snapshot source and thus expands persistence and testing scope.

## Dependency Order

```text
Decision
    ↓
Contract Update
    ↓
Prototype
    ↓
Validation
    ↓
API
    ↓
Frontend
```

This is a dependency map, not an approval to begin a stage. The decision-freeze documents require the relevant decisions and contracts to be resolved before coding.

## Non Impact Area

Within the currently described read-only Repository Prototype boundary, the following are not changed:

- Existing transaction creation flow.
- Existing account CRUD.
- Current Assets read contract.
- Existing Reports Monthly Report implementation and contract.

These are scope statements for the prototype, not universal guarantees for every future option. In particular, **extending Monthly Report would impact the existing Reports monthly contract and its consumers**. A snapshot strategy may also require a new persistence/write process; the impacts are listed in the matrix.
