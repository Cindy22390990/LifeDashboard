# Asset Trend Documentation Cleanup Plan

## Status and Scope

This is a documentation consolidation proposal based on the 26 files matching `AssetTrend*.md` and `ADR-AssetTrend*.md` under `docs/`.

- No existing document is modified, moved, archived, or deleted by this plan.
- No product or technical decision is made here.
- Candidate options, Pending states, and coding gates remain unchanged until approved by their owners.

This plan describes the proposed cleanup; the authorized execution and any choices made between its alternatives are recorded in `AssetTrendDocumentationCleanupReport.md`.

## 1. Findings

### Repeated Content

- **Decision inventory and status:** the eight decision items and Pending/Blocked state recur across the ADR draft, approval record, freeze checklist, tracking, input template, meeting sheet, review summary, readiness review, and meeting-preparation checklist.
- **Selected Option, reason, owner, approval date:** repeated across the meeting sheet, approval record, tracking, and input template, with blank or Pending values.
- **Coding gate and workflow:** restated in the checklist, approval record, tracking, ADR draft, execution plan, readiness review, and coding task breakdown.
- **Account eligibility and transaction rules:** repeated in the Read Contract, Repository Design, prototype plan, prototype interface, query algorithm, test scenarios, impact map, and implementation review.
- **Period and empty-month semantics:** repeated in the Read Contract, DTO Contract, Query Period Decision, Repository Design, prototype plan, prototype algorithm, test scenarios, checklist, and meeting materials.
- **API alternatives:** repeated in the API Contract Decision, Application Service Design, implementation plan, decision documents, checklist, and impact map.
- **Test scenarios and acceptance conditions:** repeated in Repository Design, prototype plan, prototype interface, test scenario design, coding breakdown, and implementation plan.

### Potentially Outdated, Conflicting, or Lifecycle-Limited Content

These items need reconciliation during an approved consolidation; this review does not choose between them:

- **API ownership timing differs:** the Checklist and Freeze Execution Plan require API ownership before coding, while some proposed sequences place the full API contract decision after prototype validation. Separate the ownership gate from the full request/response contract timing if the owners confirm that distinction.
- **Point/result shapes vary:** candidate shapes include `Date` + `TotalAssets`, `Period` + `TotalAssets`, `Year` + `Month` + `TotalAssets`, and API-level `from`/`to`/`points`. The approved layer boundaries and shape are not yet frozen.
- **Point semantics are not aligned:** some documents include monthly average as a candidate; others discuss month-start, month-end, or last transaction day. Do not silently drop a candidate during consolidation.
- **Snapshot scope differs by lifecycle:** the data-source ADR discusses snapshots as a possible future strategy, while prototype documents explicitly prohibit creating a snapshot. Preserve the distinction between future strategy consideration and prototype scope.
- **Prototype interface, algorithm, and test documents are proposals:** they repeat overlapping rules and contain unresolved behavior. They are not approved implementation contracts.
- **Application Service Design previously named Option B as a candidate direction.** That repeated comparison was removed during cleanup; API ownership remains Pending in `AssetTrendApiContractDecision.md`.
- **Review and meeting-preparation documents are point-in-time artifacts:** after the meeting and Gate review, their current-status statements may become stale unless archived or dated.
- **Decision records are all unapproved:** the ADR Draft and Approval Record both retain Pending states. Neither should be presented as an accepted ADR until approvals are recorded.

## 2. Source of Truth Recommendation

Assign one source of truth per information type. This is a proposed maintenance model, not an approval of any decision:

