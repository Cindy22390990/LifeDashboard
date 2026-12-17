---
Status: Archived
Replaced By: AssetTrendDocumentationCleanupPlan.md
Reason: Documentation Cleanup
---

# Asset Trend Decision Documentation Consolidation Review

## Scope

This review covers:

- `ADR-AssetTrendDecisionDraft.md`
- `ADR-AssetTrendDecisionApprovalRecord.md`
- `AssetTrendDecisionFreezeChecklist.md`
- `AssetTrendDecisionFreezeTracking.md`
- `AssetTrendDecisionMeetingSheet.md`

It identifies overlapping responsibilities and proposes a source-of-truth arrangement. It does not make or approve any Asset Trend decision.

## 1. Purpose of Each Document

| Document | Current Purpose |
|---|---|
| `ADR-AssetTrendDecisionDraft.md` | Explains context and problem, lists candidate options already documented elsewhere, records Pending Decision, and summarizes consequences and next steps. |
| `ADR-AssetTrendDecisionApprovalRecord.md` | Provides a per-decision approval record with status, selected option, owner, approval date, reason, the overall implementation gate, and post-approval actions. Its decision fields are currently Pending. |
| `AssetTrendDecisionFreezeChecklist.md` | Collects detailed product/domain/technical questions, candidate rules, implementation boundaries, validation expectations, and the coding gate. |
| `AssetTrendDecisionFreezeTracking.md` | Tracks each decision's status, owner, approval date, whether related documents were updated, and coding gate; also records the approval workflow and current recommendation. |
| `AssetTrendDecisionMeetingSheet.md` | Provides the meeting worksheet: current situation, decision needed, selectable options, reason, role approvals, date, and final approval. No option is currently selected. |

## 2. Information Unique to Each Document

- **ADR Draft**
  - Consolidated Context and Problem statement for the decision set.
  - Candidate-options overview grouped by decision.
  - Consequences of unresolved decisions and links to related documents.
  - These are useful as ADR framing, but the options and Pending state duplicate operational records.

- **Approval Record**
  - Formal per-item approval fields: decision owner, approval date, selected option, and reason.
  - Approval gate conditions and post-approval sequence.
  - At present, this overlaps with fields and workflow in the Meeting Sheet and Tracking document.

- **Freeze Checklist**
  - Detailed questions and validation constraints, such as historical boundary, account eligibility, period ranges, data completeness, and implementation scope.
  - Repository Prototype allowed/prohibited work and test/validation expectations.
  - These operational details do not appear at the same depth in the other four documents.

- **Freeze Tracking**
  - Cross-decision status and contract-update tracking in one table.
  - Explicit coding-gate state for every decision.
  - These tracking fields are distinct from the detailed rationale, though the status/owner/date values overlap with the Approval Record.

- **Meeting Sheet**
  - A structured, fillable record of each meeting item and its selected option, reason, role approvals, and date.
  - Final approval signature table.
  - This is the only file explicitly laid out as a live meeting worksheet.

## 3. Information Repeated Across Multiple Documents

| Repeated Information | Documents | Consolidation Observation |
|---|---|---|
| Decision item names (Feature Naming, Account Eligibility, Historical Boundary, Monthly Point Definition, Empty Month Handling, Reconciliation Rule, API Ownership, Privacy Behavior) | All five documents | Keep the canonical decision-item list in one tracking/index location; other documents can link to it or include only the items needed for their role. |
| Pending state / unresolved decision status | ADR Draft, Approval Record, Checklist, Tracking, Meeting Sheet | The same overall state is repeated. The Tracking table is best suited to maintain current status; decision rationale and meeting records can refer to it. |
| Selected Option | Meeting Sheet, Approval Record, Tracking workflow, Checklist decision fields | The Meeting Sheet collects the choice; the Approval Record should be the durable approved value. Tracking needs only status/reference, not a second copy of the selected value. |
| Reason / rationale | Meeting Sheet, Approval Record, ADR Draft's Rationale section, Tracking workflow | The Meeting Sheet can capture the discussion reason; the approved rationale should be recorded once in the formal ADR/Approval Record, with other files referring to it. |
| Owner / approvals / dates | Meeting Sheet, Approval Record, Tracking | The same approval metadata can drift if maintained in multiple locations. Use one formal approval record for owner/date/sign-off and let Tracking reference its completion. |
| Implementation Gate: Blocked until decisions and contracts are complete | Approval Record, Checklist, Tracking, ADR Draft consequences | Keep detailed unlock criteria in the Checklist; keep live gate state in Tracking; other documents should link to those rather than restate status. |
| Approval / coding workflow | Approval Record, Tracking, ADR Draft next step, Checklist implementation flow | Keep the operational workflow in Tracking or the Checklist, and reference it from the ADR rather than maintaining multiple flow diagrams. |
| Candidate options | ADR Draft, Meeting Sheet, Checklist | The Meeting Sheet and Checklist should reference a single options/decision definition; the ADR should contain the final considered options and not serve as another mutable copy of every worksheet option. |

## 4. Documents That Can Reference Each Other

- **Meeting Sheet → Checklist and ADR Draft:** use the Checklist for detailed decision questions and constraints; use the ADR Draft for shared context. Avoid copying lengthy explanations into every meeting entry.
- **Approval Record → Meeting Sheet:** identify the meeting entry or meeting date from which an approval originated. Keep final approved values and signatures in one designated approval source.
- **Tracking → Approval Record and Checklist:** track whether an item is approved and whether its affected contracts were updated; link to the approval entry and gate criteria instead of duplicating reasons or implementation requirements.
- **ADR Draft → Meeting Sheet, Checklist, and Tracking:** retain context, problem, options considered, and consequences; link to the worksheet for pending inputs and to Tracking for the current gate.
- **Checklist → ADR and Tracking:** retain detailed technical/product questions and coding criteria; point to ADR for approved decisions and Tracking for current status.

## 5. Recommended Source of Truth

Recommended ownership by information type:

| Information Type | Recommended Source of Truth | Other Documents Should |
|---|---|---|
| Context, problem, options considered, approved decision rationale, consequences | `ADR-AssetTrendDecisionDraft.md`, updated into the approved ADR record after the meeting | Link to the ADR rather than maintain another full copy of the decision and rationale. |
| Meeting discussion, selected option proposed during the meeting, notes, attendees | `AssetTrendDecisionMeetingSheet.md` | Provide the meeting reference to the approval record. |
| Final approval per decision, decision owner, approval date, approved reason, final selected option | `ADR-AssetTrendDecisionApprovalRecord.md` | Treat as the authoritative approval record once completed; do not independently restate the approved values. |
| Detailed decision questions, technical constraints, prototype scope, coding unlock criteria | `AssetTrendDecisionFreezeChecklist.md` | Reference it for implementation readiness; keep decision outcomes in the ADR/Approval Record. |
| Current status, contract-update completion, and live Coding Gate | `AssetTrendDecisionFreezeTracking.md` | Use as the operational status view; reference approval records rather than duplicating their contents. |

This separation is a recommendation for future maintenance only. It does not change any current file or decision state.

## 6. Summary

The documents currently repeat the decision-item list, Pending state, candidate options, approval metadata, and coding-gate workflow. Their clearest distinct responsibilities are:

- ADR: decision context and rationale.
- Meeting Sheet: meeting-time input.
- Approval Record: final, attributable approval.
- Checklist: detailed questions and implementation gate criteria.
- Tracking: current progress and contract-update status.

Using these responsibilities as the source-of-truth boundaries, and linking between documents, would reduce duplicated fields and prevent status, owner, date, or rationale drift.
