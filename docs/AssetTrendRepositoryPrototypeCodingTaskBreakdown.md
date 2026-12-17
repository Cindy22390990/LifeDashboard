# Asset Trend Repository Prototype Coding Task Breakdown

## Status

Planning document only. No code is created or approved by this breakdown.

The Repository Prototype Coding Gate remains in effect. Work that implements the phases below may start only after the required decisions are approved and the related contracts are updated.

## Phase 1: Repository Interface

### Goal

Define the narrow Repository boundary needed to request monthly Total Assets candidate points for one user and a date range.

### Input

- Approved user scoping and query-range semantics.
- Candidate method and result shape from `AssetTrendRepositoryPrototypePlan.md`.
- The prototype-only boundary from `AssetTrendRepositoryPrototypePlan.md`.

### Output

- A Repository interface contract for the prototype query.
- A repository-level result shape carrying year, month, and total assets, subject to the approved period convention.

### Dependency

- Decision Freeze must approve the data meaning, account scope, historical boundary, monthly point semantics, and required query range.
- The method/result shape must remain distinct from a production API contract or DTO.

### Estimated Risk

**Medium.** The candidate shape is documented, but its period/date representation may not express the final cutoff or incomplete-history behavior unless those are decided first.

### Completion Criteria

- The interface expresses user scope and the approved half-open date range.
- Its result shape represents the approved monthly point meaning.
- It does not expose Account or Transaction entities, add API/DTO responsibilities, or imply Net Worth.

## Phase 2: Repository Query

### Goal

Read eligible accounts and the transaction history required to calculate the requested points, using bounded database queries and narrow projections.

### Input

- Phase 1 Repository contract.
- Approved account eligibility and transfer-scope rules.
- Approved `InitialBalance` effective-date and earliest reliable-history rules.
- Approved query range and completeness expectations.
- Existing Account and Transaction fields and EF Core soft-delete behavior.

### Output

- A batched eligible-account data set with the calculation and, if required, reconciliation fields.
- A batched transaction-movement data set or database-aggregated movements covering the full approved reconstruction history through the requested cutoff.

### Dependency

- Phase 1 completed.
- Account scope and historical baseline approved; `fromInclusive` alone must not be used as the transaction scan start if earlier movements are needed to establish opening balances.

### Estimated Risk

**High.** Incorrect history bounds, transfer endpoint eligibility, or soft-delete handling can silently change every monthly point. Provider translation and query cost for long histories also require verification.

### Completion Criteria

- Account filters match the approved scope and do not add unapproved AccountType rules.
- Transactions are user-scoped, soft-deleted transactions are excluded, and both transfer endpoints are represented where eligible.
- Query history is sufficient for the approved baseline and cutoff.
- Scalar projection is used; no navigation `Include` or per-account query loop is required.
- Query behavior is verified against the configured EF Core database provider.

## Phase 3: Grouping Algorithm

### Goal

Convert transaction movements into an ordered per-account movement series suitable for cumulative reconstruction.

### Input

- Phase 2 transaction movements.
- Eligible account identifiers and their starting values.
- Approved transfer treatment and monthly period/cutoff rules.

### Output

- Ordered movement totals grouped at the finest grain needed by the selected monthly semantics (for example, account/month when monthly closing values are approved).
- Defined handling of source and destination movements for transfers.

### Dependency

- Phase 2 completed.
- Transfer behavior and the required aggregation grain are approved.

### Estimated Risk

**High.** Grouping too coarsely can lose ordering/cutoff information; grouping only by month is not sufficient for rules such as a monthly average or a point tied to a specific transaction day.

### Completion Criteria

- Income, Expense, and Transfer movements have the approved signs and account attribution.
- Transfers between two eligible accounts cancel in the aggregate.
- Movements for ineligible accounts do not affect the result.
- Grouping preserves all information needed by the approved point definition.
- Output is ordered deterministically by account and period/date.

## Phase 4: Monthly Projection

### Goal

Apply the approved starting balances and grouped movements to produce the ordered monthly candidate points.

### Input

- Phase 3 grouped movement series.
- Eligible-account starting balances.
- Approved monthly cutoff and empty-month behavior.
- Requested output range.

### Output

- Ordered monthly projections containing the approved period representation and Total Assets value.
- No partial total presented as complete when the approved completeness rules cannot be met.

### Dependency

- Phases 1–3 completed.
- `InitialBalance` baseline, point cutoff, and empty-month semantics approved.

### Estimated Risk

**High.** Baseline uncertainty or incorrect cutoff/carry-forward semantics can create plausible-looking but invalid totals.

### Completion Criteria

- Each point includes exactly the movements allowed through its approved cutoff.
- Empty periods follow the approved policy and do not turn unknown history into zero.
- Output contains only points allowed by the approved completeness rules.
- Results are deterministic and ordered by period.

## Phase 5: Reconciliation

### Goal

Compare reconstructed balances to current account balances where both values represent the same as-of point and account scope, and record differences without silently correcting results.

### Input

- Phase 4 reconstructed per-account balances at the approved comparison cutoff.
- `CurrentBalance` values for the same eligible accounts.
- Approved reconciliation scope, tolerance, and discrepancy handling.

### Output

- Per-account and aggregate difference results for validation.
- A clear pass, fail, or investigation outcome using the approved acceptance criteria.

### Dependency

- Phase 4 calculation available.
- Reconciliation cutoff, tolerance, matching account scope, and difference handling approved.

### Estimated Risk

**High.** `CurrentBalance` is current-state data, not historical balance data. A non-matching cutoff or account set makes the comparison inconclusive rather than a valid reconciliation.

### Completion Criteria

- Comparison uses the same as-of point and account eligibility scope.
- Differences are reported at per-account and aggregate levels.
- Approved tolerance and outcome rules are applied.
- No calculated value is adjusted to force a match.
- If comparable data is unavailable, the result is reported as inconclusive rather than passing.

## Phase 6: Repository Tests

### Goal

Verify the Repository query, movement handling, monthly projection, boundaries, and reconciliation behavior against approved rules.

### Input

- Completed Phases 1–5.
- Approved decision and contract documents.
- Candidate scenarios in `AssetTrendRepositoryPrototypePlan.md`.

### Output

- Focused Repository tests covering baseline arithmetic, Income, Expense, Transfer, eligibility, soft delete, date boundaries, multi-month grouping, and applicable reconciliation behavior.

### Dependency

- Phases 1–4 completed.
- The expected behavior for each tested scenario is approved.
- Reconciliation tests depend on Phase 5 acceptance criteria.

### Estimated Risk

**Medium to High.** If the expected period semantics, baseline, or empty-month behavior remain unresolved, tests can accidentally encode assumptions as product decisions.

### Completion Criteria

- Tests cover the documented basic calculations and eligibility cases.
- A transfer between two eligible accounts leaves aggregate Total Assets unchanged.
- `fromInclusive` is included and `toExclusive` is excluded while earlier history needed for opening balances is retained.
- Monthly grouping and empty-month behavior match approved semantics.
- Reconciliation outcomes match the approved cutoff and tolerance.
- Tests do not claim Net Worth or complete historical coverage beyond validated data.

## Phase Dependencies

```text
Decision Freeze
      ↓
Phase 1: Repository Interface
      ↓
Phase 2: Repository Query
      ↓
Phase 3: Grouping Algorithm
      ↓
Phase 4: Monthly Projection
      ↓
Phase 5: Reconciliation
      ↓
Phase 6: Repository Tests
```

This sequence is a planning breakdown only. It does not approve any decision, create an implementation task, or unlock coding.