| Information | Proposed Source of Truth | Other Documents |
|---|---|---|
| Decision context, problem, and consequences | `ADR-AssetTrendDecisionDraft.md` | Reference the ADR for shared context; record final approved options and reasons in the Approval Record. |
| Meeting discussion and submitted choices | `AssetTrendDecisionMeetingSheet.md` | Approval Record should reference the meeting record. |
| Final approval owner, date, and approved option/reason | `ADR-AssetTrendDecisionApprovalRecord.md` | ADR references the approval record rather than copying approved values. |
| Detailed coding questions, implementation boundaries, and gate criteria | `AssetTrendDecisionFreezeChecklist.md` | Other decision documents should reference the relevant checklist section. |
| Live per-item status and contract-update progress | `AssetTrendDecisionFreezeTracking.md` | Other documents should link to the tracker instead of restating live status. |
| Candidate and approved meaning, point semantics, and read shape | `AssetTrendReadContract.md` | DTO and Period materials reference this contract; their candidate content is consolidated there. |
| API owner and endpoint contract | `AssetTrendApiContractDecision.md` while options are pending; the approved API contract after freeze | Application Service and implementation documents should reference the approved contract. |
| Repository architecture | `AssetTrendRepositoryDesign.md` | Interface design documents should link to the relevant repository section. |
| Prototype-only query, scope, algorithm, and scenarios | `AssetTrendRepositoryPrototypePlan.md` as the consolidated prototype specification | Prototype interface, algorithm, and test design should be merged or reduced to references. |
| Vertical-slice delivery sequence | `AssetTrendImplementationPlan.md` | Coding breakdown should reference this plan and hold only phase-specific task details. |

## 3. Keep, Merge, and Archive Proposal

### Retain as Core Documents

Retain these as the concise, maintained documents after consolidation:

- `ADR-AssetTrendDecisionDraft.md` — the single decision record, kept in Draft/Pending until approvals exist; update its status only through the approval process.
- `AssetTrendReadContract.md` — canonical user-facing data meaning and read-point contract after decisions are approved.
- `AssetTrendApiContractDecision.md` — retain while API ownership is Pending; after approval, transfer the final contract to the approved API contract location and reduce this file to a decision reference or archive it.
- `AssetTrendRepositoryDesign.md` — canonical production Repository responsibility and data-query design, clearly separated from the prototype.
- `AssetTrendRepositoryPrototypePlan.md` — one consolidated prototype-only specification while the prototype is active.
- `AssetTrendImplementationPlan.md` — high-level approved vertical-slice sequence, updated only after decisions are frozen.
- `AssetTrendDecisionFreezeChecklist.md` — detailed decision questions and the authoritative coding-unlock criteria.

### Merge or Reduce to References

| Source Documents | Consolidation Proposal | Destination |
|---|---|---|
| `ADR-AssetTrendDecisionApprovalRecord.md` + approval/sign-off portions of `AssetTrendDecisionMeetingSheet.md` | Keep the Approval Record as the sole formal source for approved option, reason, owner, date, and approval evidence. Keep the Meeting Sheet for discussion inputs and remove its duplicate approval fields. | Approval Record |
| `AssetTrendDecisionInputTemplate.md` + `AssetTrendDecisionMeetingSheet.md` | Keep the meeting sheet as the sole fillable meeting form; reduce the input template to a link or archive it after confirming no separate intake use remains. | Meeting Sheet |
| `AssetTrendDecisionFreezeTracking.md` + status/gate status in `AssetTrendDecisionFreezeChecklist.md` | Keep detailed questions and unlock conditions in the Checklist; keep live per-item status and contract progress in Tracking. The Checklist links to Tracking for current status. | Checklist + Tracking |
| `AssetTrendDecisionReviewSummary.md` + `AssetTrendDecisionImpactMap.md` | Transfer shared constraints to the ADR/Checklist and retain the Impact Map for option-to-layer and risk analysis. Archive the point-in-time summary after its useful constraints are reflected. | ADR, Checklist, Impact Map |
| `AssetTrendDecisionFreezeExecutionPlan.md` + `AssetTrendRepositoryPrototypeCodingTaskBreakdown.md` | Keep one implementation sequence. Preserve phase-specific dependencies and completion criteria in the coding breakdown; keep the Implementation Plan high-level and link to it. Reconcile ordering before merging. | Implementation Plan + linked Coding Breakdown |
| `AssetTrendDecisionFreezeReadinessReview.md` + `AssetTrendDecisionMeetingPreparationChecklist.md` | Keep the actionable meeting checklist if meetings are still pending; archive readiness analysis after its findings are reflected in the Meeting Sheet. | Meeting Preparation Checklist |
| `AssetTrendDecisionDocumentationConsolidationReview.md` | Retain only as an audit/cleanup history if useful; otherwise archive after this plan is approved and applied. | Archive |
| `AssetTrendDecisionImpactMap.md` | Keep as a short reference only if option-impact analysis is still needed; otherwise incorporate only decision-specific risks into the ADR and contracts, then archive. | ADR / archive |
| `AssetTrendDtoContract.md` + `AssetTrendQueryPeriodDecision.md` | Consolidate their candidate response shape, period/range alternatives, and empty-data behavior into the Read Contract; retain the originals as archived source analyses while decisions remain pending. | Read Contract |
| `AssetTrendRepositoryInterfaceDesign.md` + `AssetTrendRepositoryDesign.md` | Merge stable repository boundary and candidate method/result-shape information into Repository Design only after the relevant contracts are approved. | Repository Design |
| `AssetTrendRepositoryPrototypeInterfaceDesign.md` + `AssetTrendRepositoryPrototypeQueryAlgorithmDesign.md` + `AssetTrendRepositoryPrototypeTestScenarioDesign.md` | Consolidate prototype responsibilities, query algorithm, and test scenarios into the Prototype Plan. Keep no separate duplicate contract unless an active implementation needs a focused reference. | Prototype Plan |
| `AssetTrendRepositoryPrototypeCodingTaskBreakdown.md` | Retain while work is planned or active; otherwise link from Implementation Plan and archive when the prototype task is complete. | Implementation Plan / archive |
| `AssetTrendRepositoryPrototypeImplementationReview.md` | Treat as a one-time codebase analysis. Keep only the relevant query/performance constraints in the Prototype Plan or Repository Design; archive the full review after transfer. | Prototype Plan / Repository Design / archive |
| `AssetTrendApplicationServiceDesign.md` | Retain only if it adds layer-specific responsibilities not already in the API and Implementation Plans. Remove duplicated API option comparison by reference after API ownership is decided. | Implementation Plan / API contract |

