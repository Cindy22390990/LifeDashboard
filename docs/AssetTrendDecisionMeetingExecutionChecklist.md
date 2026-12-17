# Asset Trend Decision Meeting Execution Checklist

This checklist organizes the meeting workflow only. It does not record decisions, assign owners, change Tracking, or authorize Coding.

## 1. Meeting Preconditions

### Confirm Decision and Gate State

- Current snapshot from `AssetTrendDecisionFreezeTracking.md`: all eight Decision Items are **Pending**.
- Current snapshot from `AssetTrendDecisionFreezeTracking.md`: every Coding Gate is **Blocked**.
- [ ] Recheck the live Tracking status immediately before the meeting; do not assume this snapshot is still current.
- [ ] If any status differs from the meeting materials, pause and reconcile the records before proceeding. Do not change the Gate through this checklist.

### Confirm Required Documents Exist

The following meeting documents were present during preparation:

- [x] `AssetTrendDecisionMeetingPreparationSummary.md`
- [x] `AssetTrendDecisionMeetingAgenda.md`
- [x] `AssetTrendDecisionMeetingSheet.md`
- [x] `AssetTrendDecisionFreezeChecklist.md`
- [x] `AssetTrendDecisionFreezeTracking.md`
- [x] `AssetTrendDecisionFreezeExecutionChecklist.md`

- [ ] Reconfirm that each document is available to meeting participants before the meeting.

## 2. Decision Discussion Order

Follow the sequence in `AssetTrendDecisionMeetingAgenda.md`:

1. Feature Naming
2. Account Eligibility
3. Historical Boundary
4. Monthly Point Definition
5. Empty Month Handling
6. Reconciliation Rule
7. API Ownership
8. Privacy Behavior

This is the agenda sequence, not a ranking of decisions or options.

## 3. Each Decision Recording Fields

For each Decision Item, use the existing `AssetTrendDecisionMeetingSheet.md` and the matching entry in `AssetTrendDecisionFreezeChecklist.md`. Capture the following fields during the meeting without pre-filling a decision:

| Field | Meeting handling |
|---|---|
| Selected Option | Leave blank until decision-makers explicitly select an option. |
| Reason | Record only the reason given for an explicitly selected option. |
| Owner | Leave unassigned until the responsible decision-maker is identified. |
| Date | Record the applicable decision/approval date when established. |
| Impacted Documents | Identify affected documents using the matching item in `AssetTrendDecisionMeetingAgenda.md`; update references only through the post-meeting process. |

Apply these fields to all eight items:

- Feature Naming
- Account Eligibility
- Historical Boundary
- Monthly Point Definition
- Empty Month Handling
- Reconciliation Rule
- API Ownership
- Privacy Behavior

Do not treat discussion notes, unresolved items, or missing fields as approval.

## 4. Conflict Discussion

### API Contract Timing Conflict

- `AssetTrendDecisionFreezeChecklist.md` §8 includes API ownership and the API/response contract among the requirements before Repository Prototype Coding.
- `AssetTrendDecisionImpactMap.md` places API after Prototype and Validation in its Dependency Order.
- Discuss and record the unresolved question: before Prototype Coding, is API ownership required, the complete request/response contract required, or are both required? The authoritative gate sequence has not been established.
- Do not resolve the conflict by assumption or change the Coding Gate during this discussion.

### ADR vs Approval Record Responsibility Conflict

- `ADR-AssetTrendDecisionDraft.md` describes decision context and consequences and says approved per-item selections and reasons are recorded in the Approval Record and referenced by the ADR.
- `ADR-AssetTrendDecisionApprovalRecord.md` identifies itself as the source of truth for formal approval details.
- `AssetTrendDocumentationCleanupReport.md` §3 says the ADR owns decision outcomes and rationale, while §4 assigns final approved options and reasons to the Approval Record.
- Discuss which record is canonical for final per-item outcomes and rationale. Do not assume the ownership wording is already resolved.

## 5. Post Meeting Actions

Use the following document workflow:

```text
Meeting Sheet
    ↓
Approval Record
    ↓
Tracking
    ↓
Contract Update
    ↓
Gate Review
```

- Keep undecided items Pending; do not infer missing options, reasons, owners, or dates.
- Update status only through the designated records and their documented responsibilities.
- Contract updates must reflect approved decisions. A plan to update contracts alone does not satisfy the existing Gate criteria.
- Keep the Coding Gate Blocked unless all applicable criteria are complete and the responsible reviewers explicitly review and set it to Ready in Tracking.
- This checklist does not authorize Repository, DTO, API, or Test Coding.
