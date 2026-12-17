# Asset Trend Decision Meeting Preparation Summary

This summary reflects the current state of the referenced meeting and decision documents. It records no selected options and does not change the Decision Freeze or Coding Gate.

## 1. Current Status

- **Decision Freeze:** Not lifted; the project remains in Decision Meeting Preparation, and all eight decisions are Pending.
- **Coding Gate:** **Blocked** for every decision in `AssetTrendDecisionFreezeTracking.md`.
- **Repository Coding:** Not allowed. Repository Prototype Coding and Prototype Tests remain blocked until the decisions are approved, related contracts are updated, and the gate is explicitly reviewed and set to Ready.

## 2. Decision Summary

| Decision | Topic | Current Status | Main Question |
|---|---|---|---|
| Feature Naming | Data meaning and consistent product/API/DTO terminology | Pending | Does the feature represent Net Worth or Total Assets, and what names accurately describe that meaning? |
| Account Eligibility | Included accounts, account states, negative balances, and transfers | Pending | Which accounts qualify, including historical eligibility and transfers with only one eligible side? |
| Historical Boundary | Baseline and reliable history | Pending | How are the `InitialBalance` baseline, earliest reliable date, completeness, backdated transactions, and soft-deleted transactions handled? |
| Monthly Point Definition | Point meaning, cutoff, range, and granularity | Pending | What value and time boundary does each point represent, and how are ranges and partial periods defined? |
| Empty Month Handling | Empty-month and empty-series semantics | Pending | How are months without transactions represented, and how is an empty series distinguished from unknown or incomplete history? |
| Reconciliation Rule | Comparison basis, tolerance, and discrepancy handling | Pending | Is reconciliation required, what account scope and as-of point are compared, and how are differences handled? |
| API Ownership | Endpoint ownership and contract timing | Pending | Is the trend owned by the existing Monthly Report API or a separate endpoint, and what must be settled before prototype coding? |
| Privacy Behavior | Privacy Mode behavior on amount-revealing UI elements | Pending | Which trend amounts, tooltip values, and chart labels are masked or visible, and where does masking occur? |

Decision owners remain Pending / unassigned. The agenda and comparison materials identify the decision topics and candidates but record no approved outcomes.

## 3. Decision Dependencies

The following are relationships reflected in the decision materials, not additional decisions or newly defined requirements:

- **Feature Naming → API / DTO terminology:** The approved data meaning and name affect the wording of API and DTO names and response fields.
- **Historical Boundary → Monthly Point Definition:** The historical baseline and reliable-history boundary affect whether a point can be established; the comparison matrix notes that a month-start point requires a known balance immediately before the period.
- **Account Eligibility → Repository calculation:** The eligible-account scope affects repository filters, included-account aggregation, and transfer endpoint handling.
- **Account Eligibility → Reconciliation Rule:** Reconciliation requires matching account scope; the account-eligibility decision defines the scope that must be matched.
- **API Ownership → Contract / Endpoint:** The ownership decision determines whether the existing Monthly Report contract is extended or a separate endpoint contract is described.

## 4. Known Conflicts

### Conflict 1: API Contract Timing Conflict

- **Description:** `AssetTrendDecisionFreezeChecklist.md` §8 includes approval of API ownership and the API/response contract before Repository Prototype Coding. `AssetTrendDecisionImpactMap.md` places API after Prototype and Validation in its Dependency Order.
- **Involved documents:** `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendDecisionImpactMap.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionMeetingAgenda.md`, and `AssetTrendDecisionComparisonMatrix.md`.
- **Unresolved:** Whether the pre-prototype requirement is API ownership, the complete request/response contract, or both, and which document defines the authoritative gate sequence. Tracking requires blocking decisions and related contracts to be complete but does not clarify this API timing distinction.

### Conflict 2: ADR vs Approval Record Responsibility

- **Description:** `AssetTrendDocumentationCleanupReport.md` §3 says the ADR owns decision outcomes and rationale. Its §4 and `ADR-AssetTrendDecisionDraft.md` state that approved per-item selections and reasons are recorded in the Approval Record and referenced by the ADR. `ADR-AssetTrendDecisionApprovalRecord.md` identifies itself as the source of truth for formal approval details.
- **Involved documents:** `AssetTrendDocumentationCleanupReport.md`, `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionMeetingAgenda.md`, and `AssetTrendDecisionFreezeExecutionChecklist.md`.
- **Unresolved:** Whether the ADR stores final per-item outcomes and rationale, or references the Approval Record as the canonical per-item approval record. The current materials do not resolve this ownership wording.

## 5. Gate Blocking Conditions

The Coding Gate remains **Blocked**. Before it can be reviewed for release, the documents require:

- **Decision approval:** All eight decisions have explicit outcomes approved by their decision owners; the Approval Record contains Selected Option, Reason, Owner, and Approval Date for approved items. Any still-pending decision remains an unmet gate condition.
- **Contract update:** Affected contracts are updated to reflect approved decisions. Confirming an update plan alone is not sufficient.
- **Tracking update:** Decision status, owner/date, related-document update progress, and gate state are updated in `AssetTrendDecisionFreezeTracking.md`.
- **Gate review:** Resolve the API timing conflict sufficiently to establish the API-related pre-coding requirement, clarify decision-record ownership sufficiently to verify approvals, verify the Checklist criteria, and explicitly review and set the gate to Ready in Tracking.

Until these conditions are met and Tracking explicitly shows Ready, Repository Prototype Coding and Prototype Tests remain blocked. This summary does not authorize implementation.
