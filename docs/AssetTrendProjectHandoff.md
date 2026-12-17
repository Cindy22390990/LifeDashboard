# Asset Trend Project Handoff

## 1. Project Current Status

- **Feature name:** The Reports wireframe currently says「淨資產趨勢」. The candidate name for a current-data implementation is **Asset Trend / Total Assets Trend**; the final product-facing name and data meaning are not decided. The current data does not support a reliable assets-minus-liabilities trend.
- **Current phase:** Documentation and decision preparation are organized. The project remains in Decision Freeze / pre-coding planning. A Decision Meeting can be held, but the Coding Gate is Blocked.
- **Completed:** Documentation consolidation, decision-preparation materials, a consolidated Repository Prototype Plan, and a phase-by-phase coding task breakdown.
- **Outstanding:** Approve all eight decisions, update affected contracts, resolve the documented conflicts, record approval evidence, and explicitly review the Coding Gate. Repository Prototype Coding has not been authorized.

## 2. Completed Work

### Documentation

- Consolidated decision, contract, Repository, and prototype guidance into designated source documents, as recorded in [AssetTrendDocumentationCleanupReport.md](./AssetTrendDocumentationCleanupReport.md).
- Marked 11 replaced documents Archived without deleting their contents. The Cleanup Report identifies replacement documents and the final Source of Truth map.
- Added a cross-document consistency review and a conflict-resolution proposal. Both document conflicts and possible ways to resolve them without selecting an option.
- Current governance documents include the ADR Draft, Approval Record, Decision Freeze Checklist, Tracking, and Impact Map. The active source documents and their responsibilities are listed in the Cleanup Report.

### Decision Preparation

- **Decision Proposal:** [AssetTrendDecisionProposal.md](./AssetTrendDecisionProposal.md) records candidate options and impacts without selecting one.
- **Comparison Matrix:** [AssetTrendDecisionComparisonMatrix.md](./AssetTrendDecisionComparisonMatrix.md) compares the eight pending decisions.
- **Meeting Sheet:** [AssetTrendDecisionMeetingSheet.md](./AssetTrendDecisionMeetingSheet.md) is the discussion worksheet; it does not constitute approval.
- **Approval Record:** [ADR-AssetTrendDecisionApprovalRecord.md](./ADR-AssetTrendDecisionApprovalRecord.md) is Pending, with decision fields unfilled.
- **Conflict review and resolution:** [AssetTrendDocumentationConsistencyReview.md](./AssetTrendDocumentationConsistencyReview.md) identifies two conflicts; [AssetTrendDocumentationConflictResolutionProposal.md](./AssetTrendDocumentationConflictResolutionProposal.md) records alternatives without choosing one.

### Repository Preparation

- **Prototype Plan:** [AssetTrendRepositoryPrototypePlan.md](./AssetTrendRepositoryPrototypePlan.md) is the consolidated source for prototype query, algorithm, projection, validation, and test guidance.
- **Interface design:** Earlier Repository Interface Design and Prototype Interface Design documents were archived and replaced by the Repository Design or Prototype Plan, respectively. These are design artifacts, not authorization that a code interface has been implemented.
- **Query algorithm and test scenario designs:** The earlier standalone Prototype Query Algorithm and Test Scenario Design documents were archived and consolidated into the Prototype Plan.
- **Implementation Review:** [AssetTrendRepositoryPrototypeImplementationReview.md](./AssetTrendRepositoryPrototypeImplementationReview.md) is Archived and replaced by the Prototype Plan.
- **Coding phases:** [AssetTrendRepositoryPrototypeCodingTaskBreakdown.md](./AssetTrendRepositoryPrototypeCodingTaskBreakdown.md) describes six dependent phases, from Repository Interface through Repository Tests. It explicitly does not unlock coding.

## 3. Current Decision Status

The [AssetTrendDecisionFreezeTracking.md](./AssetTrendDecisionFreezeTracking.md) lists all eight decisions as Pending and every Coding Gate as Blocked. No owner, approval date, or related-contract update is recorded.

| Decision Item | Status | Selected Option |
|---|---|---|
| Feature Naming | Pending | Not decided |
| Account Eligibility | Pending | Not decided |
| Historical Boundary | Pending | Not decided |
| Monthly Point Definition | Pending | Not decided |
| Empty Month Handling | Pending | Not decided |
| Reconciliation Rule | Pending | Not decided |
| API Ownership | Pending | Not decided |
| Privacy Behavior | Pending | Not decided |

## 4. Current Blocking Reason

**Coding Gate: Blocked**

The [AssetTrendDecisionFreezeChecklist.md](./AssetTrendDecisionFreezeChecklist.md) requires all decision areas, including the API and response contract, to be approved and related contracts updated before Repository Prototype Coding. Tracking additionally requires an explicit gate review and Ready status.

