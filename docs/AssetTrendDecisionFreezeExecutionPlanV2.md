# Asset Trend Decision Freeze Execution Plan V2

## Current Freeze Status

- All eight decisions remain **Pending**.
- `AssetTrendDecisionFreezeTracking.md` marks every Coding Gate **Blocked**.
- The Approval Record remains **Pending** and contains no approved decision outcome.
- The Meeting Record has blank Selected Option, Reason, Owner, and Date fields for all eight decisions.
- The Checklist remains **Draft**. No decision or gate release is implied by this plan.

## Decision Freeze Execution Sequence

Discuss and record decisions in the order shown in the Meeting Record and decision materials:

1. Feature Naming
2. Account Eligibility
3. Historical Boundary
4. Monthly Point Definition
5. Empty Month Handling
6. Reconciliation Rule
7. API Ownership
8. Privacy Behavior

For each item, record an outcome only when explicitly approved. The Execution Checklist requires Selected Option, Reason, Owner, and Date for an approved outcome. Leave unapproved items Pending.

The Meeting Record also lists these conflicts for discussion:

1. API Contract Timing
2. ADR vs Approval Record Responsibility

## Document Update Sequence

The Decision Freeze Execution Checklist specifies this record-update order:

1. Meeting Sheet — capture discussion and outcomes to be formalized; do not treat meeting notes alone as formal approval.
2. ADR Decision Draft — update decision context, constraints, consequences, and decision summary or references.
3. Approval Record — record formal approvals and keep unapproved decisions Pending.
4. Tracking — update decision status, owners, approved dates, related-document update status, and Coding Gate state.
5. Checklist — reflect approved definitions and implementation boundaries, and verify gate criteria.

Affected Contracts must also be actually updated before the Gate can be released. The provided documents do not define a universal order among individual Contract files; use the approved outcomes and the existing impact mapping to identify the relevant updates.

## ADR Update Order

1. Update `ADR-AssetTrendDecisionDraft.md` after the decision outcome is explicitly approved, following the Execution Checklist's document sequence.
2. Update its shared context, constraints, consequences, and decision summary or reference.
3. Refer to the Approval Record for canonical per-item approval values; do not duplicate those values as a second source of truth.

The ADR Draft states that it references the Approval Record rather than duplicating approval values.

## Approval Record Update Order

1. After an explicit approval, record the Selected Option, Reason, Decision Owner, and Approval Date in `ADR-AssetTrendDecisionApprovalRecord.md`.
2. Keep any unapproved decision marked Pending.
3. Do not use the Approval Record to change the live Coding Gate status; Tracking owns that status.

## Tracking Update Order

1. After approval evidence and related document updates are known, update each decision's status, owner, approved date, and related-document update status in `AssetTrendDecisionFreezeTracking.md`.
2. Keep the Coding Gate **Blocked** while any decision is Pending, related Contracts are outstanding, or gate review is incomplete.
3. Change the gate to **Ready** only after all unlock criteria are met and the responsible owners explicitly complete the review.

## Contract Update Order

1. Use the existing decision-to-document impact mapping to identify affected Contracts after the relevant outcomes are approved.
2. Update each affected Contract to reflect the approved decisions.
3. Verify that the updates are complete before the Gate is considered for release.
4. Reflect actual Contract update progress in Tracking; a plan to update Contracts alone does not satisfy the gate criteria.

The source documents require related Contracts to be updated but do not prescribe an ordering among individual Contracts. Do not infer or add one here.

## Gate Review Checklist

- [ ] All eight decisions have explicit approved outcomes; any Pending decision remains an unmet gate condition.
- [ ] The Approval Record contains Selected Option, Reason, Owner, and Approval Date for each approved decision.
- [ ] Tracking reflects the approved statuses and actual Contract update progress.
- [ ] The affected-Contract update plan is confirmed and the related Contracts are actually updated.
- [ ] The API Contract Timing conflict is resolved sufficiently to establish the API-related pre-coding requirement.
- [ ] The ADR vs Approval Record responsibility conflict is clarified sufficiently to verify approval evidence.
- [ ] Checklist criteria have been reviewed.
- [ ] The responsible owners explicitly review the Gate and set it to **Ready** in Tracking.

## Coding Start Criteria

Repository Prototype Coding and Prototype Tests may start only after all blocking decisions are approved, related Contracts are updated, and the Implementation Gate has been reviewed and explicitly set to **Ready** in Tracking. The approved scope must permit the work.

API Design, DTO Implementation, and Tests must likewise wait until the Gate is explicitly **Ready** and the approved scope permits implementation. This plan does not authorize Coding.

## Open Conflicts

### API Contract Timing

The API-related pre-coding requirement remains unresolved. The Execution Checklist requires clarification sufficient to establish that requirement before Gate release.

### ADR vs Approval Record Responsibility

Clarify record ownership sufficiently to verify approval evidence. The ADR Draft says it references the Approval Record for approved per-item selections and reasons; the Execution Checklist says to follow the agreed responsibility and avoid duplicating canonical approval values without agreement.

## Notes

- The Meeting Record's Post Meeting Actions sequence is Meeting Sheet → Approval Record → Tracking → Contract Update → Gate Review.
- The Execution Checklist's Document Update Order is Meeting Sheet → ADR Decision Draft → Approval Record → Tracking → Checklist.
- These source sequences differ. This plan records both and does not resolve the discrepancy.
- The Approval Record's Post Approval Actions also lists Approval → Update ADR → Update Contract → Repository Prototype → Validation. Repository Prototype and Validation remain prohibited until the Tracking Gate is explicitly Ready.
- This is a documentation execution plan only. It does not fill decisions, update Tracking, release the Gate, or authorize Coding.
