# Asset Trend Decision Freeze Execution Plan

## Status

- Current Status: **Draft**
- Execution Status: **Waiting for Decision Freeze**

This plan defines the order and outputs for completing decisions and then executing the approved work. It does not select or approve any option.

## Freeze Order

### Phase 1 - Product Meaning Freeze

Confirm the feature meaning and name:

- Net Worth Trend.
- Total Assets Trend.

The selected name must accurately describe the supported calculation.

**Outputs:**

- Approved UI name.
- Approved domain/read-model name.
- Approved DTO name.

**Decision owner(s):** ______________________________

**Status:** Pending

---

### Phase 2 - Data Scope Freeze

Confirm:

- Account eligibility rules.
- Whether `AccountType` is restricted.
- Treatment of `IsDeleted` and `IsSystemAccount`.
- Transfer behavior when only one side is eligible.

**Outputs:**

- Approved Repository account filter rules.

**Decision owner(s):** ______________________________

**Status:** Pending

---

### Phase 3 - Historical Calculation Freeze

Confirm:

- The effective date and starting point for `InitialBalance`.
- The transaction reconstruction boundary and earliest reliable history date.
- Transfer handling.
- Deleted-transaction handling and its relationship to balance reversal.
- How incomplete history is identified or excluded from complete results.

**Outputs:**

- Approved calculation specification.

**Decision owner(s):** ______________________________

**Status:** Pending

---

### Phase 4 - Period Semantics Freeze

Confirm:

- Monthly point definition and cutoff.
- Query range and range boundaries.
- Empty-month behavior.

**Outputs:**

- Approved date and aggregation rule.

**Decision owner(s):** ______________________________

**Status:** Pending

---

### Phase 5 - Reconciliation Freeze

Confirm:

- The as-of date for comparison with `CurrentBalance`.
- Difference handling.
- Allowed tolerance and validation criteria.

**Outputs:**

- Prototype acceptance criteria for reconciliation.

**Decision owner(s):** ______________________________

**Status:** Pending

---

### Phase 6 - API Ownership Freeze

Confirm the eventual API ownership option:

- Extend Monthly Report.
- Add a separate Asset Trend Endpoint.

**Outputs:**

- Approved API owner.
- Approved DTO owner.
- Approved endpoint responsibility.

This phase freezes ownership before coding. The complete request/response contract must still be finalized and documented before API implementation.

**Decision owner(s):** ______________________________

**Status:** Pending

## After Freeze Implementation Sequence

After the required decisions are recorded and related contracts updated, follow the delivery sequence in `AssetTrendImplementationPlan.md` and the phase dependencies and completion criteria in `AssetTrendRepositoryPrototypeCodingTaskBreakdown.md`.

Prototype validation does not itself approve a production Read Model or API contract. Do not implement later stages unless their contracts and dependencies are approved.

## Explicit Non Goals

This execution plan does not include:

- No Liability model or liability calculation.
- No currency conversion.
- No investment valuation beyond existing account and transaction data.
- No historical correction engine.

## Decision Owners

Record the responsible owner(s) for each decision:

- Product decision: ______________________________
- Domain decision: ______________________________
- Technical decision: ______________________________

## Current Decision State

**Waiting for Decision Freeze.** No option in this plan is marked approved.