Outstanding blockers include:

- Decisions have not been frozen or approved.
- API ownership and the API-related pre-coding requirement have not been confirmed.
- Historical boundary, including the `InitialBalance` baseline and history completeness, has not been confirmed.
- Monthly calculation rules, including point cutoff, ranges, and empty-month handling, have not been confirmed.
- Reconciliation criteria and Privacy behavior remain unresolved.

## 5. Documentation Source of Truth

The current intended responsibilities are summarized below. **Decision outcome ownership is not fully settled; see Conflict 2.**

| Document | Current responsibility |
|---|---|
| [ADR-AssetTrendDecisionDraft.md](./ADR-AssetTrendDecisionDraft.md) | Decision background, constraints, and consequences; it currently says approved per-item decisions and reasons are recorded in the Approval Record and referenced by the ADR. |
| [ADR-AssetTrendDecisionApprovalRecord.md](./ADR-AssetTrendDecisionApprovalRecord.md) | Formal approval attribution, selected options, reasons, owners, dates, and approval evidence. Its current status is Pending. |
| [AssetTrendDecisionFreezeChecklist.md](./AssetTrendDecisionFreezeChecklist.md) | Detailed decision questions, implementation boundaries, and Coding Gate criteria. |
| [AssetTrendDecisionFreezeTracking.md](./AssetTrendDecisionFreezeTracking.md) | Live decision status, contract-update progress, and current Coding Gate state. |
| Relevant contract documents | Technical semantics and implementation constraints within each contract's scope; affected contracts must be updated after decisions are approved. |
| [AssetTrendDecisionImpactMap.md](./AssetTrendDecisionImpactMap.md) | Option-to-layer, document, code-area, and risk impacts; its dependency order is involved in Conflict 1. |

The Cleanup Report §3 says the ADR owns decision outcomes and rationale, while its §4 and the ADR/Approval Record assign final approved per-item values to the Approval Record. This discrepancy must not be silently treated as resolved.

## 6. Known Conflicts

### Conflict 1: API Contract Timing

- **Problem:** Checklist §8 requires API and response contract approval before Repository Prototype Coding. The Impact Map places API after Prototype and Validation. The Tracking criteria require decisions and related contracts but do not define whether the pre-coding API requirement is ownership only or the full contract.
- **Impact:** The API-related prerequisite and the sequence for entering Repository Prototype Coding are ambiguous.
- **Not decided:** Which document's sequence is authoritative, and whether API ownership, the complete API/response contract, or both must be settled before the prototype gate.
- **Coding impact:** Blocks a clear gate review; do not infer an order from either document alone.

### Conflict 2: ADR vs Approval Record Responsibility

- **Problem:** Cleanup Report §3 says ADR owns decision outcomes and rationale; Cleanup Report §4 and the ADR/Approval Record's explicit wording say final approved selections and reasons are recorded in the Approval Record.
- **Impact:** It is unclear which record is canonical for final decisions and rationale and how gate reviewers should verify approval completeness.
- **Not decided:** Whether the ADR stores final per-item outcomes or references the Approval Record as canonical; no option is selected in the conflict proposal.
- **Coding impact:** No direct implementation-rule change by itself, but approval evidence ownership must be clear for an auditable gate review.

For both conflicts, see [AssetTrendDocumentationConflictResolutionProposal.md](./AssetTrendDocumentationConflictResolutionProposal.md). It presents alternatives but selects none.

## 7. Next Steps

1. Hold the Decision Meeting using the existing Meeting Sheet and decision materials.
2. Record each approved Selected Option, Reason, Owner, and approval date; leave undecided items Pending.
3. Update the ADR and Approval Record according to the ownership model confirmed by the decision owners; update affected contracts.
4. Resolve the documented gate-sequencing conflict, verify all Checklist criteria, and have the gate explicitly reviewed before changing Tracking to Ready.
5. Start Repository Prototype work only after the gate is explicitly Ready and the approved scope permits it.

## 8. Instructions For Next Copilot

- Do not create another Decision document; use the existing Decision Proposal, Comparison Matrix, Meeting Sheet, ADR, and Approval Record.
- Do not change any Pending Decision or fill a Selected Option without explicit human approval.
- Do not start Repository Coding, including the prototype phases, while the gate is Blocked.
- First verify the current Decision Freeze status in `AssetTrendDecisionFreezeTracking.md` and the gate criteria in `AssetTrendDecisionFreezeChecklist.md`.
- Follow the established document responsibilities and references. In particular, do not assume the ADR-versus-Approval-Record ownership conflict or API timing conflict has been resolved.