### Archive Candidates

The following list records the proposed candidates. The actual archive markers applied are listed in `AssetTrendDocumentationCleanupReport.md`.

These are candidates for archival after the decision meeting, contract updates, and migration verification—not immediate deletion:

- `AssetTrendDecisionDocumentationConsolidationReview.md`
- `AssetTrendDecisionFreezeReadinessReview.md`
- `AssetTrendDecisionReviewSummary.md`
- `AssetTrendDecisionImpactMap.md`
- `AssetTrendDecisionMeetingPreparationChecklist.md` after the meeting
- `AssetTrendDecisionMeetingSheet.md` after its approved contents are transferred to the final ADR/Approval Record, if the meeting record is not required for audit
- `AssetTrendDecisionInputTemplate.md` after confirming the Meeting Sheet fully replaces its intake use
- `AssetTrendDecisionFreezeExecutionPlan.md` after its useful sequence is merged into the Implementation Plan
- `AssetTrendRepositoryPrototypeImplementationReview.md` after actionable findings are transferred
- `AssetTrendRepositoryPrototypeCodingTaskBreakdown.md` after its phase details are completed or incorporated

### Deletion Candidates

No file should be deleted as part of this proposal. After owners approve consolidation and any retention/audit requirements are satisfied, the following may be considered for deletion **only after their unique useful content has been transferred and links are updated**:

- `AssetTrendDecisionInputTemplate.md` (if replaced by the Meeting Sheet).
- `AssetTrendDecisionReviewSummary.md` and `AssetTrendDecisionFreezeReadinessReview.md` (if their findings have been transferred to the ADR/checklist and are no longer needed as historical evidence).
- `AssetTrendDecisionDocumentationConsolidationReview.md` (if this plan supersedes it and an audit copy is not required).
- `AssetTrendRepositoryInterfaceDesign.md` (if merged into Repository Design).
- `AssetTrendRepositoryPrototypeInterfaceDesign.md`, `AssetTrendRepositoryPrototypeQueryAlgorithmDesign.md`, and `AssetTrendRepositoryPrototypeTestScenarioDesign.md` (if fully consolidated into the Prototype Plan).

Prefer archival over deletion for meeting approvals, accepted decisions, and documents that explain why a scope or contract changed.

## 4. Reference Mapping

