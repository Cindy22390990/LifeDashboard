# ADR: Asset Trend Decision Draft

## Status

Draft

## Context

The Reports wireframe includes an Asset Trend requirement with monthly points. Existing account data provides current balances, and transactions provide dated balance movements, but the historical calculation rules are not fully frozen.

The existing data does not provide a liability model or historical balance snapshots. The data meaning, account scope, historical boundary, period semantics, reconciliation rules, and API ownership require confirmation before implementation.

## Constraints Carried Forward

- The current data does not support a reliable assets-minus-liabilities trend; no `NetWorthReadModel` is in scope for the current proposal.
- If pursued with current data, the candidate meaning is Total Assets Trend, while the final product-facing name remains pending.
- A Repository Prototype is a feasibility exercise, separate from a production Read Model or API contract. It does not authorize an API, DTO, migration, snapshot, or frontend implementation.
- The existing Accounts read scope is a candidate reference only; account eligibility approval remains pending.
- `CurrentBalance` is current-state data, not a historical balance source. Reconstructed points cannot be presented as complete without a validated baseline and sufficient transaction history.
- The current Accounts read contract is not proposed for modification by this decision set.

## Problem

The following decisions remain unresolved:

- Feature Naming
- Account Eligibility
- Historical Boundary
- Monthly Point Definition
- Empty Month Handling
- Reconciliation Rule
- API Ownership
- Privacy Behavior

## Options Considered

Candidate alternatives and detailed questions are maintained by the relevant source documents below. This ADR records the decision outcomes when approved; these references do not select or approve any option.

- **Feature Naming and data meaning:** `AssetTrendDecisionFreezeChecklist.md` and `AssetTrendReadContract.md`.
- **Account Eligibility:** `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendReadContract.md`, and `AssetTrendRepositoryDesign.md`.
- **Historical Boundary:** `AssetTrendReadContract.md` and `AssetTrendRepositoryDesign.md`.
- **Monthly Point Definition and Empty Month Handling:** `AssetTrendReadContract.md`.
- **Reconciliation Rule:** `AssetTrendDecisionFreezeChecklist.md` and `AssetTrendRepositoryPrototypePlan.md`.
- **API Ownership:** `AssetTrendApiContractDecision.md`.
- **Privacy Behavior:** `AssetTrendDecisionFreezeChecklist.md`.

## Decision

Pending Decision

Approved per-item selections are recorded in `ADR-AssetTrendDecisionApprovalRecord.md`; this ADR will reference that record rather than duplicate approval values.

## Rationale

Pending Decision

Approved per-item reasons are maintained in `ADR-AssetTrendDecisionApprovalRecord.md`.

## Consequences

Until the blocking decisions are approved and the related contracts are updated:

- Repository Prototype Coding cannot start under the current Implementation Gate.
- The API Contract cannot be frozen.
- A DTO cannot be formally defined.

## Related Documents

- `AssetTrendDecisionMeetingSheet.md`
- `ADR-AssetTrendDecisionApprovalRecord.md`
- `AssetTrendDecisionFreezeChecklist.md`
- `AssetTrendDecisionFreezeTracking.md`
- `AssetTrendDecisionImpactMap.md`
- `AssetTrendReadContract.md`
- `AssetTrendApiContractDecision.md`

## Next Step

Decision Meeting → Decision Record Update → Contract Update