| Document | Should Own | Should Reference |
|---|---|---|
| `ADR-AssetTrendDecisionDraft.md` | Decision context, problem, and consequences | Approval Record for approved selections/reasons; contracts for candidate alternatives |
| `ADR-AssetTrendDecisionApprovalRecord.md` | Final approved option/reason, owner, date, and approval evidence | Meeting Sheet and ADR context |
| `AssetTrendDecisionMeetingSheet.md` | Meeting inputs and discussion record | Checklist and relevant contract/design source for detailed questions/options |
| `AssetTrendDecisionFreezeChecklist.md` | Detailed decision questions and coding gate criteria | ADR for context; Tracking for live status |
| `AssetTrendDecisionFreezeTracking.md` | Current status and contract-update tracking | Approval Record, Checklist, and Impact Map |
| `AssetTrendReadContract.md` | Candidate/approved data meaning, point semantics, read shape, range, and empty-data behavior | API, Repository, and Prototype documents |
| `AssetTrendDtoContract.md` | Archived source analysis; no active source-of-truth role | Read Contract |
| `AssetTrendQueryPeriodDecision.md` | Archived period alternatives; no active source-of-truth role | Read Contract |
| `AssetTrendApiContractDecision.md` | API ownership alternatives and decision status while pending | Read Contract and Application Service Design |
| `AssetTrendRepositoryDesign.md` | Production repository responsibilities and query strategy | Read Contract and approved API boundary |
| `AssetTrendRepositoryInterfaceDesign.md` | Archived interface proposal; no independent source-of-truth role | Repository Design |
| `AssetTrendRepositoryPrototypePlan.md` | Prototype boundary, inputs, eligibility, validation constraints | Approved Read Contract and Repository Design |
| Prototype Interface/Algorithm/Test Scenario documents | Archived proposals; no independent source-of-truth role | Prototype Plan |
| `AssetTrendApplicationServiceDesign.md` | Application-layer responsibilities not covered elsewhere | API contract and Implementation Plan |
| `AssetTrendImplementationPlan.md` | High-level vertical-slice sequence | Coding Task Breakdown and approved contracts |
| Review and Readiness documents | Archived or historical analysis | Current ADR/Checklist/Tracking and Cleanup Report |
| Impact and Meeting Preparation documents | Option-impact mapping and actionable meeting readiness | ADR, Checklist, Tracking, and relevant contracts |

## 5. Migration Plan

1. **Authorize this cleanup plan.** Authorization applies to documentation consolidation only; it does not approve any product or technical decision.
2. **Confirm retention requirements.** Decide whether meeting records and superseded decision drafts must remain available for audit; prefer archival where uncertain.
3. **Freeze the decision state.** Do not rewrite candidate options or Pending statuses as approved until the decision owners complete the meeting and Approval Record.
4. **Declare information ownership.** Assign one owner for each source-of-truth area in Section 2; resolve the API ownership timing inconsistency before updating any sequence.
5. **Transfer approved content.** Merge only finalized decisions into the ADR and contracts. Keep unresolved options as unresolved; remove duplicates only after verifying the destination preserves their context.
6. **Update references.** Replace copied summaries with links to the designated source of truth. Update inbound links before archiving or deleting any candidate.
7. **Archive before deletion.** Use the repository's approved archive convention; do not invent a permanent archive path until maintainers confirm it.
8. **Verify the resulting inventory.** Re-list `AssetTrend*.md` and `ADR-AssetTrend*.md`, check that every active document has a distinct owner/purpose, verify links, and confirm no decision or coding gate changed unintentionally.
9. **Remove files only with explicit approval.** Deletion is a separate maintenance action after archival/retention review, not part of this plan.

## 6. Non-Goals

- This plan does not choose Feature Naming, Account Eligibility, a historical source/boundary, monthly semantics, empty-month handling, reconciliation policy, API ownership, or privacy behavior.
- This plan does not authorize Repository Prototype Coding, API/DTO work, database changes, or frontend work.
- This plan does not modify or delete existing documentation.

## 7. Execution Record

The documentation cleanup was authorized and applied without deleting files or changing any product decision or Coding Gate. The changed documents, references, archive markers, final source-of-truth mapping, and remaining work are recorded in `AssetTrendDocumentationCleanupReport.md`.
